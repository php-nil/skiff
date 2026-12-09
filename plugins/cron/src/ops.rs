use super::*;

/// 编辑表单预填：空 id 表示新建；否则读 `task.get` 并给出可编辑判定。
pub(super) fn detail(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let cfg = common::load_config(plugin);
    let default_expr = common::cfg_str(&cfg, "default_expr", "0 3 * * *");
    let id = common::param_str(params, "id");
    let id = id.trim();
    if id.is_empty() {
        return Ok(json!({
            "is_new": true,
            "editable": false,
            "builtin": false,
            "readonly": false,
            "readonly_text": "",
            "title": "新建任务",
            "job": Value::Null,
            "name_default": "",
            "target_default": "",
            "method_default": "",
            "key_default": "",
            "expr_default": default_expr,
            "params_json": "",
            "enabled_default": true,
            "timeout_default": DEFAULT_TIMEOUT_SECS,
            "retry_default": 0,
            "backoff_default": DEFAULT_BACKOFF_SECS,
        }));
    }
    let body = plugin
        .scheduler_call("task.get", json!({ "id": id }))
        .map_err(|e| RpcError::internal(call_err(id, &e.to_string())))?;
    let task = body.get("task").cloned().unwrap_or(Value::Null);
    if task.is_null() {
        return Ok(json!({
            "is_new": true,
            "editable": false,
            "builtin": false,
            "readonly": false,
            "readonly_text": "",
            "title": "任务不存在，按新建处理",
            "job": Value::Null,
            "name_default": "",
            "target_default": "",
            "method_default": "",
            "key_default": "",
            "expr_default": default_expr,
            "params_json": "",
            "enabled_default": true,
            "timeout_default": DEFAULT_TIMEOUT_SECS,
            "retry_default": 0,
            "backoff_default": DEFAULT_BACKOFF_SECS,
            "missing": true,
        }));
    }
    let builtin = id.starts_with(BUILTIN_PREFIX);
    let editable = !builtin && id.starts_with(SELF_TASK_PREFIX);
    let job = decorate_job(task_to_job(&task), common::now_secs());
    let name = job.get("name").and_then(Value::as_str).unwrap_or("");
    let params_json = task
        .get("payload")
        .and_then(|p| p.get("params"))
        .map(|v| serde_json::to_string_pretty(v).unwrap_or_default())
        .unwrap_or_default();
    let readonly = !editable;
    let readonly_text = if !readonly {
        ""
    } else if builtin {
        "内置任务只读：可执行或启停，不能编辑/删除。"
    } else {
        "该任务不属于本面板创建，仅可执行或启停；编辑请到它的来源界面。"
    };
    let title = if editable {
        format!("编辑任务：{name}")
    } else {
        format!("任务详情（只读）：{name}")
    };
    Ok(json!({
        "is_new": false,
        "editable": editable,
        "builtin": builtin,
        "readonly": readonly,
        "readonly_text": readonly_text,
        "title": title,
        "job": job,
        "name_default": name,
        "target_default": job.get("target").and_then(Value::as_str).unwrap_or(""),
        "method_default": job.get("method").and_then(Value::as_str).unwrap_or(""),
        "key_default": job.get("key").and_then(Value::as_str).unwrap_or(""),
        "expr_default": job.get("expr").and_then(Value::as_str).unwrap_or(default_expr.as_str()),
        "params_json": params_json,
        "enabled_default": job.get("enabled").and_then(Value::as_bool).unwrap_or(true),
        "timeout_default": job.get("timeout_secs").and_then(Value::as_u64).unwrap_or(DEFAULT_TIMEOUT_SECS),
        "retry_default": 0,
        "backoff_default": DEFAULT_BACKOFF_SECS,
    }))
}

pub(super) fn create(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let key_in = common::param_str(params, "key");
    if !key_in.is_empty() && !valid_token(&key_in, MAX_KEY) {
        return Err(RpcError::invalid_params(format!(
            "key 非法: {key_in:?}（只允许字母/数字/`.`/`-`/`_`，最长 {MAX_KEY}）"
        )));
    }
    // 没填 key 时按秒生成：面板「新建任务」是显式动作，不需要幂等。
    let key = if key_in.is_empty() {
        format!("job{}", common::now_secs())
    } else {
        key_in
    };

    let target = common::param_str(params, "target").trim().to_string();
    let method = common::param_str(params, "method").trim().to_string();
    if !valid_token(&target, 128) {
        return Err(RpcError::invalid_params(format!(
            "target 插件 id 非法: {target:?}"
        )));
    }
    if target == SELF_ID {
        return Err(RpcError::invalid_params(
            "计划任务不能调度自己（会把调度器拖进递归）".to_string(),
        ));
    }
    if !valid_method(&method) {
        return Err(RpcError::invalid_params(format!(
            "method 非法: {method:?}（只允许字母/数字/`.`/`_`/`-`，最长 {MAX_METHOD}）"
        )));
    }

    let cfg = common::load_config(plugin);
    let default_expr = common::cfg_str(&cfg, "default_expr", "0 3 * * *");
    let expr =
        expr_from_params(params, Some(default_expr.as_str())).map_err(RpcError::invalid_params)?;

    let name = read_name(params, Some(format!("{target} {method}")))?;
    let inner = read_params_object(params)?.unwrap_or_else(|| json!({}));

    let enabled = params
        .get("enabled")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    let total = count_tasks(plugin).unwrap_or(0);
    if total >= MAX_JOBS && common::param_str(params, "id").is_empty() {
        return Err(RpcError::internal(format!(
            "任务数已达上限 {MAX_JOBS}，请先删除不用的任务"
        )));
    }

    let payload = json!({ "name": name, "params": inner });
    let advanced = advanced_patch(params)?;
    let mut register = json!({
        "local_key": key,
        "target": target,
        "method": method,
        "expr": expr,
        "payload": payload,
        "enabled": enabled,
    });
    if let Some(timeout) = advanced.get("timeout_secs") {
        register["timeout_secs"] = timeout.clone();
    }
    let body = plugin
        .scheduler_call("task.register", register)
        .map_err(|e| RpcError::internal(call_err(&target, &e.to_string())))?;
    // `task.register` 只覆盖调度/负载/启用/超时；重试与并发需再补一次 `task.update`。
    let mut extra = advanced.clone();
    extra.remove("timeout_secs");
    if !extra.is_empty() {
        if let Some(id) = body["id"].as_str() {
            plugin
                .scheduler_call("task.update", json!({ "id": id, "patch": extra }))
                .map_err(|e| RpcError::internal(call_err(id, &e.to_string())))?;
        }
    }
    let created = body["created"].as_bool().unwrap_or(false);
    let job = body.get("task").map(task_to_job).unwrap_or(Value::Null);
    Ok(json!({
        "ok": true,
        "created": created,
        "id": body["id"].clone(),
        "next_run": job["next_run"].clone(),
        "job": job,
    }))
}

/// 编辑已有任务：只改名称/参数/调度/高级项，不改变任务身份（id、kind、source）。
pub(super) fn update_job(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let id = require_id(params)?;
    if id.starts_with(BUILTIN_PREFIX) {
        return Err(RpcError::invalid_params(
            "内置任务只允许启停，不能编辑".to_string(),
        ));
    }
    if !id.starts_with(SELF_TASK_PREFIX) {
        return Err(RpcError::invalid_params(
            "只能编辑本面板创建的任务".to_string(),
        ));
    }

    let current = plugin
        .scheduler_call("task.get", json!({ "id": id }))
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    let task = current.get("task").cloned().unwrap_or(Value::Null);
    if task.is_null() {
        return Err(RpcError::invalid_params("任务不存在".to_string()));
    }

    let fallback_name = task["payload"]["name"]
        .as_str()
        .or_else(|| task["name"].as_str())
        .unwrap_or("")
        .to_string();
    let name = read_name(params, Some(fallback_name))?;
    let mut payload = task["payload"].as_object().cloned().unwrap_or_default();
    payload.insert("name".into(), json!(name));
    if let Some(inner) = read_params_object(params)? {
        payload.insert("params".into(), inner);
    }
    // 幂等 key 由内核生成，编辑时必须原样带回，否则任务会被当成无 key 的新任务。
    let key = task["key"].as_str().unwrap_or("");
    if key.is_empty() {
        payload.remove("key");
    } else {
        payload.insert("key".into(), json!(key));
    }

    let cfg = common::load_config(plugin);
    let default_expr = common::cfg_str(&cfg, "default_expr", "0 3 * * *");
    let fallback_expr = task["expr"].as_str().unwrap_or(default_expr.as_str());
    let expr = expr_from_params(params, Some(fallback_expr)).map_err(RpcError::invalid_params)?;

    let mut patch = advanced_patch(params)?;
    patch.insert("payload".into(), Value::Object(payload));
    patch.insert("schedule".into(), json!({ "type": "cron", "expr": expr }));
    if let Some(enabled) = params.get("enabled").and_then(Value::as_bool) {
        patch.insert("enabled".into(), json!(enabled));
    }

    let body = plugin
        .scheduler_call("task.update", json!({ "id": id, "patch": patch }))
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    let job = body.get("task").map(task_to_job).unwrap_or(Value::Null);
    Ok(json!({ "ok": true, "id": id, "job": job }))
}

/// 定位任务并返回内核任务 id（面板 UI 只按 id 操作，不做来源推断）。
pub(super) fn require_id(params: &Value) -> Result<String, RpcError> {
    let id = common::param_str(params, "id");
    let id = id.trim();
    if id.is_empty() {
        Err(RpcError::invalid_params("需要 id 定位任务".to_string()))
    } else {
        Ok(id.to_string())
    }
}

pub(super) fn toggle(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let id = require_id(params)?;
    let enabled = params
        .get("enabled")
        .and_then(Value::as_bool)
        .ok_or_else(|| RpcError::invalid_params("需要 enabled（true/false）".to_string()))?;
    let body = plugin
        .scheduler_call(
            "task.update",
            json!({ "id": id, "patch": { "enabled": enabled } }),
        )
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    Ok(json!({ "ok": true, "id": id, "enabled": enabled, "task": body.get("task").cloned() }))
}

pub(super) fn remove(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let id = require_id(params)?;
    // 内置任务在插件 RPC 层也硬拦截：不能只靠 UI 隐藏按钮（重启后内核会重建）。
    if id.starts_with(BUILTIN_PREFIX) {
        return Err(RpcError::invalid_params(
            "内置任务不可删除（只能停用）".to_string(),
        ));
    }
    plugin
        .scheduler_call("task.delete", json!({ "id": id }))
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    Ok(json!({ "ok": true, "id": id, "removed": true }))
}

/// 只改调度（表达式），不动任务身份 / 目标 / 参数。
///
/// 内核存的标准表达式是唯一事实：这里把预设翻译好后走 `task.update`，
/// 与新建共用同一套 `expr_from_params`，不产生第二份调度语义。
pub(super) fn reschedule(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let id = require_id(params)?;
    let expr = expr_from_params(params, None).map_err(RpcError::invalid_params)?;
    let body = plugin
        .scheduler_call(
            "task.update",
            json!({
                "id": id,
                "patch": { "schedule": { "type": "cron", "expr": expr } },
            }),
        )
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    Ok(json!({
        "ok": true,
        "id": id,
        "expr": expr,
        "task": body.get("task").cloned().unwrap_or(Value::Null),
    }))
}

pub(super) fn run_now(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let id = require_id(params)?;
    let body = plugin
        .scheduler_call("task.run", json!({ "id": id }))
        .map_err(|e| RpcError::internal(call_err(&id, &e.to_string())))?;
    let run = body.get("run").cloned().unwrap_or(Value::Null);
    let result = run["result"].as_str().unwrap_or("");
    if result != "ok" {
        return Err(RpcError::internal(format!(
            "执行失败：{}",
            run["error_detail"].as_str().unwrap_or(result)
        )));
    }
    Ok(json!({ "ok": true, "id": id, "run": run }))
}

/// 可调度目标：直接读内核的 interop 目录，保证 UI 里选得到的都真调得通。
pub(super) fn targets(plugin: &Plugin) -> Result<Value, RpcError> {
    let body = plugin
        .interop_catalog()
        .map_err(|e| RpcError::internal(call_err("目标插件", &e.to_string())))?;
    let interfaces = body.get("interfaces").cloned().unwrap_or(json!([]));
    // 新壳只做「目标插件 + 方法名」，不做联动下拉；目标清单来自内核目录。
    let target_options: Vec<Value> = interfaces
        .as_array()
        .map(|a| {
            a.iter()
                .filter_map(|i| i.get("id").and_then(Value::as_str))
                .map(|id| json!({ "title": id, "value": id }))
                .collect()
        })
        .unwrap_or_default();
    Ok(json!({
        "ok": true,
        "interfaces": interfaces,
        "target_options": target_options,
    }))
}
