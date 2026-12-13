//! 商店目录快照与升级包下载：`/ui/v1/store` 的数据装配与审计。
//!
//! 只消费 `CatalogService::snapshot`：拉取/验签/缓存/防回滚都在 `skiff_app::catalog`
//! 内完成。安装与升级包的「下载 → 摘要/大小 → 验签 → 暂存」由
//! `skiff_app::commands::store` 负责，本模块只做权限判定与审计。

use std::sync::Arc;

use skiff_app::actions as act;
use skiff_app::catalog::{CatalogScope, CatalogState};

use crate::error::AppError;
use crate::handlers;
use crate::views::store::StoreRow;
use skiff_app::{AppState, CurrentUser};

/// 商店安装的统一审计动作：成功暂存、各类拒绝都落这一条。
const AUDIT_ACTION: &str = "store.install";

/// 内核升级只读段的审计动作：手动下载成功与各类拒绝都落这一条。
const AUDIT_UPGRADE: &str = "upgrade.download";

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
/// 一次升级包下载的结果：成功暂存，或已落审计的业务失败（由调用方决定提示方式）。
pub(crate) enum UpgradeDownloadOutcome {
    Staged(skiff_app::commands::upgrade::StagedUpgrade),
    Failed(String),
}

/// 升级包下载的共享业务入口：旧表单 GET 与 `/ui/v1` 共用同一权限、审计与校验。
///
/// 目录未启用 / 权限不足 / 未配置公钥仍以 `Err` 返回（页面 403/400、JSON 同码）；
/// 下载阶段失败返回 `Failed`，因为旧页面把它渲染成 flash 提示而不是错误页。
pub(crate) async fn apply_upgrade_download(
    state: &Arc<AppState>,
    user: &CurrentUser,
    ip: &str,
    version: &str,
) -> Result<UpgradeDownloadOutcome, AppError> {
    if !state.cfg.catalog.enabled {
        return Err(AppError::NotFound("商店目录未启用".into()));
    }
    if let Err(e) = crate::authz::authorize(user, act::SETTINGS_UPGRADE_DOWNLOAD) {
        audit_upgrade(state, user, ip, version, "deny", "reason=permission");
        return Err(e);
    }
    if state.cfg.catalog.public_key_hex().is_none() {
        audit_upgrade(state, user, ip, version, "deny", "reason=no_key");
        return Err(AppError::BadRequest(
            "未配置固定 Ed25519 公钥，不提供升级下载".into(),
        ));
    }

    let req = skiff_app::commands::upgrade::UpgradeDownloadRequest {
        version: Some(version.to_string()),
        arch: skiff_app::commands::upgrade::host_arch().to_string(),
        current: skiff_app::commands::upgrade::KERNEL_VERSION.to_string(),
        data_dir: state.cfg.data_dir.clone(),
        admin_fs: state.admin_fs_arc(),
    };
    let worker = Arc::clone(state);
    let result = handlers::blocking_fs(move || {
        skiff_app::commands::upgrade::download(worker.catalog(), &req)
    })
    .await?;

    match result {
        Ok(staged) => {
            audit_upgrade(
                state,
                user,
                ip,
                &staged.version,
                "ok",
                &format!(
                    "reason=staged channel={} source={} sha256={} size={} path={} reused={}",
                    staged.channel,
                    staged.source,
                    staged.sha256,
                    staged.size,
                    staged.path.display(),
                    staged.reused
                ),
            );
            Ok(UpgradeDownloadOutcome::Staged(staged))
        }
        Err(e) => {
            audit_upgrade(
                state,
                user,
                ip,
                version,
                "fail",
                &format!("reason={} {e}", e.reason()),
            );
            Ok(UpgradeDownloadOutcome::Failed(e.message()))
        }
    }
}
pub(crate) fn audit(
    state: &AppState,
    user: &CurrentUser,
    ip: &str,
    target: &str,
    result: &str,
    detail: &str,
) {
    state.audit_or_log(
        &user.user.username,
        ip,
        AUDIT_ACTION,
        target,
        result,
        detail,
    );
}

fn audit_upgrade(
    state: &AppState,
    user: &CurrentUser,
    ip: &str,
    target: &str,
    result: &str,
    detail: &str,
) {
    state.audit_or_log(
        &user.user.username,
        ip,
        AUDIT_UPGRADE,
        target,
        result,
        detail,
    );
}
