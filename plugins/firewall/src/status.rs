use super::*;

// ── 15 条 handler（独立函数，match 只调） ──

pub(super) fn h_status(p: &Plugin) -> Result<Value, RpcError> {
    // backend_probe 一次性拿到 nftables/iptables 的可用性与选中的后端，
    // 且结果缓存进程内复用——避免每次 status 都跑 4 条 exec 探测。
    let probe = backend_probe(p);
    let backend = probe.selected;
    let rules = match backend {
        Some(Backend::Nft) => light_ok(
            p,
            NFT,
            &["-a", "list", "chain", "inet", "skiff", "input"],
            10,
        )
        .ok()
        .map(|t| parse_nft_rules(&t))
        .unwrap_or_default(),
        Some(Backend::Iptables) => light_ok(p, IPTABLES, &["-S", IPT_CHAIN], 10)
            .ok()
            .map(|t| parse_iptables_rules(&t))
            .unwrap_or_default(),
        None => Vec::new(),
    };
    let f2b_installed = fail2ban_installed(p);
    let f2b_running = fail2ban_running(p);
    let warnings: Vec<&str> = if backend.is_none() {
        vec!["宿主机未找到 nft 或 iptables"]
    } else {
        Vec::new()
    };
    Ok(json!({
        "backend": backend.map(|b| match b { Backend::Nft => "nftables", Backend::Iptables => "iptables" }),
        "backend_text": backend.map(|b| match b { Backend::Nft => "nftables", Backend::Iptables => "iptables" }).unwrap_or("未检测到（需要 nft 或 iptables）"),
        "nftables": probe.nftables,
        "nftables_text": if probe.nftables { "已安装" } else { "未安装" },
        "iptables": probe.iptables,
        "iptables_text": if probe.iptables { "已安装" } else { "未安装" },
        "managed_rules": rules.len(),
        "fail2ban": json!({ "installed": f2b_installed, "running": f2b_running }),
        "fail2ban_text": match (f2b_installed, f2b_running) {
            (true, true) => "已安装 · 运行中",
            (true, false) => "已安装 · 未运行",
            _ => "未安装",
        },
        "warnings": warnings,
        "warnings_any": !warnings.is_empty(),
        "warnings_text": warnings.join("；"),
    }))
}
/// nft 规则解析：只保留真正的规则行（带 `# handle <n>`），跳过表/链声明与右花括号。
///
/// UI 的列按 `action_text / protocol_text / port_text / source_text / id` 取值，
/// `id` 用 handle 号，删除时按 handle 精确定位，不再 flush 整条链。
pub(super) fn parse_nft_rules(text: &str) -> Vec<Value> {
    text.lines()
        .filter_map(|line| {
            let raw = line.trim();
            // nft 会给链本身也打 handle（`chain input { # handle 1`），
            // 它不是规则，混进列表会出现一行全空的可删项。
            if raw.starts_with('}') || raw.contains("chain ") {
                return None;
            }
            let (_, handle) = raw.rsplit_once("# handle ")?;
            let id = handle.trim().to_string();
            if id.is_empty() {
                return None;
            }
            let mut protocol_text = String::new();
            let mut port_text = String::new();
            let mut source_text = String::new();
            let mut action_text = String::from("放行");
            let tokens: Vec<&str> = raw.split_whitespace().collect();
            for (i, tok) in tokens.iter().enumerate() {
                match *tok {
                    "tcp" | "udp" | "icmp" | "icmpv6" => protocol_text = (*tok).to_string(),
                    "dport" => port_text = tokens.get(i + 1).copied().unwrap_or("").to_string(),
                    "saddr" => source_text = tokens.get(i + 1).copied().unwrap_or("").to_string(),
                    "accept" => action_text = "放行".to_string(),
                    "drop" => action_text = "丢弃".to_string(),
                    "reject" => action_text = "拒绝".to_string(),
                    _ => {}
                }
            }
            Some(json!({
                "id": id,
                "source": "nftables",
                "raw": raw,
                "action_text": action_text,
                "protocol_text": protocol_text,
                "port_text": port_text,
                "source_text": source_text
            }))
        })
        .collect()
}

/// iptables `-S` 解析：跳过 `-N/-P` 等结构行，只保留 `-A SKIFF ...` 规则；
/// `id` 用去掉 `-A SKIFF ` 前缀的规则描述，删除时原样拼回 `-D`。
pub(super) fn parse_iptables_rules(text: &str) -> Vec<Value> {
    let prefix = format!("-A {IPT_CHAIN} ");
    text.lines()
        .filter_map(|line| {
            let raw = line.trim();
            let spec = raw.strip_prefix(prefix.as_str())?;
            let tokens: Vec<&str> = spec.split_whitespace().collect();
            let mut protocol_text = String::new();
            let mut port_text = String::new();
            let mut source_text = String::new();
            let mut action_text = String::new();
            for (i, tok) in tokens.iter().enumerate() {
                match *tok {
                    "-p" => protocol_text = tokens.get(i + 1).copied().unwrap_or("").to_string(),
                    "--dport" => port_text = tokens.get(i + 1).copied().unwrap_or("").to_string(),
                    "-s" => source_text = tokens.get(i + 1).copied().unwrap_or("").to_string(),
                    "-j" => {
                        action_text = match tokens.get(i + 1).copied().unwrap_or("ACCEPT") {
                            "DROP" => "丢弃".to_string(),
                            "REJECT" => "拒绝".to_string(),
                            _ => "放行".to_string(),
                        }
                    }
                    _ => {}
                }
            }
            Some(json!({
                "id": spec,
                "source": "iptables",
                "raw": raw,
                "action_text": action_text,
                "protocol_text": protocol_text,
                "port_text": port_text,
                "source_text": source_text
            }))
        })
        .collect()
}
pub(super) fn h_rules_list(p: &Plugin) -> Result<Value, RpcError> {
    match detect_backend(p) {
        Some(Backend::Nft) => {
            ensure_nft(p)?;
            let out = light_ok(
                p,
                NFT,
                &["-a", "list", "chain", "inet", "skiff", "input"],
                10,
            )?;
            Ok(json!({ "backend": "nftables", "items": parse_nft_rules(&out) }))
        }
        Some(Backend::Iptables) => {
            ensure_iptables(p)?;
            let out = light_ok(p, IPTABLES, &["-S", IPT_CHAIN], 10)?;
            Ok(json!({ "backend": "iptables", "items": parse_iptables_rules(&out) }))
        }
        None => Ok(json!({ "backend": Value::Null, "items": [] })),
    }
}
/// 数值参数既可能来自 JSON 数字，也可能来自 schema 表单的字符串
/// （`input-text` / `number` 的 `${field}` 都可能是字符串）。
pub(super) fn u64_param(params: &Value, key: &str, default: u64) -> u64 {
    match params.get(key) {
        Some(Value::Number(n)) => n.as_u64().unwrap_or(default),
        Some(Value::String(s)) => s.trim().parse::<u64>().unwrap_or(default),
        _ => default,
    }
}

/// 端口：非法或缺省按 0 处理，由调用方统一报「端口需在 1..65535」。
pub(super) fn port_param(params: &Value) -> u64 {
    u64_param(params, "port", 0)
}
