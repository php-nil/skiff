//! 站点备份开关与 Web 管理面：启停/删除任务、列表与详情视图。
//!
//! 与插件能力面共用同一份 `Scheduler`，但不做来源隔离：Web 侧授权由
//! Session + Admin 角色判定（viewer 只读），任务来源不是访问控制维度。

use serde_json::{json, Value};
use skiff_sched::{Clock, Schedule, TaskFilter, TaskKind, TaskPatch, TaskSource, TaskSpec};

use super::service::TaskService;
use super::view::{run_view, task_view};
use super::{
    backup_schedule_parts, site_backup_schedule, site_backup_task_id, SiteBackupStatus,
    BUILTIN_SITE_BACKUP, SITE_BACKUP_TIMEOUT_SECS,
};

impl TaskService {
    // -- 站点备份开关 -------------------------------------------------------

    pub async fn site_backup_status(&self, domain: &str) -> SiteBackupStatus {
        let id = site_backup_task_id(domain);
        let sched = self.scheduler.lock().await;
        match sched.get(&id) {
            Some(task) => {
                let (interval, time) = backup_schedule_parts(&task.spec.schedule);
                SiteBackupStatus {
                    enabled: task.spec.enabled,
                    task_id: id.clone(),
                    last_at: task.last_run.as_ref().map(|l| l.at),
                    last_result: task
                        .last_run
                        .as_ref()
                        .map(|l| l.result.as_str().to_string()),
                    next_at: sched.next_run_at(&id),
                    interval,
                    time,
                }
            }
            None => SiteBackupStatus {
                task_id: id,
                interval: "daily".to_string(),
                time: "03:00".to_string(),
                ..Default::default()
            },
        }
    }

    /// 打开/关闭某站点的 `site-backup`，并同步间隔与执行时间。
    /// 开启时直接注册内核任务，不跳计划任务页。
    pub async fn set_site_backup(
        &self,
        domain: &str,
        enabled: bool,
        interval: &str,
        time: &str,
        admin: &str,
    ) -> Result<SiteBackupStatus, String> {
        if self
            .db
            .site_by_domain(domain)
            .map_err(|e| e.to_string())?
            .is_none()
        {
            return Err("站点不存在".to_string());
        }
        let has_plan = !interval.trim().is_empty() || !time.trim().is_empty();
        let schedule = match site_backup_schedule(interval, time) {
            Ok(schedule) => Some(schedule),
            Err(e) if enabled || has_plan => return Err(e),
            // 关闭且未带计划：不改动现有计划，新任务用默认每日 03:00 占位。
            Err(_) => None,
        };
        let id = site_backup_task_id(domain);
        let now = self.clock.now();
        let mut sched = self.scheduler.lock().await;
        match sched.get(&id) {
            Some(task) => {
                let mut patch = TaskPatch {
                    enabled: Some(enabled),
                    schedule,
                    ..Default::default()
                };
                // 旧记录可能没带域名（早期手工注册），补一次 payload。
                if task.spec.payload.get("domain").and_then(Value::as_str) != Some(domain) {
                    patch.payload = Some(json!({ "domain": domain }));
                }
                sched
                    .update(&id, &patch, now, &self.clock)
                    .map_err(|e| e.to_string())?;
            }
            None => {
                let mut spec = TaskSpec::new(
                    id.clone(),
                    TaskKind::builtin(BUILTIN_SITE_BACKUP).map_err(|e| e.to_string())?,
                    TaskSource::Site(domain.to_string()),
                    schedule.unwrap_or_else(|| Schedule::cron("0 3 * * *")),
                )
                .map_err(|e| e.to_string())?;
                spec.enabled = enabled;
                spec.payload = json!({ "domain": domain });
                // 打包走 exec 作业，任务上限即作业超时；默认 30s 容不下真实站点。
                spec.timeout_secs = SITE_BACKUP_TIMEOUT_SECS;
                spec.created_by = format!("admin:{admin}");
                spec.created_at = now;
                spec.updated_at = now;
                sched
                    .register(spec, now, &self.clock)
                    .map_err(|e| e.to_string())?;
            }
        }
        drop(sched);
        Ok(self.site_backup_status(domain).await)
    }

    // -- Web 管理面 ---------------------------------------------------------
    //
    // 与插件能力面共用同一份 `Scheduler`，但**不再做来源隔离**：Web 侧的授权
    // 由 Session + Admin 角色判定（viewer 只读），任务来源不是访问控制维度。

    /// 任务列表（含状态、下次执行）。
    pub async fn list_views(&self) -> Vec<Value> {
        let sched = self.scheduler.lock().await;
        sched
            .list(&TaskFilter::default())
            .iter()
            .map(|t| task_view(&sched, t))
            .collect()
    }

    /// 任务详情：配置 + 最近 `limit` 次运行。
    pub async fn detail_view(&self, id: &str, limit: usize) -> Option<Value> {
        let sched = self.scheduler.lock().await;
        let task = sched.get(id)?;
        Some(json!({
            "task": task_view(&sched, &task),
            "runs": sched.history(id, limit).iter().map(run_view).collect::<Vec<_>>(),
        }))
    }

    /// 启停任务（Web 写操作）。返回最新任务视图。
    pub async fn set_enabled_task(&self, id: &str, enabled: bool) -> Result<Value, String> {
        let now = self.clock.now();
        let mut sched = self.scheduler.lock().await;
        let task = sched
            .set_enabled(id, enabled, now, &self.clock)
            .map_err(|e| e.to_string())?;
        Ok(task_view(&sched, &task))
    }

    /// 删除任务。运行历史保留（与契约一致：历史由保留期巡检统一清理），
    /// 因此删除后只是不再出现在任务列表。
    pub async fn delete_task(&self, id: &str) -> Result<(), String> {
        let now = self.clock.now();
        let mut sched = self.scheduler.lock().await;
        sched.delete(id, now).map_err(|e| e.to_string())
    }

    /// 级联删除：内核维护路径（删站）清理 `builtin:` 任务时用，绕过内置保护。
    /// 只给「前置对象已经删除」的级联场景，不暴露给插件与非内核调用方。
    pub async fn delete_task_cascade(&self, id: &str) -> Result<(), String> {
        let now = self.clock.now();
        let mut sched = self.scheduler.lock().await;
        sched.delete_cascade(id, now).map_err(|e| e.to_string())
    }
}
