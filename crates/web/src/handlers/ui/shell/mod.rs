//! 壳页路由表与页面取数地址：`GET /ui/v1/routes`、`GET /ui/v1/page`。
//!
//! 为什么必须在服务端：路由是菜单的投影，菜单树本来就由内核算
//! （`skiff_app::menu::build`）。壳脚本再抄一份「菜单键 → 路径 → 页面来源」的映射，
//! 等于把同一份事实写两遍——改一个菜单项要同时改内核与脚本，而脚本那份无法在 CI
//! 里验证，只能靠人工点。这里把它收回两件事：
//!
//! - `/routes`：一次下发完整的 budding `routes` 数组（菜单树 + 详情/子视图隐藏路由）；
//! - `/page`：前端只报「当前相对路径 + 查询串」，服务端回答「页面结构去哪取」。
//!
//! 前端因此不再持有任何「哪个页面取哪个端点」的知识，只按地址取 JSON。

use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use axum::extract::Query;
use axum::routing::get;
use axum::Json;
use axum::Router;
use serde::{Deserialize, Serialize};

use super::dto::MenuViewData;
#[allow(unused_imports)]
use super::*;

/// `/ui/v1` 在站点根下的固定挂载点（与壳页 `data-api-base` 同一事实）。
const API: &str = "/ui/v1";

/// 通用页标记：页面结构由 `/ui/v1/page` 按路径分派后取回。
const SKIFF_PAGE: &str = "skiff:page";

// ---- 路由表 ------------------------------------------------------------------

/// 语义图标名 → mdi 字形。
///
/// 图标名来自内核菜单（`mdi` 语义名），字形是壳页的展示细节；未登记的语义名
/// 直接省略 `icon` 字段，避免导航渲染出空白占位。
const MENU_ICONS: &[(&str, &str)] = &[
    ("overview", "mdi-view-dashboard"),
    ("globe", "mdi-web"),
    ("docker", "mdi-docker"),
    ("plug", "mdi-puzzle"),
    ("tools", "mdi-wrench"),
    ("settings", "mdi-cog"),
    ("container", "mdi-cube-outline"),
    ("shield", "mdi-shield-outline"),
    ("lock", "mdi-lock-outline"),
    ("network", "mdi-lan"),
    ("user", "mdi-account-outline"),
    ("activity", "mdi-pulse"),
    ("list", "mdi-format-list-bulleted"),
    ("archive", "mdi-archive-outline"),
    ("clock", "mdi-clock-outline"),
    ("file", "mdi-file-document"),
    ("dot", "mdi-circle"),
    ("folder", "mdi-folder-outline"),
    ("disk", "mdi-harddisk"),
    ("image", "mdi-image-outline"),
    ("hard-drive", "mdi-harddisk"),
];

fn icon_for(semantic: &str) -> Option<&'static str> {
    MENU_ICONS
        .iter()
        .find(|(name, _)| *name == semantic)
        .map(|(_, glyph)| *glyph)
}

/// 页面来源：决定路由 `schema` 字段取什么值。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum PageKind {
    /// 通用页：`skiff:page`，前端转 `/ui/v1/page` 由服务端分派。
    Page,
    /// 静态布局资产，相对 `static/budding/pages/`。
    Asset(&'static str),
    /// 前端运行时特例（终端 wsUrl、安装确认内存态、插件随包 schema）。
    Special(&'static str),
}

impl PageKind {
    fn schema(self, prefix: &str) -> String {
        match self {
            Self::Page => SKIFF_PAGE.to_string(),
            Self::Asset(name) => format!("{prefix}/static/budding/pages/{name}"),
            Self::Special(tag) => format!("skiff:{tag}"),
        }
    }
}

/// 已迁移到 budding 的内置菜单键 →（相对入口前缀的路径，页面来源）。
///
/// 空路径 = 入口根（概览）。未登记的键保留内核深链，走 `href` 跳转（插件功能页与
/// 尚未迁移的旧页面）。
const BUILTIN_PAGES: &[(&str, &str, PageKind)] = &[
    ("overview", "", PageKind::Page),
    ("core/sites/list", "/sites", PageKind::Page),
    ("core/sites/web", "/sites/web", PageKind::Page),
    ("core/sites/env", "/sites/runtimes", PageKind::Page),
    (
        "core/docker/containers",
        "/docker/containers",
        PageKind::Page,
    ),
    (
        "core/docker/images",
        "/docker/images",
        PageKind::Asset("docker-images.json"),
    ),
    (
        "core/docker/networks",
        "/docker/networks",
        PageKind::Asset("docker-networks.json"),
    ),
    (
        "core/docker/volumes",
        "/docker/volumes",
        PageKind::Asset("docker-volumes.json"),
    ),
    ("core/docker/compose", "/docker/compose", PageKind::Page),
    ("core/docker/store", "/docker/apps", PageKind::Page),
    ("core/plugins/installed", "/plugins", PageKind::Page),
    ("core/plugins/updates", "/plugins/updates", PageKind::Page),
    ("core/plugins/store", "/plugins/store", PageKind::Page),
    ("core/tasks/scheduled", "/tasks/schedules", PageKind::Page),
    ("core/tasks/jobs", "/tasks/jobs", PageKind::Page),
    ("core/tasks/audit", "/tasks/audit", PageKind::Page),
    ("core/files", "/files", PageKind::Page),
    ("core/files/trash", "/files/trash", PageKind::Page),
    ("core/files/quotas", "/files/quotas", PageKind::Page),
    (
        "core/settings/security",
        "/settings/security",
        PageKind::Page,
    ),
    ("core/settings/menu", "/settings/menu", PageKind::Page),
    ("core/settings/ui", "/settings/ui", PageKind::Page),
    ("core/docker/settings", "/docker/settings", PageKind::Page),
];

fn builtin_page(key: &str) -> Option<(&'static str, PageKind)> {
    BUILTIN_PAGES
        .iter()
        .find(|(k, _, _)| *k == key)
        .map(|(_, path, kind)| (*path, *kind))
}

/// 页内互斥子视图（L3）：只有隐藏路由需要它，默认视图就是 L2 自身。
#[derive(Clone)]
struct Subview {
    /// 路径模式，`:name` 为参数段（与 budding 路由的模式语法一致）。
    pattern: &'static [&'static str],
    /// 侧栏高亮落点（L2 路径）。
    menu: &'static str,
    title: &'static str,
    /// 模式里的参数段匹配到这些字面量时**不命中**（`/sites/new` 不是站点详情）。
    blocked: &'static [&'static str],
    /// （标题，附加路径段）；第一个是默认视图，不单独登记路由。
    tabs: &'static [(&'static str, &'static [&'static str])],
}

const SUBVIEWS: &[Subview] = &[
    Subview {
        pattern: &["sites", "web"],
        menu: "/sites/web",
        title: "Web 服务",
        blocked: &[],
        tabs: &[
            ("状态", &[]),
            ("配置", &["config"]),
            ("日志", &["logs"]),
            ("模块", &["modules"]),
        ],
    },
    Subview {
        pattern: &["sites", ":id"],
        menu: "/sites",
        title: "站点详情",
        blocked: &["new", "list", "runtimes", "web"],
        tabs: &[
            ("概览", &[]),
            ("域名", &["domains"]),
            ("配置", &["config"]),
            ("证书", &["ssl"]),
            ("备份", &["backup"]),
            ("日志", &["logs"]),
        ],
    },
    Subview {
        pattern: &["sites", "runtimes", ":id"],
        menu: "/sites/runtimes",
        title: "运行环境详情",
        blocked: &[],
        tabs: &[
            ("基础信息", &[]),
            ("配置", &["config"]),
            ("扩展", &["extensions"]),
            ("站点", &["sites"]),
            ("管理", &["manage"]),
            ("日志", &["logs"]),
        ],
    },
    // 插件中心：左栏只留「插件中心」入口，「可更新」收进页内三级菜单。
    Subview {
        pattern: &["plugins"],
        menu: "/plugins",
        title: "插件中心",
        blocked: &[],
        tabs: &[("已安装", &["installed"]), ("可更新", &["updates"])],
    },
];

/// 菜单不出现、但地址栏直达与列表行内跳转都要命中的详情路由。
///
/// 列口径：（路径模式，标题，页面来源，侧栏高亮落点）。
const DETAIL_ROUTES: &[(&str, &str, PageKind, &str)] = &[
    ("/sites/new", "新建站点", PageKind::Page, "/sites"),
    ("/sites/:id", "站点详情", PageKind::Page, "/sites"),
    (
        "/sites/runtimes/:id",
        "运行环境详情",
        PageKind::Page,
        "/sites/runtimes",
    ),
    (
        "/docker/containers/new",
        "新建容器",
        PageKind::Page,
        "/docker/containers",
    ),
    (
        "/docker/containers/:id",
        "容器详情",
        PageKind::Page,
        "/docker/containers",
    ),
    (
        "/tasks/schedules/:id",
        "计划任务详情",
        PageKind::Page,
        "/tasks/schedules",
    ),
    ("/tasks/jobs/:id", "作业详情", PageKind::Page, "/tasks/jobs"),
    (
        "/docker/containers/:id/terminal",
        "容器终端",
        PageKind::Special("terminal"),
        "/docker/containers",
    ),
    (
        "/docker/containers/:id/logs",
        "容器日志",
        PageKind::Page,
        "/docker/containers",
    ),
    (
        "/tasks/jobs/:id/logs",
        "作业日志",
        PageKind::Page,
        "/tasks/jobs",
    ),
    ("/files/view", "代码查看器", PageKind::Page, "/files"),
    ("/files/trash", "回收站", PageKind::Page, "/files"),
    ("/files/quotas", "配额管理", PageKind::Page, "/files"),
    (
        "/settings/menu",
        "菜单设置",
        PageKind::Page,
        "/settings/security",
    ),
    (
        "/docker/settings",
        "Docker 设置",
        PageKind::Page,
        "/docker/settings",
    ),
    (
        "/settings/ui",
        "界面设置",
        PageKind::Page,
        "/settings/security",
    ),
    ("/plugin/:id", "插件详情", PageKind::Page, "/plugins"),
    (
        "/plugins/store/confirm",
        "安装确认",
        PageKind::Special("store-confirm"),
        "/plugins/store",
    ),
];

mod page;
mod routes;
#[cfg(test)]
mod tests;

use page::*;
use routes::build_routes;
use routes::RouteData;

/// 壳页的 JSON 入口：路由表与页面取数地址。
pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/routes", get(routes::routes))
        .route("/ui/v1/page", get(page::page))
}
