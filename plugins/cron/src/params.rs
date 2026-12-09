use super::*;

pub(super) fn config(plugin: &Plugin) -> Value {
    let map = common::load_config(plugin)
        .into_iter()
        .map(|(k, v)| (k, Value::from(v)))
        .collect::<serde_json::Map<String, Value>>();
    let mut out = Value::Object(map);
    out["jobs"] = json!(count_tasks(plugin).unwrap_or(0));
    out["now"] = json!(common::now_secs());
    out
}

/// schema 表单值都是字符串：写入口按需归一化类型，未提供的字段保持缺省。
pub(super) fn normalize_params(params: &Value) -> Value {
    let Some(mut obj) = params.as_object().cloned() else {
        return params.clone();
    };
    for key in ["timeout_secs", "retry_max", "backoff_secs"] {
        if let Some(Value::String(text)) = obj.get(key) {
            if let Ok(n) = text.trim().parse::<u64>() {
                obj.insert(key.to_string(), json!(n));
            }
        }
    }
    if let Some(Value::String(text)) = obj.get("enabled") {
        obj.insert(
            "enabled".to_string(),
            json!(matches!(text.trim(), "true" | "1" | "on")),
        );
    }
    for key in ["name", "key", "target", "method", "expr", "id", "source"] {
        if let Some(Value::String(text)) = obj.get(key) {
            obj.insert(key.to_string(), json!(text.trim()));
        }
    }
    // schema 校验禁止 `target` 作为字段名（防链接注入），表单用 `target_plugin`。
    if let Some(value) = obj.remove("target_plugin") {
        obj.insert("target".to_string(), value);
    }
    // 空字符串等价于未填写；但 `params_json` 的空串也直接丢弃。
    obj.retain(|_, v| !v.as_str().is_some_and(|s| s.trim().is_empty()));
    Value::Object(obj)
}

pub(super) fn count_tasks(plugin: &Plugin) -> Result<usize, String> {
    let body = plugin
        .scheduler_call("task.list", json!({}))
        .map_err(|e| e.to_string())?;
    Ok(body
        .get("tasks")
        .and_then(Value::as_array)
        .map(Vec::len)
        .unwrap_or(0))
}

// ---- 校验 ---------------------------------------------------------------

/// 插件 id / 任务 key：只允许 `[A-Za-z0-9._-]`，禁止空串与超长。
pub(super) fn valid_token(s: &str, max: usize) -> bool {
    let n = s.trim();
    !n.is_empty()
        && n.len() <= max
        && n.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

pub(super) fn valid_method(s: &str) -> bool {
    valid_token(s, MAX_METHOD)
}

pub(super) fn truncate(s: &str) -> String {
    s.chars().take(200).collect()
}

/// 只有「缺少授权」这类权限不足才补「该去勾哪个授权」；其余 403（内置任务保护、
/// 执行中互斥等）保留内核原文，避免把非权限问题误报成授权缺失。
pub(super) fn call_err(target: &str, e: &str) -> String {
    if e.contains("缺少") {
        format!("{e}（请确认计划任务持有 scheduler 权限，且安装时勾选了 plugin:{target}）")
    } else if e.contains("404") || e.contains("不存在") {
        format!("{e}（目标插件 {target} 可能未安装或未启用）")
    } else {
        truncate(e)
    }
}

// ---- 调度预设 ---------------------------------------------------------
