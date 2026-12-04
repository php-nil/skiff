use std::sync::Arc;

use axum::routing::{get, post};
use axum::Router;

#[allow(unused_imports)]
use super::*;

/// `GET /ui/v1/store?scope=plugins|docker_apps&q=&cat=&page=&refresh=1`：
/// 商店目录只读快照。插件页与 Docker 页共用这一个端点，用 `scope` 决定分区。
pub async fn store(
    State(state): State<Arc<AppState>>,
    UiAuthUser(_user): UiAuthUser,
    Query(q): Query<std::collections::HashMap<String, String>>,
) -> Result<Response, ApiError> {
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
        .get("cat")
        .map(|v| v.trim().to_string())
        .unwrap_or_default();
    let is_docker = matches!(scope, skiff_app::catalog::CatalogScope::DockerApps);
    let (title, hint, all_items) = if is_docker {
        (
            "应用模板",
            "Docker 应用模板（Compose）；本页只展示清单，安装由 Docker 页接管。",
            snap.entries.apps.clone(),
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
    let filtered: Vec<skiff_app::catalog::CatalogItem> = all_items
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
        .map(catalog_item)
        .collect();
    let sections = vec![StoreSectionItem {
        title: title.into(),
        hint: hint.into(),
        installable: !is_docker && view.can_install,
        items: page_items,
    }];
    let upgrade = view.upgrade.clone().map(|u| StoreUpgradeItem {
        current: u.current,
        arch: u.arch,
        available: u.available,
        channel: u.channel,
        min_from: u.min_from,
        changelog_url: u.changelog_url,
        note: u.note,
        can_download: u.can_download,
    });
    let with_schema = q.get("with_schema").map(String::as_str) == Some("true");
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
            "scope": if is_docker { "docker_apps" } else { "plugins" },
            "q": keyword,
            "cat": active_cat,
            "categories": categories,
            "page": page,
            "pages": pages,
            "total": total,
            "sections": sections,
            "upgrade": upgrade,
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

/// `POST /ui/v1/store/plugins/{id}/install`：下载并验签，返回权限确认数据。
///
/// 与旧表单入口共用 `store::prepare`、同一审计动作与同一权限（`PluginManage`）；
/// 真正的安装要再调 `POST /ui/v1/plugins/confirm`（与旧确认页同一条收尾路径）。
pub async fn store_install(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<StoreInstallBody>,
) -> Result<Response, ApiError> {
    let ip = handlers::client_ip(&state, &parts);
    if let Err(e) = handlers::require_permission(&user, skiff_model::Permission::PluginManage) {
        handlers::store::audit(&state, &user, &ip, &id, "deny", "reason=permission");
        return Err(ApiError(e));
    }
    guard::csrf(&state, &user, &parts)?;
    if !state.cfg.catalog.enabled {
        return Err(ApiError(AppError::NotFound("商店目录未启用".into())));
    }
    if state.cfg.catalog.public_key_hex().is_none() {
        handlers::store::audit(&state, &user, &ip, &id, "deny", "reason=no_key");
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
    let worker = Arc::clone(&state);
    let prepared = match handlers::blocking_fs(move || {
        skiff_app::commands::store::prepare(worker.catalog(), worker.db(), &req)
    })
    .await?
    {
        Ok(prepared) => prepared,
        Err(e) => {
            handlers::store::audit(
                &state,
                &user,
                &ip,
                &id,
                "fail",
                &format!("reason={} {e}", e.reason()),
            );
            return Err(ApiError(AppError::BadRequest(e.message())));
        }
    };
    let meta = &prepared.trust.meta;
    handlers::store::audit(
        &state,
        &user,
        &ip,
        &meta.manifest.id,
        "ok",
        &format!(
            "reason=prepared version={} channel={} source={}",
            meta.manifest.version, prepared.channel, prepared.source
        ),
    );
    let mut resources = meta.manifest.resource_hints.clone();
    resources.extend(meta.manifest.interop_resource_hints());
    resources.sort();
    resources.dedup();
    let (required_resources, optional_resources): (Vec<String>, Vec<String>) = resources
        .iter()
        .cloned()
        .partition(|h| meta.manifest.is_required_resource(h));
    let (interop_provides, interop_consumes) = handlers::plugins::interop_rows(&meta.manifest);
    let mut resp = Json(json!({
        "data": {
            "token": prepared.token,
            "id": meta.manifest.id,
            "name": meta.manifest.name,
            "version": meta.manifest.version,
            "api": meta.manifest.api,
            "key_id": meta.key_id,
            "signed": meta.signature_verified,
            "permissions": meta.manifest.permission_strings(),
            "resources": resources,
            "required_resources": required_resources,
            "optional_resources": optional_resources,
            "interop_provides": interop_provides,
            "interop_consumes": interop_consumes,
            "requires": meta.manifest.requires_str(),
            "egress": meta.manifest.network_egress,
            "channel": prepared.channel,
            "source": prepared.source,
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/store/upgrades/{version}/download`：下载升级包到本地暂存并校验。
///
/// 仅管理员，写路径先过 `x-csrf-token`；业务与旧表单入口共用
/// `store::apply_upgrade_download`（同一公钥校验、暂存、sha256 与 `upgrade.download` 审计）。
pub async fn store_upgrade_download(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(version): Path<String>,
    parts: Parts,
) -> Result<Response, ApiError> {
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    // 权限检查 + 审计落在 apply_upgrade_download 内，handler 不做重复拦截
    // （否则 deny 审计永远走不到）。
    let outcome = handlers::store::apply_upgrade_download(&state, &user, &ip, &version)
        .await
        .map_err(ApiError)?;
    match outcome {
        handlers::store::UpgradeDownloadOutcome::Staged(staged) => {
            let mut resp = Json(json!({
                "data": {
                    "version": staged.version,
                    "arch": staged.arch,
                    "channel": staged.channel,
                    "source": staged.source,
                    "sha256": staged.sha256,
                    "size": staged.size,
                    "path": staged.path.display().to_string(),
                    "reused": staged.reused,
                }
            }))
            .into_response();
            resp.headers_mut()
                .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
            Ok(resp)
        }
        handlers::store::UpgradeDownloadOutcome::Failed(message) => {
            Err(ApiError(AppError::BadRequest(message)))
        }
    }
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
