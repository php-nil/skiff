//! realm 插件壳（M2 exec 嵌套，设计见 `docs/plugin/PLUGIN_SERVICE_DESIGN.md` §4）。
//!
//! supervisor 固定拉起 `bin/<arch>/plugin`（本程序）。它不做任何 RPC：
//! 读内核代管配置（spawn 时落盘的 `$SKIFF_PLUGIN_DATA_DIR/config.json`），
//! 校验并渲染 `realm.toml`，随后 `exec` 包内同目录的 `realm` 静态二进制。
//! 进程镜像被整体替换，内核跟踪的 PID 就是最终监听端口的 realm 进程；
//! 启动失败的原因走 stderr，由内核采集进 journald 并带进拉起错误。
//!
//! `exec_replace` 插件没有 /healthz 探测：内核只看进程在静置窗口内是否退出。
//! 配置**非法**时立即退出（非 0），让内核在 1s 静置窗内判失败；
//! 未配置（缺 `endpoints` 或空数组）时保持空闲常驻，等待配置写入后由看门狗
//! 重启生效——避免「装好即 error、改配置也拉不起来」的熔断死锁。

use std::path::PathBuf;
#[cfg(unix)]
use std::process::Command;
use std::time::Duration;

fn main() {
    if let Err(e) = run() {
        eprintln!("realm 壳启动失败: {e}");
        std::process::exit(1);
    }
}

fn run() -> Result<(), String> {
    let data_dir = std::env::var_os("SKIFF_PLUGIN_DATA_DIR")
        .map(PathBuf::from)
        .ok_or("缺少 SKIFF_PLUGIN_DATA_DIR（应由内核 supervisor 注入）")?;
    let raw = std::fs::read_to_string(data_dir.join("config.json"))
        .map_err(|e| format!("读取 config.json 失败: {e}"))?;
    let endpoints = parse_endpoints(&raw)?;
    if endpoints.is_empty() {
        eprintln!("realm 未配置转发规则，保持空闲；写入 endpoints 后内核看门狗会重启生效");
        loop {
            std::thread::sleep(Duration::from_secs(3600));
        }
    }
    let text = render_realm_toml(&endpoints);
    std::fs::write(data_dir.join("realm.toml"), text)
        .map_err(|e| format!("写 realm.toml 失败: {e}"))?;

    let realm_bin = std::env::current_exe()
        .map_err(|e| format!("定位自身失败: {e}"))?
        .parent()
        .ok_or("无法定位 realm（可执行文件无父目录）")?
        .join("realm");
    if !realm_bin.is_file() {
        return Err(format!("包内缺少 realm 二进制: {}", realm_bin.display()));
    }
    exec_realm(&realm_bin, &data_dir.join("realm.toml"))
}

/// `exec` 替换进程镜像；正常情况下本函数永不返回。
/// 非 unix（Windows 开发机构建）没有 exec 语义，直接报错——realm 只在 Linux 交付。
#[cfg(unix)]
fn exec_realm(bin: &std::path::Path, config: &std::path::Path) -> Result<(), String> {
    use std::os::unix::process::CommandExt as _;
    let err = Command::new(bin).arg("-c").arg(config).exec();
    Err(format!("exec realm 失败: {err}"))
}

#[cfg(not(unix))]
fn exec_realm(_bin: &std::path::Path, _config: &std::path::Path) -> Result<(), String> {
    Err("realm 只支持 Linux 宿主（Windows 构建仅供编译门禁）".into())
}

/// 一条转发规则：`{"listen":"0.0.0.0:10022","remote":"10.0.0.8:22"}`。
#[derive(Debug, PartialEq)]
struct Endpoint {
    listen: String,
    remote: String,
}

/// 解析内核代管配置（config.json）里的 `endpoints`。
///
/// config_schema 的 `text` 字段在 config.json 里是 **JSON 数组字符串**：
/// `{"endpoints": "[{\"listen\":\"...\",\"remote\":\"...\"}]"}`。
/// 缺字段 / 空字符串 / 空数组表示「尚未配置」，返回空列表由 `run` 保持空闲；
/// 非字符串、非法 JSON、listen/remote 为空仍立即报错——非法配置不能静默吞掉。
fn parse_endpoints(config_json: &str) -> Result<Vec<Endpoint>, String> {
    let cfg: serde_json::Value =
        serde_json::from_str(config_json).map_err(|e| format!("config.json 不是合法 JSON: {e}"))?;
    let Some(raw) = cfg.get("endpoints") else {
        return Ok(Vec::new());
    };
    let raw = raw
        .as_str()
        .ok_or("endpoints 必须是 JSON 数组字符串（config_schema type=text）")?;
    if raw.trim().is_empty() {
        return Ok(Vec::new());
    }
    let list: serde_json::Value =
        serde_json::from_str(raw).map_err(|e| format!("endpoints 不是合法 JSON: {e}"))?;
    let list = list.as_array().ok_or("endpoints 必须是 JSON 数组")?;
    if list.is_empty() {
        return Ok(Vec::new());
    }

    let mut out = Vec::with_capacity(list.len());
    for item in list {
        let listen = item
            .get("listen")
            .and_then(|v| v.as_str())
            .map(str::trim)
            .unwrap_or("")
            .to_string();
        let remote = item
            .get("remote")
            .and_then(|v| v.as_str())
            .map(str::trim)
            .unwrap_or("")
            .to_string();
        if listen.is_empty() || remote.is_empty() {
            return Err("每条 endpoint 的 listen/remote 均不能为空".into());
        }
        out.push(Endpoint { listen, remote });
    }
    Ok(out)
}

/// 渲染 realm 配置。只用 realm 文档的核心字段 `listen`/`remote`（TOML 字符串
/// 转义后写入），日志收敛到 warn 避免高频转发刷爆 journald。
fn render_realm_toml(endpoints: &[Endpoint]) -> String {
    let escape = |s: &str| s.replace('\\', "\\\\").replace('"', "\\\"");
    let mut out = String::from("[log]\nlevel = \"warn\"\n");
    for ep in endpoints {
        out.push_str(&format!(
            "\n[[endpoints]]\nlisten = \"{}\"\nremote = \"{}\"\n",
            escape(&ep.listen),
            escape(&ep.remote)
        ));
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cfg(endpoints: &str) -> String {
        // 与内核落盘格式一致：text 字段的值是 JSON 数组字符串。
        serde_json::json!({ "endpoints": endpoints }).to_string()
    }

    #[test]
    fn parses_endpoints_from_kernel_config() {
        let raw = cfg(r#"[{"listen":"0.0.0.0:10022","remote":"10.0.0.8:22"}]"#);
        let eps = parse_endpoints(&raw).unwrap();
        assert_eq!(
            eps,
            vec![Endpoint {
                listen: "0.0.0.0:10022".into(),
                remote: "10.0.0.8:22".into()
            }]
        );
    }

    #[test]
    fn missing_or_empty_config_is_idle() {
        // 首次安装 config.json 是 `{}`：未配置，不是错误。
        assert!(parse_endpoints("{}").unwrap().is_empty());
        // 用户保存了空值 / 空数组：同样视为未配置。
        assert!(parse_endpoints(&cfg("")).unwrap().is_empty());
        assert!(parse_endpoints(&cfg("   ")).unwrap().is_empty());
        assert!(parse_endpoints(&cfg("[]")).unwrap().is_empty());
    }

    #[test]
    fn rejects_non_string_invalid_and_blank_fields() {
        // endpoints 不是字符串
        let raw = serde_json::json!({ "endpoints": 3 }).to_string();
        assert!(parse_endpoints(&raw).is_err());
        // 字符串不是合法 JSON
        assert!(parse_endpoints(&cfg("not-json")).is_err());
        // listen/remote 为空
        let raw = cfg(r#"[{"listen":"","remote":"x:1"}]"#);
        assert!(parse_endpoints(&raw).is_err());
        let raw = cfg(r#"[{"listen":"  ","remote":"x:1"}]"#);
        assert!(parse_endpoints(&raw).is_err());
        // 值两端空白被修剪
        let raw = cfg(r#"[{"listen":" 0.0.0.0:53 ","remote":" 10.0.0.8:53 "}]"#);
        assert_eq!(parse_endpoints(&raw).unwrap()[0].listen, "0.0.0.0:53");
    }

    #[test]
    fn renders_toml_with_escaping() {
        let eps = vec![Endpoint {
            listen: "0.0.0.0:10022".into(),
            remote: "host\"x\\y:22".into(),
        }];
        let text = render_realm_toml(&eps);
        assert!(text.contains("[log]"), "{text}");
        assert!(text.contains("remote = \"host\\\"x\\\\y:22\""), "{text}");
    }
}
