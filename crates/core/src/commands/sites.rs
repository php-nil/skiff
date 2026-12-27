//! 站点属主迁移：`sites chown-index` 的逐站对齐与回滚。

use super::*;

/// `sites chown-index`：把每个站点 `index/` 子树的属主对齐到统一站点身份。
///
/// 迁移口径（无 schema 变更）：
/// - 幂等：只改属主与统一身份不一致的项，重复执行不会再动已对齐的文件；
/// - 跳过符号链接：不跟随链接目标，也不修改链接本身（避免把链接指到的宿主文件带偏）；
/// - 逐站审计：每站一条 `sites.chown-index`，ok/fail + 数量或失败原因；
/// - 单站失败不影响其它站：该站本次已改项尽量回滚，保持原状。
pub fn sites_chown_index(cfg: &Config, dry_run: bool) -> Result<()> {
    let db = open_db(cfg)?;
    let root = cfg.web_root.join("sites");
    if !root.is_dir() {
        println!("没有站点目录: {}（无需迁移）", root.display());
        return Ok(());
    }
    let mut domains: Vec<std::ffi::OsString> = std::fs::read_dir(&root)
        .with_context(|| format!("读取站点目录失败: {}", root.display()))?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.file_type()
                .map(|t| t.is_dir() && !t.is_symlink())
                .unwrap_or(false)
        })
        .map(|e| e.file_name())
        .collect();
    domains.sort();
    if domains.is_empty() {
        println!("没有站点目录: {}（无需迁移）", root.display());
        return Ok(());
    }

    let (mut ok, mut failed) = (0usize, 0usize);
    for domain in domains {
        let name = domain.to_string_lossy().to_string();
        match chown_site_index(&root.join(&domain), dry_run) {
            Ok(outcome) => {
                ok += 1;
                let detail = if !outcome.index_present {
                    "无 index 目录，跳过".to_string()
                } else if dry_run {
                    format!(
                        "dry-run：将调整 {} 项到 {}:{}",
                        outcome.changed,
                        skiff_model::SITE_UID,
                        skiff_model::SITE_GID
                    )
                } else {
                    format!(
                        "{} 项已对齐 {}:{}",
                        outcome.changed,
                        skiff_model::SITE_UID,
                        skiff_model::SITE_GID
                    )
                };
                println!("[ok] {name}: {detail}");
                if let Err(e) = db.audit("cli", "local", "sites.chown-index", &name, "ok", &detail)
                {
                    eprintln!("[!!] {name}: 审计写入失败（不影响属主结果）：{e}");
                }
            }
            Err(e) => {
                failed += 1;
                let detail = format!("{e:#}");
                println!("[!!] {name}: {detail}（失败站点保持原状）");
                if let Err(e) =
                    db.audit("cli", "local", "sites.chown-index", &name, "fail", &detail)
                {
                    eprintln!("[!!] {name}: 审计写入失败：{e}");
                }
            }
        }
    }
    println!(
        "完成：成功 {ok} 站，失败 {failed} 站{}",
        if dry_run {
            "（dry-run，未落盘）"
        } else {
            ""
        }
    );
    if failed > 0 {
        return Err(anyhow::anyhow!(
            "{failed} 个站点迁移失败，原因见上方输出与 sites.chown-index 审计"
        ));
    }
    Ok(())
}

struct SiteChown {
    changed: usize,
    index_present: bool,
}

/// 单站迁移：递归 `index/`，跳过符号链接，返回本次实际调整项数。
#[cfg(unix)]
fn chown_site_index(site_dir: &Path, dry_run: bool) -> Result<SiteChown> {
    use std::os::unix::fs::MetadataExt;

    let index = site_dir.join(skiff_model::SITE_INDEX_DIR);
    let meta = match std::fs::symlink_metadata(&index) {
        Ok(m) => m,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            return Ok(SiteChown {
                changed: 0,
                index_present: false,
            })
        }
        Err(e) => return Err(e).with_context(|| format!("读取 {} 失败", index.display())),
    };
    // index 本身是符号链接时整站跳过：跟随会把改动带到链接目标（可能在别的站点）。
    if meta.file_type().is_symlink() || !meta.is_dir() {
        return Ok(SiteChown {
            changed: 0,
            index_present: false,
        });
    }

    let mut entries = vec![index.clone()];
    collect_tree(&index, &mut entries)?;
    let target = (skiff_model::SITE_UID, skiff_model::SITE_GID);

    if dry_run {
        let mut count = 0usize;
        for path in &entries {
            let Ok(m) = std::fs::symlink_metadata(path) else {
                continue;
            };
            if m.file_type().is_symlink() {
                continue;
            }
            if (m.uid(), m.gid()) != target {
                println!(
                    "  [dry-run] {}（{}:{} → {}:{}）",
                    path.display(),
                    m.uid(),
                    m.gid(),
                    target.0,
                    target.1
                );
                count += 1;
            }
        }
        return Ok(SiteChown {
            changed: count,
            index_present: true,
        });
    }

    let mut changed: Vec<(PathBuf, u32, u32)> = Vec::new();
    for path in &entries {
        let m = match std::fs::symlink_metadata(path) {
            Ok(m) => m,
            Err(e) => {
                rollback(&changed);
                return Err(e).with_context(|| format!("读取 {} 失败", path.display()));
            }
        };
        if m.file_type().is_symlink() {
            continue;
        }
        let old = (m.uid(), m.gid());
        if old == target {
            continue;
        }
        if let Err(e) = lchown(path, target) {
            rollback(&changed);
            return Err(e).with_context(|| format!("调整 {} 属主失败", path.display()));
        }
        changed.push((path.clone(), old.0, old.1));
    }
    Ok(SiteChown {
        changed: changed.len(),
        index_present: true,
    })
}

#[cfg(not(unix))]
fn chown_site_index(_site_dir: &Path, _dry_run: bool) -> Result<SiteChown> {
    Ok(SiteChown {
        changed: 0,
        index_present: false,
    })
}

/// 递归收集目录项，跳过符号链接（不跟随、不收集链接本身）。
#[cfg_attr(not(unix), allow(dead_code))]
pub(crate) fn collect_tree(dir: &Path, out: &mut Vec<PathBuf>) -> Result<()> {
    for entry in
        std::fs::read_dir(dir).with_context(|| format!("读取目录失败: {}", dir.display()))?
    {
        let entry = entry?;
        let path = entry.path();
        let meta = std::fs::symlink_metadata(&path)?;
        if meta.file_type().is_symlink() {
            continue;
        }
        out.push(path.clone());
        if meta.is_dir() {
            collect_tree(&path, out)?;
        }
    }
    Ok(())
}

#[cfg(unix)]
fn lchown(path: &Path, (uid, gid): (u32, u32)) -> std::io::Result<()> {
    use std::os::unix::ffi::OsStrExt;
    let raw = std::ffi::CString::new(path.as_os_str().as_bytes())
        .map_err(|_| std::io::Error::new(std::io::ErrorKind::InvalidInput, "路径含 NUL"))?;
    // SAFETY: 合法 C 字符串；失败由 last_os_error 带出可读原因。
    if unsafe { libc::lchown(raw.as_ptr(), uid, gid) } == 0 {
        Ok(())
    } else {
        Err(std::io::Error::last_os_error())
    }
}

/// 回滚本次已改项，尽量让失败站点保持原状。
#[cfg(unix)]
fn rollback(changed: &[(PathBuf, u32, u32)]) {
    for (path, uid, gid) in changed.iter().rev() {
        let _ = lchown(path, (*uid, *gid));
    }
}

pub(crate) fn copy_plugin_data(src: &Path, dest: &Path) -> Result<()> {
    std::fs::create_dir_all(dest)?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(dest, std::fs::Permissions::from_mode(0o700));
    }
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let id = entry.file_name();
        if id.to_string_lossy().starts_with('.') {
            continue;
        }
        let data = entry.path().join("data");
        if data.is_dir() {
            let uid = skiff_plugin::install::plugin_uid(&id.to_string_lossy());
            let target = dest.join(&id);
            copy_dir(&data, &target, uid)?;
            chown_plugin(&target, uid);
        }
    }
    Ok(())
}

fn copy_dir(src: &Path, dest: &Path, uid: u32) -> Result<()> {
    std::fs::create_dir_all(dest)?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(dest, std::fs::Permissions::from_mode(0o700));
    }
    chown_plugin(dest, uid);
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let path = entry.path();
        let target = dest.join(entry.file_name());
        if path.is_dir() {
            copy_dir(&path, &target, uid)?;
        } else if path.is_file() {
            std::fs::copy(&path, &target)?;
            chown_plugin(&target, uid);
        }
    }
    Ok(())
}

/// 备份里的插件数据按插件 UID 归属落盘（root 下生效；非 root 忽略）。
/// 否则原样拷回新环境后文件归 root，独立 UID 的插件进程无法写入（2026-12-27 恢复演练实测）。
fn chown_plugin(path: &Path, uid: u32) {
    #[cfg(unix)]
    {
        let _ = std::os::unix::fs::chown(path, Some(uid), Some(uid));
    }
    #[cfg(not(unix))]
    {
        let _ = (path, uid);
    }
}

pub(crate) fn prune_backups(dir: &Path, keep: usize) -> Result<()> {
    let mut dbs: Vec<PathBuf> = std::fs::read_dir(dir)?
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| p.extension().map(|e| e == "db").unwrap_or(false))
        .collect();
    dbs.sort();
    while dbs.len() > keep {
        let old = dbs.remove(0);
        let _ = std::fs::remove_file(&old);
        let _ = std::fs::remove_dir_all(old.with_extension("plugins"));
    }
    Ok(())
}

#[cfg(unix)]
pub(crate) fn is_tty() -> bool {
    // SAFETY: isatty 只读 fd 状态。
    unsafe { libc::isatty(0) == 1 }
}

#[cfg(not(unix))]
pub(crate) fn is_tty() -> bool {
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn backup_copies_plugin_data_and_restricts_permissions() {
        let base = tempfile::tempdir().unwrap();
        let src = base.path().join("plugins");
        let data = src.join("com.example.p").join("data");
        std::fs::create_dir_all(&data).unwrap();
        std::fs::write(data.join("a.json"), b"{}").unwrap();
        let dest = base.path().join("bk.plugins");
        copy_plugin_data(&src, &dest).unwrap();
        assert_eq!(
            std::fs::read(dest.join("com.example.p/a.json")).unwrap(),
            b"{}"
        );
        #[cfg(unix)]
        {
            use std::os::unix::fs::MetadataExt;
            use std::os::unix::fs::PermissionsExt;
            let mode = std::fs::metadata(&dest).unwrap().permissions().mode() & 0o777;
            assert_eq!(mode, 0o700);
            let dir_mode = std::fs::metadata(dest.join("com.example.p"))
                .unwrap()
                .permissions()
                .mode()
                & 0o777;
            assert_eq!(dir_mode, 0o700);
            // root 下才验证属主保留（CI 非 root 时 chown 被忽略）。
            // SAFETY: geteuid 只读进程凭证。
            if unsafe { libc::geteuid() } == 0 {
                assert_eq!(
                    std::fs::metadata(dest.join("com.example.p/a.json"))
                        .unwrap()
                        .uid(),
                    skiff_plugin::install::plugin_uid("com.example.p")
                );
            }
        }
    }
}
