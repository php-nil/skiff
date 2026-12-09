use super::*;

pub(super) fn effective_mirrors(plugin: &Plugin) -> Result<Vec<String>, String> {
    let out = plugin
        .host_exec_light(
            DOCKER,
            &["info", "--format", "{{json .RegistryConfig.Mirrors}}"],
            Some(15),
        )
        .map_err(|e| e.to_string())?;
    if out.get("success").and_then(Value::as_bool) != Some(true) {
        return Err(format!(
            "docker info 失败：{}",
            out.get("stderr").and_then(Value::as_str).unwrap_or("")
        ));
    }
    let text = out.get("stdout").and_then(Value::as_str).unwrap_or("");
    let v: Value = serde_json::from_str(text.trim()).map_err(|e| format!("解析失败：{e}"))?;
    Ok(v.as_array()
        .map(|arr| {
            arr.iter()
                .filter_map(|x| x.as_str())
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default())
}

pub(super) fn parse_mirrors(raw: &str) -> Result<Vec<String>, String> {
    let list: Vec<String> = raw
        .split(|c: char| c == ',' || c == '，' || c.is_whitespace())
        .map(str::trim)
        .filter(|v| !v.is_empty())
        .map(|v| v.trim_end_matches('/').to_string())
        .collect();
    for m in &list {
        if !(m.starts_with("http://") || m.starts_with("https://")) {
            return Err(format!("镜像源必须以 http:// 或 https:// 开头：{m}"));
        }
    }
    Ok(list)
}

/// 合并只替换 `registry-mirrors`，其它键原样保留。
pub(super) fn merge_daemon_json(existing: &str, mirrors: &[String]) -> Result<String, String> {
    let mut root: Value = if existing.trim().is_empty() {
        json!({})
    } else {
        serde_json::from_str(existing).map_err(|e| format!("daemon.json 不是合法 JSON：{e}"))?
    };
    let obj = root
        .as_object_mut()
        .ok_or_else(|| "daemon.json 顶层必须是对象".to_string())?;
    if mirrors.is_empty() {
        obj.remove("registry-mirrors");
    } else {
        obj.insert(
            "registry-mirrors".to_string(),
            Value::Array(mirrors.iter().map(|m| Value::String(m.clone())).collect()),
        );
    }
    serde_json::to_string_pretty(&root).map_err(|e| format!("序列化失败：{e}"))
}

pub(super) fn same_mirrors(actual: &[String], want: &[String]) -> bool {
    fn norm(s: &str) -> String {
        s.trim().trim_end_matches('/').to_ascii_lowercase()
    }
    actual.len() == want.len() && actual.iter().zip(want).all(|(a, b)| norm(a) == norm(b))
}
