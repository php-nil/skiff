//! 压缩包底层辅助：条目写入、zip/tar 编码、临时文件提交与解压状态机。

use super::*;

#[allow(clippy::too_many_arguments)]
pub(super) fn push_entry(
    plan: &mut Plan,
    names: &mut HashSet<String>,
    rel: String,
    src: PathBuf,
    dir: bool,
    size: u64,
    mode: u32,
    mtime: i64,
    limits: ArchiveLimits,
) -> Result<(), FsError> {
    if plan.entries.len() + 1 > limits.max_entries {
        return Err(FsError::TooManyEntries(format!(
            "压缩包条目超过上限 {}",
            limits.max_entries
        )));
    }
    if !names.insert(rel.clone()) {
        return Err(FsError::Conflict(format!(
            "压缩包内条目重名: {rel}（请分开打包同名文件）"
        )));
    }
    if !dir {
        plan.total_bytes = plan.total_bytes.saturating_add(size);
        if plan.total_bytes > limits.max_total_bytes {
            return Err(FsError::TooLarge(format!(
                "打包源文件总字节超过上限 {} 字节",
                limits.max_total_bytes
            )));
        }
    }
    plan.entries.push(PlanEntry {
        rel,
        src,
        dir,
        size,
        mode,
        mtime,
    });
    Ok(())
}

pub(super) fn mode_of(meta: &fs::Metadata, default: u32) -> u32 {
    fsio::mode_of(meta).unwrap_or(default)
}

pub(super) fn mtime_of(meta: &fs::Metadata) -> i64 {
    fsio::mtime_of(meta).unwrap_or(0)
}

pub(super) fn write_archive_temp(
    plan: &Plan,
    dest: &Path,
    format: ArchiveFormat,
    limits: ArchiveLimits,
) -> Result<(PathBuf, u64), FsError> {
    let parent = dest
        .parent()
        .ok_or_else(|| FsError::Denied("压缩包路径无父目录".into()))?;
    let name = dest
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or_else(|| FsError::Denied("压缩包路径缺少文件名或文件名非 UTF-8".into()))?;
    let tmp = parent.join(format!(
        ".{}.tmp-{}-{}",
        name,
        std::process::id(),
        tmp_seq()
    ));
    let result = (|| -> Result<(PathBuf, u64), FsError> {
        let file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&tmp)
            .map_err(|e| io_error(&tmp, e))?;
        match format {
            ArchiveFormat::Zip => write_zip(plan, &tmp, file, limits)?,
            ArchiveFormat::TarGz => write_tar_gz(plan, &tmp, file, limits)?,
        }
        let bytes = fs::symlink_metadata(&tmp)
            .map_err(|e| io_error(&tmp, e))?
            .len();
        Ok((tmp.clone(), bytes))
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

pub(super) fn write_zip(
    plan: &Plan,
    dest: &Path,
    file: File,
    limits: ArchiveLimits,
) -> Result<(), FsError> {
    let mut zip = zip::ZipWriter::new(file);
    let mut total = 0u64;
    for entry in &plan.entries {
        let options = zip::write::SimpleFileOptions::default()
            .compression_method(zip::CompressionMethod::Deflated)
            .unix_permissions(entry.mode);
        if entry.dir {
            let name = format!("{}/", entry.rel);
            zip.add_directory(name, options)
                .map_err(|e| zip_err(dest, e))?;
            continue;
        }
        zip.start_file(&entry.rel, options)
            .map_err(|e| zip_err(dest, e))?;
        let mut src = fsio::open_read(&entry.src)?.take(entry.size);
        let mut buf = vec![0u8; 64 * 1024];
        loop {
            let n = src.read(&mut buf).map_err(|e| io_error(&entry.src, e))?;
            if n == 0 {
                break;
            }
            total = total.saturating_add(n as u64);
            if total > limits.max_total_bytes {
                return Err(FsError::TooLarge(format!(
                    "打包读取总字节超过上限 {} 字节",
                    limits.max_total_bytes
                )));
            }
            zip.write_all(&buf[..n])
                .map_err(|e| io_error_ctx(dest, e, "写入 zip 失败"))?;
        }
    }
    zip.finish().map_err(|e| zip_err(dest, e))?;
    Ok(())
}

pub(super) fn write_tar_gz(
    plan: &Plan,
    dest: &Path,
    file: File,
    limits: ArchiveLimits,
) -> Result<(), FsError> {
    let encoder = flate2::write::GzEncoder::new(file, flate2::Compression::default());
    let mut tar = tar::Builder::new(encoder);
    let mut total = 0u64;
    for entry in &plan.entries {
        let mut header = tar::Header::new_gnu();
        header.set_mode(entry.mode);
        header.set_mtime(entry.mtime.max(0) as u64);
        header.set_uid(0);
        header.set_gid(0);
        if entry.dir {
            header.set_entry_type(tar::EntryType::Directory);
            header.set_size(0);
            header.set_cksum();
            tar.append_data(&mut header, format!("{}/", entry.rel), io::empty())
                .map_err(|e| io_error_ctx(dest, e, "写入 tar.gz 失败"))?;
            continue;
        }
        total = total.saturating_add(entry.size);
        if total > limits.max_total_bytes {
            return Err(FsError::TooLarge(format!(
                "打包源文件总字节超过上限 {} 字节",
                limits.max_total_bytes
            )));
        }
        header.set_entry_type(tar::EntryType::Regular);
        header.set_size(entry.size);
        header.set_cksum();
        let src = fsio::open_read(&entry.src)?;
        let mut reader = src.take(entry.size);
        tar.append_data(&mut header, &entry.rel, &mut reader)
            .map_err(|e| io_error_ctx(dest, e, "写入 tar.gz 失败"))?;
    }
    let encoder = tar
        .into_inner()
        .map_err(|e| io_error_ctx(dest, e, "收尾 tar.gz 失败"))?;
    encoder
        .finish()
        .map_err(|e| io_error_ctx(dest, e, "收尾 gzip 失败"))?;
    Ok(())
}

pub(super) fn commit_temp(tmp: &Path, dest: &Path) -> Result<(), FsError> {
    #[cfg(windows)]
    {
        if fs::symlink_metadata(dest).is_ok() {
            fs::remove_file(dest).map_err(|e| io_error(dest, e))?;
        }
    }
    fs::rename(tmp, dest).map_err(|e| io_error(dest, e))
}

/// zip crate 的 `ZipError` 没有路径字段；这里统一补可读上下文。
pub(super) fn zip_err(path: &Path, e: zip::result::ZipError) -> FsError {
    match e {
        zip::result::ZipError::Io(io) => io_error(path, io),
        other => FsError::Unsupported(format!(
            "压缩包格式不受支持或已损坏（{}）: {other}",
            path.display()
        )),
    }
}

pub(super) struct ExtractLimits {
    pub(super) max_entries: usize,
    pub(super) max_entry_bytes: u64,
    pub(super) max_total_bytes: u64,
}

pub(super) struct ExtractState {
    pub(super) dest: PathBuf,
    pub(super) overwrite: bool,
    pub(super) limits: ExtractLimits,
    pub(super) entries: usize,
    pub(super) files: u64,
    pub(super) total_bytes: u64,
    pub(super) delta_bytes: i64,
    pub(super) delta_files: i64,
    pub(super) skipped_symlinks: u64,
    pub(super) skipped_special: u64,
    /// 本次新建的对象（逆序清理；覆盖已存在文件不算）。
    pub(super) created: Vec<(PathBuf, bool)>,
}

impl ExtractState {
    pub(super) fn new(dest: PathBuf, limits: ExtractLimits, overwrite: bool) -> Self {
        Self {
            dest,
            overwrite,
            limits,
            entries: 0,
            files: 0,
            total_bytes: 0,
            delta_bytes: 0,
            delta_files: 0,
            skipped_symlinks: 0,
            skipped_special: 0,
            created: Vec::new(),
        }
    }

    pub(super) fn count_entry(&mut self) -> Result<(), FsError> {
        self.entries += 1;
        if self.entries > self.limits.max_entries {
            return Err(FsError::TooManyEntries(format!(
                "解压条目超过上限 {}",
                self.limits.max_entries
            )));
        }
        Ok(())
    }

    pub(super) fn ensure_dir(&mut self, rel: &Path) -> Result<PathBuf, FsError> {
        let mut cur = self.dest.clone();
        for c in rel.components() {
            let Component::Normal(name) = c else {
                return Err(FsError::Denied(format!(
                    "解压条目路径非法: {}",
                    rel.display()
                )));
            };
            cur.push(name);
            match fs::symlink_metadata(&cur) {
                Ok(meta) if meta.file_type().is_symlink() => {
                    return Err(FsError::Escape(format!(
                        "解压路径组件是符号链接: {}",
                        cur.display()
                    )));
                }
                Ok(meta) if meta.is_dir() => {}
                Ok(_) => {
                    return Err(FsError::Conflict(format!(
                        "解压路径组件不是目录: {}",
                        cur.display()
                    )));
                }
                Err(e) if e.kind() == io::ErrorKind::NotFound => {
                    fs::create_dir(&cur).map_err(|e| io_error(&cur, e))?;
                    self.created.push((cur.clone(), true));
                }
                Err(e) => return Err(io_error(&cur, e)),
            }
        }
        Ok(cur)
    }

    /// 逆序清理本次新建的对象，返回**未能清理**的路径；调用方必须把它们
    /// 写进错误信息，否则用户会看到「报错但目录里还留着半成品」。
    pub(super) fn cleanup(&mut self) -> Vec<PathBuf> {
        let mut leftovers = Vec::new();
        for (path, is_dir) in self.created.drain(..).rev() {
            let removed = if is_dir {
                fs::remove_dir(&path)
            } else {
                fs::remove_file(&path)
            };
            // 已经不存在的不算残留（可能是并发删除）；仍存在但删不掉才是。
            if removed.is_err() && path.exists() {
                leftovers.push(path);
            }
        }
        leftovers
    }
}

/// 未清理残留的可读列表：最多列 8 条，其余只报数量，避免错误信息被撑爆。
pub(super) fn leftover_note(paths: &[PathBuf]) -> String {
    let mut list: Vec<String> = paths
        .iter()
        .take(8)
        .map(|p| p.display().to_string())
        .collect();
    if paths.len() > list.len() {
        list.push(format!("…另有 {} 个", paths.len() - list.len()));
    }
    format!(
        "注意：{} 个已解出对象未能自动清理，请手动检查：{}",
        paths.len(),
        list.join("、")
    )
}

pub(super) fn open_extract_target(path: &Path, create_new: bool) -> Result<File, FsError> {
    let mut opts = OpenOptions::new();
    opts.write(true);
    if create_new {
        opts.create_new(true);
    } else {
        opts.create(true).truncate(true);
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        opts.custom_flags(libc::O_NOFOLLOW);
    }
    #[cfg(not(unix))]
    {
        fsio::ensure_not_symlink(path)?;
    }
    opts.open(path).map_err(|e| io_error(path, e))
}

/// 解压条目相对路径校验：拒绝绝对路径、`..`、反斜杠与非 UTF-8。
pub(super) fn safe_rel(raw: &str) -> Result<PathBuf, FsError> {
    if raw.is_empty() {
        return Err(FsError::Denied("压缩包条目路径为空".into()));
    }
    if raw.contains('\0') {
        return Err(FsError::Denied("压缩包条目路径含 NUL".into()));
    }
    if raw.contains('\\') {
        return Err(FsError::Denied(format!(
            "压缩包条目路径含反斜杠，拒绝解出: {raw}"
        )));
    }
    let p = Path::new(raw);
    if p.is_absolute() {
        return Err(FsError::Denied(format!(
            "压缩包条目使用绝对路径，拒绝解出: {raw}"
        )));
    }
    let bytes = raw.as_bytes();
    if raw.starts_with('/')
        || (bytes.len() >= 2 && bytes[0].is_ascii_alphabetic() && bytes[1] == b':')
    {
        return Err(FsError::Denied(format!(
            "压缩包条目使用绝对路径，拒绝解出: {raw}"
        )));
    }
    let mut out = PathBuf::new();
    for c in p.components() {
        match c {
            Component::Normal(name) => {
                if name.to_str().is_none() {
                    return Err(FsError::Denied(format!(
                        "压缩包条目路径含非 UTF-8 组件: {raw}"
                    )));
                }
                out.push(name);
            }
            Component::CurDir => {}
            Component::ParentDir => {
                return Err(FsError::Escape(format!(
                    "压缩包条目含 .. 穿越，拒绝解出: {raw}"
                )));
            }
            Component::RootDir | Component::Prefix(_) => {
                return Err(FsError::Denied(format!(
                    "压缩包条目使用绝对路径，拒绝解出: {raw}"
                )));
            }
        }
    }
    if out.as_os_str().is_empty() {
        return Err(FsError::Denied(format!("压缩包条目路径归一后为空: {raw}")));
    }
    Ok(out)
}

pub(super) fn tmp_seq() -> u64 {
    static SEQ: AtomicU64 = AtomicU64::new(0);
    SEQ.fetch_add(1, Ordering::Relaxed)
}
