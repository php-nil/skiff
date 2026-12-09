use super::*;

pub(super) fn status(plugin: &Plugin) -> Result<Value, RpcError> {
    plugin
        .ftp_call("status", Value::Null)
        .map_err(common::rpc_err)
        .map(decorate_status)
}

/// 状态展示字段：原始字段全部保留，schema 只读派生文案。
pub(super) fn decorate_status(mut st: Value) -> Value {
    let installed = st
        .get("installed")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let running = st.get("running").and_then(Value::as_bool);
    let version = text_or_dash(st.get("version"));
    let listen = text_or_dash(st.get("listen_port"));
    let start = st.get("passive_port_start").and_then(Value::as_u64);
    let end = st.get("passive_port_end").and_then(Value::as_u64);
    let passive = match (start, end) {
        (Some(a), Some(b)) => format!("{a}–{b}"),
        _ => "未知".to_string(),
    };
    let tls = tls_text(st.get("tls_mode"));
    let cert = match (
        st.get("tls_cert_path").and_then(Value::as_str),
        st.get("tls_key_path").and_then(Value::as_str),
    ) {
        (Some(c), Some(k)) if !c.is_empty() && !k.is_empty() => format!("{c} + {k}"),
        _ => "/etc/ssl/private/pure-ftpd.pem（已有或自签）".to_string(),
    };
    let total = st.get("accounts").and_then(Value::as_u64);
    let enabled = st.get("accounts_enabled").and_then(Value::as_u64);
    let disabled = st.get("accounts_disabled").and_then(Value::as_u64);
    let accounts = match (total, enabled, disabled) {
        (Some(t), Some(a), Some(d)) => format!("{t}（启用 {a} / 禁用 {d}）"),
        _ => "未知".to_string(),
    };
    let passwd = text_or_dash(st.get("passwd_file"));
    let state_text = if !installed {
        "未安装"
    } else if running == Some(true) {
        "运行中"
    } else {
        "未运行"
    };
    let detail_rows = vec![
        json!({ "label": "安装状态", "value": if installed { "已安装" } else { "未安装" } }),
        json!({
            "label": "服务状态",
            "value": match running {
                Some(true) => "运行中",
                Some(false) => "未运行",
                None => "未知（读取失败）",
            }
        }),
        json!({
            "label": "监听状态",
            "value": match st.get("listening").and_then(Value::as_bool) {
                Some(true) => "是",
                Some(false) => "否",
                None => "未知（读取失败）",
            }
        }),
        json!({ "label": "监听端口", "value": listen.clone() }),
        json!({
            "label": "当前连接数",
            "value": text_or_dash(st.get("current_connections")),
        }),
        json!({ "label": "版本", "value": version.clone() }),
        json!({ "label": "被动端口", "value": passive.clone() }),
        json!({
            "label": "最大连接 / 每 IP",
            "value": format!(
                "{} / {}",
                text_or_dash(st.get("max_clients")),
                text_or_dash(st.get("max_per_ip"))
            ),
        }),
        json!({ "label": "TLS 模式", "value": tls.clone() }),
        json!({ "label": "证书路径", "value": cert.clone() }),
        json!({ "label": "匿名访问", "value": "强制关闭" }),
        json!({ "label": "账号数量", "value": accounts.clone() }),
        json!({ "label": "用户库", "value": passwd.clone() }),
    ];
    let Some(obj) = st.as_object_mut() else {
        return st;
    };
    obj.insert("state_text".into(), json!(state_text));
    obj.insert("version_text".into(), json!(version));
    obj.insert("listen_text".into(), json!(listen));
    obj.insert("passive_text".into(), json!(passive));
    obj.insert("tls_text".into(), json!(tls));
    obj.insert("cert_text".into(), json!(cert));
    obj.insert("accounts_text".into(), json!(accounts));
    obj.insert("detail_rows".into(), json!(detail_rows));
    st
}

pub(super) fn text_or_dash(value: Option<&Value>) -> String {
    match value {
        Some(Value::String(s)) if !s.is_empty() => s.clone(),
        Some(Value::Number(n)) => n.to_string(),
        Some(Value::Bool(v)) => v.to_string(),
        _ => "-".to_string(),
    }
}

pub(super) fn tls_text(mode: Option<&Value>) -> String {
    match mode.and_then(Value::as_str).unwrap_or("") {
        "0" | "off" => "关闭".to_string(),
        "1" | "optional" => "显式 TLS（可选）".to_string(),
        "2" | "required" => "显式 TLS（强制）".to_string(),
        "" => "—".to_string(),
        other => other.to_string(),
    }
}
