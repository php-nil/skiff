use super::*;

/// fail2ban 支持的 backend 取值。非法值 `fail2ban-client -t` **不会**报错，
/// 而是等真正加载时静默跳过该 jail（2026-11-26 实测：`backend = nosuchbackend` 预检通过、
/// jail 没起来），所以这里必须自己挡。
pub(super) const F2B_BACKENDS: &[&str] = &["auto", "systemd", "polling", "gamin", "pyinotify"];

pub(super) fn valid_backend(b: &str) -> bool {
    F2B_BACKENDS.contains(&b)
}

/// jail / filter 名：只允许 fail2ban 认得的字符集，顺带挡掉路径分隔符与换行
/// （名字会拼进 `jail.d/skiff-<jail>.conf` 路径与 ini 段名）。
pub(super) fn valid_f2b_name(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= 64
        && name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

/// 受管 jail 文件正文。
///
/// `filter` 必须落盘：fail2ban 缺省按 **jail 名**去找 `filter.d/<jail>.conf`，
/// 名字与 filter 不同时不写 `filter =` 行就起不来（2026-11-26 实测：`ftptest` →
/// `Found no accessible config files for 'filter.d/ftptest'`，整个服务 exit 255）。
pub(super) fn jail_conf(
    jail: &str,
    filter: &str,
    port: &str,
    backend: &str,
    limits: (u64, u64, u64),
    logpath: Option<&str>,
) -> String {
    let (maxretry, findtime, bantime) = limits;
    let mut out = format!(
        "[{jail}]\nenabled = true\nfilter = {filter}\nport = {port}\nbackend = {backend}\n\
         maxretry = {maxretry}\nfindtime = {findtime}\nbantime = {bantime}\n"
    );
    if let Some(lp) = logpath {
        out.push_str(&format!("logpath = {lp}\n"));
    }
    out
}

/// `fail2ban-client -t`：在**重启服务之前**验证整份配置能不能被加载。
///
/// 这一步是本轮上机踩出来的：jail 写了 `backend = auto` 而对应日志文件不存在时，
/// fail2ban 不是「跳过这个 jail」而是**整个服务 exit 255**
/// （`Have not found any log file for <jail> jail`）。若直接 restart，服务会先躺下
/// 再回滚重启；预检能让服务全程保持在运行状态。退出码可靠（失败 255、成功 0），
/// 同时保留 stderr 原文给调用方看。
pub(super) fn f2b_config_test(p: &Plugin) -> (bool, String) {
    match exec_raw(p, FAIL2BAN_CLIENT, &["-t"], None, 60) {
        Ok((ok, code, text)) => {
            let t = text.trim();
            (
                ok,
                if t.is_empty() {
                    format!("退出码 {code}（无输出）")
                } else {
                    format!("退出码 {code}：{t}")
                },
            )
        }
        Err(e) => (false, e.message),
    }
}

/// fail2ban 日志的解读结果：区分「有 ERROR」「读到了但没 ERROR」「读不到」。
///
/// 三者对应不同的处置建议，混成一个空串会写出与事实不符的提示
/// （2026-11-26 实测：`zz-*.conf` 关掉同名 jail 时配置能正常加载、日志里没有 ERROR，
/// 旧文案却报「未能读到日志」）。
pub(super) enum LogHint {
    Errors(String),
    NoError,
    Unreadable,
}

/// 读 `/var/log/fail2ban.log` 尾部几条 ERROR（`cat` 已在本插件 manifest 的 `bin:` 授权里）。
pub(super) fn f2b_log_hint(p: &Plugin) -> LogHint {
    let Ok(text) = light_ok(p, CAT, &["/var/log/fail2ban.log"], 15) else {
        return LogHint::Unreadable;
    };
    let mut errors: Vec<&str> = text.lines().filter(|l| l.contains("ERROR")).collect();
    if errors.is_empty() {
        return LogHint::NoError;
    }
    if errors.len() > 3 {
        errors = errors.split_off(errors.len() - 3);
    }
    LogHint::Errors(
        errors
            .iter()
            .map(|l| l.trim())
            .collect::<Vec<_>>()
            .join(" ｜ "),
    )
}

/// filter 定义是否存在。Debian 把随包 filter 装进 `/etc/fail2ban/filter.d`，
/// 上游/其它发行版也可能放 `/usr/share/fail2ban/filter.d`，两处都认。
pub(super) fn filter_exists(p: &Plugin, filter: &str) -> bool {
    ["/etc/fail2ban/filter.d", "/usr/share/fail2ban/filter.d"]
        .iter()
        .any(|dir| light_probe(p, LS, &[&format!("{dir}/{filter}.conf")]))
}

pub(super) fn h_f2b_jail_ensure(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let jail = params
        .get("jail")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let backend = params
        .get("backend")
        .and_then(Value::as_str)
        .unwrap_or("auto")
        .to_string();
    let port = params
        .get("port")
        .and_then(Value::as_str)
        .unwrap_or("ftp")
        .to_string();
    // 缺省回落到 jail 名：与 fail2ban 的默认查找规则一致，老调用方（只传 jail）行为不变。
    let filter = params
        .get("filter")
        .and_then(Value::as_str)
        .unwrap_or(&jail)
        .to_string();
    let maxretry = u64_param(params, "maxretry", 5);
    let findtime = u64_param(params, "findtime", 600);
    let bantime = u64_param(params, "bantime", 3600);
    // `logpath` 是契约里声明过的可选参数，之前从未被读取（写了等于没写）。
    // `backend = auto` / `file` 时它是 fail2ban 找日志的唯一依据，缺了就是整服务起不来。
    let logpath = params
        .get("logpath")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string);
    if !valid_f2b_name(&jail) {
        return Err(RpcError::invalid_params(
            "jail 名只能包含字母、数字、点、下划线、连字符（1–64 字符）",
        ));
    }
    if !valid_f2b_name(&filter) {
        return Err(RpcError::invalid_params(
            "filter 名只能包含字母、数字、点、下划线、连字符（1–64 字符）",
        ));
    }
    if !valid_backend(&backend) {
        return Err(RpcError::invalid_params(format!(
            "backend 只接受 {}，收到 `{backend}`",
            F2B_BACKENDS.join(" / ")
        )));
    }
    if !fail2ban_installed(p) {
        return Err(RpcError::internal("fail2ban 尚未安装"));
    }
    // 先校验 filter 存在，再落盘。缺 filter 时 fail2ban 会**整个服务起不来**
    // （不是只跳过这个 jail），而错误现场只有 systemctl 的 stderr——提前挡住。
    if !filter_exists(p, &filter) {
        return Err(RpcError::internal(format!(
            "找不到 filter `{filter}`（应存在 /etc/fail2ban/filter.d/{filter}.conf 或 \
             /usr/share/fail2ban/filter.d/{filter}.conf）；jail 名与 filter 名不同时必须显式传 filter"
        )));
    }
    if let Some(lp) = logpath.as_deref() {
        // fail2ban 的 `logpath` 支持通配（`/var/log/*.log`），这里没有 shell 展开，
        // 带通配符的路径直接交给下面的 `fail2ban-client -t` 判定（它会告警"没找到日志"）。
        // 只有确定不含通配符的普通路径才在这里提前挡住，省得写下坏配置再回滚。
        let glob = lp.chars().any(|c| matches!(c, '*' | '?' | '['));
        if !glob && !light_probe(p, LS, &[lp]) {
            return Err(RpcError::internal(format!(
                "logpath `{lp}` 不存在；fail2ban 找不到日志文件会让整个服务起不来，\
                 请确认服务日志路径，或改用 backend = systemd"
            )));
        }
    }
    let content = jail_conf(
        &jail,
        &filter,
        &port,
        &backend,
        (maxretry, findtime, bantime),
        logpath.as_deref(),
    );
    let _ = exec_ok(p, "/usr/bin/mkdir", &["-p", JAIL_DIR], None, 900);
    let path = format!("{JAIL_DIR}/{JAIL_PREFIX}{jail}.conf");
    write_managed_file(p, &path, &content)?;
    // 落盘后先预检，再重启：坏配置当场回滚，服务全程不躺。
    let (tested, why) = f2b_config_test(p);
    if !tested {
        // 区分责任：删掉本文件再测一次。
        // 第二次**通过** ⇒ 是本次写入的配置有问题；第二次**仍失败** ⇒ 宿主既有配置本来就有问题。
        let _ = exec_any(p, RM, &["-f", &path], None, 30);
        let (now_ok, why2) = f2b_config_test(p);
        return Err(RpcError::internal(if now_ok {
            format!("jail `{jail}` 的配置未通过预检，已撤回 {path}：{why}")
        } else {
            format!("移除本次写入的 {path} 后配置预检仍失败，宿主既有 jail 配置有问题：{why2}")
        }));
    }
    // 预检通过后重启并复核：预检只保证「能被加载」，不保证这个 jail 在运行集合里
    // （宿主 `jail.d` 里更晚的文件可能把它改成 enabled = false）。
    if let Err(e) = restart_fail2ban(p) {
        rollback_jail(p, &path);
        return Err(RpcError::internal(format!(
            "jail `{jail}` 重启 fail2ban 失败，已回滚 {path}：{}",
            e.message
        )));
    }
    let jails = jail_list_from_status(&f2b_status_text(p));
    if !jails.iter().any(|j| j == &jail) {
        rollback_jail(p, &path);
        let hint = match f2b_log_hint(p) {
            LogHint::Errors(e) => format!("；fail2ban 日志：{e}"),
            LogHint::NoError => "；fail2ban 日志无 ERROR——配置能加载，通常是被宿主 \
                 `jail.d` 里排序更晚的文件关掉了（如 `zz-*.conf` 里 `enabled = false`）"
                .to_string(),
            LogHint::Unreadable => {
                "；未能读取 /var/log/fail2ban.log，可查 journalctl -u fail2ban".to_string()
            }
        };
        return Err(RpcError::internal(format!(
            "jail `{jail}` 写入后未出现在 fail2ban 的 jail 列表（当前：{}），已回滚 {path}{hint}",
            if jails.is_empty() {
                "无".to_string()
            } else {
                jails.join(", ")
            }
        )));
    }
    Ok(json!({
        "ensured": true,
        "jail": jail,
        "filter": filter,
        "logpath": logpath,
        "path": path,
        "jails": jails,
    }))
}

/// 删掉刚写的受管 jail 文件并尽力重启，让服务回到写入前的状态。
pub(super) fn rollback_jail(p: &Plugin, path: &str) {
    let _ = exec_any(p, RM, &["-f", path], None, 30);
    let _ = restart_fail2ban(p);
}

pub(super) fn h_f2b_jail_remove(p: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let jail = params
        .get("jail")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    if !valid_f2b_name(&jail) {
        return Err(RpcError::invalid_params(
            "jail 名只能包含字母、数字、点、下划线、连字符（1–64 字符）",
        ));
    }
    let path = format!("{JAIL_DIR}/{JAIL_PREFIX}{jail}.conf");
    // `rm -f` 对不存在的文件返回 0，所以这里可以判退出码：删不掉（权限/只读挂载）
    // 就必须报错，否则下面 restart 完 jail 还在，调用方却收到 removed: true。
    exec_ok(p, RM, &["-f", &path], None, 900)?;
    if fail2ban_installed(p) {
        restart_fail2ban(p)?;
        let jails = jail_list_from_status(&f2b_status_text(p));
        if jails.iter().any(|j| j == &jail) {
            return Err(RpcError::internal(format!(
                "jail `{jail}` 的文件已删除，但重启后仍在运行（当前：{}）——\
                 可能是宿主自己的 jail.d 配置又启用了它",
                jails.join(", ")
            )));
        }
    }
    Ok(json!({ "removed": true, "jail": jail }))
}
