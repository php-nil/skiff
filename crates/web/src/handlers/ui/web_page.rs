//! Web 服务页 Schema：状态 / 配置 / 日志 / 模块四个子视图。

use super::schema_kit::{self as kit, flag, metric_card, text, API_BASE};
use serde_json::{json, Value};

fn num_text(v: &Value, pointer: &str) -> String {
    match v.pointer(pointer) {
        Some(Value::Null) | None => "—".to_string(),
        Some(Value::String(s)) => s.clone(),
        Some(other) => other.to_string(),
    }
}

/// `query`：日志筛选的当前值（type / lines / level / status / q / auto）。
pub fn web_schema(data: &Value, view: &str, query: &Value) -> Value {
    let status = data.get("status").cloned().unwrap_or(Value::Null);
    let view = match view {
        "config" | "logs" | "modules" => view,
        _ => "status",
    };
    let mut body = Vec::new();
    // 页头主操作：只有状态视图有（启停 / 重启 / 安装）。
    let mut actions = Vec::new();
    if !flag(&status, "/available") {
        let reason = {
            let r = text(&status, "/reason");
            if r.is_empty() {
                let stub = text(&status, "/stub_reason");
                if stub.is_empty() {
                    "OpenResty 容器未运行；配置可以保存，但需要先启动容器才能生效。".to_string()
                } else {
                    stub.to_string()
                }
            } else {
                r.to_string()
            }
        };
        body.push(kit::alert("warning", "Web 服务不可用", reason));
    }

    // 页面级数据源：两项异步数据都挂在 page 根节点上，结果写入页面数据域，
    // 子树表达式可直接引用（契约：页面级数据对整棵子树可见）。
    let mut page_source: Option<Value> = None;
    let mut page_data: Option<Value> = None;
    match view {
        "status" => {
            let (source, defaults) = build_status(data, &status, &mut body, &mut actions);
            page_source = source;
            page_data = defaults;
        }
        "config" => build_config(data, &mut body),
        "logs" => {
            let (source, defaults) = build_logs(query, &mut body);
            page_source = Some(source);
            page_data = Some(defaults);
        }
        _ => {
            if let (Some(source), Some(defaults)) = build_modules(data, &mut body) {
                page_source = Some(source);
                page_data = Some(defaults);
            }
        }
    }

    let subtitle = match view {
        "config" => "主配置、性能参数与站点配置；保存前执行 nginx -t，失败拒绝写入",
        "logs" => "按需读取访问/错误日志尾部；可自动刷新，筛选不再整页跳转",
        "modules" => "nginx -V 编译参数与模块清单（随镜像编译，只读）",
        _ => "OpenResty 运行状态、安装进度与容器运维",
    };
    let mut page = kit::page_with_actions("Web 服务", subtitle, actions, body);
    if let Some(source) = page_source {
        page["source"] = source;
    }
    if let Some(defaults) = page_data {
        page["data"] = defaults;
    }
    page
}

fn build_status(
    data: &Value,
    status: &Value,
    body: &mut Vec<Value>,
    actions: &mut Vec<Value>,
) -> (Option<Value>, Option<Value>) {
    let container_state = text(status, "/container_state");
    let install = data.get("install").cloned().unwrap_or(Value::Null);
    let install_running = flag(&install, "/running");
    let installed = !container_state.is_empty() && container_state != "missing";
    let running = container_state == "running";

    if flag(data, "/can_admin") {
        // 启停与重启是日常运维动作，跟标题同一行放右上角；破坏性动作留在正文卡片。
        if installed {
            actions.push(web_button(
                if running { "停止" } else { "启动" },
                if running { "stop" } else { "start" },
                "",
                "tonal",
            ));
            actions.push(web_button("重启", "restart", "", "tonal"));
        } else if !install_running {
            actions.push(web_button("安装 Web 服务", "install", "primary", "flat"));
        }
    }

    // 未安装时整页只呈现安装引导 / 安装进度，不展示一排全是「—」的指标卡和空探测地址。
    if installed {
        body.push(json!({
            "type": "grid",
            "props": { "columns": 4, "gap": 12 },
            "content": { "body": [
                metric_card(
                    "容器",
                    if container_state.is_empty() { "未运行" } else { container_state },
                    "",
                    "OpenResty",
                    (container_state == "running").then_some("success")
                ),
                metric_card("版本", {
                    let v = text(status, "/version");
                    if v.is_empty() { "—" } else { v }
                }, "", "镜像版本", None),
                metric_card(
                    "运行时长",
                    {
                        let v = text(status, "/uptime");
                        if v.is_empty() { "—" } else { v }
                    },
                    "",
                    &format!(
                        "最近 reload：{}",
                        {
                            let v = text(status, "/last_reload");
                            if v.is_empty() { "—" } else { v }
                        }
                    ),
                    None
                ),
                metric_card(
                    "累计请求",
                    num_text(status, "/requests"),
                    "",
                    &format!("active {}", num_text(status, "/active")),
                    None
                )
            ] }
        }));
        body.push(kit::detail_lines(
            "Nginx 运行指标",
            vec![
                format!("配置检查：{}", {
                    let v = text(status, "/config_test");
                    if v.is_empty() {
                        "—"
                    } else {
                        v
                    }
                }),
                format!(
                    "accepts {} / handled {} / requests {}",
                    num_text(status, "/accepts"),
                    num_text(status, "/handled"),
                    num_text(status, "/requests")
                ),
                format!(
                    "reading {} / writing {} / waiting {}",
                    num_text(status, "/reading"),
                    num_text(status, "/writing"),
                    num_text(status, "/waiting")
                ),
                format!(
                    "探测地址：{}{}",
                    {
                        let v = text(status, "/probe_url");
                        if v.is_empty() {
                            "—"
                        } else {
                            v
                        }
                    },
                    {
                        let err = text(status, "/probe_error");
                        if err.is_empty() {
                            String::new()
                        } else {
                            format!("（{err}）")
                        }
                    }
                ),
                format!(
                    "主配置：{}{}",
                    {
                        let v = text(status, "/conf_path");
                        if v.is_empty() {
                            "—"
                        } else {
                            v
                        }
                    },
                    if flag(status, "/conf_has_stub") {
                        "（含 stub_status）"
                    } else {
                        "（未含 stub_status）"
                    }
                ),
            ],
        ));
    }

    // 安装进行中：进度卡、步骤表、失败/中断/完成提示全部由页面根 `source`
    // 每 2 秒轮询 `/ui/v1/web/install` 驱动，百分比与步骤自动更新，无需手动刷新。
    if install_running {
        let source = json!({
            "method": "GET",
            "url": format!("{API_BASE}/web/install"),
            "dataPath": "data",
            "autoRefresh": 2000
        });
        body.extend(running_install_nodes(&install));
        return (Some(source), Some(install_defaults(&install)));
    }

    // 安装过程分两态：
    // - 失败 / 中断 → 顶部一行状态（告警条）+ 就近重试 / 任务详情 + 步骤快照 + 发起人小字；
    // - 已完成 → 页尾一行摘要，不占首屏（见 `install_summary`）。
    let succeeded = install_succeeded(&install);
    if !succeeded {
        if let Some(node) = install_alert(&install) {
            body.push(node);
            let mut row = Vec::new();
            if !text(&install, "/job_id").is_empty() {
                row.push(job_detail_button(&install));
            }
            if !installed && flag(data, "/can_admin") {
                row.push(web_button("重试安装", "install", "primary", "flat"));
            }
            match row.len() {
                0 => {}
                1 => body.push(row.remove(0)),
                _ => body.push(kit::flex(json!({ "gap": 8 }), row)),
            }
            if !steps_of(&install).is_empty() {
                body.push(install_steps_table(json!(steps_of(&install).to_vec())));
            }
            if let Some(meta) = install_meta(&install) {
                body.push(meta);
            }
        } else if !installed {
            body.push(install_onboarding(flag(data, "/can_admin")));
        }
    }

    if installed && flag(data, "/can_admin") {
        body.push(kit::card(
            "重新安装与删除",
            vec![
                kit::text_line(
                    "重新安装会按当前配置重建 OpenResty 容器；删除容器后所有站点立即不可访问。两者都保留配置与站点目录。语言运行环境在「运行环境」页单独管理。",
                ),
                kit::flex(
                    json!({ "gap": 8 }),
                    vec![
                        web_button("重新安装", "rebuild", "", "tonal"),
                        web_button("删除容器", "delete", "danger", "tonal"),
                    ],
                ),
            ],
        ));
    }

    // 完成态收敛成页尾一行摘要：安装过程细节进任务详情，不占首屏视觉重心。
    if succeeded {
        body.push(install_summary(&install));
    }
    (None, None)
}

/// 步骤清单；`steps` 缺失或为空时返回空切片。
fn steps_of(install: &Value) -> &[Value] {
    install
        .get("steps")
        .and_then(Value::as_array)
        .map(Vec::as_slice)
        .unwrap_or_default()
}

/// 安装是否已成功结束：非进行中、未中断、无错误，且确实留下步骤（从未安装过时为假）。
fn install_succeeded(install: &Value) -> bool {
    !flag(install, "/running")
        && !flag(install, "/interrupted")
        && text(install, "/error").is_empty()
        && !steps_of(install).is_empty()
}

/// 进行中 / 失败 / 中断时的顶部告警；已完成不占顶部（见 [`install_summary`]）。
fn install_alert(install: &Value) -> Option<Value> {
    let (kind, title) = if flag(install, "/running") {
        ("info", "正在安装 Web 服务")
    } else if flag(install, "/interrupted") {
        ("warning", "安装已中断")
    } else if !text(install, "/error").is_empty() {
        ("danger", "安装失败")
    } else {
        return None;
    };
    Some(kit::alert(kind, title, install_headline(install)))
}

/// 告警正文只放**一行**状态。
///
/// budding 的 alert 正文是单个文本节点（不吃 `\n`），多行拼装会挤成一大段——这正是
/// 「安装进度挤成一坨」的老问题。步骤进表格、发起人进小字，告警只留结论。
fn install_headline(install: &Value) -> String {
    if flag(install, "/running") {
        let phase = match text(install, "/phase_label") {
            "" => "准备中",
            label => label,
        };
        let progress = install
            .pointer("/progress")
            .and_then(Value::as_i64)
            .unwrap_or(0);
        return format!("状态：{phase}（{progress}%）");
    }
    if flag(install, "/interrupted") {
        return "状态：已中断（服务重启等原因），可重新安装".to_string();
    }
    format!("失败原因：{}", text(install, "/error"))
}

/// 发起人 / 来源 IP / 开始时间：放步骤表下面一行小字。
fn install_meta(install: &Value) -> Option<Value> {
    let (by, ip, started) = (
        text(install, "/created_by"),
        text(install, "/requester_ip"),
        text(install, "/started_at"),
    );
    if by.is_empty() && ip.is_empty() && started.is_empty() {
        return None;
    }
    Some(kit::small_text(format!(
        "发起人 {}（{}） · 来源 IP {} · 开始 {}",
        kit::or_dash(by),
        kit::or_dash(text(install, "/created_by_role")),
        kit::or_dash(ip),
        kit::or_dash(started)
    )))
}

/// 已完成安装的摘要卡（页尾）：一行结果 + 任务详情入口。
///
/// 旧实现把「安装已完成」连同每一步明细塞进顶部全宽 success 告警，安装成功后首屏
/// 被一大块绿色提示占住，而它其实是历史信息。改成低调摘要，过程要看就进任务详情。
fn install_summary(install: &Value) -> Value {
    let line = format!(
        "{} · {} 步 · 耗时 {} · 发起人 {}（{}） · 结束 {}",
        if flag(install, "/done") {
            "已完成"
        } else {
            "已结束"
        },
        steps_of(install).len(),
        kit::or_dash(text(install, "/duration")),
        kit::or_dash(text(install, "/created_by")),
        kit::or_dash(text(install, "/created_by_role")),
        kit::or_dash(text(install, "/finished_at")),
    );
    let mut body = vec![kit::small_text(line)];
    if !text(install, "/job_id").is_empty() {
        body.push(job_detail_button(install));
    }
    kit::card("最近一次安装", body)
}

/// 安装步骤表（本地数组或表达式 `items`）。
///
/// 不直接对接口建远程表格：旧实现把 API 前缀拼了两遍（`/ui/v1/ui/v1/web/install`）
/// 导致步骤表整块报「接口不存在」。进行中由页面根 `source` 轮询后把 `steps`
/// 注入页面数据域，这里用 `${steps}` 就地渲染；失败/中断快照直接给数组。
fn install_steps_table(items: Value) -> Value {
    kit::table(
        json!([
            { "key": "name", "label": "步骤" },
            {
                "key": "state",
                "label": "状态",
                "text": "${state === 'ok' ? '完成' : state === 'running' ? '进行中' : state === 'failed' ? '失败' : '待执行'}"
            },
            { "key": "detail", "label": "说明" }
        ]),
        items,
        "name",
        kit::TableOpts {
            empty_text: Some("还没有步骤".to_string()),
            ..Default::default()
        },
    )
}

/// 进行中页面根 `source` 的初始数据：先渲染首屏，再由 `/ui/v1/web/install` 刷新。
fn install_defaults(install: &Value) -> Value {
    json!({
        "running": flag(install, "/running"),
        "done": flag(install, "/done"),
        "interrupted": flag(install, "/interrupted"),
        "progress": install.pointer("/progress").and_then(Value::as_i64).unwrap_or(0),
        "phase_label": text(install, "/phase_label"),
        "error": text(install, "/error"),
        "steps": steps_of(install),
        "duration": text(install, "/duration"),
        "created_by": text(install, "/created_by"),
        "created_by_role": text(install, "/created_by_role"),
        "requester_ip": text(install, "/requester_ip"),
        "started_at": text(install, "/started_at"),
        "finished_at": text(install, "/finished_at"),
        "job_id": text(install, "/job_id")
    })
}

/// 进行中节点：进度卡 + 失败/中断告警 + 完成卡（同一页面数据域随轮询切换显隐）。
fn running_install_nodes(install: &Value) -> Vec<Value> {
    let mut nodes = vec![
        json!({
            "type": "card",
            "props": { "title": "正在安装 Web 服务" },
            "visibleOn": "${running}",
            "content": { "body": [
                json!({
                    "type": "progress",
                    "props": {
                        "modelValue": "${progress}",
                        "height": 8,
                        "roundedBar": true,
                        "color": "primary",
                        "ariaLabel": "Web 服务安装进度"
                    }
                }),
                json!({
                    "type": "text",
                    "props": { "text": "${phase_label || '准备中'} · ${progress}%" }
                }),
                install_steps_table(json!("${steps}")),
                kit::small_text("进度每 2 秒自动更新，无需手动刷新。")
            ] }
        }),
        json!({
            "type": "alert",
            "visibleOn": "${!running && !!error}",
            "props": { "type": "danger", "title": "安装失败", "text": "失败原因：${error}" }
        }),
        json!({
            "type": "alert",
            "visibleOn": "${!running && !error && !!interrupted}",
            "props": {
                "type": "warning",
                "title": "安装已中断",
                "text": "状态：已中断（服务重启等原因），可重新安装"
            }
        }),
        json!({
            "type": "card",
            "props": { "title": "安装完成" },
            "visibleOn": "${!running && !error && !interrupted && steps.length > 0}",
            "content": { "body": [
                kit::small_text("已完成 · ${steps.length} 步 · 耗时 ${duration || '—'} · 结束 ${finished_at || '—'}"),
                kit::action_button("刷新页面", vec![json!({ "type": "refreshPage" })], "primary")
            ] }
        }),
    ];
    if !text(install, "/job_id").is_empty() {
        nodes.push(job_detail_button(install));
    }
    if let Some(meta) = install_meta(install) {
        nodes.push(meta);
    }
    nodes
}

/// 未安装且没有安装记录时的引导卡：替代全是「—」的指标卡与空探测信息。
fn install_onboarding(can_admin: bool) -> Value {
    kit::card(
        "尚未安装 Web 服务",
        vec![
            kit::text_line(
                "OpenResty 用于托管站点与反向代理。安装后会自动写入 nginx 主配置、创建默认站点，并开启 stub_status 状态探测。",
            ),
            kit::small_text(
                "安装流程：检查 Docker 与 80 端口 → 准备目录与配置 → 拉取 OpenResty 镜像 → 重建站点 vhost → 启动容器 → 写入默认站点。",
            ),
            kit::small_text(if can_admin {
                "点击右上角「安装 Web 服务」开始；安装过程中会在这里实时显示每一步进度。"
            } else {
                "请联系管理员安装 Web 服务。"
            }),
        ],
    )
}

/// 作业详情入口。作业早已收编到「任务审计 → 任务中心」，路径是
/// `/tasks/jobs/<id>`；旧实现写 `/jobs/<id>`（已被删除的旧路径）。
fn job_detail_button(install: &Value) -> Value {
    let job_id = text(install, "/job_id");
    kit::action_button(
        "查看任务详情",
        vec![
            json!({ "type": "navigate", "props": { "path": format!("${{prefix}}/tasks/jobs/{job_id}") } }),
        ],
        "text",
    )
}

fn web_button(text: &str, op: &str, color: &str, variant: &str) -> Value {
    let mut props = json!({ "text": text, "variant": variant });
    if !color.is_empty() {
        props["color"] = json!(color);
    }
    json!({
        "type": "button",
        "props": props,
        "onEvent": { "click": { "actions": [
            { "type": "skiffWebEnv", "props": { "op": op } }
        ] } }
    })
}

fn build_config(data: &Value, body: &mut Vec<Value>) {
    let config = data.get("config").cloned().unwrap_or(Value::Null);
    let params = config.get("params").cloned().unwrap_or(Value::Null);

    let main_path = text(&config, "/main_path");
    let main_panel = vec![
        kit::small_text(format!(
            "主配置 {} · 保存前执行 nginx -t；失败会拒绝写入并保留当前配置。",
            if main_path.is_empty() {
                "nginx.conf"
            } else {
                main_path
            }
        )),
        kit::code_editor(
            text(&config, "/main_content"),
            "nginx",
            &format!("{API_BASE}/web/config"),
            "校验并重载",
            520,
        ),
    ];

    let mut connections = kit::text_input("worker_connections", "worker_connections（64–65535）");
    connections["props"]["rules"] = json!({
        "pattern": "^[0-9]+$",
        "messages": { "pattern": "worker_connections 需为 64–65535 的整数" }
    });
    let mut keepalive = kit::text_input("keepalive_timeout", "keepalive_timeout（0–3600 秒）");
    keepalive["props"]["rules"] = json!({
        "pattern": "^[0-9]+$",
        "messages": { "pattern": "keepalive_timeout 需为 0–3600 的整数" }
    });
    let mut params_form = kit::form(
        json!({ "type": "skiffWebParams" }),
        vec![
            kit::text_input("worker_processes", "worker_processes"),
            connections,
            keepalive,
            kit::text_input("client_max_body_size", "client_max_body_size"),
            json!({ "type": "checkbox", "props": { "name": "gzip", "label": "启用 gzip" } }),
            kit::text_input("gzip_types", "gzip_types（空格分隔）"),
        ],
        "保存性能参数",
        Some(json!({
            "worker_processes": text(&params, "/worker_processes"),
            "worker_connections": num_text(&params, "/worker_connections"),
            "keepalive_timeout": num_text(&params, "/keepalive_timeout"),
            "client_max_body_size": text(&params, "/client_max_body_size"),
            "gzip": flag(&params, "/gzip"),
            "gzip_types": text(&params, "/gzip_types")
        })),
    );
    params_form["props"]["layout"] = json!("inline");
    let params_panel = vec![
        kit::small_text("数字字段非法会被拒绝，不会静默存成默认值。"),
        params_form,
    ];

    let include_path = text(&config, "/include_path");
    let mut include_panel = vec![kit::text_line(format!(
        "include：{}",
        if include_path.is_empty() {
            "—"
        } else {
            include_path
        }
    ))];
    if text(&config, "/include_content").is_empty() {
        include_panel.push(kit::text_line("（空）"));
    } else {
        include_panel.push(kit::code_block(text(&config, "/include_content"), 260));
    }
    if let Some(sites) = config.get("sites").and_then(Value::as_array) {
        for site in sites {
            let content = text(site, "/content");
            include_panel.push(kit::card(
                &format!("{} · {}", text(site, "/domain"), text(site, "/path")),
                vec![if content.is_empty() {
                    kit::text_line("（空）")
                } else {
                    kit::code_block(content, 260)
                }],
            ));
        }
    }

    body.push(kit::vertical_tabs(vec![
        ("main", "主配置", main_panel),
        ("params", "性能参数", params_panel),
        ("include", "包含与站点", include_panel),
    ]));
}

fn build_logs(query: &Value, body: &mut Vec<Value>) -> (Value, Value) {
    let kind = if text(query, "/type") == "error" {
        "error"
    } else {
        "access"
    };
    let lines = if text(query, "/lines").is_empty() {
        "200"
    } else {
        text(query, "/lines")
    };
    let level = if text(query, "/level").is_empty() {
        "all"
    } else {
        text(query, "/level")
    };
    let status = text(query, "/status");
    let keyword = text(query, "/q");
    let auto = text(query, "/auto");
    let auto_secs = auto.parse::<u64>().unwrap_or(0).min(300);

    let mut form = kit::form(
        json!({ "type": "skiffWebLogs" }),
        vec![
            kit::select(
                "type",
                "日志",
                "",
                vec![("访问日志", "access"), ("错误日志", "error")],
            ),
            kit::select(
                "lines",
                "范围",
                "",
                vec![("50 行", "50"), ("200 行", "200"), ("500 行", "500")],
            ),
            kit::select(
                "level",
                "级别（错误日志）",
                "",
                vec![
                    ("全部", "all"),
                    ("error", "error"),
                    ("warn", "warn"),
                    ("info", "info"),
                ],
            ),
            kit::text_input("status", "状态码（如 404 / 4xx）"),
            kit::text_input("q", "关键字"),
            kit::select(
                "auto",
                "自动刷新",
                "",
                vec![
                    ("关闭", "0"),
                    ("5 秒", "5"),
                    ("10 秒", "10"),
                    ("30 秒", "30"),
                ],
            ),
        ],
        "加载日志",
        Some(json!({
            "type": kind,
            "lines": lines,
            "level": level,
            "status": status,
            "q": keyword,
            "auto": if auto.is_empty() { "0" } else { auto }
        })),
    );
    form["props"]["layout"] = json!("inline");
    body.push(form);

    let mut source = json!({
        "method": "GET",
        "url": format!("{API_BASE}/web/logs"),
        "dataPath": "data",
        "params": {
            "load": "1",
            "kind": kind,
            "lines": lines,
            "level": level,
            "status": status,
            "q": keyword
        }
    });
    if auto_secs > 0 {
        source["autoRefresh"] = json!(auto_secs * 1000);
    }

    let log_body = vec![
        json!({
            "type": "text",
            "props": { "text": "正在读取日志…", "size": "small" },
            "visibleOn": "${!loaded}"
        }),
        json!({
            "type": "flex",
            "props": { "gap": 16, "wrap": true },
            "content": { "body": [
                json!({ "type": "text", "props": { "text": "文件：${path || '—'}", "size": "small" } }),
                json!({ "type": "text", "props": { "text": "本次 ${rows.length} 行 · 扫描 ${scanned_text}（${scanned_lines} 行）· 文件 ${file_text}", "size": "small" } })
            ] }
        }),
        json!({
            "type": "alert",
            "props": { "type": "warning", "text": "${reason}" },
            "visibleOn": "${!!reason}"
        }),
        json!({
            "type": "flex",
            "props": { "gap": 8, "wrap": true },
            "visibleOn": "${status_counts.length > 0}",
            "content": { "body": [
                {
                    "type": "each",
                    "dataExp": { "items": "${status_counts}" },
                    "body": [
                        { "type": "chip", "props": { "text": "${item.label} × ${item.count}", "variant": "tonal", "size": "small" } }
                    ]
                }
            ] }
        }),
        json!({
            "type": "alert",
            "props": { "type": "info", "text": "本次查询没有日志行" },
            "visibleOn": "${loaded && rows.length === 0}"
        }),
        kit::code_from_text(560),
        json!({
            "type": "text",
            "props": { "text": "只读取文件尾部 2 MiB；${truncated ? '已截断（更早内容未读取）' : '未截断'}", "size": "small" },
            "visibleOn": "${!truncated}"
        }),
        json!({
            "type": "text",
            "props": { "text": "只读取文件尾部 2 MiB：已截断，更早内容未读取。", "size": "small" },
            "visibleOn": "${truncated}"
        }),
    ];
    // 1.9.5 起 `service` 弃用且只承载动态 Schema；取数改由页面根节点 `source`
    // 完成，响应 `{ data: ... }` 经 `dataPath: "data"` 写入页面数据域，字段在作用域
    // 顶层可见（`${loaded}` / `${text}` 等，不是 `${data.loaded}`）。
    body.push(kit::card("日志", log_body));
    let defaults = json!({
        "loaded": false,
        "rows": [],
        "status_counts": [],
        "reason": "",
        "path": "",
        "text": "",
        "scanned_text": "",
        "scanned_lines": 0,
        "file_text": "",
        "truncated": false
    });
    (source, defaults)
}

fn build_modules(data: &Value, body: &mut Vec<Value>) -> (Option<Value>, Option<Value>) {
    let modules = data.get("modules").cloned().unwrap_or(Value::Null);
    let configure: Vec<String> = modules
        .get("configure_args")
        .and_then(Value::as_array)
        .map(|rows| {
            rows.iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default();
    let mods: Vec<String> = modules
        .get("modules")
        .and_then(Value::as_array)
        .map(|rows| {
            rows.iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default();

    let version = text(&modules, "/version");
    body.push(json!({
        "type": "grid",
        "props": { "columns": 3, "gap": 12 },
        "content": { "body": [
            metric_card("版本", if version.is_empty() { "—" } else { version }, "", "nginx -V", None),
            metric_card("模块", mods.len() as i64, "个", "随镜像编译", None),
            metric_card("编译参数", configure.len() as i64, "项", "configure arguments", None)
        ] }
    }));
    if !flag(&modules, "/available") {
        body.push(kit::alert(
            "warning",
            "模块信息不可用",
            format!(
                "{}；以下内容为空不代表没有模块。",
                text(&modules, "/reason")
            ),
        ));
    }
    body.push(kit::card(
        "编译参数",
        vec![
            kit::code_block(&configure.join("\n"), 220),
            kit::small_text("每行一个 configure 参数，可复制用于自定义镜像构建。"),
        ],
    ));

    let items: Vec<Value> = mods
        .iter()
        .map(|name| json!({ "name": name, "category": module_category(name) }))
        .collect();
    let table = kit::table(
        json!([
            { "key": "name", "label": "模块", "filterable": true },
            { "key": "category", "label": "类别" }
        ]),
        json!(items),
        "name",
        kit::TableOpts {
            empty_text: Some("镜像未报告任何模块".to_string()),
            height: Some(360),
            ..Default::default()
        },
    );
    body.push(kit::card(
        "模块清单",
        vec![
            table,
            kit::small_text(
                "上表是编译进镜像的静态模块，只读；下方「动态模块」可在线上启用或按需构建。",
            ),
        ],
    ));

    let dynamic = modules.get("dynamic").cloned().unwrap_or(Value::Null);
    if dynamic.is_null() {
        return (None, None);
    }
    body.push(build_dynamic_modules(&dynamic));
    // 构建进度挂在页面根节点上轮询：无作业时接口返回 `{ data: null }`，
    // 页面数据域保留空默认值，进度文本以 `${!!module}` 显隐。
    let source = json!({
        "method": "GET",
        "url": format!("{API_BASE}/web/modules/build"),
        "autoRefresh": 3000,
        "dataPath": "data"
    });
    let defaults = json!({
        "module": "",
        "phase_label": "",
        "progress": 0,
        "error": ""
    });
    (Some(source), Some(defaults))
}

/// 动态模块管理：随镜像附带的 `.so` 直接启停；第三方模块先构建再启用。
fn build_dynamic_modules(dynamic: &Value) -> Value {
    let mut rows = Vec::new();
    if let Some(items) = dynamic.get("items").and_then(Value::as_array) {
        for item in items {
            let id = text(item, "/id");
            let title = text(item, "/title");
            let summary = text(item, "/summary");
            let kind = text(item, "/kind");
            let enabled = item
                .get("enabled")
                .and_then(Value::as_bool)
                .unwrap_or(false);
            let built = item.get("built").and_then(Value::as_bool).unwrap_or(false);
            // 内置模块不能再构建：镜像没带就只能换镜像，不能给「启用」制造死路。
            let is_builtin = kind == "builtin";
            let state = if enabled {
                "已启用"
            } else if built {
                "未启用"
            } else if is_builtin {
                "镜像未附带"
            } else {
                "未构建"
            };
            let mut actions = Vec::new();
            if !built && !is_builtin {
                actions.push(dynamic_request_button(
                    "构建",
                    "/ui/v1/web/modules/build",
                    json!({ "id": id }),
                    "已开始构建，进度见下方",
                    false,
                ));
            } else if built {
                actions.push(dynamic_request_button(
                    if enabled { "停用" } else { "启用" },
                    "/ui/v1/web/modules/toggle",
                    json!({ "id": id, "enabled": !enabled }),
                    if enabled { "已停用" } else { "已启用" },
                    true,
                ));
            }
            // 已构建且已停用的第三方模块允许删除产物，重新构建即可再装。
            if !is_builtin && built && !enabled {
                actions.push(dynamic_request_button(
                    "删除",
                    "/ui/v1/web/modules/delete",
                    json!({ "id": id }),
                    "已删除模块产物",
                    true,
                ));
            }
            rows.push(json!({
                "type": "flex",
                "props": { "justify": "space-between", "align": "center", "gap": 12 },
                "content": { "body": [
                    json!({ "type": "flex", "props": { "direction": "column", "gap": 2 }, "content": { "body": [
                        json!({ "type": "text", "props": { "text": title } }),
                        json!({ "type": "text", "props": { "text": summary, "size": "small" } })
                    ] } }),
                    json!({ "type": "flex", "props": { "align": "center", "gap": 8 }, "content": { "body": [
                        json!({ "type": "chip", "props": {
                            "text": state,
                            "variant": "tonal",
                            "size": "small",
                            "color": if enabled { "success" } else if built { "default" } else { "warning" }
                        } }),
                        json!({ "type": "flex", "props": { "align": "center", "gap": 8 }, "content": { "body": actions } })
                    ] } })
                ] }
            }));
        }
    }

    let progress = json!({
        "type": "text",
        "props": {
            "text": "构建 ${module}：${phase_label}（${progress}%）${error ? ' · ' + error : ''}",
            "size": "small"
        },
        "visibleOn": "${!!module}"
    });

    let mut body = rows;
    body.push(kit::small_text(format!(
        "构建产物目录：{}；加载清单：{}",
        text(dynamic, "/dir"),
        text(dynamic, "/conf_path")
    )));
    body.push(progress);
    body.push(kit::action_button(
        "刷新列表",
        vec![json!({ "type": "refreshPage" })],
        "text",
    ));
    kit::card("动态模块（在线启用 / 构建）", body)
}

fn dynamic_request_button(
    text_value: &str,
    url: &str,
    data: Value,
    success: &str,
    refresh: bool,
) -> Value {
    let mut actions = vec![json!({
        "type": "request",
        "props": {
            "api": { "method": "POST", "url": url, "data": data },
            "messages": { "success": success }
        }
    })];
    if refresh {
        actions.push(json!({ "type": "refreshPage" }));
    }
    json!({
        "type": "button",
        "props": { "text": text_value, "variant": "tonal", "size": "small" },
        "onEvent": { "click": { "actions": actions } }
    })
}

/// 编译开关粗分类，只用于列表展示。
///
/// 只认 nginx 官方开关前缀：`--with-stream*` 归 Stream，`--with-http*` 归 HTTP；
/// 第三方 `--add-module=...` 一律归其他（名字里带 `stream` 的模块不代表 Stream 子系统）。
fn module_category(name: &str) -> &'static str {
    if name.starts_with("--with-stream") {
        "Stream"
    } else if name.starts_with("--with-http") {
        "HTTP"
    } else {
        "其他"
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page_data(container_state: &str, install: Value) -> Value {
        json!({
            "status": { "available": true, "container_state": container_state },
            "install": install,
            "can_admin": true,
            "config": {},
            "modules": {},
        })
    }

    fn action_labels(page: &Value) -> Vec<String> {
        page["content"]["actions"]
            .as_array()
            .map(|rows| {
                rows.iter()
                    .map(|b| b["props"]["text"].as_str().unwrap_or("").to_string())
                    .collect()
            })
            .unwrap_or_default()
    }

    fn card_titles(page: &Value) -> Vec<String> {
        page["body"]
            .as_array()
            .map(|rows| {
                rows.iter()
                    .filter(|n| n["type"] == "card")
                    .map(|n| n["props"]["title"].as_str().unwrap_or("").to_string())
                    .collect()
            })
            .unwrap_or_default()
    }

    fn has_button(node: &Value, label: &str) -> bool {
        match node {
            Value::Object(map) => {
                (node["type"] == "button" && node["props"]["text"] == label)
                    || map.values().any(|v| has_button(v, label))
            }
            Value::Array(items) => items.iter().any(|v| has_button(v, label)),
            _ => false,
        }
    }

    /// 安装完成后首屏不再出现整块绿色告警：结论收敛成页尾摘要卡，细节进任务详情。
    #[test]
    fn finished_install_collapses_to_footer_summary() {
        let install = json!({
            "job_id": "j1",
            "running": false, "done": true, "interrupted": false, "error": "",
            "duration": "16 秒", "created_by": "admin", "created_by_role": "admin",
            "finished_at": "2026-11-24T20:10:00+08:00",
            "steps": [{ "key": "check", "name": "检查 Docker", "state": "ok", "detail": "" }],
        });
        let page = web_schema(&page_data("running", install), "status", &json!({}));
        let body = page["body"].as_array().expect("页面必须有正文");
        assert!(
            !body
                .iter()
                .any(|n| n["type"] == "alert" && n["props"]["type"] == "success"),
            "完成态不得再占用顶部告警位"
        );
        let last = body.last().expect("摘要卡必须在页尾");
        assert_eq!(last["props"]["title"], "最近一次安装");
        let summary = last["content"]["body"].to_string();
        assert!(summary.contains("已完成") && summary.contains("16 秒"));
        assert!(
            summary.contains("/tasks/jobs/j1"),
            "任务详情入口必须指向 /tasks/jobs/<id>（旧 /jobs 路径已下线）"
        );
        // 启停与重启在页头，正文不再重复。
        assert_eq!(action_labels(&page), vec!["停止", "重启"]);
    }

    /// 进行中：页面根 source 每 2 秒轮询进度，进度卡与本地步骤表随数据自动切换。
    #[test]
    fn running_install_polls_progress_from_page_source() {
        let install = json!({
            "job_id": "j2",
            "running": true, "done": false, "interrupted": false, "error": "",
            "phase_label": "拉取镜像", "progress": 30,
            "steps": [{ "key": "pull", "name": "拉取镜像", "state": "running", "detail": "" }],
        });
        let page = web_schema(&page_data("missing", install), "status", &json!({}));
        assert_eq!(page["source"]["url"], json!("/ui/v1/web/install"));
        assert_eq!(page["source"]["dataPath"], json!("data"));
        assert_eq!(page["source"]["autoRefresh"], json!(2000));
        assert!(
            !page.to_string().contains("/ui/v1/ui/v1"),
            "接口路径不得重复拼 API 前缀（旧 bug 会让步骤表报「接口不存在」）"
        );
        assert_eq!(page["data"]["progress"], json!(30));
        assert_eq!(page["data"]["phase_label"], json!("拉取镜像"));

        let body = page["body"].as_array().expect("页面必须有正文");
        let card = body
            .iter()
            .find(|n| n["type"] == "card" && n["props"]["title"] == "正在安装 Web 服务")
            .expect("进行中必须有进度卡");
        assert_eq!(card["visibleOn"], json!("${running}"));
        let children = card["content"]["body"].as_array().expect("进度卡正文");
        assert!(children
            .iter()
            .any(|n| n["type"] == "progress" && n["props"]["modelValue"] == json!("${progress}")));
        let table = children
            .iter()
            .find(|n| n["type"] == "table")
            .expect("进度卡必须给出步骤表");
        assert_eq!(table["dataExp"]["items"], json!("${steps}"));
        assert!(
            table.get("source").is_none(),
            "步骤表就地渲染，不再单独请求远端接口"
        );
        assert!(
            body.iter()
                .any(|n| n["visibleOn"] == json!("${!running && !!error}")),
            "轮询到失败后必须在原位置切换为失败告警"
        );
        assert!(body.iter().any(|n| {
            n["type"] == "card"
                && n["props"]["title"] == "安装完成"
                && n["visibleOn"]
                    == json!("${!running && !error && !interrupted && steps.length > 0}")
        }));
        assert!(card_titles(&page).iter().all(|t| t != "最近一次安装"));
        assert!(
            action_labels(&page).is_empty(),
            "安装进行中不得再给「安装 Web 服务」入口"
        );
        assert!(
            !has_button(&page, "刷新安装进度"),
            "进度自动轮询，不再需要手动刷新按钮"
        );
    }

    /// 未安装且没有安装记录：展示安装引导，不铺一排空指标卡。
    #[test]
    fn missing_container_without_install_shows_onboarding() {
        let page = web_schema(&page_data("missing", json!({})), "status", &json!({}));
        let body = page["body"].as_array().expect("页面必须有正文");
        assert!(card_titles(&page).iter().any(|t| t == "尚未安装 Web 服务"));
        assert!(
            !body.iter().any(|n| n["type"] == "grid"),
            "未安装不应展示全是「—」的指标卡"
        );
        assert!(card_titles(&page).iter().all(|t| t != "Nginx 运行指标"));
        assert!(!has_button(&page, "重试安装"));
        assert_eq!(action_labels(&page), vec!["安装 Web 服务"]);
    }

    /// 失败态：顶部 danger 告警 + 就近重试 / 任务详情，步骤用本地快照，不出现完成摘要。
    #[test]
    fn failed_install_keeps_error_alert() {
        let install = json!({
            "job_id": "j3",
            "running": false, "done": false, "interrupted": false,
            "error": "宿主端口 80 已被占用",
            "steps": [{ "key": "check", "name": "检查 Docker 与 80 端口", "state": "failed", "detail": "" }],
        });
        let page = web_schema(&page_data("missing", install), "status", &json!({}));
        let body = page["body"].as_array().expect("页面必须有正文");
        let alert = body
            .iter()
            .find(|n| n["type"] == "alert" && n["props"]["type"] == "danger")
            .expect("失败必须有 danger 告警");
        assert!(alert["props"]["text"]
            .as_str()
            .unwrap_or("")
            .contains("宿主端口 80 已被占用"));
        // 失败态的步骤表是一次性本地快照：不再请求接口，但要看得到哪一步炸了。
        let table = body
            .iter()
            .find(|n| n["type"] == "table")
            .expect("失败态也要给出步骤表");
        assert_eq!(table["data"]["items"][0]["state"], json!("failed"));
        assert!(
            table.get("source").is_none(),
            "失败态步骤表直接使用快照，不再轮询或请求远端接口"
        );
        assert!(has_button(&page, "查看任务详情"), "失败态必须能进任务详情");
        assert!(
            has_button(&page, "重试安装"),
            "失败态应在告警附近给出重试入口"
        );
        assert!(card_titles(&page).iter().all(|t| t != "最近一次安装"));
        assert_eq!(action_labels(&page), vec!["安装 Web 服务"]);
    }

    /// 已安装但容器未运行：页头给「启动」，不再出现「停止」。
    #[test]
    fn stopped_container_offers_start_in_header() {
        let page = web_schema(
            &page_data("exited", json!({ "running": false, "steps": [] })),
            "status",
            &json!({}),
        );
        assert_eq!(action_labels(&page), vec!["启动", "重启"]);
        // 「重新安装 / 删除」留在正文卡片，不进页头。
        assert!(card_titles(&page).iter().any(|t| t == "重新安装与删除"));
    }

    /// 配置页三块内容改为纵向标签页，主配置用可编辑 `code` 编辑器直接保存。
    #[test]
    fn config_view_uses_vertical_tabs_and_code_editor() {
        let data = json!({
            "status": { "available": true },
            "install": {},
            "config": {
                "main_path": "/etc/nginx/nginx.conf",
                "main_content": "worker_processes auto;",
                "params": { "worker_connections": 1024 }
            },
            "modules": {},
        });
        let page = web_schema(&data, "config", &json!({}));
        let tabs = &page["body"][0];
        assert_eq!(tabs["type"], "tabs");
        assert_eq!(tabs["props"]["direction"], "vertical");
        let items = tabs["items"].as_array().expect("标签页必须有 items");
        let labels: Vec<&str> = items
            .iter()
            .map(|i| i["label"].as_str().unwrap_or(""))
            .collect();
        assert_eq!(labels, vec!["主配置", "性能参数", "包含与站点"]);

        let editor = &items[0]["body"][1];
        assert_eq!(editor["type"], "code");
        assert_eq!(editor["value"], "worker_processes auto;");
        assert_eq!(editor["props"]["readonly"], false);
        assert_eq!(
            editor["props"]["saveApi"]["url"], "/ui/v1/web/config",
            "code 编辑器必须直接保存主配置"
        );
        assert_eq!(
            editor["onEvent"]["saved"]["actions"][0]["type"], "refreshPage",
            "保存成功后重建页面内容（壳不动）"
        );

        // 性能参数保持表单，但改成 12 列网格，避免六行竖排。
        let params_form = &items[1]["body"][1];
        assert_eq!(params_form["props"]["layout"], "inline");
    }

    /// 日志页：筛选表单就地刷新，正文由页面根节点 `source` 拉取并自动刷新。
    #[test]
    fn logs_view_uses_source_and_in_place_filters() {
        let data = page_data("running", json!({}));
        let query = json!({
            "type": "error", "lines": "500", "level": "warn",
            "status": "500", "q": "oops", "auto": "5"
        });
        let page = web_schema(&data, "logs", &query);
        let body = page["body"].as_array().expect("页面必须有正文");
        let form = body
            .iter()
            .find(|n| n["type"] == "form")
            .expect("日志筛选必须是表单");
        assert_eq!(form["props"]["layout"], "inline");
        assert_eq!(
            form["onEvent"]["submit"][0]["type"], "skiffWebLogs",
            "筛选提交必须走宿主动作就地刷新"
        );

        assert!(
            !page.to_string().contains("\"type\":\"service\""),
            "1.9.5 起 service 已弃用，取数必须走节点级 source"
        );
        let source = &page["source"];
        assert_eq!(source["url"], "/ui/v1/web/logs");
        assert_eq!(source["params"]["load"], "1");
        assert_eq!(source["params"]["kind"], "error");
        assert_eq!(source["params"]["lines"], "500");
        assert_eq!(source["params"]["level"], "warn");
        assert_eq!(source["params"]["status"], "500");
        assert_eq!(source["params"]["q"], "oops");
        assert_eq!(source["autoRefresh"], 5000);
        assert_eq!(
            source["dataPath"], "data",
            "响应是 `{{ data }}` 信封，必须取内层写入页面数据域"
        );
        assert_eq!(page["data"]["loaded"], json!(false));
        let card = body
            .iter()
            .find(|n| n["type"] == "card" && n["props"]["title"] == "日志")
            .expect("日志卡片必须存在");
        assert!(
            card.get("source").is_none(),
            "数据源只挂在页面根节点，避免卡片子节点读不到卡片数据域"
        );
        assert!(
            card["content"]["body"]
                .as_array()
                .expect("日志卡片正文")
                .iter()
                .any(|n| n["type"] == "code" && n["props"]["modelValue"] == "${text}"),
            "日志正文必须绑定 source 写入数据域顶层的 text"
        );
    }

    /// 模块页：编译参数与模块清单分区展示，并明确模块随镜像编译、不支持在线增删。
    #[test]
    fn modules_view_lists_configure_args_and_modules() {
        let data = json!({
            "status": { "available": true },
            "install": {},
            "config": {},
            "modules": {
                "available": true,
                "version": "nginx/1.27.0",
                "configure_args": ["--with-http_ssl_module", "--with-stream"],
                "modules": ["--with-http_ssl_module", "--with-stream"]
            },
        });
        let page = web_schema(&data, "modules", &json!({}));
        let body = page["body"].to_string();
        assert!(body.contains("nginx/1.27.0"));
        assert!(body.contains("--with-http_ssl_module"));
        assert!(
            body.contains("静态模块，只读"),
            "必须说明静态模块只读、动态模块可管理"
        );
        assert!(
            body.contains("\"category\":\"HTTP\""),
            "模块应按类别分组展示"
        );
        assert!(body.contains("\"category\":\"Stream\""));
        assert_eq!(
            module_category("--add-module=../ngx_lua_upstream-0.08"),
            "其他",
            "第三方模块名含 stream 也不能算 Stream 子系统"
        );
        assert_eq!(module_category("--with-stream_ssl_module"), "Stream");
    }

    /// 动态模块区：未构建的给「构建」，已构建的给「启用/停用」，并轮询构建进度。
    #[test]
    fn modules_view_exposes_dynamic_actions() {
        let data = json!({
            "status": { "available": true },
            "install": {},
            "config": {},
            "modules": {
                "available": true,
                "version": "openresty/1.27.1.2",
                "configure_args": [],
                "modules": [],
                "dynamic": {
                    "dir": "/www/nginx/modules",
                    "conf_path": "/www/nginx/modules.conf",
                    "items": [
                        { "id": "geoip", "title": "GeoIP", "summary": "内置", "kind": "builtin",
                          "built": true, "enabled": false, "so_files": [],
                          "load_path": "/usr/local/openresty/nginx/modules/ngx_http_geoip_module.so" },
                        { "id": "vts", "title": "Traffic Status（vts）", "summary": "待构建",
                          "kind": "buildable", "built": false, "enabled": false,
                          "so_files": [], "load_path": null },
                        { "id": "brotli", "title": "Brotli", "summary": "已构建未启用",
                          "kind": "buildable", "built": true, "enabled": false,
                          "so_files": [], "load_path": null }
                    ]
                }
            },
        });
        let page = web_schema(&data, "modules", &json!({}));
        let body = page["body"].to_string();
        assert!(body.contains("动态模块（在线启用 / 构建）"));
        assert!(
            body.contains("/ui/v1/web/modules/build"),
            "未构建模块必须能触发构建"
        );
        assert!(
            body.contains("/ui/v1/web/modules/toggle"),
            "内置/已构建模块必须能启停"
        );
        assert!(
            body.contains("/ui/v1/web/modules/delete"),
            "已构建且停用的第三方模块必须能删除产物"
        );
        assert_eq!(page["source"]["url"], "/ui/v1/web/modules/build");
        assert_eq!(page["source"]["autoRefresh"], json!(3000));
        assert_eq!(page["source"]["dataPath"], json!("data"));
        assert_eq!(page["data"]["module"], json!(""));
        assert!(
            page["body"]
                .to_string()
                .contains("动态模块（在线启用 / 构建）"),
            "动态模块卡片必须存在"
        );
        assert!(
            page["body"]
                .to_string()
                .contains("visibleOn\":\"${!!module}\""),
            "进度文本必须按页面数据域里的 module 显隐"
        );
        assert!(
            !page.to_string().contains("\"type\":\"service\""),
            "不得再使用已弃用的 service 容器"
        );
        assert!(body.contains("刷新列表"));
    }
}
