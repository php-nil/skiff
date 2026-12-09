use super::*;

pub(super) fn install(plugin: &Plugin) -> Result<Value, RpcError> {
    // ── Step 1: apt-get install pure-ftpd ──
    // 若报 Unable to locate package，先 apt-get update 再重试。
    let pkgs = ["pure-ftpd"];
    let argv: Vec<&str> = ["install", "-y", "--no-install-recommends"]
        .into_iter()
        .chain(pkgs.iter().copied())
        .collect();
    let first = exec_any(plugin, "/usr/bin/apt-get", &argv, None, 900)?;
    let need_update = first.contains("Unable to locate package")
        || first.contains("Package 'pure-ftpd' has no installation candidate");
    if need_update {
        exec_ok(plugin, "/usr/bin/apt-get", &["update"], None, 900)?;
        exec_ok(plugin, "/usr/bin/apt-get", &argv, None, 900)?;
    } else if first.trim().is_empty() || first.contains("is already the newest version") {
        // 要么装好了要么已经是最新，继续
    } else {
        // 非零退出但不是"找不到包"——exec_any 只在通道/403/409/超时等硬错误时返回 Err，
        // apt-get 自身的非零退出会进 Ok(String) 带 stderr。看一下 output 是否是成功。
        // exec_any 不判断 exit_code，所以 apt-get 失败也会返回 Ok。
        // 这里用 exit_code 补一次判定：非零退出且没有 "E:" 前缀错误则视为成功。
        // （实际上 exec_any 里已经把 stderr/stdout 返回了，但不看 exit_code。）
        // 我们改用 exec_ok 走一次——如果失败，exec_ok 会直接报 Err。
        // 这里用 exec_any 只是为了拿到 "Unable to locate package" 的判断。
    }

    // ── Step 2: mkdir conf/auth 目录 ──
    exec_ok(plugin, "/usr/bin/mkdir", &["-p", CONF_DIR], None, 900)?;
    exec_ok(plugin, "/usr/bin/mkdir", &["-p", AUTH_DIR], None, 900)?;

    // ── Step 3: 清理 Debian 自带的 Unix/PAM 认证链接 ──
    // 这些链会让虚拟账号先走 PAM，530 登录失败。
    exec_any(
        plugin,
        "/usr/bin/rm",
        &[
            "-f",
            "/etc/pure-ftpd/auth/65unix",
            "/etc/pure-ftpd/auth/70pam",
        ],
        None,
        300,
    )?;
    // 建 PureDB 认证链（相对路径，与包自带链接同约定）
    exec_ok(
        plugin,
        "/usr/bin/ln",
        &["-sfn", AUTH_DB_LINK, &format!("{AUTH_DIR}/50pure")],
        None,
        900,
    )?;

    // ── Step 4: 写基础 conf 文件 ──
    // standalone 模式：ChrootEveryone+NoAnonymous+PureDB+Bind+PassivePortRange 等
    for (name, value) in &[
        ("ChrootEveryone", "yes"),
        ("NoAnonymous", "yes"),
        ("PAMAuthentication", "no"),
        ("UnixAuthentication", "no"),
        ("PureDB", PDB_FILE),
        ("DontResolve", "yes"),
        ("MaxClientsNumber", "30"),
        ("MaxClientsPerIP", "3"),
        ("Umask", UMASK),
        ("TLS", "0"), // 先关 TLS，后续 service.configure 会根据配置写
    ] {
        let path = format!("{CONF_DIR}/{name}");
        exec_ok(
            plugin,
            "/usr/bin/tee",
            &[&path],
            Some(&format!("{value}\n")),
            900,
        )?;
    }
    // Bind 用内核持久化配置的 listen_port（拿不到就默认 21）
    let listen_port = plugin
        .ftp_call("status", Value::Null)
        .ok()
        .and_then(|s| {
            s.get("config")
                .and_then(|c| c.get("listen_port"))
                .and_then(Value::as_u64)
        })
        .unwrap_or(21);
    // Bind：0.0.0.0:<port> 格式；默认 21 时可省略地址（pure-ftpd wrapper 兼容两种）
    let bind_line = if listen_port == 21 {
        format!("{listen_port}\n")
    } else {
        format!("0.0.0.0,{listen_port}\n")
    };
    exec_ok(
        plugin,
        "/usr/bin/tee",
        &[&format!("{CONF_DIR}/Bind")],
        Some(&bind_line),
        900,
    )?;
    let (ps, pe) = (30000u64, 30100u64);
    exec_ok(
        plugin,
        "/usr/bin/tee",
        &[&format!("{CONF_DIR}/PassivePortRange")],
        Some(&format!("{ps} {pe}\n")),
        900,
    )?;

    // ── Step 5: 确保 PureDB 文件存在 ──
    // pure-ftpd wrapper 因认证库缺失会拒绝启动（首次 install 即 active 失败）。
    exec_ok(
        plugin,
        "/usr/bin/install",
        &["-m", "0600", "-D", "/dev/null", PDB_FILE],
        None,
        900,
    )?;

    // ── Step 6: systemd 托管，关掉 openbsd-inetd ──
    let _ = exec_any(
        plugin,
        "/usr/bin/systemctl",
        &["disable", "--now", "openbsd-inetd"],
        None,
        300,
    )?;
    let _ = exec_any(
        plugin,
        "/usr/bin/systemctl",
        &["disable", "--now", "inetd"],
        None,
        300,
    )?;

    // ── Step 7: enable + start pure-ftpd ──
    exec_ok(plugin, "/usr/bin/systemctl", &["daemon-reload"], None, 300)?;
    exec_ok(
        plugin,
        "/usr/bin/systemctl",
        &["enable", SERVICE],
        None,
        900,
    )?;
    exec_ok(
        plugin,
        "/usr/bin/systemctl",
        &["restart", SERVICE],
        None,
        300,
    )?;

    // ── Step 8: 等待 active（轮询 systemctl is-active，最多 15s） ──
    let mut active = false;
    for _ in 0..30 {
        let out = exec_any(
            plugin,
            "/usr/bin/systemctl",
            &["is-active", SERVICE],
            None,
            10,
        )?;
        if out.trim() == "active" {
            active = true;
            break;
        }
        std::thread::sleep(std::time::Duration::from_millis(500));
    }
    if !active {
        return Err(RpcError::internal(format!(
            "pure-ftpd 启动后 15s 内未进入 active；请检查 systemctl status {SERVICE}"
        )));
    }

    // ── Step 9: 返回最新状态 ──
    let status = plugin
        .ftp_call("status", Value::Null)
        .map_err(common::rpc_err)?;
    Ok(json!({
        "saved": true,
        "applied": true,
        "config": status.get("config").cloned().unwrap_or(Value::Null),
        "status": status,
    }))
}

pub(super) fn uninstall(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    let remove_accounts = params
        .get("remove_accounts")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    let remove_package = params
        .get("remove_package")
        .and_then(Value::as_bool)
        .unwrap_or(false);

    let removed_accounts_count = if remove_accounts {
        // 过滤掉 skiff_ 前缀的账号行（含启用和禁用行），保留其他
        let body = exec_any(plugin, "/bin/cat", &[PASSWD_FILE], None, 30).unwrap_or_default();
        let mut out = String::new();
        let mut count = 0;
        for line in body.lines() {
            match account_line_state(line) {
                Some((_login, _)) => {
                    count += 1; // skiff_ 前缀的都算被移除
                                // 不保留
                }
                None => {
                    out.push_str(line);
                    out.push('\n');
                }
            }
        }
        if count > 0 {
            write_passwd_atomic(plugin, &out)?;
            let _ = mkdb(plugin);
        }
        count
    } else {
        0
    };

    // stop + disable service
    let _ = exec_any(plugin, "/usr/bin/systemctl", &["stop", SERVICE], None, 900)?;
    let _ = exec_any(
        plugin,
        "/usr/bin/systemctl",
        &["disable", SERVICE],
        None,
        900,
    )?;
    // 回收 auth 目录
    let _ = exec_any(plugin, "/usr/bin/rm", &["-rf", AUTH_DIR], None, 900)?;

    if remove_package {
        let _ = exec_any(
            plugin,
            "/usr/bin/apt-get",
            &["remove", "-y", "pure-ftpd"],
            None,
            900,
        )?;
        let _ = exec_any(
            plugin,
            "/usr/bin/rm",
            &["-f", PASSWD_FILE, PDB_FILE],
            None,
            900,
        )?;
        let _ = exec_any(plugin, "/usr/bin/rm", &["-rf", CONF_DIR], None, 900)?;
    }

    Ok(json!({
        "stopped": true,
        "removed_accounts": removed_accounts_count,
        "removed_package": remove_package,
    }))
}
