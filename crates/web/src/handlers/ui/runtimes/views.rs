use super::*;

pub async fn runtimes(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageListQuery>,
) -> Result<Response, ApiError> {
    crate::authz::authorize_for(&user, skiff_model::Permission::Admin).map_err(ApiError)?;
    let views = skiff_app::views::runtimes::list(&state).await;
    let needle = q.q.as_deref().unwrap_or("").trim().to_lowercase();
    let rows: Vec<(String, RuntimeItem)> = views
        .iter()
        .filter(|v| v.is_listed())
        .filter(|v| {
            needle.is_empty()
                || v.runtime.id.to_lowercase().contains(&needle)
                || v.runtime.name.to_lowercase().contains(&needle)
                || skiff_app::sites::runtime_catalog::kind_label(&v.runtime.kind)
                    .to_lowercase()
                    .contains(&needle)
        })
        .map(|v| {
            let row = skiff_app::views::runtimes::row(v);
            let job = v.job.as_ref().map(|j| RuntimeJobItem {
                state: j.state.as_str().to_string(),
                label: crate::labels::runtime_job_state(j.state).to_string(),
                step: j.step.clone(),
                progress: j.progress,
                error: j.error.clone(),
                active: j.active(),
                failed: j.state == skiff_app::sites::RuntimeJobState::Failed,
                started_at: rfc3339(j.started_at),
                updated_at: rfc3339(j.updated_at),
            });
            (
                v.runtime.id.clone(),
                RuntimeItem {
                    id: row.id,
                    kind: StatusDto {
                        code: row.kind,
                        label: row.kind_label,
                    },
                    name: row.name,
                    container_name: row.container_name,
                    version: row.version,
                    version_display: row.version_display,
                    version_note: row.version_note,
                    image: row.image,
                    state: StatusDto {
                        code: v.effective_state.clone(),
                        label: handlers::sites::runtime_state_text(v),
                    },
                    state_class: handlers::sites::runtime_state_class(v),
                    drift: row.drift,
                    site_count: row.site_count,
                    container_state: row.container_state,
                    endpoint_short: row.endpoint_short,
                    endpoint_full: row.endpoint_full,
                    implemented: row.implemented,
                    is_default: row.is_default,
                    created_at: rfc3339(v.runtime.created_at),
                    updated_at: rfc3339(v.runtime.updated_at),
                    job,
                },
            )
        })
        .collect();
    let (items, next_cursor, total) = paginate(rows, clamp_limit(q.limit), q.cursor.as_deref());
    // 不在这里预热版本清单：列表页每打开一次就按类型 fan-out 拉一遍，会随类型数线性
    // 增长（且镜像不可达时每次都撞 6 秒超时并留下失败记录）。清单统一按需获取——
    // 用户点页头「刷新版本清单」时 `GET /runtimes/versions?refresh=true` 同步拉一次，
    // 其余情况用 10 分钟缓存或内置副本 / 目录大版本。
    let schema = q
        .with_schema
        .then(|| super::runtimes_page::runtimes_schema(&catalog_json(&state), total as i64));
    let mut body = json!({
        "data": { "items": items, "total": total, "next_cursor": next_cursor }
    });
    if let Some(schema) = schema {
        body["schema"] = schema;
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `GET /ui/v1/runtimes/{id}/logs?tail=`：运行环境日志尾部快照（Admin）。
///
/// 复用 `AppState::runtime_logs`（与旧详情抽屉同一读取路径），页面按需刷新。
pub async fn runtime_logs(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    Query(q): Query<std::collections::HashMap<String, String>>,
) -> Result<Json<serde_json::Value>, ApiError> {
    guard::permission(&user, skiff_model::Permission::Admin)?;
    let tail = q
        .get("tail")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(300)
        .clamp(1, 2000);
    let text = state
        .runtime_logs(&id, tail)
        .await
        .map_err(|e| ApiError(e.into()))?;
    let with_schema = q.get("schema").map(String::as_str) == Some("true");
    let data = json!({
        "runtime_id": id,
        "tail": tail,
        "text": text,
    });
    let mut body = json!({ "data": data });
    if with_schema {
        body["schema"] =
            super::runtimes_page::runtime_logs_schema(&id, &json!({ "text": text, "tail": tail }));
    }
    Ok(Json(body))
}

/// `GET /ui/v1/runtimes/{id}[?file=key]`：运行环境详情聚合查询（Admin）。
///
/// 与旧详情页同一数据源：`runtime_view`、`php_config_files`、`read_php_config_file`、
/// `extension_options` 与 `list_sites`；不新增 SQL，也不在浏览器重复拼装。
pub async fn runtime_detail(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    Query(q): Query<RuntimeFileQuery>,
) -> Result<Response, ApiError> {
    crate::authz::authorize_for(&user, skiff_model::Permission::Admin).map_err(ApiError)?;
    let read = skiff_app::views::runtimes::detail(&state, &id)
        .await
        .map_err(AppError::from)
        .map_err(ApiError)?;
    let view = read.view;
    let row = handlers::sites::runtime_row(&state, &view);
    let is_php = view.runtime.kind == skiff_store::KIND_PHP;
    let is_node = view.runtime.kind == skiff_store::KIND_NODE;
    let php = skiff_app::sites::PhpRuntimeConfig::from_json(&view.runtime.config_json);
    let node = skiff_app::sites::NodeRuntimeConfig::from_json(&view.runtime.config_json);
    let sites: Vec<serde_json::Value> = read
        .bound_sites
        .iter()
        .map(|s| {
            json!({
                "domain": s.domain,
                "site_type": s.site_type,
                "status": s.status,
            })
        })
        .collect();
    let extensions: Vec<serde_json::Value> = if is_php {
        handlers::sites::extension_options(
            &view.extensions,
            &view.runtime.version,
            &view.runtime.image,
        )
        .into_iter()
        .map(|e| {
            json!({
                "key": e.key,
                "label": e.label,
                "description": e.description,
                "enabled": e.enabled,
                "default_on": e.default_on,
                "builtin": e.builtin,
                "category": e.category,
                "source": e.source,
                "hot": e.hot,
                "heavy": e.heavy,
                "estimated_time": e.estimated_time,
                "support_note": e.support_note,
            })
        })
        .collect()
    } else {
        Vec::new()
    };
    let files: Vec<serde_json::Value> = read
        .php_files
        .iter()
        .map(|f| {
            json!({
                "key": f.key,
                "label": f.label,
                "container_path": f.container_path,
                "exists": f.exists,
            })
        })
        .collect();
    let editor = if is_php && !q.file.is_empty() {
        match state.read_php_config_file(&id, &q.file, &user.user.username) {
            Ok(v) => json!({
                "key": v.file.key,
                "label": v.file.label,
                "content": v.content,
                "container_path": v.file.container_path,
                "note": v.file.note,
            }),
            Err(e) => return Err(ApiError(e.into())),
        }
    } else {
        serde_json::Value::Null
    };
    let port_editable = read.port_editable;
    let port_range = read.port_range;
    let config_mounts_stale = read.config_mounts_stale;
    // 站点网络的实际选择：网段/池划分与首选被占用的原因（页面同源，只读）。
    let net = state.site_network_info();
    let mut body = json!({
        "data": {
        "runtime": {
            "id": row.id,
            "kind": { "code": row.kind_key, "label": row.kind_label },
            "name": row.name,
            "version": row.version,
            "version_display": row.version_display,
            "state": { "code": view.effective_state, "label": row.state_label },
            "image": row.image,
            "endpoint_short": row.endpoint_short,
            "endpoint_full": row.endpoint_full,
            "container_state": row.container_state,
            "site_count": row.site_count,
        },
        "is_php": is_php,
        "is_node": is_node,
        "config": {
            "memory_limit": php.memory_limit,
            "upload_max_filesize": php.upload_max_filesize,
            "post_max_size": php.post_max_size,
            "max_execution_time": php.max_execution_time,
            "pm": php.pm,
            "max_children": php.max_children,
            "start_servers": php.start_servers,
            "min_spare_servers": php.min_spare_servers,
            "max_spare_servers": php.max_spare_servers,
            "max_requests": php.max_requests,
        },
        "node": {
            "command": node.command,
            "health_path": node.health_path,
            "node_env": node.node_env,
            "env": node.env_text(),
        },
        "port": {
            "value": view.runtime.port,
            "editable": port_editable,
            "range": port_range,
        },
        "publish": {
            "port": view.runtime.publish_port,
            "container_ip": view.runtime.container_ip,
            "container_address": row.container_address,
            "editable": port_editable,
        },
        "network": {
            "cidr": net.cidr,
            "preferred": net.preferred,
            "fallback_reason": net.fallback_reason,
            "dynamic_pool": net.dynamic_pool,
            "static_pool_start": net.static_pool_start,
            "static_pool_end": net.static_pool_end,
        },
        "extensions": extensions,
        "categories": [
            skiff_app::sites::runtime_catalog::CATEGORY_DB,
            skiff_app::sites::runtime_catalog::CATEGORY_IMAGE,
            skiff_app::sites::runtime_catalog::CATEGORY_CRYPTO,
            skiff_app::sites::runtime_catalog::CATEGORY_CACHE,
            skiff_app::sites::runtime_catalog::CATEGORY_OTHER,
        ],
        "files": files,
        "editor": editor,
        "sites": sites,
        "config_mounts_stale": config_mounts_stale,
        "can_admin": user.can(skiff_model::Permission::Admin),
        }
    });
    if q.with_schema {
        body["schema"] = super::runtimes_page::runtime_detail_schema(&body["data"], &id, &q.tab);
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}
