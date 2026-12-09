//! 运行环境安装：内置任务装配、PHP/Rust/Node 安装执行体。

use super::*;

impl AppState {
    pub async fn start_runtime_install(
        self: &Arc<Self>,
        id: &str,
        actor: &str,
        role: &str,
    ) -> Result<(), SiteError> {
        let rt = self
            .db()
            .runtime_by_id(id)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("运行环境不存在：{id}")))?;
        if !runtime_catalog::is_implemented(&rt.kind) {
            return Err(SiteError::Unavailable(format!(
                "{} 运行环境尚未接入，不提供安装",
                runtime_catalog::kind_label(&rt.kind)
            )));
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: "runtime.install".into(),
                target_type: app_jobs::TARGET_RUNTIME.into(),
                target_id: id.to_string(),
                title: format!("安装运行环境 {}", rt.name),
                params: serde_json::json!({
                    "runtime_id": id,
                    "kind": rt.kind,
                    "name": rt.name,
                    "version": rt.version,
                }),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: String::new(),
                cancellable: true,
            })
            .map_err(site_error_from_job)?;
        if let Err(e) = self.db().set_runtime_status(id, "running", "installing") {
            tracing::warn!(runtime = id, error = %e, "写入运行环境安装中状态失败");
        }
        let state = self.clone();
        let rid = id.to_string();
        let job_id = job.id;
        tokio::spawn(async move {
            state.run_runtime_install_job(&rid, &job_id).await;
        });
        Ok(())
    }

    pub(super) async fn run_runtime_install_job(&self, runtime_id: &str, job_id: &str) {
        let result = self.install_runtime_task(runtime_id, job_id).await;
        match result {
            Ok(()) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，运行环境可能处于中间状态，可重试安装");
                } else {
                    self.job_finish_ok(job_id, "安装完成，运行环境已就绪").await;
                    // 刚验证过就绪：清掉上轮巡检留下的不可用结论，站点立即按正常配置渲染。
                    self.set_runtime_guard(runtime_id, RuntimeGuard::ok());
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "写入运行环境就绪状态失败");
                }
            }
            Err(err) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，运行环境可能处于中间状态，可重试安装");
                } else {
                    self.job_finish_err(job_id, &err).await;
                }
                // 记录失败但保留「期望运行」，这样重试入口与漂移提示仍然成立。
                if let Err(e) = self.db().set_runtime_status(runtime_id, "running", "error") {
                    tracing::warn!(runtime = runtime_id, error = %e, "写入运行环境失败状态失败");
                }
            }
        }
    }

    pub(super) async fn install_runtime_task(&self, id: &str, job_id: &str) -> Result<(), String> {
        let rt = self
            .db()
            .runtime_by_id(id)
            .map_err(|e| e.to_string())?
            .ok_or_else(|| format!("运行环境不存在：{id}"))?;
        let key = format!("{}:{}", rt.kind, rt.name);
        let _guard = self
            .runtime_installs
            .try_begin(&key)
            .ok_or_else(|| "该环境正在安装，请稍后再试".to_string())?;

        self.job_advance(job_id, "检查 Docker", 8, "检查 Docker 可用性")
            .await;
        if !self.docker().available() {
            return Err(format!(
                "Docker 不可用：{}",
                self.docker_unavailable_reason()
            ));
        }
        if self.job_cancelled(job_id).await {
            return Err("已取消".into());
        }
        let s = self.site_settings();
        if rt.kind == skiff_store::KIND_RUST {
            return self.install_rust_runtime_task(&rt, job_id, &s).await;
        }
        if rt.kind == skiff_store::KIND_NODE {
            return self.install_node_runtime_task(&rt, job_id, &s).await;
        }
        // PHP 扩展安装器随包分发：先落到共享 web_root，容器内 `/www/skiff/tools`
        // 直接可见；运行时不再依赖 GitHub。
        self.ensure_php_extension_installer(&s)
            .map_err(|e| format!("准备本地扩展安装器失败：{e}"))?;
        let cfg = PhpRuntimeConfig::from_json(&rt.config_json);
        cfg.validate().map_err(|e| e.to_string())?;

        self.job_advance(
            job_id,
            "准备目录与配置",
            15,
            "创建实例目录并写入 PHP-FPM 池配置",
        )
        .await;
        let dir = s.runtime_home(&rt.kind, &rt.name);
        let kfs = self.admin_fs();
        kfs.ensure_dir_kernel(&dir)
            .map_err(|e| format!("创建 {} 失败：{e}", dir.display()))?;
        kfs.ensure_dir_kernel(&s.runtime_log_dir(&rt.kind, &rt.name))
            .map_err(|e| format!("创建 PHP 日志目录失败：{e}"))?;
        // apk 包缓存挂载源必须存在（Docker 不会替我们建宿主机目录）。
        kfs.ensure_dir_kernel(&s.system_pkg_cache_dir())
            .map_err(|e| format!("创建依赖包缓存目录失败：{e}"))?;
        let socket_container = runtime_container_socket(&rt.kind, &rt.name);
        self.ensure_php_config_files(&s, &rt.kind, &rt.name)?;
        self.ensure_php_account_init(&s)
            .map_err(|e| format!("准备 PHP 容器身份初始化脚本失败：{e}"))?;
        // 标记“本实例创建时已带 php.ini / conf.d 挂载”：只有安装流程写这个标记，
        // 保存配置时补目录不写，旧实例的“编辑不生效”提示就不会被误清掉。
        kfs.write_kernel(
            &s.runtime_php_dir(&rt.kind, &rt.name)
                .join(PHP_CONFIG_SENTINEL),
            b"1\n",
        )
        .map_err(|e| format!("写入 PHP 配置挂载标记失败：{e}"))?;
        kfs.write_kernel(
            &s.runtime_pool_conf(&rt.kind, &rt.name),
            render_php_pool_with(&cfg, &socket_container).as_bytes(),
        )
        .map_err(|e| format!("写入 PHP-FPM 配置失败：{e}"))?;

        let image =
            runtime_catalog::image_for(&rt.kind, &rt.version, &s.php_image, &s.image_prefix);
        let image_digest = self
            .ensure_runtime_image(job_id, &image, &rt.image_digest)
            .await?;
        let pinned = pinned_image_ref(&image, &image_digest);
        // 统一身份依赖镜像「root 启动 + 官方入口」；不满足直接失败，不猜。
        self.verify_php_image_identity(&pinned).await?;
        if self.job_cancelled(job_id).await {
            return Err("已取消".into());
        }

        let container = runtime_container_name(&rt.kind, &rt.name);
        self.job_advance(
            job_id,
            "创建容器",
            50,
            &format!("创建容器 {container}（已有同名容器会先移除）"),
        )
        .await;
        if let Ok(rows) = self.docker().list_containers().await {
            if let Some(c) = rows.iter().find(|c| c.name == container) {
                self.remove_existing_container(c)
                    .await
                    .map_err(|e| format!("移除旧容器失败：{e}"))?;
            }
        }
        self.ensure_site_network()
            .await
            .map_err(|e| format!("准备站点网络失败：{e}"))?;
        let ip = self
            .ensure_runtime_ip(&rt)
            .await
            .map_err(|e| format!("分配容器地址失败：{e}"))?;
        self.ensure_container(&self.php_spec_for(&s, &rt.kind, &rt.name, &pinned, &ip))
            .await
            .map_err(|e| format!("创建/启动 {container} 失败：{e}"))?;

        let enabled = runtime_catalog::split_extensions(&rt.extensions);
        if enabled.is_empty() {
            self.job_advance(
                job_id,
                "启动 PHP-FPM",
                62,
                "收紧 socket 权限（0660 root:nobody）",
            )
            .await;
            self.secure_php_socket(&s, &rt.kind, &rt.name)
                .await
                .map_err(|e| format!("收紧 PHP socket 失败：{e}"))?;
        } else {
            // 有扩展时跳过安装期的第一次 socket 收紧：反正随后要重启容器，
            // 重启后统一 chmod，少等一轮 socket。
            self.job_advance(
                job_id,
                "安装扩展",
                65,
                &format!("安装 {} 个扩展：{}", enabled.len(), enabled.join("、")),
            )
            .await;
            self.run_extension_scripts(job_id, &container, &enabled, &[], 65, 92)
                .await?;
            self.job_advance(job_id, "重启 PHP 容器", 96, "重启容器以加载扩展")
                .await;
            self.docker_runtime_action(&container, Verb::Restart)
                .await
                .map_err(|e| format!("重启 PHP 容器失败：{e}"))?;
            self.secure_php_socket(&s, &rt.kind, &rt.name)
                .await
                .map_err(|e| format!("收紧 PHP socket 失败：{e}"))?;
        }

        // 以本次安装的镜像与 socket 为准写回库；name、扩展与默认标记保持不变。
        self.db()
            .ensure_runtime(&NewRuntime {
                id: rt.id.clone(),
                kind: rt.kind.clone(),
                name: rt.name.clone(),
                version: rt.version.clone(),
                image,
                image_digest,
                socket_path: Some(s.runtime_socket(&rt.kind, &rt.name).display().to_string()),
                port: None,
                is_default: rt.is_default,
            })
            .map_err(|e| format!("写入运行环境失败：{e}"))?;
        Ok(())
    }

    async fn install_rust_runtime_task(
        &self,
        rt: &Runtime,
        job_id: &str,
        s: &SiteSettings,
    ) -> Result<(), String> {
        let port = rt
            .port
            .ok_or_else(|| "Rust 环境缺少固定端口，请删除后重新创建".to_string())?;
        let dir = s.runtime_home(&rt.kind, &rt.name);
        let app_dir = dir.join("app");
        let fs = self.admin_fs();
        fs.ensure_dir_kernel(&app_dir.join("src"))
            .map_err(|e| format!("创建 Rust 工程目录失败：{e}"))?;
        fs.ensure_dir_kernel(&s.runtime_log_dir(&rt.kind, &rt.name))
            .map_err(|e| format!("创建 Rust 日志目录失败：{e}"))?;
        self.job_advance(job_id, "准备工程", 15, "写入最小 HTTP 工程（无第三方依赖）")
            .await;
        // 只在缺失时生成脚手架：`app/` 可能已经是用户自己的工程，重建不能覆盖。
        let cargo = app_dir.join("Cargo.toml");
        if !cargo.exists() {
            fs.write_kernel(&cargo, rust_cargo_manifest().as_bytes())
                .map_err(|e| format!("写入 Cargo.toml 失败：{e}"))?;
        }
        let main_rs = app_dir.join("src/main.rs");
        if !main_rs.exists() {
            fs.write_kernel(&main_rs, rust_main_source(&rt.version, port).as_bytes())
                .map_err(|e| format!("写入 main.rs 失败：{e}"))?;
        }
        // 入口脚本是内核资产，每次安装/重建都刷新。
        fs.write_kernel(&dir.join("entry.sh"), rust_entry_script().as_bytes())
            .map_err(|e| format!("写入入口脚本失败：{e}"))?;

        let image =
            runtime_catalog::image_for(&rt.kind, &rt.version, &s.php_image, &s.image_prefix);
        let image_digest = self
            .ensure_runtime_image(job_id, &image, &rt.image_digest)
            .await?;

        let container = runtime_container_name(&rt.kind, &rt.name);
        self.ensure_site_network()
            .await
            .map_err(|e| format!("准备站点网络失败：{e}"))?;
        let ip = self
            .ensure_runtime_ip(rt)
            .await
            .map_err(|e| format!("分配容器地址失败：{e}"))?;
        self.job_advance(
            job_id,
            "创建容器",
            50,
            &format!("创建容器 {container}（专用网络，地址 {ip}，端口 {port}）"),
        )
        .await;
        if let Ok(rows) = self.docker().list_containers().await {
            if let Some(c) = rows.iter().find(|c| c.name == container) {
                self.remove_existing_container(c)
                    .await
                    .map_err(|e| format!("移除旧容器失败：{e}"))?;
            }
        }
        self.ensure_container(&self.rust_spec_for(
            s,
            &rt.name,
            &pinned_image_ref(&image, &image_digest),
            port,
            &ip,
            rt.publish_port,
        ))
        .await
        .map_err(|e| format!("创建/启动 {container} 失败：{e}"))?;

        self.job_advance(
            job_id,
            "构建并启动进程",
            70,
            &format!("cargo run --release（监听容器内 0.0.0.0:{port}），首次编译需等待"),
        )
        .await;
        if let Err(failure) = wait_runtime_ready(
            self.docker(),
            &container,
            &ip,
            port,
            None,
            std::time::Duration::from_secs(240),
        )
        .await
        {
            let log =
                std::fs::read_to_string(s.runtime_log_dir(&rt.kind, &rt.name).join("server.log"))
                    .unwrap_or_default();
            let tail: Vec<&str> = log
                .lines()
                .rev()
                .take(12)
                .collect::<Vec<_>>()
                .into_iter()
                .rev()
                .collect();
            return Err(format!(
                "{}；\n{}",
                readiness_message("Rust", &ip, port, None, &failure),
                tail.join("\n")
            ));
        }
        self.job_note(job_id, &format!("端口 {port} 已就绪，Rust 进程返回内容"))
            .await;
        self.set_runtime_guard(&rt.id, RuntimeGuard::ok());
        self.db()
            .ensure_runtime(&NewRuntime {
                id: rt.id.clone(),
                kind: rt.kind.clone(),
                name: rt.name.clone(),
                version: rt.version.clone(),
                image,
                image_digest,
                socket_path: None,
                port: Some(port),
                is_default: rt.is_default,
            })
            .map_err(|e| format!("写入运行环境失败：{e}"))?;
        Ok(())
    }

    async fn install_node_runtime_task(
        &self,
        rt: &Runtime,
        job_id: &str,
        s: &SiteSettings,
    ) -> Result<(), String> {
        let port = rt
            .port
            .ok_or_else(|| "Node.js 环境缺少固定端口，请删除后重新创建".to_string())?;
        let cfg = NodeRuntimeConfig::from_json(&rt.config_json);
        cfg.validate()
            .map_err(|e| format!("Node.js 配置不合法：{e}"))?;
        let dir = s.runtime_home(&rt.kind, &rt.name);
        let app_dir = dir.join("app");
        let fs = self.admin_fs();
        fs.ensure_dir_kernel(&app_dir)
            .map_err(|e| format!("创建 Node 工程目录失败：{e}"))?;
        fs.ensure_dir_kernel(&s.runtime_log_dir(&rt.kind, &rt.name))
            .map_err(|e| format!("创建 Node 日志目录失败：{e}"))?;
        self.job_advance(job_id, "准备工程", 15, "写入最小 HTTP 工程（npm start）")
            .await;
        // 只在缺失时生成脚手架：`app/` 可能已经是用户自己的代码，重建不能覆盖。
        let package_json = app_dir.join("package.json");
        if !package_json.exists() {
            fs.write_kernel(&package_json, node_package_manifest().as_bytes())
                .map_err(|e| format!("写入 package.json 失败：{e}"))?;
        }
        let server_js = app_dir.join("server.js");
        if !server_js.exists() {
            fs.write_kernel(&server_js, node_server_source(&rt.version, port).as_bytes())
                .map_err(|e| format!("写入 server.js 失败：{e}"))?;
        }
        // 入口脚本是内核资产，每次安装/重建都刷新。
        fs.write_kernel(&dir.join("entry.sh"), node_entry_script().as_bytes())
            .map_err(|e| format!("写入入口脚本失败：{e}"))?;

        let image =
            runtime_catalog::image_for(&rt.kind, &rt.version, &s.php_image, &s.image_prefix);
        let image_digest = self
            .ensure_runtime_image(job_id, &image, &rt.image_digest)
            .await?;

        let container = runtime_container_name(&rt.kind, &rt.name);
        self.ensure_site_network()
            .await
            .map_err(|e| format!("准备站点网络失败：{e}"))?;
        let ip = self
            .ensure_runtime_ip(rt)
            .await
            .map_err(|e| format!("分配容器地址失败：{e}"))?;
        self.job_advance(
            job_id,
            "创建容器",
            55,
            &format!("创建容器 {container}（专用网络，地址 {ip}，端口 {port}）"),
        )
        .await;
        if let Ok(rows) = self.docker().list_containers().await {
            if let Some(c) = rows.iter().find(|c| c.name == container) {
                self.remove_existing_container(c)
                    .await
                    .map_err(|e| format!("移除旧容器失败：{e}"))?;
            }
        }
        self.ensure_container(&self.node_spec_for(
            s,
            &rt.name,
            &pinned_image_ref(&image, &image_digest),
            port,
            &ip,
            rt.publish_port,
            &cfg,
        ))
        .await
        .map_err(|e| format!("创建/启动 {container} 失败：{e}"))?;

        self.job_advance(
            job_id,
            "启动 Node 进程",
            78,
            &format!(
                "{}（监听容器内 0.0.0.0:{port}，健康检查 {}）",
                cfg.command, cfg.health_path
            ),
        )
        .await;
        if let Err(failure) = wait_runtime_ready(
            self.docker(),
            &container,
            &ip,
            port,
            Some(&cfg.health_path),
            std::time::Duration::from_secs(180),
        )
        .await
        {
            let log =
                std::fs::read_to_string(s.runtime_log_dir(&rt.kind, &rt.name).join("server.log"))
                    .unwrap_or_default();
            let tail: Vec<&str> = log
                .lines()
                .rev()
                .take(12)
                .collect::<Vec<_>>()
                .into_iter()
                .rev()
                .collect();
            return Err(format!(
                "{}；\n{}",
                readiness_message("Node.js", &ip, port, Some(&cfg.health_path), &failure),
                tail.join("\n")
            ));
        }
        self.job_note(
            job_id,
            &format!("端口 {port} 已就绪，Node 进程通过健康检查"),
        )
        .await;
        self.set_runtime_guard(&rt.id, RuntimeGuard::ok());
        self.db()
            .ensure_runtime(&NewRuntime {
                id: rt.id.clone(),
                kind: rt.kind.clone(),
                name: rt.name.clone(),
                version: rt.version.clone(),
                image,
                image_digest,
                socket_path: None,
                port: Some(port),
                is_default: rt.is_default,
            })
            .map_err(|e| format!("写入运行环境失败：{e}"))?;
        Ok(())
    }
}
