//! 路由表投影：菜单/固定页/插件视图的树构建与去重。

use super::page::mount_prefix;
use super::*;

/// 一条 budding 路由。可选字段不写就不下发（`hidden=false` 也不写）。
#[derive(Debug, Clone, Serialize)]
pub(super) struct RouteData {
    pub path: String,
    pub title: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub schema: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    #[serde(skip_serializing_if = "is_false")]
    pub hidden: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub href: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub target: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub meta: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub children: Option<Vec<RouteData>>,
}

fn is_false(v: &bool) -> bool {
    !*v
}

impl RouteData {
    fn new(path: String, title: impl Into<String>) -> Self {
        Self {
            path,
            title: title.into(),
            schema: None,
            icon: None,
            hidden: false,
            href: None,
            target: None,
            meta: None,
            children: None,
        }
    }

    fn schema(mut self, schema: String) -> Self {
        self.schema = Some(schema);
        self
    }

    /// 未登记的语义图标不落字段（`None` 会被 `skip_serializing_if` 吃掉）。
    fn icon(mut self, semantic: &str) -> Self {
        self.icon = icon_for(semantic).map(str::to_string);
        self
    }

    fn hidden(mut self) -> Self {
        self.hidden = true;
        self
    }

    fn meta(mut self, meta: serde_json::Value) -> Self {
        self.meta = Some(meta);
        self
    }

    fn children(mut self, children: Vec<RouteData>) -> Self {
        self.children = Some(children);
        self
    }

    /// 内核深链：未迁移的菜单项直接跳旧页面（同标签页）。
    fn link(mut self, href: &str) -> Self {
        self.href = Some(href.to_string());
        self.target = Some("_self".to_string());
        self
    }
}

/// 插件菜单键的视图元数据（与 `/ui/v1/menu` 同源，逐项由 manifest 解析）。
pub(super) struct PluginEntry {
    pub(super) plugin_id: String,
    pub(super) default_view: String,
    pub(super) views: Vec<MenuViewData>,
}

pub(super) fn plugin_view_path(prefix: &str, plugin_id: &str, view: &str) -> String {
    format!(
        "{prefix}/plugins/{}/{}",
        crate::util::encode_uri_component(plugin_id),
        crate::util::encode_uri_component(view)
    )
}

/// 一个菜单项 → 一条路由。插件功能页走 `/plugins/<id>/<view>`；未迁移页面给 `href`。
fn menu_route(
    prefix: &str,
    key: &str,
    label: &str,
    icon: &str,
    href: &str,
    plugins: &HashMap<String, PluginEntry>,
) -> Option<RouteData> {
    if key.starts_with("plugin/") {
        // 拿不到视图元数据就整项不出：路径拼不完整，不能退回旧工作台入口。
        let meta = plugins.get(key)?;
        let path = plugin_view_path(prefix, &meta.plugin_id, &meta.default_view);
        // 侧栏高亮必须落在「这个插件自己那一项」上：`/plugins` 是所有插件页的公共前缀，
        // 指到那里会让「插件 → 插件中心」跟着一起高亮。
        return Some(
            RouteData::new(path.clone(), label)
                .schema(PageKind::Special("plugin-view").schema(prefix))
                .icon(icon)
                .meta(json!({ "activeMenu": path })),
        );
    }
    if let Some((path, kind)) = builtin_page(key) {
        let full = if path.is_empty() {
            prefix.to_string()
        } else {
            format!("{prefix}{path}")
        };
        return Some(
            RouteData::new(full, label)
                .schema(kind.schema(prefix))
                .icon(icon),
        );
    }
    if href.is_empty() {
        return None;
    }
    Some(
        RouteData::new(
            format!(
                "{prefix}/__menu-item/{}",
                crate::util::encode_uri_component(key)
            ),
            label,
        )
        .icon(icon)
        .link(href),
    )
}

/// 按完整 URL 全局去重，保留先注册的节点（菜单投影 → 子视图 → 隐藏详情）。
fn dedupe_route_tree(routes: Vec<RouteData>, seen: &mut HashSet<String>) -> Vec<RouteData> {
    routes
        .into_iter()
        .filter_map(|mut route| {
            if !seen.insert(route.path.clone()) {
                return None;
            }
            if let Some(children) = route.children.take() {
                route.children = Some(dedupe_route_tree(children, seen));
            }
            Some(route)
        })
        .collect()
}

/// 菜单树 → 路由表。`plugins` 为插件菜单键的视图元数据（由 handler 预先解析）。
pub(super) fn build_routes(
    prefix: &str,
    menu: &skiff_app::menu::PageMenu,
    plugins: &HashMap<String, PluginEntry>,
) -> Vec<RouteData> {
    let mut routes = Vec::new();
    for (index, group) in menu.groups.iter().enumerate() {
        let order = index * 10;
        if group.items.is_empty() {
            // 一级直达（概览）：分组自身就是地址。
            if let Some(leaf) = menu_route(
                prefix,
                &group.key,
                &group.label,
                &group.icon,
                &group.href,
                plugins,
            ) {
                routes.push(leaf.meta(json!({ "order": order })));
            }
            continue;
        }
        let mut children: Vec<RouteData> = group
            .items
            .iter()
            .filter_map(|item| {
                menu_route(
                    prefix,
                    &item.key,
                    &item.label,
                    &item.icon,
                    &item.href,
                    plugins,
                )
            })
            .collect();
        // 工具空态：保留内核空态文案，指向已原生渲染的插件中心。
        if children.is_empty() {
            if let Some(empty) = &group.empty {
                children.push(
                    RouteData::new(
                        format!(
                            "{prefix}/__menu-empty/{}",
                            crate::util::encode_uri_component(&group.key)
                        ),
                        empty.text.clone(),
                    )
                    .schema(SKIFF_PAGE.to_string()),
                );
            }
        }
        if children.is_empty() {
            continue;
        }
        // 分组本身不是地址：用入口前缀下的保留段承载菜单层级，子项是绝对路径。
        routes.push(
            RouteData::new(
                format!(
                    "{prefix}/__menu/{}",
                    crate::util::encode_uri_component(&group.key)
                ),
                group.label.clone(),
            )
            .icon(&group.icon)
            .meta(json!({ "order": order }))
            .children(children),
        );
    }
    // 三级子视图：默认视图就是 L2 自身，其余各登记一条隐藏路由（不进侧栏）。
    // 参数段（`:id`）原样留在模式里，由 budding 路由按实际地址匹配。
    for sub in SUBVIEWS {
        let base = sub.pattern.join("/");
        let active_menu = format!("{prefix}{}", sub.menu);
        for (title, segs) in sub.tabs.iter().skip(1) {
            let mut path = format!("{prefix}/{base}");
            if !segs.is_empty() {
                path.push('/');
                path.push_str(&segs.join("/"));
            }
            routes.push(
                RouteData::new(path, format!("{} · {title}", sub.title))
                    .hidden()
                    .schema(SKIFF_PAGE.to_string())
                    .meta(json!({ "activeMenu": active_menu })),
            );
        }
    }
    for (path, title, kind, menu) in DETAIL_ROUTES {
        routes.push(
            RouteData::new(format!("{prefix}{path}"), *title)
                .hidden()
                .schema(kind.schema(prefix))
                .meta(json!({ "activeMenu": format!("{prefix}{menu}") })),
        );
    }
    // 插件功能页：每个非默认视图一条隐藏路由；页面结构由随包 schema 提供，
    // 壳页只做数据绑定与 RPC 转发。
    for entry in plugins.values() {
        let active = plugin_view_path(prefix, &entry.plugin_id, &entry.default_view);
        for view in &entry.views {
            if view.view == entry.default_view {
                continue;
            }
            routes.push(
                RouteData::new(
                    plugin_view_path(prefix, &entry.plugin_id, &view.view),
                    format!("{} · {}", entry.plugin_id, view.label),
                )
                .hidden()
                .schema(PageKind::Special("plugin-view").schema(prefix))
                .meta(json!({ "activeMenu": active.clone() })),
            );
        }
    }
    dedupe_route_tree(routes, &mut HashSet::new())
}

/// 插件菜单键的视图元数据；失败时返回 `None`（该菜单项整项不出路由）。
pub(super) fn plugin_entry(state: &AppState, key: &str) -> Option<PluginEntry> {
    let (plugin_id, default_view, views) = plugin_menu_views(state, key);
    if plugin_id.is_empty() || default_view.is_empty() {
        return None;
    }
    Some(PluginEntry {
        plugin_id,
        default_view,
        views,
    })
}

/// 强改密状态的最小路由树。刻意不读菜单可见性/用户隐藏偏好：恢复入口不能被
/// 个性化配置或角色菜单裁剪掉；其他页面一律不下发。
fn recovery_routes(prefix: &str) -> Vec<RouteData> {
    let security = RouteData::new(format!("{prefix}/settings/security"), "安全设置")
        .schema(PageKind::Page.schema(prefix));
    vec![RouteData::new(format!("{prefix}/settings"), "设置")
        .icon("settings")
        .children(vec![security])]
}

/// `GET /ui/v1/routes`：壳页路由表（需登录）。
///
/// 菜单可见性、顺序、角色门与用户隐藏偏好全部来自 `skiff_app::menu::build`，
/// 与 SSR 导航同源；这里只做「菜单 → budding 路由」的形状转换。
pub async fn routes(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
) -> Json<serde_json::Value> {
    let prefix = mount_prefix(&state.cfg.entry_prefix);
    let menu = skiff_app::menu::build(&state, &user, "");
    let mut plugins: HashMap<String, PluginEntry> = HashMap::new();
    for group in &menu.groups {
        for item in &group.items {
            if item.plugin {
                if let Some(entry) = plugin_entry(&state, &item.key) {
                    plugins.insert(item.key.clone(), entry);
                }
            }
        }
    }
    let must_change = user.must_change_password();
    let routes_json = build_routes(&prefix, &menu, &plugins);
    let routes_json = if must_change {
        recovery_routes(&prefix)
    } else {
        routes_json
    };
    // 插件视图清单随路由表一起下发：三级菜单按 id 找视图，与路由是同一份事实。
    // 强改密状态不向壳页暴露插件清单；恢复页不依赖它。
    let plugin_list: Vec<serde_json::Value> = if must_change {
        Vec::new()
    } else {
        plugins
            .values()
            .map(|p| {
                json!({
                    "plugin_id": p.plugin_id,
                    "default_view": p.default_view,
                    "views": &p.views,
                })
            })
            .collect()
    };
    // 三级菜单不再随路由表下发：它属于「当前页面」的输出，由 `/ui/v1/page` 按地址
    // 算好 tabs + active 一起返回（见 `subnav`），前端只把它渲染成 budding 组件。
    Json(json!({ "data": { "routes": routes_json, "plugins": plugin_list } }))
}

// ---- 页面取数地址 ------------------------------------------------------------
