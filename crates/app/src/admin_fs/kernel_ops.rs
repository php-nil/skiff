//! 内核自身文件写入通道（`write_kernel` 系列）：唯一入口，逐次留 fs 审计。

use super::*;

impl AdminFs {
    /// 内核自身写文件（含 `/etc` 下的系统配置）：**唯一入口**，每次写一条 `fs.write` 审计。
    ///
    /// 与 Web 文件管理器共用同一个 `Fs` 实例：同一套临时文件 + rename 原子替换、
    /// 同一张 `audit` 表、同一份路径代数。差别只在主体——[`Principal::kernel`]
    /// 不走授权根，且允许写内核受保护前缀（数据根、运行配置、TLS 材料），
    /// 前提是内核自己的 `config.toml` 与 `data/` 必须由它维护。
    pub fn write_kernel(&self, path: &Path, bytes: &[u8]) -> Result<(), String> {
        let ctx = OpContext::new(self.kernel_request_id("write"));
        let principal = Principal::kernel(KERNEL_ACTOR);
        let req = WriteRequest {
            path: path.to_string_lossy().to_string(),
            data: bytes.to_vec(),
            mode: WriteMode::Replace,
        };
        self.fs
            .write(&principal, &ctx, &req)
            .map(|_| ())
            .map_err(|e| format!("{}：{}", path.display(), e.message()))
    }

    /// 内核自身写文件并指定权限位。
    ///
    /// 脚本（0755）、私钥（0600）这类「权限就是语义」的文件不能只靠 umask：
    /// 新建文件的默认位是 0644，漏了 chmod 会让脚手架脚本不可执行、私钥过宽。
    /// 正文写入仍是一次原子替换；权限位单独留一条 `fs.chmod` 审计。
    pub fn write_kernel_mode(&self, path: &Path, bytes: &[u8], mode: u32) -> Result<(), String> {
        self.write_kernel(path, bytes)?;
        self.chmod_kernel(path, mode)
    }

    /// 内核自身改权限位；非 Unix 平台没有权限位语义，视为成功。
    ///
    /// 开发机 Windows 也跑 `test-win` job：把「不支持」当失败会让建站、写脚本
    /// 这类路径在 Windows 上直接报错，而它们在部署形态（Linux）才需要权限位。
    pub fn chmod_kernel(&self, path: &Path, mode: u32) -> Result<(), String> {
        let ctx = OpContext::new(self.kernel_request_id("chmod"));
        match self
            .fs
            .chmod(
                &Principal::kernel(KERNEL_ACTOR),
                &ctx,
                &path.to_string_lossy(),
                mode,
            )
            .map(|_| ())
        {
            Ok(()) => Ok(()),
            Err(FsError::Unsupported(_)) => Ok(()),
            Err(e) => Err(format!("{}：{}", path.display(), e.message())),
        }
    }

    /// 「内容一致就不写」的内核落盘。
    ///
    /// 站点脚手架、PHP ini、启动脚本这类文件在每次建站/切环境时都会重算一遍，
    /// 内容没变就不该产生噪音审计，也不该刷新 mtime（mtime 会被运行环境页当作
    /// 「何时被改过」展示）。判定用只读比较，不经过文件通道。
    pub fn write_if_changed_kernel(
        &self,
        path: &Path,
        bytes: &[u8],
        mode: u32,
    ) -> Result<(), String> {
        if let Some(parent) = path.parent() {
            self.ensure_dir_kernel(parent)?;
        }
        let unchanged = std::fs::read(path).map(|old| old == bytes).unwrap_or(false);
        if unchanged {
            return Ok(());
        }
        self.write_kernel_mode(path, bytes, mode)
    }

    /// 内核自身改名。
    ///
    /// 注意语义：`skiff-fs` 的改名在目标已存在时是**两段式**（先删目标再移动），
    /// 不是 POSIX `rename` 的一次性替换。因此它适合「启用/停用配置」这类
    /// 目标本不该存在的开关动作；证书这类「读不到就握手失败」的文件要用
    /// [`Self::write_kernel`] 走原子替换，而不是先删后移。
    pub fn rename_kernel(&self, from: &Path, to: &Path) -> Result<(), String> {
        let ctx = OpContext::new(self.kernel_request_id("rename"));
        self.fs
            .rename(
                &Principal::kernel(KERNEL_ACTOR),
                &ctx,
                &from.to_string_lossy(),
                &to.to_string_lossy(),
                true,
            )
            .map(|_| ())
            .map_err(|e| format!("{} → {}：{}", from.display(), to.display(), e.message()))
    }

    /// 内核自身复制单个文件（保留原权限位）。
    ///
    /// 用于运行环境克隆这类「把用户代码复制到新目录」的动作；目标必须不存在，
    /// 否则报冲突——覆盖语义只在明确需要时由调用方先删。
    pub fn copy_kernel(&self, from: &Path, to: &Path) -> Result<(), String> {
        let ctx = OpContext::new(self.kernel_request_id("copy"));
        self.fs
            .copy(
                &Principal::kernel(KERNEL_ACTOR),
                &ctx,
                &from.to_string_lossy(),
                &to.to_string_lossy(),
                false,
            )
            .map(|_| ())
            .map_err(|e| format!("{} → {}：{}", from.display(), to.display(), e.message()))
    }

    /// 内核自身删目录树（`remove_kernel` 对目录是递归删）。
    ///
    /// Windows 上杀软/索引服务会短暂占用刚写入的文件，`remove_dir_all` 因此报
    /// `Directory not empty`（os error 145）；这里保留原有的有界退避重试，
    /// 目标本来就不存在时视为成功。
    pub fn remove_tree_kernel(&self, path: &Path) -> Result<(), String> {
        if !path.exists() {
            return Ok(());
        }
        let mut delay = std::time::Duration::from_millis(20);
        for attempt in 0..6 {
            match self.remove_kernel(path) {
                Ok(()) => return Ok(()),
                Err(e) if attempt < 5 => {
                    tracing::debug!(path = %path.display(), error = %e, "删除目录失败，重试");
                    std::thread::sleep(delay);
                    delay = delay.saturating_mul(2);
                }
                Err(e) => return Err(e),
            }
        }
        Ok(())
    }

    /// 内核自身删文件。
    ///
    /// `permanent = true`：系统文件不进回收站——把 `daemon.json`、vhost 这类
    /// 配置留在 trash 里既没用，又会让「删了但还在」误导排障。
    pub fn remove_kernel(&self, path: &Path) -> Result<(), String> {
        let ctx = OpContext::new(self.kernel_request_id("remove"));
        let principal = Principal::kernel(KERNEL_ACTOR);
        self.fs
            .remove(&principal, &ctx, &path.to_string_lossy(), true)
            .map(|_| ())
            .map_err(|e| format!("{}：{}", path.display(), e.message()))
    }

    /// 内核自身建目录（含 `/etc` 下的系统目录）：逐级补齐已缺失的部分。
    ///
    /// 存在的目录不算错——调用方要的是「这个目录在」，不是「刚创建成功」。
    /// 每一级真正新建的目录各留一条 `fs.mkdir` 审计，因此这里不能用
    /// `create_dir_all` 一把梭（那样审计里只剩一行、也拿不到路径代数）。
    pub fn ensure_dir_kernel(&self, path: &Path) -> Result<(), String> {
        let mut missing: Vec<PathBuf> = Vec::new();
        let mut cur = Some(path);
        while let Some(p) = cur {
            if p.exists() {
                break;
            }
            missing.push(p.to_path_buf());
            cur = p.parent();
        }
        // 末级已存在但**不是目录**（被同名普通文件占住）时，上面的循环会直接 break、
        // 什么都不做并返回成功，调用方于是在后续写入上拿到一个语焉不详的底层错误
        // （2026-11-21 CI 复现：`backups/db` 被文件占住 → 报「无法打开数据库」）。
        // `create_dir_all` 的语义在这里必须显式兑现：目标存在但不是目录就是失败。
        if path.exists() && !path.is_dir() {
            return Err(format!(
                "{}：目标已存在但不是目录（同名文件占用）",
                path.display()
            ));
        }
        let principal = Principal::kernel(KERNEL_ACTOR);
        for dir in missing.iter().rev() {
            let ctx = OpContext::new(self.kernel_request_id("mkdir"));
            match self.fs.mkdir(&principal, &ctx, &dir.to_string_lossy()) {
                Ok(_) => {}
                // 并发建同名目录：目标已存在即可继续，其余错误如实上抛。
                Err(e) if dir.exists() => {
                    tracing::debug!(path = %dir.display(), error = %e, "目录已由并发路径创建");
                }
                Err(e) => {
                    return Err(format!("{}：{}", dir.display(), e.message()));
                }
            }
        }
        Ok(())
    }

    /// 请求 id 只是审计里的关联字段；`seq` 保证同一秒内多次写不撞。
    fn kernel_request_id(&self, op: &str) -> String {
        let n = self.seq.fetch_add(1, Ordering::Relaxed);
        format!("system-{op}-{}-{n}", std::process::id())
    }
}
