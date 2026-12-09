//! 路由投影与页面来源解析的纯函数用例。

use super::*;

use super::*;

fn src(path: &str, search: &str) -> PageSource {
    page_source("/p", path, &Search::parse(search))
}

fn url(path: &str, search: &str) -> String {
    src(path, search).schema_url.expect("应给出取数地址")
}

#[test]
fn list_pages_point_at_their_ui_endpoint() {
    assert_eq!(url("/", ""), "/ui/v1/overview?schema=true");
    assert_eq!(url("/sites", ""), "/ui/v1/sites?limit=1&schema=true");
    assert_eq!(
        url("/docker/containers", ""),
        "/ui/v1/containers?limit=1&schema=true"
    );
    assert_eq!(
        url("/docker/containers", "filter=error"),
        "/ui/v1/containers?filter=error&limit=1&schema=true"
    );
}

#[test]
fn detail_pages_carry_path_params_into_the_endpoint() {
    assert_eq!(url("/sites/abc.example", ""), "/ui/v1/sites/abc.example");
    assert_eq!(
        url("/sites/abc.example/config", ""),
        "/ui/v1/sites/abc.example?tab=config"
    );
    assert_eq!(
        url("/sites/runtimes/rt1/manage", ""),
        "/ui/v1/runtimes/rt1?tab=manage&schema=true"
    );
    // 站点日志是独立端点，不能退化成 `?tab=logs`。
    assert_eq!(
        url("/sites/abc.example/logs", "stream=error&tail=500&q=502"),
        "/ui/v1/sites/abc.example/logs?stream=error&tail=500&q=502&schema=true"
    );
    assert_eq!(
        url("/sites/abc.example/logs", ""),
        "/ui/v1/sites/abc.example/logs?stream=access&tail=200&schema=true"
    );
}

#[test]
fn page_subnav_lists_tabs_and_marks_active() {
    let nav = subnav("/p", "/sites/web/config").expect("应命中 Web 服务子视图");
    assert_eq!(nav.active, "/p/sites/web/config");
    let titles: Vec<&str> = nav.tabs.iter().map(|t| t.title.as_str()).collect();
    assert_eq!(titles, vec!["状态", "配置", "日志", "模块"]);
    assert_eq!(nav.tabs[0].path, "/p/sites/web");
    assert_eq!(nav.tabs[1].path, "/p/sites/web/config");
    // 默认视图（无附加段）也要能定位到第一个 tab。
    assert_eq!(
        subnav("/p", "/sites/web").map(|n| n.active),
        Some("/p/sites/web".to_string())
    );
}

#[test]
fn page_subnav_keeps_path_params_and_encodes_them() {
    let nav = subnav("/p", "/sites/runtimes/rt%201/extensions").expect("应命中运行环境详情");
    assert_eq!(nav.tabs.len(), 6);
    assert_eq!(nav.active, "/p/sites/runtimes/rt%201/extensions");
    assert_eq!(nav.tabs[0].path, "/p/sites/runtimes/rt%201");

    // `/sites/a.com/logs` 是独立端点，但仍属于站点详情的「日志」tab。
    let site = subnav("/p", "/sites/a.com/logs").expect("应命中站点详情");
    assert_eq!(site.tabs.len(), 6);
    assert_eq!(site.active, "/p/sites/a.com/logs");
}

#[test]
fn page_subnav_node_is_native_toggle() {
    let node = subnav_node("/p", "/sites/web/logs", None).expect("应生成菜单节点");
    assert_eq!(node["type"], "btn-toggle");
    // 样式只来自 budding props；`mb-4` 是框架既有工具类。`flex-shrink-0`
    // 防止长页面把子导航压成 0 高（flex 容器的默认收缩）。
    assert_eq!(node["className"], "mb-4 flex-shrink-0");
    let props = &node["props"];
    assert_eq!(props["variant"], "text");
    assert_eq!(props["color"], "primary");
    assert_eq!(props["modelValue"], "/p/sites/web/logs");
    let items = props["items"].as_array().expect("菜单项数组");
    assert_eq!(items.len(), 4);
    assert_eq!(items[0]["label"], "状态");
    assert_eq!(items[2]["value"], "/p/sites/web/logs");
    assert_eq!(node["onEvent"]["change"][0]["type"], "navigate");
    assert!(subnav_node("/p", "/sites", None).is_none());
}

#[test]
fn page_subnav_skips_list_new_and_unknown_paths() {
    // L2 列表、新建页与不存在的子页都不该出现三级菜单。
    assert!(subnav("/p", "/sites/runtimes").is_none());
    assert!(subnav("/p", "/sites/new").is_none());
    assert!(subnav("/p", "/sites/web/nope").is_none());
    assert!(subnav("/p", "/sites/a.com/unknown").is_none());
    assert!(subnav("/p", "/files").is_none());
}

#[test]
fn query_values_are_decoded_then_reencoded() {
    // `Search` 拿到的是 axum 解码后的原始串；回填 URL 必须重新编码。
    assert_eq!(
        url("/files", "path=%2Fvar%2Fwww%2Fa+b"),
        "/ui/v1/files?path=%2Fvar%2Fwww%2Fa%20b&schema=true"
    );
    assert_eq!(url("/files", ""), "/ui/v1/files?schema=true");
    assert_eq!(
        url("/tasks/schedules", "q=a%26b"),
        "/ui/v1/tasks?limit=1&schema=true&q=a%26b"
    );
}

#[test]
fn entry_prefix_is_normalized_to_absolute_form() {
    // 配置存的是 `p`（挂载时才补斜杠），路由 path 与资产 URL 都要绝对形式，
    // 否则下发的 `p/sites` 与浏览器地址栏的 `/p/sites` 对不上。
    assert_eq!(mount_prefix("p"), "/p");
    assert_eq!(mount_prefix("/p"), "/p");
    assert_eq!(mount_prefix("/p/"), "/p");
}

#[test]
fn web_page_whitelists_views_and_only_logs_carry_filters() {
    assert_eq!(url("/sites/web", ""), "/ui/v1/web?view=status&schema=true");
    assert_eq!(
        url("/sites/web/modules", ""),
        "/ui/v1/web?view=modules&schema=true"
    );
    assert_eq!(
        url("/sites/web/unknown", ""),
        "/ui/v1/web?view=status&schema=true"
    );
    assert_eq!(
        url(
            "/sites/web/logs",
            "type=error&lines=500&level=warn&status=500&q=oops"
        ),
        "/ui/v1/web?view=logs&schema=true&kind=error&lines=500&level=warn&auto=0&status=500&q=oops"
    );
}

#[test]
fn audit_page_forwards_keyword_and_category_filters() {
    assert_eq!(
        url("/tasks/audit", "q=admin&category=task"),
        "/ui/v1/audit?limit=50&schema=true&q=admin&category=task"
    );
    // 空分类不写进地址，保持与关键字筛选同一口径。
    assert_eq!(
        url("/tasks/audit", "q=admin&category="),
        "/ui/v1/audit?limit=50&schema=true&q=admin"
    );
}

#[test]
fn shell_specials_stay_in_the_shell() {
    // 这三类结构离不开浏览器或内存态，不能由服务端给 URL。
    assert_eq!(
        src("/docker/containers/c1/terminal", "").special,
        Some("terminal")
    );
    assert_eq!(
        src("/plugins/store/confirm", "").special,
        Some("store-confirm")
    );
    assert_eq!(
        src("/plugins/com.skiff.monitor/history", "").special,
        Some("plugin-view")
    );
    assert_eq!(
        src("/files/view", "").special,
        Some("missing-path"),
        "缺 path 要给友好的缺参提示，而不是让端点报 400"
    );
}

#[test]
fn files_trash_and_quotas_route_to_ui_v1() {
    // 回收站与配额已收口到 `/ui/v1/files/*`，不再走入口前缀下的遗留端点。
    assert_eq!(url("/files/trash", ""), "/ui/v1/files/trash?schema=true");
    assert_eq!(url("/files/quotas", ""), "/ui/v1/files/quotas?schema=true");
    // 静态布局资产仍挂在入口前缀下，前缀不能丢。
    assert_eq!(
        url("/docker/images", ""),
        "/p/static/budding/pages/docker-images.json"
    );
}

#[test]
fn encoded_path_segments_are_decoded_once() {
    // 前端传的是原样 pathname（段内可能已编码）；回填端点地址时不能再编码一次。
    assert_eq!(
        url("/sites/a%2Eb", ""),
        "/ui/v1/sites/a.b",
        "%2E 应解码后原样回填"
    );
    assert_eq!(
        url("/sites/demo%20site", ""),
        "/ui/v1/sites/demo%20site",
        "空格解码后重新编码一次"
    );
}

#[test]
fn plugin_info_page_uses_singular_resource_segment() {
    assert_eq!(
        url("/plugin/com.skiff.monitor", ""),
        "/ui/v1/plugins/com.skiff.monitor?schema=true"
    );
    assert!(
        DETAIL_ROUTES
            .iter()
            .any(|(path, _, _, _)| *path == "/plugin/:id"),
        "插件详情必须登记为 /plugin/:id"
    );
    // 旧地址不再有页面来源，避免两个信息页入口并存。
    assert!(src("/plugins/com.skiff.monitor", "").schema_url.is_none());
}

#[test]
fn unknown_path_has_no_source() {
    let empty = src("/nope/deep/path", "");
    assert!(empty.schema_url.is_none() && empty.special.is_none());
}

#[test]
fn decode_component_handles_percent_and_plus() {
    assert_eq!(decode_component("a+b"), "a b");
    assert_eq!(decode_component("%2Fvar%2Fwww"), "/var/www");
    assert_eq!(decode_component("100%"), "100%", "残缺转义按字面保留");
    assert_eq!(decode_component("%zz"), "%zz");
}

fn menu_with(groups: Vec<skiff_app::menu::MenuGroup>) -> skiff_app::menu::PageMenu {
    skiff_app::menu::PageMenu {
        groups,
        pinned: Vec::new(),
    }
}

fn group(key: &str, items: Vec<skiff_app::menu::MenuLink>) -> skiff_app::menu::MenuGroup {
    skiff_app::menu::MenuGroup {
        key: key.to_string(),
        label: key.to_string(),
        icon: "globe".to_string(),
        href: String::new(),
        active: false,
        items,
        empty: None,
    }
}

fn item(key: &str, icon: &str) -> skiff_app::menu::MenuLink {
    skiff_app::menu::MenuLink {
        key: key.to_string(),
        label: key.to_string(),
        href: format!("/p/{key}"),
        active: false,
        icon: icon.to_string(),
        plugin: false,
        pinnable: true,
        pinned: false,
    }
}

#[test]
fn routes_project_menu_tree_with_prefix_and_icons() {
    let menu = menu_with(vec![group("sites", vec![item("core/files", "file")])]);
    let routes = build_routes("/p", &menu, &HashMap::new());
    // 菜单路由在前（隐藏的详情/子视图路由随后追加）。
    let group_route = routes.first().expect("菜单至少投影出一条路由");
    assert_eq!(group_route.path, "/p/__menu/sites");
    assert_eq!(group_route.icon.as_deref(), Some("mdi-web"));
    assert!(!group_route.hidden, "菜单分组自身不该是隐藏路由");
    let children = group_route.children.as_ref().expect("分组必须有子项");
    assert_eq!(children[0].path, "/p/files");
    assert_eq!(children[0].schema.as_deref(), Some(SKIFF_PAGE));
    assert_eq!(children[0].icon.as_deref(), Some("mdi-file-document"));
}

#[test]
fn unmigrated_menu_item_keeps_kernel_deeplink() {
    let menu = menu_with(vec![group("tools", vec![item("core/legacy", "tools")])]);
    let routes = build_routes("/p", &menu, &HashMap::new());
    let child = &routes[0].children.as_ref().unwrap()[0];
    assert_eq!(child.path, "/p/__menu-item/core%2Flegacy");
    assert_eq!(child.href.as_deref(), Some("/p/core/legacy"));
    assert_eq!(child.target.as_deref(), Some("_self"));
}

#[test]
fn hidden_detail_routes_are_registered_outside_the_menu() {
    let menu = menu_with(Vec::new());
    let routes = build_routes("/p", &menu, &HashMap::new());
    let paths: Vec<&str> = routes.iter().map(|r| r.path.as_str()).collect();
    assert!(paths.contains(&"/p/sites/:id"), "{paths:?}");
    assert!(
        paths.contains(&"/p/docker/containers/:id/terminal"),
        "{paths:?}"
    );
    // 子视图：默认视图不登记，其余每个 tab 一条。
    assert!(paths.contains(&"/p/sites/:id/config"), "{paths:?}");
    assert!(!paths.contains(&"/p/sites/:id/"), "{paths:?}");
    assert_eq!(
        routes
            .iter()
            .find(|r| r.path == "/p/sites/:id/logs")
            .and_then(|r| r.title.as_str().split(" · ").nth(1)),
        Some("日志")
    );
}
