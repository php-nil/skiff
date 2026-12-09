use super::*;
use skiff_plugin_common::{SITE_GID, SITE_UID};

pub(super) fn create(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let domain = params
        .get("site")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let account = params
        .get("account")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let password = params.get("password").and_then(Value::as_str).unwrap_or("");

    if domain.is_empty() {
        return Err(RpcError::invalid_params("缺少站点域名"));
    }
    if !valid_account_name(account) {
        return Err(RpcError::invalid_params(
            "账号名需以字母/数字开头，1–32 位，只允许字母、数字、下划线与连字符",
        ));
    }
    if !valid_password(password) {
        return Err(RpcError::invalid_params(
            "密码需 8–128 字节且不能包含控制字符",
        ));
    }
    if !ftp_installed(plugin) {
        return Err(RpcError::invalid_params(
            "FTP 服务尚未安装，请先调用 install",
        ));
    }

    let sites_res = plugin
        .ftp_call("sites.list", Value::Null)
        .map_err(common::rpc_err)?;
    let site = find_site(&sites_res, domain)
        .ok_or_else(|| RpcError::internal(format!("站点不存在：{domain}")))?;

    let (uid, gid) = (SITE_UID, SITE_GID);
    let login = ftp_login(domain, account);
    let existing = read_accounts(plugin)?;
    if existing.iter().any(|a| a.login == login) {
        return Err(RpcError::internal(format!("FTP 账号已存在：{login}")));
    }

    // sites.list 返回 index_dir（文件身份目录）；旧版字段名是 index_path，
    // 两者都认，避免退回到 /var/www/<域名> 这种不存在的路径。
    let home = site
        .get("index_path")
        .or_else(|| site.get("index_dir"))
        .and_then(Value::as_str)
        .map(|s| s.to_string())
        .unwrap_or_else(|| format!("/var/www/{domain}"));

    align_tree(plugin, &home, uid, gid)?;

    let pw = pure_pw_path(plugin)?;
    exec_ok(
        plugin,
        pw,
        &[
            "useradd",
            &login,
            "-u",
            &uid.to_string(),
            "-g",
            &gid.to_string(),
            "-d",
            &home,
            "-f",
            PASSWD_FILE,
            "-m",
        ],
        Some(&format!("{password}\n{password}\n")),
        900,
    )?;

    restart_and_wait(plugin)?;

    Ok(json!({
        "login": login,
        "site": domain,
        "uid": uid,
        "gid": gid,
        "home": home,
    }))
}

pub(super) fn password(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let login = params
        .get("login")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let password = params.get("password").and_then(Value::as_str).unwrap_or("");
    if !login.starts_with(LOGIN_PREFIX) {
        return Err(RpcError::internal("只能修改本插件创建的 FTP 账号"));
    }
    if !valid_password(password) {
        return Err(RpcError::invalid_params(
            "密码需 8–128 字节且不能包含控制字符",
        ));
    }
    let accounts = read_accounts(plugin)?;
    let account = accounts
        .iter()
        .find(|a| a.login == login)
        .ok_or_else(|| RpcError::internal(format!("FTP 账号不存在：{login}")))?;
    if !account.enabled {
        return Err(RpcError::internal("账号已禁用，请先启用后再修改密码"));
    }

    let pw = pure_pw_path(plugin)?;
    exec_ok(
        plugin,
        pw,
        &["passwd", login, "-f", PASSWD_FILE, "-m"],
        Some(&format!("{password}\n{password}\n")),
        900,
    )?;
    restart_and_wait(plugin)?;

    Ok(json!({ "login": login }))
}

pub(super) fn delete(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let login = params
        .get("login")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    if !login.starts_with(LOGIN_PREFIX) {
        return Err(RpcError::internal("只能删除本插件创建的 FTP 账号"));
    }
    let accounts = read_accounts(plugin)?;
    if !accounts.iter().any(|a| a.login == login) {
        return Err(RpcError::internal(format!("FTP 账号不存在：{login}")));
    }

    let body = exec_any(plugin, "/bin/cat", &[PASSWD_FILE], None, 30)?;
    let mut out = String::new();
    for line in body.lines() {
        let keep = match account_line_state(line) {
            Some((l, _)) => l != login,
            None => true,
        };
        if keep {
            out.push_str(line);
            out.push('\n');
        }
    }
    write_passwd_atomic(plugin, &out)?;
    mkdb(plugin)?;
    restart_and_wait(plugin)?;

    Ok(json!({ "login": login, "files_kept": true }))
}

pub(super) fn toggle(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let login = params
        .get("login")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let enabled = params
        .get("enabled")
        .and_then(Value::as_bool)
        .ok_or_else(|| RpcError::invalid_params("enabled 必须是布尔值"))?;
    if !login.starts_with(LOGIN_PREFIX) {
        return Err(RpcError::internal("只能操作本插件创建的 FTP 账号"));
    }
    let accounts = read_accounts(plugin)?;
    if !accounts.iter().any(|a| a.login == login) {
        return Err(RpcError::internal(format!("FTP 账号不存在：{login}")));
    }

    let body = exec_any(plugin, "/bin/cat", &[PASSWD_FILE], None, 30)?;
    let mut out = String::new();
    for line in body.lines() {
        let Some((l, was_enabled)) = account_line_state(line) else {
            out.push_str(line);
            out.push('\n');
            continue;
        };
        if l != login {
            out.push_str(line);
            out.push('\n');
            continue;
        }
        let content = line.strip_prefix('#').unwrap_or(line);
        if enabled && !was_enabled {
            out.push_str(content);
        } else if !enabled && was_enabled {
            out.push('#');
            out.push_str(content);
        } else {
            out.push_str(line);
        }
        out.push('\n');
    }
    write_passwd_atomic(plugin, &out)?;
    mkdb(plugin)?;
    restart_and_wait(plugin)?;

    Ok(json!({ "login": login, "enabled": enabled }))
}

pub(super) fn restart(plugin: &Plugin) -> Result<Value, RpcError> {
    restart_and_wait(plugin)?;
    Ok(json!({ "running": true }))
}
