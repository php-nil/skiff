//! 商店页 Schema：目录快照、分区条目与内核升级通道。
//!
//! 插件商店与 Docker 应用商店共用本模块，由 `scope` 决定标题、筛选表单与分区：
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
            kit::select("cat", "分类", category, items)
        ],
        "content": {
            "actions": [
                {
                    "type": "button",
                    "props": { "text": "重置", "variant": "text" },
                    "action": {
                        "type": "skiffSearch",
                        "props": { "base": base, "scope": scope, "q": "", "cat": "", "page": "1" }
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
            format!("条目总数：{}", num(data, "/total")),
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
        format!("{prefix}/docker/store")
    } else {
        format!("{prefix}/plugins/store")
    };
    let keyword = text(data, "/q");
    let category = text(data, "/cat");
    let categories = data
        .get("categories")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    body.push(filter_form(keyword, category, &categories, &base, scope));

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
                table_body.push(kit::text_line(format!(
                    "{}暂无条目",
                    text(section, "/title")
                )));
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
                    table["props"]["rowActions"] = json!([kit::action_button(
                        "安装 / 升级",
                        vec![json!({ "type": "skiffStoreInstall" })],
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
    let page = num(data, "/page").max(1);
    let pages = num(data, "/pages").max(1);
    if pages > 1 {
        let mut actions = Vec::new();
        if page > 1 {
            actions.push(json!({
                "type": "button",
                "props": { "text": "上一页", "variant": "tonal" },
                "action": { "type": "skiffSearch", "props": {
                    "base": base, "scope": scope, "q": keyword, "cat": category,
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
                    "base": base, "scope": scope, "q": keyword, "cat": category,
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
            "插件商店"
        },
        if is_docker {
            "目录里的 Docker 应用模板"
        } else {
            "目录快照与插件安装"
        },
        Vec::new(),
        body,
    )
}
