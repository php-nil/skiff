//! 站点领域类型：日志种类、步骤状态、运行环境作业、错误与目录条目。

use super::*;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LogKind {
    Access,
    Error,
}

impl LogKind {
    pub fn as_str(self) -> &'static str {
        match self {
            LogKind::Access => "access",
            LogKind::Error => "error",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum StepState {
    Pending,
    Running,
    Ok,
    Failed,
}

impl StepState {
    pub fn as_str(self) -> &'static str {
        match self {
            StepState::Pending => "pending",
            StepState::Running => "running",
            StepState::Ok => "ok",
            StepState::Failed => "failed",
        }
    }
}

/// 运行环境后台任务的状态（列表与抽屉共用）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RuntimeJobState {
    /// 已创建，等待执行。
    Queued,
    /// 执行中（`step` 说明当前阶段）。
    Running,
    Done,
    Failed,
}

impl RuntimeJobState {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Queued => "queued",
            Self::Running => "running",
            Self::Done => "done",
            Self::Failed => "failed",
        }
    }

    pub fn active(self) -> bool {
        matches!(self, Self::Queued | Self::Running)
    }
}

/// 单个运行环境的异步任务：安装 / 扩展变更。
///
/// 这是任务中心作业在运行环境页上的**投影**：事实源是 `jobs` / `job_logs` 表，
/// 投影只为保持列表与抽屉既有轮询契约（`runtime_job` / `runtime_jobs_snapshot`）。
#[derive(Debug, Clone)]
pub struct RuntimeJob {
    pub runtime_id: String,
    /// install / extensions
    pub kind: String,
    /// 本次任务涉及的扩展 token（批量时多个）；安装/扩展任务用于 UI 高亮。
    pub ext_keys: Vec<String>,
    pub state: RuntimeJobState,
    /// 当前阶段（排队 / 拉镜像 / 创建容器 / 启动 / 安装扩展 / …）。
    pub step: String,
    pub progress: u8,
    pub error: String,
    pub logs: Vec<String>,
    pub started_at: i64,
    pub updated_at: i64,
}

impl RuntimeJob {
    pub fn active(&self) -> bool {
        matches!(
            self.state,
            RuntimeJobState::Queued | RuntimeJobState::Running
        )
    }

    pub fn log_text(&self) -> String {
        self.logs.join("\n")
    }

    /// 从任务中心作业投影（`logs` 已按时间升序格式化）。
    pub(crate) fn from_job(job: &app_jobs::Job, logs: Vec<String>, now: i64) -> Self {
        let state = match job.status {
            app_jobs::JobStatus::Queued => RuntimeJobState::Queued,
            app_jobs::JobStatus::Running => RuntimeJobState::Running,
            app_jobs::JobStatus::Succeeded => RuntimeJobState::Done,
            app_jobs::JobStatus::Failed | app_jobs::JobStatus::Cancelled => RuntimeJobState::Failed,
        };
        Self {
            runtime_id: job.target_id.clone(),
            kind: if job.kind.contains(".ext.") {
                "extensions".into()
            } else {
                "install".into()
            },
            ext_keys: job.ext_keys(),
            state,
            step: job.phase_label.clone(),
            progress: job.progress.clamp(0, 100) as u8,
            error: job.error_detail.clone().unwrap_or_default(),
            logs,
            started_at: job.started_at.unwrap_or(job.created_at),
            updated_at: job.finished_at.unwrap_or(now),
        }
    }
}

#[derive(Debug, Clone)]
pub struct NewSite {
    pub domain: String,
    pub root_dir: Option<String>,
    /// runtime / static / proxy
    pub site_type: String,
    /// 仅 runtime：绑定的运行环境 id。
    pub runtime_id: Option<String>,
    /// 仅 proxy：`http(s)://host[:port][/path]`。
    pub proxy_target: String,
    /// 仅 proxy：是否升级 WebSocket。
    pub proxy_websocket: bool,
    /// 附加域名：只写 vhost `server_name` 与别名表，不改主域名/目录。
    pub aliases: Vec<String>,
}

/// 目录浏览条目（只读）。
#[derive(Debug, Clone)]
pub struct SiteDirEntry {
    pub name: String,
    pub rel: String,
    pub is_dir: bool,
    pub size: u64,
    /// UNIX 秒；格式化由展示层负责。
    pub modified: i64,
}

/// 站点根目录（或子目录）的只读列表。
#[derive(Debug, Clone)]
pub struct SiteDirListing {
    pub rel: String,
    pub parent: String,
    pub at_root: bool,
    pub entries: Vec<SiteDirEntry>,
}

#[derive(Debug, Clone)]
/// 重试任务的执行计划：在插入新行之前算好，避免留下没有执行器的 queued 僵尸。
pub(crate) enum RetryPlan {
    Install,
    WebInstall,
    Single {
        token: String,
        add: bool,
    },
    Apply(Vec<String>),
    Batch {
        desired: Vec<String>,
        targets: Vec<String>,
    },
}

/// 站点表单字段：领域错误携带它，展示层据此高亮，禁止按中文文案反推。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SiteField {
    Domain,
    RootDir,
    RuntimeId,
    ProxyTarget,
    Aliases,
}

impl SiteField {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Domain => "domain",
            Self::RootDir => "root_dir",
            Self::RuntimeId => "runtime_id",
            Self::ProxyTarget => "proxy_target",
            Self::Aliases => "aliases",
        }
    }
}

/// 站点领域错误。`Field` 只附加可判定字段，不改变原变体、文案与传输分类。
#[derive(Debug, Clone)]
pub enum SiteError {
    BadRequest(String),
    Conflict(String),
    Unavailable(String),
    Internal(String),
    Field(SiteField, Box<SiteError>),
}

impl SiteError {
    /// 给错误附加表单字段；已有字段时保持最内层判定。
    pub fn at(field: SiteField, error: SiteError) -> SiteError {
        match error {
            SiteError::Field(..) => error,
            other => SiteError::Field(field, Box::new(other)),
        }
    }

    pub fn field(&self) -> Option<SiteField> {
        match self {
            SiteError::Field(field, _) => Some(*field),
            _ => None,
        }
    }
}

impl std::fmt::Display for SiteError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            SiteError::BadRequest(m) => write!(f, "{m}"),
            SiteError::Conflict(m) => write!(f, "{m}"),
            SiteError::Unavailable(m) => write!(f, "{m}"),
            SiteError::Internal(m) => write!(f, "{m}"),
            SiteError::Field(_, inner) => write!(f, "{inner}"),
        }
    }
}

/// 删除运行环境的结果：`completed` 是已完成的清理步骤，`skipped` 是因环境限制
/// 无法执行、需要用户知晓的步骤（例如 Docker 不可用时未能确认容器）。
#[derive(Debug, Default, Clone)]
pub struct RuntimeDeleteReport {
    pub completed: Vec<String>,
    pub skipped: Vec<String>,
}

/// 删除中途失败的错误：把已完成步骤一并返回，避免「记录删了但容器/目录还在」。
pub(crate) fn partial_delete_error(completed: &[String], message: String) -> SiteError {
    let done = if completed.is_empty() {
        "无".to_string()
    } else {
        completed.join("；")
    };
    SiteError::Unavailable(format!(
        "{message}；已完成：{done}；运行环境记录已保留，可修复后重试"
    ))
}

// ---------------------------------------------------------------------------
// 域名 / 版本 / vhost：纯函数在 `sites::vhost`，这里统一再导出供上层按
// `skiff_app::sites::*` 调用（单向：vhost 只依赖 `super`）。
// ---------------------------------------------------------------------------

use vhost::{default_probe_html, default_probe_php};

/// 一个可直接查看/编辑的 PHP 配置文件。
#[derive(Debug, Clone)]
pub struct PhpConfigFile {
    /// `php.ini` / `www.conf` / `conf.d/<name>.ini`。
    pub key: String,
    pub label: String,
    pub host_path: String,
    pub container_path: String,
    pub exists: bool,
    pub editable: bool,
    /// 与页面「PHP 参数」表单的权威关系说明。
    pub note: String,
    /// 保存时的容器校验警告（原文）。`PHP Warning` 不阻止保存，但要在界面回显。
    pub warnings: Vec<String>,
    /// 保存后让配置生效的动作。`www.conf`（FPM 池）走 SIGUSR2 热重载，其他
    /// （php.ini / conf.d 扩展）走整容器重启。
    pub effect: PhpConfigEffect,
}

/// PHP 配置文件保存后的生效方式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PhpConfigEffect {
    /// 热重载：向 FPM master 发 SIGUSR2，worker 重建，容器不重启、无中断。
    Reload,
    /// 整容器重启：主配置与扩展加载发生在进程启动期，reload 无法刷新。
    Restart,
}

/// 配置文件正文（打开编辑器时返回）。
#[derive(Debug, Clone)]
pub struct PhpConfigFileView {
    pub file: PhpConfigFile,
    pub content: String,
}

/// `php -i` 实际生效值 vs `php.ini` 文件值的并排展示项。
#[derive(Debug, Clone)]
pub struct PhpIniValue {
    pub key: String,
    pub file_value: String,
    pub effective: String,
    pub source: String,
}

/// 解析 `php -i` 的 `key => local => master` 行，取 local 值（运行时实际值）。
pub(crate) fn parse_php_i(out: &str) -> Vec<(String, String)> {
    let mut values = Vec::new();
    for line in out.lines() {
        let mut parts = line.split("=>");
        let key = parts.next().unwrap_or_default().trim();
        let local = parts.next().map(str::trim).unwrap_or_default();
        if key.is_empty()
            || !key
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_'))
        {
            continue;
        }
        let value = if local.eq_ignore_ascii_case("no value") {
            parts.next().map(str::trim).unwrap_or_default()
        } else {
            local
        };
        values.push((key.to_string(), value.to_string()));
    }
    values
}

/// PHP ini 语法错误只打印到 stdout，退出码仍为 0（`php -c bad.ini -r ...` 会继续执行
/// `-r` 代码），必须显式识别 `syntax error`，否则坏配置会被当成合法保存。
pub(crate) fn php_output_has_syntax_error(out: &str) -> bool {
    out.to_ascii_lowercase().contains("syntax error")
}

/// 从容器校验输出里挑出警告原文（`PHP Warning` / `Warning:` 行），去重保序。
///
/// 警告不阻止保存（用户要求放宽口径），但必须让用户看到，避免“保存成功但启动时报警”。
pub(crate) fn php_validation_warnings(out: &str) -> Vec<String> {
    let mut seen = std::collections::BTreeSet::new();
    let mut warnings = Vec::new();
    for line in out.lines() {
        let line = line.trim();
        if line.is_empty() || !line.to_ascii_lowercase().contains("warning") {
            continue;
        }
        if seen.insert(line.to_string()) {
            warnings.push(line.to_string());
        }
    }
    warnings
}

/// 解析 ini 文件里的 `key = value` 赋值行（忽略注释与 section 头）。
pub(crate) fn parse_ini_assignments(text: &str) -> Vec<(String, String)> {
    let mut values = Vec::new();
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with(';') || line.starts_with('[') {
            continue;
        }
        if let Some((key, value)) = line.split_once('=') {
            let key = key.trim();
            if !key.is_empty() {
                values.push((key.to_string(), value.trim().trim_matches('"').to_string()));
            }
        }
    }
    values
}

/// PHP 运行环境的专属配置（落库为 `site_runtimes.config_json`，不复制到别处）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PhpRuntimeConfig {
    pub memory_limit: String,
    pub upload_max_filesize: String,
    pub post_max_size: String,
    pub max_execution_time: u64,
    pub pm: String,
    pub max_children: u32,
    pub start_servers: u32,
    pub min_spare_servers: u32,
    pub max_spare_servers: u32,
    pub max_requests: u32,
}

impl Default for PhpRuntimeConfig {
    fn default() -> Self {
        Self {
            memory_limit: "256M".into(),
            upload_max_filesize: "64M".into(),
            post_max_size: "64M".into(),
            max_execution_time: 30,
            pm: "dynamic".into(),
            max_children: 20,
            start_servers: 3,
            min_spare_servers: 2,
            max_spare_servers: 8,
            max_requests: 500,
        }
    }
}

impl PhpRuntimeConfig {
    /// 从 `config_json` 容错读取：缺字段用默认值，坏字段在 `validate` 里报错。
    pub fn from_json(raw: &str) -> Self {
        let mut cfg = Self::default();
        let Ok(v) = serde_json::from_str::<serde_json::Value>(raw) else {
            return cfg;
        };
        if let Some(s) = v.get("memory_limit").and_then(|v| v.as_str()) {
            cfg.memory_limit = s.into();
        }
        if let Some(s) = v.get("upload_max_filesize").and_then(|v| v.as_str()) {
            cfg.upload_max_filesize = s.into();
        }
        if let Some(s) = v.get("post_max_size").and_then(|v| v.as_str()) {
            cfg.post_max_size = s.into();
        }
        if let Some(n) = v.get("max_execution_time").and_then(|v| v.as_u64()) {
            cfg.max_execution_time = n;
        }
        if let Some(s) = v.get("pm").and_then(|v| v.as_str()) {
            cfg.pm = s.into();
        }
        if let Some(n) = v.get("max_children").and_then(|v| v.as_u64()) {
            cfg.max_children = n as u32;
        }
        if let Some(n) = v.get("start_servers").and_then(|v| v.as_u64()) {
            cfg.start_servers = n as u32;
        }
        if let Some(n) = v.get("min_spare_servers").and_then(|v| v.as_u64()) {
            cfg.min_spare_servers = n as u32;
        }
        if let Some(n) = v.get("max_spare_servers").and_then(|v| v.as_u64()) {
            cfg.max_spare_servers = n as u32;
        }
        if let Some(n) = v.get("max_requests").and_then(|v| v.as_u64()) {
            cfg.max_requests = n as u32;
        }
        cfg
    }

    /// 原样序列化；只写已通过 `validate` 的配置。
    pub fn to_json(&self) -> String {
        serde_json::json!({
            "memory_limit": self.memory_limit,
            "upload_max_filesize": self.upload_max_filesize,
            "post_max_size": self.post_max_size,
            "max_execution_time": self.max_execution_time,
            "pm": self.pm,
            "max_children": self.max_children,
            "start_servers": self.start_servers,
            "min_spare_servers": self.min_spare_servers,
            "max_spare_servers": self.max_spare_servers,
            "max_requests": self.max_requests,
        })
        .to_string()
    }

    /// 数值/尺寸范围校验；任何一项不合法都拒绝落盘，避免 FPM 起不来。
    pub fn validate(&self) -> Result<(), SiteError> {
        let mem = parse_size_mb(&self.memory_limit)?;
        let upload = parse_size_mb(&self.upload_max_filesize)?;
        let post = parse_size_mb(&self.post_max_size)?;
        if !(32..=2048).contains(&mem) {
            return Err(SiteError::BadRequest(
                "memory_limit 必须在 32M-2048M 之间".into(),
            ));
        }
        if !(1..=1024).contains(&upload) {
            return Err(SiteError::BadRequest(
                "upload_max_filesize 必须在 1M-1024M 之间".into(),
            ));
        }
        if post < upload {
            return Err(SiteError::BadRequest(
                "post_max_size 不能小于 upload_max_filesize".into(),
            ));
        }
        if post > 2048 {
            return Err(SiteError::BadRequest("post_max_size 不能超过 2048M".into()));
        }
        if !(10..=600).contains(&self.max_execution_time) {
            return Err(SiteError::BadRequest(
                "max_execution_time 必须在 10-600 秒之间".into(),
            ));
        }
        if !matches!(self.pm.as_str(), "dynamic" | "ondemand") {
            return Err(SiteError::BadRequest(
                "FPM 进程模式只支持 dynamic / ondemand".into(),
            ));
        }
        if !(2..=100).contains(&self.max_children) {
            return Err(SiteError::BadRequest(
                "FPM 最大子进程数必须在 2-100 之间".into(),
            ));
        }
        if !(1..=self.max_children).contains(&self.start_servers) {
            return Err(SiteError::BadRequest(
                "FPM 启动进程数必须介于 1 和最大子进程数之间".into(),
            ));
        }
        if !(1..=self.start_servers).contains(&self.min_spare_servers) {
            return Err(SiteError::BadRequest(
                "FPM 最小空闲进程必须介于 1 和启动进程数之间".into(),
            ));
        }
        if !(self.min_spare_servers..=self.max_children).contains(&self.max_spare_servers) {
            return Err(SiteError::BadRequest(
                "FPM 最大空闲进程必须介于最小空闲进程和最大子进程数之间".into(),
            ));
        }
        if !(100..=10000).contains(&self.max_requests) {
            return Err(SiteError::BadRequest(
                "FPM max_requests 必须在 100-10000 之间".into(),
            ));
        }
        Ok(())
    }
}

/// Node.js 运行环境的专属配置（落库为 `site_runtimes.config_json`）。
///
/// Node 与 PHP 的差异都收敛在这里：不走 FastCGI，而是「启动命令 + 监听端口 + 反代」；
/// 端口由环境分配（`site_runtimes.port`），这里只描述进程怎么起、怎么探活、带哪些环境变量。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NodeRuntimeConfig {
    /// 容器内工作目录下的启动命令（argv 语义，按空白切分，不经宿主 shell）。
    pub command: String,
    /// HTTP 健康检查路径，默认 `/`；安装/重启后按它轮询。
    pub health_path: String,
    /// `production` / `development` / `test`，注入 `NODE_ENV`。
    pub node_env: String,
    /// 追加环境变量（`KEY=VALUE`），与 `PORT` / `NODE_ENV` / `HOST` 一起注入。
    pub env: Vec<(String, String)>,
}

impl Default for NodeRuntimeConfig {
    fn default() -> Self {
        Self {
            command: "npm start".into(),
            health_path: "/".into(),
            node_env: "production".into(),
            env: Vec::new(),
        }
    }
}

impl NodeRuntimeConfig {
    /// 从 `config_json` 容错读取：缺字段用默认值，坏字段在 `validate` 里报错。
    pub fn from_json(raw: &str) -> Self {
        let mut cfg = Self::default();
        let Ok(v) = serde_json::from_str::<serde_json::Value>(raw) else {
            return cfg;
        };
        if let Some(s) = v.get("command").and_then(|v| v.as_str()) {
            cfg.command = s.into();
        }
        if let Some(s) = v.get("health_path").and_then(|v| v.as_str()) {
            cfg.health_path = s.into();
        }
        if let Some(s) = v.get("node_env").and_then(|v| v.as_str()) {
            cfg.node_env = s.into();
        }
        if let Some(map) = v.get("env").and_then(|v| v.as_object()) {
            cfg.env = map
                .iter()
                .filter_map(|(k, v)| v.as_str().map(|s| (k.clone(), s.to_string())))
                .collect();
            cfg.env.sort_by(|a, b| a.0.cmp(&b.0));
        }
        cfg
    }

    pub fn to_json(&self) -> String {
        let env: std::collections::BTreeMap<&str, &str> = self
            .env
            .iter()
            .map(|(k, v)| (k.as_str(), v.as_str()))
            .collect();
        serde_json::json!({
            "command": self.command,
            "health_path": self.health_path,
            "node_env": self.node_env,
            "env": env,
        })
        .to_string()
    }

    /// 启动命令切分为 argv。未通过校验时返回错误，不允许把任意 shell 串塞进容器。
    pub fn argv(&self) -> Result<Vec<String>, SiteError> {
        let argv: Vec<String> = self
            .command
            .split_whitespace()
            .map(ToString::to_string)
            .collect();
        if argv.is_empty() {
            return Err(SiteError::BadRequest("启动命令不能为空".into()));
        }
        Ok(argv)
    }

    /// 页面 textarea ↔ 结构化 env 的互转：每行 `KEY=VALUE`，`#` 开头为注释。
    pub fn env_text(&self) -> String {
        self.env
            .iter()
            .map(|(k, v)| format!("{k}={v}"))
            .collect::<Vec<_>>()
            .join("\n")
    }

    pub fn set_env_text(&mut self, text: &str) -> Result<(), SiteError> {
        let mut env = Vec::new();
        for line in text.lines() {
            let line = line.trim();
            if line.is_empty() || line.starts_with('#') {
                continue;
            }
            let (key, value) = line
                .split_once('=')
                .ok_or_else(|| SiteError::BadRequest(format!("环境变量需为 KEY=VALUE：{line}")))?;
            let key = key.trim();
            let value = value.trim();
            if env.iter().any(|(k, _): &(String, String)| k == key) {
                return Err(SiteError::BadRequest(format!("环境变量重复：{key}")));
            }
            env.push((key.to_string(), value.to_string()));
        }
        env.sort_by(|a, b| a.0.cmp(&b.0));
        self.env = env;
        Ok(())
    }

    /// 命令/路径/环境变量的边界校验；任何一项失败都拒绝落盘。
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.command.len() > 512 {
            return Err(SiteError::BadRequest("启动命令不能超过 512 字符".into()));
        }
        let argv = self.argv()?;
        if argv.len() > 32 {
            return Err(SiteError::BadRequest("启动命令参数不能超过 32 个".into()));
        }
        for token in &argv {
            if token.is_empty()
                || token.len() > 128
                || !token.chars().all(|c| {
                    c.is_ascii_alphanumeric()
                        || matches!(c, '.' | '_' | '-' | '/' | ':' | '@' | '=' | '+')
                })
            {
                return Err(SiteError::BadRequest(format!(
                    "启动命令包含不支持的字符：{token}"
                )));
            }
        }
        let path = self.health_path.trim();
        if !path.starts_with('/') || path.len() > 128 {
            return Err(SiteError::BadRequest(
                "健康检查路径必须以 / 开头且不超过 128 字符".into(),
            ));
        }
        if !path.chars().all(|c| {
            c.is_ascii_alphanumeric() || matches!(c, '/' | '.' | '_' | '-' | '?' | '&' | '=' | '%')
        }) {
            return Err(SiteError::BadRequest(format!(
                "健康检查路径包含不支持的字符：{path}"
            )));
        }
        if !matches!(
            self.node_env.as_str(),
            "production" | "development" | "test"
        ) {
            return Err(SiteError::BadRequest(
                "NODE_ENV 只支持 production / development / test".into(),
            ));
        }
        if self.env.len() > 32 {
            return Err(SiteError::BadRequest("环境变量不能超过 32 项".into()));
        }
        for (key, value) in &self.env {
            if key.is_empty()
                || key.len() > 64
                || !key
                    .chars()
                    .all(|c| c.is_ascii_uppercase() || c.is_ascii_digit() || c == '_')
                || key.starts_with(|c: char| c.is_ascii_digit())
            {
                return Err(SiteError::BadRequest(format!(
                    "环境变量名不合法：{key}（只允许大写字母、数字、下划线，且不以数字开头）"
                )));
            }
            if matches!(key.as_str(), "PORT" | "NODE_ENV" | "HOST") {
                return Err(SiteError::BadRequest(format!(
                    "{key} 由内核注入，不能重复配置"
                )));
            }
            if value.len() > 1024 || value.contains('\n') || value.contains('\r') {
                return Err(SiteError::BadRequest(format!(
                    "环境变量 {key} 的值不能包含换行且不超过 1024 字符"
                )));
            }
        }
        Ok(())
    }
}

/// `64M` / `1G` / `1024K` → MiB（向下取整，最小 1）。
pub(crate) fn parse_size_mb(raw: &str) -> Result<u64, SiteError> {
    let s = raw.trim().to_ascii_uppercase();
    let (num, unit) = match s.chars().last() {
        Some('K') | Some('M') | Some('G') => (s[..s.len() - 1].to_string(), s.chars().last()),
        _ => (s.clone(), None),
    };
    let n: u64 = num
        .parse()
        .map_err(|_| SiteError::BadRequest(format!("无法解析尺寸：{raw}")))?;
    let mb = match unit {
        Some('K') => (n / 1024).max(1),
        Some('G') => n.saturating_mul(1024),
        _ => n,
    };
    Ok(mb)
}

/// 镜像版本缓存查询结果。
pub(crate) enum ImageVersionHit {
    /// 正缓存命中：image_id 不可变，值不需要 TTL。
    Known(String),
    /// 正缓存的「读不到」或负缓存仍在有效期内：本轮不再 inspect。
    Suppressed,
    /// 未命中或负缓存过期：需要 inspect。
    Miss,
}

/// 进程内镜像版本缓存查询（纯函数，便于单测）。
pub(crate) fn image_version_lookup(
    cache: &HashMap<String, (Option<String>, std::time::Instant)>,
    image_id: &str,
    now: std::time::Instant,
) -> ImageVersionHit {
    const NEGATIVE_TTL: std::time::Duration = std::time::Duration::from_secs(60);
    match cache.get(image_id) {
        Some((Some(v), _)) => ImageVersionHit::Known(v.clone()),
        Some((None, at)) if now.duration_since(*at) < NEGATIVE_TTL => ImageVersionHit::Suppressed,
        _ => ImageVersionHit::Miss,
    }
}

/// 站点 vhost 保存结果：`reloaded` 表示确实对运行中的 nginx 发起了重载。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VhostSaveOutcome {
    pub reloaded: bool,
}

/// 隔离校验用的临时主配置：只 include 候选 vhost，不加载线上站点 include。
///
/// 站点停止时配置是 `.conf.disabled`，不在线上 include 内；直接用 `nginx -t`
/// 只能校验现值、无法校验候选内容。这里用独立 main 显式 include 候选文件，
/// 校验通过才替换线上文件，避免「先写进 include 再测」把全局打挂。
pub(crate) fn vhost_check_main(candidate_container: &str) -> String {
    format!(
        "worker_processes 1;\n\
         error_log /tmp/skiff-vhost-check-error.log;\n\
         pid /tmp/skiff-vhost-check.pid;\n\
         events {{ worker_connections 64; }}\n\
         http {{\n\
         \x20   include /usr/local/openresty/nginx/conf/mime.types;\n\
         \x20   include {candidate_container};\n\
         }}\n"
    )
}

/// 启动运行环境站点前的就绪检查：环境必须处于 running；PHP 还要求 FPM socket 已就绪。
///
/// Rust 等「独立进程 + 固定端口」的运行环境没有 socket，不能套用 PHP 的条件，
/// 否则运行正常的 Rust 环境站点会被误判为「运行环境未运行」而拒绝启动。
pub(crate) fn ensure_runtime_ready_for_start(rt: &Runtime) -> Result<(), SiteError> {
    if rt.last_status != "running" {
        return Err(SiteError::Unavailable(format!(
            "运行环境 {} 未运行，请先启动运行环境",
            rt.version
        )));
    }
    if rt.kind == skiff_store::KIND_PHP {
        let socket = rt
            .socket_path
            .as_deref()
            .ok_or_else(|| SiteError::Unavailable("运行环境缺少 socket 路径，请重新安装".into()))?;
        if !Path::new(socket).exists() {
            return Err(SiteError::Unavailable(format!(
                "PHP socket 未就绪：{socket}，请先启动运行环境"
            )));
        }
    }
    Ok(())
}

/// 运行环境列表/详情的展示模型（业务视角，容器状态只用于漂移提示）。
#[derive(Debug, Clone)]
pub struct RuntimeView {
    pub runtime: Runtime,
    /// running / stopped / error / missing / unimplemented
    pub effective_state: String,
    pub implemented: bool,
    pub container_name: String,
    pub container_state: String,
    /// 期望运行但容器未运行。
    pub drift: bool,
    pub site_count: usize,
    pub socket_host: String,
    pub socket_container: String,
    pub socket_exists: bool,
    pub socket_mode: String,
    /// 从镜像元数据读到的真实版本（如 `8.5.12`）；读不到为 None。
    pub actual_version: Option<String>,
    /// 容器实际镜像 id（`sha256:...`）；容器不存在为空。
    pub image_id: String,
    /// 登记镜像与容器实际镜像引用不一致（只提示，不自动修）。
    pub image_mismatch: bool,
    /// 安装时记录的 manifest digest（可能为空）。
    pub image_digest: String,
    pub container_exists: bool,
    /// 已启用的扩展 key（catalog 顺序）。
    pub extensions: Vec<String>,
    /// 最近一次异步任务（安装/扩展变更）；无任务时为 None。
    pub job: Option<RuntimeJob>,
}

impl RuntimeView {
    /// 列表是否展示该行：用户实例始终展示；种子行只在已安装或被站点引用时展示。
    pub fn is_listed(&self) -> bool {
        self.runtime.origin != skiff_store::ORIGIN_SEED
            || self.container_exists
            || self.site_count > 0
    }
}

pub(crate) fn socket_mode(path: &str) -> String {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = std::fs::metadata(path) {
            return format!("{:04o}", meta.permissions().mode() & 0o777);
        }
    }
    let _ = path;
    "—".into()
}

// `render_php_pool_with` / `render_php_pool` 在 `sites::vhost`，见文件上方再导出。
