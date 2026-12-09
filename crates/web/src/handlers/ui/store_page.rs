//! 商店页 Schema：目录快照、分区条目与安装/卸载行操作。
//!
//! 插件市场与 Docker 应用目录共用本模块，由 `scope` 决定标题、筛选表单与分区：
//! - `plugins`：插件条目（安装 / 升级 / 卸载）；
//! - `docker_apps`：Docker 应用模板（只读清单）。
//!
//! 安装确认页不在服务端：它依赖上一步 `POST /store/install` 返回的一次性 token，
//! 只存在于浏览器内存（见 09-JSON_PAGES.md 的例外表）。

use super::schema_kit::{self as kit, flag, num, text, TableOpts};
use serde_json::{json, Value};

fn filter_form(
    keyword: &str,
    category: &str,
    page: i64,
    categories: &[Value],
    base: &str,
    scope: &str,
) -> Value {
    let mut items: Vec<(&str, &str)> = vec![("全部分类", "")];
    items.extend(categories.iter().filter_map(Value::as_str).map(|c| (c, c)));
    json!({
        "type": "form",
        "onEvent": {
            "submit": [{ "type": "skiffSearch", "props": { "base": base, "scope": scope } }]
        },
        "props": { "actionsAlign": "end", "submitMode": "event" },
        "body": [
            {
                "type": "input-text",
                "props": { "name": "q", "label": "关键字（名称 / id / 说明 / 分类）", "defaultValue": keyword }
            },
            kit::select("category", "分类", category, items)
        ],
        "content": {
            "actions": [
                {
                    "type": "button",
                    "props": { "text": "刷新目录", "variant": "text" },
                    "action": {
                        "type": "skiffSearch",
                        "props": {
                            "base": base, "scope": scope, "q": keyword, "category": category,
                            "page": page.to_string(), "refresh": "1"
                        }
                    }
                },
                {
                    "type": "button",
                    "props": { "text": "重置", "variant": "text" },
                    "action": {
                        "type": "skiffSearch",
                        "props": { "base": base, "scope": scope, "q": "", "category": "", "page": "1" }
                    }
                },
                {
                    "type": "button",
                    "props": { "text": "查询", "variant": "tonal" },
                    "action": { "type": "submit" }
                }
            ]
        }
    })
}

pub fn store_schema(data: &Value, prefix: &str, scope: &str) -> Value {
    let is_docker = scope == "docker_apps";
    let mut body = Vec::new();
    let state_code = text(data, "/state/code");
    // `cached` 是正常状态（304 / TTL 内复用）：有数据时不再顶一条橙色警告。
    // 只有缓存为空且没有筛选时才提示，覆盖「未配置镜像」这类需要处理的场景。
    let cached_without_data = state_code == "cached"
        && num(data, "/total") == 0
        && text(data, "/q").is_empty()
        && text(data, "/category").is_empty();
    if !state_code.is_empty()
        && state_code != "fresh"
        && (state_code != "cached" || cached_without_data)
    {
        let message = text(data, "/message");
        body.push(kit::alert(
            if state_code == "rejected" {
                "error"
            } else {
                "warning"
            },
            &format!("目录状态：{}", text(data, "/state/label")),
            if message.is_empty() {
                "目录当前不是最新状态，展示缓存或空列表。"
            } else {
                message
            },
        ));
    }
    if flag(data, "/allow_unsigned") {
        body.push(kit::alert(
            "warning",
            "",
            "当前允许未签名渠道（开发模式），生产环境应导入固定公钥。",
        ));
    }

    let base = if is_docker {
        format!("{prefix}/docker/apps")
    } else {
        format!("{prefix}/plugins/store")
    };
    let keyword = text(data, "/q");
    let category = text(data, "/category");
    let page = num(data, "/page").max(1);
    let categories = data
        .get("categories")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    body.push(filter_form(
        keyword,
        category,
        page,
        &categories,
        &base,
        scope,
    ));
    if is_docker {
        body.push(kit::flex(
            json!({ "gap": 12, "wrap": true, "align": "center" }),
            vec![kit::nav_link(
                "前往 Docker 编排（新建项目）",
                format!("{prefix}/docker/compose"),
            )],
        ));
    }

    if let Some(sections) = data.get("sections").and_then(Value::as_array) {
        for section in sections {
            let mut items = section
                .get("items")
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
            // 提示列长期为空（只有不可安装/降级时才有文案），单独占一列既浪费宽度
            // 又让「操作」被挤窄；有提示时并入「说明」，操作链仍读原始 install_note。
            for item in items.iter_mut() {
                let note = item["note"].as_str().unwrap_or("").trim().to_string();
                let hint = item["install_note"].as_str().unwrap_or("").trim();
                if !hint.is_empty() {
                    item["note"] = json!(if note.is_empty() {
                        hint.to_string()
                    } else {
                        format!("{note} · {hint}")
                    });
                }
            }
            let mut table_body = Vec::new();
            if items.is_empty() {
                let filtered = !keyword.is_empty() || !category.is_empty();
                if filtered {
                    let mut parts = Vec::new();
                    if !keyword.is_empty() {
                        parts.push(format!("关键字「{keyword}」"));
                    }
                    if !category.is_empty() {
                        parts.push(format!("分类「{category}」"));
                    }
                    table_body.push(kit::text_line(format!(
                        "没有匹配{}的条目。",
                        parts.join(" + ")
                    )));
                    table_body.push(kit::action_button(
                        "清除筛选",
                        vec![json!({
                            "type": "skiffSearch",
                            "props": { "base": base, "scope": scope, "q": "", "category": "", "page": "1" }
                        })],
                        "tonal",
                    ));
                } else {
                    table_body.push(kit::text_line(format!(
                        "{}暂无条目",
                        text(section, "/title")
                    )));
                }
            } else {
                let columns = if is_docker {
                    json!([
                        { "key": "display_name", "label": "名称" },
                        { "key": "version", "label": "版本" },
                        { "key": "categories", "label": "分类" },
                        { "key": "note", "label": "说明" }
                    ])
                } else {
                    json!([
                        { "key": "display_name", "label": "名称" },
                        { "key": "status_label", "label": "状态" },
                        { "key": "version", "label": "版本" },
                        { "key": "categories", "label": "分类" },
                        { "key": "compatibility", "label": "兼容性" },
                        { "key": "note", "label": "说明" }
                    ])
                };
                let mut table = kit::table(columns, json!(items), "name", TableOpts::default());
                if !is_docker {
                    // 行作用域不保证带整行，安装需要的字段必须按 `${字段}` 显式下传；
                    // 否则 `args.name` 是 undefined，请求会变成 `/store/plugins/undefined/install`。
                    let mut install = kit::action_button(
                        "${action}",
                        vec![json!({
                            "type": "skiffStoreInstall",
                            "props": {
                                "name": "${name}",
                                "version": "${version}",
                                "installable": "${installable}",
                                "install_note": "${install_note}"
                            }
                        })],
                        "tonal",
                    );
                    install["visibleOn"] = json!("${show_install}");
                    let locked = json!({
                        "type": "button",
                        "props": { "text": "${action}", "variant": "text", "size": "small", "disabled": true },
                        "visibleOn": "${show_locked}"
                    });
                    let mut uninstall = kit::row_button(
                        "卸载",
                        vec![json!({
                            "type": "skiffStoreUninstall",
                            "props": { "name": "${name}" }
                        })],
                        "danger",
                    );
                    uninstall["visibleOn"] = json!("${show_uninstall}");
                    table["props"]["actionsLabel"] = json!("操作");
                    kit::set_row_actions(&mut table, vec![install, locked, uninstall]);
                }
                table_body.push(table);
            }
            let mut card = kit::card(text(section, "/title"), table_body);
            let hint = text(section, "/hint");
            if !hint.is_empty() {
                card["props"]["subtitle"] = json!(hint);
            }
            body.push(card);
        }
    }

    // 翻页：整页跳转，保留关键字、分类与 scope。
    let pages = num(data, "/pages").max(1);
    if pages > 1 {
        let mut actions = Vec::new();
        if page > 1 {
            actions.push(json!({
                "type": "button",
                "props": { "text": "上一页", "variant": "tonal" },
                "action": { "type": "skiffSearch", "props": {
                    "base": base, "scope": scope, "q": keyword, "category": category,
                    "page": (page - 1).to_string()
                } }
            }));
        }
        actions.push(kit::text_line(format!("第 {page} / {pages} 页")));
        if page < pages {
            actions.push(json!({
                "type": "button",
                "props": { "text": "下一页", "variant": "tonal" },
                "action": { "type": "skiffSearch", "props": {
                    "base": base, "scope": scope, "q": keyword, "category": category,
                    "page": (page + 1).to_string()
                } }
            }));
        }
        body.push(kit::flex(
            json!({ "gap": 12, "wrap": true, "align": "center" }),
            actions,
        ));
    }

    kit::page_with_actions(
        if is_docker {
            "Docker 应用"
        } else {
            "插件市场"
        },
        if is_docker {
            "目录里的 Docker 应用模板"
        } else {
            "已验证插件目录"
        },
        Vec::new(),
        body,
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 行操作必须显式下传安装身份：行作用域不保证带整行，缺 `${name}` 时
    /// 前端会退化成 `/store/plugins/undefined/install`。
    #[test]
    fn plugin_row_action_passes_install_identity() {
        let data = json!({
            "state": { "code": "fresh", "label": "最新" },
            "channel": "stable",
            "seq": 3,
            "can_install": true,
            "sections": [{
                "title": "插件",
                "hint": "",
                "installable": true,
                "items": [{
                    "name": "com.example.demo",
                    "display_name": "示例插件",
                    "version": "1.0.0",
                    "version_count": 1,
                    "versions": "1.0.0",
                    "categories": "",
                    "compatibility": "",
                    "updated_at": "",
                    "note": "",
                    "install_note": "",
                    "source": "",
                    "warn": "",
                    "installable": true,
                    "action": "install"
                }]
            }]
        });
        let schema = store_schema(&data, "/p", "plugins");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("\"name\":\"${name}\""), "{text}");
        assert!(text.contains("\"version\":\"${version}\""), "{text}");
        assert!(text.contains("\"type\":\"skiffStoreInstall\""), "{text}");
        // 卸载按钮与安装按钮按行字段互斥显隐。
        assert!(text.contains("\"type\":\"skiffStoreUninstall\""), "{text}");
        assert!(text.contains("\"visibleOn\":\"${show_install}\""), "{text}");
        assert!(
            text.contains("\"visibleOn\":\"${show_uninstall}\""),
            "{text}"
        );
        // 行按钮文案随条目状态在「安装 / 升级」之间切换。
        assert!(text.contains("\"text\":\"${action}\""), "{text}");
    }

    /// 分页必须把目标页码显式下传：`skiffSearch` 之前只读 q/category，点「下一页」会
    /// 丢掉 page 回到第 1 页。刷新按钮则要带 `refresh=1` 并保留当前筛选。
    #[test]
    fn pagination_and_refresh_pass_page_and_refresh() {
        let data = json!({
            "state": { "code": "cached", "label": "缓存" },
            "channel": "stable",
            "seq": 3,
            "can_install": false,
            "q": "demo",
            "category": "tool",
            "page": 2,
            "pages": 3,
            "total": 60,
            "sections": []
        });
        let schema = store_schema(&data, "/p", "plugins");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("\"page\":\"3\""), "{text}");
        assert!(text.contains("\"page\":\"1\""), "{text}");
        assert!(text.contains("\"refresh\":\"1\""), "{text}");
        assert!(text.contains("\"q\":\"demo\""), "{text}");
        assert!(text.contains("\"category\":\"tool\""), "{text}");
    }

    /// 筛选无结果时不能只说「暂无条目」，要提示是筛选造成的并给一键清除。
    #[test]
    fn empty_filtered_section_offers_reset() {
        let data = json!({
            "state": { "code": "fresh", "label": "最新" },
            "channel": "stable",
            "q": "zzz",
            "category": "tool",
            "page": 1,
            "pages": 1,
            "total": 0,
            "sections": [{ "title": "插件", "hint": "", "installable": false, "items": [] }]
        });
        let schema = store_schema(&data, "/p", "plugins");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("没有匹配"), "{text}");
        assert!(text.contains("清除筛选"), "{text}");
    }

    /// 304/TTL 内的缓存是健康状态：有数据时不应再顶橙色「目录未更新」警告。
    #[test]
    fn cached_state_with_items_has_no_status_banner() {
        let data = json!({
            "state": { "code": "cached", "label": "目录未更新" },
            "message": "本地缓存未过期（JSON TTL 一天），直接复用",
            "q": "",
            "category": "",
            "total": 8,
            "sections": []
        });
        let text = serde_json::to_string(&store_schema(&data, "/p", "plugins")).unwrap();
        assert!(!text.contains("目录状态"), "{text}");
    }

    /// 缓存为空且无筛选时要保留状态提示（例如未配置镜像地址）。
    #[test]
    fn cached_empty_state_keeps_status_banner() {
        let data = json!({
            "state": { "code": "cached", "label": "未配置" },
            "message": "尚未配置镜像地址",
            "q": "",
            "category": "",
            "total": 0,
            "sections": []
        });
        let text = serde_json::to_string(&store_schema(&data, "/p", "plugins")).unwrap();
        assert!(text.contains("目录状态"), "{text}");
    }

    /// 「提示」列长期为空，必须并进「说明」并删掉列，给操作列让出宽度。
    #[test]
    fn install_note_merges_into_description() {
        let data = json!({
            "state": { "code": "fresh", "label": "最新" },
            "q": "",
            "category": "",
            "total": 1,
            "sections": [{
                "title": "插件",
                "items": [{
                    "name": "x", "display_name": "X", "version": "1.0.0",
                    "categories": [], "compatibility": "API 1.3",
                    "note": "说明", "install_note": "需要 Docker",
                    "action": "安装", "installable": true,
                    "show_install": true, "show_locked": false, "show_uninstall": false
                }]
            }]
        });
        let text = serde_json::to_string(&store_schema(&data, "/p", "plugins")).unwrap();
        assert!(!text.contains("\"label\":\"提示\""), "{text}");
        assert!(text.contains("说明 · 需要 Docker"), "{text}");
    }

    /// Docker 页是只读清单，必须给出去编排页的入口，避免用户停在空列表上。
    #[test]
    fn docker_scope_links_to_compose() {
        let data = json!({
            "state": { "code": "fresh", "label": "最新" },
            "channel": "stable",
            "page": 1,
            "pages": 1,
            "total": 0,
            "sections": []
        });
        let schema = store_schema(&data, "/p", "docker_apps");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("/p/docker/compose"), "{text}");
    }
}
