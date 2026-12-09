//! `TaskService` 定义、插件门与执行驱动：1s tick、出票、执行体派发与结算。
//!
//! 调度语义本身在 `skiff-sched`；这里只做装配与运行态记账（忙碌标记、重入封锁、
//! 限速窗口）。字段与方法对 `tasks` 的其他子文件可见（`pub(super)`），
//! 对外仍是 `pub` 的少量入口。

use std::path::PathBuf;
use std::sync::Arc;
use std::time::Duration;

use serde_json::{json, Value};
use skiff_plugin::supervisor::Supervisor;
use skiff_sched::{
    AuditActor, Clock, ErrorClass, ErrorPhase, ExecError, ExecOutput, PluginGate, PluginStatus,
    RunTicket, SampleTicket, Scheduler, SchedulerConfig, SystemClock, TaskFilter, TaskKind,
};
use skiff_store::Db;
use tokio::sync::Mutex;

use crate::jobs::JobService;

use super::builtins::{run_builtin, BuiltinCtx};
use super::seed::{seed_builtins, seed_manifest_tasks};
use super::store::run_row;
use super::view::{batch_points, point_of, run_view, supervisor_error};
use super::{SqliteTaskStore, BUILTIN_SITE_BACKUP, KERNEL_API};

// ---------------------------------------------------------------------------
// 插件门
// ---------------------------------------------------------------------------

/// 基于 `PluginRecord` 的可用性判定：未安装 / 未启用 / API 不匹配都算不可用。
pub(super) struct Gate {
    pub(super) db: Arc<Db>,
}

impl PluginGate for Gate {
    fn plugin_status(&self, plugin_id: &str) -> PluginStatus {
        match self.db.plugin(plugin_id) {
            Ok(Some(p)) => {
                if !p.enabled {
                    PluginStatus::Disabled
                } else if !skiff_pkgfmt::manifest::api_compatible(&p.api, KERNEL_API) {
                    PluginStatus::ApiMismatch
                } else {
                    PluginStatus::Ready
                }
            }
            _ => PluginStatus::NotInstalled,
        }
    }
}

// ---------------------------------------------------------------------------
// 任务服务
// ---------------------------------------------------------------------------

pub struct TaskService {
    pub(super) db: Arc<Db>,
    pub(super) supervisor: Arc<Supervisor>,
    pub(super) clock: SystemClock,
    pub(super) scheduler: Mutex<Scheduler<SqliteTaskStore>>,
    /// 正在作为任务执行目标被调用的插件 id。std Mutex 而不是 tokio Mutex：
    /// 守卫要在 `Drop` 里清理，而 `Drop` 不能 await（超时/取消时也要摘除）。
    pub(super) executing: std::sync::Mutex<std::collections::HashSet<String>>,
    /// 已超时结算、但插件执行体仍未返回的任务：`task_id -> run_id`。
    /// 在回执到达（执行体结束）或插件进程重启（调用报错）前禁止同一任务重入。
    pub(super) reentry_block: std::sync::Mutex<std::collections::HashMap<String, String>>,
    /// `buffer.push` 的每任务限速窗口：`(秒序号, 该秒已收点数)`。
    pub(super) push_window: std::sync::Mutex<std::collections::HashMap<String, (i64, u32)>>,
    /// 任务中心服务：内置任务的命令动作提交成 `host.exec` 作业（与插件、安装共用）。
    pub(super) jobs: Arc<JobService>,
    pub(super) web_root: PathBuf,
    pub(super) data_dir: PathBuf,
    pub(super) trash_retention_days: u32,
}

/// 插件执行忙碌标记的 RAII 守卫：无论正常返回、超时还是 future 被丢弃，
/// `Drop` 都会把它从集合里摘掉。
struct BusyGuard<'a> {
    svc: &'a TaskService,
    plugin: String,
}

impl<'a> BusyGuard<'a> {
    fn enter(svc: &'a TaskService, plugin: &str) -> Self {
        if let Ok(mut set) = svc.executing.lock() {
            set.insert(plugin.to_string());
        }
        Self {
            svc,
            plugin: plugin.to_string(),
        }
    }
}

impl Drop for BusyGuard<'_> {
    fn drop(&mut self) {
        if let Ok(mut set) = self.svc.executing.lock() {
            set.remove(&self.plugin);
        }
    }
}

impl TaskService {
    /// 打开任务服务：装载库内任务（运行态只存内存，重启天然回 `idle`），
    /// 补最后一次 `buffer.lost_on_restart`，并种下内置任务。
    pub fn open(
        db: Arc<Db>,
        jobs: Arc<JobService>,
        supervisor: Arc<Supervisor>,
        web_root: PathBuf,
        data_dir: PathBuf,
        trash_retention_days: u32,
    ) -> Result<Arc<Self>, String> {
        let clock = SystemClock;
        let mut scheduler = Scheduler::new(
            SqliteTaskStore::new(Arc::clone(&db)),
            SchedulerConfig::default(),
            &clock,
        )
        .map_err(|e| e.to_string())?;
        if let Err(e) = db.mark_tasks_loaded() {
            tracing::warn!(error = %e, "标记任务已加载失败");
        }
        // 在把 scheduler 交给 tokio Mutex 之前种内置任务：`open` 既可能在运行时内
        // 调用（bootstrap），也可能在运行时外（单测），不能依赖 `blocking_lock`。
        seed_builtins(&mut scheduler, &clock)?;
        // 插件把「按什么节奏驱动我」声明在 manifest `[[task]]` 里；内核在这里种任务。
        // 插件是 on-demand 进程，没有「启动时自注册」的时机，声明式种入是唯一单一路径。
        seed_manifest_tasks(&mut scheduler, &db, &clock);

        Ok(Arc::new(Self {
            db,
            supervisor,
            clock,
            scheduler: Mutex::new(scheduler),
            executing: std::sync::Mutex::new(std::collections::HashSet::new()),
            reentry_block: std::sync::Mutex::new(std::collections::HashMap::new()),
            push_window: std::sync::Mutex::new(std::collections::HashMap::new()),
            jobs,
            web_root,
            data_dir,
            trash_retention_days,
        }))
    }

    /// 插件是否正在作为任务执行目标。调度能力面据此拒绝重入。
    pub fn is_executing(&self, plugin_id: &str) -> bool {
        self.executing
            .lock()
            .map(|s| s.contains(plugin_id))
            .unwrap_or(false)
    }

    /// 记录「已超时但执行体未返回」：回执到达或插件重启前禁止同一任务重入。
    pub(super) fn block_reentry(&self, task_id: &str, run_id: &str) {
        if let Ok(mut map) = self.reentry_block.lock() {
            map.insert(task_id.to_string(), run_id.to_string());
        }
    }

    /// 执行体结束（拿到回执或调用报错）后解除封锁；只解除同一次运行，
    /// 避免晚到的旧回执把新一轮的封锁误清掉。
    pub(super) fn release_reentry(&self, task_id: &str, run_id: &str) -> bool {
        let Ok(mut map) = self.reentry_block.lock() else {
            return false;
        };
        if map.get(task_id).map(String::as_str) != Some(run_id) {
            return false;
        }
        map.remove(task_id);
        true
    }

    /// 该任务当前是否被上一轮超时运行阻塞；返回阻塞的 `run_id`。
    fn reentry_blocked_by(&self, task_id: &str) -> Option<String> {
        self.reentry_block
            .lock()
            .ok()
            .and_then(|m| m.get(task_id).cloned())
    }

    /// 把「重入被拒」结算成一条失败记录，错误码 `reentry_blocked`。
    async fn settle_reentry_blocked(&self, run_id: &str, task_id: &str, prev_run: &str) {
        let error = ExecError::new(
            ErrorClass::ReentryBlocked,
            ErrorPhase::Call,
            format!("上一次运行 {prev_run} 已超时但插件尚未回执（或进程未重启），拒绝重入"),
        );
        tracing::warn!(
            task = task_id,
            run_id,
            prev_run,
            "任务重入被拒：上一轮仍在等待回执"
        );
        self.settle_run(run_id, Err(error)).await;
    }

    async fn settle_run(&self, run_id: &str, result: Result<ExecOutput, ExecError>) {
        let mut sched = self.scheduler.lock().await;
        let now = self.clock.now();
        if let Err(e) = sched.finish(run_id, result, now) {
            tracing::warn!(run_id, error = %e, "运行结算被拒绝（结果已过期或重复）");
        }
    }

    async fn settle_run_timeout(&self, run_id: &str) {
        let mut sched = self.scheduler.lock().await;
        let now = self.clock.now();
        if let Err(e) = sched.timeout(run_id, now) {
            tracing::warn!(run_id, error = %e, "超时结算失败");
        }
    }

    pub fn db_handle(&self) -> &Arc<Db> {
        &self.db
    }

    /// Web 安装/升级后即时同步 manifest 任务，不必重启内核。
    pub async fn sync_manifest_tasks(&self) {
        let mut sched = self.scheduler.lock().await;
        seed_manifest_tasks(&mut sched, &self.db, &self.clock);
    }

    /// 卸载插件后回收其名下全部任务（含 cron 等 UI 代建的同 source 任务）。
    pub async fn drop_plugin_tasks(&self, plugin_id: &str) -> usize {
        let mut sched = self.scheduler.lock().await;
        let now = self.clock.now();
        let mut dropped = 0usize;
        for task in sched.list(&TaskFilter::default()) {
            if task.spec.plugin_id() != Some(plugin_id) {
                continue;
            }
            if let Err(e) = sched.delete(task.spec.id.as_str(), now) {
                tracing::warn!(task = %task.spec.id, error = %e, "卸载插件时回收任务失败");
            } else {
                dropped += 1;
            }
        }
        dropped
    }

    /// 1s tick：拿票 → 执行体独立 task → 结算。**不在锁内执行任何 RPC**。
    ///
    /// 串行不变量：票据（以及 `Running`/`Queued` 状态与 `last_run`）全部在 `sched.tick`
    /// 内、调度锁下产出；锁外只做两件事——把 `RunRecord`/审计物化落盘、派发执行体。
    /// 因此即使落盘改到后台，第二个 tick 也拿不到同一任务的第二张票；tick 循环本身是
    /// 单任务顺序 `await`（`core::server::spawn_task_loop`），不会并发重入。
    pub async fn tick_once(self: &Arc<Self>) {
        let mut runs = Vec::new();
        let mut samples = Vec::new();
        let (records, audits) = {
            let mut sched = self.scheduler.lock().await;
            let gate = Gate {
                db: Arc::clone(&self.db),
            };
            let report = sched.tick(&self.clock, &gate);
            let records = report.records;
            let audits = report.audits;
            for ticket in report.runs {
                let task_id = ticket.context.task_id.to_string();
                let timeout = sched
                    .get(&task_id)
                    .map(|t| t.spec.timeout_secs)
                    .unwrap_or(30);
                runs.push((ticket, timeout));
            }
            for ticket in report.samples {
                let task_id = ticket.context.task_id.to_string();
                let plugin = sched
                    .get(&task_id)
                    .and_then(|t| t.spec.plugin_id().map(str::to_string));
                samples.push((ticket, plugin));
            }
            (records, audits)
        };

        // 落盘与调度判定解耦：锁外、有界阻塞线程上把运行记录与审计写库。
        let db = Arc::clone(&self.db);
        let persisted = crate::db_async::run(move || {
            for rec in records {
                if let Err(e) = db.append_task_run(&run_row(&rec)) {
                    tracing::warn!(error = %e, "任务运行记录落盘失败");
                }
            }
            for ev in audits {
                if let Err(e) = db.audit(
                    &ev.actor.as_string(),
                    "sched",
                    ev.action_str(),
                    &ev.target,
                    ev.outcome.as_str(),
                    ev.detail.as_deref().unwrap_or(""),
                ) {
                    tracing::error!(error = %e, "任务审计落盘失败");
                }
            }
        })
        .await;
        if let Err(e) = persisted {
            tracing::error!(error = %e, "投递任务落盘失败");
        }

        for (ticket, timeout_secs) in runs {
            let me = Arc::clone(self);
            tokio::spawn(async move { me.drive_run(ticket, timeout_secs).await });
        }
        for (ticket, plugin) in samples {
            let Some(plugin) = plugin else { continue };
            let me = Arc::clone(self);
            tokio::spawn(async move { me.drive_sample(ticket, plugin).await });
        }
    }

    /// 跑一张票：超时即结算 `timeout`；执行体即使晚到返回，`finish` 也会因
    /// `run_id` 已结算而拒绝写入（缓冲与历史都不会被二次消费）。
    ///
    /// 插件任务超时后**不丢弃**执行体：内核继续等它的回执，在此之前同一任务
    /// 一律按 `reentry_blocked` 拒绝重入；插件进程重启会让调用报错，同样解除封锁。
    pub async fn drive_run(self: Arc<Self>, ticket: RunTicket, timeout_secs: u64) {
        let run_id = ticket.context.run_id.clone();
        let task_id = ticket.context.task_id.to_string();
        let is_plugin = matches!(&ticket.context.kind, TaskKind::Plugin { .. });
        let dur = Duration::from_secs(timeout_secs.max(1));

        if let Some(prev_run) = self.reentry_blocked_by(&task_id) {
            self.settle_reentry_blocked(&run_id, &task_id, &prev_run)
                .await;
            return;
        }

        if !is_plugin {
            // 内置任务：沿用「超时即丢执行体」的语义（spawn_blocking 也无法强杀）。
            match tokio::time::timeout(dur, self.execute_ticket(&ticket, timeout_secs)).await {
                Ok(result) => self.settle_run(&run_id, result).await,
                Err(_) => self.settle_run_timeout(&run_id).await,
            }
            return;
        }

        // 插件任务：把执行体放进独立 task，超时只中断「等待」而不取消调用本身，
        // 这样回执真正到达时才能解除重入封锁。
        let (tx, rx) = tokio::sync::oneshot::channel();
        let exec = {
            let me = Arc::clone(&self);
            tokio::spawn(async move {
                let _ = tx.send(me.execute_ticket(&ticket, timeout_secs).await);
            })
        };
        match tokio::time::timeout(dur, rx).await {
            Ok(Ok(result)) => self.settle_run(&run_id, result).await,
            Ok(Err(_)) => {
                let error = ExecError::new(
                    ErrorClass::ExecutorFailed,
                    ErrorPhase::Call,
                    "执行体异常退出（未返回回执）",
                );
                self.settle_run(&run_id, Err(error)).await;
            }
            Err(_) => {
                self.block_reentry(&task_id, &run_id);
                self.settle_run_timeout(&run_id).await;
                let me = Arc::clone(&self);
                tokio::spawn(async move {
                    // 等回执或插件重启导致的调用失败，随后解除封锁。
                    let _ = exec.await;
                    if me.release_reentry(&task_id, &run_id) {
                        tracing::info!(task = %task_id, run_id = %run_id, "超时运行的迟到回执已到达，解除重入封锁");
                    }
                });
            }
        }
    }

    async fn drive_sample(self: Arc<Self>, ticket: SampleTicket, plugin: String) {
        let task_id = ticket.context.task_id.to_string();
        let method = ticket.context.method.clone();
        let result = self
            .call_plugin_raw(
                &plugin,
                &method,
                json!({ "task_id": task_id, "at": ticket.at }),
            )
            .await
            .map(point_of);
        let mut sched = self.scheduler.lock().await;
        if let Err(e) = sched.apply_sample(&ticket, result, self.clock.now()) {
            tracing::warn!(task = %ticket.context.task_id, error = %e, "采样结果写入失败");
        }
    }

    /// 跑一张票的执行体。`timeout_secs` 是任务规格里的运行上限：内置任务的命令
    /// 动作把它交给 exec 通道（超时即停瞬态单元），因此两处用的是同一个值。
    async fn execute_ticket(
        &self,
        ticket: &RunTicket,
        timeout_secs: u64,
    ) -> Result<ExecOutput, ExecError> {
        match &ticket.context.kind {
            TaskKind::Builtin { name } => {
                let ctx = BuiltinCtx::from(&ticket.context);
                let name = name.clone();
                // 有外部命令的内置任务走 exec 通道（作业 + 审计 + 可取消）；没有
                // 命令可跑的（VACUUM、SQL 清理）留在进程内，那不是 exec 能表达的动作。
                if name == BUILTIN_SITE_BACKUP {
                    return self.site_backup(&ctx, timeout_secs).await;
                }
                let db = Arc::clone(&self.db);
                let web_root = self.web_root.clone();
                let data_dir = self.data_dir.clone();
                let retention = self.trash_retention_days;
                tokio::task::spawn_blocking(move || {
                    run_builtin(&name, &ctx, &db, &web_root, &data_dir, retention)
                })
                .await
                .map_err(|e| {
                    // JoinError 只说明执行体异常结束，补上任务 id 才能定位是哪一次运行。
                    ExecError::new(
                        ErrorClass::ExecutorFailed,
                        ErrorPhase::Call,
                        format!(
                            "内置任务 {} 的执行体异常结束（未返回结果，请查看服务日志）：{e}",
                            ticket.context.task_id.as_str()
                        ),
                    )
                })?
            }
            TaskKind::Plugin { id, method } => {
                // 插件执行期间标记为「正作为目标运行」：此时它不能再回调
                // `scheduler` 能力面（否则「插件任务 → 注册新任务」会自我繁殖）。
                let _busy = BusyGuard::enter(self, id);
                let params = json!({
                    "task_id": ticket.context.task_id.to_string(),
                    "run_id": ticket.context.run_id,
                    "trigger": ticket.context.trigger.as_str(),
                    "attempt": ticket.context.attempt,
                    "started_at": ticket.context.started_at,
                    "snapshot_id": ticket.context.snapshot_id,
                    "missed_count": ticket.context.missed_count,
                    "payload": ticket.context.payload,
                    "points": batch_points(&ticket.batch),
                });
                let value = self
                    .call_plugin_raw(id, method, params)
                    .await
                    .map_err(|e| e.with_plugin(id.clone()))?;
                serde_json::from_value::<ExecOutput>(value).map_err(|e| {
                    ExecError::protocol(format!("插件回执不符合协议: {e}")).with_plugin(id.clone())
                })
            }
        }
    }

    async fn call_plugin_raw(
        &self,
        plugin: &str,
        method: &str,
        params: Value,
    ) -> Result<Value, ExecError> {
        let rec = self.db.plugin(plugin).ok().flatten().ok_or_else(|| {
            ExecError::new(
                ErrorClass::Unavailable,
                ErrorPhase::Ensure,
                format!("插件 {plugin} 未安装"),
            )
            .with_plugin(plugin)
        })?;
        match self.supervisor.call(&rec, method, params).await {
            Ok(v) => Ok(v),
            Err(e) => Err(supervisor_error(e, plugin)),
        }
    }

    /// 手动触发并等待结算，返回运行记录视图（插件能力 `task.run` 用）。
    ///
    /// 与 `drive_run` 同一条重入规则：上一轮超时但未回执时直接拒绝，
    /// 错误串以 `sched.reentry_blocked` 开头，调用方据此返回 409/失败回执。
    pub async fn run_task_now(
        self: &Arc<Self>,
        id: &str,
        actor: AuditActor,
    ) -> Result<Value, String> {
        if let Some(prev_run) = self.reentry_blocked_by(id) {
            return Err(format!(
                "sched.reentry_blocked: 上一次运行 {prev_run} 已超时但插件尚未回执（或进程未重启），拒绝重入"
            ));
        }
        let ticket = {
            let mut sched = self.scheduler.lock().await;
            let gate = Gate {
                db: Arc::clone(&self.db),
            };
            sched
                .run_now(id, actor, self.clock.now(), &gate)
                .map_err(|e| e.to_string())?
        };
        let run_id = ticket.context.run_id.clone();
        let task_id = ticket.context.task_id.to_string();
        let is_plugin = matches!(&ticket.context.kind, TaskKind::Plugin { .. });
        let timeout_secs = {
            let sched = self.scheduler.lock().await;
            sched.get(id).map(|t| t.spec.timeout_secs).unwrap_or(30)
        };
        let dur = Duration::from_secs(timeout_secs.max(1));
        let mut late_receipt = None;
        let outcome: Option<Result<ExecOutput, ExecError>> = if !is_plugin {
            tokio::time::timeout(dur, self.execute_ticket(&ticket, timeout_secs))
                .await
                .ok()
        } else {
            let (tx, rx) = tokio::sync::oneshot::channel();
            let exec = {
                let me = Arc::clone(self);
                tokio::spawn(async move {
                    let _ = tx.send(me.execute_ticket(&ticket, timeout_secs).await);
                })
            };
            match tokio::time::timeout(dur, rx).await {
                Ok(Ok(result)) => Some(result),
                Ok(Err(_)) => Some(Err(ExecError::new(
                    ErrorClass::ExecutorFailed,
                    ErrorPhase::Call,
                    "执行体异常退出（未返回回执）",
                ))),
                Err(_) => {
                    self.block_reentry(&task_id, &run_id);
                    late_receipt = Some(exec);
                    None
                }
            }
        };
        let record = {
            let mut sched = self.scheduler.lock().await;
            let now = self.clock.now();
            match outcome {
                Some(result) => {
                    sched
                        .finish(&run_id, result, now)
                        .map_err(|e| e.to_string())?
                        .record
                }
                None => sched.timeout(&run_id, now).map_err(|e| e.to_string())?,
            }
        };
        if let Some(exec) = late_receipt {
            let me = Arc::clone(self);
            tokio::spawn(async move {
                let _ = exec.await;
                if me.release_reentry(&task_id, &run_id) {
                    tracing::info!(task = %task_id, run_id = %run_id, "超时运行的迟到回执已到达，解除重入封锁");
                }
            });
        }
        Ok(run_view(&record))
    }
}
