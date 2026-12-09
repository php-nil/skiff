use super::*;

/// 预设 → 前端 JSON。内核仍只存表达式，这些字段只用于表单回显。
pub(super) fn preset_to_json(preset: &skiff_cron::Preset) -> Value {
    use skiff_cron::Preset;
    match preset {
        Preset::Minutes { every } => json!({ "kind": "minutes", "every": every }),
        Preset::Hours { every } => json!({ "kind": "hours", "every": every }),
        Preset::Daily { hour, minute } => {
            json!({ "kind": "daily", "hour": hour, "minute": minute })
        }
        Preset::Weekly { days, hour, minute } => {
            json!({ "kind": "weekly", "days": days, "hour": hour, "minute": minute })
        }
        Preset::Monthly { day, hour, minute } => {
            json!({ "kind": "monthly", "day": day, "hour": hour, "minute": minute })
        }
        Preset::Weekdays { hour, minute } => {
            json!({ "kind": "weekdays", "hour": hour, "minute": minute })
        }
    }
}

pub(super) fn preset_from_json(value: &Value) -> Result<skiff_cron::Preset, String> {
    use skiff_cron::Preset;
    let kind = value
        .get("kind")
        .and_then(Value::as_str)
        .ok_or_else(|| "preset 缺少 kind".to_string())?;
    let num = |name: &str| -> Result<u32, String> {
        value
            .get(name)
            .and_then(Value::as_u64)
            .and_then(|n| u32::try_from(n).ok())
            .ok_or_else(|| format!("preset.{name} 必须是非负整数"))
    };
    match kind {
        "minutes" => Ok(Preset::Minutes {
            every: num("every")?,
        }),
        "hours" => Ok(Preset::Hours {
            every: num("every")?,
        }),
        "daily" => Ok(Preset::Daily {
            hour: num("hour")?,
            minute: num("minute")?,
        }),
        "weekly" => {
            let days = value
                .get("days")
                .and_then(Value::as_array)
                .ok_or_else(|| "preset.days 必须是数组".to_string())?;
            let mut out = Vec::with_capacity(days.len());
            for day in days {
                let n = day
                    .as_u64()
                    .and_then(|n| u32::try_from(n).ok())
                    .ok_or_else(|| "preset.days 只能包含 0–6".to_string())?;
                out.push(n);
            }
            Ok(Preset::Weekly {
                days: out,
                hour: num("hour")?,
                minute: num("minute")?,
            })
        }
        "monthly" => Ok(Preset::Monthly {
            day: num("day")?,
            hour: num("hour")?,
            minute: num("minute")?,
        }),
        "weekdays" => Ok(Preset::Weekdays {
            hour: num("hour")?,
            minute: num("minute")?,
        }),
        other => Err(format!("未知的调度预设：{other}")),
    }
}

/// 表单来源二选一：给了 `preset` 就由本插件翻译成表达式；否则用 `expr`。
///
/// 两条路径都返回可直接落库的标准 5 段表达式；非法时返回人话错误，
/// 内核侧仍会再做一次校验（这里只是把错误提前到界面上）。
pub(super) fn expr_from_params(params: &Value, default: Option<&str>) -> Result<String, String> {
    if let Some(value) = params.get("preset").filter(|v| !v.is_null()) {
        return preset_from_json(value)?.to_expr();
    }
    let raw = common::param_str(params, "expr");
    let raw = raw.trim();
    let expr = if raw.is_empty() {
        match default {
            Some(value) => value.trim().to_string(),
            None => return Err("缺少 preset 或 expr".to_string()),
        }
    } else {
        raw.to_string()
    };
    if !skiff_cron::is_valid(&expr) {
        return Err(format!(
            "cron 表达式无法解析：{expr}（需要 5 段：分 时 日 月 周；不支持秒级与 @reboot）"
        ));
    }
    Ok(expr)
}

/// 反解：表达式 → 预设 + 人话预览。无法匹配预设时 `preset` 为 `null`，
/// `expr` 原样返回，供界面落到「自定义」而不是丢掉用户数据。
pub(super) fn schedule_describe(params: &Value) -> Result<Value, RpcError> {
    let expr = common::param_str(params, "expr");
    let expr = expr.trim();
    if !skiff_cron::is_valid(expr) {
        return Ok(json!({
            "ok": true,
            "valid": false,
            "expr": expr,
            "preset": Value::Null,
            "human": "",
            "error": format!(
                "cron 表达式无法解析：{expr}（需要 5 段：分 时 日 月 周；不支持秒级与 @reboot）"
            ),
        }));
    }
    let preset = skiff_cron::detect_preset(expr);
    let human = preset.as_ref().map(|p| p.describe()).unwrap_or_default();
    Ok(json!({
        "ok": true,
        "valid": true,
        "expr": expr,
        "preset": preset.as_ref().map(preset_to_json).unwrap_or(Value::Null),
        "human": human,
    }))
}

/// 正向：预设 → 表达式 + 人话预览。范围错误以 `{ok:false,error}` 返回，界面就地提示。
pub(super) fn schedule_build(params: &Value) -> Result<Value, RpcError> {
    let value = params
        .get("preset")
        .ok_or_else(|| RpcError::invalid_params("缺少 preset".to_string()))?;
    match preset_from_json(value).and_then(|preset| preset.to_expr().map(|expr| (preset, expr))) {
        Ok((preset, expr)) => Ok(json!({
            "ok": true,
            "preset": preset_to_json(&preset),
            "expr": expr,
            "human": preset.describe(),
        })),
        Err(error) => Ok(json!({ "ok": false, "error": error })),
    }
}

// ---- 高级参数 ---------------------------------------------------------

/// 把 UI 的高级字段翻译成内核 `TaskPatch` 的子集。
///
/// 只有明确传了值才写补丁，避免「没改也覆盖」；范围与 `skiff-sched` 保持一致。
pub(super) fn advanced_patch(params: &Value) -> Result<serde_json::Map<String, Value>, RpcError> {
    let mut patch = serde_json::Map::new();
    if let Some(value) = params.get("timeout_secs").filter(|v| !v.is_null()) {
        let secs = value
            .as_u64()
            .ok_or_else(|| RpcError::invalid_params("timeout_secs 必须是整数".to_string()))?;
        if !(1..=MAX_TIMEOUT_SECS).contains(&secs) {
            return Err(RpcError::invalid_params(format!(
                "超时需在 1–{MAX_TIMEOUT_SECS} 秒之间"
            )));
        }
        patch.insert("timeout_secs".into(), json!(secs));
    }

    let retry_max = params.get("retry_max").filter(|v| !v.is_null());
    let backoff = params.get("backoff_secs").filter(|v| !v.is_null());
    if retry_max.is_some() || backoff.is_some() {
        let max = retry_max
            .map(|v| {
                v.as_u64()
                    .ok_or_else(|| RpcError::invalid_params("retry_max 必须是整数".to_string()))
            })
            .transpose()?
            .unwrap_or(0);
        if max > MAX_RETRIES {
            return Err(RpcError::invalid_params(format!(
                "重试次数不能超过 {MAX_RETRIES}"
            )));
        }
        let backoff_secs = backoff
            .map(|v| {
                v.as_u64()
                    .ok_or_else(|| RpcError::invalid_params("backoff_secs 必须是整数".to_string()))
            })
            .transpose()?
            .unwrap_or(DEFAULT_BACKOFF_SECS);
        if !(1..=MAX_BACKOFF_SECS).contains(&backoff_secs) {
            return Err(RpcError::invalid_params(format!(
                "退避时间需在 1–{MAX_BACKOFF_SECS} 秒之间"
            )));
        }
        // 0 次重试时不带退避数组，避免内核把「无重试」也当成配置了退避。
        let backoff_secs = if max == 0 {
            Vec::new()
        } else {
            vec![backoff_secs]
        };
        patch.insert(
            "retry".into(),
            json!({ "max": max, "backoff_secs": backoff_secs, "on": [] }),
        );
    }

    if let Some(value) = params.get("concurrency").filter(|v| !v.is_null()) {
        let mode = value
            .as_str()
            .ok_or_else(|| RpcError::invalid_params("concurrency 必须是字符串".to_string()))?;
        if !matches!(mode, "skip" | "queue_one") {
            return Err(RpcError::invalid_params(
                "concurrency 只能是 skip 或 queue_one".to_string(),
            ));
        }
        patch.insert("concurrency".into(), json!(mode));
    }
    Ok(patch)
}
