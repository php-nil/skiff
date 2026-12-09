//! `/ui/v1`：budding 前端运行时（SDUI）的 JSON 命名空间。
//!
//! 与 `handlers::api`（`/api/v1` 机器 API）并列，但服务对象不同：这里只给页面渲染运行时用，
//! 会话 Cookie + CSRF 鉴权，**未认证一律 401 JSON**（`UiAuthUser` 提取器），不做页面 303；
//! 失败载荷沿用 `AppError` 的同一套信封（`code/status/message/field/retryable`），
//! 不另造错误形状（URL 契约 §6、SDUI 集成 §3.2/§5.2）。
//!
//! 本批只落地会话引导与登出：壳页启动时据此判定登录态、取 CSRF、入口前缀与能力开关。

#![allow(unused_imports)]

use std::path::Path as FsPath;
use std::sync::Arc;

use axum::extract::{Path, Query, State};
use axum::http::header::{CACHE_CONTROL, SET_COOKIE};
use axum::http::request::Parts;
use axum::http::HeaderValue;
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::error::{ApiError, AppError};
use crate::handlers::auth::{
    issue_login_csrf, login_redirect_target, verify_login_csrf, LOGIN_CSRF_TTL_SECS,
};
use crate::handlers::{self, LOGIN_CSRF_COOKIE};
use crate::middleware::UiAuthUser;
use skiff_app::actions as act;
use skiff_app::auth::{LoginError, LoginRequest};
use skiff_app::commands::runtime as runtime_cmd;
use skiff_app::cursor::{AuditScope, CursorCodec, CursorError, FilterSet};
use skiff_app::AppState;

mod audit;
mod audit_page;
mod auth;
mod compose;
mod compose_page;
mod containers;
mod containers_page;
mod dto;
pub(crate) use dto::*;
mod files;
pub(crate) mod files_page;
mod guard;
mod jobs;
mod jobs_page;
mod menu;
mod overview;
mod overview_page;
mod plugins;
mod plugins_page;
mod resources;
mod runtimes;
mod runtimes_page;
mod schema_kit;
mod settings;
mod settings_page;
mod shell;
mod site_page;
mod sites;
mod sites_extra_page;
mod store;
mod store_page;
mod tasks;
mod tasks_page;
mod web;
mod web_page;

/// 接口版本：与路径段 `v1` 一致，前端只做兼容判断（SDUI 集成 §3.7）。
pub const API_VERSION: &str = "v1";

const DEFAULT_LIMIT: usize = 50;

const MAX_LIMIT: usize = 200;

fn page_limit(q: &ListQuery) -> usize {
    clamp_limit(q.limit)
}

/// 分页上限口径：缺省 50，越界夹到 `1..=200`。列表查询 struct 不止一种，
/// 取值统一走这里，避免各 handler 各写一遍 clamp。
fn clamp_limit(limit: Option<usize>) -> usize {
    limit.unwrap_or(DEFAULT_LIMIT).clamp(1, MAX_LIMIT)
}

/// 内存 keyset 分页：`rows` 已按展示顺序排列，游标为上一页末项的键。
fn paginate<T>(
    rows: Vec<(String, T)>,
    limit: usize,
    cursor: Option<&str>,
) -> (Vec<T>, Option<String>, usize) {
    let total = rows.len();
    let start = match cursor {
        Some(cursor) => rows
            .iter()
            .position(|(key, _)| key == cursor)
            .map(|i| i + 1)
            .unwrap_or(0),
        None => 0,
    };
    let end = (start + limit).min(total);
    let next_cursor = if end < total && end > start {
        rows.get(end - 1).map(|(key, _)| key.clone())
    } else {
        None
    };
    let page = rows
        .into_iter()
        .skip(start)
        .take(end - start)
        .map(|(_, item)| item)
        .collect();
    (page, next_cursor, total)
}

fn rfc3339(epoch: i64) -> String {
    skiff_app::time_fmt::epoch_to_rfc3339_utc(epoch).unwrap_or_default()
}

fn site_item(s: &skiff_app::views::sites::SiteSummary) -> SiteItem {
    let (status_label, _status_class) = super::sites::site_status(s);
    let (https_label, https_class) = super::sites::https_status(s.https, s.cert_ready);
    SiteItem {
        id: s.db_id,
        domain: s.domain.clone(),
        root_dir: s.root_dir.clone(),
        index_dir: s.index_dir.clone(),
        site_type: s.site_type.clone(),
        type_label: super::sites::type_label(&s.site_type).to_string(),
        runtime_id: s.runtime_id.clone(),
        runtime_label: s.runtime_label.clone(),
        runtime_name: s.runtime_name.clone(),
        runtime_shared_hint: s.runtime_shared_hint.clone(),
        proxy_target: s.proxy_target.clone(),
        proxy_websocket: s.proxy_websocket,
        endpoint: s.endpoint.clone(),
        status: StatusDto {
            code: s.status.clone(),
            label: status_label.to_string(),
        },
        maintenance_reason: s.maintenance_reason.clone(),
        https: SiteHttps {
            enabled: s.https,
            force_https: s.force_https,
            label: https_label.to_string(),
            class: https_class.to_string(),
        },
        is_default: s.is_default,
        aliases: s.aliases.clone(),
        rewrite: s.rewrite.clone(),
        limit_rate_kbps: s.limit_rate_kbps,
        created_at: rfc3339(s.created_at_epoch),
    }
}

fn parse_site_cursor(cursor: &str) -> Option<(i64, i64)> {
    let (created, id) = cursor.split_once(':')?;
    Some((created.parse().ok()?, id.parse().ok()?))
}

/// 容器状态中文文案；与旧页面 CSS 的 `.state.<code>` 语义一致。
fn container_state_label(state: &str) -> &'static str {
    match state {
        "running" => "运行中",
        "created" => "已创建",
        "exited" => "已退出",
        "restarting" => "重启中",
        "paused" => "已暂停",
        "dead" => "已终止",
        "removing" => "删除中",
        _ => "状态未知",
    }
}

fn container_item(c: &skiff_docker::client::ContainerRow) -> ContainerItem {
    let v = handlers::container_view(c);
    ContainerItem {
        id: v.id,
        short_id: v.short_id,
        name: v.name,
        image: v.image,
        state: StatusDto {
            code: v.state.clone(),
            label: container_state_label(&v.state).to_string(),
        },
        status: v.status,
        project: v.project,
        protected: v.protected,
        unprotected_kernel: v.unprotected_kernel,
    }
}

fn network_item(v: skiff_app::views::resources::NetworkRow) -> NetworkItem {
    NetworkItem {
        id: v.id,
        name: v.name,
        driver: v.driver,
        scope: v.scope,
        ipam_driver: v.ipam_driver,
        subnet: v.subnet,
        gateway: v.gateway,
        internal: v.internal,
        attachable: v.attachable,
        container_count: v.container_count,
        containers_known: v.containers_known,
        containers: v
            .containers
            .into_iter()
            .map(|c| NetworkContainerItem {
                name: c.name,
                ipv4: c.ipv4,
                ipv6: c.ipv6,
                mac: c.mac,
            })
            .collect(),
        builtin: v.builtin,
        can_remove: v.can_remove,
    }
}

fn write_done(value: serde_json::Value) -> Result<Response, ApiError> {
    let mut resp = Json(json!({ "data": value })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

fn planned_compose(
    state: &AppState,
    user: &skiff_app::CurrentUser,
    body: &ComposeSourceBody,
) -> Result<skiff_docker::compose::ComposeProject, ApiError> {
    if body.compose.trim().is_empty() {
        return Err(ApiError(AppError::BadRequest(
            "compose 内容不能为空".into(),
        )));
    }
    let project =
        handlers::compose::planned_project(&body.compose, &body.project).map_err(ApiError)?;
    handlers::compose::validate_specs(state, user, &project).map_err(ApiError)?;
    Ok(project)
}

fn task_item(v: &serde_json::Value) -> TaskItem {
    let r = handlers::tasks::row_of(v);
    TaskItem {
        id: r.id,
        name: r.name,
        expr: r.expr,
        next_text: r.next_text,
        source: r.source,
        target: r.target,
        method: r.method,
        enabled: r.enabled,
        state_label: r.state_label,
        state_class: r.state_class,
        last_text: r.last_text,
        last_class: r.last_class,
        builtin: r.builtin,
    }
}

fn task_write_err(e: skiff_app::commands::task::TaskCommandError) -> AppError {
    use skiff_app::commands::task::TaskCommandError;
    match e {
        TaskCommandError::Unavailable(m) => AppError::Unavailable(m),
        TaskCommandError::Failed(m) => AppError::BadRequest(m),
    }
}

fn job_item(job: &skiff_app::jobs::Job) -> JobItem {
    let r = handlers::jobs::row_of(job);
    JobItem {
        id: r.id,
        title: r.title,
        kind_label: r.kind_label,
        target_label: r.target_label,
        status_label: r.status_label,
        status_class: r.status_class,
        phase_label: r.phase_label,
        progress: r.progress,
        indeterminate: r.indeterminate,
        duration: r.duration,
        created_by: r.created_by,
        created_at: rfc3339(job.created_at),
        active: r.active,
    }
}

/// 解码审计游标：排序键固定为 `(ts, id)`，结构不符按格式非法处理。
fn parse_audit_cursor(
    codec: &CursorCodec<AuditScope>,
    cursor: &str,
    filter: &FilterSet,
) -> Result<(i64, i64), ApiError> {
    let keys = codec
        .decode(cursor, filter)
        .map_err(|e: CursorError| ApiError(AppError::BadRequest(e.message().into())))?;
    let parsed = match keys.as_slice() {
        [ts, id] => ts.parse::<i64>().ok().zip(id.parse::<i64>().ok()),
        _ => None,
    };
    parsed.ok_or_else(|| {
        ApiError(AppError::BadRequest(
            CursorError::Malformed.message().into(),
        ))
    })
}

/// 插件状态标签：库内状态是 `enabled` / `installed` / `disabled`（`installed` 就是已安装），
/// 展示口径与 SSR 插件页一致（「已启用」「已安装 · 未启用」「运行中」），四态固定：
/// 启用且运行中、启用但未运行、未启用、异常（未知状态码）。
fn plugin_status_label(status: &str, enabled: bool, running: bool) -> &'static str {
    match status {
        // `running` 是 supervisor 进程起来后写回库的常态，不是异常。
        "enabled" | "installed" | "disabled" | "running" => match (enabled, running) {
            (true, true) => "已启用 · 运行中",
            (true, false) => "已启用 · 未运行",
            (false, _) => "已安装 · 未启用",
        },
        _ => "异常",
    }
}

fn plugin_item(view: skiff_app::views::plugins::PluginRow) -> PluginItem {
    PluginItem {
        status: StatusDto {
            code: view.status.clone(),
            label: plugin_status_label(&view.status, view.enabled, view.running).into(),
        },
        id: view.id,
        name: view.name,
        version: view.version,
        api: view.api,
        enabled: view.enabled,
        key_id: view.key_id_full,
        signed: view.signed,
        reduced: view.reduced,
        running: view.running,
        requires: view.requires,
        permissions: view.permissions,
        grants: view.grants,
        takedown_note: view.takedown_note,
    }
}

fn catalog_item(
    item: skiff_app::catalog::CatalogItem,
    installed: Option<&skiff_store::PluginRecord>,
    can_install: bool,
    can_manage: bool,
) -> StoreItem {
    let is_installed = installed.is_some();
    let show_install = can_install && item.installable;
    StoreItem {
        name: item.name,
        display_name: item.display_name,
        categories: item.categories.join(" / "),
        version: item.version,
        source: item.source,
        updated_at: item.updated_at,
        compatibility: item.compatibility,
        note: item.note,
        warn: item.warn,
        installable: item.installable,
        action: item.action,
        install_note: item.install_note,
        version_count: item.version_count,
        versions: item.versions.join(", "),
        installed: is_installed,
        installed_version: installed.map(|p| p.version.clone()).unwrap_or_default(),
        installed_enabled: installed.is_some_and(|p| p.enabled),
        status_label: match installed {
            Some(p) if p.enabled => "已安装 · 已启用",
            Some(_) => "已安装 · 已停用",
            None => "未安装",
        }
        .to_string(),
        show_install,
        show_uninstall: is_installed && can_manage,
        show_locked: !is_installed && !show_install,
    }
}

fn catalog_state_code(state: skiff_app::catalog::CatalogState) -> &'static str {
    use skiff_app::catalog::CatalogState;
    match state {
        CatalogState::Disabled => "disabled",
        CatalogState::Fresh => "fresh",
        CatalogState::Cached => "cached",
        CatalogState::Offline => "offline",
        CatalogState::Rejected => "rejected",
    }
}

/// `skiff-fs` 稳定错误码 → `/ui/v1` 信封：状态由 `FsError::http_status` 决定。
fn fs_api_error(e: skiff_app::admin_fs::FsErr) -> ApiError {
    let message = e.message().to_string();
    ApiError(match e.http_status() {
        400 | 413 => AppError::BadRequest(message),
        403 => AppError::Forbidden(message),
        404 => AppError::NotFound(message),
        409 => AppError::Conflict(message),
        507 => AppError::NoSpace(message),
        503 => AppError::Unavailable(message),
        504 => AppError::Timeout(message),
        _ => AppError::Internal(message),
    })
}

/// 插件菜单键 → (插件 id, 默认视图, 视图列表)。
///
/// 只读 manifest，不另造菜单语义：视图顺序与 `[[menu.items]]` 的排序一致。
fn plugin_menu_views(state: &AppState, key: &str) -> (String, String, Vec<MenuViewData>) {
    let Some(rest) = key.strip_prefix("plugin/") else {
        return (String::new(), String::new(), Vec::new());
    };
    let Some((id, l2)) = rest.split_once('/') else {
        return (String::new(), String::new(), Vec::new());
    };
    let Some(manifest) = state
        .db()
        .plugin(id)
        .ok()
        .flatten()
        .and_then(|r| skiff_pkgfmt::Manifest::parse(&r.manifest).ok())
    else {
        return (id.to_string(), String::new(), Vec::new());
    };
    let Some(decl) = manifest.menu.iter().find(|m| m.id == l2) else {
        return (id.to_string(), String::new(), Vec::new());
    };
    let mut views: Vec<MenuViewData> = if decl.items.is_empty() {
        vec![MenuViewData {
            view: decl.view.clone(),
            label: decl.label.clone(),
        }]
    } else {
        let mut items: Vec<&skiff_pkgfmt::MenuItem> = decl.items.iter().collect();
        skiff_app::menu::sort_items(&mut items);
        items
            .into_iter()
            .map(|it| MenuViewData {
                view: it.view.clone().unwrap_or_else(|| it.id.clone()),
                label: it.label.clone(),
            })
            .collect()
    };
    views.dedup_by(|a, b| a.view == b.view);
    let default_view = views
        .first()
        .map(|v| v.view.clone())
        .unwrap_or_else(|| decl.view.clone());
    (id.to_string(), default_view, views)
}

/// /ui/v1 路由：各资源模块各自注册后合并；路径、方法与响应保持拆分前一致。
pub fn router(state: Arc<AppState>) -> axum::Router<Arc<AppState>> {
    axum::Router::new()
        .merge(auth::router())
        .merge(shell::router())
        .merge(menu::router())
        .merge(overview::router())
        .merge(sites::router())
        .merge(runtimes::router())
        .merge(containers::router())
        .merge(resources::router())
        .merge(compose::router())
        .merge(tasks::router())
        .merge(jobs::router())
        .merge(audit::router())
        .merge(plugins::router())
        .merge(store::router())
        .merge(settings::router())
        .merge(web::router())
        .merge(files::router(state))
}

#[cfg(test)]
mod tests {
    use super::plugin_status_label;

    #[test]
    fn plugin_status_label_maps_installed_states_without_abnormal() {
        // `installed` 是常态，不是异常；按启用 + 运行两维给出四态中的三态。
        assert_eq!(
            plugin_status_label("installed", true, true),
            "已启用 · 运行中"
        );
        assert_eq!(
            plugin_status_label("installed", true, false),
            "已启用 · 未运行"
        );
        assert_eq!(
            plugin_status_label("installed", false, false),
            "已安装 · 未启用"
        );
        assert_eq!(
            plugin_status_label("disabled", false, false),
            "已安装 · 未启用"
        );
        assert_eq!(
            plugin_status_label("enabled", true, false),
            "已启用 · 未运行"
        );
        // supervisor 正常拉起进程后库内写的是 `running`，必须落正常分支。
        assert_eq!(
            plugin_status_label("running", true, true),
            "已启用 · 运行中"
        );
    }

    #[test]
    fn plugin_status_label_keeps_unknown_status_abnormal() {
        assert_eq!(plugin_status_label("revoked", true, true), "异常");
        assert_eq!(plugin_status_label("", false, false), "异常");
    }
}
