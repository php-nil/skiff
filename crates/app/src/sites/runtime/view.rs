//! 运行环境只读视图与动作入口：列表、详情、启停、健康门。

use super::*;

impl AppState {
    pub async fn runtime_views(&self) -> Result<Vec<RuntimeView>, SiteError> {
        let runtimes = self
            .db()
            .list_runtimes()
            .map_err(|e| SiteError::Internal(e.to_string()))?;
        let docker_available = self.docker().available();
        let mut docker_known = docker_available;
        let rows = if docker_available {
            match self.docker().list_containers().await {
                Ok(rows) => rows,
                Err(_) => {
                    // Docker 可以连上但列表失败：状态未知，不能当成「容器不存在」。
                    docker_known = false;
                    Vec::new()
                }
            }
        } else {
            Vec::new()
        };
        let jobs = self.runtime_jobs_snapshot().await;
        let s = self.site_settings();
        let mut out = Vec::new();
        // image_id → 待 inspect 的视图下标（同一镜像多实例只 inspect 一次）。
        let mut pending_images: std::collections::HashMap<String, Vec<usize>> =
            std::collections::HashMap::new();
        for rt in runtimes {
            let implemented = runtime_catalog::is_implemented(&rt.kind);
            let container_name = runtime_container_name_for(&rt.kind, &rt.name, &rt.id);
            let container_row = rows.iter().find(|c| c.name == container_name);
            let container_exists = container_row.is_some();
            let image_id = container_row
                .map(|c| c.image_id.clone())
                .unwrap_or_default();
            let container_image = container_row.map(|c| c.image.clone()).unwrap_or_default();
            // 容器可能登记为 `image@digest`；比较时只看仓库:tag 部分，避免误报漂移。
            let container_ref_base = container_image.split('@').next().unwrap_or("");
            let image_mismatch =
                container_exists && !container_image.is_empty() && container_ref_base != rt.image;
            let container_state =
                probe_container_state(docker_known, container_row.map(|c| c.state.as_str()));
            let job = jobs.iter().find(|j| j.runtime_id == rt.id).cloned();
            let job_active = job.as_ref().is_some_and(RuntimeJob::active);
            let job_failed = job
                .as_ref()
                .is_some_and(|j| j.state == RuntimeJobState::Failed);
            let effective_state = if !implemented {
                "unimplemented".to_string()
            } else if job_active {
                "installing".to_string()
            } else if job_failed && container_state != "running" {
                // 安装失败且容器没起来：列表状态要能看出失败，而不是笼统的「未安装」。
                "error".to_string()
            } else {
                runtime_effective_state(&container_state).to_string()
            };
            let socket_host = rt.socket_path.clone().unwrap_or_default();
            let socket_container = if socket_host.is_empty() {
                String::new()
            } else {
                s.container_path(Path::new(&socket_host))
            };
            let socket_exists = !socket_host.is_empty() && Path::new(&socket_host).exists();
            let socket_mode = socket_mode(&socket_host);
            let site_count = self
                .db()
                .runtime_site_count(&rt.id)
                .map_err(|e| SiteError::Internal(e.to_string()))?;
            let drift = implemented
                && docker_known
                && !job_active
                && rt.desired_state == "running"
                && effective_state != "running"
                && effective_state != "missing"
                && effective_state != "unknown";
            // 写回缓存状态；'unimplemented' 不是合法枚举值，跳过；任务执行中由任务收尾写入。
            // Docker 不可达时状态未知，不能把 unknown 写回成 stopped，避免污染下次判断。
            if implemented && !job_active && docker_known {
                let cached = if matches!(
                    effective_state.as_str(),
                    "running" | "stopped" | "error" | "installing"
                ) {
                    effective_state.clone()
                } else {
                    "stopped".into()
                };
                if let Err(e) = self
                    .db()
                    .set_runtime_status(&rt.id, &rt.desired_state, &cached)
                {
                    tracing::warn!(runtime = %rt.id, error = %e, "回写运行环境状态失败");
                }
            }
            // 真实版本来自镜像元数据（image_id 不可变），与容器是否运行无关：
            // 停止但容器仍在时照样显示真实版本。全程不进容器执行进程。
            let actual_version =
                if !image_id.is_empty() && runtime_catalog::version_env_key(&rt.kind).is_some() {
                    let cache = self.image_versions.lock().await;
                    match image_version_lookup(&cache, &image_id, std::time::Instant::now()) {
                        ImageVersionHit::Known(v) => Some(v),
                        ImageVersionHit::Suppressed => None,
                        ImageVersionHit::Miss => {
                            pending_images
                                .entry(image_id.clone())
                                .or_default()
                                .push(out.len());
                            None
                        }
                    }
                } else {
                    None
                };
            let extensions = runtime_catalog::split_extensions(&rt.extensions);
            let image_digest = rt.image_digest.clone();
            out.push(RuntimeView {
                runtime: rt,
                implemented,
                effective_state,
                container_name,
                container_state,
                drift,
                site_count,
                socket_host,
                socket_container,
                socket_exists,
                socket_mode,
                actual_version,
                image_id,
                image_mismatch,
                image_digest,
                container_exists,
                extensions,
                job,
            });
        }

        // 未命中时每个 image_id 只 inspect 一次；失败写入 60 秒负缓存，不阻塞后续渲染。
        for (image_id, indices) in pending_images {
            let version = self
                .docker()
                .inspect_image(&image_id)
                .await
                .ok()
                .and_then(|info| {
                    let kind = indices
                        .first()
                        .and_then(|i| out.get(*i))
                        .map(|v| v.runtime.kind.as_str())
                        .unwrap_or_default();
                    let key = runtime_catalog::version_env_key(kind)?;
                    info.env_value(key)
                });
            self.image_versions.lock().await.insert(
                image_id.clone(),
                (version.clone(), std::time::Instant::now()),
            );
            for idx in indices {
                if let Some(view) = out.get_mut(idx) {
                    view.actual_version = version.clone();
                }
            }
        }
        Ok(out)
    }

    pub async fn runtime_view(&self, id: &str) -> Result<RuntimeView, SiteError> {
        self.runtime_views()
            .await?
            .into_iter()
            .find(|v| v.runtime.id == id)
            .ok_or_else(|| SiteError::BadRequest(format!("运行环境不存在：{id}")))
    }

    pub async fn web_env_action(
        self: &Arc<Self>,
        action: &str,
        actor: &str,
        role: &str,
        ip: &str,
    ) -> Result<(), SiteError> {
        match action {
            "install" | "rebuild" => {
                self.start_web_env_install(actor, role, ip, action)?;
                Ok(())
            }
            "start" | "stop" | "restart" => {
                let verb = match action {
                    "start" => Verb::Start,
                    "stop" => Verb::Stop,
                    _ => Verb::Restart,
                };
                self.docker_runtime_action(NGINX_CONTAINER, verb).await
            }
            "delete" => {
                let rows = self
                    .docker()
                    .list_containers()
                    .await
                    .map_err(|e| SiteError::Unavailable(format!("读取容器列表失败：{e}")))?;
                let Some(c) = rows.iter().find(|c| c.name == NGINX_CONTAINER) else {
                    return Ok(());
                };
                self.remove_existing_container(c)
                    .await
                    .map_err(SiteError::Internal)
            }
            _ => Err(SiteError::BadRequest(format!(
                "不支持的 Web 服务操作：{action}"
            ))),
        }
    }

    pub(crate) async fn kernel_execute(
        &self,
        verb: Verb,
        target: Option<&skiff_docker::ObjectRef>,
        params: DockerParams,
    ) -> Result<serde_json::Value, String> {
        self.cfg
            .policy
            .check(&skiff_model::Actor::System, verb, target)
            .map_err(|e| e.to_string())?;
        self.docker()
            .execute(verb, target, params)
            .await
            .map_err(|e| e.to_string())
    }

    pub(super) async fn docker_runtime_action(
        &self,
        name: &str,
        verb: Verb,
    ) -> Result<(), SiteError> {
        let rows = self
            .docker()
            .list_containers()
            .await
            .map_err(|e| SiteError::Unavailable(format!("读取容器列表失败：{e}")))?;
        let c = rows.iter().find(|c| c.name == name).ok_or_else(|| {
            SiteError::Unavailable(format!("容器 {name} 未安装，请先安装运行环境"))
        })?;
        let obj = skiff_docker::ObjectRef {
            id: c.id.clone(),
            name: c.name.clone(),
            labels: c.labels.clone(),
        };
        self.kernel_execute(verb, Some(&obj), DockerParams::None)
            .await
            .map(|_| ())
            .map_err(|e| SiteError::Unavailable(format!("容器 {name} 操作失败：{e}")))
    }

    /// 运行环境热重载：只向运行中的容器 PID1 发固定 SIGUSR2（PHP-FPM 优雅重载，
    /// worker 按新配置重建，容器不重启）。容器已安装但未运行时跳过——新配置已落盘，
    /// 留待下次启动生效，不因保存参数把容器拉起来。
    pub(super) async fn docker_runtime_reload(&self, name: &str) -> Result<(), SiteError> {
        let rows = self
            .docker()
            .list_containers()
            .await
            .map_err(|e| SiteError::Unavailable(format!("读取容器列表失败：{e}")))?;
        let c = rows.iter().find(|c| c.name == name).ok_or_else(|| {
            SiteError::Unavailable(format!("容器 {name} 未安装，请先安装运行环境"))
        })?;
        if c.state != "running" {
            tracing::info!(container = name, state = %c.state, "PHP 容器未运行，配置留待下次启动生效");
            return Ok(());
        }
        let obj = skiff_docker::ObjectRef {
            id: c.id.clone(),
            name: c.name.clone(),
            labels: c.labels.clone(),
        };
        self.kernel_execute(Verb::Reload, Some(&obj), DockerParams::None)
            .await
            .map(|_| ())
            .map_err(|e| SiteError::Unavailable(format!("容器 {name} 热重载失败：{e}")))
    }

    pub async fn runtime_action(
        self: &Arc<Self>,
        id: &str,
        action: &str,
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
                "{} 运行环境尚未接入，不提供安装/启停/重建",
                rt.kind
            )));
        }
        let container = runtime_container_name(&rt.kind, &rt.name);
        match action {
            "install" | "rebuild" => {
                // 重建与安装同一条异步链路：默认读取库里的扩展集并重放。
                self.start_runtime_install(id, actor, role).await?;
                return Ok(());
            }
            "start" => {
                self.docker_runtime_action(&container, Verb::Start).await?;
                if let Err(e) = self.node_health_gate(&rt).await {
                    let _ = self.db().set_runtime_status(id, "running", "error");
                    return Err(e);
                }
                self.db()
                    .set_runtime_status(id, "running", "running")
                    .map_err(|e| SiteError::Internal(e.to_string()))?;
            }
            "stop" => {
                // 停止不换版本、不改绑定：绑定站点继续指向本版本 socket，访问返回
                // 502/503；站点页会给出「前往运行环境页」的入口。
                self.docker_runtime_action(&container, Verb::Stop).await?;
                self.db()
                    .set_runtime_status(id, "stopped", "stopped")
                    .map_err(|e| SiteError::Internal(e.to_string()))?;
            }
            "restart" => {
                self.docker_runtime_action(&container, Verb::Restart)
                    .await?;
                if let Err(e) = self.node_health_gate(&rt).await {
                    let _ = self.db().set_runtime_status(id, "running", "error");
                    return Err(e);
                }
                self.db()
                    .set_runtime_status(id, "running", "running")
                    .map_err(|e| SiteError::Internal(e.to_string()))?;
            }
            "sync" => {
                let current = self.runtime_view(id).await?;
                // 以容器实测为准，纠正「期望运行但实际停了」的漂移缓存。
                if current.effective_state == "running" {
                    if let Err(e) = self
                        .db()
                        .set_runtime_status(id, &rt.desired_state, "running")
                    {
                        tracing::warn!(runtime = id, error = %e, "回写运行环境状态失败");
                    }
                } else if current.effective_state == "stopped" {
                    if let Err(e) = self
                        .db()
                        .set_runtime_status(id, &rt.desired_state, "stopped")
                    {
                        tracing::warn!(runtime = id, error = %e, "回写运行环境状态失败");
                    }
                }
            }
            other => return Err(SiteError::BadRequest(format!("未知运行环境操作：{other}"))),
        }
        Ok(())
    }

    pub(super) async fn node_health_gate(&self, rt: &Runtime) -> Result<(), SiteError> {
        if rt.kind != skiff_store::KIND_NODE {
            return Ok(());
        }
        let port = rt
            .port
            .ok_or_else(|| SiteError::Unavailable("Node.js 环境缺少端口，请重建".into()))?;
        let ip = self.ensure_runtime_ip(rt).await?;
        let cfg = NodeRuntimeConfig::from_json(&rt.config_json);
        let container = runtime_container_name(&rt.kind, &rt.name);
        match wait_runtime_ready(
            self.docker(),
            &container,
            &ip,
            port,
            Some(&cfg.health_path),
            NODE_HEALTH_BUDGET,
        )
        .await
        {
            Ok(()) => Ok(()),
            Err(failure) => Err(SiteError::Unavailable(readiness_message(
                "Node.js",
                &ip,
                port,
                Some(&cfg.health_path),
                &failure,
            ))),
        }
    }
}
