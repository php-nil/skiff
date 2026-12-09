use super::*;

/// Linux 用户态 jiffies 频率；`/proc/[pid]/stat` 的 utime/stime/starttime 都是这个单位。
/// 极少数架构不是 100，这里按容器/主流 x86、arm64 的默认值处理，并在文档标注口径。
pub(super) const USER_HZ: u64 = 100;
/// 单次进程列表最多扫描的 PID 数，避免极端主机把一次刷新拖成几千次 UDS 读取。
pub(super) const PROC_SCAN_MAX: usize = 512;
/// 进程 CPU% 基线文件（与采样基线分开，避免互相打断窗口）。
pub(super) const PREV_PROC_FILE: &str = "prev_proc.json";

#[derive(Debug, Clone)]
pub(super) struct ProcStat {
    pub(super) pid: u32,
    pub(super) name: String,
    pub(super) state: char,
    pub(super) utime: u64,
    pub(super) stime: u64,
    pub(super) starttime: u64,
    pub(super) rss_pages: u64,
}

/// 解析 `/proc/[pid]/stat`：第二列 comm 可能含空格与括号，必须从最后一个 `)` 之后切。
pub(super) fn parse_proc_stat(text: &str) -> Option<ProcStat> {
    let pid = text.split_whitespace().next()?.parse::<u32>().ok()?;
    let open = text.find('(')?;
    let close = text.rfind(')')?;
    if close <= open {
        return None;
    }
    let name = text[open + 1..close].to_string();
    let rest: Vec<&str> = text[close + 1..].split_whitespace().collect();
    // rest[0] 是第 3 列 state；utime/stime 是第 14/15 列；starttime 第 22 列；rss 第 24 列。
    let state = rest.first()?.chars().next().unwrap_or('?');
    let num = |idx: usize| -> u64 { rest.get(idx).and_then(|v| v.parse().ok()).unwrap_or(0) };
    Some(ProcStat {
        pid,
        name,
        state,
        utime: num(11),
        stime: num(12),
        starttime: num(19),
        rss_pages: num(21),
    })
}

/// 从 `/proc/[pid]/status` 取 Uid 与 VmRSS（kB）。
pub(super) fn parse_proc_status(text: &str) -> (u32, u64) {
    let mut uid = 0u32;
    let mut rss_kb = 0u64;
    for line in text.lines() {
        if let Some(rest) = line.strip_prefix("Uid:") {
            uid = rest
                .split_whitespace()
                .next()
                .and_then(|v| v.parse().ok())
                .unwrap_or(0);
        } else if let Some(rest) = line.strip_prefix("VmRSS:") {
            rss_kb = rest
                .split_whitespace()
                .next()
                .and_then(|v| v.parse().ok())
                .unwrap_or(0);
        }
    }
    (uid, rss_kb)
}

/// `/etc/passwd` → uid 到用户名的映射；读不到（未授权）就退化为数字 uid。
pub(super) fn load_passwd(plugin: &Plugin) -> std::collections::HashMap<u32, String> {
    let mut map = std::collections::HashMap::new();
    if let Ok(text) = plugin.fs_host_read_text("/etc/passwd") {
        for line in text.lines() {
            let parts: Vec<&str> = line.split(':').collect();
            if parts.len() >= 3 {
                if let Ok(uid) = parts[2].parse::<u32>() {
                    map.entry(uid).or_insert_with(|| parts[0].to_string());
                }
            }
        }
    }
    map
}
