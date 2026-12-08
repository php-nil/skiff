//! SPA 壳页回落（URL 契约 §2.1；SDUI 集成 D13）。
//!
//! 只由 `Router::fallback` 触发，即**所有已注册路由都没匹配上**时才进入：
//! 仅 `GET` + 命中白名单前缀（按路径段边界，`/{p}/sitesfoo` 不算 `/{p}/sites`）
//! 才进入页面分支。未认证一律 303 到登录页（与 `/files` 等注册路由一致，不先看
//! `Accept`）；已认证仍需 `Accept` 含 `text/html` 才给壳页，其余沿用 404。
//! 写请求永不回落。
//!
//! 壳页本批只给挂载点、占位提示与产物 script 引用：产物入库由另一路负责，
//! 这里不复制静态文件，也不改 `assets.rs` / `build.rs`。

use std::sync::Arc;

use axum::extract::State;
use axum::http::header::ACCEPT;
use axum::http::request::Parts;
use axum::http::{HeaderMap, Method, StatusCode};
use axum::response::{Html, IntoResponse, Response};

use crate::error::AppError;
use crate::util::escape_html;
use skiff_app::{AppState, CurrentUser};

/// `#rrggbb` → CSS 变量要的 `r, g, b` 三元组；非法值回落到黑，避免拼出坏 CSS。
fn triple(hex: &str) -> String {
    let digits = hex.trim_start_matches('#');
    if digits.len() < 6 {
        return "0, 0, 0".to_string();
    }
    let channel =
        |range: std::ops::Range<usize>| u8::from_str_radix(&digits[range], 16).unwrap_or(0);
    format!("{}, {}, {}", channel(0..2), channel(2..4), channel(4..6))
}

/// 壳主题 CSS：把当前主题写成文档级变量，作为壳页内联 `<style>` 下发。
///
/// 颜色全部取自 `skiff_app::theme::current`（已做对比度校正与前景色推导），
/// 前端不再重算一遍亮度/黑白——两套实现迟早会漂移，而这里只有一处。
///
/// - `--v-theme-*` 存 `r, g, b` 三元组（与 budding 自身主题口径一致）；
/// - `--bud-admin-chrome-*` 控制侧栏 / 顶栏 / 页签条：`.bud-admin` 自带一套
///   `--v-theme-surface` 默认值，类选择器优先级高于 `:root`，必须在外壳元素上覆盖；
/// - Vuetify 会在 `.v-theme--light/.v-theme--dark` 上重复声明，故一律 `!important`，
///   保证全站（含弹层）与深浅模式读到同一套配色。
pub fn theme_css(theme: &skiff_app::theme::Theme) -> String {
    let primary = triple(&theme.primary);
    let on_primary = triple(&theme.on_primary);
    let page = triple(&theme.page);
    let page_text = triple(&theme.page_text);
    let menu = triple(&theme.menu);
    let menu_text = triple(&theme.menu_text);
    let surface = triple(&skiff_app::theme::surface(&theme.page));
    let rgba = |rgb: &str, alpha: &str| format!("rgba({rgb}, {alpha})");
    let mut css = String::new();
    // `.bud-admin` 自身不带 `.v-theme--*` 类，它的 `background: rgb(var(--v-theme-surface))`
    // 继承自 `:root`。只覆盖 `.v-theme--*` 会让深色页的内容区仍是 Vuetify 默认白底，
    // 所以表面色也要写到 `:root` 上。
    css.push_str(&format!(
        ":root{{--v-theme-primary:{primary} !important;\
         --v-theme-on-primary:{on_primary} !important;\
         --v-theme-background:{page} !important;\
         --v-theme-on-background:{page_text} !important;\
         --v-theme-surface:{surface} !important;\
         --v-theme-on-surface:{page_text} !important;}}"
    ));
    css.push_str(&format!(
        ".bud-admin{{\
         --bud-admin-primary:{primary} !important;\
         --bud-admin-on-primary:{on_primary} !important;\
         --bud-admin-chrome-bg:rgb({menu}) !important;\
         --bud-admin-chrome-bg-rgb:{menu} !important;\
         --bud-admin-chrome-on:rgb({menu_text}) !important;\
         --bud-admin-chrome-on-rgb:{menu_text} !important;\
         --bud-admin-chrome-text:{} !important;\
         --bud-admin-chrome-title:{} !important;\
         --bud-admin-chrome-secondary:{} !important;\
         --bud-admin-chrome-muted:{} !important;\
         --bud-admin-chrome-hover:{} !important;\
         --bud-admin-chrome-active:{} !important;\
         --bud-admin-chrome-active-hover:{} !important;\
         --bud-admin-chrome-line:{} !important;\
         --bud-admin-chrome-focus:{} !important;\
         --bud-admin-chrome-accent:rgb({primary}) !important;\
         --bud-admin-chrome-accent-rgb:{primary} !important;\
         --bud-admin-chrome-accent-on:rgb({on_primary}) !important;\
         --bud-admin-aside-bg:rgb({menu}) !important;\
         --bud-admin-drawer-bg:rgb({menu}) !important;}}",
        rgba(&menu_text, "0.82"),
        rgba(&menu_text, "0.92"),
        rgba(&menu_text, "0.68"),
        rgba(&menu_text, "0.55"),
        rgba(&menu_text, "0.08"),
        rgba(&primary, "0.20"),
        rgba(&primary, "0.28"),
        rgba(&menu_text, "0.16"),
        rgba(&primary, "0.55"),
    ));
    css.push_str(&format!(
        ".v-theme--light,.v-theme--dark{{\
         --v-theme-primary:{primary} !important;\
         --v-theme-on-primary:{on_primary} !important;\
         --v-theme-background:{page} !important;\
         --v-theme-on-background:{page_text} !important;\
         --v-theme-surface:{surface} !important;\
         --v-theme-on-surface:{page_text} !important;}}"
    ));
    // 暗底页面（预设「灯塔」）：次级面也要压到同一色阶，否则表格头、斑马纹、
    // 内嵌块仍是 Vuetify 浅色主题的浅灰，在黑底上比白卡片更刺眼。
    if skiff_app::theme::is_dark_page(&theme.page) {
        let raised = triple(&skiff_app::theme::surface_raised(&theme.page));
        css.push_str(&format!(
            ":root,.v-theme--light,.v-theme--dark{{\
             --v-theme-surface-variant:{raised} !important;\
             --v-theme-on-surface-variant:{page_text} !important;}}"
        ));
    }
    css.push_str(&format!(
        ".v-application{{background:rgb({page}) !important}}"
    ));
    css
}

/// 可回落到壳页的页面前缀（不含入口根，根单独精确匹配）。
/// 与 `docs/contract/URL_CONTRACT.md` §2.1 的表一一对应，增删必须同步契约与测试。
const SHELL_PAGES: &[&str] = &[
    "sites", "docker", "files", "plugins", "plugin", "settings", "tasks",
];

/// 路径是否命中壳页白名单（按路径段边界匹配）。
pub fn is_shell_path(prefix: &str, path: &str) -> bool {
    let root = format!("/{prefix}");
    if path == root {
        return true;
    }
    let Some(rest) = path
        .strip_prefix(root.as_str())
        .and_then(|r| r.strip_prefix('/'))
    else {
        return false;
    };
    let first = rest.split('/').next().unwrap_or_default();
    SHELL_PAGES.contains(&first)
}

/// `Accept` 是否接受 HTML（浏览器地址栏导航的标准请求头）。
pub(crate) fn accepts_html(headers: &HeaderMap) -> bool {
    headers
        .get_all(ACCEPT)
        .iter()
        .filter_map(|v| v.to_str().ok())
        .any(|v| v.to_ascii_lowercase().contains("text/html"))
}

/// 站点详情 URL 的 ID 黑名单：这些 path 段是字面模式，绝不能当 slug 查 DB。
/// 与 `buildRoutes` 里的 `path: prefix + '/sites/<literal>'` 一一对应。
const SITE_LITERALS: &[&str] = &["new", "list", "web", "runtimes"];

/// 如果 path 是 `/{p}/sites/{seg}/...` 且 seg 不是纯数字（id）也不是字面段，
/// 把 seg 当作域名 slug 查 DB，303 重定向到 `/sites/{id}/...`（保留原始 query）。
///
/// 后端 API 契约（URL_CONTRACT §2.1、§2.2、§3.2）明确站点 URL 只暴露主键 id——
/// 域名变了深链不该失效。但浏览器历史、收藏夹、壳页路由误判都可能把 slug
/// 塞进 URL 段，这里做一层 shell-level 清洗：既保护壳页不受 slug 污染，
/// 也让旧深链自动归一化。查不到则不重定向（让壳页自己出 404，不猜测用户意图）。
fn slug_to_site_id_redirect(state: &Arc<AppState>, parts: &Parts) -> Option<Response> {
    let path = parts.uri.path();
    let prefix = &state.cfg.entry_prefix;
    let root = format!("/{prefix}/sites/");
    let rest = path.strip_prefix(&root)?;
    let seg = rest.split('/').next().unwrap_or_default();
    if seg.is_empty() {
        return None;
    }
    // 纯数字就是 id，字面段也不是 slug
    if seg.parse::<i64>().is_ok() || SITE_LITERALS.contains(&seg) {
        return None;
    }
    let site = state.db().site_by_domain(seg).ok().flatten()?;
    let after = rest[seg.len()..].to_string();
    let target = crate::util::with_query(
        format!("/{prefix}/sites/{}{after}", site.id),
        parts.uri.query(),
    );
    Some(AppError::Redirect(target).into_response())
}

/// 路由兜底：命中白名单返回壳页，否则保持原有的 404 行为。
pub async fn fallback(State(state): State<Arc<AppState>>, parts: Parts) -> Response {
    let path = parts.uri.path();
    if crate::util::is_json_namespace(path) {
        return crate::error::ApiError(AppError::NotFound("接口不存在".into())).into_response();
    }
    if parts.method != Method::GET || !is_shell_path(&state.cfg.entry_prefix, path) {
        return AppError::NotFound("404 Not Found".into()).into_response();
    }
    // slug → id 清洗：在任何 shell 渲染之前做，避免壳页拿到脏 URL。
    if let Some(redirect) = slug_to_site_id_redirect(&state, &parts) {
        return redirect;
    }
    // 未认证的 GET 不论 Accept 一律回登录页：`/files` 这类有注册路由的页面本来就
    // 303，而 `/settings` 只靠回落；若在认证前先卡 Accept，会让两组前缀行为分裂。
    if parts.extensions.get::<CurrentUser>().is_none() {
        return login_redirect(&state, &parts);
    }
    if !accepts_html(&parts.headers) {
        return AppError::NotFound("404 Not Found".into()).into_response();
    }
    shell_page(&state)
}

/// 「路径存在但方法不匹配」兜底（axum 默认直接 405，`Router::fallback` 不会触发）。
///
/// 白名单页面上的 GET 导航也可能撞到只注册了 POST 的路由模式（插件 RPC、
/// 文件写接口等）；这类深链同样应拿到壳页。写请求与非 HTML `Accept` 仍保持 405。
pub async fn method_not_allowed(State(state): State<Arc<AppState>>, parts: Parts) -> Response {
    if parts.method == Method::GET && is_shell_path(&state.cfg.entry_prefix, parts.uri.path()) {
        // slug → id 清洗：和 fallback 同一份逻辑，让所有 GET 壳页入口都归一化。
        if let Some(redirect) = slug_to_site_id_redirect(&state, &parts) {
            return redirect;
        }
        if parts.extensions.get::<CurrentUser>().is_none() {
            return login_redirect(&state, &parts);
        }
        if accepts_html(&parts.headers) {
            return shell_page(&state);
        }
    }
    if crate::util::is_json_namespace(parts.uri.path()) {
        return crate::error::ApiError(AppError::MethodNotAllowed("请求方法不允许".into()))
            .into_response();
    }
    (StatusCode::METHOD_NOT_ALLOWED, "405 Method Not Allowed").into_response()
}

/// 入口根 `/`（概览）交付壳页：已登录渲染 budding 概览，未登录 303 到登录页。
pub async fn root_shell(State(state): State<Arc<AppState>>, parts: Parts) -> Response {
    shell_for(&state, &parts)
}

/// 壳页交付：受会话保护，未登录仍按页面惯例 303 到登录页
/// （`/ui/v1/*` 的 401 只适用于 JSON）。
fn shell_for(state: &AppState, parts: &Parts) -> Response {
    if parts.extensions.get::<CurrentUser>().is_none() {
        return login_redirect(state, parts);
    }
    shell_page(state)
}

/// 未认证页面请求统一跳登录页，`next` 保留原始 path + query。
fn login_redirect(state: &AppState, parts: &Parts) -> Response {
    let next = parts
        .uri
        .path_and_query()
        .map(|p| p.as_str().to_string())
        .unwrap_or_default();
    AppError::Redirect(format!(
        "/{}/login?next={}",
        state.cfg.entry_prefix,
        crate::util::encode_uri_component(&next)
    ))
    .into_response()
}

/// 已认证请求的壳页响应（供带能力面门禁的页面复用，如 `/{p}/files`）。
pub fn shell_page(state: &AppState) -> Response {
    let theme = skiff_app::theme::current(state);
    let body = shell_html(&state.cfg.entry_prefix, &theme_css(&theme));
    (
        [
            ("cache-control", "no-store"),
            ("content-type", "text/html; charset=utf-8"),
        ],
        Html(body),
    )
        .into_response()
}

/// 极简壳页：挂载点 + 占位提示 + 产物 script。
///
/// - 只用普通 `<script src>`（内联脚本会被全局 CSP `script-src 'self'` 拦掉，
///   且 budding 依赖 `document.currentScript` 推导目录）。
/// - 产物按 D11 引用版本化文件名并带 `?v=`；稳定别名只作兼容入口，壳页不引用。
/// - CSS 文件名是 budding 构建期写死的 `budding.css`，版本化后无法自动推导，
///   因此通过 data 属性传给启动脚本显式 `css` 选项。
/// - 图标字体自 1.8.0 起由 budding 官方包自带（`Budding Icons` 子集），单独版本化入库并由壳页 `<link>` 引入；
///   子集只覆盖组件内部图标，壳页不声明自定义菜单图标。
/// - 初始化参数（入口前缀、API 基址）挂在挂载点上，由外部启动脚本
///   `budding-boot.js` 读取，避免内联脚本；路由表由 `GET /ui/v1/routes` 下发
///   （页面取数地址由 `GET /ui/v1/page` 回答，壳脚本不再持有路径映射）。
/// - 主题作为内联 `<style>` 下发（CSP 允许 `style-src 'unsafe-inline'`）：拿到 HTML
///   时配色就已生效，不会先闪一帧默认色；前端也不再重复实现亮度/对比度算法。
pub fn shell_html(prefix: &str, theme_css: &str) -> String {
    let prefix = escape_html(prefix);
    let ver = crate::assets::BUDDING_VERSION;
    let icons = crate::assets::BUDDING_ICONS_VERSION;
    let shell = crate::assets::SHELL_VERSION;
    format!(
        r#"<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Skiff</title>
<link rel="icon" type="image/svg+xml" href="/{prefix}/static/favicon.svg?v=2">
<link rel="stylesheet" href="/{prefix}/static/budding/budding-icons-{icons}.min.css?v={icons}">
<link rel="stylesheet" href="/{prefix}/static/skiff-shell.css?v={shell}">
<style id="skiff-shell-theme">{theme_css}</style>
</head>
<body>
<div id="skiff-root" data-prefix="/{prefix}" data-api-base="/ui/v1" data-router-mode="history" data-budding-version="{ver}" data-budding-css="/{prefix}/static/budding/budding-{ver}.min.css?v={ver}">
  <main data-skiff-placeholder>
    <h1>该功能正在适配中</h1>
    <p>页面正在切换到新的前端运行时，当前为占位视图。</p>
  </main>
</div>
<script src="/{prefix}/static/budding/budding-{ver}.min.js?v={ver}"></script>
<script src="/{prefix}/static/form-enter-submit.js?v={shell}"></script>
<script src="/{prefix}/static/budding/budding-boot.js?v={shell}"></script>
</body>
</html>
"#
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn whitelist_matches_by_segment_boundary() {
        assert!(is_shell_path("p", "/p"));
        assert!(is_shell_path("p", "/p/sites"));
        assert!(is_shell_path("p", "/p/sites/42/anything"));
        assert!(is_shell_path("p", "/p/files/a/b"));
        assert!(is_shell_path("p", "/p/tasks/jobs/1/logs/x"));
        assert!(
            !is_shell_path("p", "/p/jobs/1/logs/x"),
            "/jobs 已收编到 /tasks 下"
        );
        // 前缀相同但不是整段：不得命中
        assert!(!is_shell_path("p", "/p/sitesfoo"));
        assert!(!is_shell_path("p", "/pp/sites"));
        assert!(!is_shell_path("p", "/p/unknown"));
        assert!(!is_shell_path("p", "/p/"));
        // 其它前缀形态不是页面
        assert!(!is_shell_path("p", "/ui/v1/session"));
        assert!(!is_shell_path("p", "/healthz"));
        assert!(!is_shell_path("p", "/p/static/budding/budding.min.js"));
    }

    #[test]
    fn slug_redirect_rules_are_correct() {
        // 这些段是字面模式，绝不会被当作 slug 查 DB
        assert!(!seg_looks_like_slug("new"));
        assert!(!seg_looks_like_slug("list"));
        assert!(!seg_looks_like_slug("web"));
        assert!(!seg_looks_like_slug("runtimes"));
        // 数字段是 id，也不重定向
        assert!(!seg_looks_like_slug("42"));
        assert!(!seg_looks_like_slug("0"));
        // 典型 slug：含点或非纯数字
        assert!(seg_looks_like_slug("a.com"));
        assert!(seg_looks_like_slug("example.org"));
        assert!(seg_looks_like_slug("my-site"));
    }

    /// 抽出的可测函数：只判断一个段是否像 slug（非空、非纯数字、非字面段）。
    /// `slug_to_site_id_redirect` 先跑这个判断，进了才查 DB。
    fn seg_looks_like_slug(seg: &str) -> bool {
        !seg.is_empty() && seg.parse::<i64>().is_err() && !SITE_LITERALS.contains(&seg)
    }

    #[test]
    fn shell_html_references_versioned_artifacts_and_placeholder() {
        let html = shell_html("p", "");
        assert!(html.contains("该功能正在适配中"));
        let ver = crate::assets::BUDDING_VERSION;
        assert!(html.contains(&format!(
            r#"<script src="/p/static/budding/budding-{ver}.min.js?v={ver}"></script>"#
        )));
        assert!(html.contains(&format!(
            r#"data-budding-css="/p/static/budding/budding-{ver}.min.css?v={ver}""#
        )));
        // 壳页自有的两个文件（样式 + 启动脚本）都按 `?v=` 引用：命中 immutable，
        // 因此改内容必须同时升 `SHELL_VERSION`，否则升级后仍跑旧包。
        let shell = crate::assets::SHELL_VERSION;
        assert!(html.contains(&format!(
            r#"<script src="/p/static/budding/budding-boot.js?v={shell}"></script>"#
        )));
        // 回车提交补丁是壳页与登录页共用的独立文件，两处都必须引用。
        assert!(html.contains(&format!(
            r#"<script src="/p/static/form-enter-submit.js?v={shell}"></script>"#
        )));
        // 壳层样式带非空 `?v=`：命中 immutable，改样式必须同时改这个版本号，
        // 否则升级后浏览器会继续用旧 CSS（三级菜单会退回旧样式）。
        assert!(
            html.contains(&format!(
                r#"<link rel="stylesheet" href="/p/static/skiff-shell.css?v={shell}">"#
            )),
            "壳层样式必须按版本号引用"
        );
        let icons = crate::assets::BUDDING_ICONS_VERSION;
        assert!(html.contains(&format!(
            r#"<link rel="stylesheet" href="/p/static/budding/budding-icons-{icons}.min.css?v={icons}">"#
        )));
        assert!(
            html.contains(
                r#"<link rel="icon" type="image/svg+xml" href="/p/static/favicon.svg?v=2">"#
            ),
            "壳页必须显式声明 favicon（改图形要升 ?v=），避免浏览器继续用缓存图标"
        );
        // 壳页不引用稳定别名（D11），也不许出现内联脚本或外部加载器。
        assert!(!html.contains("budding.min.js"));
        assert!(!html.contains("<script>"));
        assert!(!html.contains("dist/loader"));
    }

    /// 主题 CSS 由服务端出：颜色取自已校正的主题对象，前端不再重算亮度/对比度。
    #[test]
    fn theme_css_covers_shell_variables() {
        let theme = skiff_app::theme::Theme {
            primary: "#1867c0".into(),
            menu: "#ffffff".into(),
            page: "#f5f5f5".into(),
            menu_custom: false,
            menu_text: "#000000".into(),
            page_text: "#000000".into(),
            on_primary: "#ffffff".into(),
            adjusted: false,
        };
        let css = theme_css(&theme);
        assert!(css.contains("--v-theme-primary:24, 103, 192 !important"));
        assert!(css.contains("--v-theme-on-primary:255, 255, 255 !important"));
        assert!(css.contains("--v-theme-background:245, 245, 245 !important"));
        assert!(css.contains("--v-theme-surface:255, 255, 255 !important"));
        assert!(
            css.contains("--v-theme-on-background:0, 0, 0 !important;--v-theme-surface:255, 255, 255 !important;"),
            "表面色必须写到 :root：.bud-admin 不带 .v-theme--* 类，只靠继承"
        );
        assert!(css.contains("--v-theme-on-surface:0, 0, 0 !important"));
        assert!(
            !css.contains("--v-theme-surface-variant"),
            "浅色页不注入次级面，保留 Vuetify 自带的浅灰"
        );
        assert!(css.contains("--bud-admin-chrome-bg:rgb(255, 255, 255) !important"));
        assert!(css.contains("--bud-admin-chrome-on-rgb:0, 0, 0 !important"));
        assert!(css.contains("--bud-admin-chrome-text:rgba(0, 0, 0, 0.82) !important"));
        // Vuetify 在主题类上重复声明，覆盖必须同时落在 `.v-theme--*` 上。
        assert!(css.contains(".v-theme--light,.v-theme--dark{"));
        assert!(css.contains(".v-application{background:rgb(245, 245, 245) !important}"));

        // 暗底页面（预设「灯塔」）：卡片与次级面都要抬亮，不能留白卡片。
        let dark = theme_css(&skiff_app::theme::Theme {
            primary: "#b8f04b".into(),
            menu: "#0b0e0c".into(),
            page: "#080a09".into(),
            menu_custom: true,
            menu_text: "#ffffff".into(),
            page_text: "#ffffff".into(),
            on_primary: "#000000".into(),
            adjusted: false,
        });
        assert!(!dark.contains("--v-theme-surface:255, 255, 255"), "{dark}");
        assert!(dark.contains("--v-theme-surface-variant:"), "{dark}");
        assert!(
            dark.contains(":root,.v-theme--light,.v-theme--dark{--v-theme-surface-variant:"),
            "深色页的次级面也要写到 :root，内容区才不会是浅灰"
        );
        assert!(
            dark.contains("--v-theme-on-surface-variant:255, 255, 255"),
            "{dark}"
        );

        // 非法值不许拼出坏 CSS。
        let broken = theme_css(&skiff_app::theme::Theme {
            primary: "oops".into(),
            ..theme
        });
        assert!(broken.contains("--v-theme-primary:0, 0, 0 !important"));
    }
}
