//! 站点备份与恢复：内核只准备目录并提交 `tar` 作业，打包/校验/解包都在 exec 通道里跑。

use std::path::PathBuf;
use std::sync::Arc;
use std::time::Instant;

use chrono::Local;
use serde_json::Value;
use skiff_sched::{ErrorClass, ErrorPhase, ExecError, ExecOutput};

use crate::host::KernelExec;

use super::builtins::{builtin_error, exec_failure_reason, tar_binary, BuiltinCtx};
use super::service::TaskService;
use super::{site_backup_task_id, BUILTIN_SITE_BACKUP, SITE_BACKUP_TIMEOUT_SECS};

impl TaskService {
    /// 站点备份：内核只负责「准备目录 + 提交作业」，打包交给 `tar`。
    ///
    /// 与安装包同一逻辑：内核动作没有授权问题（内核是授出方），但**必须经过同一条
    /// 通道、留下同两类记录**——`audit` 记请求（谁让哪个二进制做什么），
    /// `jobs` / `job_logs` 记过程（打了多久、输出什么、退出码多少）。
    pub(super) async fn site_backup(
        &self,
        ctx: &BuiltinCtx,
        timeout_secs: u64,
    ) -> Result<ExecOutput, ExecError> {
        let started = Instant::now();
        let domain = ctx
            .payload
            .get("domain")
            .and_then(Value::as_str)
            .ok_or_else(|| {
                ExecError::new(
                    ErrorClass::InvalidParams,
                    ErrorPhase::Call,
                    format!("{BUILTIN_SITE_BACKUP}：payload 缺少 domain"),
                )
            })?
            .to_string();

        // 站点记录是同步 SQLite 读，投到有界阻塞车道，别占 tokio worker。
        let db = Arc::clone(&self.db);
        let key = domain.clone();
        let root_dir = crate::db_async::run(move || {
            db.site_by_domain(&key).ok().flatten().map(|s| s.root_dir)
        })
        .await
        .map_err(|e| builtin_error(BUILTIN_SITE_BACKUP, "读取站点记录", None, None, e))?
        .ok_or_else(|| {
            ExecError::new(
                ErrorClass::InvalidParams,
                ErrorPhase::Call,
                format!("{BUILTIN_SITE_BACKUP}：站点 {domain} 不存在"),
            )
        })?;

        let root = PathBuf::from(&root_dir);
        let root = if root.is_absolute() {
            root
        } else {
            self.web_root.join(root)
        };
        if !root.is_dir() {
            return Err(ExecError::new(
                ErrorClass::InvalidParams,
                ErrorPhase::Call,
                format!("{BUILTIN_SITE_BACKUP}：站点目录不存在: {}", root.display()),
            ));
        }

        // 备份目录走内核 fs 原语：与文件管理器同一套路径代数，每次建目录留 `fs.mkdir` 审计。
        let dir = self.data_dir.join("backups").join("sites").join(&domain);
        crate::admin_fs::AdminFs::with_options(
            self.data_dir.clone(),
            self.web_root.clone(),
            Arc::clone(&self.db),
            self.trash_retention_days,
        )
        .ensure_dir_kernel(&dir)
        .map_err(|e| {
            builtin_error(
                BUILTIN_SITE_BACKUP,
                "创建站点备份目录",
                Some(&dir),
                Some("检查数据目录空间、属主与挂载状态后重试"),
                e,
            )
        })?;

        let ts = Local::now().format("%Y%m%d-%H%M%S").to_string();
        let path = dir.join(format!("{ts}.tar"));
        let archive = path.to_string_lossy().to_string();
        let tar = tar_binary().ok_or_else(|| {
            ExecError::new(
                ErrorClass::Unavailable,
                ErrorPhase::Ensure,
                format!("{BUILTIN_SITE_BACKUP}：找不到 tar（已查 /usr/bin/tar、/bin/tar）"),
            )
        })?;

        let outcome = KernelExec {
            title: format!("站点备份 {domain}"),
            target_id: ctx.task_id.clone(),
            origin: "sched",
            binary: tar,
            argv: vec![
                "-cf".to_string(),
                archive.clone(),
                "-C".to_string(),
                root.to_string_lossy().to_string(),
                ".".to_string(),
            ],
            timeout_secs,
        }
        .run(&self.db, &self.jobs)
        .await
        .map_err(|e| {
            ExecError::new(
                ErrorClass::Unavailable,
                ErrorPhase::Ensure,
                format!("{BUILTIN_SITE_BACKUP}：提交备份作业失败（{domain}）：{e}"),
            )
        })?;

        if !outcome.success {
            // 错误类跟着作业走：超时不是「打包失败」，取消也不是；三者用户要做的事不同。
            let class = match outcome.error_class.as_deref() {
                Some("timeout") => ErrorClass::Timeout,
                Some("channel") => ErrorClass::Spawn,
                Some("cancelled") => ErrorClass::Cancelled,
                _ => ErrorClass::ExecutorFailed,
            };
            let reason = exec_failure_reason(&outcome);
            return Err(ExecError::new(
                class,
                ErrorPhase::Call,
                format!(
                    "{BUILTIN_SITE_BACKUP}：打包站点目录失败：{}（作业 {}，状态 {}）：{reason}",
                    root.display(),
                    outcome.job_id,
                    outcome.status
                ),
            ));
        }

        let bytes = std::fs::metadata(&path)
            .map(|m| m.len() as usize)
            .unwrap_or(0);
        tracing::info!(
            lane = "maintenance",
            op = "site_backup",
            duration_ms = started.elapsed().as_millis() as u64,
            bytes,
            domain,
            job = %outcome.job_id,
            "维护任务完成"
        );
        Ok(ExecOutput {
            verdict: None,
            detail: Some(format!(
                "archive={archive} size={bytes} job={}",
                outcome.job_id
            )),
            output_bytes: bytes,
        })
    }
}

/// 站点恢复的结果（供页面展示与审计）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SiteRestoreReport {
    /// 被恢复的归档文件名。
    pub archive: String,
    /// 恢复前自动快照的文件名（同目录，可再恢复回来）。
    pub snapshot: String,
}

impl TaskService {
    /// 恢复前的快速校验：站点、站点目录、归档都要存在且可用。
    ///
    /// 拆出来是因为恢复放到后台跑（三步 `tar` 作业远超 30 秒请求预算），
    /// 但「域名写错」「归档文件不存在」这类错误必须**立刻**返回给用户，
    /// 不能等后台跑起来才在任务中心里发现。
    pub fn check_restore_target(&self, domain: &str, archive: &str) -> Result<(), String> {
        crate::sites::validate_archive_name(archive)?;
        let root = self.site_root(domain)?;
        if !root.is_dir() {
            return Err(format!("站点目录不存在：{}", root.display()));
        }
        let path = crate::sites::archive_dir(&self.data_dir, domain).join(archive);
        let meta = std::fs::metadata(&path)
            .map_err(|e| format!("归档不可用：{}（{e}）", path.display()))?;
        if !meta.is_file() || meta.len() == 0 {
            return Err(format!("归档为空或不是普通文件：{}", path.display()));
        }
        Ok(())
    }

    /// 站点根（相对路径按 `web_root` 解析）。备份/恢复共用同一条解析规则。
    fn site_root(&self, domain: &str) -> Result<PathBuf, String> {
        let site = self
            .db
            .site_by_domain(domain)
            .map_err(|e| e.to_string())?
            .ok_or_else(|| format!("站点不存在：{domain}"))?;
        let root = PathBuf::from(&site.root_dir);
        Ok(if root.is_absolute() {
            root
        } else {
            self.web_root.join(root)
        })
    }

    /// 用归档覆盖站点目录（`sites.restore` 的执行体）。
    ///
    /// 三步都是 `tar` 作业：**预检**（`-tf`，只读校验归档可解析）→ **快照**
    /// （把当前目录打一份）→ **解包**（`-xf` 覆盖到站点根）。顺序不能换：
    /// - 预检失败说明归档损坏，此时一个字节都不该动站点目录；
    /// - 快照失败说明没有退路，宁可不恢复也不能让用户失去回滚能力。
    ///
    /// 目标 id 复用备份任务的 `builtin:site-backup:<域名>`：作业层按目标互斥，
    /// 恢复与调度器正在跑的打包不会同时写同一个站点目录。
    pub async fn restore_site(
        &self,
        domain: &str,
        archive: &str,
    ) -> Result<SiteRestoreReport, String> {
        self.check_restore_target(domain, archive)?;
        let root = self.site_root(domain)?;
        let dir = crate::sites::archive_dir(&self.data_dir, domain);
        let path = dir.join(archive);
        let tar =
            tar_binary().ok_or_else(|| "找不到 tar（已查 /usr/bin/tar、/bin/tar）".to_string())?;
        let archive_path = path.to_string_lossy().to_string();
        let root_path = root.to_string_lossy().to_string();
        let target_id = site_backup_task_id(domain);

        // 1. 预检：`tar -tf` 读完整份归档（只输出成员名，不落盘）。
        let check = KernelExec {
            title: format!("校验站点备份 {domain}"),
            target_id: target_id.clone(),
            origin: "site",
            binary: tar,
            argv: vec!["-tf".to_string(), archive_path.clone()],
            timeout_secs: SITE_BACKUP_TIMEOUT_SECS,
        }
        .run(&self.db, &self.jobs)
        .await
        .map_err(|e| format!("提交归档校验作业失败（{domain}）：{e}"))?;
        if !check.success {
            return Err(format!(
                "归档无法读取，未改动站点目录：{}（作业 {}）：{}",
                path.display(),
                check.job_id,
                exec_failure_reason(&check)
            ));
        }

        // 2. 快照：恢复是覆盖式的，先留一份当前状态，错了还能退回来。
        let stamp = Local::now().format("%Y%m%d-%H%M%S").to_string();
        let snapshot = crate::sites::pre_restore_name(&stamp);
        let snapshot_path = dir.join(&snapshot).to_string_lossy().to_string();
        let snap = KernelExec {
            title: format!("恢复前快照 {domain}"),
            target_id: target_id.clone(),
            origin: "site",
            binary: tar,
            argv: vec![
                "-cf".to_string(),
                snapshot_path.clone(),
                "-C".to_string(),
                root_path.clone(),
                ".".to_string(),
            ],
            timeout_secs: SITE_BACKUP_TIMEOUT_SECS,
        }
        .run(&self.db, &self.jobs)
        .await
        .map_err(|e| format!("提交恢复前快照作业失败（{domain}）：{e}"))?;
        if !snap.success {
            return Err(format!(
                "恢复前快照失败，已放弃恢复（站点目录未改动）：{}（作业 {}）：{}",
                root.display(),
                snap.job_id,
                exec_failure_reason(&snap)
            ));
        }

        // 3. 解包：`-xf` 到站点根，覆盖同名文件；归档里没有的文件保持原样。
        let extract = KernelExec {
            title: format!("恢复站点 {domain}"),
            target_id,
            origin: "site",
            binary: tar,
            argv: vec![
                "-xf".to_string(),
                archive_path.clone(),
                "-C".to_string(),
                root_path.clone(),
            ],
            timeout_secs: SITE_BACKUP_TIMEOUT_SECS,
        }
        .run(&self.db, &self.jobs)
        .await
        .map_err(|e| format!("提交恢复作业失败（{domain}）：{e}"))?;
        if !extract.success {
            return Err(format!(
                "解包失败，站点目录可能已被部分覆盖；恢复前快照在 {}（作业 {}）：{}",
                dir.join(&snapshot).display(),
                extract.job_id,
                exec_failure_reason(&extract)
            ));
        }

        tracing::info!(
            lane = "maintenance",
            op = "site_restore",
            domain,
            archive,
            snapshot = %snapshot,
            job = %extract.job_id,
            "站点已从归档恢复"
        );
        Ok(SiteRestoreReport {
            archive: archive.to_string(),
            snapshot,
        })
    }
}
