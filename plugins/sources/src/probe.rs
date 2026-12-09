use super::*;

pub(super) fn parse_mirrors_of(text: &str) -> Vec<String> {
    serde_json::from_str::<Value>(text)
        .ok()
        .and_then(|v| v.get("registry-mirrors").cloned())
        .and_then(|v| v.as_array().cloned())
        .map(|arr| {
            arr.iter()
                .filter_map(|x| x.as_str())
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default()
}

// ---------------------------------------------------------------- 测速入口

pub(super) fn probe(params: &Value) -> Value {
    let kind = common::param_str(params, "kind");
    let base = common::param_str(params, "base");
    if base.trim().is_empty() {
        return probe_error(&base, "缺少源地址");
    }
    let out = if kind == "registry" {
        probe_registry(&base)
    } else {
        probe_apk(&base)
    };
    remember(&out);
    out
}

/// 并行测所有候选：一个死源不该把整页拖满 8 秒。
pub(super) fn probe_all(params: &Value) -> Value {
    let kind = common::param_str(params, "kind");
    let mut bases: Vec<String> = params
        .get("bases")
        .and_then(Value::as_array)
        .map(|arr| {
            arr.iter()
                .filter_map(|x| x.as_str())
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default();
    if bases.is_empty() {
        bases = if kind == "registry" {
            registry_candidates()
                .iter()
                .map(|c| c.2.to_string())
                .collect()
        } else {
            apk_candidates().iter().map(|c| c.2.to_string()).collect()
        };
    }
    let registry = kind == "registry";
    // 同时只测 2 个：4 路并行时各源互相挤占带宽，慢源的 TLS 握手被 8 秒上限掐断
    // （ureq 把它报成 `tls connection init failed: Resource temporarily unavailable`），
    // 用户看到的就成了「源坏了」而不是「这台机器带宽不够分」。2 路在测试机上稳定，
    // 4 个候选最坏 2 轮 × 8 秒。
    const PARALLEL: usize = 2;
    let mut results: Vec<Value> = Vec::with_capacity(bases.len());
    for chunk in bases.chunks(PARALLEL) {
        let part: Vec<Value> = std::thread::scope(|scope| {
            let handles: Vec<_> = chunk
                .iter()
                .map(|base| {
                    scope.spawn(move || {
                        if registry {
                            probe_registry(base)
                        } else {
                            probe_apk(base)
                        }
                    })
                })
                .collect();
            handles
                .into_iter()
                .map(|h| {
                    h.join()
                        .unwrap_or_else(|_| probe_error("", "探测线程异常退出"))
                })
                .collect()
        });
        results.extend(part);
    }
    for r in &results {
        remember(r);
    }
    json!(results)
}

/// 一次采样。`kind` 说明测的是哪个文件，UI 必须显示——3 MB 的 ISO 与 0.5 MB 的
/// 包索引不能直接比大小，用户得知道这个数字是怎么来的。
pub(super) struct Sample {
    pub(super) kind: &'static str,
    pub(super) bytes: u64,
    pub(super) elapsed: Duration,
    pub(super) via_token: bool,
}

pub(super) fn probe_error(base: &str, message: &str) -> Value {
    json!({
        "base": base,
        "ok": false,
        "sample": Value::Null,
        "bytes": 0,
        "elapsed_ms": 0,
        "bytes_per_sec": 0,
        "via_token": false,
        "error": message,
    })
}

pub(super) fn sample_done(base: &str, sample: &Sample) -> Value {
    let secs = sample.elapsed.as_secs_f64().max(0.001);
    json!({
        "base": base,
        "ok": true,
        "sample": sample.kind,
        "bytes": sample.bytes,
        "elapsed_ms": sample.elapsed.as_millis() as u64,
        "bytes_per_sec": (sample.bytes as f64 / secs) as u64,
        "via_token": sample.via_token,
        "error": Value::Null,
    })
}
