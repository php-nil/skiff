use super::*;

pub async fn runtime_action(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path((id, action)): Path<(String, String)>,
    parts: Parts,
    Json(body): Json<RuntimeActionBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_ACTION)?;
    let op = match action.as_str() {
        "start" => runtime_cmd::RuntimeOp::Start,
        "stop" => runtime_cmd::RuntimeOp::Stop,
        "restart" => runtime_cmd::RuntimeOp::Restart,
        "rebuild" => runtime_cmd::RuntimeOp::Rebuild,
        "sync" => runtime_cmd::RuntimeOp::Sync,
        "delete" => runtime_cmd::RuntimeOp::Delete,
        "install" => runtime_cmd::RuntimeOp::Install,
        _ => {
            return Err(ApiError(AppError::BadRequest(format!(
                "未知运行环境操作：{action}"
            ))))
        }
    };
    let web = id == "web";
    if web && op == runtime_cmd::RuntimeOp::Sync {
        return Err(ApiError(AppError::BadRequest(format!(
            "Web 服务不支持操作：{action}"
        ))));
    }
    let outcome = runtime_cmd::action(
        &state,
        runtime_cmd::RuntimeAction {
            id: id.clone(),
            op,
            confirmed: body.confirm,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    match outcome {
        runtime_cmd::RuntimeActionOutcome::NeedsConfirm { domains } => {
            Err(ApiError(AppError::Conflict(format!(
                "该运行环境已被 {} 个站点使用（{}），{}会影响全部站点；确认后重试",
                domains.len(),
                domains.join("、"),
                action
            ))))
        }
        runtime_cmd::RuntimeActionOutcome::Web => write_done(json!({
            "message": if action == "delete" {
                "Web 服务容器已删除（语言运行环境各自独立，未受影响）".to_string()
            } else {
                "Web 服务操作已完成".to_string()
            }
        })),
        runtime_cmd::RuntimeActionOutcome::Deleted(report) => write_done(json!({
            "deleted": true,
            "skipped": report.skipped,
            "message": "运行环境已删除",
        })),
        runtime_cmd::RuntimeActionOutcome::Done => write_done(json!({
            "message": if matches!(
                op,
                runtime_cmd::RuntimeOp::Install | runtime_cmd::RuntimeOp::Rebuild
            ) {
                "已提交后台任务：状态列实时显示阶段，详情可查看安装日志"
            } else {
                "操作已完成"
            }
        })),
    }
}

/// `POST /ui/v1/runtimes/{id}/config`：PHP 运行参数（同 `RUNTIME_SAVE_CONFIG`）。
pub async fn runtime_config_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<PhpConfigBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_CONFIG)?;
    let default = skiff_app::sites::PhpRuntimeConfig::default();
    let config = skiff_app::sites::PhpRuntimeConfig {
        memory_limit: if body.memory_limit.trim().is_empty() {
            default.memory_limit.clone()
        } else {
            body.memory_limit.trim().to_string()
        },
        upload_max_filesize: if body.upload_max_filesize.trim().is_empty() {
            default.upload_max_filesize.clone()
        } else {
            body.upload_max_filesize.trim().to_string()
        },
        post_max_size: if body.post_max_size.trim().is_empty() {
            default.post_max_size.clone()
        } else {
            body.post_max_size.trim().to_string()
        },
        max_execution_time: body
            .max_execution_time
            .unwrap_or(default.max_execution_time),
        pm: if body.pm.trim().is_empty() {
            default.pm.clone()
        } else {
            body.pm.trim().to_string()
        },
        max_children: body.max_children.unwrap_or(default.max_children),
        start_servers: body.start_servers.unwrap_or(default.start_servers),
        min_spare_servers: body.min_spare_servers.unwrap_or(default.min_spare_servers),
        max_spare_servers: body.max_spare_servers.unwrap_or(default.max_spare_servers),
        max_requests: body.max_requests.unwrap_or(default.max_requests),
    };
    runtime_cmd::save_config(
        &state,
        runtime_cmd::SavePhpConfig {
            id,
            config,
            actor: handlers::sites::actor(&state, &user, &parts),
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    // 落地动作是向 FPM 主进程发 SIGUSR2 热重载，不重启容器、站点无中断；文案说实。
    write_done(json!({ "message": "PHP 配置已保存并热重载生效" }))
}

/// `POST /ui/v1/runtimes/{id}/node-config`：Node.js 启动命令/健康检查/环境变量。
pub async fn runtime_node_config_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<NodeConfigBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_NODE_CONFIG)?;
    let outcome = runtime_cmd::save_node_config(
        &state,
        runtime_cmd::SaveNodeConfig {
            id,
            command: body.command,
            health_path: body.health_path,
            node_env: body.node_env,
            env_text: body.env,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    let message = match outcome {
        runtime_cmd::NodeConfigOutcome::Unchanged => "Node.js 配置未变化，无需重建",
        runtime_cmd::NodeConfigOutcome::RebuildSubmitted => {
            "Node.js 配置已保存，正在重建环境以生效"
        }
        runtime_cmd::NodeConfigOutcome::RebuildFailed(_) => "配置已保存，但重建任务未启动",
    };
    write_done(json!({ "message": message }))
}

/// `POST /ui/v1/runtimes/{id}/port`：改固定端口；有绑定站点时未确认返回 409。
pub async fn runtime_port_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<RuntimePortBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_PORT)?;
    let domains = state
        .db()
        .runtime_site_domains(&id)
        .map_err(|e| ApiError(AppError::from(e)))?;
    if !domains.is_empty() && !body.confirm {
        return Err(ApiError(AppError::Conflict(format!(
            "该运行环境已被 {} 个站点使用（{}），改端口会重写全部站点反代并重建容器；确认后重试",
            domains.len(),
            domains.join("、")
        ))));
    }
    runtime_cmd::save_port(
        &state,
        runtime_cmd::SavePort {
            id,
            port: body.port,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({
        "message": format!("端口已改为 {}，正在重建运行环境", body.port)
    }))
}

/// `POST /ui/v1/runtimes/{id}/publish`：设置/取消对外发布宿主端口（默认不公开）。
pub async fn runtime_publish_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<RuntimePublishBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_PUBLISH)?;
    runtime_cmd::save_publish(
        &state,
        runtime_cmd::SavePublish {
            id,
            port: body.publish_port,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    let message = match body.publish_port {
        Some(p) => format!("已开启对外发布：宿主 {p} → 容器内端口，正在重建运行环境"),
        None => "已取消对外发布，正在重建运行环境".to_string(),
    };
    write_done(json!({ "message": message }))
}

/// `POST /ui/v1/runtimes/{id}/clone`：同配置克隆（端口由内核重新分配）。
pub async fn runtime_clone(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<RuntimeCloneBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_CLONE)?;
    let rt = runtime_cmd::clone(
        &state,
        runtime_cmd::CloneRuntime {
            id,
            name: body.name,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({
        "id": rt.id,
        "name": rt.name,
        "port": rt.port,
        "message": format!("已克隆为 {}，正在后台安装", rt.name),
    }))
}

/// `POST /ui/v1/runtimes/{id}/extensions`：整组扩展集合（同 `RUNTIME_SAVE_EXTENSIONS`）。
pub async fn runtime_extensions_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<RuntimeExtensionsBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_EXTENSIONS)?;
    let changed = runtime_cmd::save_extensions(
        &state,
        runtime_cmd::SaveExtensions {
            id,
            extensions: body.extensions,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({
        "changed": changed,
        "message": if changed { "扩展变更任务已提交：进度与日志会实时刷新" } else { "扩展集合未变化" },
    }))
}

/// `POST /ui/v1/runtimes/{id}/extensions/{key}/install|uninstall`：单项扩展。
pub async fn runtime_extension_change(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path((id, key, op)): Path<(String, String, String)>,
    parts: Parts,
) -> Result<Response, ApiError> {
    let action = match op.as_str() {
        "install" => act::RUNTIME_INSTALL_EXTENSION,
        "uninstall" => act::RUNTIME_UNINSTALL_EXTENSION,
        _ => {
            return Err(ApiError(AppError::BadRequest(format!(
                "未知扩展操作：{op}（应为 install / uninstall）"
            ))))
        }
    };
    guard::write(&state, &user, &parts, action)?;
    let change = runtime_cmd::ExtensionChange {
        id: id.clone(),
        key: key.clone(),
        actor: handlers::sites::actor(&state, &user, &parts),
        role: user.user.role,
    };
    match op.as_str() {
        "install" => {
            runtime_cmd::install_extension(&state, change)
                .await
                .map_err(AppError::from)
                .map_err(ApiError)?;
            write_done(json!({ "message": format!("扩展 {key} 安装任务已提交") }))
        }
        _ => {
            runtime_cmd::uninstall_extension(&state, change)
                .await
                .map_err(AppError::from)
                .map_err(ApiError)?;
            write_done(json!({ "message": format!("扩展 {key} 卸载任务已提交") }))
        }
    }
}

/// `POST /ui/v1/runtimes/{id}/extensions/batch`：批量安装/卸载，单任务串行。
pub async fn runtime_extensions_batch(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<ExtensionBatchBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_BATCH_EXTENSIONS)?;
    let install = match body.op.as_str() {
        "install" => true,
        "uninstall" => false,
        _ => {
            return Err(ApiError(AppError::BadRequest(format!(
                "未知扩展操作：{}（应为 install / uninstall）",
                body.op
            ))))
        }
    };
    if body.keys.is_empty() {
        return Err(ApiError(AppError::BadRequest("未选择任何扩展".into())));
    }
    let changed = runtime_cmd::batch_extensions(
        &state,
        runtime_cmd::BatchExtensions {
            id,
            install,
            keys: body.keys,
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({
        "changed": changed,
        "message": if changed == 0 {
            "所选扩展均已是目标状态，无需变更".to_string()
        } else {
            format!(
                "{changed} 项扩展{}任务已提交（单任务串行执行，日志合流，只重启一次容器）",
                if install { "安装" } else { "卸载" }
            )
        },
    }))
}

/// `POST /ui/v1/runtimes/{id}/pecl`：按名字安装 PECL 扩展。
pub async fn runtime_pecl_install(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<PeclBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_INSTALL_PECL)?;
    let name = body.name.trim().to_string();
    runtime_cmd::install_pecl(
        &state,
        runtime_cmd::InstallPecl {
            id,
            name: name.clone(),
            version: body.version.trim().to_string(),
            actor: handlers::sites::actor(&state, &user, &parts),
            role: user.user.role,
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({ "message": format!("PECL {name} 安装任务已提交") }))
}

/// `POST /ui/v1/runtimes/{id}/config-file`：保存 php.ini / FPM 池等配置文件。
pub async fn runtime_config_file_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
    Json(body): Json<ConfigFileBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_CONFIG_FILE)?;
    let file = runtime_cmd::save_config_file(
        &state,
        runtime_cmd::SaveConfigFile {
            id,
            key: body.key,
            content: body.content,
            actor: handlers::sites::actor(&state, &user, &parts),
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    let effect_word = match file.effect {
        skiff_app::sites::PhpConfigEffect::Reload => "PHP-FPM 已热重载生效",
        skiff_app::sites::PhpConfigEffect::Restart => "PHP-FPM 已重启",
    };
    let mut message = format!("{} 已保存，{}", file.label, effect_word);
    if !file.warnings.is_empty() {
        message.push_str("；校验警告（不影响本次保存）：");
        message.push_str(&file.warnings.join("；"));
    }
    write_done(json!({
        "label": file.label,
        "warnings": file.warnings,
        "message": message,
    }))
}

/// `POST /ui/v1/runtimes/{id}/probe`：实测版本（2 秒超时，唯一主动进容器的写路径）。
pub async fn runtime_probe(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path(id): Path<String>,
    parts: Parts,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_PROBE)?;
    let at = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    match runtime_cmd::probe(
        &state,
        runtime_cmd::ProbeRuntime {
            id,
            actor: handlers::sites::actor(&state, &user, &parts),
        },
    )
    .await
    {
        Ok(version) => write_done(json!({ "ok": true, "version": version, "at": at })),
        Err(e) => write_done(json!({ "ok": false, "error": e.to_string(), "at": at })),
    }
}

/// `POST /ui/v1/runtimes/{id}/sites/{domain}/unbind`：解绑站点并转为静态。
pub async fn runtime_unbind_site(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Path((id, domain)): Path<(String, String)>,
    parts: Parts,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_UNBIND_SITE)?;
    runtime_cmd::unbind_site(
        &state,
        runtime_cmd::UnbindSite {
            id,
            domain: domain.clone(),
            actor: handlers::sites::actor(&state, &user, &parts),
        },
    )
    .await
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({ "message": format!("站点 {domain} 已解绑并停止") }))
}

/// `GET /ui/v1/runtimes/images`：当前 nginx / PHP 基础镜像标签。
pub async fn runtime_images(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
) -> Result<Response, ApiError> {
    guard::action(&user, act::RUNTIME_READ)?;
    // 读取与旧页面同源：`site_env_status` 已包含落库后的镜像标签。
    let env = state.site_env_status().await;
    write_done(json!({
        "nginx_image": env.nginx_image,
        "php_image": env.php_image,
    }))
}

/// `POST /ui/v1/runtimes/images`：保存 nginx / PHP 基础镜像标签。
pub async fn runtime_images_save(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    parts: Parts,
    Json(body): Json<RuntimeImagesBody>,
) -> Result<Response, ApiError> {
    guard::write(&state, &user, &parts, act::RUNTIME_SAVE_IMAGES)?;
    runtime_cmd::save_images(
        &state,
        runtime_cmd::SaveImages {
            nginx_image: body.nginx_image,
            php_image: body.php_image,
            actor: handlers::sites::actor(&state, &user, &parts),
        },
    )
    .map_err(AppError::from)
    .map_err(ApiError)?;
    write_done(json!({ "message": "镜像参数已保存，重建 Web 服务或重装对应实例后生效" }))
}
