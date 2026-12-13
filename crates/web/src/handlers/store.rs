//! 商店目录快照：`/ui/v1/store` 的数据装配与安装拒绝审计。
//!
//! 只消费 `CatalogService::snapshot`：拉取/验签/缓存/防回滚都在 `skiff_app::catalog`
//! 内完成。安装与升级包的「下载 → 摘要/大小 → 验签 → 暂存」分别由
//! `skiff_app::commands::store` / `commands::upgrade` 的作业负责（审计随作业落），
//! 本模块只做视图装配与商店安装的权限拒绝审计。

use std::sync::Arc;

use skiff_app::catalog::{CatalogScope, CatalogState};

use crate::error::AppError;
use crate::handlers;
use crate::views::store::StoreRow;
use skiff_app::{AppState, CurrentUser};

/// 商店安装的审计动作：权限拒绝落这一条（成功/失败由 `plugin.prepare` 作业落）。
pub(crate) const AUDIT_ACTION: &str = "store.install";
/// 内核升级包下载的审计动作：入口侧的权限/公钥拒绝落这一条（其余原因由作业落）。
pub(crate) const AUDIT_UPGRADE: &str = "upgrade.download";

/// 商店只读视图：`/ui/v1/store` 的数据装配。
pub(crate) struct StoreView {
    pub snapshot: skiff_app::catalog::CatalogSnapshot,
    /// 插件页的行（已叠加本地已装状态与按钮文案）。
    pub plugins: Vec<StoreRow>,
    pub can_install: bool,
}

/// 拉取目录快照并装配视图（含插件行的可安装状态）。
pub(crate) async fn load_view(
    state: &Arc<AppState>,
    force: bool,
    scope: CatalogScope,
) -> Result<StoreView, AppError> {
    if !state.cfg.catalog.enabled {
        return Err(AppError::NotFound("商店目录未启用".into()));
    }
    let worker = Arc::clone(state);
    let snap =
        handlers::blocking_fs(move || worker.catalog().snapshot_scoped(force, scope)).await?;

    // 只有公钥已配置且目录没有被拒时才给安装入口：未配置公钥的目录无法完成包验签。
    let can_install = snap.key_configured
        && !matches!(snap.state, CatalogState::Rejected | CatalogState::Disabled);
    // 版本选择器：一个 id 只有一个可安装版本（未 yank、未吊销的最大版本）；
    // 与安装 POST 共用 `installable`，页面显示哪个就装哪个。
    let plugins = crate::views::store::plugin_rows(state, &snap.entries.plugins);
    Ok(StoreView {
        snapshot: snap,
        plugins,
        can_install,
    })
}
pub(crate) fn audit(
    state: &AppState,
    user: &CurrentUser,
    ip: &str,
    action: &str,
    target: &str,
    result: &str,
    detail: &str,
) {
    state.audit_or_log(&user.user.username, ip, action, target, result, detail);
}
