use super::*;

pub(super) fn sites(plugin: &Plugin) -> Result<Value, RpcError> {
    plugin
        .ftp_call("sites.list", Value::Null)
        .map_err(common::rpc_err)
        .map(decorate_sites)
}

/// 站点下拉与不支持原因：新建账号表单只列 `supported` 的站点。
pub(super) fn decorate_sites(mut res: Value) -> Value {
    let sites = res
        .get("sites")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let mut options = Vec::new();
    let mut unsupported = Vec::new();
    for s in &sites {
        let domain = s.get("domain").and_then(Value::as_str).unwrap_or("");
        if domain.is_empty() {
            continue;
        }
        if s.get("supported").and_then(Value::as_bool).unwrap_or(false) {
            let php = s.get("php").and_then(Value::as_bool).unwrap_or(false);
            options.push(json!({
                "title": format!("{domain}（{}）", if php { "PHP" } else { "静态" }),
                "value": domain,
            }));
        } else {
            let reason = s.get("reason").and_then(Value::as_str).unwrap_or("不支持");
            unsupported.push(format!("{domain}：{reason}"));
        }
    }
    let options_empty = options.is_empty();
    let unsupported_note = if unsupported.is_empty() {
        String::new()
    } else {
        format!("未开放：{}", unsupported.join("；"))
    };
    let Some(obj) = res.as_object_mut() else {
        return res;
    };
    obj.insert("options".into(), json!(options));
    obj.insert("options_empty".into(), json!(options_empty));
    obj.insert("unsupported_note".into(), json!(unsupported_note));
    res
}
