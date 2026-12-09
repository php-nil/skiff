//! 内核定时任务的接线层：SQLite 仓储适配、1s tick 驱动、内置执行体与插件门。
//!
//! 调度语义（tick / 单飞 / 超时 / 缓冲 / 回执）全部在 `skiff-sched`；这里只做三件事：
//!
//! 1. **仓储适配**：把 `Task` / `RunRecord` / `AuditEvent` 映射到 `skiff-store`
//!    的 `scheduled_tasks` / `task_runs` / `audit`，不在存储层解释调度规则；
//! 2. **执行装配**：tick 只出票，执行体放到独立 tokio 任务，晚到结果按 `run_id`
//!    丢弃（超时已结算后 `finish` 会拒绝重复结算）；
//! 3. **能力面**：`scheduler` 插件能力（`task.*`）与站点备份开关的唯一实现。
//!
//! 放在 `skiff-app` 而不是 `crates/core`：`crates/core` 是可执行 crate（无 lib），
//! 而 Web 与插件 UDS 都要通过 `AppState` 取到任务服务；`app` 是唯一同时被两者
//! 依赖的装配层，且不会让 `skiff-store` 反向依赖 `skiff-sched`。
//!
//! **模块拆分**（全部为同一 `tasks` 模块的子文件，纯移动、行为不变）：
//!
//! - `store.rs`：仓储适配（`TaskStore` 实现与行映射）；
//! - `builtins.rs`：内置执行体（`BuiltinCtx` / `run_builtin` / `db_vacuum` /
//!   `trash_prune` / `audit_prune` 等）；
//! - `service.rs`：`TaskService` 定义、插件门、1s tick 与执行驱动；
//! - `manage.rs`：站点备份开关与 Web 管理面；
//! - `capability.rs`：`scheduler` 插件能力面；
//! - `seed.rs`：内置任务与 manifest `[[task]]` 的种入/回收；
//! - `backup.rs`：站点备份与恢复（`tar` 作业）；
//! - `view.rs`：对 Web/插件输出的 JSON 视图。
//!
//! 本文件只保留常量、`SiteBackupStatus` 与备份计划换算。

use skiff_sched::Schedule;

/// 内核插件 API 版本（manifest `api` 不兼容即视为不可用）。
///
/// 1.3 起支持随包 schema（`ui/schema/<view>.json`）；兼容判定统一用
/// `skiff_pkgfmt::manifest::api_compatible`，旧 1.0–1.2 插件仍可用。
pub const KERNEL_API: &str = "1.3";
/// 内置任务名：站点备份。
pub const BUILTIN_SITE_BACKUP: &str = "site-backup";
/// 内置任务名：数据库整理。
pub const BUILTIN_DB_VACUUM: &str = "db-vacuum";
/// 内置任务 id：数据库整理（全局唯一）。
pub const DB_VACUUM_TASK_ID: &str = "builtin:db-vacuum";
/// 内置任务名：回收站到期清理。
pub const BUILTIN_TRASH_PRUNE: &str = "trash-prune";
/// 内置任务 id：回收站到期清理（全局唯一）。
pub const TRASH_PRUNE_TASK_ID: &str = "builtin:trash-prune";
/// 内置任务名：审计按保留期清理。
pub const BUILTIN_AUDIT_PRUNE: &str = "audit-prune";
/// 内置任务 id：审计清理（全局唯一）。
pub const AUDIT_PRUNE_TASK_ID: &str = "builtin:audit-prune";
/// 审计保留天数：只读审计不采样、保留完整追溯，靠时间窗裁剪。
pub const AUDIT_RETENTION_DAYS: i64 = 90;
/// 站点备份的运行上限（秒）。打包走 `tar` 作业，上限同时是作业的通道超时；
/// 站点体量差异大，30 秒的默认值只够小站。
pub const SITE_BACKUP_TIMEOUT_SECS: u64 = 600;

/// 保留截止时间：`now - 90 天`（秒）。删除条件是严格 `ts < cutoff`，
/// 即恰好 90 天前的记录仍在窗口内。
fn audit_cutoff(now: i64) -> i64 {
    now.saturating_sub(AUDIT_RETENTION_DAYS * 24 * 3600)
}

/// 站点备份任务 id。内置任务以 `(kind, source)` 唯一，id 里带域名只为可读性。
pub fn site_backup_task_id(domain: &str) -> String {
    format!("builtin:{BUILTIN_SITE_BACKUP}:{domain}")
}

/// 站点备份开关的只读状态，供页面渲染；不暴露 `skiff-sched` 类型给 Web。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct SiteBackupStatus {
    pub enabled: bool,
    pub task_id: String,
    pub last_at: Option<i64>,
    pub last_result: Option<String>,
    pub next_at: Option<i64>,
    /// `daily` / `weekly` / `monthly`（无法识别时为空）。
    pub interval: String,
    /// 本地时间 `HH:MM`（无法识别时为空）。
    pub time: String,
}

/// 解析 `HH:MM` 为 `(hour, minute)`；只接受 00–23 / 00–59。
fn parse_backup_time(raw: &str) -> Result<(u32, u32), String> {
    let (h, m) = raw
        .trim()
        .split_once(':')
        .ok_or_else(|| "执行时间必须为 HH:MM".to_string())?;
    let hour: u32 = h.parse().map_err(|_| "执行时间必须为 HH:MM".to_string())?;
    let minute: u32 = m.parse().map_err(|_| "执行时间必须为 HH:MM".to_string())?;
    if hour > 23 || minute > 59 {
        return Err("执行时间必须为 00:00–23:59".to_string());
    }
    Ok((hour, minute))
}

/// 站点备份计划：间隔（daily / weekly / monthly）+ 本地执行时间。
fn site_backup_schedule(interval: &str, time: &str) -> Result<Schedule, String> {
    let (hour, minute) = parse_backup_time(time)?;
    let expr = match interval.trim().to_ascii_lowercase().as_str() {
        "" | "daily" => format!("{minute} {hour} * * *"),
        "weekly" => format!("{minute} {hour} * * 1"),
        "monthly" => format!("{minute} {hour} 1 * *"),
        other => {
            return Err(format!(
                "未知备份间隔：{other}（可选 daily / weekly / monthly）"
            ))
        }
    };
    Ok(Schedule::cron(expr))
}

/// 从 cron 表达式反解页面需要的间隔与时间；识别不了的写法留空，不冒充默认值。
fn backup_schedule_parts(schedule: &Schedule) -> (String, String) {
    let Schedule::Cron { expr, .. } = schedule else {
        return (String::new(), String::new());
    };
    let parts: Vec<&str> = expr.split_whitespace().collect();
    if parts.len() != 5 {
        return (String::new(), String::new());
    }
    let (Ok(minute), Ok(hour)) = (parts[0].parse::<u32>(), parts[1].parse::<u32>()) else {
        return (String::new(), String::new());
    };
    let interval = match (parts[2], parts[4]) {
        ("*", "*") => "daily",
        ("*", _) => "weekly",
        ("1", "*") => "monthly",
        _ => "",
    };
    (interval.to_string(), format!("{hour:02}:{minute:02}"))
}

mod backup;
mod builtins;
mod capability;
mod manage;
mod seed;
mod service;
mod store;
#[cfg(test)]
mod tests;
mod view;

pub use backup::SiteRestoreReport;
pub use service::TaskService;
pub use store::SqliteTaskStore;

/// 每任务 `buffer.push` 限速：100 点/秒（契约 §10.2）。
pub(super) const PUSH_PER_SECOND: u32 = 100;
