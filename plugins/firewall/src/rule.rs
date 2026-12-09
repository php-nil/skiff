use super::*;

pub(super) fn h_rule_add(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let Some(backend) = detect_backend(p) else {
        return Err(RpcError::internal("未找到 nft 或 iptables"));
    };
    ensure_managed_chain(p, backend)?;
    let port = port_param(params);
    if !(1..=65535).contains(&port) {
        return Err(RpcError::internal("端口需在 1..65535"));
    }
    let proto = params
        .get("protocol")
        .and_then(Value::as_str)
        .unwrap_or("tcp");
    let action = params
        .get("action")
        .and_then(Value::as_str)
        .unwrap_or("accept");
    let source = params
        .get("source")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty());
    let act = if matches!(action, "drop" | "reject") {
        action
    } else {
        "accept"
    };
    let port_str = port.to_string();
    let act_upper = act.to_uppercase();
    // 表单的「全部」= TCP + UDP，逐协议下发；nft 不接受 `all dport`。
    let protos: Vec<&str> = if proto == "all" {
        vec!["tcp", "udp"]
    } else {
        vec![proto]
    };
    for proto in &protos {
        match backend {
            Backend::Nft => {
                let mut args: Vec<&str> = vec!["add", "rule", "inet", "skiff", "input"];
                if let Some(src) = source {
                    args.extend(["ip", "saddr", src]);
                }
                args.extend([proto, "dport", &port_str, act]);
                exec_ok(p, NFT, &args, None, 30)?;
            }
            Backend::Iptables => {
                let mut args: Vec<&str> = vec![
                    "-A", IPT_CHAIN, "-p", proto, "--dport", &port_str, "-j", &act_upper,
                ];
                if let Some(src) = source {
                    args.push("-s");
                    args.push(src);
                }
                exec_ok(p, IPTABLES, &args, None, 30)?;
            }
        }
    }
    Ok(json!({ "added": true }))
}
pub(super) fn h_rule_remove(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let Some(backend) = detect_backend(p) else {
        return Err(RpcError::internal("未找到 nft 或 iptables"));
    };
    ensure_managed_chain(p, backend)?;
    let id = params
        .get("id")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim()
        .to_string();
    let port = port_param(params);
    let proto = params
        .get("protocol")
        .and_then(Value::as_str)
        .unwrap_or("tcp");
    let port_str = port.to_string();
    match backend {
        // 按 handle 精确删一条；旧接口只带 port 时退化为删除该端口的第一条规则
        // （仍不 flush 整链，避免误删其它规则）。
        Backend::Nft => {
            if id.is_empty() {
                if port == 0 {
                    return Err(RpcError::internal("删除规则缺少 id 或 port"));
                }
                return h_rule_remove_nft_by_port(p, proto, &port_str);
            }
            exec_ok(
                p,
                NFT,
                &["delete", "rule", "inet", "skiff", "input", "handle", &id],
                None,
                30,
            )?;
        }
        Backend::Iptables => {
            if id.is_empty() {
                if port == 0 {
                    return Err(RpcError::internal("删除规则缺少 id 或 port"));
                }
                exec_ok(
                    p,
                    IPTABLES,
                    &[
                        "-D", IPT_CHAIN, "-p", proto, "--dport", &port_str, "-j", "ACCEPT",
                    ],
                    None,
                    30,
                )?;
            } else {
                let mut args: Vec<&str> = vec!["-D", IPT_CHAIN];
                args.extend(id.split_whitespace());
                exec_ok(p, IPTABLES, &args, None, 30)?;
            }
        }
    };
    Ok(json!({ "removed": true }))
}

/// 无 id 时的 nft 退化删除：先读 handle 列表，删掉该端口的第一条。
pub(super) fn h_rule_remove_nft_by_port(
    p: &Plugin,
    proto: &str,
    port_str: &str,
) -> Result<Value, RpcError> {
    let out = exec_ok(
        p,
        NFT,
        &["-a", "list", "chain", "inet", "skiff", "input"],
        None,
        30,
    )?;
    let needle = format!("{proto} dport {port_str}");
    let handle = out
        .lines()
        .find(|l| l.contains(needle.as_str()) && l.contains("# handle "))
        .and_then(|l| l.rsplit_once("# handle "))
        .map(|(_, h)| h.trim().to_string())
        .ok_or_else(|| RpcError::internal("未找到对应的 nft 规则"))?;
    exec_ok(
        p,
        NFT,
        &[
            "delete", "rule", "inet", "skiff", "input", "handle", &handle,
        ],
        None,
        30,
    )?;
    Ok(json!({ "removed": true }))
}

pub(super) fn h_port_allow(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let Some(backend) = detect_backend(p) else {
        return Err(RpcError::internal("未找到 nft 或 iptables"));
    };
    ensure_managed_chain(p, backend)?;
    let port = port_param(params);
    if !(1..=65535).contains(&port) {
        return Err(RpcError::internal("端口需在 1..65535"));
    }
    let proto = params
        .get("protocol")
        .and_then(Value::as_str)
        .unwrap_or("tcp");
    // 表单提供「TCP + UDP」合并项，逐协议各加一条，不能把 both 当协议名传给 nft。
    let protos: Vec<&str> = if proto == "both" {
        vec!["tcp", "udp"]
    } else {
        vec![proto]
    };
    let port_str = port.to_string();
    for proto in &protos {
        match backend {
            Backend::Nft => exec_ok(
                p,
                NFT,
                &[
                    "add", "rule", "inet", "skiff", "input", proto, "dport", &port_str, "accept",
                ],
                None,
                30,
            )?,
            Backend::Iptables => exec_ok(
                p,
                IPTABLES,
                &[
                    "-A", IPT_CHAIN, "-p", proto, "--dport", &port_str, "-j", "ACCEPT",
                ],
                None,
                30,
            )?,
        };
    }
    Ok(json!({ "port": port, "protocol": proto, "allowed": true }))
}
