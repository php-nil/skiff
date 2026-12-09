use super::*;

pub(super) fn config(plugin: &Plugin) -> Value {
    Value::Object(
        common::load_config(plugin)
            .into_iter()
            .map(|(k, v)| (k, Value::from(v)))
            .collect(),
    )
}

pub(super) fn history(plugin: &Plugin) -> Value {
    let samples = ring_lines(plugin);
    // 新壳表格按「最新在前、最多 30 条」展示；旧 `samples` 原样保留。
    let rows: Vec<Value> = samples.iter().rev().take(30).map(history_row).collect();
    let rows_empty = rows.is_empty();
    json!({
        "samples": samples,
        "rows": rows,
        "rows_empty": rows_empty,
    })
}

/// 历史表格行：保留原始数值，另给展示文案，避免 schema 里做格式化。
pub(super) fn history_row(sample: &Value) -> Value {
    let mem_pct = mem_percent(sample);
    let num = |key: &str| sample.get(key).and_then(Value::as_f64);
    json!({
        "t": sample.get("t").cloned().unwrap_or(json!(0)),
        "t_text": sample
            .get("t")
            .and_then(Value::as_u64)
            .map(date_text)
            .unwrap_or_else(|| "-".to_string()),
        "cpu_text": pct_text(num("cpu")),
        "mem_pct_text": pct_text(mem_pct),
        "load1_text": num("load1").map(|v| format!("{v:.2}")).unwrap_or_else(|| "-".to_string()),
        "net_rx_text": rate_text(num("net_rx_rate")),
        "net_tx_text": rate_text(num("net_tx_rate")),
    })
}

/// 采样点的内存占用率（百分比，未做 SQL/显示格式化）。
pub(super) fn mem_percent(sample: &Value) -> Option<f64> {
    let total = sample.get("mem_total_kb").and_then(Value::as_u64)?;
    if total == 0 {
        return None;
    }
    let used = sample.get("mem_used_kb").and_then(Value::as_u64)?;
    Some(used as f64 / total as f64 * 100.0)
}

/// 给 `snapshot` 的采样点补展示字段；内核采样（`sample`）不走这里，
/// 否则派生文案会被写进历史。
pub(super) fn decorate_sample(sample: &mut Value, plugin: &Plugin) {
    let cfg = common::load_config(plugin);
    let cpu_warn = common::cfg_u64(&cfg, "alert_cpu", 90) as f64;
    let mem_warn = common::cfg_u64(&cfg, "alert_mem", 90) as f64;
    let cpu = sample.get("cpu").and_then(Value::as_f64);
    let mem_pct = mem_percent(sample);
    let total_kb = sample
        .get("mem_total_kb")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let used_kb = sample
        .get("mem_used_kb")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let load = |key: &str| {
        sample
            .get(key)
            .and_then(Value::as_f64)
            .map(|v| format!("{v:.2}"))
            .unwrap_or_else(|| "-".to_string())
    };
    let load_text = format!("{} / {} / {}", load("load1"), load("load5"), load("load15"));
    let rx_text = rate_text(sample.get("net_rx_rate").and_then(Value::as_f64));
    let tx_text = rate_text(sample.get("net_tx_rate").and_then(Value::as_f64));
    let uptime_text = sample
        .get("uptime")
        .and_then(Value::as_u64)
        .map(dur_text)
        .unwrap_or_else(|| "-".to_string());
    let t_text = sample
        .get("t")
        .and_then(Value::as_u64)
        .map(date_text)
        .unwrap_or_else(|| "-".to_string());
    let Some(obj) = sample.as_object_mut() else {
        return;
    };
    obj.insert("cpu_text".into(), json!(pct_text(cpu)));
    obj.insert(
        "cpu_high".into(),
        json!(cpu.map(|v| v >= cpu_warn).unwrap_or(false)),
    );
    obj.insert("mem_text".into(), json!(mem_text(used_kb, total_kb)));
    obj.insert(
        "mem_high".into(),
        json!(mem_pct.map(|v| v >= mem_warn).unwrap_or(false)),
    );
    obj.insert("load_text".into(), json!(load_text));
    obj.insert("net_rx_text".into(), json!(rx_text));
    obj.insert("net_tx_text".into(), json!(tx_text));
    obj.insert("uptime_text".into(), json!(uptime_text));
    obj.insert("t_text".into(), json!(t_text));
}
