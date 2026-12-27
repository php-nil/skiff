//! 运维命令：令牌、审计、备份、管理员口令重置。

use super::*;

/// `token create`：scope 默认 `docker:read`（最小可用权限）。
///
/// 历史值 `api` 不是合法 scope，曾让 `scopes` 这一列变成只存不判的摆设；现在解析
/// 严格化，拼错会直接报错而不是静默生成一个什么都干不了的 token。
pub fn token_create(cfg: &Config, name: &str, scopes: &[String]) -> Result<()> {
    let db = open_db(cfg)?;
    let admin = db
        .user_by_name("admin")?
        .ok_or_else(|| anyhow::anyhow!("没有 admin 用户，请先启动一次面板"))?;
    let requested = if scopes.is_empty() {
        "docker:read".to_string()
    } else {
        scopes.join(",")
    };
    let set = skiff_model::ScopeSet::parse(&requested)
        .map_err(|e| anyhow::anyhow!("{e}（可用: docker:read, docker:write, plugins:read, *）"))?;
    let wire = set.to_wire();
    let token = skiff_identity::new_token();
    let hash = skiff_identity::sha256_hex(&token);
    let id = skiff_identity::new_token()[..16].to_string();
    db.create_api_token(&id, admin.id, name, &hash, &wire)?;
    db.audit("cli", "local", "token.create", name, "ok", &wire)?;
    println!("API Token（只显示这一次）: {token}");
    println!("scope: {wire}（仍受该用户角色约束）");
    println!("用法: curl -H 'Authorization: Bearer <token>' http://127.0.0.1:18080/api/v1/docker/containers");
    Ok(())
}

pub fn audit(cfg: &Config, limit: usize) -> Result<()> {
    let db = open_db(cfg)?;
    for a in db.recent_audit(limit)? {
        let ts = chrono::DateTime::from_timestamp(a.ts, 0)
            .map(|d| d.format("%Y-%m-%d %H:%M:%S").to_string())
            .unwrap_or_default();
        println!(
            "{ts}  {:<10} {:<16} {:<28} {:<20} {:<6} {}",
            a.actor, a.ip, a.action, a.target, a.result, a.detail
        );
    }
    Ok(())
}

pub fn backup(cfg: &Config, out: Option<PathBuf>) -> Result<()> {
    let db = open_db(cfg)?;
    let stamp = chrono::Utc::now().format("%Y%m%dT%H%M%SZ").to_string();
    let dir = cfg.data_dir.join("backup");
    std::fs::create_dir_all(&dir)?;
    let dest = out.unwrap_or_else(|| dir.join(format!("skiff-{stamp}.db")));
    if let Some(parent) = dest.parent() {
        std::fs::create_dir_all(parent)?;
    }
    db.backup_to(&dest)?;
    // 备份含口令哈希与插件数据：默认目录 0700，自定义 --out 落点也收紧文件权限。
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&dir, std::fs::Permissions::from_mode(0o700));
        let _ = std::fs::set_permissions(&dest, std::fs::Permissions::from_mode(0o600));
    }
    db.audit(
        "cli",
        "local",
        "backup",
        &dest.display().to_string(),
        "ok",
        "",
    )?;
    println!("数据库已备份: {}", dest.display());

    // 插件 data/（cache/run 不卷入）；活动库禁止 tar，这里只复制已落盘数据目录
    let plugins_root = cfg.data_dir.join("plugins");
    if plugins_root.is_dir() {
        let target = dest.with_extension("plugins");
        copy_plugin_data(&plugins_root, &target)?;
        println!("插件数据已备份: {}", target.display());
    }

    // 保留最近 3 份（§5.2）
    prune_backups(&dir, 3)?;
    Ok(())
}

/// 重置账号口令（`skiff admin reset-password`）。
///
/// 存在理由：Web 改密成功后 `initial-admin.txt` 按设计删除，机器上就再无已知口令
/// （2026-11-17 验收实测撞上，当时只能靠「停服 → 清 `users`/`sessions` → 启服」的
/// 运维技巧恢复）。产品必须有一条**不依赖会话**的恢复路径，否则忘口令等于重装。
///
/// 两个前提分工明确：root 决定「能不能改库」（数据根是 `root:root 0711`，库文件 0600），
/// `--yes` 决定「知不知道这是破坏性操作」。口令**不接受**命令行传入——那会进 shell
/// history 与进程列表；一律生成随机口令写入 0600 文件，只在终端打印一次。
pub fn admin_reset_password(cfg: &Config, username: &str, yes: bool) -> Result<()> {
    if effective_uid()? != 0 {
        bail!("必须以 root 运行：本命令直接改写 users 表与 initial-admin.txt");
    }
    if !yes {
        bail!(
            "重置口令属破坏性操作：{username} 的全部会话会立即失效，且下次登录强制改密。\n确认后重跑并加 --yes"
        );
    }
    let db = open_db(cfg)?;
    let user = db.user_by_name(username)?.ok_or_else(|| {
        anyhow::anyhow!("账号 {username} 不存在（实例尚未完成首启，或用户名拼错）")
    })?;
    if user.role != skiff_store::Role::Admin {
        // 非管理员账号也能重置（root 身份已确认），但把角色说出来，避免误以为提权。
        println!("注意: {username} 的角色是 {:?}，不是 admin", user.role);
    }

    let password = crate::bootstrap::random_password(16);
    let hash = skiff_identity::hash_password(&password)
        .map_err(|e| anyhow::anyhow!("生成口令哈希失败: {e}"))?;
    db.reset_password(user.id, &hash)?;
    // 旧会话必须一起作废：忘记口令的人手上可能还留着一个旧 cookie，不清理等于没重置。
    db.revoke_all_sessions(user.id)?;
    let path = crate::bootstrap::write_admin_password_file(
        &cfg.data_dir,
        &user.username,
        &password,
        true,
    )?;
    db.audit(
        "cli",
        "local",
        "admin.reset_password",
        &user.username,
        "ok",
        "全部会话已失效；下次登录强制改密",
    )?;

    println!("已重置账号 {} 的口令", user.username);
    println!("  新口令    : {password}（仅本次显示）");
    println!(
        "  口令文件  : {}（0600，改密成功后自动删除）",
        path.display()
    );
    println!("  会话      : 已全部失效，需重新登录");
    Ok(())
}

/// 取当前进程的有效 uid。
///
/// 只读 `/proc/self/status` 的 `Uid:` 行：比引入 `libc` 少一条依赖边，而 Linux 一定有该
/// 文件——本命令只对 Linux 部署形态有意义。非 Linux 直接拒绝，避免它变成「开发机上
/// 悄悄改库」的旁路。
#[cfg(target_os = "linux")]
fn effective_uid() -> Result<u32> {
    let status =
        std::fs::read_to_string("/proc/self/status").context("读取 /proc/self/status 失败")?;
    let uid = status
        .lines()
        .find_map(|l| l.strip_prefix("Uid:"))
        // `Uid:` 之后依次是 real / effective / saved / fs 四个值，取第二个。
        .and_then(|rest| rest.split_whitespace().nth(1))
        .and_then(|s| s.parse::<u32>().ok())
        .ok_or_else(|| anyhow::anyhow!("/proc/self/status 里没有可解析的 Uid 行"))?;
    Ok(uid)
}

#[cfg(not(target_os = "linux"))]
fn effective_uid() -> Result<u32> {
    bail!("admin reset-password 仅支持 Linux（部署形态）；当前平台没有 /proc/self/status")
}
