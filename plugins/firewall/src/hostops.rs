use super::*;

pub(super) fn command_works(p: &Plugin, binary: &str, argv: &[&str]) -> bool {
    light_probe(p, binary, argv)
}
pub(super) fn detect_backend(p: &Plugin) -> Option<Backend> {
    backend_probe(p).selected
}
pub(super) fn fail2ban_installed(p: &Plugin) -> bool {
    f2b_probe(p).installed
}
/// 受管链读取：成功返回原始输出，失败（常见是全新机器上表/链还不存在）返回 None。
pub(super) fn nft_chain_dump(p: &Plugin) -> Option<String> {
    light_ok(
        p,
        NFT,
        &["-a", "list", "chain", "inet", "skiff", "input"],
        10,
    )
    .ok()
}

/// 按需建受管表/链（契约 §4：表/链不存在时创建，默认策略 accept）。
///
/// 先探测再创建，避免每次列表都跑两条必然失败的 `add`；nft 的 `add table` /
/// `add chain` 在已存在时报「File exists」，这里只在探测不到时才执行，创建后再复核一次。
pub(super) fn ensure_nft(p: &Plugin) -> Result<(), RpcError> {
    if nft_chain_dump(p).is_some() {
        return Ok(());
    }
    let _ = p.host_exec_full(NFT, &["add", "table", "inet", "skiff"], None, Some(30));
    // 带 hook 的基链才会真正按规则过滤入站流量；参数逐个传，不拼 shell。
    let _ = p.host_exec_full(
        NFT,
        &[
            "add", "chain", "inet", "skiff", "input", "{", "type", "filter", "hook", "input",
            "priority", "0", ";", "}",
        ],
        None,
        Some(30),
    );
    if nft_chain_dump(p).is_none() {
        return Err(RpcError::internal(
            "创建 nftables 受管表 inet skiff / 链 input 失败",
        ));
    }
    Ok(())
}

/// iptables 受管链按需创建并挂到 INPUT（幂等；已有跳转时不重复插入）。
pub(super) fn ensure_iptables(p: &Plugin) -> Result<(), RpcError> {
    // `-N` 在链已存在时退出码非 0，属预期，这里不当作失败。
    let _ = p.host_exec_full(IPTABLES, &["-N", IPT_CHAIN], None, Some(30));
    let jumped = light_probe(p, IPTABLES, &["-C", "INPUT", "-j", IPT_CHAIN]);
    if !jumped {
        exec_ok(
            p,
            IPTABLES,
            &["-I", "INPUT", "1", "-j", IPT_CHAIN],
            None,
            30,
        )?;
    }
    Ok(())
}

pub(super) fn ensure_managed_chain(p: &Plugin, backend: Backend) -> Result<(), RpcError> {
    match backend {
        Backend::Nft => ensure_nft(p),
        Backend::Iptables => ensure_iptables(p),
    }
}
pub(super) fn fail2ban_running(p: &Plugin) -> bool {
    light_any(p, SYSTEMCTL, &["is-active", F2B_SERVICE], 10)
        .unwrap_or_default()
        .trim()
        == "active"
}
pub(super) fn write_managed_file(p: &Plugin, path: &str, content: &str) -> Result<(), RpcError> {
    exec_ok(p, TEE, &[path], Some(content), 30).map(|_| ())
}
pub(super) fn restart_fail2ban(p: &Plugin) -> Result<(), RpcError> {
    exec_ok(p, SYSTEMCTL, &["restart", F2B_SERVICE], None, 300).map(|_| ())
}

// ── 纯逻辑 ──
pub(super) fn enabled_jails(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur: Option<String> = None;
    for line in text.lines() {
        let t = line.trim();
        if t.is_empty() || t.starts_with('#') || t.starts_with(';') {
            continue;
        }
        if t.starts_with('[') && t.ends_with(']') {
            cur = Some(t[1..t.len() - 1].to_string());
            continue;
        }
        if let Some(sec) = cur.as_ref() {
            let mut kv = t.splitn(2, '=');
            let Some(k) = kv.next().map(str::trim) else {
                continue;
            };
            let Some(v) = kv.next().map(str::trim) else {
                continue;
            };
            if k.eq_ignore_ascii_case("enabled")
                && matches!(v.to_ascii_lowercase().as_str(), "true" | "yes" | "1" | "on")
                && !out.contains(sec)
            {
                out.push(sec.clone());
            }
        }
    }
    out
}

/// 接管 fail2ban 后要关掉的**发行版默认 jail**。
///
/// Debian 的 `jail.d/defaults-debian.conf` 默认 `[sshd] enabled = true`：面板装完
/// fail2ban 就会开始封禁宿主的 SSH 来源，这不是管理员点「安装」时预期的事。契约
/// §3 FW-04 要求装完 `fail2ban-client status` 不含 sshd，靠的就是这份托管默认值。
pub(super) const MANAGED_DEFAULTS_JAILS: &[&str] = &["sshd"];

/// `skiff-defaults.conf` 正文：只关默认 jail，不碰宿主自己的 `jail.local` 等文件。
pub(super) fn managed_defaults_conf() -> String {
    let mut out = String::from(
        "# 由 Skiff 托管：只启用 skiff-<jail>.conf 里声明的 jail。\n\
         # 关闭发行版默认启用的 sshd jail，避免面板接管 fail2ban 后开始封禁宿主 SSH 来源。\n",
    );
    for jail in MANAGED_DEFAULTS_JAILS {
        out.push_str(&format!("[{jail}]\nenabled = false\n\n"));
    }
    out
}

pub(super) fn managed_defaults_path() -> String {
    format!("{JAIL_DIR}/{JAIL_PREFIX}defaults.conf")
}

/// 解析 `fail2ban-client status` 的 `Jail list:\tsshd, skiff-ftp` 行。
pub(super) fn jail_list_from_status(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    for line in text.lines() {
        // 两种排版都要吃：`|- Jail list:\tsshd` 与 `` `- Jail list:\tsshd, skiff-ftp ``
        let t = line.trim().trim_start_matches(['`', '|', '-', ' ', '\t']);
        let Some(rest) = t.strip_prefix("Jail list:") else {
            continue;
        };
        for name in rest.split(',') {
            let name = name.trim();
            if !name.is_empty() && !out.iter().any(|x: &String| x == name) {
                out.push(name.to_string());
            }
        }
    }
    out
}

/// 复核结果：请求关掉、但实际仍在跑的 jail（宿主 `jail.d` 排序更晚的覆盖会赢）。
pub(super) fn residual_jails(running: &[String], disabled: &[&str]) -> Vec<String> {
    running
        .iter()
        .filter(|r| disabled.iter().any(|d| d.eq_ignore_ascii_case(r)))
        .cloned()
        .collect()
}

/// 重启后取 `fail2ban-client status`：socket 未就绪时重试几次。
///
/// 台账有一条长期观察——全新安装后紧接着调 `fail2ban-client` 会连不上
/// `/var/run/fail2ban/fail2ban.sock`（首次重启后命中，1–2 秒后即正常）。这里做有限退避，
/// 拿不到就返回最后一次输出，由调用方按「复核失败」处理，不阻塞页面。
pub(super) fn f2b_status_text(p: &Plugin) -> String {
    let mut last = String::new();
    for attempt in 0..5 {
        if attempt > 0 {
            std::thread::sleep(std::time::Duration::from_millis(600));
        }
        if let Ok(text) = light_any(p, FAIL2BAN_CLIENT, &["status"], 30) {
            if text.contains("Jail list:") {
                return text;
            }
            last = text;
        }
    }
    last
}
