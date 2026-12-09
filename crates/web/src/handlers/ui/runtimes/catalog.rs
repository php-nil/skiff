use super::*;

/// `GET /ui/v1/runtimes/catalog`：可安装类型与版本（与旧新建弹窗同一目录来源）。
///
/// 同时返回 apk 软件源候选与**当前生效值**：新建弹窗把「当前源」预选上，避免
/// 用户只是新建环境却无意把已固定的源改回自动（空值在命令层等于恢复自动）。
pub async fn runtime_catalog(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
) -> Result<Response, ApiError> {
    crate::authz::authorize_for(&user, skiff_model::Permission::Admin).map_err(ApiError)?;
    write_done(catalog_json(&state))
}

/// 运行环境目录的 JSON 形状：列表页的新建弹窗与 `/runtimes/catalog` 共用一份。
pub(super) fn catalog_json(state: &AppState) -> serde_json::Value {
    let kinds: Vec<serde_json::Value> = skiff_app::sites::runtime_catalog::RUNTIME_KINDS
        .iter()
        .map(|k| {
            json!({
                "key": k.kind,
                "label": k.label,
                "versions": k.versions,
                "implemented": skiff_app::sites::runtime_catalog::is_implemented(k.kind),
            })
        })
        .collect();
    let mirrors: Vec<serde_json::Value> = skiff_app::sites::runtime_catalog::APK_MIRRORS
        .iter()
        .filter(|m| !m.base.is_empty())
        .map(|m| {
            json!({
                "key": m.key,
                "label": m.label,
                "base": m.base,
                "note": m.note,
            })
        })
        .collect();
    let (fixed, base) = state.apk_mirror_current();
    // 版本清单：按类型各一份（`runtime-index/<kind>.json`），只读缓存（不触网），
    // 页面据此内联下拉选项；缓存缺失由列表页后台预热，用户也可点「刷新版本清单」
    // 同步拉一次（见 `runtime_versions`）。
    let remote_index = skiff_app::runtime_index::remote_enabled(state);
    let mut indexes = serde_json::Map::new();
    for kind in skiff_app::runtime_index::KINDS {
        let cached = skiff_app::runtime_index::cached(state, kind);
        let index = cached
            .clone()
            .unwrap_or_else(|| skiff_app::runtime_index::default_index(kind));
        // 有镜像服务时「还没拿到 / 已过期」= 等待刷新；没有镜像服务时内置副本/目录就是终态。
        let pending = remote_index && (cached.is_none() || !index.fresh());
        let value = json!({
            "kind": index.kind,
            "source": index.source,
            "fetched_at": index.fetched_at,
            "generated_at": index.generated_at,
            "versions": index.versions,
            "eol": index.eol,
            "default": index.default,
            "error": index.error,
            "failed": index.failed,
            "pending": pending,
            "remote": remote_index,
            "url": skiff_app::runtime_index::index_url(state, kind).unwrap_or_default(),
        });
        indexes.insert((*kind).to_string(), value);
    }
    json!({
        "kinds": kinds,
        "default_php_version": skiff_app::sites::DEFAULT_PHP_VERSION,
        "version_indexes": indexes,
        "apk_mirrors": mirrors,
        "apk_mirror_current": {
            "fixed": fixed,
            "base": base,
            "label": skiff_app::sites::runtime_catalog::apk_mirror_label(&base),
        },
    })
}

/// `GET /ui/v1/runtimes/versions?kind=php|node|rust[&refresh=true]`：镜像服务提供的版本清单。
///
/// `refresh=true` 绕过缓存（页面「刷新版本清单」用它）；否则命中 10 分钟缓存，
/// 失败结果按 60 秒负缓存压住重试。
pub async fn runtime_versions(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<VersionIndexQuery>,
) -> Result<Response, ApiError> {
    crate::authz::authorize_for(&user, skiff_model::Permission::Admin).map_err(ApiError)?;
    let kind = q
        .kind
        .as_deref()
        .map(str::trim)
        .filter(|k| !k.is_empty())
        .unwrap_or(skiff_store::KIND_PHP);
    // 只有已实现的类型才有清单文件；未知类型直接拒，避免拼出不存在的地址。
    if skiff_app::runtime_index::index_file(kind).is_none() {
        return Err(ApiError(AppError::BadRequest(format!(
            "未知运行环境类型：{kind}"
        ))));
    }
    let index = skiff_app::runtime_index::load(&state, kind, q.refresh).await;
    write_done(json!({
        "kind": index.kind,
        "source": index.source,
        "fetched_at": index.fetched_at,
        "generated_at": index.generated_at,
        "versions": index.versions,
        "eol": index.eol,
        "default": index.default,
        "error": index.error,
        "failed": index.failed,
    }))
}

/// `POST /ui/v1/runtimes`：创建/安装运行环境（同 `RUNTIME_CREATE` 与 `runtime_cmd::create`）。
pub async fn runtime_create(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<RuntimeCreateBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_CREATE)?;
    let extensions = body
        .extensions
        .unwrap_or_else(skiff_app::sites::runtime_catalog::default_extensions);
    let created = runtime_cmd::create(
        &state,
        runtime_cmd::CreateRuntime {
            kind: body.kind,
            name: body.name,
            version: body.version,
            extensions,
            apk_mirror: body.apk_mirror,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    let message = if created.started {
        format!(
            "已提交 {} {} 安装任务（实例 {}）",
            skiff_app::sites::runtime_catalog::kind_label(&created.runtime.kind),
            created.runtime.version,
            created.runtime.name
        )
    } else {
        format!(
            "已登记 {} {}（实例 {}）；该类型暂不安装容器",
            skiff_app::sites::runtime_catalog::kind_label(&created.runtime.kind),
            created.runtime.version,
            created.runtime.name
        )
    };
    write_done(json!({
        "id": created.runtime.id,
        "started": created.started,
        "message": message,
    }))
}
