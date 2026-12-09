//! `/ui/v1/page` 的页面来源解析与子导航。

use super::routes::{plugin_entry, plugin_view_path};
use super::*;

/// `/ui/v1/page` 的查询：当前**相对入口前缀**的路径与原始查询串。
///
/// 两者分开传而不是让服务端从 `Referer` 猜：壳页在客户端路由里跳转时浏览器地址栏
/// 才是唯一事实，服务端只该被动接受。
#[derive(Debug, Default, Deserialize)]
pub(super) struct PageQuery {
    #[serde(default)]
    pub path: Option<String>,
    /// 原始查询串（不带 `?`），按页面需要选择性透传。
    #[serde(default)]
    pub search: Option<String>,
}

/// 页面结构从哪来。`schema_url` 与 `special` 互斥。
#[derive(Debug, Default, Serialize, PartialEq, Eq)]
pub(super) struct PageSource {
    /// 页面 JSON 的取数地址（`/ui/v1/...` 端点、静态资产或入口前缀下的旧 JSON 端点）。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub schema_url: Option<String>,
    /// 前端运行时特例：`terminal` / `store-confirm` / `plugin-view` / `missing-path`。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub special: Option<&'static str>,
    /// 页面内三级菜单，**直接是可渲染的 budding 节点**（flex + link），由服务端拼好。
    /// 只有地址命中 `SUBVIEWS` 的某个 tab、或插件多视图时才有。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub subnav: Option<serde_json::Value>,
}

/// 三级菜单的一组互斥子视图；`active` 与 `tabs[].path` 用同一套绝对地址。
#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) struct Subnav {
    pub tabs: Vec<SubnavTab>,
    pub active: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) struct SubnavTab {
    pub title: String,
    pub path: String,
}

impl PageSource {
    fn url(url: String) -> Self {
        Self {
            schema_url: Some(url),
            special: None,
            subnav: None,
        }
    }

    fn special(tag: &'static str) -> Self {
        Self {
            schema_url: None,
            special: Some(tag),
            subnav: None,
        }
    }
}

/// 查询串的键值表（值已 percent-decode）。
pub(super) struct Search(HashMap<String, String>);

impl Search {
    pub(super) fn parse(raw: &str) -> Self {
        let mut map = HashMap::new();
        for pair in raw.trim_start_matches('?').split('&') {
            if pair.is_empty() {
                continue;
            }
            let (key, value) = match pair.split_once('=') {
                Some((k, v)) => (k, v),
                None => (pair, ""),
            };
            map.insert(decode_component(key), decode_component(value));
        }
        Self(map)
    }

    fn get(&self, key: &str) -> &str {
        self.0.get(key).map(String::as_str).unwrap_or("")
    }

    /// 取非空值，空则用默认值。
    fn or(&self, key: &str, fallback: &str) -> String {
        let value = self.get(key);
        if value.is_empty() {
            fallback.to_string()
        } else {
            value.to_string()
        }
    }
}

/// `application/x-www-form-urlencoded` 值解码：`+` 为空格，`%XX` 为字节。
pub(super) fn decode_component(raw: &str) -> String {
    let bytes = raw.as_bytes();
    let mut out: Vec<u8> = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        match bytes[i] {
            b'+' => {
                out.push(b' ');
                i += 1;
            }
            b'%' if i + 2 < bytes.len() => {
                let hex = std::str::from_utf8(&bytes[i + 1..i + 3]).ok();
                match hex.and_then(|h| u8::from_str_radix(h, 16).ok()) {
                    Some(byte) => {
                        out.push(byte);
                        i += 3;
                    }
                    None => {
                        out.push(bytes[i]);
                        i += 1;
                    }
                }
            }
            byte => {
                out.push(byte);
                i += 1;
            }
        }
    }
    String::from_utf8_lossy(&out).into_owned()
}

pub(super) fn enc(value: &str) -> String {
    crate::util::encode_uri_component(value)
}

/// `name=value` 片段，`value` 为空时整段省略（调用方负责拼 `?` / `&`）。
pub(super) fn kv(name: &str, value: &str) -> String {
    if value.is_empty() {
        String::new()
    } else {
        format!("{name}={}", enc(value))
    }
}

/// 把若干片段拼成 `?a=1&b=2`，空片段自动跳过。
pub(super) fn query(parts: &[String]) -> String {
    let mut out = String::new();
    for part in parts.iter().filter(|p| !p.is_empty()) {
        out.push(if out.is_empty() { '?' } else { '&' });
        out.push_str(part);
    }
    out
}

pub(super) fn api(path: &str) -> String {
    format!("{API}{path}")
}

/// 入口前缀的绝对形式（`/p`）。
///
/// 配置里的 `entry_prefix` 不带前导斜杠（存的是 `p`，挂载时才补），而路由 path
/// 与资产 URL 都要绝对形式——单测里传的 `/p` 也是这个口径。
pub(super) fn mount_prefix(raw: &str) -> String {
    format!("/{}", raw.trim_matches('/'))
}

/// 站点详情：`tab` 缺省即概览，未知值原样透传（端点自身按概览兜底）。
pub(super) fn site_detail(id: &str, tab: &str) -> PageSource {
    let tab = tab.to_ascii_lowercase();
    PageSource::url(format!(
        "{}{}",
        api(&format!("/sites/{}", enc(id))),
        query(&[kv("tab", &tab)])
    ))
}

/// 站点访问日志：`stream` 只认 `access` / `error`，`tail` 缺省 200。
pub(super) fn site_logs(id: &str, s: &Search) -> PageSource {
    let part = if s.get("stream") == "error" {
        "error"
    } else {
        "access"
    };
    PageSource::url(format!(
        "{}{}",
        api(&format!("/sites/{}/logs", enc(id))),
        query(&[
            format!("stream={part}"),
            format!("tail={}", enc(&s.or("tail", "200"))),
            kv("q", s.get("q")),
            "schema=true".to_string(),
        ])
    ))
}

/// 运行环境详情：`tab` 缺省 `overview`，`?file=` 只在配置视图里有意义。
pub(super) fn runtime_detail(id: &str, tab: &str, s: &Search) -> PageSource {
    let tab = tab.to_ascii_lowercase();
    let tab = if tab.is_empty() {
        "overview".to_string()
    } else {
        tab
    };
    PageSource::url(format!(
        "{}{}",
        api(&format!("/runtimes/{}", enc(id))),
        query(&[
            format!("tab={}", enc(&tab)),
            "schema=true".to_string(),
            kv("file", s.get("file")),
        ])
    ))
}

/// Web 服务页：视图来自第三段（白名单），日志视图才带筛选项。
pub(super) fn web(view: &str, s: &Search) -> PageSource {
    let view = match view.to_ascii_lowercase().as_str() {
        "config" => "config",
        "logs" => "logs",
        "modules" => "modules",
        _ => "status",
    };
    let mut parts = vec![format!("view={view}"), "schema=true".to_string()];
    if view == "logs" {
        parts.push(format!("kind={}", enc(&s.or("type", "access"))));
        parts.push(format!("lines={}", enc(&s.or("lines", "200"))));
        parts.push(format!("level={}", enc(&s.or("level", "all"))));
        parts.push(format!("auto={}", enc(&s.or("auto", "0"))));
        parts.push(kv("status", s.get("status")));
        parts.push(kv("q", s.get("q")));
    }
    PageSource::url(format!("{}{}", api("/web"), query(&parts)))
}

/// 当前地址 → 页面取数地址。
///
/// 匹配顺序即优先级：更具体的路径必须排在通配段之前（`/sites/web` 先于 `/sites/:id`，
/// `/plugins/store/confirm` 先于 `/plugins/:id/:view`）。
pub(super) fn page_source(prefix: &str, raw_path: &str, s: &Search) -> PageSource {
    let trimmed = raw_path.trim_matches('/');
    // 路径段先解码再回填：调用方传 `%2E` 还是 `.` 得到同一个端点地址，不会二次编码。
    let owned: Vec<String> = if trimmed.is_empty() {
        Vec::new()
    } else {
        trimmed.split('/').map(decode_component).collect()
    };
    let segs: Vec<&str> = owned.iter().map(String::as_str).collect();
    match segs.as_slice() {
        [] => PageSource::url(api("/overview?schema=true")),

        // 站点
        ["sites"] => PageSource::url(api("/sites?limit=1&schema=true")),
        ["sites", "new"] => PageSource::url(format!(
            "{}{}",
            api("/sites/new"),
            query(&[kv("type", s.get("type"))])
        )),
        ["sites", "web"] => web("status", s),
        ["sites", "web", view] => web(view, s),
        ["sites", "runtimes"] => PageSource::url(api("/runtimes?limit=1&schema=true")),
        ["sites", "runtimes", id] => runtime_detail(id, "overview", s),
        ["sites", "runtimes", id, "logs"] => PageSource::url(api(&format!(
            "/runtimes/{}/logs?tail=300&schema=true",
            enc(id)
        ))),
        ["sites", "runtimes", id, tab] => runtime_detail(id, tab, s),
        ["sites", id, "logs"] => site_logs(id, s),
        ["sites", id] => site_detail(id, ""),
        ["sites", id, tab] => site_detail(id, tab),

        // 容器与资源
        ["docker", "containers"] => {
            let filter = if s.get("filter") == "error" {
                "filter=error&"
            } else {
                ""
            };
            PageSource::url(api(&format!("/containers?{filter}limit=1&schema=true")))
        }
        ["docker", "containers", "new"] => PageSource::url(api("/containers/new")),
        // 终端的 ws 地址必须由浏览器按当前 origin 拼，服务端给不了。
        ["docker", "containers", _, "terminal"] => PageSource::special("terminal"),
        ["docker", "containers", id, "logs"] => PageSource::url(api(&format!(
            "/containers/{}/logs?tail=500&schema=true",
            enc(id)
        ))),
        ["docker", "containers", id] => {
            PageSource::url(api(&format!("/containers/{}?schema=true", enc(id))))
        }
        ["docker", "images"] => {
            PageSource::url(format!("{prefix}/static/budding/pages/docker-images.json"))
        }
        ["docker", "networks"] => PageSource::url(format!(
            "{prefix}/static/budding/pages/docker-networks.json"
        )),
        ["docker", "volumes"] => {
            PageSource::url(format!("{prefix}/static/budding/pages/docker-volumes.json"))
        }
        ["docker", "compose"] => PageSource::url(api("/compose?schema=true")),
        ["docker", "apps"] => PageSource::url(format!(
            "{}{}",
            api("/store"),
            query(&[
                "scope=docker_apps".to_string(),
                "schema=true".to_string(),
                kv("q", s.get("q")),
                kv("category", s.get("category")),
                kv("page", s.get("page")),
                if s.get("refresh") == "1" {
                    "refresh=1".to_string()
                } else {
                    String::new()
                },
            ])
        )),
        ["docker", "settings"] => PageSource::url(api("/settings/docker?schema=true")),

        // 任务审计：三个页面的壳页路径统一在 /tasks 下，数据接口仍按资源走
        // `/ui/v1/tasks`、`/ui/v1/jobs`、`/ui/v1/audit`（契约 §3：分组段只用于页面）。
        ["tasks", "schedules"] => PageSource::url(format!(
            "{}{}",
            api("/tasks?limit=1&schema=true"),
            if s.get("q").is_empty() {
                String::new()
            } else {
                format!("&q={}", enc(s.get("q")))
            }
        )),
        ["tasks", "jobs"] => PageSource::url(api("/jobs?limit=1&schema=true")),
        ["tasks", "jobs", id] => PageSource::url(api(&format!("/jobs/{}?schema=true", enc(id)))),
        ["tasks", "jobs", id, "logs"] => {
            PageSource::url(api(&format!("/jobs/{}/logs?schema=true", enc(id))))
        }
        ["tasks", "audit"] => PageSource::url(format!(
            "{}{}",
            api("/audit"),
            query(&[
                "limit=50".to_string(),
                "schema=true".to_string(),
                kv("q", s.get("q")),
                kv("category", s.get("category")),
                kv("cursor", s.get("cursor")),
            ])
        )),
        ["tasks", "schedules", id] => {
            PageSource::url(api(&format!("/tasks/{}?schema=true", enc(id))))
        }

        // 文件
        ["files"] => PageSource::url(format!(
            "{}{}",
            api("/files"),
            query(&[kv("path", s.get("path")), "schema=true".to_string()])
        )),
        ["files", "trash"] => PageSource::url(api("/files/trash?schema=true")),
        ["files", "quotas"] => PageSource::url(api("/files/quotas?schema=true")),
        ["files", "view"] => {
            if s.get("path").is_empty() {
                PageSource::special("missing-path")
            } else {
                PageSource::url(api(&format!(
                    "/files/read?path={}&schema=true",
                    enc(s.get("path"))
                )))
            }
        }

        // 插件与商店
        ["plugins"] => PageSource::url(api("/plugins?tab=installed&schema=true")),
        ["plugins", "updates"] => PageSource::url(api("/plugins?tab=updates&schema=true")),
        ["plugins", "store"] => PageSource::url(format!(
            "{}{}",
            api("/store"),
            query(&[
                "scope=plugins".to_string(),
                "schema=true".to_string(),
                kv("q", s.get("q")),
                kv("category", s.get("category")),
                kv("page", s.get("page")),
                if s.get("refresh") == "1" {
                    "refresh=1".to_string()
                } else {
                    String::new()
                },
            ])
        )),
        ["plugins", "store", "confirm"] => PageSource::special("store-confirm"),
        // 插件信息与管理页保留单数页面段，避免与 `/plugins/store`、`/plugins/updates`
        // 及 `/plugins/{id}/{view}` 功能页冲突；数据 API 仍统一在 `/ui/v1/plugins/{id}`。
        ["plugin", id] => PageSource::url(api(&format!("/plugins/{}?schema=true", enc(id)))),
        // 插件功能页的结构来自随包 manifest，壳页负责 RPC 绑定，不给端点地址。
        ["plugins", _, _] => PageSource::special("plugin-view"),
        // 设置
        ["settings", "security"] => PageSource::url(api("/settings/security?schema=true")),
        ["settings", "menu"] => PageSource::url(api("/settings/menu?schema=true")),
        ["settings", "ui"] => PageSource::url(api("/settings/ui?schema=true")),

        // 工具空态：内核给出的空态文案落到插件中心。
        ["__menu-empty", _] => PageSource::url(api("/plugins?tab=installed&schema=true")),

        _ => PageSource::default(),
    }
}

/// 当前地址的三级菜单：命中 `SUBVIEWS` 且剩余段正好等于某个 tab 时返回 tabs + active。
///
/// 这是「输出逻辑」的唯一位置——前端不再自己匹配路径、也不再拼菜单节点，只把
/// 结果渲染成 budding 的 `btn-toggle`。匹配顺序即优先级：字面模式（`sites/web`）
/// 必须排在参数模式（`sites/:id`）之前；`blocked` 用来排除被更具体页面占用的名字。
pub(super) fn subnav(prefix: &str, raw_path: &str) -> Option<Subnav> {
    let owned = decoded_segs(raw_path);
    let segs: Vec<&str> = owned.iter().map(String::as_str).collect();
    for sub in SUBVIEWS {
        if segs.len() < sub.pattern.len() {
            continue;
        }
        let mut params: HashMap<&str, &str> = HashMap::new();
        let mut ok = true;
        for (idx, pat) in sub.pattern.iter().enumerate() {
            match pat.strip_prefix(':') {
                Some(name) => {
                    params.insert(name, segs[idx]);
                }
                None if *pat == segs[idx] => {}
                None => {
                    ok = false;
                    break;
                }
            }
        }
        if !ok || params.values().any(|v| sub.blocked.contains(v)) {
            continue;
        }
        let rest = &segs[sub.pattern.len()..];
        let tabs: Vec<SubnavTab> = sub
            .tabs
            .iter()
            .map(|(title, tab_segs)| SubnavTab {
                title: (*title).to_string(),
                path: subview_path(prefix, sub.pattern, &params, tab_segs),
            })
            .collect();
        // 剩余段必须与某个 tab 完全一致：`/sites/a.com/unknown` 不产生菜单，
        // 否则会在一个不存在的子页上高亮第一个 tab，误导当前位置。
        let active = sub
            .tabs
            .iter()
            .zip(tabs.iter())
            .find(|((_, tab_segs), _)| *tab_segs == rest)
            .map(|(_, tab)| tab.path.clone())?;
        return Some(Subnav { tabs, active });
    }
    None
}

/// tab 的绝对地址：模式里的 `:name` 用当前地址的捕获值填充（重新编码），附加段原样拼接。
pub(super) fn subview_path(
    prefix: &str,
    pattern: &[&str],
    params: &HashMap<&str, &str>,
    segs: &[&str],
) -> String {
    let mut out = prefix.to_string();
    for pat in pattern {
        out.push('/');
        match pat.strip_prefix(':') {
            Some(name) => out.push_str(&crate::util::encode_uri_component(
                params.get(name).copied().unwrap_or(""),
            )),
            None => out.push_str(pat),
        }
    }
    for seg in segs {
        out.push('/');
        out.push_str(seg);
    }
    out
}

/// 地址按段 percent-decode；空路径给空表。
pub(super) fn decoded_segs(raw_path: &str) -> Vec<String> {
    let trimmed = raw_path.trim_matches('/');
    if trimmed.is_empty() {
        Vec::new()
    } else {
        trimmed.split('/').map(decode_component).collect()
    }
}

/// 把 tabs + active 变成 budding 节点：一个原生的 `btn-toggle`。
///
/// **不写任何自定义样式**：外观完全由 budding 的 props 决定（`variant` / `color` /
/// `rounded` / `density`），当前项高亮由组件自身实现，`change` 触点交给内置
/// `navigate`。间距用 Vuetify 既有工具类 `mb-4`，不新增 CSS 规则。
pub(super) fn subnav_node(
    prefix: &str,
    raw_path: &str,
    plugin: Option<Subnav>,
) -> Option<serde_json::Value> {
    let nav = subnav(prefix, raw_path).or(plugin)?;
    let items: Vec<serde_json::Value> = nav
        .tabs
        .iter()
        .map(|tab| json!({ "label": tab.title, "value": tab.path }))
        .collect();
    Some(json!({
        "type": "btn-toggle",
        "className": "mb-4 flex-shrink-0",
        "props": {
            "modelValue": nav.active,
            "items": items,
            "mandatory": true,
            "variant": "text",
            "color": "primary",
            "rounded": "0",
            "density": "comfortable",
            "ariaLabel": "页面子视图"
        },
        "onEvent": {
            "change": [{ "type": "navigate", "props": { "url": "${value}" } }]
        }
    }))
}

/// 插件多视图的三级菜单：视图清单在插件包里，`SUBVIEWS` 不覆盖，只能按插件元数据算。
///
/// 仅在 `/plugins/<id>/<view>` 三段以上才构建菜单；菜单构建本身有数据库读取，
/// 非插件页面不做。
pub(super) fn plugin_subnav(
    state: &AppState,
    user: &crate::CurrentUser,
    prefix: &str,
    raw_path: &str,
) -> Option<Subnav> {
    let owned = decoded_segs(raw_path);
    let segs: Vec<&str> = owned.iter().map(String::as_str).collect();
    if segs.first() != Some(&"plugins") || segs.len() < 3 {
        return None;
    }
    let id = segs[1];
    let view = segs[2];
    let menu = skiff_app::menu::build(state, user, "");
    for group in &menu.groups {
        for item in &group.items {
            if !item.plugin {
                continue;
            }
            let Some(entry) = plugin_entry(state, &item.key) else {
                continue;
            };
            if entry.plugin_id != id || entry.views.len() < 2 {
                continue;
            }
            entry.views.iter().find(|v| v.view == view)?;
            let tabs: Vec<SubnavTab> = entry
                .views
                .iter()
                .map(|v| SubnavTab {
                    title: v.label.clone(),
                    path: plugin_view_path(prefix, &entry.plugin_id, &v.view),
                })
                .collect();
            let active = plugin_view_path(prefix, &entry.plugin_id, view);
            return Some(Subnav { tabs, active });
        }
    }
    None
}

/// `GET /ui/v1/page?path=&search=`：当前地址对应的页面取数地址与三级菜单（需登录）。
///
/// 空响应（既无 `schema_url` 也无 `special`）表示地址没有对应页面，由壳页给统一提示。
pub async fn page(
    State(state): State<Arc<AppState>>,
    UiAuthUser(user): UiAuthUser,
    Query(q): Query<PageQuery>,
) -> Result<Json<serde_json::Value>, crate::error::ApiError> {
    let path = q.path.unwrap_or_default();
    if user.must_change_password() {
        let decoded: Vec<String> = path
            .trim_matches('/')
            .split('/')
            .map(decode_component)
            .collect();
        if decoded.len() != 2 || decoded[0] != "settings" || decoded[1] != "security" {
            return Err(crate::error::ApiError(AppError::Forbidden(
                "首次登录只能打开安全设置页".into(),
            )));
        }
    }
    let search = Search::parse(q.search.as_deref().unwrap_or(""));
    let prefix = mount_prefix(&state.cfg.entry_prefix);
    let mut source = page_source(&prefix, &path, &search);
    let plugin = plugin_subnav(&state, &user, &prefix, &path);
    source.subnav = subnav_node(&prefix, &path, plugin);
    Ok(Json(json!({ "data": source })))
}
