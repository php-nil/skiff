//! `Fs::archive` / `Fs::extract`：打包计划、流式写包与边解边校验。

use super::*;

impl crate::ops::Fs {
    pub fn archive(
        &self,
        p: &Principal,
        ctx: &OpContext,
        req: &ArchiveRequest,
    ) -> Result<ArchiveOutcome, FsError> {
        let limits = ArchiveLimits {
            max_entries: self.config().archive_max_entries,
            max_total_bytes: self.config().archive_max_total_bytes,
            max_depth: self.config().archive_max_depth,
        };
        let plan = match self.plan_sources(p, &req.sources, limits) {
            Ok(plan) => plan,
            Err(e) => {
                let src = req.sources.first().map(String::as_str).unwrap_or("");
                return self.fail(p, ctx, AuditAction::Archive, src, e);
            }
        };
        if plan.entries.is_empty() {
            let src = req.sources.first().map(String::as_str).unwrap_or("");
            return self.fail(
                p,
                ctx,
                AuditAction::Archive,
                src,
                FsError::Conflict("没有可打包的普通文件或目录".into()),
            );
        }

        let dr = match self.resolve(p, &req.dest, PathMode::Create) {
            Ok(r) => r,
            Err(e) => return self.fail(p, ctx, AuditAction::Archive, &req.dest, e),
        };
        if dr.kind == PathKind::Dir {
            return self.fail_resolved(
                p,
                ctx,
                AuditAction::Archive,
                &dr,
                FsError::Conflict("压缩包目标已存在且是目录".into()),
            );
        }
        if dr.kind == PathKind::File && !req.overwrite {
            return self.fail_resolved(
                p,
                ctx,
                AuditAction::Archive,
                &dr,
                FsError::Conflict("压缩包目标已存在，请确认覆盖或改名".into()),
            );
        }
        if let Err(e) = self.ensure_not_protected(p, &dr, "写入压缩包") {
            return self.fail_resolved(p, ctx, AuditAction::Archive, &dr, e);
        }
        if let Err(e) = self.ensure_write_allowed(p, &dr) {
            return self.fail_resolved(p, ctx, AuditAction::Archive, &dr, e);
        }
        let old_size = if dr.kind == PathKind::File {
            fs::symlink_metadata(&dr.path).map(|m| m.len()).unwrap_or(0)
        } else {
            0
        };
        let quota_target = self.quota_target(p, &dr);
        let files_delta = i64::from(dr.kind == PathKind::Missing);
        if let Err(e) = self.enforce_quota(quota_target.as_ref(), 0, files_delta) {
            return self.fail_resolved(p, ctx, AuditAction::Archive, &dr, e);
        }

        let out = self.locks.with_write(
            std::slice::from_ref(&dr.path),
            self.config().lock_timeout,
            || -> Result<u64, FsError> {
                match fs::symlink_metadata(&dr.path) {
                    Ok(meta) if meta.is_dir() => {
                        return Err(FsError::Conflict("压缩包目标已存在且是目录".into()));
                    }
                    Ok(_) if !req.overwrite => {
                        return Err(FsError::Conflict(
                            "压缩包目标已存在，请确认覆盖或改名".into(),
                        ));
                    }
                    Ok(_) => {}
                    Err(e) if e.kind() == io::ErrorKind::NotFound => {}
                    Err(e) => return Err(io_error(&dr.path, e)),
                }
                let (tmp, bytes) = write_archive_temp(&plan, &dr.path, req.format, limits)?;
                if let Err(e) = self.enforce_quota(
                    quota_target.as_ref(),
                    bytes as i64 - old_size as i64,
                    files_delta,
                ) {
                    let _ = fs::remove_file(&tmp);
                    return Err(e);
                }
                if let Err(e) = commit_temp(&tmp, &dr.path) {
                    let _ = fs::remove_file(&tmp);
                    return Err(e);
                }
                Ok(bytes)
            },
        );
        let bytes = match out {
            Ok(Ok(bytes)) => bytes,
            Ok(Err(e)) | Err(e) => {
                return self.fail_resolved(p, ctx, AuditAction::Archive, &dr, e);
            }
        };

        if let Some(target) = quota_target.as_ref() {
            let delta = bytes as i64 - old_size as i64;
            self.quota().adjust_stats(&target.root, delta, files_delta);
        }

        let mut a = ok_args(AuditAction::Archive);
        if let Some(first) = req.sources.first() {
            a.src = Some(first.clone());
        }
        a.destination(&dr);
        a.bytes = bytes;
        a.detail = Some(format!(
            "format={}, entries={}, sources={}, skipped_symlinks={}, skipped_special={}",
            req.format.as_str(),
            plan.entries.len(),
            req.sources.len(),
            plan.skipped_symlinks,
            plan.skipped_special
        ));
        self.audit(p, ctx, a);
        Ok(ArchiveOutcome {
            path: dr.path.display().to_string(),
            format: req.format.as_str().to_string(),
            entries: plan.entries.len() as u64,
            bytes,
            skipped_symlinks: plan.skipped_symlinks,
            skipped_special: plan.skipped_special,
        })
    }

    pub fn extract(
        &self,
        p: &Principal,
        ctx: &OpContext,
        req: &ExtractRequest,
    ) -> Result<ExtractOutcome, FsError> {
        let ar = match self.resolve(p, &req.archive, PathMode::Existing) {
            Ok(r) => r,
            Err(e) => return self.fail(p, ctx, AuditAction::Extract, &req.archive, e),
        };
        if ar.kind != PathKind::File {
            return self.fail_resolved(
                p,
                ctx,
                AuditAction::Extract,
                &ar,
                FsError::Conflict("压缩包必须是普通文件".into()),
            );
        }
        let dr = match self.resolve(p, &req.dest_dir, PathMode::Existing) {
            Ok(r) => r,
            Err(e) => return self.fail(p, ctx, AuditAction::Extract, &req.dest_dir, e),
        };
        if dr.kind != PathKind::Dir {
            return self.fail_resolved(
                p,
                ctx,
                AuditAction::Extract,
                &dr,
                FsError::Conflict("解压目标必须是已存在的目录".into()),
            );
        }
        let format = match ArchiveFormat::from_path(&ar.path.to_string_lossy()) {
            Some(f) => f,
            None => {
                let e = FsError::Unsupported(format!(
                    "无法从扩展名识别压缩格式（仅支持 .zip / .tar.gz / .tgz）: {}",
                    ar.path.display()
                ));
                return self.fail_resolved(p, ctx, AuditAction::Extract, &ar, e);
            }
        };
        if let Err(e) = self.ensure_not_protected(p, &dr, "解压到") {
            return self.fail_resolved(p, ctx, AuditAction::Extract, &dr, e);
        }
        if let Err(e) = self.ensure_write_allowed(p, &dr) {
            return self.fail_resolved(p, ctx, AuditAction::Extract, &dr, e);
        }

        let limits = ExtractLimits {
            max_entries: self.config().extract_max_entries,
            max_entry_bytes: self.config().extract_max_entry_bytes,
            max_total_bytes: self.config().extract_max_total_bytes,
        };
        let quota_target = self.quota_target(p, &dr);
        let mut st = ExtractState::new(dr.path.clone(), limits, req.overwrite);
        let result = self.run_extract(&ar.path, format, &mut st, quota_target.as_ref());
        match result {
            Ok(()) => {
                if let Some(target) = quota_target.as_ref() {
                    self.quota()
                        .adjust_stats(&target.root, st.delta_bytes, st.delta_files);
                }
                let mut a = ok_args(AuditAction::Extract);
                a.src = Some(ar.path.display().to_string());
                a.destination(&dr);
                a.bytes = st.total_bytes;
                a.detail = Some(format!(
                    "format={}, overwrite={}, entries={}, files={}, skipped_symlinks={}, skipped_special={}",
                    format.as_str(),
                    req.overwrite,
                    st.entries,
                    st.files,
                    st.skipped_symlinks,
                    st.skipped_special
                ));
                self.audit(p, ctx, a);
                Ok(ExtractOutcome {
                    dest: dr.path.display().to_string(),
                    entries: st.entries as u64,
                    files: st.files,
                    bytes: st.total_bytes,
                    skipped_symlinks: st.skipped_symlinks,
                    skipped_special: st.skipped_special,
                })
            }
            Err(e) => {
                // 超限/穿越/冲突：错误在检测点即刻中止循环，这里当场清理本次半成品；
                // 清理失败的路径必须回写进错误信息，不能让用户留下面上看不见的残留。
                let leftovers = st.cleanup();
                let e = if leftovers.is_empty() {
                    e
                } else {
                    e.with_note(&leftover_note(&leftovers))
                };
                self.fail_resolved(p, ctx, AuditAction::Extract, &dr, e)
            }
        }
    }

    fn run_extract(
        &self,
        archive: &Path,
        format: ArchiveFormat,
        st: &mut ExtractState,
        quota: Option<&QuotaLimit>,
    ) -> Result<(), FsError> {
        match format {
            ArchiveFormat::Zip => self.extract_zip(archive, st, quota),
            ArchiveFormat::TarGz => self.extract_tar_gz(archive, st, quota),
        }
    }

    fn extract_zip(
        &self,
        archive: &Path,
        st: &mut ExtractState,
        quota: Option<&QuotaLimit>,
    ) -> Result<(), FsError> {
        let file = fsio::open_read(archive)?;
        let mut zip = zip::ZipArchive::new(file).map_err(|e| zip_err(archive, e))?;
        for i in 0..zip.len() {
            let mut entry = zip.by_index(i).map_err(|e| zip_err(archive, e))?;
            st.count_entry()?;
            let name = entry.name().to_string();
            let rel = safe_rel(&name)?;
            let mode = entry.unix_mode().unwrap_or(0);
            let kind_bits = mode & 0o170000;
            if kind_bits == 0o120000 {
                st.skipped_symlinks += 1;
                continue;
            }
            if entry.is_dir() || name.ends_with('/') {
                st.ensure_dir(&rel)?;
                continue;
            }
            if kind_bits != 0 && kind_bits != 0o100000 {
                st.skipped_special += 1;
                continue;
            }
            let size = entry.size();
            self.extract_file(archive, &mut entry, &rel, size, st, quota)?;
        }
        Ok(())
    }

    fn extract_tar_gz(
        &self,
        archive: &Path,
        st: &mut ExtractState,
        quota: Option<&QuotaLimit>,
    ) -> Result<(), FsError> {
        let file = fsio::open_read(archive)?;
        let decoder = flate2::read::GzDecoder::new(file);
        let mut tar = tar::Archive::new(decoder);
        let entries = tar
            .entries()
            .map_err(|e| io_error_ctx(archive, e, "读取 tar.gz 失败"))?;
        for entry in entries {
            let mut entry = entry.map_err(|e| io_error_ctx(archive, e, "读取 tar.gz 条目失败"))?;
            st.count_entry()?;
            let path = entry
                .path()
                .map_err(|e| io_error_ctx(archive, e, "读取 tar.gz 条目路径失败"))?
                .to_string_lossy()
                .to_string();
            let rel = safe_rel(&path)?;
            let kind = entry.header().entry_type();
            if kind.is_symlink() || kind.is_hard_link() {
                st.skipped_symlinks += 1;
                continue;
            }
            if kind.is_dir() {
                st.ensure_dir(&rel)?;
                continue;
            }
            if kind.is_file() {
                let size = entry
                    .header()
                    .size()
                    .map_err(|e| io_error_ctx(archive, e, "读取 tar.gz 条目大小失败"))?;
                self.extract_file(archive, &mut entry, &rel, size, st, quota)?;
            } else {
                st.skipped_special += 1;
            }
        }
        Ok(())
    }

    fn extract_file<R: Read>(
        &self,
        archive: &Path,
        reader: &mut R,
        rel: &Path,
        declared: u64,
        st: &mut ExtractState,
        quota: Option<&QuotaLimit>,
    ) -> Result<(), FsError> {
        if declared > st.limits.max_entry_bytes {
            return Err(FsError::FileTooLarge(format!(
                "单条解压体积 {} 字节超过上限 {} 字节（{}）",
                declared,
                st.limits.max_entry_bytes,
                rel.display()
            )));
        }
        if let Some(parent) = rel.parent().filter(|p| !p.as_os_str().is_empty()) {
            st.ensure_dir(parent)?;
        }
        let target = st.dest.join(rel);
        let (new_file, old_size) = match fs::symlink_metadata(&target) {
            Ok(meta) if meta.file_type().is_symlink() => {
                return Err(FsError::Escape(format!(
                    "解压目标已存在符号链接，拒绝覆盖: {}",
                    target.display()
                )));
            }
            Ok(meta) if meta.is_dir() => {
                return Err(FsError::Conflict(format!(
                    "解压目标已存在同名目录: {}",
                    target.display()
                )));
            }
            Ok(meta) => {
                if !st.overwrite {
                    return Err(FsError::Conflict(format!(
                        "解压目标已存在同名文件: {}（如需覆盖请勾选）",
                        target.display()
                    )));
                }
                (false, meta.len())
            }
            Err(e) if e.kind() == io::ErrorKind::NotFound => (true, 0),
            Err(e) => return Err(io_error(&target, e)),
        };
        if st.total_bytes.saturating_add(declared) > st.limits.max_total_bytes {
            return Err(FsError::TooLarge(format!(
                "解压累计字节超过上限 {} 字节（条目 {}）",
                st.limits.max_total_bytes,
                rel.display()
            )));
        }
        let projected_delta = st.delta_bytes + declared as i64 - old_size as i64;
        let projected_files = st.delta_files + i64::from(new_file);
        self.enforce_quota(quota, projected_delta, projected_files)?;

        let mut out = open_extract_target(&target, new_file)?;
        if new_file {
            // 先登记再写：写一半失败时由 `extract` 的统一清理按记录移除半成品。
            st.created.push((target.clone(), false));
        }
        let mut written = 0u64;
        let mut buf = vec![0u8; 64 * 1024];
        let write_result = (|| -> Result<u64, FsError> {
            loop {
                let n = reader
                    .read(&mut buf)
                    .map_err(|e| io_error_ctx(archive, e, "读取压缩包条目失败"))?;
                if n == 0 {
                    break;
                }
                written = written.saturating_add(n as u64);
                if written > declared {
                    return Err(FsError::TooLarge(format!(
                        "条目实际解出 {} 字节超过声明 {} 字节，疑似损坏或恶意压缩包（{}）",
                        written,
                        declared,
                        rel.display()
                    )));
                }
                if written > st.limits.max_entry_bytes {
                    return Err(FsError::FileTooLarge(format!(
                        "单条解压体积超过上限 {} 字节（{}）",
                        st.limits.max_entry_bytes,
                        rel.display()
                    )));
                }
                if st.total_bytes.saturating_add(written) > st.limits.max_total_bytes {
                    return Err(FsError::TooLarge(format!(
                        "解压累计字节超过上限 {} 字节（条目 {}）",
                        st.limits.max_total_bytes,
                        rel.display()
                    )));
                }
                out.write_all(&buf[..n]).map_err(|e| io_error(&target, e))?;
            }
            Ok(written)
        })();
        drop(out);
        let written = write_result?;
        st.total_bytes = st.total_bytes.saturating_add(written);
        st.files += 1;
        st.delta_bytes += written as i64 - old_size as i64;
        if new_file {
            st.delta_files += 1;
        }
        self.enforce_quota(quota, st.delta_bytes, st.delta_files)?;
        Ok(())
    }

    fn plan_sources(
        &self,
        p: &Principal,
        sources: &[String],
        limits: ArchiveLimits,
    ) -> Result<Plan, FsError> {
        let mut plan = Plan::default();
        let mut names = HashSet::new();
        for raw in sources {
            let r = self.resolve(p, raw, PathMode::ExistingLink)?;
            let base = r
                .path
                .file_name()
                .and_then(|n| n.to_str())
                .ok_or_else(|| FsError::Denied(format!("路径缺少可用的文件名: {raw}")))?;
            let meta = fs::symlink_metadata(&r.path).map_err(|e| io_error(&r.path, e))?;
            if meta.file_type().is_symlink() {
                plan.skipped_symlinks += 1;
                continue;
            }
            if meta.is_dir() {
                push_entry(
                    &mut plan,
                    &mut names,
                    base.to_string(),
                    r.path.clone(),
                    true,
                    0,
                    mode_of(&meta, 0o755),
                    mtime_of(&meta),
                    limits,
                )?;
                self.walk_dir(&r.path, base, 1, &mut plan, &mut names, limits)?;
            } else if meta.is_file() {
                push_entry(
                    &mut plan,
                    &mut names,
                    base.to_string(),
                    r.path.clone(),
                    false,
                    meta.len(),
                    mode_of(&meta, 0o644),
                    mtime_of(&meta),
                    limits,
                )?;
            } else {
                plan.skipped_special += 1;
            }
        }
        Ok(plan)
    }

    #[allow(clippy::too_many_arguments)]
    fn walk_dir(
        &self,
        dir: &Path,
        prefix: &str,
        depth: usize,
        plan: &mut Plan,
        names: &mut HashSet<String>,
        limits: ArchiveLimits,
    ) -> Result<(), FsError> {
        if depth > limits.max_depth {
            return Err(FsError::TooLarge(format!(
                "打包目录深度超过上限 {}: {}",
                limits.max_depth,
                dir.display()
            )));
        }
        let mut items: Vec<fs::DirEntry> = fs::read_dir(dir)
            .map_err(|e| io_error(dir, e))?
            .collect::<Result<_, _>>()
            .map_err(|e| io_error(dir, e))?;
        items.sort_by_key(|e| e.file_name());
        for item in items {
            let name = item
                .file_name()
                .into_string()
                .map_err(|_| FsError::Denied("目录含非 UTF-8 名称".into()))?;
            let rel = format!("{prefix}/{name}");
            let meta = fs::symlink_metadata(item.path()).map_err(|e| io_error(&item.path(), e))?;
            if meta.file_type().is_symlink() {
                plan.skipped_symlinks += 1;
                continue;
            }
            if meta.is_dir() {
                push_entry(
                    plan,
                    names,
                    rel.clone(),
                    item.path(),
                    true,
                    0,
                    mode_of(&meta, 0o755),
                    mtime_of(&meta),
                    limits,
                )?;
                self.walk_dir(&item.path(), &rel, depth + 1, plan, names, limits)?;
            } else if meta.is_file() {
                push_entry(
                    plan,
                    names,
                    rel,
                    item.path(),
                    false,
                    meta.len(),
                    mode_of(&meta, 0o644),
                    mtime_of(&meta),
                    limits,
                )?;
            } else {
                plan.skipped_special += 1;
            }
        }
        Ok(())
    }
}
