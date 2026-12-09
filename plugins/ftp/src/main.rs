//! `com.skiff.ftp`：按站点创建 pure-ftpd 虚拟账号，并提供服务配置面板。
//!
//! **纯插件实现**（零内核 ftp 宿主命令编排）：所有写操作（install / uninstall /
//! account.* / service.configure / service.restart）经内核 exec 能力面
//! (`host_exec_full`) 提交，任务中心自动有运行记录，取消与过程日志由 exec
//! 能力面提供。
//!
//! 内核 ftp 能力面**只留只读查询**：站点快照（`sites.list`）、账号库读取
//! （`accounts.list`）、运行状态探测（`status`）。插件侧写操作需要的站点快照
//! 通过 `ftp_call("sites.list")` 拿（插件无 DB 访问权）。
//!
//! 密码/私钥经 exec 的 stdin 通道投递，不入 argv、审计或作业日志。账号列表
//! 由内核读 pure-pw 用户库返回，插件保持无状态，重装后仍能看到既有账号。
//!
//! **fail2ban 不再由 FTP 安装或配置**：启用登录防护是可选能力，经 interop
//! 调用独立防火墙插件 `com.skiff.firewall` 的 `fail2ban.*` 接口。

use serde_json::{json, Value};
use skiff_plugin_common::{self as common, exec_any, exec_ok};
use skiff_sdk::{Plugin, RpcError};

mod account;
mod account_ops;
mod account_view;
mod config;
mod install;
mod protection;
mod sites;
mod status;

use account::*;
use account_ops::*;
use account_view::*;
use config::*;
use install::*;
use protection::*;
use sites::*;
use status::*;

// ─────────────────── FTP 常量（插件侧自管，不依赖内核 crate） ───────────────────
#[allow(dead_code)]
const PASSWD_FILE: &str = "/etc/pure-ftpd/pureftpd.passwd";
const PDB_FILE: &str = "/etc/pure-ftpd/pureftpd.pdb";
const CONF_DIR: &str = "/etc/pure-ftpd/conf";
const AUTH_DIR: &str = "/etc/pure-ftpd/auth";
const AUTH_DB_LINK: &str = "../conf/PureDB";
const SERVICE: &str = "pure-ftpd";
const UMASK: &str = "113 002"; // 文件 0664 / 目录 2775
#[allow(dead_code)]
const PURE_PW_A: &str = "/usr/bin/pure-pw";
#[allow(dead_code)]
const PURE_PW_B: &str = "/usr/sbin/pure-pw";

/// 独立防火墙插件 id：fail2ban 的唯一管理方。
const FIREWALL_PLUGIN: &str = "com.skiff.firewall";
/// FTP 登录防护使用的 jail 名；与防火墙插件页面的默认值一致。
const PROTECTION_JAIL: &str = "pure-ftpd";

fn main() {
    let plugin = match Plugin::from_env() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("启动失败: {e}");
            std::process::exit(1);
        }
    };
    let p = plugin.clone();
    if let Err(e) = plugin.serve(move |method, params| match method {
        "status" => status(&p),
        "install" => install(&p),
        "uninstall" => uninstall(&p, normalize_params("uninstall", params)),
        "sites" => sites(&p),
        "accounts" => accounts(&p),
        "create" => create(&p, normalize_params("create", params)),
        "password" => password(&p, normalize_params("password", params)),
        "delete" => delete(&p, normalize_params("delete", params)),
        "toggle" => toggle(&p, normalize_params("toggle", params)),
        "restart" => restart(&p),
        "config" => config(&p),
        "config.save" | "save_config" => save_config(&p, normalize_params("config.save", params)),
        // 可选登录防护：真正的 fail2ban 管理在防火墙插件，这里只做转发与状态拼装。
        "protection" | "protection.status" => protection(&p),
        "protection.enable" => protection_enable(&p),
        "protection.disable" => protection_disable(&p),
        "protection.banned" => protection_banned(&p, params),
        "protection.unban" => protection_unban(&p, params),
        other => Err(RpcError::method_not_found(other)),
    }) {
        eprintln!("服务异常退出: {e}");
        std::process::exit(1);
    }
}

/// schema 表单值都是字符串：写入口按方法归一化类型，密码保持原样。
fn normalize_params(method: &str, params: Value) -> Value {
    let Some(mut obj) = params.as_object().cloned() else {
        return params;
    };
    match method {
        "config.save" | "save_config" => {
            for key in [
                "listen_port",
                "passive_port_start",
                "passive_port_end",
                "max_clients",
                "max_per_ip",
            ] {
                if let Some(Value::String(text)) = obj.get(key) {
                    if let Ok(n) = text.trim().parse::<u64>() {
                        obj.insert(key.to_string(), json!(n));
                    }
                }
            }
            // 空字符串表示「清除证书路径」，必须转成 null 发给内核，不能当未填写丢弃。
            for key in ["tls_cert_path", "tls_key_path"] {
                if obj
                    .get(key)
                    .and_then(Value::as_str)
                    .is_some_and(|s| s.trim().is_empty())
                {
                    obj.insert(key.to_string(), Value::Null);
                }
            }
            obj.retain(|key, v| {
                matches!(key.as_str(), "tls_cert_path" | "tls_key_path")
                    || !v.as_str().is_some_and(|s| s.trim().is_empty())
            });
        }
        "uninstall" => {
            for key in ["remove_accounts", "remove_package"] {
                if let Some(Value::String(text)) = obj.get(key) {
                    obj.insert(
                        key.to_string(),
                        json!(matches!(text.trim(), "true" | "1" | "on")),
                    );
                }
            }
        }
        "toggle" => {
            if let Some(Value::String(text)) = obj.get("enabled") {
                obj.insert(
                    "enabled".to_string(),
                    json!(matches!(text.trim(), "true" | "1" | "on")),
                );
            }
        }
        _ => {
            for key in ["site", "account", "login"] {
                if let Some(Value::String(text)) = obj.get(key) {
                    obj.insert(key.to_string(), json!(text.trim()));
                }
            }
        }
    }
    Value::Object(obj)
}

// ─────────────────── exec 编排辅助函数 ───────────────────
//
// `exec_ok` / `exec_any` 的响应解读在 `skiff-plugin-common`（单一来源）。

/// 探测 pure-pw 路径：优先 /usr/bin，fallback /usr/sbin。
#[allow(dead_code)]
fn pure_pw_path(p: &Plugin) -> Result<&'static str, RpcError> {
    match p.host_exec_full(PURE_PW_A, &["--help"], None, Some(30)) {
        Ok(v) if v.get("success").and_then(Value::as_bool) == Some(true) => Ok(PURE_PW_A),
        _ => Ok(PURE_PW_B),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn form_values_are_normalized() {
        let v = normalize_params(
            "config.save",
            json!({
                "listen_port": "2121",
                "passive_port_start": "30100",
                "passive_port_end": "30500",
                "max_clients": "50",
                "max_per_ip": "5",
                "tls_mode": "required",
                "tls_cert_path": "",
                "tls_key_path": "",
            }),
        );
        assert_eq!(v["listen_port"], json!(2121));
        assert_eq!(v["max_per_ip"], json!(5));
        assert_eq!(v["tls_cert_path"], Value::Null);
        assert_eq!(v["tls_key_path"], Value::Null);

        let v = normalize_params(
            "uninstall",
            json!({ "remove_accounts": "true", "remove_package": "false" }),
        );
        assert_eq!(v["remove_accounts"], json!(true));
        assert_eq!(v["remove_package"], json!(false));

        // 密码不 trim；站点与账号名去首尾空白。
        let v = normalize_params(
            "create",
            json!({ "site": " a.example ", "account": " deploy ", "password": " p w " }),
        );
        assert_eq!(v["site"], json!("a.example"));
        assert_eq!(v["account"], json!("deploy"));
        assert_eq!(v["password"], json!(" p w "));

        let v = normalize_params("toggle", json!({ "login": "deploy", "enabled": "1" }));
        assert_eq!(v["enabled"], json!(true));
    }

    #[test]
    fn status_gets_display_fields() {
        let st = decorate_status(json!({
            "installed": true,
            "running": true,
            "listening": true,
            "listen_port": 21,
            "passive_port_start": 30000,
            "passive_port_end": 30100,
            "max_clients": 30,
            "max_per_ip": 3,
            "tls_mode": "optional",
            "accounts": 2,
            "accounts_enabled": 1,
            "accounts_disabled": 1,
            "passwd_file": "/etc/pure-ftpd/pureftpd.passwd",
        }));
        assert_eq!(st["state_text"], json!("运行中"));
        assert_eq!(st["passive_text"], json!("30000–30100"));
        assert_eq!(st["tls_text"], json!("显式 TLS（可选）"));
        assert_eq!(st["accounts_text"], json!("2（启用 1 / 禁用 1）"));
        assert_eq!(st["detail_rows"].as_array().unwrap().len(), 13);
        // 原始字段保留。
        assert_eq!(st["listen_port"], json!(21));
    }

    #[test]
    fn sites_and_accounts_get_options() {
        let sites = decorate_sites(json!({
            "sites": [
                { "domain": "a.example", "php": true, "supported": true },
                { "domain": "b.example", "php": false, "supported": false, "reason": "无 index 目录" },
            ]
        }));
        assert_eq!(sites["options"][0]["title"], json!("a.example（PHP）"));
        assert_eq!(sites["options"].as_array().unwrap().len(), 1);
        assert_eq!(
            sites["unsupported_note"],
            json!("未开放：b.example：无 index 目录")
        );

        let accounts = decorate_accounts(json!({
            "accounts": [{
                "site": "a.example",
                "login": "deploy",
                "uid": 82,
                "gid": 82,
                "home": "/sites/a/index/./",
                "enabled": false,
            }]
        }));
        let row = &accounts["accounts"][0];
        assert_eq!(row["home_text"], json!("/sites/a/index"));
        assert_eq!(row["cred_text"], json!("82:82"));
        assert_eq!(row["status_text"], json!("已禁用"));
        assert_eq!(row["toggle_text"], json!("启用"));
        assert_eq!(row["toggle_enabled"], json!(true));
        assert_eq!(row["last_text"], json!("不可得"));
        assert_eq!(accounts["login_options"][0]["value"], json!("deploy"));
    }

    #[test]
    fn protection_states() {
        let p = decorate_protection(json!({
            "available": true, "enabled": false, "installed": true, "running": true,
            "jail": "pure-ftpd", "jails": [],
        }));
        assert_eq!(p["state_text"], json!("未启用（fail2ban 已安装）"));
        assert_eq!(p["toggle_text"], json!("开启登录防护"));

        let p = decorate_protection(json!({
            "available": false, "reason": "未安装防火墙插件",
        }));
        assert_eq!(p["state_text"], json!("不可用"));
        assert_eq!(p["reason_text"], json!("未安装防火墙插件"));

        let banned = decorate_banned(json!({ "banned": ["1.2.3.4"] }), "pure-ftpd", true);
        assert_eq!(banned["items"][0]["ip"], json!("1.2.3.4"));
        assert_eq!(banned["empty"], json!(false));
    }

    #[test]
    fn account_names_are_strict() {
        assert!(valid_account_name("deploy"));
        assert!(valid_account_name("ci-1_x"));
        assert!(!valid_account_name(""));
        assert!(!valid_account_name("-bad"));
        assert!(!valid_account_name("has space"));
        assert!(!valid_account_name("a/b"));
        assert!(!valid_account_name(&"x".repeat(33)));
    }

    #[test]
    fn passwords_reject_control_chars() {
        assert!(valid_password("12345678"));
        assert!(valid_password("correct horse battery staple"));
        assert!(!valid_password("short"));
        assert!(!valid_password("bad\npass"));
        assert!(!valid_password("bad\0pass"));
        assert!(!valid_password(&"x".repeat(129)));
    }

    #[test]
    fn login_names_are_stable_and_collision_aware() {
        let l1 = ftp_login("a.b", "deploy");
        assert_eq!(l1, ftp_login("a.b", "deploy"));
        assert!(l1.starts_with("skiff_a-b_"));
        assert!(l1.ends_with("_deploy"));
        assert_ne!(l1, ftp_login("a-b", "deploy"));
        assert!(ftp_login("very-long-domain-name.example.com", "deploy").len() <= 64);
    }
}
