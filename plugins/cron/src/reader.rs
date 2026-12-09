use super::*;

/// 任务名：去空白后不能为空，最长 `MAX_NAME` 字符。
pub(super) fn read_name(params: &Value, fallback: Option<String>) -> Result<String, RpcError> {
    let raw = common::param_str(params, "name");
    let raw = raw.trim();
    let name = if raw.is_empty() {
        match fallback {
            Some(default) => default,
            None => return Err(RpcError::invalid_params("任务名不能为空".to_string())),
        }
    } else {
        raw.to_string()
    };
    if name.chars().count() > MAX_NAME {
        return Err(RpcError::invalid_params(format!(
            "任务名过长（上限 {MAX_NAME} 字符）"
        )));
    }
    Ok(name)
}

/// 调用参数：必须是 JSON 对象，且不超过 `MAX_PARAMS_BYTES`。
pub(super) fn read_params_object(params: &Value) -> Result<Option<Value>, RpcError> {
    let Some(value) = params.get("params").filter(|v| !v.is_null()) else {
        // schema 的 textarea 只能给字符串：接受 `params_json` 并在这里解析成对象。
        let Some(text) = params
            .get("params_json")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
        else {
            return Ok(None);
        };
        let value: Value = serde_json::from_str(text)
            .map_err(|e| RpcError::invalid_params(format!("调用参数不是合法 JSON：{e}")))?;
        if !value.is_object() {
            return Err(RpcError::invalid_params(
                "params 必须是 JSON 对象".to_string(),
            ));
        }
        if serde_json::to_vec(&value)
            .map(|b| b.len())
            .unwrap_or(usize::MAX)
            > MAX_PARAMS_BYTES
        {
            return Err(RpcError::invalid_params(format!(
                "params 超过 {MAX_PARAMS_BYTES} 字节"
            )));
        }
        return Ok(Some(value));
    };
    if !value.is_object() {
        return Err(RpcError::invalid_params(
            "params 必须是 JSON 对象".to_string(),
        ));
    }
    if serde_json::to_vec(value)
        .map(|b| b.len())
        .unwrap_or(usize::MAX)
        > MAX_PARAMS_BYTES
    {
        return Err(RpcError::invalid_params(format!(
            "params 超过 {MAX_PARAMS_BYTES} 字节"
        )));
    }
    Ok(Some(value.clone()))
}

// ---- 视图映射 -----------------------------------------------------------
