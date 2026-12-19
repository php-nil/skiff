//! 管理员面文件操作：列目录、读/写/复制、归档、回收站与配额。

use super::*;

impl AdminFs {
    pub fn new(cfg: &WebConfig, db: Arc<Db>) -> Self {
        let protected = kernel_protected_paths(
            &cfg.data_dir,
            &cfg.config_path,
            cfg.tls_cert.as_deref(),
            cfg.tls_key.as_deref(),
        );
        Self::with_protected(
            cfg.data_dir.clone(),
            cfg.web_root.clone(),
            db,
            cfg.trash_retention_days,
            protected,
        )
    }

    pub fn with_paths(data_dir: PathBuf, web_root: PathBuf, db: Arc<Db>) -> Self {
        let protected = data_protected_paths(&data_dir);
        Self::with_protected(data_dir, web_root, db, 30, protected)
    }

    pub fn with_options(
        data_dir: PathBuf,
        web_root: PathBuf,
        db: Arc<Db>,
        trash_retention_days: u32,
    ) -> Self {
        let protected = data_protected_paths(&data_dir);
        Self::with_protected(data_dir, web_root, db, trash_retention_days, protected)
    }

    pub fn with_protected(
        data_dir: PathBuf,
        web_root: PathBuf,
        db: Arc<Db>,
        trash_retention_days: u32,
        protected: Vec<PathBuf>,
    ) -> Self {
        let site_root = web_root.join("sites");
        let fs_cfg = FsConfig {
            site_root: site_root.to_string_lossy().to_string(),
            // 进程内直调 Fs（不走 HTTP/UDS 分帧），单次写上限放开到单文件自然上限
            // 4 GiB；`write_kernel` 原本受默认 256 KiB 限制，包正文（数十 MB）无法直接写。
            max_request_bytes: MAX_FILE_BYTES as usize,
            trash: TrashConfig {
                root: data_dir.join("trash"),
                retention_secs: i64::from(trash_retention_days.max(1)) * 86_400,
                ..TrashConfig::default()
            },
            protected_paths: protected.clone(),
            ..FsConfig::default()
        };
        Self {
            fs: Fs::new(
                fs_cfg,
                Arc::new(DbAuditSink {
                    db: Arc::clone(&db),
                }),
                Arc::new(DbTrashStore {
                    db: Arc::clone(&db),
                }),
                Arc::new(DbQuotaTracker {
                    db: Arc::clone(&db),
                }),
            ),
            db,
            protected,
            root_candidates: tree_roots(&web_root),
            seq: AtomicU64::new(1),
        }
    }

    fn principal(user: &str) -> Principal {
        Principal::admin(user)
    }

    fn ctx(&self) -> OpContext {
        let n = self.seq.fetch_add(1, Ordering::Relaxed);
        OpContext::new(format!("web-fs-{}-{}", skiff_fs::now_secs(), n))
    }

    /// 内核数据根硬拒：administrator 也不可读写 `data/`、`data/plugins`、`data/official`。
    ///
    /// 先做 lexical 校验（与 `skiff-fs` 的路径规则一致），再对「已存在的目标 / 待创建
    /// 目标的父目录」做 canonical 化，防止通过符号链接绕回数据根。
    ///
    /// `reject_root` 只对变更操作打开：浏览 `/` 是合理的，但改名/删除/新建到根上
    /// 没有语义（`skiff-fs` 也会因缺父目录而拒绝）。
    fn guard(&self, raw: &str, create: bool, reject_root: bool) -> Result<(), FsError> {
        if raw.is_empty() {
            return Err(FsError::Denied("路径不能为空".into()));
        }
        if raw.contains('\0') || skiff_model::has_parent_segment(raw) {
            return Err(FsError::Denied("路径含非法片段".into()));
        }
        let p = Path::new(raw);
        if !p.is_absolute() {
            return Err(FsError::Denied("路径必须是绝对路径".into()));
        }
        let probe = if p.exists() {
            std::fs::canonicalize(p).ok()
        } else if create {
            p.parent()
                .and_then(|parent| std::fs::canonicalize(parent).ok())
                .map(|parent| match p.file_name() {
                    Some(name) => parent.join(name),
                    None => parent,
                })
        } else {
            // 读/删等期望目标存在的操作：父目录可达说明只是目标不存在，报 404；
            // 但先做数据根硬拒——受保护目录下「不存在的子路径」也必须是 403，
            // 不能因为不存在就变成 404（那会泄露目录结构且绕过硬拒口径）。
            match p
                .parent()
                .and_then(|parent| std::fs::canonicalize(parent).ok())
            {
                Some(parent) => {
                    let joined = match p.file_name() {
                        Some(name) => parent.join(name),
                        None => parent,
                    };
                    if let Some(root) = skiff_fs::protected_hit(&self.protected, &joined) {
                        return Err(FsError::Denied(format!(
                            "内核运行配置或数据目录受保护，文件管理不能访问: {raw}（命中 {}）",
                            root.display()
                        )));
                    }
                    return Err(FsError::NotFound(format!("{raw} 不存在")));
                }
                None => None,
            }
        };
        let probe = match probe {
            Some(p) => p,
            None => {
                return Err(FsError::Denied(format!(
                    "无法解析目标路径（父目录不存在或不可访问）: {raw}"
                )))
            }
        };
        if let Some(root) = skiff_fs::protected_hit(&self.protected, &probe) {
            return Err(FsError::Denied(format!(
                "内核运行配置或数据目录受保护，文件管理不能访问: {raw}（命中 {}）",
                root.display()
            )));
        }
        if reject_root && is_root(&probe) {
            return Err(FsError::Denied("不能操作根目录".into()));
        }
        Ok(())
    }

    fn is_protected_child(&self, child: &Path) -> bool {
        match std::fs::canonicalize(child) {
            Ok(resolved) => skiff_fs::protected_hit(&self.protected, &resolved).is_some(),
            Err(_) => false,
        }
    }

    pub fn list(&self, user: &str, path: &str) -> Result<Listing, FsError> {
        self.guard(path, false, false)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let page = self.fs.list(
            &p,
            &ctx,
            &ListRequest {
                path: path.to_string(),
                page: 1,
                page_size: 1000,
            },
        )?;
        // 归一后的目录路径：用于拼子项与硬拒判定（list 本身不返回目录名）。
        let dir = self.fs.resolve(&p, path, skiff_fs::PathMode::Existing)?;
        let mut entries = Vec::with_capacity(page.entries.len());
        for e in page.entries {
            let child = dir.path.join(&e.name);
            if self.is_protected_child(&child) {
                continue;
            }
            entries.push(DirEntry {
                name: e.name,
                dir: e.kind == skiff_fs::PathKind::Dir,
                symlink: e.kind == skiff_fs::PathKind::Symlink,
                size: e.size,
                mtime: e.mtime,
                mode: e.mode,
                owner: e.owner,
                nlink: e.nlink,
                link_target: e.link_target,
            });
        }
        entries.sort_by(|a, b| {
            b.dir
                .cmp(&a.dir)
                .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
        });
        Ok(Listing {
            path: dir.path.display().to_string(),
            parent: dir.path.parent().map(|p| p.display().to_string()),
            entries,
            truncated: page.has_more || page.total > 1000,
        })
    }

    /// 左栏目录树的根入口（只返回存在的、未被内核保护的目录）。
    pub fn roots(&self) -> Vec<RootEntry> {
        self.root_candidates
            .iter()
            .filter(|r| Path::new(&r.path).is_dir() && !self.is_protected_child(Path::new(&r.path)))
            .cloned()
            .collect()
    }

    /// 目录树懒展开：只返回子目录名（受保护子项已过滤）。
    pub fn list_dirs(&self, user: &str, path: &str) -> Result<Vec<String>, FsError> {
        let listing = self.list(user, path)?;
        Ok(listing
            .entries
            .into_iter()
            .filter(|e| e.dir)
            .map(|e| e.name)
            .collect())
    }

    /// 元数据（不跟随符号链接）；上传续传前用它核对当前大小。
    pub fn stat(&self, user: &str, path: &str) -> Result<skiff_fs::StatInfo, FsError> {
        self.guard(path, false, false)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.stat(
            &p,
            &ctx,
            &skiff_fs::StatRequest {
                path: path.to_string(),
                with_hash: false,
            },
        )
    }

    /// 按区间读取原始字节（下载流式输出使用；单次仍是 256 KiB 上限）。
    pub fn read_chunk(
        &self,
        user: &str,
        path: &str,
        offset: u64,
        max_bytes: usize,
    ) -> Result<skiff_fs::ReadChunk, FsError> {
        self.guard(path, false, false)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.read(
            &p,
            &ctx,
            &ReadRequest {
                path: path.to_string(),
                offset,
                max_bytes,
            },
        )
    }

    /// 上传分片：首片按原子替换创建，后续片按偏移写入。
    ///
    /// 续传前核对磁盘当前大小与 `offset`，不一致直接 `fs.conflict`，避免静默写出空洞。
    pub fn upload_chunk(
        &self,
        user: &str,
        path: &str,
        offset: u64,
        data: &[u8],
    ) -> Result<WriteResult, FsError> {
        self.guard(path, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let mode = if offset == 0 {
            if let Ok(info) = self.fs.stat(
                &p,
                &ctx,
                &skiff_fs::StatRequest {
                    path: path.to_string(),
                    with_hash: false,
                },
            ) {
                if info.kind == skiff_fs::PathKind::Dir {
                    return Err(FsError::Conflict("目标是目录，不能上传文件".into()));
                }
            }
            WriteMode::Replace
        } else {
            let info = self.fs.stat(
                &p,
                &ctx,
                &skiff_fs::StatRequest {
                    path: path.to_string(),
                    with_hash: false,
                },
            )?;
            if info.kind != skiff_fs::PathKind::File {
                return Err(FsError::NotFound("上传目标不存在或不是普通文件".into()));
            }
            if info.size != offset {
                return Err(FsError::Conflict(format!(
                    "上传分片偏移不一致：文件当前 {} 字节，分片从 {} 开始，请重新上传",
                    info.size, offset
                )));
            }
            WriteMode::At(offset)
        };
        let out = self.fs.write(
            &p,
            &ctx,
            &WriteRequest {
                path: path.to_string(),
                data: data.to_vec(),
                mode,
            },
        )?;
        Ok(WriteResult {
            path: out.path,
            size: out.size,
            sha256: out.sha256,
        })
    }

    /// 服务端复制（文件/目录）；覆盖仅管理员，默认拒绝覆盖。
    pub fn copy(
        &self,
        user: &str,
        from: &str,
        to: &str,
        overwrite: bool,
    ) -> Result<CopyResult, FsError> {
        self.guard(from, false, true)?;
        self.guard(to, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.copy(&p, &ctx, from, to, overwrite)?;
        Ok(CopyResult {
            from: out.from,
            to: out.to,
            bytes: out.bytes,
            entries: out.entries,
        })
    }

    /// 修改权限位。setuid 在 `skiff-fs` 内硬拒（Web 层不另写判定）。
    pub fn chmod(&self, user: &str, path: &str, mode: u32) -> Result<ChmodResult, FsError> {
        self.guard(path, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.chmod(&p, &ctx, path, mode)?;
        Ok(ChmodResult {
            path: out.path,
            mode: out.mode,
            previous: out.previous,
        })
    }

    /// 修改属主/属组。任意 `uid:gid` 允许，受保护路径仍由 `skiff-fs` 硬拒。
    pub fn chown(
        &self,
        user: &str,
        path: &str,
        uid: u32,
        gid: u32,
    ) -> Result<ChownResult, FsError> {
        self.guard(path, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.chown(&p, &ctx, path, uid, gid)?;
        Ok(ChownResult {
            path: out.path,
            owner: out.owner,
            root_owned: out.root_owned,
        })
    }

    /// 打包（zip / tar.gz）。源与目标都先过内核数据根硬拒。
    pub fn archive(
        &self,
        user: &str,
        sources: &[String],
        dest: &str,
        format: &str,
        overwrite: bool,
    ) -> Result<ArchiveResult, FsError> {
        if sources.is_empty() {
            return Err(FsError::Denied("请选择要压缩的文件或目录".into()));
        }
        for source in sources {
            self.guard(source, false, true)?;
        }
        self.guard(dest, true, true)?;
        let format = ArchiveFormat::parse(format)
            .ok_or_else(|| FsError::Unsupported("压缩格式仅支持 zip / tar.gz".into()))?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.archive(
            &p,
            &ctx,
            &ArchiveRequest {
                sources: sources.to_vec(),
                dest: dest.to_string(),
                format,
                overwrite,
            },
        )?;
        Ok(ArchiveResult {
            path: out.path,
            bytes: out.bytes,
            entries: out.entries,
            skipped_symlinks: out.skipped_symlinks,
            skipped_special: out.skipped_special,
        })
    }

    /// 解压到已存在的目标目录；目标与 `skiff-fs` 的受保护/配额执行点共用。
    pub fn extract(
        &self,
        user: &str,
        archive: &str,
        dest_dir: &str,
        overwrite: bool,
    ) -> Result<ExtractResult, FsError> {
        self.guard(archive, false, false)?;
        self.guard(dest_dir, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.extract(
            &p,
            &ctx,
            &ExtractRequest {
                archive: archive.to_string(),
                dest_dir: dest_dir.to_string(),
                overwrite,
            },
        )?;
        Ok(ExtractResult {
            dest: out.dest,
            files: out.files,
            bytes: out.bytes,
            skipped_symlinks: out.skipped_symlinks,
            skipped_special: out.skipped_special,
        })
    }

    /// 读取文本文件。二进制与超限文件返回 `truncated`/错误信息，页面据此只读。
    pub fn read(&self, user: &str, path: &str) -> Result<FileText, FsError> {
        self.guard(path, false, false)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let chunk = self.fs.read(
            &p,
            &ctx,
            &ReadRequest {
                path: path.to_string(),
                offset: 0,
                max_bytes: MAX_EDIT_BYTES,
            },
        )?;
        let text = String::from_utf8(chunk.bytes).map_err(|_| {
            FsError::Unsupported("二进制文件不支持在页面编辑（请用下载或命令行）".into())
        })?;
        Ok(FileText {
            path: chunk.path,
            text,
            size: chunk.size,
            truncated: !chunk.eof,
        })
    }

    /// 原子替换写。超限只读文件在此再次拒绝，避免「读到一半再保存」把原文件截断。
    pub fn write(&self, user: &str, path: &str, content: &str) -> Result<WriteResult, FsError> {
        self.write_with_mode(user, path, content, WriteMode::Replace)
    }

    /// 原地覆盖写（非原子、保留 inode）：仅用于单文件 bind mount 内的热重载配置。
    ///
    /// 原子 rename 会把宿主路径换成新 inode，而容器内挂载仍指向旧 inode；要让
    /// FPM 热重载读到新内容，必须写回同一个 inode。审计 `atomic=false`。
    pub fn write_in_place(
        &self,
        user: &str,
        path: &str,
        content: &str,
    ) -> Result<WriteResult, FsError> {
        self.write_with_mode(user, path, content, WriteMode::ReplaceInPlace)
    }

    fn write_with_mode(
        &self,
        user: &str,
        path: &str,
        content: &str,
        mode: WriteMode,
    ) -> Result<WriteResult, FsError> {
        self.guard(path, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        if let Ok(meta) = std::fs::metadata(path) {
            if meta.is_dir() {
                return Err(FsError::Conflict("目标是目录，不能写入".into()));
            }
            if meta.len() > MAX_EDIT_BYTES as u64 {
                return Err(FsError::Denied(
                    "文件超过 256 KiB 编辑上限，页面只读；请用命令行或下载后处理".into(),
                ));
            }
        }
        if content.len() > MAX_EDIT_BYTES {
            return Err(FsError::TooLarge(format!(
                "内容 {} 字节超过 {} 字节上限",
                content.len(),
                MAX_EDIT_BYTES
            )));
        }
        let out = self.fs.write(
            &p,
            &ctx,
            &WriteRequest {
                path: path.to_string(),
                data: content.as_bytes().to_vec(),
                mode,
            },
        )?;
        Ok(WriteResult {
            path: out.path,
            size: out.size,
            sha256: out.sha256,
        })
    }

    pub fn mkdir(&self, user: &str, path: &str) -> Result<String, FsError> {
        self.guard(path, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.mkdir(&p, &ctx, path).map(|o| o.path)
    }

    pub fn rename(&self, user: &str, from: &str, to: &str) -> Result<(), FsError> {
        self.guard(from, false, true)?;
        self.guard(to, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.rename(&p, &ctx, from, to, false)?;
        Ok(())
    }

    /// 删除改为移入回收站；返回 `trash_id` 供页面提示「可恢复」。
    pub fn remove(&self, user: &str, path: &str) -> Result<RemoveResult, FsError> {
        self.guard(path, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        let out = self.fs.remove(&p, &ctx, path, false)?;
        Ok(RemoveResult {
            path: out.path,
            trash_id: out.trash_id,
        })
    }

    /// 回收站列表（管理员可见全部；插件条目只读展示，恢复仍受路径硬拒）。
    pub fn trash_list(&self, user: &str) -> Result<Vec<TrashItem>, FsError> {
        let p = Self::principal(user);
        let ctx = self.ctx();
        let rows = self.fs.trash_list(&p, &ctx)?;
        Ok(rows.into_iter().map(TrashItem::from).collect())
    }

    /// 恢复原位置。恢复前再次做受保护路径硬拒，避免旧条目绕过页面守卫。
    pub fn trash_restore(
        &self,
        user: &str,
        id: &str,
        overwrite: bool,
    ) -> Result<RestoreOutcome, FsError> {
        let entry = self
            .db
            .trash_get(id)
            .map_err(|e| FsError::Io(format!("读取回收站条目失败: {e}")))?
            .ok_or_else(|| FsError::NotFound("回收站条目不存在或已清理".into()))?;
        self.guard(&entry.original_path, true, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.restore(&p, &ctx, id, overwrite)
    }

    /// 彻底删除单条。
    pub fn trash_purge(&self, user: &str, id: &str) -> Result<(), FsError> {
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.purge(&p, &ctx, id)?;
        Ok(())
    }

    /// 清空回收站（逐条彻底删除，失败条目保留并回报）。
    pub fn trash_clear(&self, user: &str) -> Result<ClearTrashOutcome, FsError> {
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.clear_trash(&p, &ctx)
    }

    /// 到期清理（内置任务 `trash-prune` 调用）。返回释放字节数。
    pub fn trash_prune(&self) -> Result<u64, FsError> {
        let ctx = self.ctx();
        self.fs.prune_trash(&ctx)
    }

    /// 配额列表：只展示已设置上限的条目；受保护路径同样过滤掉（防御旧数据/手工写库）。
    pub fn quota_list(&self, user: &str) -> Result<Vec<QuotaSnapshot>, FsError> {
        let p = Self::principal(user);
        let rows = self.fs.quota_list(&p)?;
        Ok(rows
            .into_iter()
            .filter(|q| q.max_bytes.is_some() || q.max_files.is_some())
            .filter(|q| self.guard(&q.root, false, true).is_ok())
            .collect())
    }

    pub fn quota_set(
        &self,
        user: &str,
        root: &str,
        max_bytes: Option<u64>,
        max_files: Option<u64>,
    ) -> Result<QuotaSnapshot, FsError> {
        self.guard(root, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.quota_set(&p, &ctx, root, max_bytes, max_files)
    }

    pub fn quota_cancel(&self, user: &str, root: &str) -> Result<QuotaSnapshot, FsError> {
        self.guard(root, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.quota_cancel(&p, &ctx, root)
    }

    pub fn quota_scan(&self, user: &str, root: &str) -> Result<QuotaSnapshot, FsError> {
        self.guard(root, false, true)?;
        let p = Self::principal(user);
        let ctx = self.ctx();
        self.fs.quota_scan(&p, &ctx, root)
    }
}
