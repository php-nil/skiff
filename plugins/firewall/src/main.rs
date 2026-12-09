//! `com.skiff.firewall`：宿主机防火墙与 fail2ban 管理。
//!
//! **纯插件实现**（零内核 firewall 宿主命令编排）：所有 nftables/iptables 规则、
//! fail2ban 全套经内核 exec 能力面提交，任务中心自动有运行记录。

use std::sync::{Mutex, OnceLock};

use serde_json::{json, Value};
use skiff_plugin_common::{self as common, exec_any, exec_ok, exec_raw};
use skiff_sdk::{Plugin, RpcError};

mod backend;
mod ban;
mod exec;
mod f2b;
mod hostops;
mod jail;
mod rule;
mod status;

use backend::*;
use ban::*;
use exec::*;
use f2b::*;
use hostops::*;
use jail::*;
use rule::*;
use status::*;

// ── 常量 ──
const NFT: &str = "/usr/sbin/nft";
const IPTABLES: &str = "/usr/sbin/iptables";
const FAIL2BAN_CLIENT: &str = "/usr/bin/fail2ban-client";
const SYSTEMCTL: &str = "/usr/bin/systemctl";
const TEE: &str = "/usr/bin/tee";
const RM: &str = "/usr/bin/rm";
const APT_GET: &str = "/usr/bin/apt-get";
const LS: &str = "/bin/ls";
const CAT: &str = "/bin/cat";
const DPKG_QUERY: &str = "/usr/bin/dpkg-query";
const IPT_CHAIN: &str = "SKIFF";
const JAIL_DIR: &str = "/etc/fail2ban/jail.d";
const JAIL_PREFIX: &str = "skiff-";
const F2B_SERVICE: &str = "fail2ban";

fn main() {
    let plugin = match Plugin::from_env() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("启动失败: {e}");
            std::process::exit(1);
        }
    };
    let handler_plugin = plugin.clone();
    if let Err(e) = plugin.serve(move |method, params| {
        let p = &handler_plugin;
        match method {
            "status" => h_status(p),
            "rules.list" => h_rules_list(p),
            "rule.add" => h_rule_add(p, &params),
            "rule.remove" => h_rule_remove(p, &params),
            "port.allow" => h_port_allow(p, &params),
            "fail2ban.status" => h_f2b_status(p),
            "fail2ban.install" => h_f2b_install(p),
            "fail2ban.start" => h_f2b_start(p),
            "fail2ban.stop" => h_f2b_stop(p),
            "fail2ban.uninstall" => h_f2b_uninstall(p),
            "fail2ban.jail.ensure" => h_f2b_jail_ensure(p, &params),
            "fail2ban.jail.remove" => h_f2b_jail_remove(p, &params),
            "fail2ban.banned" => h_f2b_banned(p, &params),
            "fail2ban.ban" => h_f2b_ban(p, &params),
            "fail2ban.unban" => h_f2b_unban(p, &params),
            "banned" => Ok(json!({"available": false, "banned": []})),
            "config" => Ok(Value::Object(
                common::load_config(p)
                    .into_iter()
                    .map(|(k, v)| (k, Value::from(v)))
                    .collect(),
            )),
            other => Err(RpcError::method_not_found(other)),
        }
    }) {
        eprintln!("服务异常退出: {e}");
        std::process::exit(1);
    }
}

#[allow(dead_code)]
fn _normalize_params(_method: &str, params: Value) -> Value {
    let Some(mut obj) = params.as_object().cloned() else {
        return params;
    };
    obj.retain(|_, v| !v.as_str().is_some_and(|s| s.trim().is_empty()));
    obj.into()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nft_rules_skip_structure_and_expose_columns() {
        let text = "table inet skiff {\n\tchain input { # handle 1\n\t\ttype filter hook input priority filter; policy accept;\n\t\ttcp dport 18081 accept # handle 2\n\t\tip saddr 10.0.0.0/8 tcp dport 22 drop # handle 7\n\t}\n}";
        let items = parse_nft_rules(text);
        assert_eq!(items.len(), 2, "链自身的 handle 不能当规则");
        assert_eq!(items[0]["id"], "2");
        assert_eq!(items[0]["action_text"], "放行");
        assert_eq!(items[0]["protocol_text"], "tcp");
        assert_eq!(items[0]["port_text"], "18081");
        assert_eq!(items[1]["id"], "7");
        assert_eq!(items[1]["action_text"], "丢弃");
        assert_eq!(items[1]["source_text"], "10.0.0.0/8");
    }

    #[test]
    fn port_param_accepts_number_and_form_string() {
        assert_eq!(port_param(&json!({ "port": 8080 })), 8080);
        assert_eq!(port_param(&json!({ "port": " 8080 " })), 8080);
        assert_eq!(port_param(&json!({ "port": "" })), 0);
        assert_eq!(port_param(&json!({})), 0);
        assert_eq!(u64_param(&json!({ "maxretry": "7" }), "maxretry", 5), 7);
    }

    #[test]
    fn iptables_rules_keep_only_append_lines() {
        let text = "-N SKIFF\n-P SKIFF ACCEPT\n-A SKIFF -p tcp --dport 8080 -j ACCEPT\n-A SKIFF -p udp --dport 53 -j DROP\n";
        let items = parse_iptables_rules(text);
        assert_eq!(items.len(), 2);
        assert_eq!(items[0]["id"], "-p tcp --dport 8080 -j ACCEPT");
        assert_eq!(items[0]["protocol_text"], "tcp");
        assert_eq!(items[0]["port_text"], "8080");
        assert_eq!(items[0]["action_text"], "放行");
        assert_eq!(items[1]["action_text"], "丢弃");
    }

    #[test]
    fn jail_list_parses_both_status_layouts() {
        let one = "Status\n|- Number of jail:\t1\n`- Jail list:\tsshd\n";
        assert_eq!(jail_list_from_status(one), vec!["sshd".to_string()]);

        let two = "Status\n|- Number of jail:\t2\n`- Jail list:\tsshd, skiff-ftp\n";
        assert_eq!(
            jail_list_from_status(two),
            vec!["sshd".to_string(), "skiff-ftp".to_string()]
        );

        assert!(jail_list_from_status("Status\n|- Number of jail:\t0\n").is_empty());
    }

    #[test]
    fn managed_defaults_disable_distro_jails_only() {
        let conf = managed_defaults_conf();
        assert!(conf.contains("[sshd]"), "必须声明 sshd 段: {conf}");
        assert!(
            conf.contains("enabled = false"),
            "必须是关闭而不是启用: {conf}"
        );
        // 这份文件不许被自己的 enabled_jails 解析成「启用」，否则等于没关。
        assert!(
            enabled_jails(&conf).is_empty(),
            "托管默认值里不应有 enabled=true: {:?}",
            enabled_jails(&conf)
        );
        assert_eq!(
            managed_defaults_path(),
            "/etc/fail2ban/jail.d/skiff-defaults.conf"
        );
    }

    #[test]
    fn residual_jails_only_reports_requested_but_still_running() {
        let running = vec![
            "sshd".to_string(),
            "skiff-ftp".to_string(),
            "pure-ftpd".to_string(),
        ];
        assert_eq!(
            residual_jails(&running, MANAGED_DEFAULTS_JAILS),
            vec!["sshd".to_string()]
        );
        assert!(residual_jails(&[], MANAGED_DEFAULTS_JAILS).is_empty());
        assert!(residual_jails(&["skiff-ftp".to_string()], MANAGED_DEFAULTS_JAILS).is_empty());
    }

    #[test]
    fn jail_conf_always_declares_filter() {
        // filter 与 jail 同名也必须显式写：fail2ban 的默认规则是「按 jail 名找 filter」，
        // 一旦有人改了 jail 名却沿用旧 filter，缺这一行就是整个服务起不来。
        let conf = jail_conf("ftp", "pure-ftpd", "21", "auto", (5, 600, 3600), None);
        assert!(conf.contains("[ftp]"), "{conf}");
        assert!(
            conf.contains("filter = pure-ftpd"),
            "必须落盘 filter: {conf}"
        );
        assert!(conf.contains("enabled = true"), "{conf}");
        assert!(conf.contains("port = 21"), "{conf}");
        assert!(!conf.contains("logpath"), "没传就不写: {conf}");

        // 同名时也写出来，不依赖 fail2ban 的隐式回退。
        let same = jail_conf("pure-ftpd", "pure-ftpd", "ftp", "auto", (3, 60, 120), None);
        assert!(same.contains("filter = pure-ftpd"), "{same}");

        // logpath 传了必须落盘：backend=auto 时它是 fail2ban 唯一的日志依据。
        let with_log = jail_conf(
            "pure-ftpd",
            "pure-ftpd",
            "21",
            "auto",
            (5, 600, 3600),
            Some("/var/log/pure-ftpd/transfer.log"),
        );
        assert!(
            with_log.contains("logpath = /var/log/pure-ftpd/transfer.log"),
            "{with_log}"
        );

        // 写出来的受管文件必须能被自己的 enabled_jails 认成「启用」。
        assert_eq!(enabled_jails(&conf), vec!["ftp".to_string()]);
    }

    #[test]
    fn backend_whitelist_rejects_unknown_values() {
        // fail2ban-client -t 对未知 backend 是静默接受，只能在这里挡。
        for ok in ["auto", "systemd", "polling", "gamin", "pyinotify"] {
            assert!(valid_backend(ok), "{ok} 应被接受");
        }
        for bad in ["nosuchbackend", "", "SYSTEMD", "systemd "] {
            assert!(!valid_backend(bad), "{bad:?} 应被拒");
        }
    }

    #[test]
    fn f2b_names_reject_path_separators() {
        for ok in ["ftp", "pure-ftpd", "skiff.ftp", "a_b"] {
            assert!(valid_f2b_name(ok), "{ok} 应合法");
        }
        for bad in [
            "",
            "../x",
            "a/b",
            "a b",
            "a\nb",
            "[x]",
            "a".repeat(65).as_str(),
        ] {
            assert!(!valid_f2b_name(bad), "{bad:?} 应被拒");
        }
    }
}
