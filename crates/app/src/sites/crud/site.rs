//! 站点对象生命周期：建站/删除、域名别名、启停、默认站、日志与目录浏览。

use super::*;
use crate::admin_fs::AdminFs;
use crate::AppState;

impl AppState {
    pub async fn create_site(&self, req: NewSite) -> Result<Site, SiteError> {
        let domain =
            validate_domain(&req.domain).map_err(|e| SiteError::at(SiteField::Domain, e))?;
        let site_type = validate_site_type(&req.site_type)?;
        // 别名先做语法与去重校验，再查库冲突；拒绝与主域名重复。
        let aliases = normalize_site_aliases(&domain, &req.aliases)
            .map_err(|e| SiteError::at(SiteField::Aliases, e))?;
        let s = self.site_settings();
        let env = self.site_env_status().await;
        if !env.docker_available || !env.installed || env.nginx_state != "running" {
            return Err(SiteError::Unavailable(
                "Web 服务（OpenResty）未就绪：请先在「网站 → 运行环境」安装/启动 Web 服务".into(),
            ));
        }

        // 类型专属校验。允许 PHP / Node.js / Rust 运行环境；Go 未接入，如实拒绝。
        let mut runtime_id = None;
        let mut runtime_kind = String::new();
        let mut runtime_version = String::new();
        let mut runtime_port = None;
        let mut proxy_target = None;
        let mut proxy_websocket = false;
        match site_type {
            TYPE_RUNTIME => {
                let rid = req
                    .runtime_id
                    .as_deref()
                    .map(str::trim)
                    .filter(|v| !v.is_empty())
                    .ok_or_else(|| {
                        SiteError::at(
                            SiteField::RuntimeId,
                            SiteError::BadRequest("请选择运行环境".into()),
                        )
                    })?;
                let rt = self
                    .db()
                    .runtime_by_id(rid)
                    .map_err(|e| SiteError::Internal(e.to_string()))?
                    .ok_or_else(|| {
                        SiteError::at(
                            SiteField::RuntimeId,
                            SiteError::Unavailable(format!("运行环境不存在：{rid}")),
                        )
                    })?;
                if !runtime_catalog::is_implemented(&rt.kind) {
                    return Err(SiteError::at(
                        SiteField::RuntimeId,
                        SiteError::Unavailable(format!(
                            "{} 运行环境尚未接入，当前版本不能创建该类站点",
                            rt.kind
                        )),
                    ));
                }
                if rt.desired_state != "running" || rt.last_status != "running" {
                    return Err(SiteError::at(
                        SiteField::RuntimeId,
                        SiteError::Unavailable(format!(
                            "语言运行环境 {} 当前未运行，请先在「运行环境」页启动",
                            rt.version
                        )),
                    ));
                }
                if rt.kind == skiff_store::KIND_PHP {
                    let socket = rt.socket_path.as_deref().ok_or_else(|| {
                        SiteError::at(
                            SiteField::RuntimeId,
                            SiteError::Unavailable("运行环境缺少 socket 路径，请先重新安装".into()),
                        )
                    })?;
                    if !Path::new(socket).exists() {
                        return Err(SiteError::at(
                            SiteField::RuntimeId,
                            SiteError::Unavailable(format!(
                                "PHP socket 未就绪：{socket}（请检查 FPM 是否已启动）"
                            )),
                        ));
                    }
                } else if rt.port.is_none() {
                    return Err(SiteError::at(
                        SiteField::RuntimeId,
                        SiteError::Unavailable("运行环境缺少固定端口，请先重新安装".into()),
                    ));
                }
                runtime_kind = rt.kind.clone();
                runtime_version = rt.version.clone();
                runtime_port = rt.port;
                runtime_id = Some(rid.to_string());
            }
            TYPE_PROXY => {
                let target = validate_proxy_target(&req.proxy_target)
                    .map_err(|e| SiteError::at(SiteField::ProxyTarget, e))?;
                let authority = target
                    .split_once("://")
                    .map(|(_, r)| r)
                    .unwrap_or("")
                    .split('/')
                    .next()
                    .unwrap_or("");
                let host = authority.split(':').next().unwrap_or("");
                if host.eq_ignore_ascii_case(&domain)
                    || aliases.iter().any(|a| a.eq_ignore_ascii_case(host))
                {
                    return Err(SiteError::at(
                        SiteField::ProxyTarget,
                        SiteError::BadRequest("上游地址不能指向站点自身，否则会形成回环".into()),
                    ));
                }
                proxy_target = Some(target);
                proxy_websocket = req.proxy_websocket;
            }
            _ => {}
        }

        let db = self.db();
        if db
            .site_by_domain(&domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .is_some()
        {
            return Err(SiteError::at(
                SiteField::Domain,
                SiteError::Conflict(format!("站点已存在：{domain}")),
            ));
        }
        for alias in &aliases {
            if db
                .site_by_domain(alias)
                .map_err(|e| SiteError::Internal(e.to_string()))?
                .is_some()
            {
                return Err(SiteError::at(
                    SiteField::Aliases,
                    SiteError::Conflict(format!("域名已被站点使用：{alias}")),
                ));
            }
            if let Some(owner) = db
                .alias_owner(alias)
                .map_err(|e| SiteError::Internal(e.to_string()))?
            {
                return Err(SiteError::at(
                    SiteField::Aliases,
                    SiteError::Conflict(format!("域名已作为 {owner} 的别名存在：{alias}")),
                ));
            }
        }
        let root = match req
            .root_dir
            .as_deref()
            .map(str::trim)
            .filter(|v| !v.is_empty())
        {
            Some(raw) => {
                let normalized = normalize_dir(raw);
                // 站点目录必须直接挂在 sites/ 下一层：主配置用 `sites/*/conf/*.conf`
                // 通配加载，深层目录不会被扫到，因此在这里直接拒绝。
                let path = Path::new(&normalized);
                if !is_absolute(&normalized)
                    || !within(&normalized, &s.sites_dir.display().to_string())
                    || path.parent() != Some(s.sites_dir.as_path())
                {
                    return Err(SiteError::at(
                        SiteField::RootDir,
                        SiteError::BadRequest(format!(
                            "站点目录必须是 {} 下的一级子目录",
                            s.sites_dir.display()
                        )),
                    ));
                }
                PathBuf::from(normalized)
            }
            None => s.sites_dir.join(&domain),
        };
        // 一站一目录：log/、ssl/、conf/ 必建；index/ 只属于 runtime/static。
        for dir in [
            &root,
            &site_log_dir(&root),
            &site_ssl_dir(&root),
            &site_conf_dir(&root),
        ] {
            self.admin_fs()
                .ensure_dir_kernel(dir)
                .map_err(|e| SiteError::Internal(format!("创建 {} 失败：{e}", dir.display())))?;
        }
        match site_type {
            TYPE_RUNTIME => {
                self.admin_fs()
                    .ensure_dir_kernel(&site_index_dir(&root))
                    .map_err(|e| SiteError::Internal(format!("创建站点文档根失败：{e}")))?;
                // 按运行环境类型给初始文件：只有 PHP 写 index.php 探针；Node.js / Rust
                // 的代码固定在环境 `app/`，站点目录保持为空，不再写脚手架。
                for (rel, content) in
                    runtime_site_default_files(&runtime_kind, &runtime_version, runtime_port)
                {
                    let file = site_index_dir(&root).join(rel);
                    if let Some(parent) = file.parent() {
                        self.admin_fs().ensure_dir_kernel(parent).map_err(|e| {
                            SiteError::Internal(format!("创建 {} 失败：{e}", parent.display()))
                        })?;
                    }
                    if !file.exists() {
                        self.admin_fs()
                            .write_kernel(&file, content.as_bytes())
                            .map_err(|e| {
                                SiteError::Internal(format!("写入 {} 失败：{e}", file.display()))
                            })?;
                    }
                }
            }
            TYPE_STATIC => {
                self.admin_fs()
                    .ensure_dir_kernel(&site_index_dir(&root))
                    .map_err(|e| SiteError::Internal(format!("创建站点文档根失败：{e}")))?;
                let index = site_index_dir(&root).join("index.html");
                if !index.exists() {
                    self.admin_fs()
                        .write_kernel(&index, default_probe_html().as_bytes())
                        .map_err(|e| SiteError::Internal(format!("写入 index.html 失败：{e}")))?;
                }
            }
            _ => {}
        }
        // 文档根统一归属站点身份：宿主 FTP 与容器内 PHP 都以同一 uid 写这棵树。
        align_site_index_owner(&site_index_dir(&root));

        let site = db
            .create_site(&StoreNewSite {
                domain: domain.clone(),
                root_dir: root.display().to_string(),
                site_type: site_type.into(),
                runtime_id,
                proxy_target,
                proxy_websocket,
            })
            .map_err(|e| SiteError::Conflict(format!("保存站点失败：{e}")))?;
        if let Err(e) = db.add_site_aliases(&domain, &aliases) {
            // 别名写失败时把站点行一起撤回，避免半成品。
            if let Err(re) = db.delete_site(&domain) {
                tracing::error!(site = %domain, error = %re, "回滚站点行失败");
            }
            return Err(SiteError::Conflict(format!("保存站点别名失败：{e}")));
        }

        // 保证公共配置（默认站投影 + 兜底站 + 站点 include 入口）齐备。
        let rollback = |conf: &Path| {
            if let Err(e) = self.db().delete_site(&domain) {
                tracing::error!(site = %domain, error = %e, "回滚站点行失败");
            }
            remove_quietly(self.admin_fs(), conf);
        };
        if let Err(e) = self.write_default_vhost(&s) {
            rollback(&s.vhost_file(&root, &domain));
            return Err(SiteError::Internal(format!("写入公共配置失败：{e}")));
        }
        let vhost = match self.render_vhost_for(&s, &site, &aliases, None) {
            Ok(v) => v,
            Err(e) => {
                rollback(&s.vhost_file(&root, &domain));
                return Err(e);
            }
        };
        let conf = s.vhost_file(&root, &domain);
        if let Err(e) = self.admin_fs().write_kernel(&conf, vhost.as_bytes()) {
            rollback(&conf);
            return Err(SiteError::Internal(format!("写入 vhost 失败：{e}")));
        }
        // 新站上线同样「校验 → reload 优先」：直接重启容器会让既有站点在重启窗口内
        // 连接被拒（实测首个 curl 即 `Failed to connect`），建一个站不该影响其它站。
        if let Err(e) = self.validate_nginx().await {
            rollback(&conf);
            return Err(e);
        }
        if let Err(e) = self.activate_nginx().await {
            rollback(&conf);
            if let Err(re) = self.restart_nginx().await {
                tracing::error!(error = %re, "回滚后重启 nginx 失败，现网可能仍加载失败配置");
            }
            return Err(e);
        }
        Ok(site)
    }

    pub fn site_aliases(&self, domain: &str) -> Vec<String> {
        self.db().site_aliases(domain).unwrap_or_default()
    }

    pub async fn add_site_alias(&self, domain: &str, raw: &str) -> Result<String, SiteError> {
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let alias = validate_domain(raw)?;
        if alias == site.domain {
            return Err(SiteError::BadRequest("别名不能与主域名相同".into()));
        }
        let previous = self.site_aliases(&site.domain);
        if previous.contains(&alias) {
            return Err(SiteError::Conflict(format!("别名已存在：{alias}")));
        }
        let db = self.db();
        if db
            .site_by_domain(&alias)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .is_some()
        {
            return Err(SiteError::Conflict(format!("域名已被站点使用：{alias}")));
        }
        if let Some(owner) = db
            .alias_owner(&alias)
            .map_err(|e| SiteError::Internal(e.to_string()))?
        {
            return Err(SiteError::Conflict(format!(
                "域名已作为 {owner} 的别名存在：{alias}"
            )));
        }
        db.add_site_aliases(&site.domain, std::slice::from_ref(&alias))
            .map_err(|e| SiteError::Conflict(format!("保存别名失败：{e}")))?;
        self.apply_site_aliases(&site, &previous).await?;
        Ok(alias)
    }

    pub async fn remove_site_alias(&self, domain: &str, raw: &str) -> Result<String, SiteError> {
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let alias = validate_domain(raw)?;
        if alias == site.domain {
            return Err(SiteError::BadRequest("主域名不能作为别名删除".into()));
        }
        let previous = self.site_aliases(&site.domain);
        if !previous.contains(&alias) {
            return Err(SiteError::BadRequest(format!("别名不存在：{alias}")));
        }
        self.db()
            .remove_site_alias(&site.domain, &alias)
            .map_err(|e| SiteError::Internal(format!("删除别名失败：{e}")))?;
        self.apply_site_aliases(&site, &previous).await?;
        Ok(alias)
    }

    pub async fn set_site_running(&self, domain: &str, running: bool) -> Result<(), SiteError> {
        let s = self.site_settings();
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let site_dir = PathBuf::from(&site.root_dir);
        let conf = s.vhost_file(&site_dir, domain);
        let disabled = s.vhost_disabled(&site_dir, domain);
        if running && site.site_type == TYPE_RUNTIME {
            // 运行环境站点不能在环境停着时假装启动。PHP 还要求 FPM socket 存在；
            // Rust 是「独立进程 + 固定端口」，只看最后状态，不能套 PHP 的 socket 条件。
            let rid = site
                .runtime_id
                .as_deref()
                .ok_or_else(|| SiteError::BadRequest("运行环境站点未绑定运行环境".into()))?;
            let rt = self
                .db()
                .runtime_by_id(rid)
                .map_err(|e| SiteError::Internal(e.to_string()))?
                .ok_or_else(|| SiteError::Unavailable(format!("运行环境不存在：{rid}")))?;
            ensure_runtime_ready_for_start(&rt)?;
        }
        let mut activated = false;
        if running {
            // 先把即将被 include 的配置（停止态是 .conf.disabled）做一次隔离校验，
            // 非法内容绝不进入线上 include，避免启动即把全局 nginx 带入 crash-loop。
            let target = if conf.exists() {
                conf.clone()
            } else if disabled.exists() {
                disabled.clone()
            } else {
                return Err(SiteError::Internal(
                    "站点配置缺失：请重新安装运行环境以重建 vhost".into(),
                ));
            };
            let content = std::fs::read_to_string(&target)
                .map_err(|e| SiteError::Internal(format!("读取站点配置失败：{e}")))?;
            self.validate_site_vhost_content(&s, domain, &content, &content)
                .await
                .map_err(|e| SiteError::Conflict(format!("拒绝启动：站点配置未通过校验（{e}）")))?;
            if !conf.exists() && disabled.exists() {
                self.admin_fs()
                    .rename_kernel(&disabled, &conf)
                    .map_err(|e| SiteError::Internal(format!("启用配置失败：{e}")))?;
                activated = true;
            }
            // 再跑一次完整的线上 include 校验：单站合法但多站 conflict 也要拦。
            if let Err(e) = self.validate_nginx().await {
                if activated {
                    if let Err(re) = self.admin_fs().rename_kernel(&conf, &disabled) {
                        tracing::error!(error = %re, "回滚站点配置重命名失败");
                    }
                }
                return Err(SiteError::Conflict(format!(
                    "拒绝启动：站点配置未通过全局 nginx -t（{e}）"
                )));
            }
            if let Err(e) = self.activate_nginx().await {
                if activated {
                    if let Err(re) = self.admin_fs().rename_kernel(&conf, &disabled) {
                        tracing::error!(error = %re, "回滚站点配置重命名失败");
                    }
                    if let Err(re) = self.restart_nginx().await {
                        tracing::error!(error = %re, "回滚后重载 nginx 失败");
                    }
                }
                return Err(SiteError::Unavailable(format!("启动站点失败：{e}")));
            }
            tokio::time::sleep(std::time::Duration::from_millis(300)).await;
            let env = self.site_env_status().await;
            if env.installed && env.nginx_state != "running" {
                if activated {
                    if let Err(re) = self.admin_fs().rename_kernel(&conf, &disabled) {
                        tracing::error!(error = %re, "回滚站点配置重命名失败");
                    }
                    if let Err(re) = self.restart_nginx().await {
                        tracing::error!(error = %re, "回滚后重载 nginx 失败");
                    }
                }
                return Err(SiteError::Unavailable(format!(
                    "启动站点失败：nginx 未能保持运行（当前状态 {}）",
                    env.nginx_state
                )));
            }
        } else if conf.exists() {
            self.admin_fs()
                .rename_kernel(&conf, &disabled)
                .map_err(|e| SiteError::Internal(format!("停用配置失败：{e}")))?;
            // 与启动分支对称：reload 失败必须把 vhost 恢复回去，否则数据库仍记
            // running、磁盘上却已停用，之后任何一次 nginx 重启站点都会消失。
            if let Err(e) = self.activate_nginx().await {
                if let Err(re) = self.admin_fs().rename_kernel(&disabled, &conf) {
                    tracing::error!(error = %re, "回滚站点停用失败");
                } else if let Err(re) = self.restart_nginx().await {
                    tracing::error!(error = %re, "回滚后重载 nginx 失败");
                }
                return Err(SiteError::Unavailable(format!("停用站点失败：{e}")));
            }
        }
        self.db()
            .set_site_status(&site.domain, if running { "running" } else { "stopped" })
            .map_err(|e| SiteError::Internal(e.to_string()))?;
        Ok(())
    }

    pub async fn set_default_site(&self, domain: &str, enabled: bool) -> Result<(), SiteError> {
        let s = self.site_settings();
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        if enabled && site.status != "running" {
            return Err(SiteError::BadRequest(
                "站点已停止，请先启动再设为默认".into(),
            ));
        }
        if !enabled && !site.is_default {
            return Ok(());
        }
        let prev = self
            .db()
            .default_site()
            .map_err(|e| SiteError::Internal(e.to_string()))?;

        self.db()
            .set_site_default(domain, enabled)
            .map_err(|e| SiteError::Internal(e.to_string()))?;

        let applied = if enabled {
            self.write_default_conf(&s, &site).await
        } else {
            self.remove_default_conf(&s).await
        };
        if let Err(e) = applied {
            // 库已切换但文件/reload 没跟上：按切换前的默认站点回滚库，再让 conf
            // 重新与库对齐。reload 本身失败时 nginx 仍在跑旧配置，所以不需要再 reload。
            let restored = match prev.as_ref() {
                Some(prev) => self.db().set_site_default(&prev.domain, true),
                None => self.db().set_site_default(domain, false),
            };
            if let Err(re) = restored {
                tracing::error!(error = %re, "回滚默认站点库状态失败");
            }
            if let Err(re) = self.sync_default_conf(&s) {
                tracing::error!(error = %re, "回滚默认站点配置失败");
            }
            return Err(e);
        }
        Ok(())
    }

    async fn write_default_conf(&self, s: &SiteSettings, site: &Site) -> Result<(), SiteError> {
        let fs = self.admin_fs();
        fs.ensure_dir_kernel(&s.conf_dir)
            .map_err(|e| SiteError::Internal(format!("创建配置目录失败：{e}")))?;
        // 兜底站与站点 include 入口都是内核生成的投影文件：内容一致就不写，
        // 与 `sync_default_conf` 共用同一口径（同一个 `write_if_changed_kernel`）。
        fs.write_if_changed_kernel(
            &s.conf_dir.join(FALLBACK_CONF),
            FALLBACK_VHOST.as_bytes(),
            0o644,
        )
        .map_err(|e| SiteError::Internal(format!("写入兜底配置失败：{e}")))?;
        fs.write_if_changed_kernel(
            &s.conf_dir.join(SITES_INCLUDE_CONF),
            s.sites_include_conf().as_bytes(),
            0o644,
        )
        .map_err(|e| SiteError::Internal(format!("写入站点 include 失败：{e}")))?;
        let tls = self.site_tls(s, site);
        let content = self.render_default_vhost_for(s, site, tls.as_ref())?;
        // 原子替换 + 内容一致不写：写到一半失败时旧 conf 仍在，不会让 nginx
        // 读到半截配置；内容没变则不产生多余审计、也不刷 mtime。
        fs.write_if_changed_kernel(&s.conf_dir.join(DEFAULT_CONF), content.as_bytes(), 0o644)
            .map_err(|e| SiteError::Internal(format!("写入默认站点配置失败：{e}")))?;
        self.activate_nginx().await
    }

    async fn remove_default_conf(&self, s: &SiteSettings) -> Result<(), SiteError> {
        let conf = s.conf_dir.join(DEFAULT_CONF);
        if conf.exists() {
            self.admin_fs()
                .remove_kernel(&conf)
                .map_err(|e| SiteError::Internal(format!("删除默认站点配置失败：{e}")))?;
        }
        self.activate_nginx().await
    }

    pub fn site_delete_stats(&self, domain: &str) -> Result<SiteDeleteStats, SiteError> {
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let (dir_bytes, file_count) = dir_usage(Path::new(&site.root_dir));
        let source = format!("site:{}", site.domain);
        let task_count = self
            .db()
            .scheduled_tasks()
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .iter()
            .filter(|t| t.source == source)
            .count();
        let (runtime_name, runtime_kind) = if site.site_type == TYPE_RUNTIME {
            site.runtime_id
                .as_deref()
                .and_then(|rid| self.db().runtime_by_id(rid).ok().flatten())
                .map(|rt| (rt.name, rt.kind))
                .unwrap_or_default()
        } else {
            (String::new(), String::new())
        };
        Ok(SiteDeleteStats {
            dir_bytes,
            file_count,
            task_count,
            runtime_name,
            runtime_kind,
        })
    }

    pub async fn delete_site(&self, domain: &str) -> Result<(), SiteError> {
        let s = self.site_settings();
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        // 站点目录删除后不可恢复，先读出待级联清理由任务；此前用
        // `unwrap_or_default()` 会把「读库失败」当成「没有任务」而静默漏清理。
        let stale_tasks: Vec<String> = if self.tasks().is_some() {
            let source = format!("site:{}", site.domain);
            self.db()
                .scheduled_tasks()
                .map_err(|e| SiteError::Internal(e.to_string()))?
                .into_iter()
                .filter(|t| t.source == source)
                .map(|t| t.id)
                .collect()
        } else {
            Vec::new()
        };
        // 删除默认站点时连同默认 conf 一起删，不能留下指向已删目录的 vhost。
        if site.is_default {
            let p = s.conf_dir.join(DEFAULT_CONF);
            if p.exists() {
                self.admin_fs()
                    .remove_kernel(&p)
                    .map_err(|e| SiteError::Internal(format!("删除默认站点配置失败：{e}")))?;
            }
        }
        // 整站目录一次性删除：index/log/ssl/conf 随站点一起消失。
        // 用 canonical 路径比对（而不是字符串 `/` 前缀），既挡住任意路径删除，
        // 也保证开发机 Windows 路径下同样生效；站点目录本身不允许等于 sites/。
        let root = PathBuf::from(&site.root_dir);
        let sites_root = s
            .sites_dir
            .canonicalize()
            .unwrap_or_else(|_| s.sites_dir.clone());
        let root_canon = root.canonicalize().unwrap_or_else(|_| root.clone());
        if root.exists() && root_canon != sites_root && within_root(&sites_root, &root_canon) {
            self.admin_fs().remove_tree_kernel(&root).map_err(|e| {
                SiteError::Internal(format!("删除站点目录 {} 失败：{e}", root.display()))
            })?;
        }
        if let Err(e) = self.activate_nginx().await {
            tracing::warn!(error = %e, "删除站点后重载 nginx 失败");
        }
        self.db()
            .delete_site(&site.domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?;
        // 级联清理站点定时任务：否则 `builtin:site-backup:<域名>` 会留成指向已不存在
        // 站点的孤儿任务。站点备份是内核种入的 `builtin:` 任务，普通删除入口会被
        // 内置保护拒绝，这里必须走级联删除（仍经任务服务，保证调度器内存与库一致）。
        if let Some(tasks) = self.tasks() {
            for id in stale_tasks {
                if let Err(e) = tasks.delete_task_cascade(&id).await {
                    tracing::warn!(task = %id, error = %e, "删除站点后清理定时任务失败");
                }
            }
        }
        Ok(())
    }

    pub fn site_logs(
        &self,
        domain: &str,
        tail: usize,
        keyword: &str,
    ) -> Result<(String, String), SiteError> {
        let s = self.site_settings();
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let site_dir = PathBuf::from(&site.root_dir);
        let read = |kind: LogKind| -> String {
            let p = s.log_file(&site_dir, kind);
            match read_log(&p, tail, keyword) {
                Ok(t) if t.is_empty() && !keyword.trim().is_empty() => {
                    format!("（没有匹配「{}」的日志行）", keyword.trim())
                }
                Ok(t) if t.is_empty() => "（暂无日志）".into(),
                Ok(t) => t,
                Err(e) => format!("（读取 {} 失败：{e}）", p.display()),
            }
        };
        Ok((read(LogKind::Access), read(LogKind::Error)))
    }

    pub fn site_dir_listing(&self, domain: &str, rel: &str) -> Result<SiteDirListing, SiteError> {
        let site = self
            .db()
            .site_by_domain(domain)
            .map_err(|e| SiteError::Internal(e.to_string()))?
            .ok_or_else(|| SiteError::BadRequest(format!("站点不存在：{domain}")))?;
        let site_dir = PathBuf::from(&site.root_dir);
        // 「站点根目录」只授权 `index/`：log/ 与 ssl/ 绝不能被目录浏览/文件能力读到。
        let root = site_index_dir(&site_dir);
        let rel_clean = rel.trim().trim_matches('/');
        if rel_clean.split('/').any(|seg| seg == "..") {
            return Err(SiteError::BadRequest("目录不能包含 ..".into()));
        }
        let target = if rel_clean.is_empty() {
            root.clone()
        } else {
            root.join(rel_clean)
        };
        // canonical 比较同时挡住 `..` 与符号链接逃逸。
        let site_canon = site_dir
            .canonicalize()
            .map_err(|e| SiteError::Internal(format!("解析站点目录失败：{e}")))?;
        let root_canon = root
            .canonicalize()
            .map_err(|e| SiteError::Internal(format!("站点缺少 index/ 目录：{e}")))?;
        if !within_root(&site_canon, &root_canon) {
            return Err(SiteError::BadRequest(
                "站点根目录（index/）超出站点目录".into(),
            ));
        }
        // `index/` 本身若是指向 log/ 或 ssl/ 的符号链接，同样拒绝。
        for (dir, label) in [
            (site_log_dir(&site_dir), "log/"),
            (site_ssl_dir(&site_dir), "ssl/"),
        ] {
            if let Ok(canon) = dir.canonicalize() {
                if within_root(&canon, &root_canon) {
                    return Err(SiteError::BadRequest(format!("站点根目录不能指向 {label}")));
                }
            }
        }
        let target_canon = target
            .canonicalize()
            .map_err(|e| SiteError::BadRequest(format!("目录不存在：{e}")))?;
        if !within_root(&root_canon, &target_canon) {
            return Err(SiteError::BadRequest("目录超出站点根目录（index/）".into()));
        }
        if !target.is_dir() {
            return Err(SiteError::BadRequest("目标不是目录".into()));
        }
        let mut entries = Vec::new();
        let rd = std::fs::read_dir(&target)
            .map_err(|e| SiteError::Internal(format!("读取目录失败：{e}")))?;
        for entry in rd.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            let Ok(meta) = std::fs::symlink_metadata(entry.path()) else {
                continue;
            };
            let is_dir = meta.is_dir();
            let child_rel = if rel_clean.is_empty() {
                name.clone()
            } else {
                format!("{rel_clean}/{name}")
            };
            let modified = meta
                .modified()
                .ok()
                .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                .map(|d| d.as_secs() as i64)
                .unwrap_or(0);
            entries.push(SiteDirEntry {
                name,
                rel: child_rel,
                is_dir,
                size: if is_dir { 0 } else { meta.len() },
                modified,
            });
        }
        entries.sort_by(|a, b| {
            b.is_dir
                .cmp(&a.is_dir)
                .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
        });
        let parent = rel_clean
            .rsplit_once('/')
            .map(|(p, _)| p.to_string())
            .unwrap_or_default();
        Ok(SiteDirListing {
            at_root: rel_clean.is_empty(),
            rel: rel_clean.to_string(),
            parent,
            entries,
        })
    }

    pub async fn probe_site(&self, domain: &str) -> Result<(u16, String), String> {
        let s = self.site_settings();
        let host = domain.to_string();
        let port = s.port;
        tokio::task::spawn_blocking(move || {
            use std::io::{Read, Write};
            let addr = format!("127.0.0.1:{port}");
            let mut stream = std::net::TcpStream::connect(&addr)
                .map_err(|e| format!("连接 {addr} 失败：{e}"))?;
            stream
                .set_read_timeout(Some(std::time::Duration::from_secs(5)))
                .ok();
            let req = format!("GET / HTTP/1.0\r\nHost: {host}\r\nConnection: close\r\n\r\n");
            stream
                .write_all(req.as_bytes())
                .map_err(|e| format!("发送请求失败：{e}"))?;
            let mut buf = Vec::new();
            // 只取响应头部窗口做预览；此前 read_to_end 无上限，
            // 站点根放一个大文件时点一次探针就会吃满内核内存。
            stream
                .take(64 * 1024)
                .read_to_end(&mut buf)
                .map_err(|e| format!("读取响应失败：{e}"))?;
            let text = String::from_utf8_lossy(&buf).to_string();
            let code = text
                .lines()
                .next()
                .and_then(|l| l.split_whitespace().nth(1))
                .and_then(|c| c.parse::<u16>().ok())
                .unwrap_or(0);
            let preview: String = text.chars().take(400).collect();
            Ok((code, preview))
        })
        .await
        .map_err(|e| format!("探针任务失败：{e}"))?
    }
}
