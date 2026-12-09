pub(super) fn pct_text(v: Option<f64>) -> String {
    v.map(|n| format!("{n:.1}%"))
        .unwrap_or_else(|| "-".to_string())
}

/// 容量：≥1 GiB 用 GiB，否则 MiB；0 视为未知。
pub(super) fn kb_text(kb: u64) -> String {
    if kb == 0 {
        return "-".into();
    }
    if kb >= 1024 * 1024 {
        format!("{:.2} GiB", kb as f64 / 1048576.0)
    } else {
        format!("{:.0} MiB", kb as f64 / 1024.0)
    }
}

pub(super) fn mem_text(used_kb: u64, total_kb: u64) -> String {
    if total_kb == 0 {
        return "-".into();
    }
    let pct = used_kb as f64 / total_kb as f64 * 100.0;
    format!("{} / {} ({pct:.1}%)", kb_text(used_kb), kb_text(total_kb))
}

pub(super) fn rate_text(v: Option<f64>) -> String {
    let Some(n) = v else {
        return "-".into();
    };
    if n < 1024.0 {
        format!("{n:.0} B/s")
    } else if n < 1048576.0 {
        format!("{:.1} KiB/s", n / 1024.0)
    } else {
        format!("{:.2} MiB/s", n / 1048576.0)
    }
}

pub(super) fn dur_text(secs: u64) -> String {
    if secs == 0 {
        return "-".into();
    }
    let d = secs / 86400;
    let h = (secs % 86400) / 3600;
    let m = (secs % 3600) / 60;
    if d > 0 {
        format!("{d} 天 {h} 时 {m} 分")
    } else {
        format!("{h} 时 {m} 分")
    }
}

/// Unix 秒 → `YYYY-MM-DD HH:MM:SS`（UTC）。
///
/// 插件依赖里没有时间库，这里用 Howard Hinnant 的 civil-from-days 算法，
/// 避免为一行格式化引入新依赖；宿主页面会标注 UTC。
pub(super) fn date_text(secs: u64) -> String {
    let days = (secs / 86400) as i64;
    let rem = secs % 86400;
    let (y, m, d) = civil_from_days(days);
    format!(
        "{y:04}-{m:02}-{d:02} {:02}:{:02}:{:02}",
        rem / 3600,
        (rem % 3600) / 60,
        rem % 60
    )
}

pub(super) fn civil_from_days(z: i64) -> (i64, u64, u64) {
    // 以 0000-03-01 为纪元，400 年一个 era。
    let z = z + 719468;
    let era = if z >= 0 { z } else { z - 146096 } / 146097;
    let doe = (z - era * 146097) as u64;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe as i64 + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    (if m <= 2 { y + 1 } else { y }, m, d)
}
