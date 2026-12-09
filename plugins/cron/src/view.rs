use super::*;

/// 内核任务视图 → 插件 UI 沿用的 `job` 形状。
///
/// 纯函数，便于单测：不改写内核数据，只做字段搬运与展示值补全。
pub(super) fn task_to_job(task: &Value) -> Value {
    let id = task["id"].as_str().unwrap_or("");
    let source = task["source"].as_str().unwrap_or("").to_string();
    let expr = task["expr"].as_str().unwrap_or("");
    // 展示层翻译：能对应到预设就给人话，匹配不到就留空由界面显示「自定义」。
    let expr_human = skiff_cron::describe_expr(expr).unwrap_or_default();
    // 本插件创建的任务在面板语境下就是「本面板」。
    let source_label = if source == SELF_ID {
        "ui".to_string()
    } else if source.is_empty() {
        "system".to_string()
    } else {
        source
    };
    json!({
        "id": id,
        "name": task["name"].as_str().unwrap_or(id),
        "expr": expr,
        "expr_human": expr_human,
        "enabled": task["enabled"].as_bool().unwrap_or(false),
        "state": task["state"].as_str().unwrap_or("idle"),
        "lifecycle": task["lifecycle"].as_str().unwrap_or("enabled"),
        "blocked_reason": task["blocked_reason"].clone(),
        "target": task["target"].as_str().unwrap_or(""),
        "method": task["method"].as_str().unwrap_or(""),
        "key": task["key"].as_str().unwrap_or(""),
        "source": source_label,
        "payload": task["payload"].clone(),
        "timeout_secs": task["timeout_secs"].as_u64().unwrap_or(DEFAULT_TIMEOUT_SECS),
        "builtin": id.starts_with(BUILTIN_PREFIX),
        "last": task["last"].clone(),
        "next_run": task["next_run"].clone(),
    })
}

pub(super) fn jobs_of(body: &Value) -> Vec<Value> {
    body.get("tasks")
        .and_then(Value::as_array)
        .map(|a| a.iter().map(task_to_job).collect())
        .unwrap_or_default()
}

// ---- RPC -------------------------------------------------------------

/// 列表：`source` / `target` 可选过滤，返回带 `next_run` 的任务视图。
pub(super) fn list(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let source = common::param_str(params, "source");
    let target = common::param_str(params, "target");
    let body = plugin
        .scheduler_call("task.list", json!({}))
        .map_err(|e| RpcError::internal(call_err("调度器", &e.to_string())))?;
    let now = common::now_secs();
    let jobs: Vec<Value> = jobs_of(&body)
        .into_iter()
        .filter(|j| {
            let src = j["source"].as_str().unwrap_or("");
            // 面板 UI 的「本面板」对应内核里 cron 自己创建的任务，也接受内核的 ui 标记。
            source.is_empty()
                || src == source
                || (source == "ui" && (src == "ui" || src == "system"))
        })
        .filter(|j| target.is_empty() || j["target"].as_str() == Some(target.as_str()))
        .map(|j| decorate_job(j, now))
        .collect();
    Ok(json!({ "ok": true, "jobs": jobs, "now": now }))
}

/// 列表/编辑表单的展示字段与行内状态；原始字段保留给旧 UI。
pub(super) fn decorate_job(mut job: Value, now: u64) -> Value {
    let id = job
        .get("id")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let builtin = id.starts_with(BUILTIN_PREFIX);
    let own = !builtin && id.starts_with(SELF_TASK_PREFIX);
    let enabled = job.get("enabled").and_then(Value::as_bool).unwrap_or(false);
    let state = job.get("state").and_then(Value::as_str).unwrap_or("");
    let lifecycle = job.get("lifecycle").and_then(Value::as_str).unwrap_or("");
    let blocked = job
        .get("blocked_reason")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let source = job
        .get("source")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let expr_human = job
        .get("expr_human")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let target = job
        .get("target")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let method = job
        .get("method")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let last = job.get("last").cloned().unwrap_or(Value::Null);
    let last_at = last.get("at").and_then(Value::as_u64).unwrap_or(0);
    let last_ok = last.get("result").and_then(Value::as_str) == Some("ok");
    let last_text = if last_at == 0 {
        "从未执行".to_string()
    } else {
        format!(
            "{} · {}",
            relative_ago(now, last_at),
            if last_ok { "成功" } else { "失败" }
        )
    };
    let next_text = job
        .get("next_run")
        .and_then(|n| n.get("text"))
        .and_then(Value::as_str)
        .unwrap_or("（表达式无效）")
        .to_string();
    let state_text = if state == "blocked" || lifecycle == "blocked" {
        if blocked.is_empty() {
            "已阻塞".to_string()
        } else {
            format!("已阻塞：{blocked}")
        }
    } else if state == "running" {
        "执行中".to_string()
    } else {
        String::new()
    };
    let source_text = if source == "ui" {
        "本面板"
    } else {
        source.as_str()
    };
    let schedule_text = if expr_human.is_empty() {
        "自定义表达式".to_string()
    } else {
        expr_human
    };
    let Some(obj) = job.as_object_mut() else {
        return job;
    };
    obj.insert("builtin".into(), json!(builtin));
    obj.insert("own".into(), json!(own));
    obj.insert("editable".into(), json!(own));
    obj.insert("last_text".into(), json!(last_text));
    obj.insert("last_ok".into(), json!(last_ok));
    obj.insert("next_text".into(), json!(next_text));
    obj.insert("state_text".into(), json!(state_text));
    obj.insert("source_text".into(), json!(source_text));
    obj.insert("schedule_text".into(), json!(schedule_text));
    obj.insert(
        "target_method_text".into(),
        json!(format!("{target} / {method}")),
    );
    obj.insert(
        "toggle_text".into(),
        json!(if enabled { "停用" } else { "启用" }),
    );
    obj.insert("toggle_enabled".into(), json!(!enabled));
    job
}

pub(super) fn relative_ago(now: u64, ts: u64) -> String {
    if ts == 0 {
        return "-".into();
    }
    let d = now.saturating_sub(ts);
    if d < 60 {
        "刚刚".into()
    } else if d < 3600 {
        format!("{} 分钟前", d / 60)
    } else if d < 86400 {
        format!("{} 小时前", d / 3600)
    } else {
        format!("{} 天前", d / 86400)
    }
}
