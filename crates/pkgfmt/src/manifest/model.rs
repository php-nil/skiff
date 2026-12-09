//! `Manifest` 结构、serde 默认值与菜单/清单的构造方法。

use super::*;

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Manifest {
    pub id: String,
    pub name: String,
    pub version: String,
    /// SHA-256(raw public key) 的小写 hex
    pub key_id: String,
    pub api: String,
    #[serde(default)]
    pub run: RunMode,
    #[serde(default)]
    pub resident_reason: Option<String>,
    #[serde(default = "default_true")]
    pub requires_full_sandbox: bool,
    #[serde(default)]
    pub requires: Vec<Capability>,
    #[serde(default)]
    pub permissions: Vec<ManifestPerm>,
    #[serde(default)]
    pub network_egress: Vec<String>,
    #[serde(default)]
    pub ui: Vec<UiEntry>,
    /// 菜单声明：插件只能在固定一级下声明 L2/L3（见 `docs/contract/MENU_CONTRACT.md`）。
    #[serde(default)]
    pub menu: Vec<ManifestMenu>,
    /// 固定页槽位声明（概览健康块等）；P1 只做解析与校验。
    #[serde(default)]
    pub mount: Vec<ManifestMount>,
    /// 安装确认页的**默认资源授权建议**（`path:/abs` / `container:<name|id>` /
    /// `project:<p>` / `plugin:<id>` / `bin:<abs>`）。
    ///
    /// 这里只是「建议」，装不装由 admin 在确认页勾选；内核只认安装时落库的
    /// `object:` grant。`path:`/`bin:` 项要求 `requires` 含 `fs`/`exec`，
    /// `container:`/`project:` 要求含 `docker`，`plugin:` 要求含 `interop`。
    #[serde(default)]
    pub resource_hints: Vec<String>,
    /// `resource_hints` 中**必需**的子集——装不上就跑不起来的那些。
    ///
    /// 首次安装时必需项即使用户没勾，内核也会自动授予并在审计里标注
    /// `required=true`；升级时若旧 manifest 已声明但用户当初没勾，内核也会
    /// 强制补上（翻案），因为插件新版本可能第一次依赖这条路。
    ///
    /// 空字段 = 全部是可选（向后兼容，旧 manifest 没写这字段就是可选）。
    #[serde(default)]
    pub required_resources: Vec<String>,
    /// 插件间接口声明：`provides`（对外接口）/ `consumes`（调用白名单）
    #[serde(default)]
    pub interop: InteropDecl,
    #[serde(default = "default_idle")]
    pub idle_timeout_sec: u64,
    #[serde(default = "default_restarts")]
    pub max_restarts: u32,
    #[serde(default)]
    pub config_schema: BTreeMap<String, ConfigField>,
    /// 内核调度器任务声明：安装/启动时由内核种入 `scheduled_tasks`，
    /// 插件只提供被调用的采集/执行方法（见 `docs/contract/KERNEL_SCHEDULER_CONTRACT.md` §9）。
    #[serde(default)]
    pub task: Vec<ManifestTask>,
    /// 旧版周期任务字段：仅保留解析兼容，内核不再读取（迁移见契约 §12）。
    #[serde(default)]
    pub cron: Vec<String>,
    #[serde(default)]
    pub memory_limit_mb: Option<u64>,
    #[serde(default)]
    pub pids_limit: Option<u64>,
    /// spawn 后壳立即 `exec` 到非 RPC 目标二进制（M2 exec 嵌套，如 realm）：supervisor
    /// 只跟踪进程生死（stdout/stderr 采集与 SIGTERM 照常），**不做** `/healthz` 探测，
    /// 也没有任何插件 RPC 面——配置全走内核代管的 `config_schema` 取值。
    /// true 时强制 `run = "resident"`（无 RPC 面的插件没有 on-demand 拉起触发）。
    #[serde(default)]
    pub exec_replace: bool,
    /// 需要绑定 <1024 特权端口：内核 pre_exec 阶段（进程仍为 root 时）为其 raise
    /// ambient `CAP_NET_BIND_SERVICE`，跨 setuid 与 execve 保留且不受
    /// `PR_SET_NO_NEW_PRIVS` 影响（设计见 `docs/plugin/PLUGIN_SERVICE_DESIGN.md` §3）。
    /// 默认 false——未声明只能 bind ≥ 1024。true 时强制 `run = "resident"`。
    #[serde(default)]
    pub requires_cap_net_bind_service: bool,
}

/// `[[task]]`：插件向内核调度器声明的一条任务。
///
/// 内核按 `plugin:<manifest.id>:<key>` 建任务、按 `method` 调插件执行体；
/// 声明只描述「内核要按什么节奏驱动插件」，不含可执行代码。
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ManifestTask {
    /// 任务局部键：`[A-Za-z0-9._-]`，1–64 位；与插件 id 拼成任务 id。
    pub key: String,
    /// 执行体方法名（插件 `execute` 等）。
    pub method: String,
    /// 5 段 cron；与 `interval_secs` 二选一。
    #[serde(default)]
    pub expr: Option<String>,
    /// 固定间隔秒数；与 `expr` 二选一。
    #[serde(default)]
    pub interval_secs: Option<u64>,
    /// 内核定期向插件索要采样点的方法；声明后该任务启用内存缓冲。
    #[serde(default)]
    pub sample_method: Option<String>,
    /// 采样间隔秒数；`sample_method` 存在时生效。
    #[serde(default)]
    pub sample_interval_secs: Option<u64>,
    /// 缓冲容量上限（字节）。
    #[serde(default)]
    pub capacity_bytes: Option<usize>,
    /// 单次执行批次上限（字节）。
    #[serde(default)]
    pub max_batch_bytes: Option<usize>,
    /// 单次执行超时秒数。
    #[serde(default)]
    pub timeout_secs: Option<u64>,
    /// 初始是否启用；管理员之后可停用（内置保护不适用于插件任务）。
    #[serde(default = "default_true")]
    pub enabled: bool,
}

impl ManifestMenu {
    /// 该 L2 实际可寻址的视图名（无 L3 = 隐式单视图）。
    pub fn effective_views(&self) -> Vec<&str> {
        if self.items.is_empty() {
            vec![self.view.as_str()]
        } else {
            self.items
                .iter()
                .map(|it| it.view.as_deref().unwrap_or(it.id.as_str()))
                .collect()
        }
    }

    /// 视图名 → 随包 schema（没有声明返回 `None`）。
    pub fn schema_for_view(&self, view: &str) -> Option<&str> {
        if self.items.is_empty() {
            return (self.view == view)
                .then_some(self.schema.as_deref())
                .flatten();
        }
        self.items.iter().find_map(|it| {
            let v = it.view.as_deref().unwrap_or(it.id.as_str());
            (v == view).then_some(it.schema.as_deref()).flatten()
        })
    }
}

impl Manifest {
    /// 是否声明了至少一个随包 schema（菜单或槽位）。
    pub fn uses_schema(&self) -> bool {
        self.menu
            .iter()
            .any(|m| m.schema.is_some() || m.items.iter().any(|i| i.schema.is_some()))
            || self.mount.iter().any(|m| m.schema.is_some())
    }

    /// 全部 schema 文件名（去重，相对 `ui/schema/`）。
    pub fn schema_files(&self) -> Vec<&str> {
        let mut out: Vec<&str> = Vec::new();
        for m in &self.menu {
            if let Some(s) = &m.schema {
                out.push(s);
            }
            for it in &m.items {
                if let Some(s) = &it.schema {
                    out.push(s);
                }
            }
        }
        for m in &self.mount {
            if let Some(s) = &m.schema {
                out.push(s);
            }
        }
        out.sort_unstable();
        out.dedup();
        out
    }

    /// 视图名 → schema 文件名（菜单里未声明 schema 的视图返回 `None`）。
    pub fn schema_for_view(&self, view: &str) -> Option<&str> {
        self.menu.iter().find_map(|m| m.schema_for_view(view))
    }
}
