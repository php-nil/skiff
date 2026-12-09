use std::path::Path as FsPath;
use std::sync::Arc;

use axum::extract::{Path, State};
use axum::http::header::{CACHE_CONTROL, CONTENT_TYPE};
use axum::http::request::Parts;
use axum::http::HeaderValue;
use axum::response::{IntoResponse, Response};

use skiff_pkgfmt::Manifest;
use skiff_plugin::ipc::IpcError;
use skiff_plugin::supervisor::SupervisorError;

use crate::error::{ApiError, AppError};
use crate::handlers;
use crate::middleware::PluginManagerUser;
use skiff_app::AppState;

/// manifest 里的插件间接口：`(对外提供的 method · label, 允许调用的目标列表)`。
pub(crate) fn interop_rows(manifest: &Manifest) -> (Vec<String>, Vec<String>) {
    let provides = manifest
        .interop
        .provides
        .iter()
        .map(|p| match p.label.as_deref().map(str::trim) {
            Some(l) if !l.is_empty() => format!("{} · {}", p.method, l),
            _ => p.method.clone(),
        })
        .collect();
    (provides, manifest.interop.consumes.to_vec())
}

/// 规范功能页（`/{p}/plugins/{id}/<view>`）：一律交 budding 壳页。
///
/// 壳页按视图名请求随包 schema 原生渲染；未声明 schema 的视图由壳页展示
/// 明确错误，不再有内核 iframe 工作台兜底。
pub async fn view(
    State(state): State<Arc<AppState>>,
    PluginManagerUser(_user): PluginManagerUser,
    Path((_id, _view)): Path<(String, String)>,
) -> Response {
    crate::handlers::spa::shell_page(&state)
}
pub(crate) fn verify_for_confirm(
    state: &AppState,
    path: &FsPath,
) -> Result<skiff_plugin::TrustDecision, AppError> {
    // 判定逻辑与 CLI 完全同一份；这里只把「未导入公钥」翻成页面里的话术。
    let trust = skiff_plugin::resolve_trust(path, state.db(), state.cfg.allow_unsigned).map_err(
        |e| match e {
            skiff_plugin::TrustError::UnverifiedKey { key_id } => AppError::BadRequest(format!(
                "未导入该包的公钥（指纹 {key_id}）。请先在「设置 → 信任公钥」导入，再安装；\
                     未签名包默认拒装。"
            )),
            other => AppError::BadRequest(other.to_string()),
        },
    )?;
    // 直传安装与商店安装共用同一兼容判定；不兼容的包在确认页之前就拒绝，
    // 避免用户走完授权页才看到失败。
    let api = &trust.meta.manifest.api;
    let kernel = skiff_app::tasks::KERNEL_API;
    if !skiff_pkgfmt::manifest::api_compatible(api, kernel) {
        return Err(AppError::PluginApi(format!(
            "插件 {id} {version} 要求内核 API {api}，当前内核为 {kernel}；\
             请升级 Skiff 或改用兼容版本",
            id = trust.meta.manifest.id,
            version = trust.meta.manifest.version,
        )));
    }
    Ok(trust)
}

/// 启停插件的共用实现：停用先停进程，再落库并审计；返回新状态。
pub(crate) async fn apply_toggle(
    state: &Arc<AppState>,
    user: &skiff_app::CurrentUser,
    id: &str,
    ip: &str,
) -> Result<bool, AppError> {
    let rec = state
        .db()
        .plugin(id)?
        .ok_or_else(|| AppError::NotFound(format!("插件不存在: {id}")))?;
    let enable = !rec.enabled;
    if !enable {
        state.supervisor().stop(id).await;
    } else {
        // 重新启用应获得一次新的拉起机会：上次 error 态的失败计数不能挡路。
        state.supervisor().reset_failures(id).await;
    }
    state
        .set_plugin_enabled(id, enable, &user.user.username, ip)
        .map_err(AppError::Internal)?;
    Ok(enable)
}
/// 卸载插件的共用实现：停进程 → 命令层收尾（删包/回收任务/菜单偏好）→ 审计。
pub(crate) async fn apply_remove(
    state: &Arc<AppState>,
    user: &skiff_app::CurrentUser,
    id: &str,
    delete_data: bool,
    ip: &str,
) -> Result<(), AppError> {
    state.supervisor().stop(id).await;
    let tasks = state.tasks().cloned();
    skiff_app::commands::plugin::remove_with_tasks(
        state.db(),
        &state.cfg.data_dir,
        id,
        delete_data,
        tasks.as_ref(),
    )
    .await
    .map_err(|e| AppError::BadRequest(e.to_string()))?;
    state.audit_or_log(
        &user.user.username,
        ip,
        "plugin.uninstall",
        id,
        "ok",
        &skiff_app::commands::plugin::uninstall_detail(delete_data),
    );
    Ok(())
}
/// RPC 错误→HTTP 状态：内核面已有的状态语义原样透传，未知状态才归 400。
///
/// 上游状态由 `skiff_wire::RpcFailure` 在协议层解析一次，这里只读结构化字段，
/// 不再对错误文案做字符串匹配。
///
/// 逐个语义对齐而不是「只挑几个特例」：`fail2ban` 缺失等依赖类失败在内核面是
/// 503，代理层若压成 400，用户会看到「400 请求非法 + 正文说是 503」的自相矛盾。
/// 同理 500 是内核内部错误（不是客户端输入问题）、401 是未认证、504 是下游超时。
///
/// 文案保持内核 detail 原样，不在代理层追加授权提示——是否补提示由插件按
/// 具体错误语义决定，避免「内置任务保护」被误报成权限不足。
fn rpc_error(e: &SupervisorError) -> AppError {
    let message = e.to_string();
    let upstream = match e {
        SupervisorError::Ipc(IpcError::Rpc(failure)) => failure.upstream_status,
        _ => None,
    };
    match upstream {
        Some(401) => AppError::Unauthorized(message),
        Some(403) => AppError::Forbidden(message),
        Some(404) => AppError::NotFound(message),
        Some(409) => AppError::Conflict(message),
        Some(500) => AppError::Internal(message),
        Some(507) => AppError::NoSpace(message),
        Some(503) => AppError::Unavailable(message),
        Some(504) => AppError::Timeout(message),
        _ => AppError::BadRequest(message),
    }
}

/// 插件 UI 的 RPC 桥（壳页代发）。admin 专属，逐次审计。
///
/// 成功返回 `{ result }`，失败返回统一 JSON 错误信封（`{ error: { code, message } }`）；
/// 壳页直接展示 `error.message`，不把可读原因退化成「服务返回状态 400」。
pub async fn rpc(
    State(state): State<Arc<AppState>>,
    PluginManagerUser(user): PluginManagerUser,
    Path(id): Path<String>,
    parts: Parts,
    body: String,
) -> Result<Response, ApiError> {
    // CSRF 对 loopback CLI 请求也 bypass——loopback 自身已经是可信面。
    let ip = handlers::client_ip(&state, &parts);
    let is_loopback = ip == "127.0.0.1" || ip == "::1";
    if !is_loopback {
        handlers::check_csrf_header(&state, &user, &parts)?;
    }
    let req: serde_json::Value = serde_json::from_str(&body)
        .map_err(|e| AppError::BadRequest(format!("请求体不是 JSON: {e}")))?;
    let method = req
        .get("method")
        .and_then(|m| m.as_str())
        .ok_or_else(|| AppError::BadRequest("缺少 method".into()))?
        .to_string();
    let params = req
        .get("params")
        .cloned()
        .unwrap_or(serde_json::Value::Null);

    let rec = state
        .db()
        .plugin(&id)
        .map_err(AppError::from)?
        .ok_or_else(|| AppError::NotFound(format!("插件不存在: {id}")))?;
    if !rec.enabled {
        return Err(AppError::BadRequest("插件已停用".into()).into());
    }
    let result = state.supervisor().call(&rec, &method, params).await;
    state.audit_or_log(
        &user.user.username,
        &handlers::client_ip(&state, &parts),
        "plugin.rpc",
        &id,
        if result.is_ok() { "ok" } else { "fail" },
        &format!("method={method}"),
    );
    match result {
        Ok(v) => Ok(axum::Json(serde_json::json!({ "result": v })).into_response()),
        Err(e) => Err(ApiError(rpc_error(&e))),
    }
}

/// 托管插件页面 Schema：`/plugins/{id}/schema/{view}`。
///
/// 权限口径与 `POST /plugins/{id}/rpc` **完全一致**（`PluginManagerUser`）：
/// 能取到 schema 的人，才有资格让壳页代发 RPC。未声明 schema 的视图返回 404，
/// 壳页据此展示「该视图没有随包 schema」。
pub async fn schema(
    State(state): State<Arc<AppState>>,
    PluginManagerUser(user): PluginManagerUser,
    Path((id, view_name)): Path<(String, String)>,
) -> Result<Response, AppError> {
    let rec = state
        .db()
        .plugin(&id)?
        .ok_or_else(|| AppError::NotFound(format!("插件不存在: {id}")))?;
    if !rec.enabled {
        return Err(AppError::NotFound("插件已停用".into()));
    }
    // 视图必须属于该插件且对当前角色可见（与菜单同源判定）。
    skiff_app::menu::resolve_plugin_view(&state, &user, &id, &view_name).ok_or_else(|| {
        AppError::NotFound(format!(
            "插件 {id} 不存在视图 {view_name}，或该视图对当前角色不可见"
        ))
    })?;
    let manifest = Manifest::parse(&rec.manifest)
        .map_err(|e| AppError::Internal(format!("插件 manifest 非法: {e}")))?;
    let Some(name) = manifest.schema_for_view(&view_name).map(str::to_string) else {
        return Err(AppError::NotFound(format!(
            "视图 {view_name} 未声明随包 schema"
        )));
    };
    let root =
        skiff_plugin::install::plugin_ui_dir(&state.cfg.data_dir, &rec.id, &rec.active_version)
            .join("schema");
    let target = root.join(&name);
    let canon_root = std::fs::canonicalize(&root)
        .map_err(|_| AppError::NotFound("该插件没有 schema 目录".into()))?;
    let canon = std::fs::canonicalize(&target)
        .map_err(|_| AppError::NotFound(format!("schema 不存在: {name}")))?;
    if !skiff_model::within_root(&canon_root, &canon) || !canon.is_file() {
        return Err(AppError::NotFound(format!("schema 不存在: {name}")));
    }
    let data = std::fs::read(&canon).map_err(|e| AppError::Internal(e.to_string()))?;
    // 安装期已校验；这里再跑一次，防止运行期文件被替换成未校验内容。
    // 表单提交由 `submitMode: "event"` 声明（校验期强制），内核不再注入 no-op api。
    let parsed = skiff_pkgfmt::PluginSchema::parse(&data)
        .map_err(|e| AppError::PluginSchema(format!("schema 校验失败: {e}")))?;
    let body = serde_json::to_vec(parsed.value())
        .map_err(|e| AppError::Internal(format!("schema 序列化失败: {e}")))?;
    let mut resp = Response::new(axum::body::Body::from(body));
    resp.headers_mut()
        .insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 构造与 Supervisor 包装后同形的结构化 RPC 错误。
    fn rpc_failure(upstream: Option<u16>, detail: &str) -> SupervisorError {
        let message = match upstream {
            Some(status) => format!("协议错误: 内核返回 HTTP {status}: {detail}"),
            None => detail.to_string(),
        };
        SupervisorError::Ipc(IpcError::Rpc(skiff_plugin::ipc::RpcFailure {
            code: -32603,
            message,
            upstream_status: upstream,
        }))
    }

    /// RPC 代理透传内核状态码；文案保持内核 detail 原样，不追加授权提示。
    #[test]
    fn rpc_error_passes_kernel_status_through() {
        let forbidden = rpc_failure(Some(403), "内置任务不可删除（只能停用）");
        match rpc_error(&forbidden) {
            AppError::Forbidden(m) => assert_eq!(m, forbidden.to_string(), "403 文案必须原样保留"),
            other => panic!("内核 403 应映射 HTTP 403，实际 {other:?}"),
        }

        let not_found = rpc_failure(Some(404), "任务不存在");
        match rpc_error(&not_found) {
            AppError::NotFound(m) => assert_eq!(m, not_found.to_string()),
            other => panic!("内核 404 应映射 HTTP 404，实际 {other:?}"),
        }

        let conflict = rpc_failure(Some(409), "任务已在运行");
        match rpc_error(&conflict) {
            AppError::Conflict(m) => assert_eq!(m, conflict.to_string()),
            other => panic!("内核 409 应映射 HTTP 409，实际 {other:?}"),
        }

        let no_space = rpc_failure(Some(507), "文件系统配额已用尽");
        match rpc_error(&no_space) {
            AppError::NoSpace(m) => assert_eq!(m, no_space.to_string(), "507 文案必须原样保留"),
            other => panic!("内核 507 应映射 HTTP 507，实际 {other:?}"),
        }

        // 依赖类失败（如 fail2ban 未安装）内核面是 503，代理层必须同口径，
        // 否则会出现「400 请求非法 + 正文说 503」的自相矛盾。
        let unavailable = rpc_failure(Some(503), "fail2ban 未安装");
        match rpc_error(&unavailable) {
            AppError::Unavailable(m) => {
                assert_eq!(m, unavailable.to_string(), "503 文案必须原样保留")
            }
            other => panic!("内核 503 应映射 HTTP 503，实际 {other:?}"),
        }

        let internal = rpc_failure(Some(500), "内核内部错误");
        match rpc_error(&internal) {
            AppError::Internal(m) => assert_eq!(m, internal.to_string(), "500 文案必须原样保留"),
            other => panic!("内核 500 应映射 HTTP 500，实际 {other:?}"),
        }

        let unauthorized = rpc_failure(Some(401), "未认证");
        match rpc_error(&unauthorized) {
            AppError::Unauthorized(m) => assert_eq!(m, unauthorized.to_string()),
            other => panic!("内核 401 应映射 HTTP 401，实际 {other:?}"),
        }

        let timeout = rpc_failure(Some(504), "等待特权命令超时");
        match rpc_error(&timeout) {
            AppError::Timeout(m) => assert_eq!(m, timeout.to_string()),
            other => panic!("内核 504 应映射 HTTP 504，实际 {other:?}"),
        }

        // 未识别的状态与普通插件业务错误仍归 400，并保留原文。
        let unknown = rpc_failure(Some(418), "未知语义");
        assert!(matches!(rpc_error(&unknown), AppError::BadRequest(m) if m == unknown.to_string()));
        let business = rpc_failure(None, "任务名不能为空");
        assert!(
            matches!(rpc_error(&business), AppError::BadRequest(m) if m == business.to_string()),
            "普通业务错误应保持 400 且文案不变"
        );
    }
}
