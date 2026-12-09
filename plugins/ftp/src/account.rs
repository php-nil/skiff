use super::*;

pub(super) const LOGIN_PREFIX: &str = "skiff_";

// pure-pw useradd 会在 home 目录建 UID/GID 为 0/0 的文件，v1 统一用固定身份
// 避免每次解析站点目录 owner；取 `skiff_model::SITE_UID` / `SITE_GID`（经
// `skiff-plugin-common` 转出），与容器内 PHP 进程保持同一身份。

pub(super) fn valid_account_name(name: &str) -> bool {
    let mut chars = name.chars();
    match chars.next() {
        Some(c) if c.is_ascii_alphanumeric() => {}
        _ => return false,
    }
    name.len() <= 32 && chars.all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
}

pub(super) fn valid_password(pw: &str) -> bool {
    (8..=128).contains(&pw.len()) && !pw.chars().any(|c| c.is_control())
}

pub(super) fn fnv4(text: &str) -> u32 {
    let mut h: u32 = 0x811c9dc5;
    for b in text.bytes() {
        h ^= b as u32;
        h = h.wrapping_mul(0x01000193);
    }
    h
}

pub(super) fn ftp_login(domain: &str, account: &str) -> String {
    let mut slug = String::new();
    for c in domain.chars() {
        if c.is_ascii_alphanumeric() {
            slug.push(c.to_ascii_lowercase());
        } else if !slug.ends_with('-') {
            slug.push('-');
        }
    }
    let slug = slug.trim_matches('-').chars().take(16).collect::<String>();
    format!("{LOGIN_PREFIX}{}_{}_{}", slug, fnv4(domain), account)
}

pub(super) fn account_line_state(line: &str) -> Option<(&str, bool)> {
    let (content, enabled) = match line.strip_prefix('#') {
        Some(rest) => (rest, false),
        None => (line, true),
    };
    if !content.starts_with(LOGIN_PREFIX) {
        return None;
    }
    content.split(':').next().map(|login| (login, enabled))
}

#[allow(dead_code)]
pub(super) struct FtpAccount {
    pub(super) login: String,
    pub(super) uid: u32,
    pub(super) gid: u32,
    pub(super) home: String,
    pub(super) enabled: bool,
}

/// 从宿主读 PASSWD_FILE（exec /bin/cat），解析成账号列表。
pub(super) fn read_accounts(p: &Plugin) -> Result<Vec<FtpAccount>, RpcError> {
    let body = exec_any(p, "/bin/cat", &[PASSWD_FILE], None, 30)?;
    let mut out = Vec::new();
    for line in body.lines() {
        let Some((login, enabled)) = account_line_state(line) else {
            continue;
        };
        let content = if enabled {
            line
        } else {
            line.strip_prefix('#').unwrap_or(line)
        };
        let fields: Vec<&str> = content.splitn(7, ':').collect();
        if fields.len() < 6 {
            continue;
        }
        let Ok(uid) = fields[2].parse::<u32>() else {
            continue;
        };
        let Ok(gid) = fields[3].parse::<u32>() else {
            continue;
        };
        out.push(FtpAccount {
            login: login.to_string(),
            uid,
            gid,
            home: fields[5].to_string(),
            enabled,
        });
    }
    out.sort_by(|a, b| a.login.cmp(&b.login));
    Ok(out)
}

/// 把 body 原子落盘到 PASSWD_FILE（exec tee 到 tmp + exec mv）。
pub(super) fn write_passwd_atomic(p: &Plugin, body: &str) -> Result<(), RpcError> {
    let tmp = format!("/run/skiff-ftp/passwd.{}", std::process::id());
    exec_ok(p, "/usr/bin/tee", &[&tmp], Some(body), 900)?;
    exec_ok(p, "/usr/bin/mv", &["-f", &tmp, PASSWD_FILE], None, 900)?;
    Ok(())
}

/// 用 pure-pw 重建 PureDB。
pub(super) fn mkdb(p: &Plugin) -> Result<(), RpcError> {
    let pw = pure_pw_path(p)?;
    exec_ok(p, pw, &["mkdb", PDB_FILE, "-f", PASSWD_FILE], None, 900)?;
    Ok(())
}

/// systemctl restart + 轮询 is-active，最多 15s。
pub(super) fn restart_and_wait(p: &Plugin) -> Result<(), RpcError> {
    exec_ok(p, "/usr/bin/systemctl", &["restart", SERVICE], None, 300)?;
    for _ in 0..30 {
        let out = exec_any(p, "/usr/bin/systemctl", &["is-active", SERVICE], None, 10)?;
        if out.trim() == "active" {
            return Ok(());
        }
        std::thread::sleep(std::time::Duration::from_millis(500));
    }
    Err(RpcError::internal(format!(
        "pure-ftpd 重启后 15s 内未进入 active；请检查 systemctl status {SERVICE}"
    )))
}

/// 探测 pure-ftpd 是否已安装（exec dpkg-query）。
pub(super) fn ftp_installed(p: &Plugin) -> bool {
    match exec_any(p, "/usr/bin/dpkg-query", &["-s", "pure-ftpd"], None, 30) {
        Ok(out) => out.contains("Status: install ok installed"),
        Err(_) => false,
    }
}

/// 从 ftp_call("sites.list") 结果里按 domain 找站点。
pub(super) fn find_site<'a>(sites_res: &'a Value, domain: &str) -> Option<&'a Value> {
    sites_res
        .get("sites")
        .and_then(Value::as_array)?
        .iter()
        .find(|s| s.get("domain").and_then(Value::as_str) == Some(domain))
}

/// align_tree 等价：把站点文档根及子目录 chown 成 uid:gid、归一权限。
///
/// 不能用 `find -exec chmod`：`find` 属「包装器/解释器」，内核拒绝授予 bin 授权
/// （可把参数变成任意执行）。这里改用 `chmod -R` 的 `X` 语义——目录与已有执行位
/// 保留 7，普通文件落到 6，得到目录 0775 / 文件 0664；组身份由上面的 chown 与
/// pure-ftpd 以站点用户登录保证，不再依赖 setgid。
pub(super) fn align_tree(p: &Plugin, home: &str, uid: u32, gid: u32) -> Result<(), RpcError> {
    let ug = format!("{uid}:{gid}");
    exec_ok(p, "/usr/bin/chown", &["-R", &ug, home], None, 900)?;
    exec_ok(
        p,
        "/usr/bin/chmod",
        &["-R", "u=rwX,g=rwX,o=rX", home],
        None,
        900,
    )?;
    Ok(())
}
