//! 服务端拼 UI JSON 的共享构件。
//!
//! 定位：本模块属于 **`crates/web` 的 UI 输出端**，不是内核——只拼 JSON 形状，
//! 不读业务状态、不判定权限；权限结论由各页 handler 算好后传入。
//! 与 `site_page.rs` 同一层，供各页 page 模块复用，避免每页各写一份表格骨架。

use serde_json::{json, Value};

/// `/ui/v1` 路由前缀：与壳页 `data-api-base` 一致（JSON 命名空间不带入口前缀）。
pub const API_BASE: &str = "/ui/v1";

/// 页面根节点。
pub fn page(title: impl Into<String>, subtitle: impl Into<String>, body: Vec<Value>) -> Value {
    json!({
        "type": "page",
        "props": { "title": title.into(), "subtitle": subtitle.into() },
        "body": body
    })
}

/// 带页头主操作的页面根节点（budding 1.8.7 `content.actions`）。
///
/// 标题与操作同一行、操作右对齐，窄宽度整体换行到标题下方。`actions` 为空时退回
/// 普通 [`page`]，避免声明空插槽。
pub fn page_with_actions(
    title: impl Into<String>,
    subtitle: impl Into<String>,
    actions: Vec<Value>,
    body: Vec<Value>,
) -> Value {
    if actions.is_empty() {
        return page(title, subtitle, body);
    }
    json!({
        "type": "page",
        "props": { "title": title.into(), "subtitle": subtitle.into() },
        "content": { "actions": actions },
        "body": body
    })
}

/// 一行纯文本。
pub fn text_line(text: impl Into<String>) -> Value {
    json!({ "type": "text", "props": { "text": text.into() } })
}

/// 小号说明文本（表格下方的计数、采集时间等）。
pub fn small_text(text: impl Into<String>) -> Value {
    json!({ "type": "text", "props": { "text": text.into(), "size": "small" } })
}

/// 提示条；`title` 为空时不写该字段（组件不渲染空标题）。
pub fn alert(kind: &str, title: &str, text: impl Into<String>) -> Value {
    let mut props = json!({ "type": kind, "text": text.into() });
    if !title.is_empty() {
        props["title"] = json!(title);
    }
    json!({ "type": "alert", "props": props })
}

/// 内核内页跳转：走 budding 路由的 `navigate`，不触发整页刷新。
///
/// 普通 `<a>` 点在壳内会整页重载（侧栏、页签状态全丢）；同源页面之间一律用本函数。
/// 需要重新取数的同路径 query 变化（文件目录、筛选）仍交给宿主同名动作
/// （`skiffFileOpen` / `skiffSearch`）。
pub fn nav_link(text: &str, href: impl Into<String>) -> Value {
    json!({
        "type": "button",
        "props": { "text": text, "variant": "text", "color": "primary" },
        "onEvent": { "click": { "actions": [
            { "type": "navigate", "props": { "url": href.into() } }
        ] } }
    })
}

/// 横向排布的一组节点；`props` 直接传完整 JSON 对象（gap / align / direction 任选）。
pub fn flex(props: Value, body: Vec<Value>) -> Value {
    json!({ "type": "flex", "props": props, "content": { "body": body } })
}

/// 触发宿主动作 / 内联动作链的按钮。
pub fn action_button(text: &str, actions: Vec<Value>, variant: &str) -> Value {
    let mut props = json!({ "text": text, "variant": variant });
    if variant.is_empty() {
        props = json!({ "text": text });
    }
    json!({ "type": "button", "props": props, "onEvent": { "click": { "actions": actions } } })
}

/// 行内文字按钮（表格行操作用，样式统一）。
pub fn row_button(text: &str, actions: Vec<Value>, color: &str) -> Value {
    let mut props = json!({ "text": text, "variant": "text", "size": "small" });
    if !color.is_empty() {
        props["color"] = json!(color);
    }
    json!({ "type": "button", "props": props, "onEvent": { "click": { "actions": actions } } })
}

/// 行按钮 + 自带 `onError`/`then` 的动作链（`chain` 直接作为 `click` 处理器）。
///
/// `row_button` 把动作包成 `{click:{actions:[…]}}`，数组元素必须是**带 type 的动作**；
/// budding 编译器只允许「无 type 的壳对象」（`{actions/then/onError}`）出现在处理器位置本身，
/// 不允许它做数组元素。需要失败分支的按钮因此要走这条：`chain` = 一个壳对象。
pub fn row_button_chain(text: &str, chain: Value, color: &str) -> Value {
    let mut props = json!({ "text": text, "variant": "text", "size": "small" });
    if !color.is_empty() {
        props["color"] = json!(color);
    }
    json!({ "type": "button", "props": props, "onEvent": { "click": chain } })
}

/// 挂行操作：1.9.4 起 table 只读节点顶层 `content.rowActions`，旧的
/// `props.rowActions` 会被静默忽略（行操作整列不渲染）。该区域是单节点
/// slot，多个按钮用 flex 包一层，行作用域与按钮内 `${...}` 变量不受影响。
pub fn set_row_actions(table: &mut Value, buttons: Vec<Value>) {
    if buttons.is_empty() {
        return;
    }
    if let Some(obj) = table.as_object_mut() {
        if let Some(props) = obj.get_mut("props").and_then(Value::as_object_mut) {
            props.remove("rowActions");
        }
        let content = obj.entry("content").or_insert_with(|| json!({}));
        if let Some(content) = content.as_object_mut() {
            let region = if buttons.len() == 1 {
                buttons.into_iter().next().expect("已判空")
            } else {
                flex(
                    json!({ "gap": 4, "align": "center", "wrap": false }),
                    buttons,
                )
            };
            content.insert("rowActions".into(), region);
        }
    }
}

/// 卡片：标题 + 可选说明 + 正文节点。
pub fn card(title: &str, body: Vec<Value>) -> Value {
    json!({ "type": "card", "props": { "title": title }, "content": { "body": body } })
}

/// 写操作卡片：说明 + 表单（容器限制、compose、设置页共用）。
pub fn write_card(title: &str, notice: &str, form: Value) -> Value {
    let mut body = Vec::new();
    if !notice.is_empty() {
        body.push(text_line(notice));
    }
    body.push(form);
    card(title, body)
}

/// 表单：提交只触发 `onEvent.submit` 的动作链，组件自身不发请求、不弹成功提示。
///
/// `submitMode: "event"`（budding 1.8.6 起）是这条链的**声明方式**：只做本地校验并
/// 触发 `onEvent.submit`，不请求 `api`、不执行 `onSuccess` / `onError`。此前靠
/// `api: { sendOn: false }` 假装有 api 来避开「未配置 api」警告，1.8.6 后那套
/// 注入（含插件 schema 的 no-op api）全部删除。
pub fn form(submit: Value, fields: Vec<Value>, submit_text: &str, initial: Option<Value>) -> Value {
    let mut node = form_body(submit, fields, initial);
    node["content"] = json!({
        "actions": [
            {
                "type": "button",
                "props": { "text": submit_text, "color": "primary" },
                "action": { "type": "submit" }
            }
        ]
    });
    node
}

/// 不带自身动作区的表单：提交 / 重置按钮交给弹窗页脚（budding 1.8.5 起，
/// 页脚的 `submit` / `reset` 解析本图层唯一表单）。
pub fn form_body(submit: Value, fields: Vec<Value>, initial: Option<Value>) -> Value {
    let mut props = json!({
        "submitMode": "event",
        "actionsAlign": "end"
    });
    if let Some(initial) = initial {
        props["initialValues"] = initial;
    }
    json!({
        "type": "form",
        "props": props,
        "onEvent": { "submit": [submit] },
        "body": fields
    })
}

/// 弹窗表单规格：按钮统一放图层页脚（重置 / 取消 / 提交），正文可带一行说明。
pub struct DialogForm<'a> {
    pub text: &'a str,
    pub variant: &'a str,
    pub title: &'a str,
    pub width: u32,
    pub submit: Value,
    pub fields: Vec<Value>,
    pub initial: Option<Value>,
    pub submit_text: &'a str,
    pub notice: &'a str,
}

/// 打开「弹窗 + 表单」的按钮。页脚按钮不需要表单上下文，滚动时吸底可见。
///
/// 表单自身不再带动作区：1.8.5 起图层页脚的 `submit` / `reset` 直接作用于
/// 本层唯一表单，避免正文底部与页脚出现两排保存按钮。
pub fn dialog_form_button(spec: DialogForm<'_>) -> Value {
    let mut body = Vec::new();
    if !spec.notice.is_empty() {
        body.push(alert("info", "", spec.notice));
    }
    body.push(form_body(spec.submit, spec.fields, spec.initial));
    json!({
        "type": "button",
        "props": { "text": spec.text, "variant": spec.variant, "color": "primary" },
        "action": {
            "type": "dialog",
            "props": { "title": spec.title, "width": spec.width },
            "content": {
                "body": body,
                "footer": [
                    {
                        "type": "button",
                        "props": { "text": "重置", "variant": "text" },
                        "action": { "type": "reset" }
                    },
                    {
                        "type": "button",
                        "props": { "text": "取消", "variant": "outlined" },
                        "action": { "type": "close" }
                    },
                    {
                        "type": "button",
                        "props": { "text": spec.submit_text, "color": "primary" },
                        "action": { "type": "submit" }
                    }
                ]
            }
        }
    })
}

/// 单行输入。
pub fn text_input(name: &str, label: &str) -> Value {
    json!({ "type": "input-text", "props": { "name": name, "label": label } })
}

/// 必填单行输入。
pub fn required_input(name: &str, label: &str, message: &str) -> Value {
    json!({
        "type": "input-text",
        "props": {
            "name": name,
            "label": label,
            "required": true,
            "rules": { "required": true, "messages": { "required": message } }
        }
    })
}

/// 多行输入。
pub fn textarea(name: &str, label: &str, rows: i64) -> Value {
    json!({ "type": "textarea", "props": { "name": name, "label": label, "rows": rows } })
}

/// 下拉选择；`items` 为 `(标题, 值)`。
///
/// 1.9.7 起 `select` 不再接受 `props.items`，候选项统一读节点数据域 `data.items`。
pub fn select(name: &str, label: &str, default: &str, items: Vec<(&str, &str)>) -> Value {
    json!({
        "type": "select",
        "data": {
            "items": items
                .into_iter()
                .map(|(title, value)| json!({ "title": title, "value": value }))
                .collect::<Vec<_>>()
        },
        "props": {
            "name": name,
            "label": label,
            "defaultValue": default
        }
    })
}

/// 只读代码块：日志与配置文本用，自带复制。
pub fn code_block(text: &str, height: i64) -> Value {
    json!({
        "type": "code",
        "props": {
            "modelValue": text,
            "language": "plaintext",
            "readonly": true,
            "height": height,
            "lineNumbers": true,
            "wrap": false,
            "copyable": true
        }
    })
}

/// 可编辑代码编辑器：`value` 顶格（`data.value` 语法糖），`saveApi` 负责提交。
///
/// `saveApi` 固定发送 `{ value, language }`（上游契约），保存成功后触发 `saved`，
/// 由页面动作 `refreshPage` 重建当前页；失败由组件就地提示，不关编辑器。
pub fn code_editor(
    value: &str,
    language: &str,
    save_url: &str,
    save_text: &str,
    height: i64,
) -> Value {
    json!({
        "type": "code",
        "value": value,
        "props": {
            "language": language,
            "readonly": false,
            "height": height,
            "lineNumbers": true,
            "wrap": false,
            "saveApi": { "method": "POST", "url": save_url },
            "saveText": save_text
        },
        "onEvent": {
            "saved": { "actions": [ { "type": "refreshPage" } ] }
        }
    })
}

/// 只读代码查看器，正文取自当前页面数据域顶层的 `text`。
///
/// source 把响应（`/ui/v1/*` 的 `{ data }` 信封经 `dataPath: "data"` 取内层）直接
/// 写入页面数据域，键名在作用域顶层可见（不是 `data.text`）；`modelValue` 走模板
/// 求值，随 source 数据到达 / 轮询更新，不会停在首帧。
pub fn code_from_text(height: i64) -> Value {
    json!({
        "type": "code",
        "props": {
            "modelValue": "${text}",
            "language": "plaintext",
            "readonly": true,
            "height": height,
            "lineNumbers": true,
            "wrap": true,
            "wrapSwitcher": true,
            "copyable": true
        }
    })
}

/// 纵向标签页：`items` 为 `(key, label, body)`，切换只切面板、不跳路由。
///
/// 1.9.0 起 `direction: vertical` 原生就是「左侧导航 + 右侧内容」两列布局，
/// 壳层不再加纵向标签的补丁类。
pub fn vertical_tabs(items: Vec<(&str, &str, Vec<Value>)>) -> Value {
    json!({
        "type": "tabs",
        "props": {
            "direction": "vertical",
            "modelValue": items.first().map(|(key, _, _)| *key).unwrap_or(""),
            "density": "compact"
        },
        "items": items
            .into_iter()
            .map(|(key, label, body)| json!({ "key": key, "label": label, "body": body }))
            .collect::<Vec<_>>()
    })
}

/// 卡片内堆多行文本：详情页的键值信息用它，比表格省视觉。
pub fn detail_lines(title: &str, lines: Vec<String>) -> Value {
    json!({
        "type": "card",
        "props": { "title": title },
        "content": { "body": lines.into_iter().map(text_line).collect::<Vec<_>>() }
    })
}

/// 表格的可选项；未给出的字段不写进 props，保持与组件默认值一致。
#[derive(Default)]
pub struct TableOpts {
    pub empty_text: Option<String>,
    /// 定高 + 内部滚动；长列表用它，避免整页被撑开。
    pub height: Option<i64>,
    /// 展开行区域节点（作用域含行字段），放原始 JSON 这类「需要时再看」的内容。
    pub expand: Option<Value>,
}

/// 表格节点：行数据由调用方一次给全（详情页的本地数组）。
///
/// 1.9.7 起本地行数组不再走 `props.items`：字面数组写节点 `data.items`，
/// 表达式（如 `${steps}`）写 `dataExp.items`。
pub fn table(columns: Value, items: Value, row_key: &str, opts: TableOpts) -> Value {
    let TableOpts {
        empty_text,
        height,
        expand,
    } = opts;
    let empty_text = empty_text.unwrap_or_else(|| "暂无数据".to_string());
    let mut props = json!({
        "columns": columns,
        "rowKey": row_key,
        "pagination": false,
        // 本地行一次给全，不能被组件默认每页 10 条截断。
        "perPage": -1,
        "density": "compact",
        "emptyText": empty_text
    });
    if let Some(height) = height {
        props["virtual"] = json!(true);
        props["height"] = json!(height);
    }
    let mut node = json!({ "type": "table", "props": props });
    if items.is_string() {
        node["dataExp"] = json!({ "items": items });
    } else {
        node["data"] = json!({ "items": items });
    }
    if let Some(expand) = expand {
        // 1.9.4 起展开行同样只读节点顶层 `content.expand`。
        node["content"] = json!({ "expand": expand });
    }
    node
}

/// 游标列表：行数据由组件按 `cursor` 自行追加。
pub fn list_table(
    columns: Value,
    path: &str,
    row_key: &str,
    params: Value,
    opts: TableOpts,
) -> Value {
    let mut node = table(columns, json!([]), row_key, opts);
    // 1.9.4 起 table 远程模式只读节点数据域的约定键 `items` / `total` / `next_cursor`，
    // 旧的 `props.itemsPath` / `totalPath` / `cursorPath` 已不再生效；用
    // `source.dataPath = "data"` 把接口的 `data` 整段写进节点数据域。
    // 1.9.7 起本地初始行同样在 `data.items`（`table` 已按数组写入）。
    node["source"] = json!({
        "url": format!("{API_BASE}{path}"),
        "params": params,
        "dataPath": "data"
    });
    if let Some(props) = node.get_mut("props").and_then(|p| p.as_object_mut()) {
        props.insert("paging".into(), json!("cursor"));
        props.insert("cursorParam".into(), json!("cursor"));
        props.insert("loadMoreText".into(), json!("加载更多"));
        // 本仓列表按需加载完即结束，不再用 CSS 压「没有更多了」提示；
        // 该文案对一次性取齐的短列表只是尾部浮字（1.9.1 原生字段）。
        props.insert("showLoadMoreEnd".into(), json!(false));
    }
    node
}

/// 关键字搜索表单：提交即整页跳转。
///
/// 为什么不用 `form.props.api`：搜索改的是页面地址（换 `?q=`），不是提交一份数据。
/// 用 `request` 提交会让地址栏与结果脱节，刷新后筛选丢失。动作统一走宿主的
/// `skiffSearch`（读表单 `q`、按 `URLSearchParams` 编码、整页跳转）。
pub fn search_form(label: &str, value: &str, base: &str, with_reset: bool) -> Value {
    let mut actions = Vec::new();
    if with_reset {
        // 重置必须整页跳转：内页 link 只改地址栏，表单默认值与已取到的结果都不刷新。
        actions.push(json!({
            "type": "button",
            "props": { "text": "重置", "variant": "text" },
            "action": { "type": "skiffSearch", "props": { "base": base, "q": "" } }
        }));
    }
    actions.push(json!({
        "type": "button",
        "props": { "text": "查询", "variant": "tonal" },
        "action": { "type": "submit" }
    }));
    json!({
        "type": "form",
        "onEvent": { "submit": [ { "type": "skiffSearch", "props": { "base": base } } ] },
        "props": {
            "actionsAlign": "end",
            // 提交只跑 `onEvent.submit` 的动作链（跳转由 `skiffSearch` 完成），
            // 组件自身不发请求——1.8.6 的 `submitMode: "event"` 就是这件事。
            "submitMode": "event"
        },
        "body": [
            {
                "type": "input-text",
                "props": { "name": "q", "label": label, "defaultValue": value }
            }
        ],
        "content": { "actions": actions }
    })
}

/// 写操作后整页重取：详情页没有可重载的列表，新状态由服务端重新计算。
/// 壳脚本注册为 `skiffReload`，只做 `location.reload()` 重新取骨架。
pub fn reload_page() -> Value {
    json!({ "type": "skiffReload" })
}

// ---- JSON Pointer 取数 ------------------------------------------------------
//
// 各页从 `/ui/v1` 的 `data` 里取字段，此前每页各写一份 `text`/`flag`/`num`/`rows`
// （2026-11-28 前 8 个 page 模块共 13 份逐字相同的副本）。缺失与类型不符一律给
// 「空值」而不是报错：页面拼装对「字段没有」与「字段为空」的处理相同。

/// JSON Pointer 取字符串；缺失或类型不符给空串。
pub fn text<'a>(v: &'a Value, pointer: &str) -> &'a str {
    v.pointer(pointer).and_then(Value::as_str).unwrap_or("")
}

/// JSON Pointer 取布尔；缺失或类型不符给 `false`。
pub fn flag(v: &Value, pointer: &str) -> bool {
    v.pointer(pointer).and_then(Value::as_bool).unwrap_or(false)
}

/// JSON Pointer 取整数；缺失或类型不符给 `0`。
pub fn num(v: &Value, pointer: &str) -> i64 {
    v.pointer(pointer).and_then(Value::as_i64).unwrap_or(0)
}

/// JSON Pointer 取数组；缺失或类型不符给空切片（可直接 `for` / `.len()`）。
pub fn rows<'a>(v: &'a Value, pointer: &str) -> &'a [Value] {
    v.pointer(pointer)
        .and_then(Value::as_array)
        .map(Vec::as_slice)
        .unwrap_or(&[])
}

/// 写请求动作：`POST {url}`，可带 body，可带成功/失败提示。
///
/// 全仓 6 处曾各拼一份同样的信封（容器操作、回收站、任务、插件启停/卸载、
/// 作业取消/重试）：`{type:"request", props:{api:{method,url,data?}, messages?}}`。
/// 收成一处后，改信封只改这里。`success` 留空表示不弹提示（`messages` 整个省略）。
/// `url` 由调用方拼好——各页的前缀不同（`${api}` 模板 / `API_BASE` 常量）。
pub fn post_request(
    url: impl Into<String>,
    data: Option<Value>,
    success: &str,
    error: &str,
) -> Value {
    let mut api = json!({ "method": "POST", "url": url.into() });
    if let Some(data) = data {
        api["data"] = data;
    }
    let mut props = json!({ "api": api });
    if !success.is_empty() {
        props["messages"] = json!({ "success": success, "error": error });
    }
    json!({ "type": "request", "props": props })
}

/// 指标卡（页头一行几块的数字/短文本）：卡片 + `statistic`。
///
/// `value` 走 `Into<Value>`：数字仍按 JSON 数字下发（组件会自己格式化），文本按字符串，
/// 两种页面都在用。`suffix` 留空即不显示后缀；`color` 为 `None` 时不写该字段。
pub fn metric_card(
    title: &str,
    value: impl Into<Value>,
    suffix: &str,
    caption: &str,
    color: Option<&str>,
) -> Value {
    let mut stat = json!({ "value": value.into(), "label": caption, "suffix": suffix });
    if let Some(color) = color {
        stat["color"] = json!(color);
    }
    json!({
        "type": "card",
        "props": { "title": title, "variant": "outlined" },
        "content": { "body": [{ "type": "statistic", "props": stat }] }
    })
}

/// 空串回落为破折号「—」：表格/详情里缺省字段的统一显示口径。
pub fn or_dash(value: &str) -> &str {
    if value.is_empty() {
        "—"
    } else {
        value
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 弹窗表单的保存/重置必须写在图层页脚，表单正文不再重复一排按钮。
    #[test]
    fn dialog_form_puts_actions_in_layer_footer() {
        let button = dialog_form_button(DialogForm {
            text: "新建",
            variant: "tonal",
            title: "新建",
            width: 560,
            submit: json!({ "type": "skiffThingWrite" }),
            fields: vec![required_input("name", "名称", "请输入名称")],
            initial: None,
            submit_text: "创建",
            notice: "说明",
        });
        let footer = button["action"]["content"]["footer"]
            .as_array()
            .expect("dialog 必须有 footer");
        let actions: Vec<&str> = footer
            .iter()
            .map(|b| b["action"]["type"].as_str().unwrap_or(""))
            .collect();
        assert_eq!(actions, vec!["reset", "close", "submit"]);
        let form = &button["action"]["content"]["body"][1];
        assert_eq!(form["type"], "form");
        assert!(
            form.get("content").is_none(),
            "表单正文不应再有 content.actions"
        );
    }

    /// 整页重取动作形状固定：壳脚本只认 `skiffReload`，多余字段会让前端误判。
    #[test]
    fn reload_page_emits_skiff_reload() {
        let v = reload_page();
        assert_eq!(v["type"], "skiffReload");
        assert_eq!(v.as_object().map(|m| m.len()).unwrap_or(0), 1);
    }

    /// 空操作区退回普通页面，避免页头声明空插槽；非空时写 `content.actions`。
    #[test]
    fn page_with_actions_omits_empty_slot() {
        let plain = page_with_actions("标题", "说明", Vec::new(), vec![text_line("正文")]);
        assert!(plain.get("content").is_none());
        assert_eq!(plain["props"]["title"], "标题");

        let with_actions = page_with_actions(
            "标题",
            "说明",
            vec![action_button("新建", Vec::new(), "primary")],
            vec![text_line("正文")],
        );
        assert_eq!(
            with_actions["content"]["actions"][0]["props"]["text"],
            "新建"
        );
    }

    /// 取数函数对「缺失」「类型不符」「空数组」一律给空值，页面拼装无需逐处判空。
    #[test]
    fn pointer_accessors_degrade_to_empty() {
        let v = json!({ "s": "x", "b": true, "n": 3, "a": [1, 2] });
        assert_eq!(text(&v, "/s"), "x");
        assert_eq!(text(&v, "/missing"), "");
        assert_eq!(text(&v, "/n"), "", "类型不符按空串处理");
        assert!(flag(&v, "/b"));
        assert!(!flag(&v, "/s"));
        assert_eq!(num(&v, "/n"), 3);
        assert_eq!(num(&v, "/missing"), 0);
        assert_eq!(rows(&v, "/a").len(), 2);
        assert!(rows(&v, "/missing").is_empty());
    }

    /// 写请求信封：无 body 时不写 `data`，提示留空时不写 `messages`（组件默认不弹）。
    #[test]
    fn post_request_omits_absent_parts() {
        let bare = post_request("/ui/v1/x/1/stop", None, "", "");
        assert_eq!(bare["type"], "request");
        assert_eq!(bare["props"]["api"]["method"], "POST");
        assert!(bare["props"]["api"].get("data").is_none());
        assert!(bare["props"].get("messages").is_none());

        let full = post_request(
            "/ui/v1/x/1/save",
            Some(json!({ "a": 1 })),
            "已保存",
            "保存失败",
        );
        assert_eq!(full["props"]["api"]["data"]["a"], 1);
        assert_eq!(full["props"]["messages"]["success"], "已保存");
        assert_eq!(full["props"]["messages"]["error"], "保存失败");
    }

    /// 空串回落「—」，非空原样借用返回（不复制）。
    #[test]
    fn or_dash_falls_back_to_em_dash() {
        assert_eq!(or_dash(""), "—");
        assert_eq!(or_dash("running"), "running");
    }
}
