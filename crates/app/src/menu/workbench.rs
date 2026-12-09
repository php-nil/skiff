//! 插件视图解析（L2/L3 → 视图名）与插件信息页的关联菜单。

use skiff_model::url::menu_href;

use crate::{AppState, CurrentUser};

use super::decl::{item_view, sorted_items, visible_menu};

/// 插件工作台里的一个三级标签（契约 §3.1 L3 标签栏）。
#[derive(Debug, Clone)]
pub struct TabItem {
    /// 稳定键：`plugin/<plugin-id>/<l2>/<l3>`。
    pub key: String,
    pub local: String,
    pub label: String,
    pub href: String,
    pub icon: String,
    /// 传给壳页的视图名（manifest `view`，缺省等于 L3 `id`）。
    pub tab: String,
}

/// 一次 L3 解析结果：L2 身份 + 全部可见标签 + 当前选中项。
#[derive(Debug, Clone)]
pub struct WorkbenchTabs {
    pub l2_key: String,
    pub l2_label: String,
    pub items: Vec<TabItem>,
    pub active_key: String,
    /// 当前 L3 的局部 id；无 L3 时为空。
    pub active_local: String,
    /// 当前视图名；单视图 L2 为隐式主视图名。
    pub active_tab: String,
}

/// 插件信息页的「关联菜单」：与导航同源的角色/能力过滤，链接指向菜单深链。
#[derive(Debug, Clone)]
pub struct InfoMenuLink {
    pub label: String,
    pub href: String,
    pub icon: String,
}

#[derive(Debug, Clone)]
pub struct InfoMenuGroup {
    pub label: String,
    pub href: String,
    pub icon: String,
    pub children: Vec<InfoMenuLink>,
}

fn icon_or_dot(icon: Option<&str>) -> String {
    let name = icon.unwrap_or("dot");
    if skiff_pkgfmt::manifest::MENU_ICONS.contains(&name) {
        name.into()
    } else {
        "dot".into()
    }
}

fn declared_tabs(
    plugin_id: &str,
    prefix: &str,
    decl: &skiff_pkgfmt::ManifestMenu,
    ordered: &[&skiff_pkgfmt::MenuItem],
    active_index: Option<usize>,
) -> WorkbenchTabs {
    let key = format!("plugin/{plugin_id}/{}", decl.id);
    let items: Vec<TabItem> = ordered
        .iter()
        .map(|it| {
            let view = item_view(it);
            TabItem {
                key: format!("{key}/{}", it.id),
                local: it.id.clone(),
                label: it.label.clone(),
                href: menu_href(prefix, &format!("plugin/{plugin_id}/{view}")),
                icon: icon_or_dot(it.icon.as_deref()),
                tab: view.to_string(),
            }
        })
        .collect();
    let (active_key, active_local, active_tab) = match active_index {
        Some(i) => {
            let t = &items[i];
            (t.key.clone(), t.local.clone(), t.tab.clone())
        }
        None => (key.clone(), String::new(), decl.view.clone()),
    };
    WorkbenchTabs {
        l2_key: key,
        l2_label: decl.label.clone(),
        items,
        active_key,
        active_local,
        active_tab,
    }
}

/// 解析规范视图路由 `/{p}/plugins/{id}/{view}`：按视图名找到所属 L2/L3。
///
/// 视图名在一个插件内唯一，因此不会出现跨 L2 歧义；未知视图返回 `None`（404）。
pub fn resolve_plugin_view(
    state: &AppState,
    user: &CurrentUser,
    plugin_id: &str,
    view_raw: &str,
) -> Option<WorkbenchTabs> {
    let rec = state.db().plugin(plugin_id).ok().flatten()?;
    if !rec.enabled {
        return None;
    }
    let manifest = skiff_pkgfmt::Manifest::parse(&rec.manifest).ok()?;
    let view = super::menu_local(plugin_id, view_raw)?;
    let visible = visible_menu(&manifest, user.role().as_str(), state.docker().available());
    // 1. 按 view 名精确匹配（URL 直接带 view）。
    for decl in &visible {
        if decl.items.is_empty() {
            if decl.view == view {
                return Some(declared_tabs(
                    plugin_id,
                    &state.cfg.entry_prefix,
                    decl,
                    &[],
                    None,
                ));
            }
            continue;
        }
        let ordered = sorted_items(decl);
        if let Some(i) = ordered.iter().position(|it| item_view(it) == view) {
            return Some(declared_tabs(
                plugin_id,
                &state.cfg.entry_prefix,
                decl,
                &ordered,
                Some(i),
            ));
        }
    }
    // 2. fallback：按 L2 menu id 匹配（URL 带 L2 id，如 `/plugins/{pid}/sites`）。
    //    取其默认 view（L2 自己的 view，或第一个 L3 item）。
    for decl in &visible {
        if decl.id != view {
            continue;
        }
        if decl.items.is_empty() {
            return Some(declared_tabs(
                plugin_id,
                &state.cfg.entry_prefix,
                decl,
                &[],
                None,
            ));
        }
        let ordered = sorted_items(decl);
        let default_idx = 0;
        return Some(declared_tabs(
            plugin_id,
            &state.cfg.entry_prefix,
            decl,
            &ordered,
            Some(default_idx),
        ));
    }
    None
}

/// 返回 `(菜单分组, 默认功能页 URL)`。无 UI 的插件返回空菜单与空 URL。
pub fn plugin_info_menu(
    state: &AppState,
    user: &CurrentUser,
    plugin_id: &str,
    manifest: &skiff_pkgfmt::Manifest,
) -> (Vec<InfoMenuGroup>, String) {
    let prefix = &state.cfg.entry_prefix;
    if manifest.menu.is_empty() {
        return (Vec::new(), String::new());
    }

    let mut groups = Vec::new();
    let mut entry = String::new();
    for decl in visible_menu(manifest, user.role().as_str(), state.docker().available()) {
        let ordered = sorted_items(decl);
        let key = format!("plugin/{plugin_id}/{}", decl.id);
        let view = if ordered.is_empty() {
            decl.view.clone()
        } else {
            item_view(ordered[0]).to_string()
        };
        if entry.is_empty() {
            entry = format!("/{prefix}/plugins/{plugin_id}/{view}");
        }
        groups.push(InfoMenuGroup {
            label: decl.label.clone(),
            href: menu_href(prefix, &key),
            icon: icon_or_dot(decl.icon.as_deref()),
            children: ordered
                .iter()
                .map(|it| InfoMenuLink {
                    label: it.label.clone(),
                    href: menu_href(prefix, &format!("{key}/{}", it.id)),
                    icon: icon_or_dot(it.icon.as_deref()),
                })
                .collect(),
        });
    }
    (groups, entry)
}
