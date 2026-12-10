use std::collections::HashMap;
use std::sync::Arc;

use axum::routing::{get, post};
use axum::Router;

#[allow(unused_imports)]
use super::*;

/// `GET /ui/v1/settings/security`：账户安全与面板安全设置快照。
///
/// 写操作按钮显隐只看 `can_admin`；口令与 TOTP 仍走旧版设置页，不在本接口返回秘密材料。
pub async fn settings(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageFlagQuery>,
) -> Result<Response, ApiError> {
    let can_admin = user.can(skiff_model::Permission::Admin);
    let must_change = user.must_change_password();
    let security = skiff_app::views::settings::account_security(&state, user.user.id)
        .map_err(|e| ApiError(AppError::from(e)))?
        .ok_or_else(|| ApiError(AppError::NotFound("用户不存在".into())))?;
    let keys = if can_admin && !must_change {
        state
            .db()
            .list_trusted_keys()
            .map_err(|e| ApiError(AppError::from(e)))?
            .into_iter()
            .map(|(key_id, _pk, label)| SettingsKeyItem {
                fingerprint_short: key_id.chars().take(16).collect(),
                key_id,
                label,
            })
            .collect()
    } else {
        Vec::new()
    };
    let tls_mode = if state.cfg.tls_enabled {
        "on"
    } else if !state.cfg.dev_http {
        "auto"
    } else if !state.cfg.listen.ip().is_loopback() {
        "off"
    } else {
        "auto"
    };
    let (notice, error) = match state.take_flash(&user.session_id) {
        Some(msg) => match msg.kind {
            skiff_app::FlashKind::Notice => (msg.text, String::new()),
            skiff_app::FlashKind::Error => (String::new(), msg.text),
        },
        None => (String::new(), String::new()),
    };
    let (pending_secret, pending_uri) = if must_change {
        (String::new(), String::new())
    } else {
        (security.pending_secret, security.pending_uri)
    };
    let data = SettingsData {
        panel: SettingsPanelItem {
            listen_addr: if must_change {
                String::new()
            } else {
                state.cfg.listen.ip().to_string()
            },
            listen_port: if must_change {
                0
            } else {
                state.cfg.listen.port()
            },
            entry_prefix: if must_change {
                String::new()
            } else {
                state.cfg.entry_prefix.clone()
            },
            tls_mode: if must_change {
                "auto".into()
            } else {
                tls_mode.into()
            },
            tls_cert: if must_change {
                String::new()
            } else {
                state
                    .cfg
                    .tls_cert
                    .as_ref()
                    .map(|p| p.display().to_string())
                    .unwrap_or_default()
            },
            tls_key: if must_change {
                String::new()
            } else {
                state
                    .cfg
                    .tls_key
                    .as_ref()
                    .map(|p| p.display().to_string())
                    .unwrap_or_default()
            },
            config_path: if must_change {
                String::new()
            } else {
                state.cfg.config_path.display().to_string()
            },
            plaintext_behind_proxy: !must_change
                && !state.cfg.dev_http
                && !state.cfg.tls_enabled
                && !state.cfg.trusted_proxies.is_empty(),
            initial_admin_pending: !must_change
                && state.cfg.data_dir.join("initial-admin.txt").exists(),
        },
        account: SettingsAccountItem {
            totp_enabled: security.totp_enabled,
            must_change_password: must_change,
            totp_pending_secret: pending_secret.clone(),
            totp_pending_uri: pending_uri,
        },
        // 商店源：配置快照（改完要重启才生效，页面负责提示）。
        catalog: SettingsCatalogItem {
            enabled: state.cfg.catalog.enabled,
            channel: state.cfg.catalog.channel.clone(),
            mirrors: state.cfg.catalog.mirrors.clone(),
            mirrors_text: state.cfg.catalog.mirrors.join("\n"),
            public_key: state
                .cfg
                .catalog
                .public_key_hex()
                .unwrap_or_default()
                .to_string(),
            public_key_is_builtin: state.cfg.catalog.public_key_is_builtin(),
            config_path: if must_change {
                String::new()
            } else {
                state.cfg.config_path.display().to_string()
            },
        },
        keys,
        can_admin: can_admin && !must_change,
        flash: SettingsFlashItem { notice, error },
    };
    let schema = q.with_schema.then(|| {
        super::settings_page::security_schema(
            &serde_json::to_value(&data).unwrap_or_default(),
            &user.user.username,
            &user.user.role.to_string(),
        )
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

/// `POST /ui/v1/settings/panel`：保存监听地址 / 入口前缀 / TLS。
///
/// 复用 `apply_panel_update`（同一校验、同一落盘、同一审计），只把传输层
/// 换成 JSON；CSRF 用 `/ui/v1` 统一的 `x-csrf-token` 头。
pub async fn settings_panel_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<SettingsPanelBody>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::Admin)?;
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    let mut form: std::collections::HashMap<String, Vec<String>> = std::collections::HashMap::new();
    for (key, value) in [
        ("listen_addr", body.listen_addr),
        ("listen_port", body.listen_port),
        ("entry_prefix", body.entry_prefix),
        ("tls_mode", body.tls_mode),
        ("tls_cert", body.tls_cert),
        ("tls_key", body.tls_key),
    ] {
        form.insert(key.to_string(), vec![value]);
    }
    let message = handlers::settings::apply_panel_update(&state, &user, &ip, &form)
        .await
        .map_err(|m| ApiError(AppError::BadRequest(m)))?;
    let mut resp = Json(json!({ "data": { "message": message } })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/settings/catalog`：保存插件商店源（启用开关 / 渠道 / 镜像 / 公钥）。
///
/// 只改写 `[catalog]` 段，不碰其它字段；写盘仍走 `write_config_updates_via`
/// （语法 + `FileConfig` 语义双重复验，失败不落盘）。**生效需要重启**：镜像列表
/// 与公钥在进程启动时装配进 `CatalogService`，运行期改配置不会热切换。
pub async fn settings_catalog_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<SettingsCatalogBody>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::Admin)?;
    guard::csrf(&state, &user, &parts)?;
    let bad = |m: String| ApiError(AppError::BadRequest(m));

    let channel = body.channel.trim().to_string();
    let channel = if channel.is_empty() {
        "stable".to_string()
    } else {
        channel
    };
    if channel != "stable" && channel != "night" {
        return Err(bad(format!("渠道只支持 stable 或 night：{channel}")));
    }
    let mirrors = skiff_app::panel_settings::parse_mirrors(&body.mirrors).map_err(bad)?;
    if body.enabled && mirrors.is_empty() {
        return Err(bad(
            "启用商店时必须至少填一个镜像地址（不需要官方源可以关掉开关）".into(),
        ));
    }
    let key_raw = body.public_key.trim().to_string();
    let public_key = if key_raw.is_empty() {
        None
    } else {
        skiff_app::catalog::verify::parse_public_key(&key_raw)
            .map_err(|e| bad(format!("公钥非法（应为 64 位十六进制）：{e}")))?;
        Some(key_raw)
    };

    use skiff_app::panel_settings::{toml_string, toml_string_array, write_config_updates_via};
    let updates: Vec<(&str, Option<String>)> = vec![
        (
            "catalog.enabled",
            Some(if body.enabled { "true" } else { "false" }.into()),
        ),
        ("catalog.channel", Some(toml_string(&channel))),
        ("catalog.mirrors", Some(toml_string_array(&mirrors))),
        ("catalog.public_key", public_key.as_deref().map(toml_string)),
    ];
    write_config_updates_via(&state.cfg.config_path, &updates, |p, b| {
        state.admin_fs().write_kernel(p, b)
    })
    .map_err(bad)?;

    let ip = handlers::client_ip(&state, &parts);
    state.audit_or_log(
        &user.user.username,
        &ip,
        "settings.catalog.update",
        "catalog",
        "ok",
        &format!(
            "enabled={} channel={channel} mirrors={} key={}",
            body.enabled,
            mirrors.len(),
            match public_key.as_deref() {
                Some(_) => "custom",
                None => "builtin",
            }
        ),
    );

    let message = format!(
        "已写入 {}：商店{}，渠道 {channel}，镜像 {} 个，公钥{}。\
         重启 skiff 服务后生效；重启前仍按旧配置拉取。",
        state.cfg.config_path.display(),
        if body.enabled { "启用" } else { "关闭" },
        mirrors.len(),
        if public_key.is_some() {
            "使用自定义值"
        } else {
            "回到内置官方公钥"
        }
    );
    let mut resp = Json(json!({ "data": { "message": message } })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `GET /ui/v1/settings/menu`：菜单设置页的只读快照（当前账号偏好）。
pub async fn settings_menu(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageFlagQuery>,
) -> Result<Response, ApiError> {
    let groups = skiff_app::menu::settings_view(&state, &user)
        .into_iter()
        .map(|g| MenuSettingsGroup {
            key: g.key,
            label: g.label,
            items: g
                .items
                .into_iter()
                .map(|i| MenuSettingsItem {
                    key: i.key,
                    label: i.label,
                    href: i.href,
                    hidden: i.hidden,
                    pinned: i.pinned,
                    pinnable: i.pinnable,
                    plugin: i.plugin,
                    icon: i.icon,
                })
                .collect(),
        })
        .collect();
    let data = MenuSettingsData { groups };
    let schema = q.with_schema.then(|| {
        super::settings_page::menu_schema(&serde_json::to_value(&data).unwrap_or_default())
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

/// `POST /ui/v1/settings/menu`：复用 `settings::apply_menu_update`（同一校验与审计）。
pub async fn settings_menu_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<MenuUpdateBody>,
) -> Result<Response, ApiError> {
    guard::csrf(&state, &user, &parts)?;
    let ip = handlers::client_ip(&state, &parts);
    handlers::settings::apply_menu_update(&state, &user, &ip, &body.action, &body.key)
        .map_err(ApiError)?;
    let mut resp = Json(json!({ "data": { "message": "已保存菜单偏好" } })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `GET /ui/v1/settings/ui`：壳主题快照（全局生效，读对登录用户开放）。
pub async fn settings_ui(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageFlagQuery>,
) -> Result<Response, ApiError> {
    let theme = skiff_app::theme::current(&state);
    let data = UiThemeData {
        primary: theme.primary,
        menu: theme.menu,
        page: theme.page,
        menu_custom: theme.menu_custom,
        menu_text: theme.menu_text,
        page_text: theme.page_text,
        on_primary: theme.on_primary,
        adjusted: theme.adjusted,
        can_admin: user.can(skiff_model::Permission::Admin),
    };
    let schema = q
        .with_schema
        .then(|| super::settings_page::ui_schema(&serde_json::to_value(&data).unwrap_or_default()));
    let mut body = json!({ "data": data });
    if let Some(schema) = schema {
        body["schema"] = schema;
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/settings/ui`：保存壳主题配色。
///
/// 主题按全站生效，写操作仅管理员；CSRF 头与其它设置写入口同源。
/// 三个颜色字段都要求 `#rrggbb`，任一非法即 400 且不落库。
pub async fn settings_ui_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<UiThemeUpdateBody>,
) -> Result<Response, ApiError> {
    // 主题保存没有独立动作 id，走按权限判定的入口（不绕过 `authz`）。
    crate::authz::authorize_for(&user, skiff_model::Permission::Admin).map_err(ApiError)?;
    guard::csrf(&state, &user, &parts)?;
    let saved = skiff_app::theme::save(
        &state,
        &skiff_app::theme::ThemeInput {
            primary: body.primary,
            menu: body.menu,
            page: body.page,
            menu_custom: body.menu_custom,
        },
    )
    .map_err(|m| ApiError(AppError::BadRequest(m)))?;
    let detail = format!(
        "primary={}, menu={}, page={}, menu_custom={}",
        saved.primary, saved.menu, saved.page, saved.menu_custom
    );
    let ip = handlers::client_ip(&state, &parts);
    state.audit_or_log(
        &user.user.username,
        &ip,
        "settings.ui.update",
        &detail,
        "ok",
        &detail,
    );
    let mut resp = Json(json!({
        "data": {
            "message": if saved.adjusted {
                format!("已保存配色；主色与菜单底色的对比度不足，已校正为 {}", saved.primary)
            } else {
                format!("已保存配色：主色 {} · 菜单 {} · 页面 {}", saved.primary, saved.menu, saved.page)
            },
            "primary": saved.primary,
            "menu": saved.menu,
            "page": saved.page,
            "menu_custom": saved.menu_custom,
            "menu_text": saved.menu_text,
            "page_text": saved.page_text,
            "on_primary": saved.on_primary,
            "adjusted": saved.adjusted
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `GET /ui/v1/settings/docker`：镜像加速源与镜像前缀快照。
///
/// 读取对已登录用户开放（与旧页一致，表单只对管理员可编辑）；写操作仍要求 Admin。
pub async fn settings_docker(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageFlagQuery>,
) -> Result<Response, ApiError> {
    let data = DockerSettingsData {
        registry_mirror: state
            .db()
            .get_setting("sites.registry_mirror")
            .map_err(|e| ApiError(AppError::from(e)))?
            .unwrap_or_default(),
        image_prefix: state
            .db()
            .get_setting("sites.image_prefix")
            .map_err(|e| ApiError(AppError::from(e)))?
            .unwrap_or_default(),
        // 只读：路径固定为「镜像基址 + 渠道目录 + 类型文件名」，由 catalog 配置推导，
        // 不在本页配置。这里给 PHP 那份（同一目录下还有 node.json / rust.json）。
        runtime_index_url: skiff_app::runtime_index::index_url(&state, skiff_store::KIND_PHP)
            .unwrap_or_default(),
        can_admin: user.can(skiff_model::Permission::Admin),
    };
    let schema = if q.with_schema {
        let env = state.site_env_status().await;
        let images = json!({ "nginx_image": env.nginx_image, "php_image": env.php_image });
        Some(super::settings_page::docker_schema(
            &serde_json::to_value(&data).unwrap_or_default(),
            &images,
        ))
    } else {
        None
    };
    let mut body = json!({ "data": data });
    if let Some(schema) = schema {
        body["schema"] = schema;
    }
    let mut resp = Json(body).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/settings/docker`：复用 `docker_settings::apply_settings`（同一落盘与审计）。
pub async fn settings_docker_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<DockerSettingsBody>,
) -> Result<Response, ApiError> {
    guard::permission(&user, skiff_model::Permission::Admin)?;
    guard::csrf(&state, &user, &parts)?;
    let mut form: HashMap<String, Vec<String>> = HashMap::new();
    form.insert("registry_mirror".into(), vec![body.registry_mirror]);
    form.insert("image_prefix".into(), vec![body.image_prefix]);
    let ip = handlers::client_ip(&state, &parts);
    let notice = handlers::docker_settings::apply_settings(&state, &user, &ip, &form)
        .await
        .map_err(ApiError)?;
    let mut resp = Json(json!({ "data": { "message": notice } })).into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/account/password`：改密，复用与会话轮换同一套实现。
///
/// 口令比较/hash 是 CPU 密集的同步计算，走 `blocking_fs` 线程池；成功后轮换会话
/// 并回写 Cookie，响应里带回新 CSRF，前端不必重新登录。
pub async fn settings_password_update(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<PasswordBody>,
) -> Result<Response, ApiError> {
    guard::csrf(&state, &user, &parts)?;
    if body.new_password != body.confirm_password {
        return Err(ApiError(AppError::BadRequest(
            "两次输入的新口令不一致".into(),
        )));
    }
    let verified = handlers::blocking_fs({
        let old = body.old_password.clone();
        let stored = user.user.password_hash.clone();
        move || skiff_identity::verify_password(&old, &stored)
    })
    .await?;
    if !verified {
        return Err(ApiError(AppError::BadRequest("当前口令不正确".into())));
    }
    let hash = handlers::blocking_fs({
        let new = body.new_password.clone();
        move || skiff_identity::hash_password(&new).map_err(AppError::BadRequest)
    })
    .await??;
    let ip = handlers::client_ip(&state, &parts);
    let tokens = state
        .rotate_password_session(
            user.user.id,
            &user.user.username,
            &hash,
            &ip,
            &handlers::host_header(&parts),
        )
        .map_err(AppError::Internal)?;
    // 首启文件改密成功后删除（与 SSR 改密一致）。
    // 内核文件写只走 `AdminFs`（`remove_kernel`），不直连 `std::fs`——否则绕开
    // `skiff-fs` 的审计与路径代数，事后查不到这次删除。
    let initial = state.cfg.data_dir.join("initial-admin.txt");
    if initial.exists() {
        if let Err(e) = state.admin_fs().remove_kernel(&initial) {
            tracing::debug!(path = %initial.display(), error = %e, "删除首启口令文件失败");
        }
    }
    let mut resp = Json(json!({
        "data": {
            "message": "口令已修改",
            "csrf_token": state.csrf_token(&tokens.session_token),
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    resp.headers_mut().append(
        SET_COOKIE,
        skiff_identity::session_cookie(
            state.cookie_name(),
            &tokens.session_token,
            state.cfg.session.abs_secs,
            handlers::is_secure_request(&state, &parts),
        )
        .parse()
        .unwrap(),
    );
    Ok(resp)
}

/// `POST /ui/v1/account/totp/setup`：生成并暂存 TOTP 密钥（未启用）。
///
/// 返回密钥与 otpauth URI 供前端原生展示；密钥在启用前可通过 `GET /settings` 的
/// `account.totp_pending_*` 再次取回，刷新不丢。
pub async fn settings_totp_setup(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
) -> Result<Response, ApiError> {
    guard::csrf(&state, &user, &parts)?;
    let secret = skiff_identity::generate_totp_secret();
    state
        .save_totp_secret(user.user.id, &secret, false)
        .map_err(|e| ApiError(AppError::Internal(e)))?;
    let uri = skiff_identity::otpauth_uri("Skiff", &user.user.username, &secret);
    let mut resp = Json(json!({
        "data": { "secret": secret, "otpauth_uri": uri, "message": "已生成密钥，请输入动态码完成启用" }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/account/totp/enable`：校验动态码并启用，返回一次性备份码。
pub async fn settings_totp_enable(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<TotpEnableBody>,
) -> Result<Response, ApiError> {
    guard::csrf(&state, &user, &parts)?;
    let secret = user.user.totp_secret.clone().unwrap_or_default();
    let now = chrono::Utc::now().timestamp().try_into().unwrap_or(0);
    if !skiff_identity::verify_totp(&secret, body.code.trim(), now, 1) {
        return Err(ApiError(AppError::BadRequest(
            "动态码不正确，请确认设备时间后重试".into(),
        )));
    }
    let (plain, hashes) = skiff_identity::generate_backup_codes(10);
    state
        .enable_totp(user.user.id, &user.user.username, &secret, &hashes)
        .map_err(|e| ApiError(AppError::Internal(e)))?;
    state.audit_or_log(
        &user.user.username,
        &handlers::client_ip(&state, &parts),
        "auth.totp.enable",
        &user.user.username,
        "ok",
        "启用两步验证",
    );
    let mut resp = Json(json!({
        "data": {
            "backup_codes": plain,
            "message": "两步验证已启用，请保存备份码（只显示一次）"
        }
    }))
    .into_response();
    resp.headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    Ok(resp)
}

/// `POST /ui/v1/settings/keys`：导入信任公钥（管理员）。
pub async fn settings_key_import(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<KeyImportBody>,
) -> Result<Response, ApiError> {
    crate::authz::authorize(&user, act::SETTINGS_KEY_IMPORT).map_err(ApiError)?;
    guard::csrf(&state, &user, &parts)?;
    let public_hex = body.public_key.trim().to_lowercase();
    let label = body.label.trim().to_string();
    let vk = skiff_pkgfmt::decode_public_key(&public_hex)
        .map_err(|e| ApiError(AppError::BadRequest(format!("公钥非法: {e}"))))?;
    let key_id = skiff_pkgfmt::key_id_of(&vk.to_bytes());
    state
        .db()
        .trust_key(&key_id, &public_hex, &label)
        .map_err(|e| ApiError(AppError::from(e)))?;
    state.audit_or_log(
        &user.user.username,
        &handlers::client_ip(&state, &parts),
        "settings.key.import",
        &key_id,
        "ok",
        &label,
    );
    Ok(Json(json!({
        "data": { "key_id": key_id, "message": "已导入公钥（请与发布者公布值逐位核对）" }
    }))
    .into_response())
}

/// `POST /ui/v1/settings/keys/{id}/delete`：撤销信任公钥（管理员）。
pub async fn settings_key_remove(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Path(key_id): Path<String>,
) -> Result<Response, ApiError> {
    crate::authz::authorize(&user, act::SETTINGS_KEY_REMOVE).map_err(ApiError)?;
    guard::csrf(&state, &user, &parts)?;
    state
        .db()
        .remove_trusted_key(&key_id)
        .map_err(|e| ApiError(AppError::from(e)))?;
    state.audit_or_log(
        &user.user.username,
        &handlers::client_ip(&state, &parts),
        "settings.key.remove",
        &key_id,
        "ok",
        "撤销后该公钥签名的包将无法安装/升级",
    );
    Ok(Json(json!({ "data": { "message": "已撤销该公钥" } })).into_response())
}

// ---- 文件管理（第十一批：平铺 + 面包屑） --------------------------------

pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/settings/security", get(settings))
        .route("/ui/v1/settings/panel", post(settings_panel_update))
        .route("/ui/v1/settings/catalog", post(settings_catalog_update))
        .route(
            "/ui/v1/settings/menu",
            get(settings_menu).post(settings_menu_update),
        )
        .route(
            "/ui/v1/settings/docker",
            get(settings_docker).post(settings_docker_update),
        )
        .route(
            "/ui/v1/settings/ui",
            get(settings_ui).post(settings_ui_update),
        )
        .route("/ui/v1/account/password", post(settings_password_update))
        .route("/ui/v1/account/totp/setup", post(settings_totp_setup))
        .route("/ui/v1/account/totp/enable", post(settings_totp_enable))
        .route("/ui/v1/settings/keys", post(settings_key_import))
        .route(
            "/ui/v1/settings/keys/{id}/delete",
            post(settings_key_remove),
        )
}
