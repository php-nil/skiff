use super::*;

/// 单次读取的连接上限，防止高并发主机把响应撑爆。
pub(super) const NET_ROW_MAX: usize = 5000;

pub(super) fn network(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let protocol = params
        .get("protocol")
        .and_then(Value::as_str)
        .unwrap_or("all")
        .to_ascii_lowercase();
    let want_tcp = protocol != "udp";
    let want_udp = protocol != "tcp";
    let state_filter = params
        .get("state")
        .and_then(Value::as_str)
        .unwrap_or("all")
        .to_ascii_lowercase();

    let mut rows = Vec::new();
    let mut read_error = None;
    for (file, proto, v6) in [
        ("tcp", "tcp", false),
        ("tcp6", "tcp", true),
        ("udp", "udp", false),
        ("udp6", "udp", true),
    ] {
        if (proto == "tcp" && !want_tcp) || (proto == "udp" && !want_udp) {
            continue;
        }
        match plugin.fs_host_read_text(&format!("/proc/net/{file}")) {
            Ok(text) => rows.extend(parse_net_connections(&text, proto, v6)),
            Err(e) => {
                read_error.get_or_insert_with(|| format!("{e}"));
            }
        }
        if rows.len() >= NET_ROW_MAX {
            break;
        }
    }
    rows.truncate(NET_ROW_MAX);

    let q = params
        .get("q")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim()
        .to_ascii_lowercase();
    if !q.is_empty() {
        rows.retain(|r| {
            let text_hit = ["local", "remote", "state", "protocol"].iter().any(|k| {
                r.get(*k)
                    .and_then(Value::as_str)
                    .map(|s| s.to_ascii_lowercase().contains(&q))
                    .unwrap_or(false)
            });
            // uid / 端口是 JSON 数字：按数值匹配，q 解析不成就只做文本匹配。
            let q_num = q.parse::<u64>().ok();
            let num_hit = |key: &str| q_num.is_some() && r[key].as_u64() == q_num;
            text_hit || num_hit("uid") || num_hit("local_port") || num_hit("remote_port")
        });
    }
    if state_filter != "all" && !state_filter.is_empty() {
        rows.retain(|r| {
            let st = r.get("state").and_then(Value::as_str).unwrap_or("");
            let listening = r.get("listening").and_then(Value::as_bool).unwrap_or(false);
            match state_filter.as_str() {
                "listen" | "listening" => listening,
                other => st.eq_ignore_ascii_case(other),
            }
        });
    }

    // 监听在前，其次按本地端口；让「谁在对外提供服务」一眼可见。
    rows.sort_by(|a, b| {
        let la = a.get("listening").and_then(Value::as_bool).unwrap_or(false);
        let lb = b.get("listening").and_then(Value::as_bool).unwrap_or(false);
        lb.cmp(&la).then_with(|| {
            let pa = a.get("local_port").and_then(Value::as_u64).unwrap_or(0);
            let pb = b.get("local_port").and_then(Value::as_u64).unwrap_or(0);
            pa.cmp(&pb)
        })
    });

    for row in rows.iter_mut() {
        decorate_net_row(row);
    }

    let total = rows.len();
    let all = params.get("all").and_then(Value::as_bool).unwrap_or(false);
    let page = params
        .get("page")
        .and_then(Value::as_u64)
        .unwrap_or(1)
        .max(1);
    let page_size = if all {
        total as u64
    } else {
        params
            .get("page_size")
            .and_then(Value::as_u64)
            .unwrap_or(50)
            .clamp(1, 200)
    };
    let start = ((page - 1) as usize * page_size as usize).min(total);
    let end = (start + page_size as usize).min(total);
    let page_items = if all { rows } else { rows[start..end].to_vec() };

    Ok(json!({
        "items": page_items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "read_error": read_error,
        "owner_note": "插件降权运行，/proc/[pid]/fd 只对本进程可读，无法可靠把套接字映射到 PID；这里展示内核 /proc/net/* 给出的 uid",
    }))
}

/// 连接表的展示字段：`protocol_text` 区分 v4/v6，`key` 供表格 rowKey。
pub(super) fn decorate_net_row(row: &mut Value) {
    let protocol = row
        .get("protocol")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let v6 = row.get("v6").and_then(Value::as_bool).unwrap_or(false);
    let label = match (protocol.as_str(), v6) {
        ("tcp", true) => "TCP6",
        ("tcp", false) => "TCP",
        ("udp", true) => "UDP6",
        _ => "UDP",
    };
    let local = row.get("local").and_then(Value::as_str).unwrap_or("");
    let remote = row.get("remote").and_then(Value::as_str).unwrap_or("");
    let inode = row.get("inode").and_then(Value::as_u64).unwrap_or(0);
    let key = format!("{label}:{local}>{remote}:{inode}");
    let Some(obj) = row.as_object_mut() else {
        return;
    };
    obj.insert("protocol_text".into(), json!(label));
    obj.insert("key".into(), json!(key));
}

/// 解析 `/proc/net/tcp[6]` / `udp[6]`。地址是小端十六进制，端口也是十六进制。
pub(super) fn parse_net_connections(text: &str, protocol: &str, v6: bool) -> Vec<Value> {
    let mut out = Vec::new();
    for line in text.lines().skip(1) {
        let cols: Vec<&str> = line.split_whitespace().collect();
        if cols.len() < 10 {
            continue;
        }
        let Some((local_ip, local_port)) = parse_hex_addr(cols[1], v6) else {
            continue;
        };
        let Some((remote_ip, remote_port)) = parse_hex_addr(cols[2], v6) else {
            continue;
        };
        let state_code = cols[3];
        let uid = cols[7].parse::<u32>().unwrap_or(0);
        let inode = cols[9].parse::<u64>().unwrap_or(0);
        // UDP 的 07 表示「未连接」套接字，沿用 TCP 状态表会误显示为 CLOSE。
        let state = if protocol == "udp" && state_code == "07" {
            "UNCONN"
        } else {
            tcp_state(state_code)
        };
        let listening = protocol == "tcp" && state_code == "0A";
        out.push(json!({
            "protocol": protocol,
            "local": format!("{}:{}", local_ip, local_port),
            "local_port": local_port,
            "remote": format!("{}:{}", remote_ip, remote_port),
            "remote_port": remote_port,
            "state": state,
            "listening": listening,
            "uid": uid,
            "inode": inode,
            "pid": null,
            "process": null,
            "v6": v6,
        }));
    }
    out
}

pub(super) fn parse_hex_addr(s: &str, v6: bool) -> Option<(String, u16)> {
    let (addr, port) = s.split_once(':')?;
    let port = u16::from_str_radix(port, 16).ok()?;
    let ip = if v6 { hex_v6(addr)? } else { hex_v4(addr)? };
    Some((ip, port))
}

pub(super) fn hex_v4(addr: &str) -> Option<String> {
    if addr.len() != 8 {
        return None;
    }
    let mut bytes = [0u8; 4];
    for (i, byte) in bytes.iter_mut().enumerate() {
        // /proc/net/tcp 用小端存储：每个 32 位字内字节顺序反转。
        let start = (3 - i) * 2;
        *byte = u8::from_str_radix(&addr[start..start + 2], 16).ok()?;
    }
    Some(format!(
        "{}.{}.{}.{}",
        bytes[0], bytes[1], bytes[2], bytes[3]
    ))
}

/// IPv6 在 `/proc/net/tcp6` 里是 4 个 32 位小端字；逐字数按字节反转后拼成 8 组 16 位。
pub(super) fn hex_v6(addr: &str) -> Option<String> {
    if addr.len() != 32 {
        return None;
    }
    let mut bytes = [0u8; 16];
    for word in 0..4 {
        let base = word * 8;
        for i in 0..4 {
            let start = base + (3 - i) * 2;
            bytes[word * 4 + i] = u8::from_str_radix(&addr[start..start + 2], 16).ok()?;
        }
    }
    let groups: Vec<String> = (0..8)
        .map(|i| format!("{:x}", (bytes[i * 2] as u16) << 8 | bytes[i * 2 + 1] as u16))
        .collect();
    Some(groups.join(":"))
}

pub(super) fn tcp_state(code: &str) -> &'static str {
    match code {
        "01" => "ESTABLISHED",
        "02" => "SYN_SENT",
        "03" => "SYN_RECV",
        "04" => "FIN_WAIT1",
        "05" => "FIN_WAIT2",
        "06" => "TIME_WAIT",
        "07" => "CLOSE",
        "08" => "CLOSE_WAIT",
        "09" => "LAST_ACK",
        "0A" => "LISTEN",
        "0B" => "CLOSING",
        "0C" => "NEW_SYN_RECV",
        _ => "UNKNOWN",
    }
}
