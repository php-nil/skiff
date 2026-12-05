//! 商店页 Schema：目录快照、分区条目与内核升级通道。
//!
//! 插件市场与 Docker 应用目录共用本模块，由 `scope` 决定标题、筛选表单与分区：
//! - `plugins`：插件条目（可安装）+ 内核升级通道；
//! - `docker_apps`：Docker 应用模板（只读清单）。
//!
//! 安装确认页不在服务端：它依赖上一步 `POST /store/install` 返回的一次性 token，
//! 只存在于浏览器内存（见 09-JSON_PAGES.md 的例外表）。

use super::schema_kit::{self as kit, flag, num, text, TableOpts, API_BASE};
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
    if !state_code.is_empty() && state_code != "fresh" {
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

    body.push(kit::detail_lines(
        "目录信息",
        vec![
            format!(
                "渠道：{} · seq：{}",
                text(data, "/channel"),
                data.pointer("/seq")
                    .map(|v| v.to_string())
                    .unwrap_or_else(|| "—".into())
            ),
            format!("拉取时间：{}", {
                let v = text(data, "/fetched_at");
                if v.is_empty() {
                    "—"
                } else {
                    v
                }
            }),
            format!("来源：{}", {
                let v = text(data, "/source");
                if v.is_empty() {
                    "—"
                } else {
                    v
                }
            }),
            format!("匹配条目：{}", num(data, "/total")),
            format!(
                "公钥已配置：{}",
                if flag(data, "/key_configured") {
                    "是"
                } else {
                    "否"
                }
            ),
        ],
    ));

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
            vec![kit::link(
                "前往 Docker 编排（新建项目）",
                format!("{prefix}/docker/compose"),
            )],
        ));
    }

    let can_install = !is_docker && flag(data, "/can_install");
    if let Some(sections) = data.get("sections").and_then(Value::as_array) {
        for section in sections {
            let items = section
                .get("items")
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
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
                let mut table = kit::table(
                    json!([
                        { "key": "display_name", "label": "名称" },
                        { "key": "version", "label": "当前版本" },
                        { "key": "version_count", "label": "版本数" },
                        { "key": "versions", "label": "全部版本" },
                        { "key": "categories", "label": "分类" },
                        { "key": "compatibility", "label": "兼容性" },
                        { "key": "updated_at", "label": "更新时间" },
                        { "key": "note", "label": "说明" },
                        { "key": "install_note", "label": "提示" }
                    ]),
                    json!(items),
                    "name",
                    TableOpts::default(),
                );
                if can_install {
                    // 行操作拿不到整行数据，必须显式把安装需要的字段按 `${字段}` 传下去；
                    // 否则 `args.name` 是 undefined，请求会变成 `/store/plugins/undefined/install`。
                    table["props"]["rowActions"] = json!([kit::action_button(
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
                        "tonal"
                    )]);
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

    if !is_docker {
        let upgrade = data.get("upgrade").cloned().unwrap_or(Value::Null);
        if !upgrade.is_null() {
            let mut upgrade_lines = vec![
                format!(
                    "当前版本：{}（{}）",
                    text(&upgrade, "/current"),
                    text(&upgrade, "/arch")
                ),
                format!("目录可用版本：{}", {
                    let v = text(&upgrade, "/available");
                    if v.is_empty() {
                        "无"
                    } else {
                        v
                    }
                }),
                format!("渠道：{}", text(&upgrade, "/channel")),
                format!("最低来源版本：{}", {
                    let v = text(&upgrade, "/min_from");
                    if v.is_empty() {
                        "—"
                    } else {
                        v
                    }
                }),
            ];
            let changelog = text(&upgrade, "/changelog_url");
            if !changelog.is_empty() {
                upgrade_lines.push(format!("更新说明：{changelog}"));
            }
            let note = text(&upgrade, "/note");
            if !note.is_empty() {
                upgrade_lines.push(note.to_string());
            }
            body.push(kit::detail_lines("内核升级通道", upgrade_lines));
            let mut actions = Vec::new();
            if flag(&upgrade, "/can_download") && !text(&upgrade, "/available").is_empty() {
                actions.push(kit::action_button(
                    &format!("下载升级包 {}", text(&upgrade, "/available")),
                    vec![json!({ "type": "skiffUpgradeDownload",
                           "props": { "version": text(&upgrade, "/available") } })],
                    "tonal",
                ));
            }
            if !actions.is_empty() {
                body.push(kit::flex(json!({ "gap": 12, "wrap": true }), actions));
            }
        }
    }

    let _ = API_BASE;
    kit::page_with_actions(
        if is_docker {
            "Docker 应用"
        } else {
            "插件市场"
        },
        if is_docker {
            "目录里的 Docker 应用模板"
        } else {
            "已验证插件目录与内核升级"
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
            }],
            "upgrade": null
        });
        let schema = store_schema(&data, "/p", "plugins");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("\"name\":\"${name}\""), "{text}");
        assert!(text.contains("\"version\":\"${version}\""), "{text}");
        assert!(text.contains("\"type\":\"skiffStoreInstall\""), "{text}");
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
            "sections": [],
            "upgrade": null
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
            "sections": [{ "title": "插件", "hint": "", "installable": false, "items": [] }],
            "upgrade": null
        });
        let schema = store_schema(&data, "/p", "plugins");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("没有匹配"), "{text}");
        assert!(text.contains("清除筛选"), "{text}");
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
            "sections": [],
            "upgrade": null
        });
        let schema = store_schema(&data, "/p", "docker_apps");
        let text = serde_json::to_string(&schema).unwrap();
        assert!(text.contains("/p/docker/compose"), "{text}");
    }
}
