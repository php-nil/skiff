//! 扩展安装：内置扩展脚本、PECL、批量选择与失败重试。

use super::*;

impl AppState {
    pub(super) async fn run_extension_scripts(
        &self,
        job_id: &str,
        container: &str,
        enabled: &[String],
        previous: &[String],
        base: u8,
        span: u8,
    ) -> Result<(), String> {
        let mut to_install: Vec<String> = Vec::new();
        for key in enabled {
            if previous.iter().any(|p| p == key) {
                continue;
            }
            // 镜像内置扩展（opcache / curl）已随 PHP 编入并默认启用，
            // 再执行 docker-php-ext-enable 会因找不到 .so 而失败（实测 exit 1）。
            if runtime_catalog::php_extension(key).is_some_and(|d| d.builtin) {
                let label = runtime_catalog::extension_label(key);
                self.job_note(job_id, &format!("{label}：镜像内置已启用，跳过"))
                    .await;
                continue;
            }
            if runtime_catalog::extension_install_script(key).is_none() {
                return Err(format!("扩展 {key} 没有可执行的安装脚本"));
            }
            to_install.push(key.clone());
        }
        if !to_install.is_empty() {
            let labels: Vec<String> = to_install
                .iter()
                .map(|k| runtime_catalog::extension_label(k))
                .collect();
            let script = runtime_catalog::batch_install_script(&to_install)
                .ok_or_else(|| "批量安装脚本生成失败".to_string())?;
            self.job_note(
                job_id,
                &format!(
                    "批量启用 {} 项：{}（单次 exec，安装器一次传多个包名）",
                    to_install.len(),
                    labels.join("、")
                ),
            )
            .await;
            self.jobs().set_cancellable(job_id, false);
            let (code, out, timed_out) = self
                .docker()
                .exec_capture_timeout(
                    container,
                    vec!["sh".into(), "-lc".into(), script],
                    self.cfg.ext_batch_timeout,
                )
                .await
                .map_err(|e| format!("批量安装扩展执行失败：{e}"))?;
            self.jobs().set_exit_code(job_id, code);
            self.job_log_output(job_id, &out).await;
            self.jobs().set_cancellable(job_id, true);
            if timed_out {
                return Err(format!(
                    "{TIMEOUT_MARK}批量安装扩展超过 {} 未结束，已按超时失败结算；\
                     Docker 无法中断 exec，容器内脚本可能仍在运行，重建运行环境后重试即可：\
                     已下载的系统包缓存在宿主 `cache/apk`，重试会跳过已完成部分（通常几分钟内装完）。",
                    fmt_timeout(self.cfg.ext_batch_timeout)
                ));
            }
            if self.job_cancelled(job_id).await {
                return Err("已取消".into());
            }
            if code != 0 {
                return Err(format!(
                    "批量安装扩展失败（exit {code}）：{}（主路径与回退路径输出见任务日志）",
                    labels.join("、")
                ));
            }
            let progress = base.saturating_add(span / 2);
            self.job_advance(
                job_id,
                "安装扩展",
                progress,
                &format!("已启用 {} 项：{}", to_install.len(), labels.join("、")),
            )
            .await;
        }

        let mut to_remove: Vec<String> = Vec::new();
        for key in previous {
            if enabled.iter().any(|e| e == key) {
                continue;
            }
            // 内置扩展没有独立 .so，docker-php-ext-disable 同样会失败，直接跳过。
            if runtime_catalog::php_extension(key).is_some_and(|d| d.builtin) {
                continue;
            }
            if runtime_catalog::disable_script(key).is_none() {
                return Err(format!("扩展 {key} 不支持停用"));
            }
            to_remove.push(key.clone());
        }
        if !to_remove.is_empty() {
            let labels: Vec<String> = to_remove
                .iter()
                .map(|k| runtime_catalog::extension_label(k))
                .collect();
            let script = runtime_catalog::batch_disable_script(&to_remove)
                .ok_or_else(|| "批量停用脚本生成失败".to_string())?;
            self.job_note(
                job_id,
                &format!(
                    "批量停用 {} 项：{}（单次 exec）",
                    to_remove.len(),
                    labels.join("、")
                ),
            )
            .await;
            self.jobs().set_cancellable(job_id, false);
            let (code, out, timed_out) = self
                .docker()
                .exec_capture_timeout(
                    container,
                    vec!["sh".into(), "-lc".into(), script],
                    self.cfg.ext_batch_timeout,
                )
                .await
                .map_err(|e| format!("批量停用扩展执行失败：{e}"))?;
            self.jobs().set_exit_code(job_id, code);
            self.job_log_output(job_id, &out).await;
            self.jobs().set_cancellable(job_id, true);
            if timed_out {
                return Err(format!(
                    "{TIMEOUT_MARK}批量停用扩展超过 {} 未结束，已按超时失败结算；\
                     Docker 无法中断 exec，容器内脚本可能仍在运行，建议重建运行环境。",
                    fmt_timeout(self.cfg.ext_batch_timeout)
                ));
            }
            if self.job_cancelled(job_id).await {
                return Err("已取消".into());
            }
            if code != 0 {
                return Err(format!(
                    "批量停用扩展失败（exit {code}）：{}",
                    labels.join("、")
                ));
            }
            self.job_note(job_id, &format!("已停用 {} 项", to_remove.len()))
                .await;
        }
        Ok(())
    }

    pub async fn update_runtime_extensions(
        self: &Arc<Self>,
        id: &str,
        selected: &[String],
        actor: &str,
        role: &str,
    ) -> Result<bool, SiteError> {
        let rt = self
            .db()
            .runtime_by_id(id)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("运行环境不存在：{id}")))?;
        if rt.kind != skiff_store::KIND_PHP {
            return Err(SiteError::Unavailable(
                "只有 PHP 运行环境支持扩展管理".into(),
            ));
        }
        let desired = runtime_catalog::normalize_extensions(selected);
        let current = runtime_catalog::split_extensions(&rt.extensions);
        if desired == current {
            return Ok(false);
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: "runtime.ext.apply".into(),
                target_type: app_jobs::TARGET_RUNTIME.into(),
                target_id: id.to_string(),
                title: format!("更新 {} 的 PHP 扩展", rt.name),
                params: serde_json::json!({"runtime_id": id, "ext_keys": desired}),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: String::new(),
                cancellable: true,
            })
            .map_err(site_error_from_job)?;
        let state = self.clone();
        let rid = id.to_string();
        let job_id = job.id;
        tokio::spawn(async move {
            state
                .run_runtime_extensions_job(&rid, &job_id, desired)
                .await;
        });
        Ok(true)
    }

    async fn run_runtime_extensions_job(
        &self,
        runtime_id: &str,
        job_id: &str,
        desired: Vec<String>,
    ) {
        let result = self.extensions_task(runtime_id, job_id, &desired).await;
        match result {
            Ok(()) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展集合可能部分生效，可重试");
                } else {
                    self.job_finish_ok(job_id, "扩展已更新，PHP-FPM 已重载")
                        .await;
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
            Err(err) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展集合可能部分生效，可重试");
                } else {
                    self.job_finish_err(job_id, &err).await;
                }
                // 扩展失败不改变容器可用性：状态回 running，错误留在任务里可重试。
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
        }
    }

    pub async fn install_extension(
        self: &Arc<Self>,
        id: &str,
        token: &str,
        actor: &str,
        role: &str,
    ) -> Result<bool, SiteError> {
        let rt = self.php_runtime_for_extension(id)?;
        let token = token.trim();
        if runtime_catalog::extension_install_script(token).is_none() {
            return Err(SiteError::BadRequest(format!("不支持安装扩展：{token}")));
        }
        if let Some(def) = runtime_catalog::php_extension(token) {
            if def.builtin {
                return Err(SiteError::BadRequest(format!(
                    "{} 为镜像内置扩展，无需安装",
                    runtime_catalog::extension_label(token)
                )));
            }
            let base = runtime_catalog::base_image_of(&rt.image);
            if let Some((code, reason)) =
                runtime_catalog::extension_block_reason(def, &rt.version, base)
            {
                return Err(SiteError::BadRequest(format!("{code}: {reason}")));
            }
        }
        let current = runtime_catalog::split_extensions(&rt.extensions);
        if current.iter().any(|k| k == token) {
            return Ok(false);
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: "runtime.ext.install".into(),
                target_type: app_jobs::TARGET_RUNTIME.into(),
                target_id: id.to_string(),
                title: format!(
                    "安装 PHP 扩展 {}（{}）",
                    runtime_catalog::extension_label(token),
                    rt.name
                ),
                params: serde_json::json!({
                    "runtime_id": id,
                    "ext_keys": [token],
                    "action": "install",
                }),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: String::new(),
                cancellable: true,
            })
            .map_err(site_error_from_job)?;
        let state = self.clone();
        let rid = id.to_string();
        let target = token.to_string();
        let job_id = job.id;
        tokio::spawn(async move {
            state
                .run_single_extension_job(&rid, &job_id, &target, true)
                .await;
        });
        Ok(true)
    }

    pub async fn uninstall_extension(
        self: &Arc<Self>,
        id: &str,
        token: &str,
        actor: &str,
        role: &str,
    ) -> Result<bool, SiteError> {
        let rt = self.php_runtime_for_extension(id)?;
        let token = token.trim();
        if runtime_catalog::php_extension(token).is_some_and(|e| e.builtin) {
            return Err(SiteError::BadRequest(format!(
                "{} 编译进镜像，不能卸载；如需关闭请修改 PHP 配置",
                runtime_catalog::extension_label(token)
            )));
        }
        let current = runtime_catalog::split_extensions(&rt.extensions);
        if !current.iter().any(|k| k == token) {
            return Ok(false);
        }
        if runtime_catalog::disable_script(token).is_none() {
            return Err(SiteError::BadRequest(format!("不支持卸载扩展：{token}")));
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: "runtime.ext.uninstall".into(),
                target_type: app_jobs::TARGET_RUNTIME.into(),
                target_id: id.to_string(),
                title: format!(
                    "卸载 PHP 扩展 {}（{}）",
                    runtime_catalog::extension_label(token),
                    rt.name
                ),
                params: serde_json::json!({
                    "runtime_id": id,
                    "ext_keys": [token],
                    "action": "uninstall",
                }),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: String::new(),
                cancellable: true,
            })
            .map_err(site_error_from_job)?;
        let state = self.clone();
        let rid = id.to_string();
        let target = token.to_string();
        let job_id = job.id;
        tokio::spawn(async move {
            state
                .run_single_extension_job(&rid, &job_id, &target, false)
                .await;
        });
        Ok(true)
    }

    pub async fn install_pecl_extension(
        self: &Arc<Self>,
        id: &str,
        name: &str,
        version: &str,
        actor: &str,
        role: &str,
    ) -> Result<bool, SiteError> {
        let token = runtime_catalog::pecl_token(name, version);
        if runtime_catalog::parse_pecl_token(&token).is_none() {
            return Err(SiteError::BadRequest(
                "PECL 扩展名只能包含小写字母、数字与下划线".into(),
            ));
        }
        self.install_extension(id, &token, actor, role).await
    }

    pub async fn apply_extension_selection(
        self: &Arc<Self>,
        id: &str,
        add: bool,
        keys: &[String],
        actor: &str,
        role: &str,
    ) -> Result<usize, SiteError> {
        let rt = self.php_runtime_for_extension(id)?;
        let current = runtime_catalog::split_extensions(&rt.extensions);
        let mut changed: Vec<String> = Vec::new();
        for raw in keys {
            let token = raw.trim();
            if token.is_empty() {
                continue;
            }
            if add {
                if runtime_catalog::extension_install_script(token).is_none() {
                    return Err(SiteError::BadRequest(format!("不支持安装扩展：{token}")));
                }
                if let Some(def) = runtime_catalog::php_extension(token) {
                    if def.builtin {
                        return Err(SiteError::BadRequest(format!(
                            "{} 为镜像内置扩展，无需安装",
                            runtime_catalog::extension_label(token)
                        )));
                    }
                    let base = runtime_catalog::base_image_of(&rt.image);
                    if let Some((code, reason)) =
                        runtime_catalog::extension_block_reason(def, &rt.version, base)
                    {
                        return Err(SiteError::BadRequest(format!("{code}: {reason}")));
                    }
                }
                if !current.iter().any(|k| k == token) && !changed.iter().any(|k| k == token) {
                    changed.push(token.to_string());
                }
            } else {
                if runtime_catalog::php_extension(token).is_some_and(|e| e.builtin) {
                    return Err(SiteError::BadRequest(format!(
                        "{} 编译进镜像，不能卸载；如需关闭请修改 PHP 配置",
                        runtime_catalog::extension_label(token)
                    )));
                }
                if runtime_catalog::disable_script(token).is_none() {
                    return Err(SiteError::BadRequest(format!("不支持卸载扩展：{token}")));
                }
                if current.iter().any(|k| k == token) && !changed.iter().any(|k| k == token) {
                    changed.push(token.to_string());
                }
            }
        }
        if changed.is_empty() {
            return Ok(0);
        }
        // 目标集合：安装=当前∪选择；卸载=当前−选择。交给同一个串行任务执行。
        let mut desired = current;
        if add {
            for key in &changed {
                if !desired.iter().any(|k| k == key) {
                    desired.push(key.clone());
                }
            }
            desired = runtime_catalog::normalize_extensions(&desired);
        } else {
            desired.retain(|k| !changed.iter().any(|c| c == k));
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: if add {
                    "runtime.ext.install".into()
                } else {
                    "runtime.ext.uninstall".into()
                },
                target_type: app_jobs::TARGET_RUNTIME.into(),
                target_id: id.to_string(),
                title: format!(
                    "{} {} 的 {} 项 PHP 扩展",
                    if add { "批量安装" } else { "批量卸载" },
                    rt.name,
                    changed.len()
                ),
                params: serde_json::json!({
                    "runtime_id": id,
                    "ext_keys": changed,
                    "action": if add { "install" } else { "uninstall" },
                }),
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: String::new(),
                cancellable: true,
            })
            .map_err(site_error_from_job)?;
        let state = self.clone();
        let rid = id.to_string();
        let targets = changed.clone();
        let job_id = job.id;
        tokio::spawn(async move {
            state
                .run_batch_extensions_job(&rid, &job_id, &desired, &targets)
                .await;
        });
        Ok(changed.len())
    }

    pub async fn retry_job(
        self: &Arc<Self>,
        id: &str,
        actor: &str,
        role: &str,
        ip: &str,
    ) -> Result<app_jobs::Job, SiteError> {
        let old = self
            .jobs()
            .get(id)
            .ok_or_else(|| SiteError::BadRequest(format!("任务不存在：{id}")))?;
        let runtime_id = old
            .params
            .get("runtime_id")
            .and_then(|v| v.as_str())
            .unwrap_or(old.target_id.as_str())
            .to_string();
        let ext_keys: Vec<String> = old
            .params
            .get("ext_keys")
            .and_then(|v| v.as_array())
            .map(|arr| {
                arr.iter()
                    .filter_map(|v| v.as_str().map(str::to_string))
                    .collect()
            })
            .unwrap_or_default();

        // 先算好执行计划：未知类型或运行环境已不存在时不插入重试行。
        let plan = match old.kind.as_str() {
            "runtime.install" => RetryPlan::Install,
            "web.install" => RetryPlan::WebInstall,
            "runtime.ext.apply" => RetryPlan::Apply(ext_keys),
            "runtime.ext.install" | "runtime.ext.uninstall" => {
                if self
                    .db()
                    .runtime_by_id(&runtime_id)
                    .map_err(|e| SiteError::Internal(e.to_string()))?
                    .is_none()
                {
                    return Err(SiteError::BadRequest(format!(
                        "运行环境不存在：{runtime_id}"
                    )));
                }
                let add = old
                    .params
                    .get("action")
                    .and_then(|v| v.as_str())
                    .map(|a| a == "install")
                    .unwrap_or(old.kind.ends_with(".install"));
                if ext_keys.is_empty() {
                    return Err(SiteError::BadRequest(
                        "原任务没有记录扩展集合，无法重试".into(),
                    ));
                }
                if ext_keys.len() == 1 {
                    // 单个扩展与正常提交一致，走单扩展执行器。
                    RetryPlan::Single {
                        token: ext_keys[0].clone(),
                        add,
                    }
                } else {
                    let rt = self
                        .db()
                        .runtime_by_id(&runtime_id)
                        .map_err(|e| SiteError::Internal(e.to_string()))?
                        .ok_or_else(|| {
                            SiteError::BadRequest(format!("运行环境不存在：{runtime_id}"))
                        })?;
                    // 目标集合与正常提交一致：安装=当前∪选择；卸载=当前−选择。
                    let mut desired = runtime_catalog::split_extensions(&rt.extensions);
                    if add {
                        for key in &ext_keys {
                            if !desired.iter().any(|k| k == key) {
                                desired.push(key.clone());
                            }
                        }
                        desired = runtime_catalog::normalize_extensions(&desired);
                    } else {
                        desired.retain(|k| !ext_keys.iter().any(|t| t == k));
                    }
                    RetryPlan::Batch {
                        desired,
                        targets: ext_keys,
                    }
                }
            }
            other => {
                return Err(SiteError::BadRequest(format!(
                    "任务类型 {other} 不支持重试（当前没有对应执行器）"
                )))
            }
        };

        let job = self
            .jobs()
            .retry(id, actor, role, ip)
            .map_err(site_error_from_job)?;
        let job_id = job.id.clone();
        let state = self.clone();
        match plan {
            RetryPlan::Install => {
                if let Err(e) = self
                    .db()
                    .set_runtime_status(&runtime_id, "running", "installing")
                {
                    tracing::warn!(runtime = %runtime_id, error = %e, "重试时写入运行环境状态失败");
                }
                tokio::spawn(async move {
                    state.run_runtime_install_job(&runtime_id, &job_id).await;
                });
            }
            RetryPlan::WebInstall => {
                tokio::spawn(async move {
                    state.run_web_env_install_job(&job_id).await;
                });
            }
            RetryPlan::Single { token, add } => {
                tokio::spawn(async move {
                    state
                        .run_single_extension_job(&runtime_id, &job_id, &token, add)
                        .await;
                });
            }
            RetryPlan::Apply(desired) => {
                tokio::spawn(async move {
                    state
                        .run_runtime_extensions_job(&runtime_id, &job_id, desired)
                        .await;
                });
            }
            RetryPlan::Batch { desired, targets } => {
                tokio::spawn(async move {
                    state
                        .run_batch_extensions_job(&runtime_id, &job_id, &desired, &targets)
                        .await;
                });
            }
        }
        Ok(job)
    }

    async fn run_batch_extensions_job(
        &self,
        runtime_id: &str,
        job_id: &str,
        desired: &[String],
        targets: &[String],
    ) {
        let result = self.extensions_task(runtime_id, job_id, desired).await;
        match result {
            Ok(()) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展集合可能部分生效，可重试");
                } else {
                    self.job_finish_ok(
                        job_id,
                        &format!(
                            "已应用 {} 项扩展变更（{}）；PHP-FPM 已重载",
                            targets.len(),
                            targets.join("、")
                        ),
                    )
                    .await;
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
            Err(err) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展集合可能部分生效，可重试");
                } else {
                    self.job_finish_err(job_id, &err).await;
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
        }
    }

    fn php_runtime_for_extension(&self, id: &str) -> Result<Runtime, SiteError> {
        let rt = self
            .db()
            .runtime_by_id(id)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("运行环境不存在：{id}")))?;
        if rt.kind != skiff_store::KIND_PHP {
            return Err(SiteError::Unavailable(
                "只有 PHP 运行环境支持扩展管理".into(),
            ));
        }
        Ok(rt)
    }

    async fn run_single_extension_job(
        &self,
        runtime_id: &str,
        job_id: &str,
        token: &str,
        add: bool,
    ) {
        let result = self
            .single_extension_task(runtime_id, job_id, token, add)
            .await;
        let label = runtime_catalog::extension_label(token);
        match result {
            Ok(()) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展状态可能未生效，请核对后重试");
                } else {
                    self.job_finish_ok(
                        job_id,
                        &format!(
                            "扩展 {label} {}，PHP-FPM 已重载",
                            if add { "已启用" } else { "已停用" }
                        ),
                    )
                    .await;
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
            Err(err) => {
                if self.job_cancelled(job_id).await {
                    self.jobs()
                        .finish_cancelled(job_id, "已取消，扩展状态可能未生效，请核对后重试");
                } else {
                    self.job_finish_err(job_id, &err).await;
                }
                if let Err(e) = self
                    .db()
                    .set_runtime_status(runtime_id, "running", "running")
                {
                    tracing::warn!(runtime = runtime_id, error = %e, "回写运行环境状态失败");
                }
            }
        }
    }

    async fn single_extension_task(
        &self,
        runtime_id: &str,
        job_id: &str,
        token: &str,
        add: bool,
    ) -> Result<(), String> {
        let rt = self
            .db()
            .runtime_by_id(runtime_id)
            .map_err(|e| e.to_string())?
            .ok_or_else(|| format!("运行环境不存在：{runtime_id}"))?;
        let label = runtime_catalog::extension_label(token);
        self.ensure_php_extension_installer(&self.site_settings())
            .map_err(|e| format!("准备本地扩展安装器失败：{e}"))?;
        let current = runtime_catalog::split_extensions(&rt.extensions);
        let container = runtime_container_name(&rt.kind, &rt.name);
        let exists = self
            .docker()
            .list_containers()
            .await
            .map_err(|e| format!("读取容器列表失败：{e}"))?
            .iter()
            .any(|c| c.name == container && c.state == "running");
        if !exists {
            return Err(format!(
                "PHP 容器未运行，无法热装扩展；请先安装/启动运行环境（{container}）"
            ));
        }
        let script = if add {
            runtime_catalog::extension_install_script(token)
                .ok_or_else(|| format!("扩展 {label} 没有可执行的安装脚本"))?
        } else {
            runtime_catalog::disable_script(token)
                .ok_or_else(|| format!("扩展 {label} 不支持卸载"))?
        };
        self.job_advance_blocking(
            job_id,
            if add { "安装扩展" } else { "卸载扩展" },
            15,
            &format!("{label}：{script}"),
        )
        .await;
        let (code, out, timed_out) = self
            .docker()
            .exec_capture_timeout(
                &container,
                vec!["sh".into(), "-lc".into(), script],
                self.cfg.ext_exec_timeout,
            )
            .await
            .map_err(|e| format!("{label} 执行失败：{e}"))?;
        self.jobs().set_exit_code(job_id, code);
        self.job_log_output(job_id, &out).await;
        // 脚本结束（无论成败）后重新允许取消。
        self.jobs().set_cancellable(job_id, true);
        if timed_out {
            return Err(format!(
                "{TIMEOUT_MARK}扩展 {label} 执行超过 {} 未结束，已按超时失败结算；\
                 Docker 无法中断 exec，容器内脚本可能仍在运行，重载或重建运行环境后重试即可——\
                 冷缓存要先拉整套构建工具链，慢链路上十几分钟属正常，重试会复用已下载的系统包。\
                 已采集输出尾部见任务日志。",
                fmt_timeout(self.cfg.ext_exec_timeout)
            ));
        }
        if self.job_cancelled(job_id).await {
            return Err("已取消".into());
        }
        if code != 0 {
            // 必须回传真实报错（pecl 常见缺依赖/版本不存在），不能只报「安装失败」。
            let lines: Vec<&str> = out.lines().filter(|l| !l.trim().is_empty()).collect();
            let start = lines.len().saturating_sub(20);
            let err_code = if add {
                runtime_catalog::pecl_failure_code(&out)
            } else {
                None
            };
            let prefix = match err_code {
                Some(c) => format!(
                    "{c}：PHP {} 下扩展 {label} 可能尚未就绪（PECL 滞后于新版 PHP）；可稍后重试或指定兼容版本。\n",
                    rt.version
                ),
                None => String::new(),
            };
            return Err(format!(
                "{prefix}扩展 {label} {}失败（exit {code}）：\n{}",
                if add { "安装" } else { "卸载" },
                lines[start..].join("\n")
            ));
        }
        self.job_advance(job_id, "重启 PHP 容器", 80, "重启容器以加载扩展变更")
            .await;
        self.docker_runtime_action(&container, Verb::Restart)
            .await
            .map_err(|e| format!("重启 PHP-FPM 失败：{e}"))?;
        let s = self.site_settings();
        self.secure_php_socket(&s, &rt.kind, &rt.name)
            .await
            .map_err(|e| format!("收紧 PHP socket 失败：{e}"))?;
        let mut next = current;
        if add {
            next.push(token.to_string());
        } else {
            next.retain(|k| k != token);
        }
        let joined = runtime_catalog::join_extensions(&next);
        self.db()
            .set_runtime_extensions(runtime_id, &joined)
            .map_err(|e| format!("写入扩展集合失败：{e}"))?;
        Ok(())
    }

    async fn extensions_task(
        &self,
        runtime_id: &str,
        job_id: &str,
        desired: &[String],
    ) -> Result<(), String> {
        let rt = self
            .db()
            .runtime_by_id(runtime_id)
            .map_err(|e| e.to_string())?
            .ok_or_else(|| format!("运行环境不存在：{runtime_id}"))?;
        self.ensure_php_extension_installer(&self.site_settings())
            .map_err(|e| format!("准备本地扩展安装器失败：{e}"))?;
        let current = runtime_catalog::split_extensions(&rt.extensions);
        let container = runtime_container_name(&rt.kind, &rt.name);
        let exists = self
            .docker()
            .list_containers()
            .await
            .map_err(|e| format!("读取容器列表失败：{e}"))?
            .iter()
            .any(|c| c.name == container);

        // 容器不存在时，先把期望集合落库，再走完整安装（安装阶段会重放扩展）。
        if !exists {
            self.job_advance(job_id, "准备重建", 10, "容器不存在，改为完整安装并重放扩展")
                .await;
            let joined = runtime_catalog::join_extensions(desired);
            self.db()
                .set_runtime_extensions(runtime_id, &joined)
                .map_err(|e| format!("写入扩展集合失败：{e}"))?;
            // 这里不预先抢安装锁：`install_runtime_task` 自己会 `try_begin`，
            // 先抢再立刻丢弃的守卫既没有互斥效果，还会让嵌套获取误判「正在安装」。
            return self.install_runtime_task(runtime_id, job_id).await;
        }

        self.job_advance(job_id, "应用扩展变更", 20, "对比扩展集合，执行启用/停用")
            .await;
        self.run_extension_scripts(job_id, &container, desired, &current, 20, 60)
            .await?;
        self.job_advance(job_id, "重启 PHP 容器", 85, "重启容器以加载扩展变更")
            .await;
        if self.job_cancelled(job_id).await {
            return Err("已取消".into());
        }
        self.docker_runtime_action(&container, Verb::Restart)
            .await
            .map_err(|e| format!("重启 PHP-FPM 失败：{e}"))?;
        let s = self.site_settings();
        self.secure_php_socket(&s, &rt.kind, &rt.name)
            .await
            .map_err(|e| format!("收紧 PHP socket 失败：{e}"))?;
        let joined = runtime_catalog::join_extensions(desired);
        self.db()
            .set_runtime_extensions(runtime_id, &joined)
            .map_err(|e| format!("写入扩展集合失败：{e}"))?;
        Ok(())
    }
}
