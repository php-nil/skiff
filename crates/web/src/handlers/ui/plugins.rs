use std::sync::Arc;

use axum::routing::{get, post};
use axum::Router;

#[allow(unused_imports)]
use super::*;

/// `GET /ui/v1/plugins`：已安装插件列表（含运行态与可管理标记）。
pub async fn plugins(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PluginListQuery>,
) -> Result<Response, ApiError> {
    let mut views =
        skiff_app::views::plugins::plugin_rows(&state).map_err(|e| ApiError(AppError::from(e)))?;
    for v in views.iter_mut() {
        v.running = state.supervisor().is_running(&v.id).await;
    }
    let enabled_count = views.iter().filter(|v| v.enabled).count();
    let disabled_count = views.len().saturating_sub(enabled_count);
    let can_admin = user.can(skiff_model::Permission::PluginManage);
    let data = json!({
        "plugins": views.into_iter().map(plugin_item).collect::<Vec<_>>(),
        "enabled_count": enabled_count,
        "disabled_count": disabled_count,
        "can_admin": can_admin,
        "allow_unsigned": state.cfg.allow_unsigned,
        "reduced_allowed": state.cfg.allow_reduced_sandbox,
    });
    let schema = q.with_schema.then(|| {
        super::plugins_page::plugins_schema(&data, q.tab.as_deref().unwrap_or("installed"))
    });
    let mut body = json!({ "data": data });
    if let Some(schema) = schema {
        body["schema"] = schema;
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `GET /ui/v1/plugins/{id}`：插件信息与管理页快照（不含 iframe）。
pub async fn plugin_info(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    Query(q): Query<PageFlagQuery>,
) -> Result<Response, ApiError> {
    let rec = state
        .db()
        .plugin(&id)
        .map_err(|e| ApiError(AppError::from(e)))?
        .ok_or_else(|| ApiError(AppError::NotFound(format!("插件不存在: {id}"))))?;
    let mut view = skiff_app::views::plugins::plugin_row(&state, &rec)
        .map_err(|e| ApiError(AppError::from(e)))?;
    view.running = state.supervisor().is_running(&view.id).await;
    let manifest = skiff_pkgfmt::Manifest::parse(&rec.manifest).ok();
    let (menus, entry_href) = manifest
        .as_ref()
        .map(|m| skiff_app::menu::plugin_info_menu(&state, &user, &id, m))
        .unwrap_or_default();
    let (interop_provides, interop_consumes) = manifest
        .as_ref()
        .map(handlers::plugins::interop_rows)
        .unwrap_or_default();
    let grants = rec
        .grants
        .iter()
        .map(|g| PluginGrantItem {
            kind: g.kind.clone(),
            value: g.value.clone(),
        })
        .collect();
    let menus = menus
        .into_iter()
        .map(|g| PluginMenuGroupItem {
            label: g.label,
            href: g.href,
            icon: g.icon,
            children: g
                .children
                .into_iter()
                .map(|c| PluginMenuLinkItem {
                    label: c.label,
                    href: c.href,
                    icon: c.icon,
                })
                .collect(),
        })
        .collect();
    let data = PluginInfoData {
        plugin: plugin_item(view),
        grants,
        interop_provides,
        interop_consumes,
        menus,
        entry_href,
        can_admin: user.can(skiff_model::Permission::PluginManage),
        allow_unsigned: state.cfg.allow_unsigned,
        reduced_allowed: state.cfg.allow_reduced_sandbox,
    };
    let schema = q.with_schema.then(|| {
        super::plugins_page::plugin_info_schema(&serde_json::to_value(&data).unwrap_or_default())
    });
    let mut body = json!({ "data": data });
    if let Some(schema) = schema {
        body["schema"] = schema;
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/plugins/{id}/toggle`：启用 / 停用（复用 `apply_toggle` 的停进程与审计）。
pub async fn plugin_toggle(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::PluginManage)?;
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    let enabled = handlers::plugins::apply_toggle(&state, &user, &id, &ip)
        .await
        .map_err(ApiError)?;
    let mut resp = Json(json!({ "data": { "id": id, "enabled": enabled } })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/plugins/{id}/delete`：卸载（复用 `apply_remove` 的清理与审计）。
pub async fn plugin_delete(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<PluginDeleteBody>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::PluginManage)?;
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    handlers::plugins::apply_remove(&state, &user, &id, body.delete_data, &ip)
        .await
        .map_err(ApiError)?;
    let mut resp = Json(json!({
        "data": {
            "id": id,
            "redirect_to": format!("/{}/plugins/installed", state.cfg.entry_prefix),
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/plugins/confirm`：权限确认后提交安装作业。
///
/// 令牌/信任/兼容性仍在请求内同步校验（非法输入立即 400，不产生作业）；
/// 校验通过后只提交 `plugin.install` 作业并返回 `job_id`，由任务中心执行与留痕。
pub async fn plugin_confirm(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<PluginConfirmBody>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::PluginManage)?;
    guard::csrf(&state, &user, &parts)?;
    let token = body.token.trim();
    if token.len() != 24 || !token.chars().all(|c| c.is_ascii_alphanumeric()) {
        return Err(ApiError(AppError::BadRequest("确认令牌非法".into())));
    }
    let incoming = state.cfg.data_dir.join("plugins").join(".incoming");
    let path = incoming.join(format!("{token}.wbpkg"));
    if path.parent() != Some(incoming.as_path()) || !path.exists() {
        return Err(ApiError(AppError::BadRequest(
            "安装包已过期，请重新上传或返回商店重新发起".into(),
        )));
    }
    let trust = handlers::plugins::verify_for_confirm(&state, &path).map_err(ApiError)?;
    let mut objects = body.resource.clone();
    for part in body
        .extra_resource
        .split(['\n', '\r', ',', ' ', '\t'])
        .map(str::trim)
    {
        if !part.is_empty() {
            objects.push(part.to_string());
        }
    }
    objects.sort();
    objects.dedup();
    for o in &objects {
        skiff_pkgfmt::manifest::validate_resource(o)
            .map_err(|e| ApiError(AppError::BadRequest(format!("对象授权 {o} 非法：{e}"))))?;
    }
    let opts = skiff_plugin::install_options(
        &trust,
        body.grant.clone(),
        objects,
        state.cfg.allow_unsigned,
        state.cfg.form,
        state.cfg.allow_reduced_sandbox,
        &user.user.username,
    );
    let actor = handlers::audit_actor(&state, &user, &parts);
    let id = trust.meta.manifest.id.clone();
    let job = skiff_app::commands::plugin::start_install_job(
        &state,
        &id,
        path,
        opts,
        actor,
        user.user.role.as_str(),
    )
    .map_err(|e| ApiError(e.into()))?;
    write_done(json!({
        "job_id": job.id,
        "id": id,
        "status": job.status.as_str(),
    }))
}

/// `GET /ui/v1/plugins/install/{job_id}`：插件安装作业（准备/安装两段共用）的状态。
///
/// 只暴露 `plugin.prepare` / `plugin.install` 两类作业，避免借这个轻量接口
/// 读取其它作业；成功时原样带回作业 `result`（准备段是确认数据，安装段是插件信息）。
pub async fn plugin_install_status(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(job_id): Path<String>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::PluginManage)?;
    let job = state
        .jobs()
        .get(&job_id)
        .filter(|j| {
            matches!(
                j.kind.as_str(),
                skiff_app::jobs::KIND_PLUGIN_PREPARE | skiff_app::jobs::KIND_PLUGIN_INSTALL
            )
        })
        .ok_or_else(|| ApiError(AppError::NotFound(format!("安装作业不存在：{job_id}"))))?;
    let redirect_to = (job.kind == skiff_app::jobs::KIND_PLUGIN_INSTALL
        && job.status == skiff_app::jobs::JobStatus::Succeeded)
        .then(|| format!("/{}/plugins/installed", state.cfg.entry_prefix));
    write_done(json!({
        "job_id": job.id,
        "kind": job.kind,
        "status": job.status.as_str(),
        "phase": job.phase,
        "phase_label": job.phase_label,
        "progress": job.progress,
        "error": job.error_detail,
        "result": job.result,
        "redirect_to": redirect_to,
    }))
}

pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/plugins", get(plugins))
        .route("/ui/v1/plugins/confirm", post(plugin_confirm))
        .route(
            "/ui/v1/plugins/install/{job_id}",
            get(plugin_install_status),
        )
        .route("/ui/v1/plugins/{id}", get(plugin_info))
        .route("/ui/v1/plugins/{id}/toggle", post(plugin_toggle))
        .route("/ui/v1/plugins/{id}/delete", post(plugin_delete))
}
