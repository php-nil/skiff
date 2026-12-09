use super::*;

/// 查询登录防护状态。**不把「防火墙插件未装」当成错误**：FTP 本身仍然可用，
/// 只是该可选项不可用，UI 据此禁用开关并展示原因。
pub(super) fn protection(plugin: &Plugin) -> Result<Value, RpcError> {
    let value = match plugin.interop_call(FIREWALL_PLUGIN, "fail2ban.status", json!({})) {
        Ok(st) => {
            let jails = st
                .get("jails")
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
            let enabled = jails.iter().any(|j| j.as_str() == Some(PROTECTION_JAIL));
            json!({
                "available": true,
                "enabled": enabled,
                "installed": st.get("installed").and_then(Value::as_bool).unwrap_or(false),
                "running": st.get("running").and_then(Value::as_bool).unwrap_or(false),
                "jail": PROTECTION_JAIL,
                "jails": jails,
            })
        }
        Err(e) => json!({
            "available": false,
            "enabled": false,
            "installed": false,
            "running": false,
            "jail": PROTECTION_JAIL,
            "jails": [],
            "reason": format!(
                "未安装或未启用独立防火墙插件（{FIREWALL_PLUGIN}），fail2ban 防护不可用；不影响 FTP 安装、账号与配置"
            ),
            "error": e.to_string(),
        }),
    };
    Ok(decorate_protection(value))
}

/// 防护卡片文案与状态；`available=false` 时页面只展示原因。
pub(super) fn decorate_protection(mut p: Value) -> Value {
    let available = p.get("available").and_then(Value::as_bool).unwrap_or(false);
    let enabled = p.get("enabled").and_then(Value::as_bool).unwrap_or(false);
    let installed = p.get("installed").and_then(Value::as_bool).unwrap_or(false);
    let running = p.get("running").and_then(Value::as_bool).unwrap_or(false);
    let state_text = if !available {
        "不可用"
    } else if enabled {
        "已启用"
    } else if installed {
        "未启用（fail2ban 已安装）"
    } else {
        "未启用（fail2ban 未安装）"
    };
    let reason = p
        .get("reason")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let Some(obj) = p.as_object_mut() else {
        return p;
    };
    obj.insert("state_text".into(), json!(state_text));
    obj.insert(
        "running_text".into(),
        json!(if running { "运行中" } else { "未运行" }),
    );
    obj.insert("reason_text".into(), json!(reason));
    obj.insert(
        "toggle_text".into(),
        json!(if enabled {
            "关闭登录防护"
        } else {
            "开启登录防护"
        }),
    );
    // schema 的 when 只能取单个布尔，这里先把组合条件算好。
    obj.insert("can_enable".into(), json!(available && !enabled));
    obj.insert("can_disable".into(), json!(available && enabled));
    obj.insert("show_banned".into(), json!(available && enabled));
    p
}

/// 开启登录防护：必要时先让防火墙插件安装 fail2ban，再写入纯 FTP 的 jail。
pub(super) fn protection_enable(plugin: &Plugin) -> Result<Value, RpcError> {
    let st = plugin
        .interop_call(FIREWALL_PLUGIN, "fail2ban.status", json!({}))
        .map_err(firewall_err)?;
    let installed = st
        .get("installed")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    if !installed {
        plugin
            .interop_call(FIREWALL_PLUGIN, "fail2ban.install", json!({}))
            .map_err(firewall_err)?;
    }

    // 端口取内核持久化的监听端口；取不到就按 21 处理（pure-ftpd 默认）。
    let listen_port = plugin
        .ftp_call("status", Value::Null)
        .ok()
        .and_then(|s| {
            s.get("config")
                .and_then(|c| c.get("listen_port"))
                .and_then(Value::as_u64)
        })
        .unwrap_or(21);

    plugin
        .interop_call(
            FIREWALL_PLUGIN,
            "fail2ban.jail.ensure",
            json!({
                "jail": PROTECTION_JAIL,
                "filter": "pure-ftpd",
                "port": listen_port.to_string(),
                "backend": "systemd",
                "maxretry": 5,
                "findtime": 600,
                "bantime": 3600,
            }),
        )
        .map_err(firewall_err)?;
    protection(plugin)
}

/// 关闭登录防护：只移除本插件约定的 `pure-ftpd` jail，不卸载 fail2ban。
pub(super) fn protection_disable(plugin: &Plugin) -> Result<Value, RpcError> {
    plugin
        .interop_call(
            FIREWALL_PLUGIN,
            "fail2ban.jail.remove",
            json!({ "jail": PROTECTION_JAIL }),
        )
        .map_err(firewall_err)?;
    protection(plugin)
}

pub(super) fn protection_banned(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let jail = jail_param(&params).to_string();
    // 页面是「状态视图」：防火墙插件不可用时返回空列表与原因，不把整页打成错误。
    match plugin.interop_call(FIREWALL_PLUGIN, "fail2ban.banned", json!({ "jail": &jail })) {
        Ok(out) => Ok(decorate_banned(out, &jail, true)),
        Err(e) => Ok(json!({
            "available": false,
            "jail": jail,
            "banned": [],
            "items": [],
            "empty": true,
            "reason": firewall_err(e).message,
        })),
    }
}

pub(super) fn decorate_banned(mut out: Value, jail: &str, available: bool) -> Value {
    let banned: Vec<String> = out
        .get("banned")
        .and_then(Value::as_array)
        .map(|a| {
            a.iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default();
    let items: Vec<Value> = banned.iter().map(|ip| json!({ "ip": ip })).collect();
    let empty = items.is_empty();
    let Some(obj) = out.as_object_mut() else {
        return out;
    };
    obj.insert("available".into(), json!(available));
    obj.insert("jail".into(), json!(jail));
    obj.insert("items".into(), json!(items));
    obj.insert("empty".into(), json!(empty));
    out
}

pub(super) fn protection_unban(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let jail = jail_param(&params);
    let ip = params
        .get("ip")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    if ip.is_empty() {
        return Err(RpcError::invalid_params("ip 不能为空"));
    }
    plugin
        .interop_call(
            FIREWALL_PLUGIN,
            "fail2ban.unban",
            json!({ "jail": jail, "ip": ip }),
        )
        .map_err(firewall_err)?;
    Ok(json!({ "ok": true, "jail": jail, "ip": ip }))
}

pub(super) fn jail_param(params: &Value) -> &str {
    params
        .get("jail")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or(PROTECTION_JAIL)
}

pub(super) fn firewall_err(e: skiff_sdk::SdkError) -> RpcError {
    RpcError::invalid_params(format!(
        "fail2ban 防护调用失败（需要独立防火墙插件 {FIREWALL_PLUGIN}）：{}",
        common::rpc_err(e).message
    ))
}
