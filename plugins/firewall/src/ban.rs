use super::*;

pub(super) fn h_f2b_banned(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let jail = params
        .get("jail")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    if jail.is_empty() {
        return Err(RpcError::invalid_params("缺少 jail 名称"));
    }
    if !fail2ban_installed(p) {
        return Ok(json!({ "banned": [], "available": false }));
    }
    // 只读查询走 `light_ok`：它会检查退出码。以前用 `exec_any`，服务停摆时
    // `fail2ban-client` 返回非零、输出为空，面板就显示「0 个封禁」而不是报错。
    let out = light_ok(p, FAIL2BAN_CLIENT, &["get", &jail, "banned"], 30)?;
    let mut ips = Vec::new();
    for line in out.lines() {
        for tok in line.split([' ', ',', '\t']) {
            if tok.chars().filter(|c| *c == '.').count() == 3 {
                ips.push(tok.to_string());
            }
        }
    }
    Ok(json!({ "jail": jail, "banned": ips }))
}
pub(super) fn h_f2b_ban(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let jail = params
        .get("jail")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let ip = params
        .get("ip")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    if jail.is_empty() || ip.is_empty() {
        return Err(RpcError::invalid_params("jail 和 ip 都不能为空"));
    }
    if !fail2ban_installed(p) {
        return Err(RpcError::internal("fail2ban 尚未安装"));
    }
    exec_ok(p, FAIL2BAN_CLIENT, &["set", &jail, "banip", &ip], None, 30)?;
    Ok(json!({ "banned": true, "jail": jail, "ip": ip }))
}
pub(super) fn h_f2b_unban(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let jail = params
        .get("jail")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let ip = params
        .get("ip")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    if jail.is_empty() || ip.is_empty() {
        return Err(RpcError::invalid_params("jail 和 ip 都不能为空"));
    }
    if !fail2ban_installed(p) {
        return Err(RpcError::internal("fail2ban 尚未安装"));
    }
    exec_ok(
        p,
        FAIL2BAN_CLIENT,
        &["set", &jail, "unbanip", &ip],
        None,
        30,
    )?;
    Ok(json!({ "unbanned": true, "jail": jail, "ip": ip }))
}
