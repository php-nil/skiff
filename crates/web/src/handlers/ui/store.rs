use std::sync::Arc;

use axum::routing::{get, post};
use axum::Router;

#[allow(unused_imports)]
use super::*;

/// `GET /ui/v1/store?scope=plugins|docker_apps&q=&category=&page=&refresh=1`：
/// 商店目录只读快照。插件页与 Docker 页共用这一个端点，用 `scope` 决定分区。
pub async fn store(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<std::collections::HashMap<String, String>>,
) -> Result<Response, ApiError> {
    let can_manage = user.can(skiff_model::Permission::PluginManage);
    let force = q.get("refresh").map(|v| v == "1").unwrap_or(false);
    let scope = if q.get("scope").map(String::as_str) == Some("docker_apps") {
        skiff_app::catalog::CatalogScope::DockerApps
    } else {
        skiff_app::catalog::CatalogScope::PluginsAndUpgrades
    };
    let view = handlers::store::load_view(&state, force, scope)
        .await
        .map_err(ApiError)?;
    let snap = view.snapshot;
    let keyword = q.get("q").map(|v| v.trim().to_string()).unwrap_or_default();
    let active_cat = q
        .get("category")
        .map(|v| v.trim().to_string())
        .unwrap_or_default();
    let is_docker = matches!(scope, skiff_app::catalog::CatalogScope::DockerApps);
    let (title, hint, all_items): (&str, &str, Vec<crate::views::store::StoreRow>) = if is_docker {
        (
            "应用模板",
            "Docker 应用模板（Compose）；部署入口在 Docker → 编排的新建项目页。",
            crate::views::store::plain_rows(&snap.entries.apps),
        )
    } else {
        (
            "插件",
            "已验证目录条目可直接安装：下载 → 摘要/大小 → 验签 → 权限确认。",
            view.plugins.clone(),
        )
    };
    // 分类选项来自当前分区的条目（服务端组件 categories 可能为空）。
    let mut categories: Vec<String> = Vec::new();
    for item in &all_items {
        for cat in &item.categories {
            if !categories.contains(cat) {
                categories.push(cat.clone());
            }
        }
    }
    let filtered: Vec<crate::views::store::StoreRow> = all_items
        .into_iter()
        .filter(|item| active_cat.is_empty() || item.categories.iter().any(|c| c == &active_cat))
        .filter(|item| {
            keyword.is_empty()
                || item.name.to_lowercase().contains(&keyword.to_lowercase())
                || item
                    .display_name
                    .to_lowercase()
                    .contains(&keyword.to_lowercase())
                || item.note.to_lowercase().contains(&keyword.to_lowercase())
                || item
                    .categories
                    .iter()
                    .any(|c| c.to_lowercase().contains(&keyword.to_lowercase()))
        })
        .collect();
    const PER_PAGE: usize = 20;
    let total = filtered.len();
    let pages = total.div_ceil(PER_PAGE).max(1);
    let page = q
        .get("page")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(1)
        .clamp(1, pages);
    let start = (page - 1) * PER_PAGE;
    let page_items: Vec<StoreItem> = filtered
        .into_iter()
        .skip(start)
        .take(PER_PAGE)
        .map(|item| catalog_item(item, view.can_install, can_manage))
        .collect();
    let sections = vec![StoreSectionItem {
        title: title.into(),
        hint: hint.into(),
        installable: !is_docker && view.can_install,
        items: page_items,
    }];
    let with_schema = q.get("schema").map(String::as_str) == Some("true");
    let mut body = json!({
        "data": {
            "state": StatusDto {
                code: catalog_state_code(snap.state).into(),
                label: crate::labels::catalog_state(snap.state).into(),
            },
            "message": snap.message,
            "channel": snap.channel,
            "seq": snap.seq.map(|v| v.to_string()).unwrap_or_else(|| "—".into()),
            "fetched_at": snap.fetched_at,
            "source": snap.source,
            "allow_unsigned": snap.allow_unsigned,
            "key_configured": snap.key_configured,
            "can_install": view.can_install,
            "can_manage": can_manage,
            "scope": if is_docker { "docker_apps" } else { "plugins" },
            "q": keyword,
            "category": active_cat,
            "categories": categories,
            "page": page,
            "pages": pages,
            "total": total,
            "sections": sections,
        }
    });
    if with_schema {
        body["schema"] = super::store_page::store_schema(
            &body["data"],
            &state.cfg.entry_prefix,
            if is_docker { "docker_apps" } else { "plugins" },
        );
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/store/plugins/{id}/install`：提交下载 + 验签作业，返回 `job_id`。
///
/// 权限/开关等前置拒绝仍同步返回（不产生作业）；真正的下载、校验与验签放进
/// `plugin.prepare` 作业，页面轮询 `/ui/v1/plugins/install/{job_id}` 获取确认数据。
pub async fn store_install(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<StoreInstallBody>,
) -> Result<Response, ApiError> {
    let ip = handlers::client_ip(&state, &parts);
    if let Err(e) = guard::action(&user, act::PLUGIN_INSTALL) {
        handlers::store::audit(
            &state,
            &user,
            &ip,
            handlers::store::AUDIT_ACTION,
            &id,
            "deny",
            "reason=permission",
        );
        return Err(e);
    }
    guard::csrf(&state, &user, &parts)?;
    if !state.cfg.catalog.enabled {
        return Err(ApiError(AppError::NotFound("商店目录未启用".into())));
    }
    if state.cfg.catalog.public_key_hex().is_none() {
        handlers::store::audit(
            &state,
            &user,
            &ip,
            handlers::store::AUDIT_ACTION,
            &id,
            "deny",
            "reason=no_key",
        );
        return Err(ApiError(AppError::BadRequest(
            "未配置固定 Ed25519 公钥，不提供商店安装".into(),
        )));
    }
    let req = skiff_app::commands::store::StoreInstallRequest {
        plugin_id: id.clone(),
        version: body.version.filter(|v| !v.trim().is_empty()),
        form: state.cfg.form,
        allow_unsigned: state.cfg.allow_unsigned,
        allow_reduced_sandbox: state.cfg.allow_reduced_sandbox,
        data_dir: state.cfg.data_dir.clone(),
        admin_fs: state.admin_fs_arc(),
    };
    let actor = handlers::audit_actor(&state, &user, &parts);
    let job =
        skiff_app::commands::store::start_prepare_job(&state, req, actor, user.user.role.as_str())
            .map_err(|e| ApiError(e.into()))?;
    let mut resp = Json(json!({
        "data": {
            "job_id": job.id,
            "id": id,
            "status": job.status.as_str(),
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/store/upgrades/{version}/download`：提交「下载升级包」作业，返回 `job_id`。
///
/// 仅管理员，写路径先过 `x-csrf-token`。**提交即返回**：下载、摘要校验与
/// `upgrade.download` 审计都在 `upgrade.download` 作业里完成，页面按
/// `/ui/v1/jobs/{id}` 轮询进度与结果（2026-12-14 起；此前是同步下载，
/// 包稍大就撞 30 s 请求超时变成笼统 504，审计也写不出来）。
pub async fn store_upgrade_download(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(version): Path<String>,
    parts: Parts,
) -> Result<Response, ApiError> {
    // 权限与 CSRF 分开判：拒绝原因要落对应的 deny 审计（升级包下载是敏感动作）。
    if let Err(e) = guard::action(&user, act::SETTINGS_UPGRADE_DOWNLOAD) {
        let ip = handlers::client_ip(&state, &parts);
        handlers::store::audit(
            &state,
            &user,
            &ip,
            handlers::store::AUDIT_UPGRADE,
            &version,
            "deny",
            "reason=permission",
        );
        return Err(e);
    }
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    // 目录关闭 / 未配公钥属配置错误：同步拒绝比「提交一个必失败的作业」更好读。
    if !state.cfg.catalog.enabled {
        return Err(ApiError(AppError::NotFound("商店目录未启用".into())));
    }
    if state.cfg.catalog.public_key_hex().is_none() {
        handlers::store::audit(
            &state,
            &user,
            &ip,
            handlers::store::AUDIT_UPGRADE,
            &version,
            "deny",
            "reason=no_key",
        );
        return Err(ApiError(AppError::BadRequest(
            "未配置固定 Ed25519 公钥，不提供升级下载".into(),
        )));
    }

    let req = skiff_app::commands::upgrade::UpgradeDownloadRequest {
        version: Some(version.clone()),
        arch: skiff_app::commands::upgrade::host_arch().to_string(),
        current: skiff_app::commands::upgrade::KERNEL_VERSION.to_string(),
        data_dir: state.cfg.data_dir.clone(),
        admin_fs: state.admin_fs_arc(),
    };
    let actor = handlers::audit_actor(&state, &user, &parts);
    let job = skiff_app::commands::upgrade::start_download_job(
        &state,
        req,
        actor,
        user.user.role.as_str(),
    )
    .map_err(|e| ApiError(e.into()))?;
    let mut resp = Json(json!({
        "data": {
            "job_id": job.id,
            "version": version,
            "status": job.status.as_str(),
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/store", get(store))
        .route("/ui/v1/store/plugins/{id}/install", post(store_install))
        .route(
            "/ui/v1/store/upgrades/{version}/download",
            post(store_upgrade_download),
        )
}
