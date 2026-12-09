use super::*;

pub(super) fn h_f2b_status(p: &Plugin) -> Result<Value, RpcError> {
    let installed = fail2ban_installed(p);
    let running = if installed {
        fail2ban_running(p)
    } else {
        false
    };
    let jails = if installed {
        let listing = exec_any(p, LS, &["-1", JAIL_DIR], None, 30).unwrap_or_default();
        let mut out = Vec::new();
        for name in listing.lines().map(str::trim) {
            if !name.starts_with(JAIL_PREFIX) || !name.ends_with(".conf") {
                continue;
            }
            let text =
                exec_any(p, CAT, &[&format!("{JAIL_DIR}/{name}")], None, 30).unwrap_or_default();
            for j in enabled_jails(&text) {
                if !out.contains(&j) {
                    out.push(j);
                }
            }
        }
        out.sort();
        out
    } else {
        Vec::new()
    };
    // 三态由 RPC 直接给出（schema 页面优先读 `state`，缺失时才按 installed/running 折算）。
    let state = if !installed {
        "missing"
    } else if running {
        "running"
    } else {
        "stopped"
    };
    let reason = match state {
        "missing" => "未安装 fail2ban",
        "stopped" => "fail2ban 已安装但服务未运行",
        _ => "",
    };
    Ok(json!({
        "installed": installed,
        "running": running,
        "state": state,
        "reason": reason,
        "jails": jails,
    }))
}

pub(super) fn h_f2b_install(p: &Plugin) -> Result<Value, RpcError> {
    if fail2ban_installed(p) {
        return Ok(json!({ "installed": true, "already": true }));
    }
    // 用 exec_raw 而不是 exec_any：失败时必须能认出来。老写法丢掉退出码，apt 失败后
    // 照样往下走，最后报的是 `systemctl enable` 的错（或什么都没报）。
    let (ok, code, out) = exec_raw(
        p,
        APT_GET,
        &["install", "-y", "--no-install-recommends", "fail2ban"],
        None,
        900,
    )?;
    if !ok {
        // 源里找不到包时先 update 再重试一次（离线/旧索引的常见情形）。
        if !out.contains("Unable to locate package") {
            return Err(RpcError::internal(format!(
                "apt-get install fail2ban 退出码 {code}：{}",
                out.trim()
            )));
        }
        exec_ok(p, APT_GET, &["update"], None, 900)?;
        exec_ok(
            p,
            APT_GET,
            &["install", "-y", "--no-install-recommends", "fail2ban"],
            None,
            900,
        )?;
    }
    let _ = exec_ok(p, "/usr/bin/mkdir", &["-p", JAIL_DIR], None, 900);
    // 先落托管默认值再启服务：否则 Debian 自带的 sshd jail 会先跑起来再被关掉。
    write_managed_file(p, &managed_defaults_path(), &managed_defaults_conf())?;
    exec_ok(p, SYSTEMCTL, &["enable", F2B_SERVICE], None, 300)?;
    // enable 只改开机自启，配置生效要显式 restart（契约 §3 FW-04）。
    restart_fail2ban(p)?;
    f2b_probe_invalidate();
    let jails = jail_list_from_status(&f2b_status_text(p));
    Ok(json!({
        "installed": true,
        "defaults_disabled": MANAGED_DEFAULTS_JAILS,
        "jails": jails,
        "residual_jails": residual_jails(&jails, MANAGED_DEFAULTS_JAILS),
    }))
}

pub(super) fn h_f2b_start(p: &Plugin) -> Result<Value, RpcError> {
    if !fail2ban_installed(p) {
        return Err(RpcError::internal(
            "fail2ban 尚未安装，请先安装（fail2ban.install）",
        ));
    }
    // enable 保证开机自启；restart 让 reload 过的 jail 配置真正生效，随后复核实际 jail。
    exec_ok(p, SYSTEMCTL, &["enable", F2B_SERVICE], None, 300)?;
    restart_fail2ban(p)?;
    let jails = jail_list_from_status(&f2b_status_text(p));
    let residual = residual_jails(&jails, MANAGED_DEFAULTS_JAILS);
    Ok(json!({
        "running": true,
        "jails": jails,
        "residual_jails": residual,
    }))
}

pub(super) fn h_f2b_stop(p: &Plugin) -> Result<Value, RpcError> {
    exec_ok(p, SYSTEMCTL, &["stop", F2B_SERVICE], None, 300)?;
    Ok(json!({ "running": false }))
}

pub(super) fn h_f2b_uninstall(p: &Plugin) -> Result<Value, RpcError> {
    let _ = exec_any(p, SYSTEMCTL, &["stop", F2B_SERVICE], None, 900);
    let _ = exec_any(p, SYSTEMCTL, &["disable", F2B_SERVICE], None, 900);
    // purge 而不是 remove：`remove` 会把 `/etc/fail2ban` 留在宿主上（dpkg 状态 rc），
    // 下次装上时又带着旧配置回来。托管文件随包一起清掉，宿主自己的 jail 不受影响。
    //
    // 这一步**必须看退出码**：purge 失败（dpkg 锁被占、依赖破裂）时若吞掉错误直接返回
    // `removed: true`，面板会显示已卸载而包其实还在——包不在了才允许往下清理残留。
    exec_ok(p, APT_GET, &["purge", "-y", "fail2ban"], None, 900)?;
    let _ = exec_any(p, RM, &["-f", &managed_defaults_path()], None, 30);
    // dpkg 只在目录为空时删目录，而 purge 跑的时候托管文件还在 → `/etc/fail2ban/jail.d`
    // 会被留下（2026-11-26 上机实测：`/etc/fail2ban` 只剩空 `jail.d/`）。`rm -d` 只删**空**
    // 目录，宿主自己的 jail 文件还在就报错跳过——不留空壳，也不误删宿主文件。
    let _ = exec_any(p, RM, &["-df", JAIL_DIR, "/etc/fail2ban"], None, 30);
    f2b_probe_invalidate();
    Ok(json!({ "state": "missing", "removed": true }))
}
