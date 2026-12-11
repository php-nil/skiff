//! 站点备份开关的视图：内核 `site-backup` 任务在该站点的投影。

use crate::handlers::ui::SiteBackupInfo;
use skiff_app::AppState;

fn fmt_ts(ts: i64) -> String {
    crate::util::fmt_local_time(Some(ts), "%Y-%m-%d %H:%M", "-")
}

/// 站点备份开关的视图。任务服务未初始化（旧库/未接线）时渲染为「不可用」，
/// 不把整页拖成 503——站点页的主要信息仍然可用。
///
/// `archives` 由调用方取（归档列表来自站点目录，与任务服务无关），这里只做拼装：
/// 此前 DTO 与中间的 `SiteBackupView` 各存一份同名字段，逐字段搬了一次。
pub(crate) async fn backup_view(
    state: &AppState,
    domain: &str,
    archives: Vec<crate::handlers::ui::SiteArchiveItem>,
) -> SiteBackupInfo {
    let Some(tasks) = state.tasks() else {
        return SiteBackupInfo {
            archives,
            ..Default::default()
        };
    };
    let status = tasks.site_backup_status(domain).await;
    SiteBackupInfo {
        available: true,
        enabled: status.enabled,
        task_id: status.task_id,
        interval: status.interval,
        time: status.time,
        last_text: status
            .last_at
            .map(|at| {
                format!(
                    "{} · {}",
                    fmt_ts(at),
                    status.last_result.as_deref().unwrap_or("-")
                )
            })
            .unwrap_or_else(|| "从未执行".to_string()),
        next_text: status
            .next_at
            .map(fmt_ts)
            .unwrap_or_else(|| "-".to_string()),
        archives,
    }
}
