use super::*;

pub(super) fn accounts(plugin: &Plugin) -> Result<Value, RpcError> {
    plugin
        .ftp_call("accounts.list", Value::Null)
        .map_err(common::rpc_err)
        .map(decorate_accounts)
}

/// 账号表的展示字段 + 重置密码下拉；原始字段保留给旧 UI。
pub(super) fn decorate_accounts(mut res: Value) -> Value {
    let mut login_options = Vec::new();
    if let Some(rows) = res.get_mut("accounts").and_then(Value::as_array_mut) {
        for row in rows.iter_mut() {
            let login = row.get("login").and_then(Value::as_str).unwrap_or("");
            let site = row.get("site").and_then(Value::as_str).unwrap_or("");
            let enabled = row.get("enabled").and_then(Value::as_bool).unwrap_or(true);
            let home = row
                .get("home")
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
            let uid = row.get("uid").cloned().unwrap_or(Value::Null);
            let gid = row.get("gid").cloned().unwrap_or(Value::Null);
            let last = row
                .get("last_login")
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
            if !login.is_empty() {
                login_options.push(json!({
                    "title": if site.is_empty() { login.to_string() } else { format!("{login} · {site}") },
                    "value": login,
                }));
            }
            let Some(obj) = row.as_object_mut() else {
                continue;
            };
            obj.insert("home_text".into(), json!(home.trim_end_matches("/./")));
            obj.insert(
                "cred_text".into(),
                json!(format!(
                    "{}:{}",
                    text_or_dash(Some(&uid)),
                    text_or_dash(Some(&gid))
                )),
            );
            obj.insert(
                "status_text".into(),
                json!(if enabled { "启用" } else { "已禁用" }),
            );
            obj.insert(
                "toggle_text".into(),
                json!(if enabled { "禁用" } else { "启用" }),
            );
            obj.insert("toggle_enabled".into(), json!(!enabled));
            obj.insert(
                "last_text".into(),
                json!(if last.is_empty() {
                    "不可得".to_string()
                } else {
                    last
                }),
            );
        }
    }
    let login_options_empty = login_options.is_empty();
    let Some(obj) = res.as_object_mut() else {
        return res;
    };
    obj.insert("login_options".into(), json!(login_options));
    obj.insert("login_options_empty".into(), json!(login_options_empty));
    res
}
