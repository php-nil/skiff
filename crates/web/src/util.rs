use std::collections::HashMap;

/// 解析 Cookie 头（只取第一段值，忽略属性）。
pub fn parse_cookies(header: Option<&str>) -> HashMap<String, String> {
    let mut out = HashMap::new();
    let Some(h) = header else { return out };
    for part in h.split(';') {
        if let Some((k, v)) = part.trim().split_once('=') {
            out.entry(k.trim().to_string())
                .or_insert_with(|| v.trim().to_string());
        }
    }
    out
}

pub fn form_first(map: &HashMap<String, Vec<String>>, key: &str) -> String {
    map.get(key)
        .and_then(|v| v.first())
        .cloned()
        .unwrap_or_default()
}

/// HTML 转义（模板外的少量拼接场景）。
pub fn escape_html(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}

/// 机器/前端 JSON 命名空间（含根路径）。未知路径也按 JSON 处理，不能回落成 HTML。
pub fn is_json_namespace(path: &str) -> bool {
    path == "/ui/v1"
        || path.starts_with("/ui/v1/")
        || path == "/api/v1"
        || path.starts_with("/api/v1/")
}

/// 路径归一化/前缀迁移时保留原始查询串。query 来自 `Uri::query()`，仍是编码形态，
/// 不能重新百分号编码，否则 `%26` 会被二次编码成 `%2526`。
pub fn with_query(mut target: String, query: Option<&str>) -> String {
    if let Some(query) = query.filter(|q| !q.is_empty()) {
        target.push('?');
        target.push_str(query);
    }
    target
}

/// 百分号编码（RFC 3986 unreserved 之外全编码）。
///
/// 用在 **URL 组件**：查询参数值、`Location` 头拼装。这里刻意不复用
/// `escape_html`——把 `&` 转成 `&amp;` 塞进 Location 会直接生成一个坏链接
/// （服务器会跳到一个带字面 `&amp;` 的 query），而 `<` 之类字符在头部是非法值。
pub fn encode_uri_component(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for b in s.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'.' | b'_' | b'~' => {
                out.push(*b as char)
            }
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

/// 截断字符串用于展示（避免把整段日志塞进列表页）。
pub fn truncate(s: &str, max: usize) -> String {
    if s.chars().count() <= max {
        s.to_string()
    } else {
        let head: String = s.chars().take(max).collect();
        format!("{head}…")
    }
}

/// 人类可读体积：1024 进制；大于等于 10 时只留整数位（`15 KB` 而不是 `15.0 KB`），
/// 小于 10 时留一位小数（`1.5 KB`）。
///
/// 全 crate 唯一的一份：文件页/配额页/镜像页/备份列表共用。此前 `files_page.rs`
/// 另有一份同名同签名、舍入口径不同的实现（2026-11-28 合并），两处对同一字节数
/// 给出不同字符串，属于「同名不同义」的隐患。
pub fn human_size(bytes: i64) -> String {
    let bytes = bytes.max(0);
    let mut n = bytes as f64;
    if n < 1024.0 {
        return format!("{bytes} B");
    }
    let units = ["KB", "MB", "GB", "TB"];
    let mut idx = 0usize;
    loop {
        n /= 1024.0;
        if n < 1024.0 || idx + 1 >= units.len() {
            break;
        }
        idx += 1;
    }
    if n >= 10.0 {
        format!("{} {}", n.round() as i64, units[idx])
    } else {
        format!("{} {}", (n * 10.0).round() / 10.0, units[idx])
    }
}

/// epoch 秒 → RFC3339 UTC 串（D9：JSON 里的时间一律 UTC，页面文案才用本地时区）。
///
/// 越界或转换失败返回空串：JSON 契约里 `created_at` 是必填字段，`None` 会改变
/// 字段类型，宁可给空串也不给 `null`。
pub fn fmt_rfc3339(epoch: i64) -> String {
    skiff_app::time_fmt::epoch_to_rfc3339_utc(epoch).unwrap_or_default()
}

/// epoch 秒 → **本地时区**时间串，`fmt` 是 chrono 格式串。
///
/// 时间戳缺失、越界或落在夏令时**歧义区间**（本地时间有两个合法解）时返回
/// `fallback`：宁可显示占位符，也不显示一个可能差一小时的错误时间。
///
/// 页面各自拼「本地时区 + 占位符」此前在三处各写一遍（作业时间、作业日志时间、
/// 站点备份时间），格式串不同但语义一致，这里收成一处。
pub fn fmt_local_time(ts: Option<i64>, fmt: &str, fallback: &str) -> String {
    use chrono::TimeZone;
    ts.and_then(|t| chrono::Local.timestamp_opt(t, 0).single())
        .map(|t| t.format(fmt).to_string())
        .unwrap_or_else(|| fallback.to_string())
}

/// 毫秒时长 → 中文可读串（`45 秒` / `3 分 20 秒` / `1 时 5 分`）。
///
/// 全 crate 唯一的一份：作业列表/详情（`handlers/jobs`）与 Web 安装进度
/// （`handlers/ui/web`）共用。此前两处各有一份逐字相同的私有实现，改口径
/// 必须同时改两处（同 `human_size` 的合并理由，2026-12-10 收口）。
pub fn fmt_duration_ms(ms: i64) -> String {
    let secs = (ms / 1000).max(0);
    if secs < 60 {
        format!("{secs} 秒")
    } else if secs < 3600 {
        format!("{} 分 {} 秒", secs / 60, secs % 60)
    } else {
        format!("{} 时 {} 分", secs / 3600, (secs % 3600) / 60)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn form_first_takes_first_value() {
        let mut f: HashMap<String, Vec<String>> = HashMap::new();
        f.insert("grant".into(), vec!["x".into(), "y".into()]);
        assert_eq!(form_first(&f, "grant"), "x");
        // 缺失键给空串，调用方不必先判空。
        assert_eq!(form_first(&f, "absent"), "");
    }

    #[test]
    fn cookie_parsing() {
        let c = parse_cookies(Some("a=1; b=2; c=x=y"));
        assert_eq!(c.get("a").unwrap(), "1");
        assert_eq!(c.get("c").unwrap(), "x=y");
    }

    #[test]
    fn escaping_and_truncation() {
        assert_eq!(escape_html("<script>"), "&lt;script&gt;");
        assert_eq!(truncate("abcdef", 3), "abc…");
        assert_eq!(human_size(1536), "1.5 KB");
    }

    /// 同一字节数全 crate 只有一个字符串口径：≥10 取整、<10 留一位小数、负数按 0。
    #[test]
    fn human_size_rounding_is_uniform() {
        assert_eq!(human_size(0), "0 B");
        assert_eq!(human_size(-1), "0 B");
        assert_eq!(human_size(1023), "1023 B");
        assert_eq!(human_size(1024), "1 KB");
        assert_eq!(human_size(15_360), "15 KB");
        assert_eq!(human_size(1024 * 1024), "1 MB");
        assert_eq!(human_size(1024 * 1024 * 1024), "1 GB");
        assert_eq!(human_size(1024i64 * 1024 * 1024 * 1024 * 3), "3 TB");
    }

    /// Location / query 组件必须走百分号编码：`&` 不能被转成 `&amp;`
    /// （那会让服务器跳到一个带字面 `&amp;` 的坏 query）。
    #[test]
    fn query_string_is_appended_without_reencoding() {
        assert_eq!(
            with_query("/p/sites/42".into(), Some("tab=ssl&q=a%26b")),
            "/p/sites/42?tab=ssl&q=a%26b"
        );
        assert_eq!(with_query("/p".into(), None), "/p");
        assert_eq!(with_query("/p".into(), Some("")), "/p");
    }

    #[test]
    fn uri_component_encoding() {
        assert_eq!(
            encode_uri_component("/a/containers?x=1&y=2"),
            "%2Fa%2Fcontainers%3Fx%3D1%26y%3D2"
        );
        assert_eq!(encode_uri_component("abc-._~"), "abc-._~");
        assert_eq!(encode_uri_component("容器"), "%E5%AE%B9%E5%99%A8");
        assert_ne!(encode_uri_component("a&b"), escape_html("a&b"));
    }

    /// 缺失时间戳走占位符；合法时间戳按给定格式渲染。
    #[test]
    fn local_time_falls_back_when_absent() {
        assert_eq!(fmt_local_time(None, "%Y-%m-%d", "-"), "-");
        assert_eq!(fmt_local_time(Some(0), "%Y", "").len(), 4);
    }

    /// 时长口径：秒级直接给秒，分钟/小时进位；负值按 0（时钟回拨或字段缺失）。
    #[test]
    fn duration_formatting_is_uniform() {
        assert_eq!(fmt_duration_ms(-1), "0 秒");
        assert_eq!(fmt_duration_ms(0), "0 秒");
        assert_eq!(fmt_duration_ms(45_000), "45 秒");
        assert_eq!(fmt_duration_ms(200_000), "3 分 20 秒");
        assert_eq!(fmt_duration_ms(3_900_000), "1 时 5 分");
    }
}
