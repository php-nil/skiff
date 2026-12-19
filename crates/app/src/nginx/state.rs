//! `AppState` 的 nginx 入口：状态、配置视图、主配置/参数保存、日志与模块。

use super::*;

impl AppState {
    /// 在 nginx 容器内对**候选主配置**执行 `nginx -t`，返回 (退出码, 合并输出)。
    ///
    /// 执行上限见 [`NGINX_TEST_TIMEOUT`]：校验属于请求路径（保存主配置/站点 vhost），
    /// 必须明显短于 web 层 30 秒请求超时，超时后才能走到候选文件清理与回滚分支。
    pub(crate) async fn nginx_test_candidate(
        &self,
        container_main: &str,
    ) -> Result<(i64, String), SiteError> {
        let (code, out, timed_out) = self
            .docker()
            .exec_capture_timeout(
                NGINX_CONTAINER,
                vec![
                    "nginx".into(),
                    "-t".into(),
                    "-c".into(),
                    container_main.to_string(),
                ],
                NGINX_TEST_TIMEOUT,
            )
            .await
            .map_err(|e| SiteError::Unavailable(format!("执行 nginx -t 失败：{e}")))?;
        if timed_out {
            // Docker 没有 kill exec 的接口：只能停止等待，容器内进程可能仍在跑。
            return Err(SiteError::Unavailable(format!(
                "nginx -t 超过 {} 秒未返回（容器内校验进程可能仍在运行）",
                NGINX_TEST_TIMEOUT.as_secs()
            )));
        }
        Ok((code, out))
    }

    async fn nginx_container(&self) -> Result<(String, String, String), SiteError> {
        if !self.docker().available() {
            return Err(SiteError::Unavailable(format!(
                "Docker 不可用：{}",
                self.docker_unavailable_reason()
            )));
        }
        let rows = self
            .docker()
            .list_containers()
            .await
            .map_err(|e| SiteError::Unavailable(format!("读取容器列表失败：{e}")))?;
        let c = rows
            .iter()
            .find(|c| c.name == NGINX_CONTAINER)
            .ok_or_else(|| SiteError::Unavailable("nginx 运行环境未安装".into()))?;
        Ok((c.id.clone(), c.state.clone(), c.status.clone()))
    }

    /// 校验、替换并按 reload 优先激活 nginx；返回 `nginx -t` 的告警行（无告警为空）。
    ///
    /// 与站点 vhost 保存同一条激活口径（`activate_nginx_locked`）：运行中优先平滑
    /// reload 并以 worker PID 换代自证生效，reload 失败或 worker 未换代才回退整容器
    /// 重启，避免保存一次主配置/性能参数让现网所有站点短暂断连。候选校验、落盘与
    /// 激活全程持有 `nginx_write_lock`，不与站点 vhost/证书写入交错。
    async fn apply_nginx_main(
        &self,
        s: &SiteSettings,
        content: &str,
    ) -> Result<Vec<String>, SiteError> {
        let _guard = crate::sites::nginx_write_lock().lock().await;
        let candidate = s.nginx_main_conf().with_extension("conf.candidate");
        self.admin_fs()
            .write_kernel(&candidate, content.as_bytes())
            .map_err(|e| SiteError::Internal(format!("写入候选配置失败：{e}")))?;
        // 校验超时或请求取消时也会清理候选文件，不必依赖各分支手写删除。
        let _candidate = CandidateFile {
            path: candidate.clone(),
            fs: self.admin_fs_arc(),
        };
        let container_candidate = s.container_path(&candidate);
        let (code, out) = self.nginx_test_candidate(&container_candidate).await?;
        if code != 0 {
            let original = std::fs::read_to_string(s.nginx_main_conf()).unwrap_or_default();
            let diff = diff_summary(&original, content, 6);
            return Err(SiteError::Conflict(format!(
                "nginx -t 未通过（{}）：{}；已回滚未替换；差异：{}",
                container_candidate,
                error_line(&out),
                diff
            )));
        }
        let original = match std::fs::read(s.nginx_main_conf()) {
            Ok(bytes) => Some(bytes),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => {
                return Err(SiteError::Internal(format!(
                    "读取 nginx 主配置失败，未替换：{e}"
                )))
            }
        };
        // 发布同样经内核通道：内容已通过 `nginx -t`，这里做一次原子替换并留审计。
        self.admin_fs()
            .write_kernel(&s.nginx_main_conf(), content.as_bytes())
            .map_err(|e| SiteError::Internal(format!("替换主配置失败：{e}")))?;
        match self.activate_nginx_locked().await {
            Ok(NginxActivation::Reloaded) => {}
            Ok(NginxActivation::Restarted) => {
                // 回退重启：返回成功不代表 nginx 仍在运行，配置里的
                // `worker_rlimit_nofile` 超出容器硬限制等错误会让 master 启动后立即退出。
                // 短暂启动窗口后核对容器状态，避免「页面提示已保存、实际站点全挂」。
                tokio::time::sleep(std::time::Duration::from_millis(300)).await;
                let env = self.site_env_status().await;
                if env.installed && env.nginx_state != "running" {
                    let restored = self.restore_nginx_main_and_restart(s, &original).await;
                    return Err(SiteError::Unavailable(rollback_message(
                        restored,
                        original.is_some(),
                        &format!("nginx 未能保持运行（当前状态 {}）", env.nginx_state),
                    )));
                }
            }
            Err(e) => {
                let restored = self.restore_nginx_main_and_restart(s, &original).await;
                return Err(SiteError::Unavailable(rollback_message(
                    restored,
                    original.is_some(),
                    &format!("重载 nginx 失败：{e}"),
                )));
            }
        }
        let stamp = chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
        if let Err(e) = self.db().set_setting(NGINX_LAST_RELOAD_KEY, &stamp) {
            tracing::warn!(error = %e, "记录 nginx 最近重载时间失败");
        }
        Ok(test_warnings(&out))
    }

    /// 激活失败后的回滚：写回原主配置并尽力重启拉起；返回是否成功恢复。
    async fn restore_nginx_main_and_restart(
        &self,
        s: &SiteSettings,
        original: &Option<Vec<u8>>,
    ) -> bool {
        let Some(bytes) = original else {
            return false;
        };
        match self.admin_fs().write_kernel(&s.nginx_main_conf(), bytes) {
            Ok(()) => {
                if let Err(re) = self.restart_nginx_locked().await {
                    tracing::error!(error = %re, "回滚后重启 nginx 失败");
                }
                true
            }
            Err(we) => {
                tracing::error!(error = %we, "回滚 nginx 主配置写入失败");
                false
            }
        }
    }

    pub async fn nginx_status(&self) -> NginxStatusView {
        let s = self.site_settings();
        let main = s.nginx_main_conf();
        let conf_has_stub = main
            .is_file()
            .then(|| std::fs::read_to_string(&main).ok())
            .flatten()
            .map(|t| t.contains("stub_status;"))
            .unwrap_or(false);
        let last_reload = self
            .db()
            .get_setting(NGINX_LAST_RELOAD_KEY)
            .ok()
            .flatten()
            .unwrap_or_default();
        let mut v = NginxStatusView {
            available: false,
            reason: String::new(),
            container_state: "missing".into(),
            version: String::new(),
            config_test: String::new(),
            uptime: String::new(),
            last_reload,
            probe_url: STUB_URL.into(),
            probe_error: String::new(),
            conf_path: main.display().to_string(),
            conf_has_stub,
            active: None,
            accepts: None,
            handled: None,
            requests: None,
            reading: None,
            writing: None,
            waiting: None,
            stub_reason: String::new(),
        };
        match self.nginx_container().await {
            Ok((_id, state, status)) => {
                v.available = true;
                v.container_state = state;
                v.uptime = status;
            }
            Err(e) => {
                v.reason = e.to_string();
                return v;
            }
        }
        if let Ok((_, out)) = self
            .docker()
            .exec_capture(NGINX_CONTAINER, vec!["nginx".into(), "-v".into()])
            .await
        {
            v.version = out
                .trim()
                .trim_start_matches("nginx version:")
                .trim()
                .to_string();
        }
        if let Ok((code, out)) = self
            .docker()
            .exec_capture(NGINX_CONTAINER, vec!["nginx".into(), "-t".into()])
            .await
        {
            v.config_test = if code == 0 {
                let warnings = test_warnings(&out);
                if warnings.is_empty() {
                    "配置校验通过".into()
                } else {
                    format!(
                        "配置校验通过（{} 条告警：{}）",
                        warnings.len(),
                        warnings.join("；")
                    )
                }
            } else {
                format!("配置校验失败：{}", error_line(&out))
            };
        } else {
            v.config_test = "无法执行 nginx -t（容器不可执行）".into();
        }

        // 探测顺序：宿主 TCP（host 网络，最可靠）→ 容器内 resty → wget/curl。
        let mut attempts: Vec<String> = Vec::new();
        let mut out: Result<String, ()> = match probe_stub_host() {
            Ok(body) => Ok(body),
            Err(e) => {
                attempts.push(format!("宿主 TCP {STUB_ADDR}：{e}"));
                match self
                    .docker()
                    .exec_capture(NGINX_CONTAINER, probe_stub_resty_args())
                    .await
                {
                    Ok((0, text)) if text.contains("active connections") => Ok(text),
                    Ok((_, text)) => {
                        attempts.push(format!("容器内 resty：{}", error_line(&text)));
                        Err(())
                    }
                    Err(e) => {
                        attempts.push(format!("容器内 resty 不可用：{e}"));
                        Err(())
                    }
                }
            }
        };
        if out.is_err() {
            let mut fallback: Option<String> = None;
            for tool in [
                vec!["wget", "-qO-", "--timeout=3", STUB_URL],
                vec!["curl", "-fsS", "--max-time", "3", STUB_URL],
            ] {
                match self
                    .docker()
                    .exec_capture(
                        NGINX_CONTAINER,
                        tool.iter().map(|s| s.to_string()).collect(),
                    )
                    .await
                {
                    Ok((0, text)) if text.contains("active connections") => {
                        fallback = Some(text);
                        break;
                    }
                    Ok((_, text)) => attempts.push(format!("{}：{}", tool[0], error_line(&text))),
                    Err(e) => attempts.push(format!("{} 不可用：{e}", tool[0])),
                }
            }
            if let Some(text) = fallback {
                out = Ok(text);
            }
        }
        match out {
            Ok(text) => match parse_stub_status(&text) {
                Some((a, ac, h, r, rd, wr, wt)) => {
                    v.active = Some(a);
                    v.accepts = Some(ac);
                    v.handled = Some(h);
                    v.requests = Some(r);
                    v.reading = Some(rd);
                    v.writing = Some(wr);
                    v.waiting = Some(wt);
                }
                None => {
                    v.stub_reason =
                        "stub_status 返回内容无法解析（可能未加载 ngx_http_stub_status_module）"
                            .into();
                }
            },
            Err(()) => {
                let mut detail = attempts.join("；");
                if !v.conf_has_stub {
                    detail.push_str(&format!(
                        "；内核主配置 {} 未包含 stub_status 段（容器可能仍在使用镜像默认 nginx.conf）",
                        v.conf_path
                    ));
                }
                v.stub_reason = format!("{STUB_URL} 不可得：{detail}");
                v.probe_error = detail;
            }
        }
        v
    }

    pub async fn nginx_config_view(&self) -> Result<NginxConfigView, SiteError> {
        let s = self.site_settings();
        ensure_nginx_main_conf(self.admin_fs(), &s, self.db())
            .map_err(|e| SiteError::Internal(format!("写入 nginx 主配置失败：{e}")))?;
        let params = self.nginx_params();
        let main_content = std::fs::read_to_string(s.nginx_main_conf()).unwrap_or_default();
        let include_path = s.conf_dir.join("10-skiff-sites.conf");
        let include_content = std::fs::read_to_string(&include_path).unwrap_or_default();
        let mut sites = Vec::new();
        let list = self
            .db()
            .list_sites()
            .map_err(|e| SiteError::Internal(e.to_string()))?;
        for site in list {
            let dir = std::path::PathBuf::from(&site.root_dir);
            let conf = s.vhost_file(&dir, &site.domain);
            let disabled = s.vhost_disabled(&dir, &site.domain);
            let (path, content) = if conf.is_file() {
                (
                    conf.clone(),
                    std::fs::read_to_string(&conf).unwrap_or_default(),
                )
            } else if disabled.is_file() {
                (
                    disabled.clone(),
                    std::fs::read_to_string(&disabled).unwrap_or_default(),
                )
            } else {
                (conf.clone(), String::new())
            };
            sites.push(NginxSiteConfView {
                domain: site.domain,
                path: path.display().to_string(),
                content,
            });
        }
        Ok(NginxConfigView {
            main_path: s.nginx_main_conf().display().to_string(),
            main_content,
            include_path: include_path.display().to_string(),
            include_content,
            sites,
            params,
        })
    }

    pub fn nginx_params(&self) -> NginxParams {
        self.db()
            .get_setting(NGINX_PARAMS_KEY)
            .ok()
            .flatten()
            .map(|raw| NginxParams::from_json(&raw))
            .unwrap_or_default()
    }

    /// 保存主配置；返回 `nginx -t` 的告警行（无告警为空）。
    pub async fn save_nginx_main(&self, content: &str) -> Result<Vec<String>, SiteError> {
        if content.trim().is_empty() {
            return Err(SiteError::BadRequest("主配置不能为空".into()));
        }
        let s = self.site_settings();
        self.apply_nginx_main(&s, content).await
    }

    /// 保存性能参数：先落库再应用，应用失败时把库回滚到旧值，避免「配置已换、页面仍显示旧参数」。
    ///
    /// 返回 `nginx -t` 的告警行（无告警为空）。
    pub async fn save_nginx_params(&self, params: &NginxParams) -> Result<Vec<String>, SiteError> {
        params.validate()?;
        let s = self.site_settings();
        let previous = self.db().get_setting(NGINX_PARAMS_KEY).ok().flatten();
        self.db()
            .set_setting(NGINX_PARAMS_KEY, &params.to_json())
            .map_err(|e| SiteError::Internal(format!("保存 nginx 参数失败：{e}")))?;
        match self
            .apply_nginx_main(&s, &render_main_nginx_conf(params))
            .await
        {
            Ok(warnings) => Ok(warnings),
            Err(e) => {
                let rollback = previous.unwrap_or_else(|| NginxParams::default().to_json());
                if let Err(re) = self.db().set_setting(NGINX_PARAMS_KEY, &rollback) {
                    tracing::error!(error = %re, "nginx 参数回滚写入失败");
                }
                Err(e)
            }
        }
    }

    /// 按条件读取日志尾部。
    ///
    /// `loaded == false` 时只返回空视图，**不触碰任何文件**；加载后按类型、
    /// 关键字、级别/状态码过滤，单次最多从尾部反向读 [`LOG_TAIL_BYTES`]。
    pub fn nginx_logs(&self, q: &NginxLogQuery) -> NginxLogView {
        let s = self.site_settings();
        let kind = if q.kind == "error" { "error" } else { "access" }.to_string();
        let page_lines = q.page_lines.clamp(50, 500);
        let mut v = NginxLogView {
            loaded: q.loaded,
            kind: kind.clone(),
            keyword: q.keyword.clone(),
            level: nginx_level_label(&q.level).to_string(),
            status: q.status.trim().to_string(),
            page_lines,
            offset: q.offset,
            next_offset: q.offset.saturating_add(page_lines),
            rows: Vec::new(),
            path: String::new(),
            reason: String::new(),
            scanned_lines: 0,
            scanned_bytes: 0,
            scanned_text: bytes_text(0),
            file_bytes: 0,
            file_text: bytes_text(0),
            truncated: false,
            has_more: false,
            status_counts: Vec::new(),
        };
        if !q.loaded {
            return v;
        }

        let error_path = s.global_log_dir().join("nginx-error.log");
        let files: Vec<PathBuf> = if kind == "error" {
            vec![error_path.clone()]
        } else {
            let mut paths = Vec::new();
            let global = s.global_log_dir().join("nginx-access.log");
            if global.is_file() {
                paths.push(global);
            }
            let sites = self.db().list_sites().unwrap_or_default();
            for site in &sites {
                let p = s.log_file(&PathBuf::from(&site.root_dir), LogKind::Access);
                if p.is_file() {
                    paths.push(p);
                }
            }
            // 按修改时间从新到旧，优先取最近写入的日志文件。
            paths.sort_by(|a, b| {
                let ma = a.metadata().and_then(|m| m.modified()).ok();
                let mb = b.metadata().and_then(|m| m.modified()).ok();
                mb.cmp(&ma)
            });
            paths
        };
        if kind == "access" && files.is_empty() {
            v.path = format!("{}（未发现访问日志文件）", s.global_log_dir().display());
            v.reason = format!(
                "暂无可读访问日志；已检查全局日志目录 {} 与各站点 log/ 目录",
                s.global_log_dir().display()
            );
            return v;
        }

        let mut errors: Vec<String> = Vec::new();
        let mut scanned: Vec<String> = Vec::new();
        let mut budget = LOG_TAIL_BYTES;
        for path in &files {
            if budget == 0 {
                v.truncated = true;
                break;
            }
            match read_tail_chunk(path, budget) {
                Ok(chunk) => {
                    v.file_bytes = v.file_bytes.saturating_add(chunk.file_bytes);
                    v.scanned_bytes = v.scanned_bytes.saturating_add(chunk.scanned_bytes);
                    v.scanned_lines = v.scanned_lines.saturating_add(chunk.lines.len() as u64);
                    v.truncated |= chunk.truncated;
                    budget = budget.saturating_sub(chunk.scanned_bytes as usize);
                    scanned.extend(chunk.lines);
                }
                Err(e) => errors.push(e),
            }
        }
        v.scanned_text = bytes_text(v.scanned_bytes);
        v.file_text = bytes_text(v.file_bytes);
        if kind == "access" {
            v.path = if files.len() > 1 {
                format!(
                    "{} 个访问日志文件（全局 + 站点，按修改时间从新到旧）",
                    files.len()
                )
            } else {
                files[0].display().to_string()
            };
        } else {
            v.path = error_path.display().to_string();
        }
        if errors.len() == files.len() {
            v.reason = errors.join("；");
            return v;
        }

        let kw = v.keyword.trim().to_ascii_lowercase();
        let level = v.level.clone();
        let status = v.status.clone();
        let mut matching: Vec<String> = Vec::new();
        for line in scanned {
            if !kw.is_empty() && !line.to_ascii_lowercase().contains(&kw) {
                continue;
            }
            if kind == "error" && !matches_level(&line, &level) {
                continue;
            }
            if kind == "access" && !status_matches(&line, &status) {
                continue;
            }
            matching.push(line);
        }
        v.has_more = matching.len() > v.offset.saturating_add(page_lines);
        v.rows = matching
            .into_iter()
            .skip(v.offset)
            .take(page_lines)
            .collect();
        if kind == "access" {
            v.status_counts = status_buckets(&v.rows);
        }
        v
    }

    pub async fn nginx_modules(&self) -> NginxModuleView {
        let mut v = NginxModuleView {
            available: false,
            reason: String::new(),
            version: String::new(),
            configure_args: Vec::new(),
            modules: Vec::new(),
        };
        if let Err(e) = self.nginx_container().await {
            v.reason = e.to_string();
            return v;
        }
        match self
            .docker()
            .exec_capture(NGINX_CONTAINER, vec!["nginx".into(), "-V".into()])
            .await
        {
            Ok((_code, out)) => {
                v.available = true;
                for line in out.lines() {
                    if let Some(rest) = line.trim().strip_prefix("nginx version:") {
                        v.version = rest.trim().to_string();
                    }
                    if let Some((_, args)) = line.split_once("configure arguments:") {
                        v.configure_args = args
                            .split("--")
                            .map(|s| format!("--{}", s.trim()))
                            .filter(|s| s != "--")
                            .collect();
                        v.modules = v
                            .configure_args
                            .iter()
                            .filter(|a| {
                                a.starts_with("--with-http_")
                                    || a.starts_with("--with-stream")
                                    || a.starts_with("--add-module")
                            })
                            .cloned()
                            .collect();
                    }
                }
                if v.configure_args.is_empty() {
                    v.reason = "nginx -V 输出里没有 configure arguments".into();
                }
            }
            Err(e) => v.reason = format!("无法执行 nginx -V：{e}"),
        }
        v
    }
}
