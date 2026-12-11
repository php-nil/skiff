//! 应用上下文（装配层）：`AppState` 与它的配置子集 `WebConfig`。
//!
//! 这里**不放路由、模板和中间件**：内核侧（`skiff::kernel` 的插件 UDS 服务）也要
//! 拿到 db / docker / policy，如果上下文住在 `web`，内核就被迫反向依赖表现层，
//! 既编译更重，也没法脱离 axum 单测。层序是 `app` → 下层，`web` → `app`。

pub mod actions;
pub mod admin_fs;
mod atomic;
mod audit;
pub mod auth;
pub mod catalog;
pub mod commands;
pub mod cursor;
pub mod db_async;
pub mod docker_daemon;
mod exec_ticket;
pub mod host;
pub mod jobs;
mod login_gate;
pub mod menu;
pub mod nginx;
pub mod panel_settings;
pub mod runtime_index;
pub mod sites;
pub mod tasks;
pub mod time_fmt;

use std::collections::{HashMap, HashSet};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{Duration, Instant};

use skiff_docker::{DockerService, Form, Policy, Tier};
use skiff_identity::{SessionLimits, SessionTokens};
use skiff_plugin::Supervisor;
use skiff_store::{Db, Role, User};
use tokio::sync::{Mutex, Semaphore};

use skiff_model::{Cidr, Permission, RoleExt, Scope, ScopeSet};

use exec_ticket::{consume_ticket, prune_tickets, ExecTicket, EXEC_TICKET_MAX, EXEC_TICKET_TTL};
use login_gate::{login_gate, note_failure, LoginAttempt};

/// Web 层需要的配置子集（由 `skiff` 主 crate 从 env > config.toml > 默认 构造）。
#[derive(Debug, Clone)]
pub struct WebConfig {
    pub data_dir: PathBuf,
    /// 站点/nginx/日志/证书/PHP socket 的宿主根（默认 `/www`）。
    pub web_root: PathBuf,
    /// 回收站保留天数（默认 30）：到期由内置任务 `trash-prune` 彻底删除。
    pub trash_retention_days: u32,
    /// 面板配置文件的落盘路径（设置页保存端口/前缀/TLS 时写这里）。
    pub config_path: PathBuf,
    /// 当前生效的监听地址（设置页只读展示 + 端口占用检测的排除项）。
    pub listen: SocketAddr,
    pub entry_prefix: String,
    /// 上一次入口前缀：重启后 24 小时内 GET 重定向到新前缀，避免改前缀把自己锁在外面。
    pub entry_prefix_previous: Option<String>,
    /// 本次启动是否启用 TLS（决定 Cookie 是否 `__Host-` + Secure）。
    pub tls_enabled: bool,
    pub tls_cert: Option<PathBuf>,
    pub tls_key: Option<PathBuf>,
    /// 兼容旧配置的明文开关：只用于 loopback 调试与「可信反代终止 TLS」。
    pub allow_insecure_http: bool,
    /// 浏览器直接走明文 HTTP（loopback 调试或显式关闭 TLS）：Cookie 降级为
    /// `skiff_dev_session`（无 `__Host-`、无 `Secure`），HttpOnly/SameSite 保持不变。
    pub dev_http: bool,
    pub trusted_proxies: Vec<Cidr>,
    /// 面板预期 Origin（WS 校验、TLS 重定向用）
    pub external_url: Option<String>,
    pub tier: Tier,
    pub form: Form,
    pub allow_unsigned: bool,
    pub allow_reduced_sandbox: bool,
    pub policy: Policy,
    pub session: SessionLimits,
    /// 登录并发上限（argon2 单次 ~70MB，默认 2）
    pub login_concurrency: usize,
    /// 单个 PHP 扩展安装/卸载一次 `docker exec` 的硬超时（默认 30 分钟）。
    /// 配置项 `ext_exec_timeout_secs` 或环境变量 `SKIFF_EXT_EXEC_TIMEOUT_SECS` 可覆盖。
    pub ext_exec_timeout: Duration,
    /// 批量扩展脚本（可触发多次编译）的硬超时（默认 60 分钟）。
    /// 配置项 `ext_batch_timeout_secs` 或环境变量 `SKIFF_EXT_BATCH_TIMEOUT_SECS` 可覆盖。
    pub ext_batch_timeout: Duration,
    /// 商店目录（Skiff-server P1 只读接入）。默认关闭。
    pub catalog: crate::catalog::CatalogSettings,
}

/// 装配层持有的三根服务句柄。
///
/// 这三个字段**私有**：上层（`web` / `core`）只应通过应用服务方法（`auth::login`
/// 等）与只读访问器取用，而不是随手 `state.db.audit(...)` 把存储层的细节漏进
/// 表现层与内核服务。`cfg` 是纯数据（不可变配置），保持公开。
pub struct AppState {
    db: Arc<Db>,
    docker: Arc<DockerService>,
    supervisor: Arc<Supervisor>,
    pub cfg: WebConfig,
    pub started_at: Instant,
    pub version: String,
    /// CSRF 派生密钥：持久化在 settings，重启后已发出的页面仍有效
    pub csrf_secret: String,
    login_limiter: Mutex<HashMap<String, LoginAttempt>>,
    login_semaphore: Semaphore,
    /// exec 单连票据（§6.2）：短 TTL、一次性、绑定会话与容器
    exec_tickets: Mutex<HashMap<String, ExecTicket>>,
    /// 正在作为 interop 目标执行的插件 id。
    ///
    /// 跨插件调用是**单层**的：A 调 B 期间，B 不能再发起 interop（否则 A→B→A
    /// 会无限递归）。这里用「进入/离开」标记，而不是调用栈深度计数——目标插件
    /// 并发处理两个请求时，任一请求尝试再调用都应当被拒。
    interop_busy: Mutex<HashSet<String>>,
    /// 按 `(kind,name)` 的运行环境安装互斥；第二个并发安装直接返回「正在安装」。
    runtime_installs: sites::InstallLocks,
    /// 任务中心：一次性异步作业（安装/拉镜像/Compose 等），事实源在 `jobs` 表。
    ///
    /// `Arc` 而不是独占：内核计划任务的执行体（`TaskService`）要用同一个服务提交
    /// `host.exec` 作业——作业路由缓存与中断收尾必须只有一份，不能各建一个。
    jobs: Arc<jobs::JobService>,
    /// 镜像版本元数据缓存：image_id → (读到的版本/None, 负缓存起点)。
    ///
    /// image_id 不可变：命中即 0 次 Docker API。inspect 失败做 60 秒负缓存，
    /// 避免每页重复打；容器重建换 image_id 自然失效。
    image_versions: Mutex<HashMap<String, (Option<String>, std::time::Instant)>>,
    /// 内核定时任务服务。`OnceLock` 而不是构造参数：`AppState::new` 被大量
    /// 测试直接使用，任务服务需要真实库与 Supervisor，由 `bootstrap` 显式初始化。
    tasks: std::sync::OnceLock<Arc<tasks::TaskService>>,
    /// 管理员侧文件服务（`skiff-fs` 的唯一接线点）。
    admin_fs: Arc<admin_fs::AdminFs>,
    /// 商店目录只读客户端（Skiff-server P1）：拉取/验签/缓存/防回滚。
    catalog: Arc<catalog::CatalogService>,
    /// 一次性提示（flash）：按会话保存，页面渲染一次即消费。
    ///
    /// 写操作完成后重定向到无参数地址，由下一次渲染从会话取走消息，
    /// 避免把操作结果塞进 `?notice=` / `?error=`（刷新重放、链接带脏数据）。
    flash: std::sync::Mutex<HashMap<String, (FlashMessage, Instant)>>,
    /// 站点守护巡检缓存的运行环境可用性：runtime_id → 最近一次判定。
    /// 页面据此显示维护原因；vhost 生成也读它，保证「已判定失联的站点」不再
    /// 生成指向容器地址的可用配置。用 std 锁：读写在同步渲染路径上，不跨 await。
    site_guard: std::sync::Mutex<HashMap<String, sites::RuntimeGuard>>,
    /// 插件鉴权快照（uid → 插件 id、id → grants）。
    ///
    /// 能力面每个请求都要「uid → 插件」与「插件 → 授权」两次查库，原先一次
    /// `fs/read` 会重复查 grants 三次。快照以 `Db::plugin_rev()` 为缓存键：
    /// 安装/升级/卸载/启停/授权变更都会推进版本号，因此不存在「忘了清缓存」
    /// 导致的旧授权长期生效；命中时只是一次读锁 + `Arc` 克隆。
    plugin_auth: std::sync::RwLock<PluginAuthSnapshot>,
}

/// 进程内只读的插件鉴权快照。
///
/// `rev = None` 表示尚未成功构建（下次访问重试）。`built_at` 是兜底 TTL：
/// `plugin_rev` 只覆盖**本进程**的写入；`skiff plugin install` 这类 CLI 命令是
/// 另一个进程直接写库，本进程看不到版本号变化，靠 TTL 最迟 5s 后重建。
#[derive(Default)]
struct PluginAuthSnapshot {
    rev: Option<u64>,
    by_id: HashMap<String, Arc<[skiff_store::Grant]>>,
    by_uid: HashMap<u32, String>,
    built_at: Option<std::time::Instant>,
}

/// 跨进程写入的兜底刷新间隔。本进程内授权变更仍然按 rev 立即失效。
const AUTH_SNAPSHOT_TTL: std::time::Duration = std::time::Duration::from_secs(5);

impl PluginAuthSnapshot {
    fn build(db: &Db, rev: u64) -> Option<Self> {
        // 构建失败时返回 None：调用方清空快照并置 `rev=None`，下个请求重试；
        // 期间能力面按「无授权」处理（fail closed），不会误放行。
        let list = db.list_plugins().ok()?;
        let mut by_id = HashMap::with_capacity(list.len());
        let mut by_uid = HashMap::with_capacity(list.len());
        for p in list {
            // 与旧的 `list_plugins().find(uid)` 保持同一口径：按 id 顺序先到先得。
            // （uid 是 200000..201000 的哈希槽位，理论上可能撞；此处不改变既有语义。）
            by_uid
                .entry(skiff_plugin::install::plugin_uid(&p.id))
                .or_insert_with(|| p.id.clone());
            by_id.insert(p.id, Arc::from(p.grants.into_boxed_slice()));
        }
        Some(Self {
            rev: Some(rev),
            by_id,
            by_uid,
            built_at: Some(std::time::Instant::now()),
        })
    }
}

/// flash 提示级别：只区分成功提示与失败原因，样式由页面统一渲染。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FlashKind {
    Notice,
    Error,
}

#[derive(Debug, Clone)]
pub struct FlashMessage {
    pub kind: FlashKind,
    pub text: String,
}

/// flash 的保存时长与条目上限：旧消息未取走会自动过期，避免内存常驻。
pub const FLASH_TTL: Duration = Duration::from_secs(600);
pub const FLASH_MAX_ENTRIES: usize = 512;

impl AppState {
    pub fn new(
        db: Arc<Db>,
        docker: Arc<DockerService>,
        supervisor: Arc<Supervisor>,
        cfg: WebConfig,
        csrf_secret: String,
        version: impl Into<String>,
    ) -> Arc<Self> {
        let permits = cfg.login_concurrency.max(1);
        let admin_fs = Arc::new(admin_fs::AdminFs::new(&cfg, Arc::clone(&db)));
        let jobs = Arc::new(jobs::JobService::new(Arc::clone(&db)));
        jobs.prune_quietly();
        // 商店目录只读客户端：未启用时它一次网络调用都不会发生。
        // 缓存落盘走同一份内核文件通道（`<data_dir>/catalog/` 是内核自己的缓存）。
        let catalog =
            catalog::CatalogService::new(cfg.catalog.clone(), &cfg.data_dir, Arc::clone(&admin_fs));
        // 目录刷新失败要落 `catalog.refresh` 审计；写失败只记日志，不影响拒绝语义。
        catalog.set_audit_db(Arc::clone(&db));
        Arc::new(Self {
            db,
            docker,
            supervisor,
            cfg,
            started_at: Instant::now(),
            version: version.into(),
            csrf_secret,
            login_limiter: Mutex::new(HashMap::new()),
            login_semaphore: Semaphore::new(permits),
            exec_tickets: Mutex::new(HashMap::new()),
            interop_busy: Mutex::new(HashSet::new()),
            runtime_installs: sites::InstallLocks::default(),
            jobs,
            image_versions: Mutex::new(HashMap::new()),
            tasks: std::sync::OnceLock::new(),
            admin_fs,
            catalog,
            flash: std::sync::Mutex::new(HashMap::new()),
            site_guard: std::sync::Mutex::new(HashMap::new()),
            plugin_auth: std::sync::RwLock::new(PluginAuthSnapshot::default()),
        })
    }

    /// 初始化内核任务服务：装载库内任务、种内置任务、起 tick 前调用一次。
    pub fn init_tasks(&self) -> Result<(), String> {
        let svc = tasks::TaskService::open(
            Arc::clone(&self.db),
            Arc::clone(&self.jobs),
            Arc::clone(&self.supervisor),
            self.cfg.web_root.clone(),
            self.cfg.data_dir.clone(),
            self.cfg.trash_retention_days,
        )?;
        self.tasks
            .set(svc)
            .map_err(|_| "任务服务已初始化".to_string())
    }

    /// 任务服务句柄。未初始化时返回 `None`（Web 写操作应回 503）。
    pub fn tasks(&self) -> Option<&Arc<tasks::TaskService>> {
        self.tasks.get()
    }

    /// 管理员侧文件服务（只读访问）。Web 文件管理页是它的唯一调用方。
    pub fn admin_fs(&self) -> &admin_fs::AdminFs {
        self.admin_fs.as_ref()
    }

    /// 商店目录只读客户端。同步方法，调用方必须放进 `spawn_blocking`。
    pub fn catalog(&self) -> &catalog::CatalogService {
        self.catalog.as_ref()
    }

    /// 文件服务句柄的可持有副本：同步文件调用要交给 `spawn_blocking`，
    /// 闭包必须 `'static`，不能借用 `&self`。
    pub fn admin_fs_arc(&self) -> Arc<admin_fs::AdminFs> {
        Arc::clone(&self.admin_fs)
    }

    /// 写入一条一次性提示。同一会话重复写入时后写覆盖先写（一个动作只留一条）。
    pub fn push_flash(&self, session_id: &str, kind: FlashKind, text: impl Into<String>) {
        let text = text.into();
        if text.trim().is_empty() {
            return;
        }
        let Ok(mut map) = self.flash.lock() else {
            return;
        };
        let now = Instant::now();
        map.retain(|_, (_, at)| now.duration_since(*at) < FLASH_TTL);
        if map.len() >= FLASH_MAX_ENTRIES {
            // 超限先丢最早一条；flash 是短命提示，不做复杂淘汰。
            if let Some(oldest) = map
                .iter()
                .min_by_key(|(_, (_, at))| *at)
                .map(|(k, _)| k.clone())
            {
                map.remove(&oldest);
            }
        }
        map.insert(session_id.to_string(), (FlashMessage { kind, text }, now));
    }

    /// 取走并消费当前会话的一次性提示；过期条目不返回。
    pub fn take_flash(&self, session_id: &str) -> Option<FlashMessage> {
        let Ok(mut map) = self.flash.lock() else {
            return None;
        };
        match map.remove(session_id) {
            Some((msg, at)) if at.elapsed() < FLASH_TTL => Some(msg),
            _ => None,
        }
    }

    /// 存储层句柄（只读访问）。上层要写审计/查插件记录时用这个入口，
    /// 而不是直接摸存储句柄——字段私有是刻意的：跨层直接调用存储 API
    /// 会让「谁负责这条业务规则」变得没有答案。
    pub fn db(&self) -> &Arc<Db> {
        &self.db
    }

    /// 审计写入的统一出口：同步写库；写失败时落盘兜底，绝不静默丢弃。
    ///
    /// 参数顺序与 `Db::audit` 完全一致，调用方只替换方法名，审计内容不变。
    /// 刻意保持同步：审计必须与业务操作同一次请求内落库，异步投递会引入
    /// 「队列满丢弃 / 崩溃丢尾部」，与审计不丢的目标冲突（见 `audit.rs` 模块注释）。
    pub fn audit_or_log(
        &self,
        actor: &str,
        ip: &str,
        action: &str,
        target: &str,
        result: &str,
        detail: &str,
    ) {
        if let Err(e) = self.db.audit(actor, ip, action, target, result, detail) {
            let entry = crate::audit::FallbackEntry {
                ts: crate::time_fmt::unix_now(),
                actor,
                ip,
                action,
                target,
                result,
                detail,
            };
            self.audit_fallback(&entry, &e);
        }
    }

    /// 写库失败后的同步兜底：追加到 `<数据根>/audit-fallback.jsonl` 并 fsync。
    fn audit_fallback(
        &self,
        entry: &crate::audit::FallbackEntry<'_>,
        db_error: &dyn std::fmt::Display,
    ) {
        match crate::audit::append_fallback(&self.cfg.data_dir, entry) {
            Ok(path) => tracing::error!(
                error = %db_error,
                path = %path.display(),
                actor = entry.actor,
                action = entry.action,
                target = entry.target,
                "审计写库失败，已追加到兜底文件"
            ),
            Err(e) => tracing::error!(
                error = %db_error,
                fallback_error = %e,
                actor = entry.actor,
                action = entry.action,
                target = entry.target,
                "审计写库与兜底落盘均失败，记录丢失"
            ),
        }
    }

    /// 任务中心句柄：提交、推进、日志、取消与重试都走它。
    pub fn jobs(&self) -> &jobs::JobService {
        &self.jobs
    }

    /// Web 服务安装进度：唯一事实源是任务中心最新一条 `web.install` 作业。
    ///
    /// 壳页与 `/ui/v1` 共用这一份快照；进程重启后由
    /// `JobService::new` 的中断收尾把遗留活跃作业结算为失败。
    pub fn web_install_progress(&self) -> sites::InstallProgress {
        let job = self
            .jobs
            .latest_for_target(jobs::TARGET_WEB_ENV, jobs::WEB_ENV_ID);
        sites::InstallProgress::from_job(job.as_ref())
    }

    /// Docker 服务句柄（只读访问）。
    pub fn docker(&self) -> &Arc<DockerService> {
        &self.docker
    }

    /// 插件进程监管器（只读访问）。
    pub fn supervisor(&self) -> &Arc<Supervisor> {
        &self.supervisor
    }

    /// 标记插件进入「作为 interop 目标执行」状态；返回 `false` 表示已在执行中
    /// （即出现了环或并发重入，调用方应拒绝）。
    pub async fn enter_interop(&self, id: &str) -> bool {
        self.interop_busy.lock().await.insert(id.to_string())
    }

    /// 离开 interop 目标状态。无论调用成功、失败还是超时都必须调用。
    pub async fn leave_interop(&self, id: &str) {
        self.interop_busy.lock().await.remove(id);
    }

    /// 插件当前是否正作为执行目标（interop 或任务执行中）。
    /// 调度能力面据此拒绝「插件来源的任务在执行时回调调度器」。
    pub async fn is_interop_busy(&self, id: &str) -> bool {
        self.interop_busy.lock().await.contains(id)
    }

    /// 签发 exec 单连票据：明文只返回这一次，库里存 sha256。
    pub async fn issue_exec_ticket(&self, session_id: &str, container_id: &str) -> (String, u64) {
        let token = skiff_identity::new_token();
        let key = skiff_identity::sha256_hex(&token);
        let now = Instant::now();
        let mut map = self.exec_tickets.lock().await;
        if map.len() >= EXEC_TICKET_MAX {
            prune_tickets(&mut map, now);
        }
        map.insert(
            key,
            ExecTicket {
                session_id: session_id.to_string(),
                container_id: container_id.to_string(),
                expires_at: now + EXEC_TICKET_TTL,
            },
        );
        (token, EXEC_TICKET_TTL.as_secs())
    }

    /// 核销 exec 单连票据（一次性）。
    pub async fn consume_exec_ticket(
        &self,
        ticket: &str,
        session_id: &str,
        container_id: &str,
    ) -> Result<(), &'static str> {
        let mut map = self.exec_tickets.lock().await;
        consume_ticket(&mut map, ticket, session_id, container_id, Instant::now())
    }

    pub fn dev_http(&self) -> bool {
        self.cfg.dev_http
    }

    pub fn cookie_name(&self) -> &'static str {
        skiff_identity::session_cookie_name(self.cfg.dev_http)
    }

    /// 登录限流：同 IP 5 次/5 分钟，超限封禁 5 分钟（§6.3）。
    pub async fn check_login_allowed(&self, ip: &str) -> Result<(), u64> {
        let mut map = self.login_limiter.lock().await;
        login_gate(&mut map, ip, Instant::now())
    }

    pub async fn record_login_failure(&self, ip: &str) {
        let mut map = self.login_limiter.lock().await;
        note_failure(&mut map, ip, Instant::now());
    }

    pub async fn reset_login_failures(&self, ip: &str) {
        self.login_limiter.lock().await.remove(ip);
    }

    /// CSRF 令牌由会话令牌派生：无需额外存储，改会话即失效。
    pub fn csrf_token(&self, session_token: &str) -> String {
        skiff_identity::sha256_hex(format!("{}:{}", self.csrf_secret, session_token))
    }

    pub fn new_session_tokens(&self) -> SessionTokens {
        SessionTokens::new()
    }

    /// 插件启停写路径：启用标记、状态位与审计一次完成。
    ///
    /// 进程启停仍由 `Supervisor` 负责（handler 在调用前已 `stop`），这里只收口写库，
    /// 避免 handler 分三步直接写 `plugins` 表。
    pub fn set_plugin_enabled(
        &self,
        id: &str,
        enable: bool,
        actor: &str,
        ip: &str,
    ) -> Result<(), String> {
        self.db
            .set_plugin_enabled_state(id, enable)
            .map_err(|e| e.to_string())?;
        if let Err(e) = self.db.audit(
            actor,
            ip,
            "plugin.toggle",
            id,
            "ok",
            &format!("enabled={enable}"),
        ) {
            tracing::error!(error = %e, "插件启停审计写入失败");
        }
        Ok(())
    }

    pub fn docker_unavailable_reason(&self) -> String {
        self.docker.unavailable_reason()
    }
}

/// `AppState` 实现插件能力面的宿主上下文。
///
/// 能力面（`skiff-plugin::capability`）住在插件 crate，但插件 crate 不能反向依赖
/// `skiff-app`（否则成环）。这里实现 trait，把「数据根在哪」「授了哪些权限」
/// 「审计往哪写」三件事交出去，能力面因此不碰数据库与状态装配。
impl AppState {
    /// 插件 id → 已授予权限。`None` = 插件不存在（或快照暂时构建失败）。
    pub fn plugin_auth_of(&self, plugin_id: &str) -> Option<Arc<[skiff_store::Grant]>> {
        let snap = self.auth_snapshot();
        snap.by_id.get(plugin_id).cloned()
    }

    /// peer uid → 插件 id + 已授予权限（能力面双重鉴权的第一道）。
    pub fn plugin_auth_by_uid(&self, uid: u32) -> Option<(String, Arc<[skiff_store::Grant]>)> {
        let snap = self.auth_snapshot();
        let id = snap.by_uid.get(&uid)?.clone();
        let grants = snap.by_id.get(&id).cloned().unwrap_or_default();
        Some((id, grants))
    }

    /// 取当前有效的鉴权快照；版本号变化时重建。
    ///
    /// 重建失败（读库失败）时清空快照：宁可本请求按「无授权」拒绝，也不能拿
    /// 旧授权继续放行；`rev = None` 让下一个请求重试。
    fn auth_snapshot(&self) -> std::sync::RwLockReadGuard<'_, PluginAuthSnapshot> {
        let rev = self.db.plugin_rev();
        let stale = |snap: &PluginAuthSnapshot| {
            // 版本不同（本进程写入）或超过 TTL（跨进程写入）都要重建。
            snap.rev != Some(rev)
                || snap
                    .built_at
                    .is_none_or(|t| t.elapsed() >= AUTH_SNAPSHOT_TTL)
        };
        let needs_build = {
            let snap = self.plugin_auth.read().unwrap_or_else(|e| e.into_inner());
            stale(&snap)
        };
        if needs_build {
            let mut snap = self.plugin_auth.write().unwrap_or_else(|e| e.into_inner());
            // 双重检查：并发请求里可能已有线程完成重建。
            if stale(&snap) {
                match PluginAuthSnapshot::build(&self.db, rev) {
                    Some(built) => *snap = built,
                    None => *snap = PluginAuthSnapshot::default(),
                }
            }
        }
        self.plugin_auth.read().unwrap_or_else(|e| e.into_inner())
    }
}

impl skiff_plugin::capability::CapabilityHost for AppState {
    fn data_dir(&self) -> &std::path::Path {
        &self.cfg.data_dir
    }

    fn plugin_grants(&self, plugin_id: &str) -> Arc<[skiff_store::Grant]> {
        self.plugin_auth_of(plugin_id).unwrap_or_default()
    }

    fn audit(
        &self,
        actor: &str,
        channel: &str,
        action: &str,
        target: &str,
        result: &str,
        detail: &str,
    ) {
        // 审计写失败不阻断能力调用，但必须落盘兜底：调用方已按能力结果返回，
        // 不能因为存储抖动让同一次操作既成功又无记录。
        if let Err(e) = self
            .db
            .audit(actor, channel, action, target, result, detail)
        {
            let entry = crate::audit::FallbackEntry {
                ts: crate::time_fmt::unix_now(),
                actor,
                ip: channel,
                action,
                target,
                result,
                detail,
            };
            self.audit_fallback(&entry, &e);
        }
    }
}

/// 已认证请求的上下文。
#[derive(Debug, Clone)]
pub struct CurrentUser {
    pub user: User,
    pub session_id: String,
    /// 明文会话令牌（仅用于派生 CSRF；不落库、不进日志）
    pub session_token: String,
    /// API Token 的 scope 集（§6.1）。`None` = 会话认证，不受 scope 收窄；
    /// `Some` = Bearer API Token，权限 = 角色权限 ∩ scope。
    pub scopes: Option<ScopeSet>,
}

impl CurrentUser {
    pub fn role(&self) -> Role {
        self.user.role
    }
    pub fn is_admin(&self) -> bool {
        self.role().is_admin()
    }
    /// 角色→权限判定：查 `skiff_model::Permission` 这张唯一的矩阵。
    ///
    /// 判定层（`skiff_policy::Policy::check`）、UI 层（按钮显隐）、路由层
    /// （`AdminUser` 提取器）都走这一个入口，避免同一规则写在三处。
    pub fn can(&self, perm: Permission) -> bool {
        self.role().can(perm)
    }
    pub fn must_change_password(&self) -> bool {
        self.user.must_change_password
    }
    /// 是否具备某个 API scope。会话认证恒为 true（角色限制另由 `policy.check` 负责）。
    pub fn allows_scope(&self, scope: Scope) -> bool {
        match &self.scopes {
            None => true,
            Some(set) => set.allows(scope),
        }
    }
}

/// 客户端真实 IP / scheme（可信代理命中后才采信 `X-Forwarded-*`）。
#[derive(Debug, Clone)]
pub struct ClientInfo {
    pub ip: String,
    pub scheme: String,
    pub forwarded_ignored: bool,
}

impl Default for ClientInfo {
    fn default() -> Self {
        Self {
            ip: "unknown".into(),
            scheme: "http".into(),
            forwarded_ignored: true,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 鉴权快照以 `plugin_rev` 为键：授权变化后重建必须拿到新集合。
    #[test]
    fn auth_snapshot_rebuilds_after_grant_change() {
        let db = Db::open_in_memory().unwrap();
        let mut p = skiff_store::PluginRecord {
            id: "com.example.auth".into(),
            name: "Auth".into(),
            version: "0.1.0".into(),
            api: "1.0".into(),
            key_id: String::new(),
            manifest: "{}".into(),
            enabled: true,
            status: "installed".into(),
            status_detail: String::new(),
            active_version: "0.1.0".into(),
            installed_at: 0,
            grants: vec![skiff_store::Grant::perm("fs:read")],
        };
        db.upsert_plugin(&p).unwrap();
        let rev = db.plugin_rev();
        let snap = PluginAuthSnapshot::build(&db, rev).unwrap();
        assert_eq!(snap.by_id[&p.id].len(), 1);
        assert_eq!(snap.by_uid[&skiff_plugin::install::plugin_uid(&p.id)], p.id);

        p.grants.clear();
        db.upsert_plugin(&p).unwrap();
        assert_ne!(db.plugin_rev(), rev, "授权写入必须推进版本号");
        let snap = PluginAuthSnapshot::build(&db, db.plugin_rev()).unwrap();
        assert!(snap.by_id[&p.id].is_empty(), "撤销后的快照不得残留旧授权");
    }
}
