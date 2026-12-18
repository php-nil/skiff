//! 插件 manifest 模型：类型、菜单/挂载声明与校验规则。
//!
//! **子模块**：`model.rs` 清单结构与 serde 默认值，`validate.rs` 清单级校验（菜单、
//! 权限、资源授权）与 API 兼容判定，`rules.rs` 字段级格式校验（id/semver/verb/cron 等）。

//! manifest.toml：包标识、能力、权限与运行配置（§4.1 表 1 / 表 2）。

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::{PkgError, Result};

/// 内核并行兼容的插件 API 主版本（§11 决策 4：N-1）。
/// MVP 只发过 API 1，因此支持区间是 1.x；将来升 2 时这里扩成 `[1, 2]`。
pub const SUPPORTED_API_MAJOR: &[u32] = &[1];

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Capability {
    Docker,
    Identity,
    Fs,
    Net,
    /// 插件间接口调用（`[interop]` + `/capability/interop/*`）。
    ///
    /// 不是宿主能力：它只让插件调用**另一个插件**声明过的接口，
    /// 仍受 `interop:call` 权限与 `plugin:<id>` 对象授权双闸约束。
    Interop,
    /// 内核定时任务能力面（`/capability/scheduler/*`）。
    ///
    /// 不是宿主能力：任务注册/查询只写内核任务表，执行仍由内核调度器发起。
    /// `scheduler:admin` 是内核指定的任务管理 UI 才能拿到的全域权限。
    Scheduler,
    /// 宿主机 FTP 服务能力面（`/capability/ftp/call`）。
    ///
    /// 这是**宿主特权**原语：安装/卸载 pure-ftpd、写 pure-pw 用户库、
    /// 对齐站点目录 uid/gid。受限形态（1Panel Docker 包）没有宿主 systemd
    /// 与 apt，故不提供。
    Ftp,
    /// 宿主机防火墙/fail2ban 能力面（`/capability/firewall/call`）。
    ///
    /// 需要 root 才能改 nftables/iptables 与 `/etc/fail2ban`；受限形态没有
    /// 宿主网络命名空间与 systemd，故只对 Native 形态提供。契约见
    /// `docs/contract/KERNEL_FIREWALL_CONTRACT.md`。
    Firewall,
    /// 宿主机命令执行能力面（`/capability/exec/run`）。
    ///
    /// 权限串固定 `exec:run`，真正决定「能跑什么」的是 `resource_hints` 里的
    /// `bin:<绝对路径>` 对象授权（安装时逐条确认）。这是**宿主特权**原语：
    /// 授权一个二进制即授权它作为 root 能做的一切，粒度就是这么粗——换来的是
    /// 新宿主功能零内核改动。详见 `docs/plugin/HOST_EXEC_DESIGN.md`。
    Exec,
}

impl Capability {
    pub fn as_str(self) -> &'static str {
        match self {
            Capability::Docker => "docker",
            Capability::Identity => "identity",
            Capability::Fs => "fs",
            Capability::Net => "net",
            Capability::Interop => "interop",
            Capability::Scheduler => "scheduler",
            Capability::Ftp => "ftp",
            Capability::Firewall => "firewall",
            Capability::Exec => "exec",
        }
    }

    /// 全部能力。
    pub fn all() -> &'static [Capability] {
        &[
            Capability::Docker,
            Capability::Identity,
            Capability::Fs,
            Capability::Net,
            Capability::Interop,
            Capability::Scheduler,
            Capability::Ftp,
            Capability::Firewall,
            Capability::Exec,
        ]
    }

    /// 该部署形态下可授予的能力面（§5.1）。
    ///
    /// 这是**唯一**一处形态→能力的映射。之前 CLI 与 Web 各写一份，
    /// 新增形态或能力时必忘一处，而漏掉的那侧会多给或少给能力。
    /// 受限形态（1Panel 商店 Docker 包）只保留 docker/identity：宿主路径与
    /// 出网收口在容器里无法可靠实施。
    pub fn available_in(form: skiff_model::Form) -> Vec<Capability> {
        match form {
            skiff_model::Form::Native => Capability::all().to_vec(),
            // 受限形态收缩为 docker/identity；interop 只在插件进程之间转发，
            // 不触碰宿主路径/出网，两种形态都提供。
            skiff_model::Form::DockerRestricted => vec![
                Capability::Docker,
                Capability::Identity,
                Capability::Interop,
                Capability::Scheduler,
            ],
            // 注意：`Ftp` / `Firewall` / `Exec` 只在 Native 形态出现。它们要落宿主
            // apt/systemd、pure-pw 用户库、nftables 与特权命令，受限形态没有
            // 这些能力面，不能假装可用。
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
#[derive(Default)]
pub enum RunMode {
    #[default]
    OnDemand,
    Resident,
}

/// 插件清单里声明的一条权限。命名刻意不叫 `Permission`：
/// `skiff_model::Permission` 是「角色→动作」的 RBAC 枚举，两者同名会误读。
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ManifestPerm {
    pub capability: Capability,
    pub verbs: Vec<String>,
}

/// 插件对外暴露的一个接口。
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct InteropProvide {
    /// 目标插件 RPC 方法名（如 `backup`、`jobs.create`）
    pub method: String,
    #[serde(default)]
    pub label: Option<String>,
    #[serde(default)]
    pub description: Option<String>,
}

/// 插件间接口声明（manifest `[interop]`）。
///
/// `provides` 是「我允许别人调用什么」，`consumes` 是「我要调用别人的什么」。
/// 调用是**单向、单层**的：A 调 B 时，B 不能再发起 interop（防环见内核）。
/// `consumes` 每项写成 `<插件 id>:<方法>`，也支持 `<插件 id>:*` 与 `*`。
#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct InteropDecl {
    #[serde(default)]
    pub provides: Vec<InteropProvide>,
    #[serde(default)]
    pub consumes: Vec<String>,
}

impl InteropDecl {
    pub fn is_empty(&self) -> bool {
        self.provides.is_empty() && self.consumes.is_empty()
    }

    /// `consumes` 是否允许调用 `target:method`。空清单 = 什么都不能调。
    pub fn allows(&self, target: &str, method: &str) -> bool {
        self.consumes.iter().any(|raw| {
            let raw = raw.trim();
            if raw == "*" {
                return true;
            }
            match raw.split_once(':') {
                Some((p, m)) => p == target && (m == "*" || m == method),
                None => false,
            }
        })
    }
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct UiEntry {
    pub label: String,
    /// 相对 `ui/` 的页面路径，内核托管为 `/plugins/{id}/ui/{path}`
    pub path: String,
    #[serde(default)]
    pub icon: Option<String>,
}

/// 固定一级菜单 id：插件只能挂到这些父级下，不能新增一级。
pub const MENU_L1: &[&str] = &["sites", "tasks", "tools", "plugins", "docker", "settings"];

/// 内核内置图标集（v1）。插件只能引用这里的名字，禁止外链/HTML/SVG 字符串。
pub const MENU_ICONS: &[&str] = &[
    "dot",
    "overview",
    "globe",
    "docker",
    "plug",
    "tools",
    "settings",
    "file",
    "clock",
    "activity",
    "shield",
    "container",
    "image",
    "network",
    "disk",
    "archive",
    "list",
    "user",
    "lock",
];

pub const MENU_ROLES: &[&str] = &["viewer", "operator", "admin"];
pub const MENU_GATES: &[&str] = &["plugin_enabled", "docker_available"];

/// 固定页槽位注册表（P1 只登记，不渲染）。
pub const MENU_SLOTS: &[&str] = &[
    "overview.health",
    "overview.actions",
    "overview.side",
    "sites.header",
];

pub const MENU_MAX_ITEMS: usize = 12;
/// 单个插件可声明的内核任务上限（与调度器能力面的每插件配额一致）。
pub const MAX_MANIFEST_TASKS: usize = 20;

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct MenuItem {
    pub id: String,
    pub label: String,
    #[serde(default = "default_menu_order")]
    pub order: i32,
    #[serde(default)]
    pub icon: Option<String>,
    /// 视图名；缺省等于 `id`。功能页只认随包 schema（`ui/schema/`），旧 `ui/<view>.html` 不再托管（`docs/contract/PLUGIN_UI_CONTRACT.md`）。
    #[serde(default)]
    pub view: Option<String>,
    /// 随包 schema 文件名（相对 `ui/schema/`）。声明后该视图由壳页原生渲染。
    #[serde(default)]
    pub schema: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ManifestMenu {
    /// 本插件内稳定的局部 id，完整键由内核拼成 `plugin/<plugin-id>/<id>`。
    pub id: String,
    /// 只能是固定一级 id（见 `MENU_L1`）。
    pub parent: String,
    pub label: String,
    #[serde(default = "default_menu_order")]
    pub order: i32,
    #[serde(default)]
    pub icon: Option<String>,
    /// `None` = 全角色可见；`Some([])` = 任何角色不可见。
    #[serde(default)]
    pub roles: Option<Vec<String>>,
    #[serde(default = "default_gates")]
    pub gates: Vec<String>,
    #[serde(default = "default_true")]
    pub default_visible: bool,
    #[serde(default = "default_true")]
    pub pinnable: bool,
    /// 该 L2 的默认视图；无 L3 时是唯一视图。缺省 `main`（视图名，渲染只认 `schema` / `items[].schema`）。
    #[serde(default = "default_menu_view")]
    pub view: String,
    /// 单视图 L2 的随包 schema（相对 `ui/schema/`）；与 `items` 互斥使用。
    #[serde(default)]
    pub schema: Option<String>,
    #[serde(default)]
    pub items: Vec<MenuItem>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ManifestMount {
    pub slot: String,
    /// 旧 HTML 槽位（相对 `ui/`）。
    #[serde(default)]
    pub ui: String,
    /// 随包 schema 文件名（相对 `ui/schema/`）；与 `ui` 二选一。
    #[serde(default)]
    pub schema: Option<String>,
    #[serde(default)]
    pub height: Option<String>,
    #[serde(default)]
    pub refresh: Option<u64>,
    #[serde(default)]
    pub roles: Option<Vec<String>>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ConfigField {
    #[serde(rename = "type")]
    pub kind: String,
    #[serde(default)]
    pub secret: bool,
    #[serde(default)]
    pub label: Option<String>,
    #[serde(default)]
    pub default: Option<String>,
}

impl ConfigField {
    pub fn validate(&self, key: &str) -> Result<()> {
        const TYPES: &[&str] = &["string", "text", "number", "bool", "password", "url"];
        if !TYPES.contains(&self.kind.as_str()) {
            return Err(PkgError::Manifest(format!(
                "config_schema.{key} 的 type 不支持: {}（可选 {}）",
                self.kind,
                TYPES.join("/")
            )));
        }
        Ok(())
    }

    /// 校验一个**具体取值**是否符合声明的 `type`。
    ///
    /// CLI 写入与将来的 UI 表单共用这一处，避免两边各写一套弱校验
    /// （只校验类型名会导致 `number` 项被塞进任意字符串）。
    pub fn check_value(&self, key: &str, value: &str) -> Result<()> {
        let bad = |expected: &str| {
            Err(PkgError::Manifest(format!(
                "配置项 {key} 需要 {expected}，得到 {value:?}"
            )))
        };
        match self.kind.as_str() {
            "number" => {
                if value.trim().parse::<f64>().is_err() {
                    return bad("数字");
                }
            }
            "bool" => {
                if !matches!(value.trim(), "true" | "false") {
                    return bad("true/false");
                }
            }
            "url" => {
                let v = value.trim();
                if !(v.starts_with("http://") || v.starts_with("https://")) || v.len() > 2048 {
                    return bad("http(s) URL");
                }
            }
            _ => {}
        }
        Ok(())
    }
}

mod model;
mod rules;
mod validate;

use rules::*;

fn default_true() -> bool {
    true
}
fn default_idle() -> u64 {
    300
}
fn default_restarts() -> u32 {
    3
}
fn default_menu_order() -> i32 {
    1000
}
fn default_gates() -> Vec<String> {
    vec!["plugin_enabled".into()]
}
fn default_menu_view() -> String {
    "main".into()
}

pub use model::*;
pub use rules::*;
pub use validate::*;
