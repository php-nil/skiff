//! 站点详情页 · 概览 tab。
//!
//! 顶部指标卡（状态/类型/HTTPS/运行环境）+ 站点信息卡片（目录、附加域名、创建时间）。

use serde_json::{json, Value};

use super::super::schema_kit::{self as kit, metric_card};
use super::*;
use crate::util::encode_uri_component;

pub fn section(data: &SiteDetailData, prefix: &str) -> Vec<Value> {
    let site = &data.site;
    let file_href = |path: &str| format!("{prefix}/files?path={}", encode_uri_component(path));
    let mut rows = vec![
        (
            "站点目录",
            site.root_dir.clone(),
            Some(file_href(&site.root_dir)),
        ),
        (
            "文档根",
            site.index_dir.clone(),
            Some(file_href(&site.index_dir)),
        ),
        (
            "附加域名",
            if site.aliases.is_empty() {
                "—".to_string()
            } else {
                site.aliases.join("、")
            },
            None,
        ),
        ("创建时间", site.created_at.clone(), None),
    ];
    if !site.runtime_shared_hint.is_empty() {
        rows.push(("共享提示", site.runtime_shared_hint.clone(), None));
    }

    let mut body = Vec::new();
    if data.runtime_down && !data.runtime_alert.is_empty() {
        body.push(kit::alert(
            "warning",
            "运行环境不可用",
            data.runtime_alert.clone(),
        ));
    }
    // 状态卡绑定页面数据域（`SiteDetailData` 的站点字段是 flatten 的，直接挂
    // `data.status`），启停后随 `data.status` 自动换文案与配色；两张卡按
    // `visibleOn` 二选一，避免把动态颜色写进静态属性。
    let mut status_on = metric_card(
        "状态",
        "${data.status.label}",
        "",
        "站点状态",
        Some("success"),
    );
    status_on["visibleOn"] = json!("${data.status.code === 'running'}");
    let mut status_off = metric_card("状态", "${data.status.label}", "", "站点状态", None);
    status_off["visibleOn"] = json!("${data.status.code !== 'running'}");
    // 顶部指标条：状态 / 类型 / HTTPS / 运行环境一眼可扫，明细与操作往下放。
    body.push(json!({
        "type": "grid",
        "props": { "columns": 4, "gap": 12 },
        "content": { "body": [
            status_on,
            status_off,
            metric_card("类型", site.type_label.as_str(), "", "站点类型", None),
            metric_card("HTTPS", site.https.label.as_str(), "", "证书", None),
            metric_card(
                "运行环境",
                if site.runtime_label.is_empty() {
                    "静态"
                } else {
                    site.runtime_label.as_str()
                },
                "",
                "接入方式",
                None,
            )
        ] }
    }));

    let row_nodes: Vec<Value> = rows
        .into_iter()
        .map(|(label, value, href)| {
            let mut line = vec![
                json!({ "type": "text", "props": { "text": label, "weight": "medium" } }),
                json!({ "type": "text", "props": { "text": value } }),
            ];
            if let Some(href) = href {
                line.push(json!({
                    "type": "link",
                    "props": { "text": "打开文件管理", "href": href }
                }));
            }
            kit::flex(json!({ "gap": 12, "align": "center" }), line)
        })
        .collect();
    body.push(kit::card("站点信息", row_nodes));

    if !data.can_manage {
        body.push(kit::alert(
            "info",
            "",
            "写操作需要管理员权限；当前为只读视图。",
        ));
    }
    body
}

/// 概览页头右侧的站点操作：启停、默认、删除。
///
/// 全部为声明式动作：`request` 写接口 + `refreshPage` 重建当前页 Schema
/// （侧栏、路由、页签不动），成功提示在 `messages.success`，不经过壳脚本。
/// 按钮文案与启停方向由服务端按当前状态决定，不依赖页面数据域做条件渲染。
pub fn header_actions(data: &SiteDetailData, prefix: &str) -> Vec<Value> {
    let site = &data.site;
    if !data.can_manage {
        return Vec::new();
    }
    let base = format!("{}/sites/{}", kit::API_BASE, site.id);
    let refresh = json!({ "type": "refreshPage" });
    let mut actions = Vec::new();

    // 启动 / 停止：停止前确认，成功后重建页面。
    if site.status.code == "running" {
        actions.push(json!({
            "type": "button",
            "props": { "text": "停止站点", "color": "warning", "variant": "tonal" },
            "onEvent": { "click": { "actions": [
                {
                    "type": "confirm",
                    "props": {
                        "title": "停止站点",
                        "content": format!("停止后 {} 会立即不可访问，确认停止？", site.domain),
                        "color": "error"
                    }
                },
                kit::post_request(format!("{base}/stop"), None, "站点已停止", "停止站点失败"),
                refresh.clone()
            ] } }
        }));
    } else {
        actions.push(json!({
            "type": "button",
            "props": { "text": "启动站点", "color": "primary", "variant": "tonal" },
            "onEvent": { "click": { "actions": [
                kit::post_request(format!("{base}/start"), None, "站点已启动", "启动站点失败"),
                refresh.clone()
            ] } }
        }));
    }

    // 默认站点：文案与 `enabled` 由服务端按当前状态决定，刷新后自然切换。
    let (text, enabled, success, error) = if site.is_default {
        ("取消默认站点", false, "已取消默认站点", "取消默认站点失败")
    } else {
        ("设为默认站点", true, "已设为默认站点", "设为默认站点失败")
    };
    actions.push(json!({
        "type": "button",
        "props": { "text": text, "color": "secondary", "variant": "tonal" },
        "onEvent": { "click": { "actions": [
            kit::post_request(
                format!("{base}/default"),
                Some(json!({ "enabled": enabled })),
                success,
                error
            ),
            refresh.clone()
        ] } }
    }));

    // 删除：确认 + 写请求 + 回列表（站点已不存在，不能再 reload）。
    actions.push(json!({
        "type": "button",
        "props": { "text": "删除站点", "color": "danger", "variant": "text" },
        "onEvent": { "click": { "actions": [
            {
                "type": "confirm",
                "props": {
                    "title": "删除站点",
                    "content": "删除后不可恢复：站点目录、配置与证书会一并移除。",
                    "color": "error",
                    "confirmText": "确认删除",
                    "requireText": site.domain
                }
            },
            kit::post_request(
                format!("{base}/delete"),
                Some(json!({ "confirm": site.domain })),
                "站点已删除",
                "删除站点失败"
            ),
            { "type": "navigate", "props": { "url": format!("{prefix}/sites/list") } }
        ] } }
    }));
    actions
}
