use super::*;

/// 读回环形文件：一行一个采样点（JSON Lines）。
///
/// 文件只追加、定期压缩，行数最多 [`RING_COMPACT_AT`] 行；解析失败的行（例如
/// 崩溃留下的半行）直接跳过，不让一条坏行毁掉整段历史。
pub(super) fn ring_lines(plugin: &Plugin) -> Vec<Value> {
    let Ok(text) = std::fs::read_to_string(plugin.data_dir.join(RING_FILE)) else {
        return Vec::new();
    };
    text.lines()
        .filter_map(|l| serde_json::from_str::<Value>(l).ok())
        .filter(Value::is_object)
        .collect()
}

/// 内核采样出票：读 `/proc` 并算差值，返回单个采样点。
///
/// 基线写 `state_file`（内核采样与 UI 快照各用一份），速率为字节计量、
/// 除以距上次采样的秒数，单位 **B/s**。
pub(super) fn read_point(plugin: &Plugin, state_file: &str) -> Result<Value, RpcError> {
    let now = common::now_secs();
    let read = |name: &str| -> Result<String, RpcError> {
        plugin
            .fs_host_read_text(&format!("/proc/{name}"))
            .map_err(|e| {
                let msg = format!("{e}");
                if msg.contains("403") {
                    RpcError::invalid_params(
                        "缺少 path:/proc 授权：安装插件时需勾选 path:/proc（或由管理员追加）"
                            .to_string(),
                    )
                } else {
                    common::rpc_err(e)
                }
            })
    };

    let stat = read("stat")?;
    let meminfo = read("meminfo")?;
    let loadavg = read("loadavg")?;
    let uptime = read("uptime")?;
    let netdev = read("net/dev")?;
    let cpuinfo = read("cpuinfo")?;

    let Some((total, idle)) = parse_stat(&stat) else {
        return Err(RpcError::internal("/proc/stat 第一行无法解析".to_string()));
    };
    let prev = common::read_state(plugin, state_file);
    let prev_total = prev.get("total").and_then(|v| v.as_u64());
    let prev_idle = prev.get("idle").and_then(|v| v.as_u64());
    // 旧版只存入站累计（键名 `net`），兼容读取；旧基线没有 `net_tx` 时出站首轮不报速率。
    let prev_net_rx = prev
        .get("net_rx")
        .or_else(|| prev.get("net"))
        .and_then(|v| v.as_u64());
    let prev_net_tx = prev.get("net_tx").and_then(|v| v.as_u64());
    let prev_net_t = prev.get("net_t").and_then(|v| v.as_u64()).unwrap_or(0);

    let cpu: Option<f64> = match (prev_total, prev_idle) {
        (Some(pt), Some(pi)) if total > pt => {
            let dtotal = (total - pt) as f64;
            let didle = idle.saturating_sub(pi) as f64;
            Some(((dtotal - didle) / dtotal * 100.0 * 10.0).round() / 10.0)
        }
        _ => None,
    };

    let (mem_total_kb, mem_avail_kb) = parse_meminfo(&meminfo);
    let (l1, l5, l15) = parse_loadavg(&loadavg);
    let up = parse_uptime(&uptime);
    let (net_rx, net_tx) = parse_net(netdev.lines());
    let elapsed = now.saturating_sub(prev_net_t);
    let net_rx_rate = counter_rate(net_rx, prev_net_rx, elapsed);
    let net_tx_rate = counter_rate(net_tx, prev_net_tx, elapsed);
    let cpus = count_cpus(&cpuinfo);

    let point = json!({
        "t": now,
        "cpu": cpu,
        "mem_total_kb": mem_total_kb,
        "mem_used_kb": mem_total_kb.saturating_sub(mem_avail_kb),
        "mem_avail_kb": mem_avail_kb,
        "load1": l1, "load5": l5, "load15": l15,
        "net_rx": net_rx, "net_tx": net_tx,
        "net_rx_rate": net_rx_rate, "net_tx_rate": net_tx_rate,
        "uptime": up,
        "cpus": cpus,
    });

    // 基线始终更新；历史只由内核 `execute` 批次统一落盘，UI 现取不写历史。
    common::write_state(
        plugin,
        state_file,
        &json!({
            "total": total, "idle": idle,
            "net_rx": net_rx, "net_tx": net_tx, "net_t": now,
        }),
    )
    .map_err(common::rpc_err)?;

    Ok(point)
}

/// 内核执行出票：把缓冲批次追加进环形历史并回 `persist` 水位。
///
/// 落盘口径：插件数据目录 `samples.jsonl` 一行一个采样点，只追新增批次，
/// 写放大与本批点数成正比、与历史长度无关；行数超过 2 倍上限时压缩为最近
/// [`RING_MAX`] 行。任一点缺少 `seq`/`data` 或写盘失败都返回错误——内核记失败
/// 且**不产生回执**，缓冲保留，下一轮重试。
pub(super) fn execute(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let points = params
        .get("points")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    if points.is_empty() {
        return Ok(json!({ "detail": "无待落盘点", "output_bytes": 0 }));
    }

    let rows = batch_rows(&points)?;
    let kept = append_rows(plugin, &rows)?;

    let last_seq = rows.last().map(|(seq, _)| *seq).unwrap_or(0);
    Ok(json!({
        "verdict": { "verdict": "persist", "persisted_upto": last_seq },
        "detail": format!("追加 {} 点，环形保留 {} 点", rows.len(), kept),
        "output_bytes": 0,
    }))
}

/// 追加写环形文件；返回写入后的保留点数。
///
/// 只在行数超过 [`RING_COMPACT_AT`] 时整体压缩一次，其余批次都是纯追加。
pub(super) fn append_rows(plugin: &Plugin, rows: &[(u64, Value)]) -> Result<usize, RpcError> {
    use std::io::Write;
    let io_err = |e: std::io::Error| RpcError::internal(format!("写入 {RING_FILE} 失败: {e}"));
    std::fs::create_dir_all(&plugin.data_dir).map_err(io_err)?;
    let path = plugin.data_dir.join(RING_FILE);
    let mut file = std::fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&path)
        .map_err(io_err)?;
    for (_, data) in rows {
        let line = serde_json::to_string(data)
            .map_err(|e| RpcError::internal(format!("采样点序列化失败: {e}")))?;
        writeln!(file, "{line}").map_err(io_err)?;
    }
    file.flush().map_err(io_err)?;
    // Windows 上不能删除/改名仍被打开的文件：压缩前先释放句柄。
    drop(file);

    let lines = ring_lines(plugin);
    if lines.len() <= RING_COMPACT_AT {
        return Ok(lines.len());
    }
    let keep = &lines[lines.len() - RING_MAX..];
    let mut text = String::new();
    for v in keep {
        text.push_str(&v.to_string());
        text.push('\n');
    }
    let tmp = plugin.data_dir.join(format!(".{RING_FILE}.tmp"));
    std::fs::write(&tmp, text).map_err(io_err)?;
    let _ = std::fs::remove_file(&path);
    std::fs::rename(&tmp, &path).map_err(io_err)?;
    Ok(RING_MAX)
}

/// 内核批次点必须带 `seq` 与对象型 `data`；任一缺失都算协议错误，
/// 返回错误让内核保留缓冲并重试，不能静默跳过（否则水位会前进、点会丢）。
pub(super) fn batch_rows(points: &[Value]) -> Result<Vec<(u64, Value)>, RpcError> {
    let mut rows = Vec::with_capacity(points.len());
    for p in points {
        let seq = p
            .get("seq")
            .and_then(Value::as_u64)
            .ok_or_else(|| RpcError::invalid_params("缓冲点缺少 seq".to_string()))?;
        let data = p
            .get("data")
            .filter(|v| v.is_object())
            .cloned()
            .ok_or_else(|| RpcError::invalid_params("缓冲点缺少 data 对象".to_string()))?;
        rows.push((seq, data));
    }
    Ok(rows)
}

// ─────────────────────────── 进程视图（只读 /proc） ───────────────────────────
