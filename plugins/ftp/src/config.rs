use super::*;

pub(super) fn config(plugin: &Plugin) -> Result<Value, RpcError> {
    let (cfg, status) = match status(plugin) {
        Ok(st) => (st.get("config").cloned().unwrap_or_else(|| json!({})), st),
        // 受限形态或内核暂不可用时，仍让表单以默认值打开；保存时会把明确原因带回。
        Err(e) => (
            json!({
                "listen_port": 21,
                "passive_port_start": 30000,
                "passive_port_end": 30100,
                "max_clients": 30,
                "max_per_ip": 3,
                "tls_mode": "optional",
                "tls_cert_path": null,
                "tls_key_path": null,
            }),
            json!({ "error": e.message }),
        ),
    };
    let mut map = cfg.as_object().cloned().unwrap_or_default();
    // 登录防护改由防火墙插件管理；内核遗留字段不再暴露给 FTP 表单。
    map.remove("login_guard");
    map.insert("status".into(), status);
    Ok(Value::Object(map))
}

/// 保存服务配置：内核 `service.configure` 校验、持久化，已安装时立即重载。
pub(super) fn save_config(plugin: &Plugin, params: Value) -> Result<Value, RpcError> {
    // 合并 + 校验参数
    let listen_port = params
        .get("listen_port")
        .and_then(Value::as_u64)
        .unwrap_or(21);
    let passive_port_start = params
        .get("passive_port_start")
        .and_then(Value::as_u64)
        .unwrap_or(30000);
    let passive_port_end = params
        .get("passive_port_end")
        .and_then(Value::as_u64)
        .unwrap_or(30100);
    let max_clients = params
        .get("max_clients")
        .and_then(Value::as_u64)
        .unwrap_or(30);
    let max_per_ip = params
        .get("max_per_ip")
        .and_then(Value::as_u64)
        .unwrap_or(3);
    let tls_mode = params
        .get("tls_mode")
        .and_then(Value::as_str)
        .unwrap_or("off")
        .to_string();

    // 参数校验
    if !(1..=65535).contains(&listen_port) {
        return Err(RpcError::invalid_params("监听端口需在 1-65535 之间"));
    }
    if passive_port_start >= passive_port_end {
        return Err(RpcError::invalid_params("被动端口范围 start 必须小于 end"));
    }
    if passive_port_end - passive_port_start > 5000 {
        return Err(RpcError::invalid_params("被动端口范围不能超过 5000"));
    }
    if max_clients == 0 || max_clients > 1000 {
        return Err(RpcError::invalid_params("最大连接数需在 1-1000 之间"));
    }
    if max_per_ip == 0 || max_per_ip > max_clients {
        return Err(RpcError::invalid_params(
            "每 IP 最大连接数需在 1 到 max_clients 之间",
        ));
    }
    let tls_mode = match tls_mode.as_str() {
        "off" | "optional" | "required" => tls_mode.as_str(),
        _ => "off",
    };

    let cfg = json!({
        "listen_port": listen_port,
        "passive_port_start": passive_port_start,
        "passive_port_end": passive_port_end,
        "max_clients": max_clients,
        "max_per_ip": max_per_ip,
        "tls_mode": tls_mode,
    });

    let installed = ftp_installed(plugin);
    if !installed {
        // 未装 pure-ftpd：只持久化配置，应用阶段跳过
        let _ = exec_ok(plugin, "/usr/bin/mkdir", &["-p", "/etc/skiff"], None, 900);
        let _ = exec_ok(
            plugin,
            "/usr/bin/tee",
            &["/etc/skiff/ftp-service.json"],
            Some(&serde_json::to_string_pretty(&cfg).unwrap_or_default()),
            900,
        );
        return Ok(json!({
            "saved": true,
            "applied": false,
            "config": cfg,
            "message": "配置已保存；FTP 服务尚未安装，安装后生效",
        }));
    }

    // ── 已装 pure-ftpd：应用配置 ──

    // 1. 确保 auth 链（mkdir + rm stale + ln PureDB）
    let _ = exec_any(
        plugin,
        "/usr/bin/rm",
        &[
            "-f",
            "/etc/pure-ftpd/auth/65unix",
            "/etc/pure-ftpd/auth/70pam",
        ],
        None,
        300,
    );
    exec_ok(plugin, "/usr/bin/mkdir", &["-p", AUTH_DIR], None, 900)?;
    exec_ok(
        plugin,
        "/usr/bin/ln",
        &["-sfn", AUTH_DB_LINK, &format!("{AUTH_DIR}/50pure")],
        None,
        900,
    )?;

    // 2. 确保 PureDB 文件存在
    let _ = exec_ok(
        plugin,
        "/usr/bin/install",
        &["-m", "0600", "-D", "/dev/null", PDB_FILE],
        None,
        900,
    );

    // 3. 写 conf 文件
    let tls_value = match tls_mode {
        "off" => "0",
        "optional" => "1",
        _ => "2",
    };
    let bind_line = if listen_port == 21 {
        listen_port.to_string()
    } else {
        format!("0.0.0.0,{listen_port}")
    };
    for (name, value) in &[
        ("ChrootEveryone", "yes"),
        ("NoAnonymous", "yes"),
        ("PAMAuthentication", "no"),
        ("UnixAuthentication", "no"),
        ("PureDB", PDB_FILE),
        ("Bind", bind_line.as_str()),
        (
            "PassivePortRange",
            format!("{passive_port_start} {passive_port_end}").as_str(),
        ),
        ("Umask", UMASK),
        ("MaxClientsNumber", max_clients.to_string().as_str()),
        ("MaxClientsPerIP", max_per_ip.to_string().as_str()),
        ("DontResolve", "yes"),
        ("TLS", tls_value),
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

    // 4. 持久化配置
    let _ = exec_ok(plugin, "/usr/bin/mkdir", &["-p", "/etc/skiff"], None, 900);
    let _ = exec_ok(
        plugin,
        "/usr/bin/tee",
        &["/etc/skiff/ftp-service.json"],
        Some(&serde_json::to_string_pretty(&cfg).unwrap_or_default()),
        900,
    );

    // 5. systemd restart + 等待 active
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
    restart_and_wait(plugin)?;

    // 6. 返回最新状态
    let status = plugin
        .ftp_call("status", Value::Null)
        .map_err(common::rpc_err)?;

    Ok(json!({
        "saved": true,
        "applied": true,
        "config": cfg,
        "status": status,
        "message": "配置已保存并重载 pure-ftpd；若改了监听端口，请在宿主防火墙放通监听端口与被动端口范围",
    }))
}
