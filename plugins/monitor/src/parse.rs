use super::*;

/// `fs` 能力错误统一翻译；403 时给出授权排查提示。
pub(super) fn fs_err(e: impl std::fmt::Display, what: &str) -> RpcError {
    let msg = format!("{e}");
    if msg.contains("403") {
        RpcError::invalid_params(format!(
            "缺少 path:/proc 授权，无法{what}；安装插件时需勾选 path:/proc"
        ))
    } else {
        RpcError::internal(format!("{what}失败：{msg}"))
    }
}

pub(super) fn parse_stat(text: &str) -> Option<(u64, u64)> {
    let line = text.lines().find(|l| l.starts_with("cpu "))?;
    let nums: Vec<u64> = line
        .split_whitespace()
        .skip(1)
        .filter_map(|v| v.parse::<u64>().ok())
        .collect();
    if nums.len() < 4 {
        return None;
    }
    let total: u64 = nums.iter().sum();
    // idle + iowait 视为「没干活」的时间（与 uptime/htop 口径一致）
    let idle = nums[3] + nums.get(4).copied().unwrap_or(0);
    Some((total, idle))
}

pub(super) fn parse_meminfo(text: &str) -> (u64, u64) {
    let get = |key: &str| -> u64 {
        text.lines()
            .find(|l| l.starts_with(key))
            .and_then(|l| l.split_whitespace().nth(1))
            .and_then(|v| v.parse::<u64>().ok())
            .unwrap_or(0)
    };
    let total = get("MemTotal:");
    // 老内核没有 MemAvailable：退化为 Free+Buffers+Cached
    let mut avail = get("MemAvailable:");
    if avail == 0 {
        avail = get("MemFree:") + get("Buffers:") + get("Cached:");
    }
    (total, avail)
}

pub(super) fn parse_loadavg(text: &str) -> (f64, f64, f64) {
    let mut it = text.split_whitespace();
    let n = |v: Option<&str>| -> f64 { v.and_then(|s| s.parse::<f64>().ok()).unwrap_or(0.0) };
    (n(it.next()), n(it.next()), n(it.next()))
}

pub(super) fn parse_uptime(text: &str) -> u64 {
    text.split_whitespace()
        .next()
        .and_then(|v| v.parse::<f64>().ok())
        .map(|v| v as u64)
        .unwrap_or(0)
}

/// 计数器差值 / 采样间隔秒数；缺基线或间隔为 0 时不报速率（避免除零与伪 0）。
pub(super) fn counter_rate(cur: u64, prev: Option<u64>, elapsed_secs: u64) -> Option<f64> {
    if elapsed_secs == 0 {
        return None;
    }
    prev.map(|p| cur.saturating_sub(p) as f64 / elapsed_secs as f64)
}

/// 汇总 `/proc/net/dev` 的 rx/tx 字节数（跳过 `lo`：回环流量不代表真实网卡负载）。
pub(super) fn parse_net<'a>(lines: impl Iterator<Item = &'a str>) -> (u64, u64) {
    let mut rx = 0;
    let mut tx = 0;
    for line in lines {
        let Some((iface, rest)) = line.split_once(':') else {
            continue;
        };
        let iface = iface.trim();
        if iface.is_empty() || iface == "lo" {
            continue;
        }
        let nums: Vec<u64> = rest
            .split_whitespace()
            .filter_map(|v| v.parse::<u64>().ok())
            .collect();
        if nums.is_empty() {
            continue;
        }
        rx += nums[0];
        if nums.len() > 8 {
            tx += nums[8];
        }
    }
    (rx, tx)
}

pub(super) fn count_cpus(cpuinfo: &str) -> u64 {
    cpuinfo
        .lines()
        .filter(|l| l.trim_start().starts_with("processor"))
        .count() as u64
}
