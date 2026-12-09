//! Web 服务（nginx + PHP）的一键安装作业：步骤推进、进度落库。

use super::*;
use crate::AppState;

/// Web 服务安装的固定步骤（key 用于历史稳定比对，name 用于展示）。
const WEB_INSTALL_STEPS: [(&str, &str); 6] = [
    ("check", "检查 Docker 与 80 端口"),
    ("prepare", "准备目录与 nginx 主配置"),
    ("pull_image", "拉取 OpenResty 镜像"),
    ("vhost", "重建站点 vhost"),
    ("container", "创建并启动 nginx（host 网络）"),
    ("default_site", "写入默认站点与兜底配置"),
];

fn initial_web_install_steps() -> Vec<InstallStep> {
    WEB_INSTALL_STEPS
        .iter()
        .map(|(key, name)| InstallStep {
            key: (*key).to_string(),
            name: (*name).to_string(),
            state: StepState::Pending,
            detail: String::new(),
            started_at: None,
            finished_at: None,
        })
        .collect()
}

/// 当前步骤对应的进度：只有 `ok` 计入完成数，`running/failed/pending` 停在本步之前。
fn step_progress(idx: usize, state: StepState) -> i64 {
    let done = if state == StepState::Ok { idx + 1 } else { idx };
    (done as i64 * 100 / WEB_INSTALL_STEPS.len() as i64).min(100)
}

impl AppState {
    pub fn start_web_env_install(
        self: &Arc<Self>,
        actor: &str,
        role: &str,
        ip: &str,
        action: &str,
    ) -> Result<(), SiteError> {
        let steps = initial_web_install_steps();
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: app_jobs::KIND_WEB_INSTALL.into(),
                target_type: app_jobs::TARGET_WEB_ENV.into(),
                target_id: app_jobs::WEB_ENV_ID.into(),
                title: if action == "rebuild" {
                    "重新安装 Web 服务".into()
                } else {
                    "安装 Web 服务".into()
                },
                params: serde_json::json!({ "action": action }),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: ip.to_string(),
                // 安装步骤包含拉镜像/重建容器，无法安全中断；失败或重启后用「重新安装」重试。
                cancellable: false,
            })
            .map_err(site_error_from_job)?;
        let value = serde_json::to_value(&steps).unwrap_or_else(|_| serde_json::json!([]));
        self.jobs().set_steps(&job.id, &value);
        let state = self.clone();
        let job_id = job.id;
        tokio::spawn(async move {
            state.run_web_env_install_job(&job_id).await;
        });
        Ok(())
    }

    pub(crate) async fn run_web_env_install_job(self: &Arc<Self>, job_id: &str) {
        match self.run_web_env_install(job_id).await {
            Ok(()) => {
                self.jobs()
                    .finish_ok(job_id, "安装完成，Web 服务已就绪", serde_json::json!({}))
            }
            Err(e) => self.jobs().finish_err(job_id, "web.install.failed", &e),
        }
    }

    fn mark_step(
        &self,
        job_id: &str,
        steps: &mut [InstallStep],
        idx: usize,
        state: StepState,
        detail: impl Into<String>,
    ) {
        let now = unix_now();
        if let Some(step) = steps.get_mut(idx) {
            if state == StepState::Running && step.started_at.is_none() {
                step.started_at = Some(now);
            }
            if matches!(state, StepState::Ok | StepState::Failed) {
                step.finished_at = Some(now);
            }
            step.state = state;
            step.detail = detail.into();
        }
        let value = serde_json::to_value(&*steps).unwrap_or_else(|_| serde_json::json!([]));
        self.jobs().set_steps(job_id, &value);
        if let Some(step) = steps.get(idx) {
            self.jobs().set_phase(
                job_id,
                &step.key,
                &step.name,
                step_progress(idx, state),
                false,
            );
            let line = format!(
                "{}：{}",
                step.name,
                match state {
                    StepState::Pending => "待执行",
                    StepState::Running => "进行中",
                    StepState::Ok => "完成",
                    StepState::Failed => "失败",
                }
            );
            self.jobs().note(job_id, &line);
        }
    }

    fn fail_step(
        &self,
        job_id: &str,
        steps: &mut [InstallStep],
        idx: usize,
        msg: String,
    ) -> String {
        let name = steps
            .get(idx)
            .map(|s| s.name.clone())
            .unwrap_or_else(|| format!("步骤 {}", idx + 1));
        self.mark_step(job_id, steps, idx, StepState::Failed, msg.clone());
        format!("第 {} 步「{}」失败：{}", idx + 1, name, msg)
    }

    async fn run_web_env_install(&self, job_id: &str) -> Result<(), String> {
        let s = self.site_settings();
        let registry = registry_of(&s.nginx_image);
        let mut steps = initial_web_install_steps();

        self.mark_step(job_id, &mut steps, 0, StepState::Running, "");
        if !self.docker().available() {
            return Err(self.fail_step(
                job_id,
                &mut steps,
                0,
                format!("Docker 不可用：{}", self.docker_unavailable_reason()),
            ));
        }
        let existing = match self.docker().list_containers().await {
            Ok(rows) => rows,
            Err(e) => {
                return Err(self.fail_step(
                    job_id,
                    &mut steps,
                    0,
                    format!("读取容器列表失败：{e}"),
                ));
            }
        };
        // host 网络下 nginx 直接占宿主 80。只有「自家 nginx 正在运行」才跳过探测；
        // 容器停着/已退出（例如上次端口冲突）仍要探测，避免重建后起不来却报成功。
        if nginx_container_running(&existing) {
            self.mark_step(
                job_id,
                &mut steps,
                0,
                StepState::Ok,
                format!("宿主 {} 端口由现有 nginx 容器监听", s.port),
            );
        } else {
            if let Err(e) = check_port_free(s.port) {
                return Err(self.fail_step(job_id, &mut steps, 0, e));
            }
        }
        self.mark_step(job_id, &mut steps, 0, StepState::Ok, "Docker socket 可用");

        self.mark_step(
            job_id,
            &mut steps,
            1,
            StepState::Running,
            "只准备 Web 服务目录，不拉起 PHP",
        );
        // 绑定挂载的源目录必须先存在，否则 Docker 直接 400；权限 0755 让容器内
        // 非 root 的 nginx 进程可读。PHP 实例的目录/池配置由各自的安装任务负责。
        // 只建公共目录；站点级 index/log/ssl/conf 由建站时创建。
        let dirs = [
            &s.web_root,
            &s.sites_dir,
            &s.conf_dir,
            &s.runtime_dir,
            &s.global_log_dir(),
        ];
        for dir in dirs {
            if let Err(e) = self.admin_fs().ensure_dir_kernel(dir) {
                return Err(self.fail_step(
                    job_id,
                    &mut steps,
                    1,
                    format!("创建 {} 失败：{e}", dir.display()),
                ));
            }
        }
        if let Err(e) = crate::nginx::ensure_nginx_main_conf(self.admin_fs(), &s, self.db()) {
            return Err(self.fail_step(
                job_id,
                &mut steps,
                1,
                format!("写入 nginx 主配置失败：{e}"),
            ));
        }
        if let Err(e) = self.write_default_vhost(&s) {
            return Err(self.fail_step(job_id, &mut steps, 1, format!("写入默认配置失败：{e}")));
        }
        self.mark_step(
            job_id,
            &mut steps,
            1,
            StepState::Ok,
            s.conf_dir.display().to_string(),
        );

        self.mark_step(
            job_id,
            &mut steps,
            2,
            StepState::Running,
            format!("registry: {registry}"),
        );
        if let Err(e) = self
            .kernel_execute(
                Verb::ImagePull,
                None,
                DockerParams::ImagePull(s.nginx_image.clone()),
            )
            .await
        {
            return Err(self.fail_step(
                job_id,
                &mut steps,
                2,
                format!("拉取 {} 失败（registry: {registry}）：{e}", s.nginx_image),
            ));
        }
        self.mark_step(
            job_id,
            &mut steps,
            2,
            StepState::Ok,
            format!("{} 已就绪", s.nginx_image),
        );

        self.mark_step(job_id, &mut steps, 3, StepState::Running, "");
        // 按当前 `web_root` 布局重建 vhost；顺序放在启动 nginx 之前，nginx 起来时
        // 即可直接加载。
        let rebuilt = match self.rewrite_site_vhosts(&s) {
            Ok(n) => n,
            Err(e) => {
                return Err(self.fail_step(
                    job_id,
                    &mut steps,
                    3,
                    format!("重建站点配置失败：{e}"),
                ));
            }
        };
        self.mark_step(
            job_id,
            &mut steps,
            3,
            StepState::Ok,
            format!("重建 {rebuilt} 个 vhost"),
        );

        // 容器：已存在则按当前配置重建（网络/挂载/镜像可能变了）；不存在则新建。
        self.mark_step(
            job_id,
            &mut steps,
            4,
            StepState::Running,
            "host 网络，监听宿主 80",
        );
        if let Some(c) = existing.iter().find(|c| c.name == NGINX_CONTAINER) {
            if let Err(e) = self.remove_existing_container(c).await {
                return Err(self.fail_step(job_id, &mut steps, 4, format!("移除旧容器失败：{e}")));
            }
        }
        if let Err(e) = self.ensure_container(&self.nginx_spec(&s)).await {
            return Err(self.fail_step(
                job_id,
                &mut steps,
                4,
                format!("创建/启动 nginx 失败：{e}"),
            ));
        }
        self.mark_step(
            job_id,
            &mut steps,
            4,
            StepState::Ok,
            NGINX_CONTAINER.to_string(),
        );

        self.mark_step(job_id, &mut steps, 5, StepState::Running, "");
        if let Err(e) = self.write_default_vhost(&s) {
            return Err(self.fail_step(job_id, &mut steps, 5, format!("写入默认配置失败：{e}")));
        }
        self.mark_step(
            job_id,
            &mut steps,
            5,
            StepState::Ok,
            s.conf_dir.display().to_string(),
        );
        Ok(())
    }

    pub(crate) async fn remove_existing_container(&self, c: &ContainerRow) -> Result<(), String> {
        let obj = skiff_docker::ObjectRef {
            id: c.id.clone(),
            name: c.name.clone(),
            labels: c.labels.clone(),
        };
        self.kernel_execute(
            Verb::ContainerRemove,
            Some(&obj),
            DockerParams::ContainerRemove { force: true },
        )
        .await
        .map(|_| ())
        .map_err(|e| format!("移除旧容器失败：{e}"))
    }

    pub(crate) async fn secure_php_socket(
        &self,
        s: &SiteSettings,
        kind: &str,
        name: &str,
    ) -> Result<(), String> {
        let path = s.runtime_socket(kind, name);
        let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(20);
        while !path.exists() {
            if tokio::time::Instant::now() >= deadline {
                return Err(format!("等待 {} 生成超时", path.display()));
            }
            tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::{chown, PermissionsExt};
            chown(&path, Some(0), Some(SOCKET_GID))
                .map_err(|e| format!("设置 socket 属组 {SOCKET_GID} 失败：{e}"))?;
            std::fs::set_permissions(&path, std::fs::Permissions::from_mode(SOCKET_MODE))
                .map_err(|e| format!("设置 socket 权限 0660 失败：{e}"))?;
            let mode = std::fs::metadata(&path)
                .map_err(|e| e.to_string())?
                .permissions()
                .mode()
                & 0o777;
            if mode != SOCKET_MODE {
                return Err(format!("socket 权限复核失败：期望 0660，实际 {mode:o}"));
            }
        }
        Ok(())
    }
}
