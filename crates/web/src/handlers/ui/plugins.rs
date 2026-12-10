use std::sync::Arc;

use axum::body::Bytes;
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
            "redirect_to": format!("/{}/plugins", state.cfg.entry_prefix),
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/plugins/install/confirm`：权限确认后提交安装作业。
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
        .then(|| format!("/{}/plugins", state.cfg.entry_prefix));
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

/// 单个上传包的大小上限。与安装器的归档上限（100 MiB）不同口径：面板上传是
/// **一次性内存请求**，官方包最大 2.4 MB，16 MiB 足够宽松，也能挡住误传大文件。
const PLUGIN_UPLOAD_MAX_BYTES: usize = 16 * 1024 * 1024;

/// 24 位字母数字的确认令牌（与 [`plugin_confirm`] 的校验口径一致）。
fn upload_token() -> String {
    loop {
        let token: String = skiff_identity::new_token()
            .chars()
            .filter(char::is_ascii_alphanumeric)
            .take(24)
            .collect();
        if token.len() == 24 {
            return token;
        }
    }
}

/// `POST /ui/v1/plugins/install/upload`：用户自己上传 `.wbpkg` 后进入权限确认。
///
/// 「自己装的插件」与商店安装共用同一条下半程：落
/// `plugins/.incoming/<token>.wbpkg` → 信任判定 → 返回确认数据（token / 权限 /
/// 对象授权）。确认与落盘仍由 [`plugin_confirm`] + `plugin.install` 作业负责，
/// 不存在「上传即执行」的旁路——这正是与直接解包执行的区别。
///
/// 请求体是裸字节（`application/octet-stream`）：包本身就是二进制，multipart 只多
/// 一层边界解析，还会被部分中间层改写。路由此处单独抬高体积上限。
pub async fn plugin_upload(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    body: Bytes,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::PluginManage)?;
    guard::csrf(&state, &user, &parts)?;
    if body.is_empty() {
        return Err(ApiError(AppError::BadRequest(
            "上传内容为空（请选择 .wbpkg 插件包）".into(),
        )));
    }
    if body.len() > PLUGIN_UPLOAD_MAX_BYTES {
        return Err(ApiError(AppError::BadRequest(format!(
            "插件包超过上传上限（{} MiB）",
            PLUGIN_UPLOAD_MAX_BYTES / 1024 / 1024
        ))));
    }
    let fs = state.admin_fs_arc();
    // 放弃确认遗留的暂存包也在本入口产生，清理不能只挂在商店准备段上。
    skiff_app::commands::store::cleanup_stale_incoming(
        &fs,
        &state.cfg.data_dir,
        skiff_app::commands::store::INCOMING_TTL,
    );
    let incoming = state.cfg.data_dir.join("plugins").join(".incoming");
    let token = upload_token();
    let path = incoming.join(format!("{token}.wbpkg"));
    let size = body.len();
    let write_to = path.clone();
    let write_root = incoming.clone();
    handlers::blocking_fs(move || {
        fs.ensure_dir_kernel(&write_root)?;
        fs.write_kernel_mode(&write_to, &body, 0o600)
    })
    .await
    .map_err(ApiError)?
    .map_err(|e| ApiError(AppError::Internal(format!("写入暂存包失败：{e}"))))?;

    let trust = match handlers::plugins::verify_for_confirm(&state, &path) {
        Ok(trust) => trust,
        Err(e) => {
            // 验签失败不留在磁盘上：确认页不会出现，文件也没有任何去处。
            let _ = state.admin_fs().remove_kernel(&path);
            return Err(ApiError(e));
        }
    };
    let mut confirmation = skiff_app::commands::store::confirmation_json(
        &skiff_app::commands::store::PreparedInstall {
            token: token.clone(),
            path: path.clone(),
            trust,
            channel: "local".into(),
            source: "本地上传".into(),
        },
    );
    // 确认页按来源切换标题与「取消」去向：商店安装回市场，上传安装回插件中心。
    confirmation["from"] = json!("upload");
    let ip = handlers::client_ip(&state, &parts);
    state.audit_or_log(
        &user.user.username,
        &ip,
        "plugin.upload",
        confirmation["id"].as_str().unwrap_or(""),
        "ok",
        &format!(
            "version={} key_id={} size={}",
            confirmation["version"].as_str().unwrap_or(""),
            confirmation["key_id"].as_str().unwrap_or(""),
            size
        ),
    );
    write_done(confirmation)
}

pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/plugins", get(plugins))
        .route("/ui/v1/plugins/install/confirm", post(plugin_confirm))
        // 上传包一次性进内存，独立抬高体积上限（默认 2 MiB 装不下官方插件包）。
        .route(
            "/ui/v1/plugins/install/upload",
            post(plugin_upload).layer(axum::extract::DefaultBodyLimit::max(
                PLUGIN_UPLOAD_MAX_BYTES,
            )),
        )
        .route(
            "/ui/v1/plugins/install/{job_id}",
            get(plugin_install_status),
        )
        .route("/ui/v1/plugins/{id}", get(plugin_info))
        .route("/ui/v1/plugins/{id}/toggle", post(plugin_toggle))
        .route("/ui/v1/plugins/{id}/delete", post(plugin_delete))
}
