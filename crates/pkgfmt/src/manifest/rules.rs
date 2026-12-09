//! 字段级格式校验：标识、语义化版本、API、hex、动词、出网与 cron。

use super::*;

pub(super) fn validate_id(id: &str) -> Result<()> {
    if id.len() < 4 || id.len() > 128 {
        return Err(PkgError::Manifest("id 长度必须 4–128".into()));
    }
    if !id.contains('.') {
        return Err(PkgError::Manifest(
            "id 必须是反向域名风格（如 com.example.nginx）".into(),
        ));
    }
    let ok = id
        .chars()
        .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '.' || c == '-');
    if !ok || id.starts_with('.') || id.ends_with('.') || id.contains("..") {
        return Err(PkgError::Manifest(format!("id 非法: {id}")));
    }
    Ok(())
}

pub(super) fn validate_semver(v: &str) -> Result<()> {
    let core = v.split(['-', '+']).next().unwrap_or("");
    let parts: Vec<&str> = core.split('.').collect();
    if parts.len() != 3
        || parts
            .iter()
            .any(|p| p.is_empty() || !p.chars().all(|c| c.is_ascii_digit()))
    {
        return Err(PkgError::Manifest(format!(
            "version 必须是 x.y.z 形式: {v}"
        )));
    }
    Ok(())
}

pub(super) fn validate_api(api: &str) -> Result<()> {
    let mut it = api.split('.');
    let major: u32 = it
        .next()
        .and_then(|s| s.parse().ok())
        .ok_or_else(|| PkgError::Manifest(format!("api 版本非法: {api}")))?;
    let minor_ok = it
        .next()
        .map(|s| s.chars().all(|c| c.is_ascii_digit()))
        .unwrap_or(false);
    if it.next().is_some() || !minor_ok {
        return Err(PkgError::Manifest(format!(
            "api 版本必须是 主.次（如 1.0）: {api}"
        )));
    }
    if !SUPPORTED_API_MAJOR.contains(&major) {
        return Err(PkgError::Manifest(format!(
            "插件 API 主版本 {major} 不被内核支持（支持 {SUPPORTED_API_MAJOR:?}）"
        )));
    }
    Ok(())
}

pub(super) fn validate_hex64(v: &str, field: &str) -> Result<()> {
    if v.len() != 64
        || !v
            .chars()
            .all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())
    {
        return Err(PkgError::Manifest(format!(
            "{field} 必须是 64 位小写 hex（SHA-256 指纹）: {v}"
        )));
    }
    Ok(())
}

pub(super) fn validate_verb(v: &str) -> Result<()> {
    let ok = !v.is_empty()
        && v.len() <= 64
        && v.chars().all(|c| {
            c.is_ascii_lowercase() || c.is_ascii_digit() || c == '.' || c == '_' || c == '-'
        });
    if ok {
        Ok(())
    } else {
        Err(PkgError::Manifest(format!("权限动词非法: {v}")))
    }
}

pub(super) fn validate_egress(e: &str) -> Result<()> {
    if e == "unrestricted" {
        return Ok(());
    }
    let (cidr, port) = match e.rsplit_once(':') {
        Some((c, p)) => {
            let port: u16 = p
                .parse()
                .map_err(|_| PkgError::Manifest(format!("network_egress 端口非法: {e}")))?;
            if port == 0 {
                return Err(PkgError::Manifest(format!("network_egress 端口非法: {e}")));
            }
            (c, Some(port))
        }
        None => (e, None),
    };
    let _ = port;
    parse_cidr(cidr).ok_or_else(|| {
        PkgError::Manifest(format!(
            "network_egress 只支持 IP/CIDR[:端口] 或 unrestricted（不做域名放行）: {e}"
        ))
    })?;
    Ok(())
}

pub(super) fn parse_cidr(s: &str) -> Option<()> {
    let (ip, prefix) = match s.split_once('/') {
        Some((i, p)) => {
            let prefix: u8 = p.parse().ok()?;
            (i, Some(prefix))
        }
        None => (s, None),
    };
    let addr: std::net::IpAddr = ip.parse().ok()?;
    match addr {
        std::net::IpAddr::V4(_) => {
            if let Some(p) = prefix {
                if p > 32 {
                    return None;
                }
            }
        }
        std::net::IpAddr::V6(_) => {
            if let Some(p) = prefix {
                if p > 128 {
                    return None;
                }
            }
        }
    }
    Some(())
}

/// 校验一条资源授权值（安装确认页、CLI 与 manifest `resource_hints` 共用一份）。
///
/// 四种形态：`path:<绝对路径>`（宿主路径授权根）、`container:<id|name>`、
/// `project:<name>`、`plugin:<插件 id>`（或 `plugin:*`）。这里只做形式校验：
/// 路径是否存在、目标插件是否安装，都由内核在**每次调用**时判定。
pub fn validate_resource(value: &str) -> Result<()> {
    let bad = |why: &str| {
        Err(PkgError::Manifest(format!(
            "资源授权 {value:?} 非法：{why}"
        )))
    };
    if value.is_empty() || value.len() > 1024 || value.contains('\0') {
        return bad("长度或字符非法");
    }
    let Some((kind, rest)) = value.split_once(':') else {
        return bad("缺类型前缀（path: / bin: / container: / project: / plugin:）");
    };
    match kind {
        "path" => {
            if skiff_model::has_parent_segment(rest) {
                return bad("路径不得含 ..");
            }
            if rest.trim_matches('/').is_empty() {
                return bad("不得把文件系统根 / 整棵授权");
            }
            // 生产环境只跑 Linux（`/` 即绝对）；同时接受平台 `Path::is_absolute()`，
            // 免得开发/CI 在 Windows 上把 `path:/proc` 这类合法 Linux 路径判成相对路径
            // （与 `skiff_model::path::is_absolute` 同一口径）。
            if !skiff_model::is_absolute(rest) {
                return bad("必须是绝对路径");
            }
            Ok(())
        }
        "container" | "project" => {
            let ok = !rest.is_empty()
                && rest.len() <= 128
                && rest
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | '/'));
            if ok {
                Ok(())
            } else {
                bad("对象名非法")
            }
        }
        "plugin" => {
            if rest == "*" {
                return Ok(());
            }
            if rest.is_empty() || rest.contains('*') {
                return bad("插件 id 非法（通配只能整条写成 plugin:*）");
            }
            validate_id(rest)
        }
        "bin" => {
            // 与 `path:` 同口径的形式校验，外加两条只对可执行体成立的：
            // 不得声明包装器（`bash` / `python` / `systemd-run` …，见
            // `skiff_model::exec`），不得以 `/` 结尾（那是目录，不是可执行体）。
            if skiff_model::has_parent_segment(rest) {
                return bad("路径不得含 ..");
            }
            if !skiff_model::is_absolute(rest) {
                return bad("必须是绝对路径");
            }
            if rest.ends_with('/') {
                return bad("必须是可执行文件，不能是目录");
            }
            if skiff_model::is_wrapper_bin(rest) {
                return bad("该二进制是包装器/解释器（可把参数变成任意执行），不可授权");
            }
            Ok(())
        }
        other => bad(&format!("未知类型 {other}")),
    }
}

pub(super) fn validate_cron(expr: &str) -> Result<()> {
    // 语义校验与运行时共用 `skiff-cron`：只查字符会在 `60 * * * *`、`*/0` 这类
    // 「装了但永远不触发」的表达式上放行，错误要到用户发现任务没跑才暴露。
    if skiff_cron::CronExpr::parse(expr).is_none() {
        return Err(PkgError::Manifest(format!(
            "cron 表达式非法（只支持 5 段：分 时 日 月 周）: {expr}"
        )));
    }
    Ok(())
}

pub(super) fn is_manifest_token(s: &str, max: usize) -> bool {
    !s.is_empty()
        && s.len() <= max
        && s.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

pub(super) fn validate_task_method(method: &str, field: &str) -> Result<()> {
    if !is_manifest_token(method, 64) {
        return Err(PkgError::Manifest(format!(
            "TASK_METHOD_INVALID: {field} 只允许 [A-Za-z0-9._-]（1–64 位），得到 {method:?}"
        )));
    }
    // 与调度器 `TaskKind::plugin` 的保留入口一致：任务执行体不能反过来调调度器。
    if method == "scheduler" || method.starts_with("task.") || method.starts_with("buffer.") {
        return Err(PkgError::Manifest(format!(
            "TASK_METHOD_RESERVED: {field} 不能使用调度器保留入口 {method:?}"
        )));
    }
    Ok(())
}
