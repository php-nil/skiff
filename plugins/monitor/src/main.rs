//! `com.skiff.monitor`：主机监控（只读 `/proc`，零内核改动）。
//!
//! 采样不执行任何外部命令，也不走 Docker；`fs` 能力读 `/proc/stat|meminfo|loadavg|
//! uptime|net/dev|cpuinfo`，需要安装时授权 `path:/proc`。
//!
//! **周期完全交给内核调度器**（manifest `[[task]]`）：内核按 `sample_interval` 调
//! `sample` 取点进缓冲，按 `*/5` 调 `execute` 把批次落盘。插件内没有任何定时器，
//! 也不再有旧 `tick` 入口。`snapshot` 供 UI 现取现算（不写历史缓冲）。
//! CPU 使用率是**两次采样差值**，进程刚拉起时第一次没有基线，返回 `null`。

use serde_json::{json, Value};
use skiff_plugin_common as common;
use skiff_sdk::{Plugin, RpcError};

mod format;
mod net;
mod parse;
mod proc;
mod processes;
mod sample;
mod store;

use format::*;
use net::*;
use parse::*;
use proc::*;
use processes::*;
use sample::*;
use store::*;

const RING_FILE: &str = "samples.jsonl";
const PREV_FILE: &str = "prev.json";
/// UI `snapshot` 的独立基线文件。
///
/// 内核 60s 采样与 UI 刷新共用一份基线时，后一次调用会把前一次的速率窗口截成
/// 任意长度（可能只有 1 秒），历史点与实时卡片的速率口径都会漂移。
const PREV_UI_FILE: &str = "prev_ui.json";
/// 环形缓冲保留点数：60s 采样 ≈ 4 小时（契约 §9 的 `sample_interval=60s`）。
const RING_MAX: usize = 240;
/// 行数超过该值才压缩：追加到 2 倍上限再一次性收敛，摊薄重写成本。
const RING_COMPACT_AT: usize = RING_MAX * 2;
const TASK_ID: &str = "plugin:com.skiff.monitor:sample";

fn main() {
    let plugin = match Plugin::from_env() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("启动失败: {e}");
            std::process::exit(1);
        }
    };
    let p = plugin.clone();
    eprintln!("[{TASK_ID}] 采样由内核调度器驱动，插件内无定时器");
    if let Err(e) = plugin.serve(move |method, params| match method {
        // 内核采样出票 → 只读点，不写历史。
        "sample" => read_point(&p, PREV_FILE),
        // 内核执行出票 → 批次落盘并回执。
        "execute" => execute(&p, &params),
        // UI 现取现算，不写历史缓冲；基线用独立文件，不打断内核 60s 采样窗口。
        // 展示用文案（百分比/容量/速率/时间）在插件内派生，schema 只做绑定。
        "snapshot" => {
            let mut sample = read_point(&p, PREV_UI_FILE)?;
            decorate_sample(&mut sample, &p);
            Ok(json!({
                "ok": true,
                "sample": sample,
                "ring_max": RING_MAX,
                "scheduler": { "driver": "kernel", "task_id": TASK_ID },
            }))
        }
        "history" => Ok(history(&p)),
        // 进程与网络：只读 `/proc`，与采样共用 path:/proc 授权；不结束进程、不改网络。
        "processes" => processes(&p, &params),
        "network" => network(&p, &params),
        "config" => Ok(config(&p)),
        other => Err(RpcError::method_not_found(other)),
    }) {
        eprintln!("服务异常退出: {e}");
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_cpu_stat_line() {
        let text = "cpu  100 20 30 400 50 0 0 0\ncpu0 1 2 3 4\n";
        let (total, idle) = parse_stat(text).unwrap();
        assert_eq!(total, 600);
        assert_eq!(idle, 450);
        assert!(parse_stat("cpu0 1 2 3 4\n").is_none());
        assert!(parse_stat("cpu 1 2 3\n").is_none());
    }

    #[test]
    fn meminfo_prefers_available() {
        let text = "MemTotal:       1000 kB\nMemFree: 100 kB\nMemAvailable: 400 kB\nBuffers: 10 kB\nCached: 20 kB\n";
        assert_eq!(parse_meminfo(text), (1000, 400));
        // 没有 MemAvailable 时退化
        let old = "MemTotal: 1000 kB\nMemFree: 100 kB\nBuffers: 10 kB\nCached: 20 kB\n";
        assert_eq!(parse_meminfo(old), (1000, 130));
    }

    #[test]
    fn loadavg_and_uptime() {
        assert_eq!(
            parse_loadavg("0.12 0.34 0.56 1/100 12345\n"),
            (0.12, 0.34, 0.56)
        );
        assert_eq!(parse_uptime("12345.67 999.0\n"), 12345);
    }

    #[test]
    fn net_rate_is_bytes_per_second() {
        // 2048 字节 / 2 秒 = 1024 B/s（不是 bit/s，也不是按 KB 计）。
        assert_eq!(counter_rate(2048, Some(1024), 2), Some(512.0));
        assert_eq!(counter_rate(2048, Some(0), 2), Some(1024.0));
        // 缺基线（首次采样/旧版 prev.json）与同秒采样都不报伪速率。
        assert_eq!(counter_rate(2048, None, 2), None);
        assert_eq!(counter_rate(2048, Some(1024), 0), None);
        // 计数器重置后不回绕成负数。
        assert_eq!(counter_rate(10, Some(100), 2), Some(0.0));
    }

    #[test]
    fn net_skips_loopback_and_sums_interfaces() {
        let text = "\
Inter-|   Receive                                                |  Transmit
 face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed
    lo: 5000 10 0 0 0 0 0 0 5000 10 0 0 0 0 0 0
  eth0: 100 2 0 0 0 0 0 0 300 3 0 0 0 0 0 0
  eth1: 200 4 0 0 0 0 0 0 400 5 0 0 0 0 0 0
";
        let (rx, tx) = parse_net(text.lines());
        assert_eq!(rx, 300);
        assert_eq!(tx, 700);
    }

    #[test]
    fn counts_processors() {
        let text = "processor : 0\nmodel name : x\nprocessor : 1\n";
        assert_eq!(count_cpus(text), 2);
    }

    #[test]
    fn batch_rows_keeps_order_and_rejects_short_points() {
        let points = vec![
            json!({ "seq": 7, "at": 1, "data": { "t": 1 } }),
            json!({ "seq": 9, "at": 2, "data": { "t": 2 } }),
        ];
        let rows = batch_rows(&points).unwrap();
        assert_eq!(rows.len(), 2);
        assert_eq!(rows.last().unwrap().0, 9);
        assert_eq!(rows[0].1["t"], json!(1));

        assert!(batch_rows(&[json!({ "data": { "t": 1 } })]).is_err());
        assert!(batch_rows(&[json!({ "seq": 1, "data": 3 })]).is_err());
    }

    fn test_plugin() -> Plugin {
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let dir =
            std::env::temp_dir().join(format!("skiff-monitor-test-{}-{stamp}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        Plugin {
            id: "com.skiff.monitor".into(),
            api: "1.2".into(),
            socket: dir.join("s.sock"),
            data_dir: dir.clone(),
            cache_dir: dir.join("cache"),
            run_dir: dir.join("run"),
            kernel_socket: dir.join("kernel.sock"),
            granted: vec![],
            token: String::new(),
        }
    }

    #[test]
    fn ring_appends_then_compacts() {
        let p = test_plugin();
        let rows: Vec<(u64, Value)> = (0..500u64).map(|i| (i, json!({ "t": i }))).collect();
        // 超过 2 倍上限才压缩，保留最近 RING_MAX 点。
        assert_eq!(append_rows(&p, &rows).unwrap(), RING_MAX);
        let lines = ring_lines(&p);
        assert_eq!(lines.len(), RING_MAX);
        assert_eq!(lines[0]["t"], json!(260));
        assert_eq!(lines[RING_MAX - 1]["t"], json!(499));

        // 未到压缩阈值时纯追加：行数增加且历史不重写。
        let more: Vec<(u64, Value)> = (500..505u64).map(|i| (i, json!({ "t": i }))).collect();
        assert_eq!(append_rows(&p, &more).unwrap(), RING_MAX + 5);

        // 崩溃留下的半行：解析失败只跳过该行，不影响其它历史。
        let path = p.data_dir.join(RING_FILE);
        let mut text = std::fs::read_to_string(&path).unwrap();
        text.push_str("{\"t\": truncated\n");
        std::fs::write(&path, text).unwrap();
        assert_eq!(ring_lines(&p).len(), RING_MAX + 5);
        let _ = std::fs::remove_dir_all(&p.data_dir);
    }

    // ── 进程视图 ──

    #[test]
    fn proc_stat_splits_on_last_paren() {
        // comm 可含空格与括号；字段必须从最后一个 `)` 之后按列号取。
        let line =
            "1234 (my app (x)) S 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23";
        let st = parse_proc_stat(line).unwrap();
        assert_eq!(st.pid, 1234);
        assert_eq!(st.name, "my app (x)");
        assert_eq!(st.state, 'S');
        // 本行 state 之后的值依次为 1..23，故 rest[i] == i（i >= 1）。
        assert_eq!(st.utime, 11); // 第 14 列 = rest[11]
        assert_eq!(st.stime, 12); // 第 15 列 = rest[12]
        assert_eq!(st.starttime, 19); // 第 22 列 = rest[19]
        assert_eq!(st.rss_pages, 21); // 第 24 列 = rest[21]
        assert!(parse_proc_stat("not a stat line").is_none());
    }

    #[test]
    fn proc_status_reads_uid_and_rss() {
        let text = "Name:\tpure-ftpd\nUid:\t1000\t1000\t1000\t1000\nVmRSS:\t   4096 kB\n";
        assert_eq!(parse_proc_status(text), (1000, 4096));
        assert_eq!(parse_proc_status("Name:\tx\n"), (0, 0));
    }

    // ── 网络视图 ──

    #[test]
    fn hex_addr_decodes_little_endian() {
        assert_eq!(hex_v4("0100007F").as_deref(), Some("127.0.0.1"));
        assert_eq!(hex_v4("00000000").as_deref(), Some("0.0.0.0"));
        assert!(hex_v4("0100").is_none());
        assert_eq!(
            hex_v6("00000000000000000000000001000000").as_deref(),
            Some("0:0:0:0:0:0:0:1")
        );
    }

    #[test]
    fn net_connections_parse_tcp_table() {
        let text = "\
  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode
   0: 0100007F:0035 00000000:0000 0A 00000000:00000000 00:00000000 00000000     0        0 12345
   1: 0100007F:1F90 0100007F:D431 01 00000000:00000000 00:00000000 00000000  1000        0 23456
";
        let rows = parse_net_connections(text, "tcp", false);
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[0]["local"], json!("127.0.0.1:53"));
        assert_eq!(rows[0]["state"], json!("LISTEN"));
        assert_eq!(rows[0]["listening"], json!(true));
        assert_eq!(rows[0]["uid"], json!(0));
        // 非监听连接排不上 listening，状态按 TCP 状态码表翻译。
        assert_eq!(rows[1]["local"], json!("127.0.0.1:8080"));
        assert_eq!(rows[1]["remote"], json!("127.0.0.1:54321"));
        assert_eq!(rows[1]["state"], json!("ESTABLISHED"));
        assert_eq!(rows[1]["listening"], json!(false));
        assert_eq!(rows[1]["uid"], json!(1000));
    }

    #[test]
    fn tcp_state_codes_match_proc_net() {
        assert_eq!(tcp_state("0A"), "LISTEN");
        assert_eq!(tcp_state("01"), "ESTABLISHED");
        assert_eq!(tcp_state("FF"), "UNKNOWN");
    }

    // ── 原生 schema 的展示字段 ──

    #[test]
    fn date_text_is_utc() {
        assert_eq!(date_text(0), "1970-01-01 00:00:00");
        assert_eq!(date_text(1_700_000_000), "2023-11-14 22:13:20");
        // 闰日：2024-02-29 00:00:00 UTC
        assert_eq!(date_text(1_709_164_800), "2024-02-29 00:00:00");
    }

    #[test]
    fn rate_and_duration_texts() {
        assert_eq!(rate_text(Some(512.0)), "512 B/s");
        assert_eq!(rate_text(Some(2048.0)), "2.0 KiB/s");
        assert_eq!(rate_text(Some(3.0 * 1048576.0)), "3.00 MiB/s");
        assert_eq!(rate_text(None), "-");
        assert_eq!(dur_text(0), "-");
        assert_eq!(dur_text(90061), "1 天 1 时 1 分");
    }

    #[test]
    fn memory_texts() {
        assert_eq!(mem_text(0, 0), "-");
        // 512 MiB / 1 GiB
        assert_eq!(mem_text(524_288, 1_048_576), "512 MiB / 1.00 GiB (50.0%)");
        assert_eq!(pct_text(None), "-");
        assert_eq!(pct_text(Some(12.34)), "12.3%");
    }

    #[test]
    fn process_rows_get_display_fields() {
        let mut row = json!({
            "pid": 1,
            "user": "root",
            "state": "sleeping",
            "cpu": null,
            "mem_kb": 2048,
            "started": 1_700_000_000u64,
        });
        decorate_process_row(&mut row);
        assert_eq!(row["cpu_text"], json!("-"));
        assert_eq!(row["mem_mb"], json!(2.0));
        assert_eq!(row["started_text"], json!("2023-11-14 22:13:20"));
        assert_eq!(row["state_text"], json!("休眠"));
        // 原始字段不丢，旧 UI 仍可直接使用。
        assert_eq!(row["mem_kb"], json!(2048));
    }

    #[test]
    fn net_rows_get_protocol_and_key() {
        let mut row = json!({
            "protocol": "tcp", "v6": true,
            "local": "0.0.0.0:80", "remote": "0.0.0.0:0", "inode": 7,
        });
        decorate_net_row(&mut row);
        assert_eq!(row["protocol_text"], json!("TCP6"));
        assert_eq!(row["key"], json!("TCP6:0.0.0.0:80>0.0.0.0:0:7"));
    }
}
