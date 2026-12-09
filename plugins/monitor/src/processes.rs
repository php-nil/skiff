use super::*;

/// 进程列表：排序、筛选、分页都在插件内完成；CPU% 是**距上次刷新**的差值。
pub(super) fn processes(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let now = common::now_secs();
    let list = plugin
        .fs_host_list("/proc")
        .map_err(|e| fs_err(e, "读取 /proc 目录"))?;
    let items = list
        .get("items")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let mut pids: Vec<u32> = items
        .iter()
        .filter(|it| it.get("dir").and_then(Value::as_bool).unwrap_or(false))
        .filter_map(|it| it.get("name").and_then(Value::as_str))
        .filter_map(|n| n.parse::<u32>().ok())
        .collect();
    pids.sort_unstable();
    let truncated = pids.len() > PROC_SCAN_MAX;
    pids.truncate(PROC_SCAN_MAX);

    let uptime = plugin
        .fs_host_read_text("/proc/uptime")
        .ok()
        .map(|t| parse_uptime(&t))
        .unwrap_or(0);
    let (mem_total_kb, _) = plugin
        .fs_host_read_text("/proc/meminfo")
        .ok()
        .map(|t| parse_meminfo(&t))
        .unwrap_or((0, 0));
    let stat_total = plugin
        .fs_host_read_text("/proc/stat")
        .ok()
        .and_then(|t| parse_stat(&t))
        .map(|(total, _)| total)
        .unwrap_or(0);
    let users = load_passwd(plugin);

    let prev = common::read_state(plugin, PREV_PROC_FILE);
    let prev_t = prev.get("t").and_then(Value::as_u64).unwrap_or(0);
    let prev_total = prev.get("total").and_then(Value::as_u64).unwrap_or(0);
    let prev_ticks = prev
        .get("ticks")
        .and_then(Value::as_object)
        .cloned()
        .unwrap_or_default();
    let can_delta = prev_t > 0 && now > prev_t && stat_total > prev_total;
    let dtotal = stat_total.saturating_sub(prev_total) as f64;

    let mut rows = Vec::with_capacity(pids.len());
    let mut ticks = serde_json::Map::new();
    let mut scanned = 0usize;
    for pid in pids {
        let Ok(stat_text) = plugin.fs_host_read_text(&format!("/proc/{pid}/stat")) else {
            continue; // 进程在扫描期间退出
        };
        let Some(st) = parse_proc_stat(&stat_text) else {
            continue;
        };
        let status_text = plugin
            .fs_host_read_text(&format!("/proc/{pid}/status"))
            .unwrap_or_default();
        let (uid, rss_kb) = parse_proc_status(&status_text);
        let cmdline = plugin
            .fs_host_read_text(&format!("/proc/{pid}/cmdline"))
            .unwrap_or_default();
        let command = cmdline.replace('\0', " ").trim().to_string();
        let ticks_now = st.utime.saturating_add(st.stime);
        ticks.insert(pid.to_string(), json!(ticks_now));

        let cpu = if can_delta && dtotal > 0.0 {
            let key = pid.to_string();
            prev_ticks.get(&key).and_then(Value::as_u64).map(|before| {
                let d = ticks_now.saturating_sub(before) as f64;
                (d / dtotal * 100.0 * 10.0).round() / 10.0
            })
        } else {
            None
        };
        let started = if uptime > 0 {
            now.saturating_sub(uptime)
                .saturating_add(st.starttime / USER_HZ)
        } else {
            0
        };
        let mem_kb = if rss_kb > 0 { rss_kb } else { st.rss_pages * 4 };
        let user = users.get(&uid).cloned().unwrap_or_else(|| uid.to_string());
        scanned += 1;
        rows.push(json!({
            "pid": st.pid,
            "user": user,
            "uid": uid,
            "state": state_text(st.state),
            "cpu": cpu,
            "mem_kb": mem_kb,
            "mem_pct": if mem_total_kb > 0 {
                ((mem_kb as f64 / mem_total_kb as f64) * 1000.0).round() / 10.0
            } else {
                0.0
            },
            "started": started,
            "elapsed_secs": now.saturating_sub(started),
            "name": st.name,
            "command": if command.is_empty() { format!("[{}]", st.name) } else { command },
        }));
    }

    // 基线始终更新；下次刷新才有 CPU% 差值。
    common::write_state(
        plugin,
        PREV_PROC_FILE,
        &json!({ "t": now, "total": stat_total, "ticks": ticks }),
    )
    .map_err(common::rpc_err)?;

    let q = params
        .get("q")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim()
        .to_ascii_lowercase();
    let user_filter = params
        .get("user")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim()
        .to_ascii_lowercase();
    if !q.is_empty() || !user_filter.is_empty() {
        rows.retain(|r| {
            let hit = |v: &Value| {
                v.as_str()
                    .map(|s| s.to_ascii_lowercase().contains(&q))
                    .unwrap_or(false)
            };
            // PID 是 JSON 数字：按数值比较，避免为比较临时造一个 String。
            let q_pid = q.parse::<u64>().ok();
            let q_hit = q.is_empty()
                || hit(&r["command"])
                || hit(&r["name"])
                || (q_pid.is_some() && r["pid"].as_u64() == q_pid);
            let u_hit = user_filter.is_empty()
                || r["user"]
                    .as_str()
                    .map(|s| s.to_ascii_lowercase().contains(&user_filter))
                    .unwrap_or(false);
            q_hit && u_hit
        });
    }

    let sort = params.get("sort").and_then(Value::as_str).unwrap_or("cpu");
    let order = params
        .get("order")
        .and_then(Value::as_str)
        .unwrap_or(if sort == "pid" { "asc" } else { "desc" })
        .to_ascii_lowercase();
    let key = |v: &Value| -> f64 {
        match sort {
            "mem" | "memory" => v["mem_kb"].as_f64().unwrap_or(0.0),
            "pid" => v["pid"].as_f64().unwrap_or(0.0),
            "started" => v["started"].as_f64().unwrap_or(0.0),
            _ => v["cpu"].as_f64().unwrap_or(-1.0),
        }
    };
    rows.sort_by(|a, b| {
        let (x, y) = (key(a), key(b));
        if order == "asc" {
            x.partial_cmp(&y).unwrap_or(std::cmp::Ordering::Equal)
        } else {
            y.partial_cmp(&x).unwrap_or(std::cmp::Ordering::Equal)
        }
    });

    // 展示字段在分页前补齐；旧字段保持原样。
    for row in rows.iter_mut() {
        decorate_process_row(row);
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
        "scanned": scanned,
        "truncated": truncated,
        "cpu_baseline": can_delta,
        "user_source": if users.is_empty() { "uid" } else { "passwd" },
        "note": if can_delta {
            "CPU% 为距上次刷新的差值；首次刷新为 null"
        } else {
            "首次刷新没有 CPU 基线，CPU% 为 null；再刷新一次即可"
        },
    }))
}

pub(super) fn state_text(c: char) -> &'static str {
    match c {
        'R' => "running",
        'S' => "sleeping",
        'D' => "disk-sleep",
        'Z' => "zombie",
        'T' => "stopped",
        't' => "tracing",
        'I' => "idle",
        'X' => "dead",
        _ => "unknown",
    }
}

pub(super) fn state_zh(state: &str) -> &'static str {
    match state {
        "running" => "运行",
        "sleeping" => "休眠",
        "disk-sleep" => "不可中断",
        "zombie" => "僵尸",
        "stopped" => "停止",
        "tracing" => "跟踪",
        "idle" => "空闲",
        "dead" => "已退出",
        _ => "未知",
    }
}

/// 进程表的展示字段：保留 `state` / `cpu` / `mem_kb` / `started` 供排序，
/// 另给可读文案；`mem_mb` 是表格数字列用的数值。
pub(super) fn decorate_process_row(row: &mut Value) {
    let cpu = row.get("cpu").and_then(Value::as_f64);
    let mem_mb = (row.get("mem_kb").and_then(Value::as_u64).unwrap_or(0) as f64 / 1024.0 * 10.0)
        .round()
        / 10.0;
    let started = row.get("started").and_then(Value::as_u64).unwrap_or(0);
    let state = row
        .get("state")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let Some(obj) = row.as_object_mut() else {
        return;
    };
    obj.insert("cpu_text".into(), json!(pct_text(cpu)));
    obj.insert("mem_mb".into(), json!(mem_mb));
    obj.insert(
        "started_text".into(),
        json!(if started > 0 {
            date_text(started)
        } else {
            "-".to_string()
        }),
    );
    obj.insert("state_text".into(), json!(state_zh(&state)));
}

// ─────────────────────────── 网络视图（只读 /proc/net） ───────────────────────────
