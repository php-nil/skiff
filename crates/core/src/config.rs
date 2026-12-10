//! 配置：环境变量 > `/etc/skiff/config.toml` > 内置默认（§5.2）。

use std::net::SocketAddr;
use std::path::PathBuf;

use anyhow::{bail, Context, Result};
use skiff_docker::{Form, Tier};
use skiff_model::Cidr;

// 文件结构的唯一定义在写入端（`skiff-app`）：加载与落盘前的语义复验共用同一份类型，
// 避免「写进去合法、启动解析失败」的漂移。
pub use skiff_app::panel_settings::{CatalogFile, FileConfig};

#[derive(Debug, Clone)]
pub struct Config {
    pub listen: SocketAddr,
    pub data_dir: PathBuf,
    pub web_root: PathBuf,
    pub run_dir: PathBuf,
    pub config_path: PathBuf,
    pub docker_socket: String,
    pub form: Form,
    pub tier: Tier,
    pub tls_cert: Option<PathBuf>,
    pub tls_key: Option<PathBuf>,
    /// `Some(true/false)` 为显式开关；`None` 表示旧配置的自动推断。
    pub tls_enabled: Option<bool>,
    pub allow_insecure_http: bool,
    /// 安全入口前缀（配置文件/环境变量显式值；`None` 时用数据库值）。
    pub entry_prefix: Option<String>,
    pub allow_unsigned: bool,
    pub allow_reduced_sandbox: bool,
    pub trusted_proxies: Vec<Cidr>,
    pub authorized_roots: Vec<PathBuf>,
    pub external_url: Option<String>,
    pub login_concurrency: usize,
    /// 回收站保留天数（默认 30，范围 1–365）。
    pub trash_retention_days: u32,
    /// 首启管理员是否强制首次登录改密。默认 false，可用配置/环境变量/CLI 显式开启。
    /// 只影响**新建**管理员；已有账号一律不动。
    pub require_initial_password_change: bool,
    /// 单个 PHP 扩展安装/卸载一次 `docker exec` 的硬超时（默认 30 分钟）。
    pub ext_exec_timeout: std::time::Duration,
    /// 批量扩展脚本的硬超时（默认 60 分钟）。
    pub ext_batch_timeout: std::time::Duration,
    /// 商店目录只读接入（默认关闭）。
    pub catalog: skiff_app::catalog::CatalogSettings,
    /// 由 main 计算：无 TLS 的 loopback 开发模式
    pub dev_http: bool,
    /// 由 main 计算：非 loopback 明文，但显式确认了「可信反代已终止 TLS」
    pub plaintext_behind_proxy: bool,
    /// 由 main 计算：本次进程是否真正用 TLS 监听（显式关闭时即使配了证书也为 false）。
    pub tls_active: bool,
}

impl Config {
    pub fn load(config_path: Option<PathBuf>, dev_flag: bool) -> Result<Config> {
        let config_path = config_path
            .or_else(|| std::env::var_os("SKIFF_CONFIG").map(PathBuf::from))
            .unwrap_or_else(default_config_path);

        let file = if config_path.exists() {
            let text = std::fs::read_to_string(&config_path)
                .with_context(|| format!("读取配置文件失败: {}", config_path.display()))?;
            toml::from_str::<FileConfig>(&text)
                .with_context(|| format!("解析配置文件失败: {}", config_path.display()))?
        } else {
            FileConfig::default()
        };

        let listen_str = env_str("SKIFF_LISTEN")
            .or(file.listen.clone())
            .unwrap_or_else(|| "127.0.0.1:18080".to_string());
        let listen: SocketAddr = listen_str
            .parse()
            .with_context(|| format!("监听地址非法: {listen_str}"))?;

        let data_dir = env_str("SKIFF_DATA_DIR")
            .map(PathBuf::from)
            .or(file.data_dir.clone())
            .unwrap_or_else(default_data_dir);
        let web_root = env_str("SKIFF_WEB_ROOT")
            .map(PathBuf::from)
            .or(file.web_root.clone())
            .unwrap_or_else(default_web_root);
        let run_dir = env_str("SKIFF_RUN_DIR")
            .map(PathBuf::from)
            .or(file.run_dir.clone())
            .unwrap_or_else(default_run_dir);

        let docker_socket = env_str("SKIFF_DOCKER_SOCKET")
            .or(file.docker_socket.clone())
            .unwrap_or_else(|| "/var/run/docker.sock".to_string());

        // 形态字符串只认 model 里的那张表，避免配置文件、CLI、UI 各写一套拼法
        let form_raw = env_str("SKIFF_FORM")
            .or(file.form.clone())
            .unwrap_or_else(|| "native".into());
        let form = Form::parse(&form_raw)
            .ok_or_else(|| anyhow::anyhow!("form 只支持 native 或 docker: {form_raw}"))?;
        let tier = match env_str("SKIFF_DOCKER_TIER")
            .or(file.docker_tier.clone())
            .unwrap_or_else(|| "lifecycle".into())
            .as_str()
        {
            "basic" => Tier::Basic,
            "lifecycle" => Tier::Lifecycle,
            other => bail!("docker_tier 只支持 basic 或 lifecycle: {other}"),
        };

        let bool_env = |key: &str, fallback: bool| -> bool {
            match std::env::var(key) {
                Ok(v) => matches!(v.as_str(), "1" | "true" | "TRUE" | "yes"),
                Err(_) => fallback,
            }
        };

        let allow_insecure_http = bool_env(
            "SKIFF_ALLOW_INSECURE_HTTP",
            file.allow_insecure_http.unwrap_or(false) || dev_flag,
        );
        let allow_unsigned = bool_env("SKIFF_ALLOW_UNSIGNED", file.allow_unsigned.unwrap_or(false));
        let allow_reduced_sandbox = bool_env(
            "SKIFF_ALLOW_REDUCED_SANDBOX",
            file.allow_reduced_sandbox.unwrap_or(false),
        );
        // 默认关闭：初始口令可直接登录。需要「首登强制改密」时显式开启。
        let require_initial_password_change = bool_env(
            "SKIFF_REQUIRE_INITIAL_PASSWORD_CHANGE",
            file.require_initial_password_change.unwrap_or(false),
        );

        let trusted_proxies_raw: Vec<String> = env_str("SKIFF_TRUSTED_PROXIES")
            .map(|s| {
                s.split(',')
                    .map(|x| x.trim().to_string())
                    .filter(|x| !x.is_empty())
                    .collect()
            })
            .or(file.trusted_proxies.clone())
            .unwrap_or_default();
        // 非法 CIDR 直接拒绝启动（不再 warn 后丢弃：悄悄丢弃会把白名单变窄，
        // 反代真实 IP 判定在运行期出错且极难定位）
        let trusted_proxies = parse_trusted_proxies(&trusted_proxies_raw)?;

        let authorized_roots = env_str("SKIFF_AUTHORIZED_ROOTS")
            .map(|s| {
                s.split(',')
                    .map(|x| PathBuf::from(x.trim()))
                    .collect::<Vec<_>>()
            })
            .or(file.authorized_roots.clone())
            .unwrap_or_default();

        let tls_cert = env_str("SKIFF_TLS_CERT")
            .map(PathBuf::from)
            .or(file.tls_cert.clone());
        let tls_key = env_str("SKIFF_TLS_KEY")
            .map(PathBuf::from)
            .or(file.tls_key.clone());
        let tls_enabled = match env_str("SKIFF_TLS_ENABLED") {
            Some(v) => Some(parse_bool_word("SKIFF_TLS_ENABLED", &v)?),
            None => file.tls_enabled,
        };
        let entry_prefix = env_str("SKIFF_ENTRY_PREFIX")
            .or(file.entry_prefix.clone())
            .or_else(|| {
                // CLI 和 daemon 共用 DB 里持久化的 prefix（bootstrap 会 get_or_init）。
                // config.toml 可能注释掉 entry_prefix（部署时的常见状态），
                // 这里 fallback 读 DB 让 CLI plugin rpc 能拼对 URL。
                let db_path = data_dir.join("skiff.db");
                skiff_store::Db::open(&db_path)
                    .ok()
                    .and_then(|db| db.get_setting("entry_prefix").ok().flatten())
            });

        let external_url = env_str("SKIFF_EXTERNAL_URL").or(file.external_url.clone());
        let login_concurrency = file.login_concurrency.unwrap_or(2).max(1);
        let trash_retention_days = match env_str("SKIFF_TRASH_RETENTION_DAYS") {
            Some(v) => v
                .parse::<u32>()
                .with_context(|| format!("SKIFF_TRASH_RETENTION_DAYS 非法: {v}"))?
                .clamp(1, 365),
            None => file.trash_retention_days.unwrap_or(30).clamp(1, 365),
        };

        // 扩展安装的 docker exec 硬超时：默认单扩展 15 分钟、批量 30 分钟。
        // 做成可配置只为让超时失败路径可在测试机上用秒级超时验证，不改变生产默认值。
        let timeout_secs = |env_key: &str, file_val: Option<u64>, default: u64| -> Result<u64> {
            let raw = match env_str(env_key) {
                Some(v) => v
                    .parse::<u64>()
                    .with_context(|| format!("{env_key} 非法: {v}"))?,
                None => file_val.unwrap_or(default),
            };
            if raw == 0 {
                bail!("{env_key}/配置文件中的扩展超时必须大于 0 秒");
            }
            Ok(raw.min(24 * 3600))
        };
        let ext_exec_timeout = std::time::Duration::from_secs(timeout_secs(
            "SKIFF_EXT_EXEC_TIMEOUT_SECS",
            file.ext_exec_timeout_secs,
            15 * 60,
        )?);
        let ext_batch_timeout = std::time::Duration::from_secs(timeout_secs(
            "SKIFF_EXT_BATCH_TIMEOUT_SECS",
            file.ext_batch_timeout_secs,
            30 * 60,
        )?);

        // 商店目录（Skiff-server P1）：默认关闭；开启后只做只读拉取。
        let catalog_file = file.catalog.clone().unwrap_or_default();
        let catalog = build_catalog_settings(&catalog_file)?;

        Ok(Config {
            listen,
            data_dir,
            web_root,
            run_dir,
            config_path,
            docker_socket,
            form,
            tier,
            tls_cert,
            tls_key,
            tls_enabled,
            allow_insecure_http,
            entry_prefix,
            allow_unsigned,
            allow_reduced_sandbox,
            trusted_proxies,
            authorized_roots,
            external_url,
            login_concurrency,
            trash_retention_days,
            require_initial_password_change,
            ext_exec_timeout,
            ext_batch_timeout,
            catalog,
            dev_http: false,
            plaintext_behind_proxy: false,
            tls_active: false,
        })
    }

    /// 启动前校验（§6.2）：三态 TLS 与入口前缀。
    ///
    /// - `tls_enabled = true`：必须同时配置证书与私钥，缺失时报可读错误；
    /// - `tls_enabled = false`：显式直接明文监听（局域网直连），Cookie 降级为
    ///   `skiff_dev_session`（无 `__Host-`/`Secure`），启动日志另打警告；
    /// - 未写 `tls_enabled`：保留旧行为——有证书走 TLS；否则只允许 loopback 调试
    ///   或「非 loopback + allow_insecure_http + 非空 trusted_proxies」的可信反代形态。
    pub fn validate(&mut self) -> Result<()> {
        self.validate_tls()?;
        // 未签名渠道只能作为开发期便利：生产形态（TLS 或可信反代终止 TLS）一律拒绝，
        // 否则「验签」这道门就可以被一行配置绕过。
        if self.catalog.allow_unsigned && !self.dev_http {
            bail!(
                "catalog.allow_unsigned = true 只允许在开发模式（--dev / loopback 明文 / \
                 tls_enabled = false 的调试形态）下开启：未签名渠道在生产形态必须拒绝"
            );
        }
        Ok(())
    }

    fn validate_tls(&mut self) -> Result<()> {
        if let Some(prefix) = self.entry_prefix.as_deref() {
            skiff_app::panel_settings::validate_entry_prefix(prefix)
                .map_err(|e| anyhow::anyhow!("entry_prefix 非法: {e}"))?;
        }

        // 显式关闭 TLS：不看证书/反代白名单，直接监听明文；Cookie 必须同步降级，
        // 否则浏览器在 HTTP 下会丢弃 `__Host-` + Secure 的会话 Cookie。
        if self.tls_enabled == Some(false) {
            self.dev_http = true;
            self.plaintext_behind_proxy = false;
            self.tls_active = false;
            return Ok(());
        }

        let has_tls = self.tls_cert.is_some() && self.tls_key.is_some();
        if self.tls_enabled == Some(true) && !has_tls {
            bail!(
                "已启用 TLS（tls_enabled = true），但 tls_cert / tls_key 未同时配置：\
                 请补齐证书与私钥路径；若要直接监听明文 HTTP，请显式设 tls_enabled = false"
            );
        }
        if self.tls_cert.is_some() != self.tls_key.is_some() {
            bail!("tls_cert 与 tls_key 必须同时配置");
        }
        let loopback = self.listen.ip().is_loopback();
        if has_tls {
            for p in [
                self.tls_cert.as_ref().unwrap(),
                self.tls_key.as_ref().unwrap(),
            ] {
                if !p.exists() {
                    bail!("TLS 文件不存在: {}", p.display());
                }
            }
            self.dev_http = false;
            self.tls_active = true;
            return Ok(());
        }
        if loopback {
            if !self.allow_insecure_http {
                bail!(
                    "未配置 TLS：loopback 调试请显式加 --dev 或 allow_insecure_http = true（§6.2）；\
                     局域网/远程直连请设 tls_enabled = false，或配置 tls_cert/tls_key"
                );
            }
            self.dev_http = true;
            return Ok(());
        }
        // 非 loopback 的兼容形态：可信反代终止 TLS
        if self.allow_insecure_http && !self.trusted_proxies.is_empty() {
            self.dev_http = false;
            self.plaintext_behind_proxy = true;
            return Ok(());
        }
        if self.allow_insecure_http {
            bail!(
                "监听 {} 为非 loopback 且未配置 TLS，且 trusted_proxies 为空。\
                 直接明文监听请设 tls_enabled = false（Cookie 会降级、仅限内网）；\
                 若 TLS 已由可信反代终止，请同时配置 trusted_proxies（CIDR 白名单）；\
                 否则请配置 tls_cert/tls_key。",
                self.listen
            );
        }
        bail!(
            "监听 {} 为非 loopback 且未配置 TLS：远程管理默认只接受 HTTPS。\
             直接明文监听请设 tls_enabled = false（仅限内网）；\
             请配置 tls_cert/tls_key，或在可信反代终止 TLS（allow_insecure_http = true + trusted_proxies）",
            self.listen
        )
    }

    /// `skiff health` 用的探测地址（0.0.0.0 → 127.0.0.1）。
    pub fn probe_addr(&self) -> SocketAddr {
        let ip = if self.listen.ip().is_unspecified() {
            "127.0.0.1".parse().unwrap()
        } else {
            self.listen.ip()
        };
        SocketAddr::new(ip, self.listen.port())
    }
}

fn env_str(key: &str) -> Option<String> {
    std::env::var(key).ok().filter(|v| !v.trim().is_empty())
}

/// 三态/布尔环境变量的可读解析；非法值直接拒绝启动，避免静默按 false 处理。
fn parse_bool_word(key: &str, raw: &str) -> Result<bool> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "1" | "true" | "yes" | "on" => Ok(true),
        "0" | "false" | "no" | "off" => Ok(false),
        other => bail!("{key} 只支持 true/false/on/off/1/0，实际: {other}"),
    }
}

/// 逐项解析可信代理 CIDR；非法项拒绝启动。
fn parse_trusted_proxies(items: &[String]) -> Result<Vec<Cidr>> {
    items
        .iter()
        .map(|s| {
            Cidr::parse(s).ok_or_else(|| {
                anyhow::anyhow!(
                    "trusted_proxies 含非法 CIDR 项: {s}（示例：172.18.0.0/16、10.0.0.1）"
                )
            })
        })
        .collect()
}

fn default_config_path() -> PathBuf {
    if cfg!(unix) {
        PathBuf::from("/etc/skiff/config.toml")
    } else {
        PathBuf::from("skiff-config.toml")
    }
}

fn default_data_dir() -> PathBuf {
    if cfg!(unix) {
        PathBuf::from("/www/skiff")
    } else {
        PathBuf::from("skiff-data")
    }
}

fn default_web_root() -> PathBuf {
    if cfg!(unix) {
        PathBuf::from("/www")
    } else {
        PathBuf::from("skiff-web")
    }
}

fn build_catalog_settings(file: &CatalogFile) -> Result<skiff_app::catalog::CatalogSettings> {
    // 出厂默认启用官方源（用户可在「设置 → 插件商店源」改镜像或关闭）。
    let enabled = env_bool("SKIFF_CATALOG_ENABLED", file.enabled.unwrap_or(true));
    let channel = env_str("SKIFF_CATALOG_CHANNEL")
        .or(file.channel.clone())
        .unwrap_or_else(|| "stable".into());
    if channel != "stable" && channel != "night" {
        bail!("catalog.channel 只支持 stable 或 night: {channel}");
    }
    let mirrors: Vec<String> = env_str("SKIFF_CATALOG_MIRRORS")
        .map(|s| {
            s.split(',')
                .map(|x| x.trim().to_string())
                .filter(|x| !x.is_empty())
                .collect()
        })
        .or(file.mirrors.clone())
        .unwrap_or_else(default_catalog_mirrors);
    for mirror in &mirrors {
        // 允许 http：信任来自签名 + 摘要 + 单调 seq，不来自传输层（§9 第 8 项）。
        // 这里只拦非法协议，避免把 ftp/file 之类的地址带进拉取链路。
        if !is_http_url(mirror) {
            bail!("catalog.mirrors 必须是 http:// 或 https:// 地址: {mirror}");
        }
    }
    // 出厂即内置官方公钥：`[catalog].public_key` 缺省时用 `verify::BUILTIN_PUBLIC_KEY`
    // 填满，装配出的 settings 里 `public_key` 就是**生效值**（结构体不再回落，
    // 这样「没有任何可信公钥」在类型上是可表达的、那条拒绝分支才测得到）。
    // 用户换自建源必须写自己的公钥，否则验签会按 key_id 不匹配拒绝。
    let public_key = env_str("SKIFF_CATALOG_PUBLIC_KEY")
        .or(file.public_key.clone())
        .or_else(|| skiff_app::catalog::verify::BUILTIN_PUBLIC_KEY.map(str::to_string));
    if let Some(raw) = &public_key {
        skiff_app::catalog::verify::parse_public_key(raw)
            .map_err(|e| anyhow::anyhow!("catalog.public_key 非法: {e}"))?;
    }
    let allow_unsigned = env_bool(
        "SKIFF_CATALOG_ALLOW_UNSIGNED",
        file.allow_unsigned.unwrap_or(false),
    );
    let timeout = match env_str("SKIFF_CATALOG_TIMEOUT_SECS") {
        Some(v) => v
            .parse::<u64>()
            .with_context(|| format!("SKIFF_CATALOG_TIMEOUT_SECS 非法: {v}"))?,
        None => file.timeout_secs.unwrap_or(10),
    };
    if timeout == 0 {
        bail!("catalog.timeout_secs 必须大于 0");
    }
    // 自定义 CA 根：空值 = 只用内置根（历史行为）。指定了就必须可加载——
    // 文件缺失/格式非法直接拒绝启动，不静默回退到内置根（否则内网镜像会在
    // 运行时以「证书不受信」失败，排查成本远高于启动即报错）。
    let ca_bundle = env_str("SKIFF_CATALOG_CA_BUNDLE")
        .map(PathBuf::from)
        .or_else(|| file.ca_bundle.clone());
    let extra_roots = match ca_bundle {
        Some(path) => skiff_app::catalog::fetch::load_ca_bundle(&path)
            .map_err(|e| anyhow::anyhow!("catalog.ca_bundle 非法: {e}"))?,
        None => Vec::new(),
    };
    Ok(skiff_app::catalog::CatalogSettings {
        enabled,
        channel,
        mirrors,
        public_key,
        allow_unsigned,
        timeout: std::time::Duration::from_secs(timeout.min(120)),
        extra_roots,
    })
}

/// 默认镜像 = 官方源（`deploy/mirror/` 的 v2 根文档）。
///
/// 常量只有一处定义（`skiff_app::catalog::OFFICIAL_MIRRORS`）：发布侧改官方地址时
/// 客户端默认值随之变化，不必再改一遍配置层。信任仍由签名 + 摘要 + `seq` 保证，
/// 与传输层是否加密无关（§15.5）。
fn default_catalog_mirrors() -> Vec<String> {
    skiff_app::catalog::OFFICIAL_MIRRORS
        .iter()
        .map(|m| (*m).to_string())
        .collect()
}

fn is_http_url(url: &str) -> bool {
    url.starts_with("http://") || url.starts_with("https://")
}

fn env_bool(key: &str, fallback: bool) -> bool {
    match std::env::var(key) {
        Ok(v) => matches!(v.as_str(), "1" | "true" | "TRUE" | "yes"),
        Err(_) => fallback,
    }
}

fn default_run_dir() -> PathBuf {
    if cfg!(unix) {
        PathBuf::from("/run/skiff")
    } else {
        PathBuf::from("skiff-run")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_remote_plaintext() {
        let mut c = Config {
            listen: "0.0.0.0:18080".parse().unwrap(),
            data_dir: PathBuf::from("d"),
            web_root: PathBuf::from("w"),
            run_dir: PathBuf::from("r"),
            config_path: PathBuf::from("c.toml"),
            docker_socket: "/var/run/docker.sock".into(),
            form: Form::Native,
            tier: Tier::Lifecycle,
            tls_cert: None,
            tls_key: None,
            tls_enabled: None,
            allow_insecure_http: true,
            entry_prefix: None,
            allow_unsigned: false,
            allow_reduced_sandbox: false,
            trusted_proxies: vec![],
            authorized_roots: vec![],
            external_url: None,
            login_concurrency: 2,
            trash_retention_days: 30,
            require_initial_password_change: false,
            ext_exec_timeout: std::time::Duration::from_secs(15 * 60),
            ext_batch_timeout: std::time::Duration::from_secs(30 * 60),
            catalog: Default::default(),
            dev_http: false,
            plaintext_behind_proxy: false,
            tls_active: false,
        };
        let e = c.validate().unwrap_err().to_string();
        // 只有 allow_insecure_http、没有可信反代白名单：必须拒绝，并说清差什么
        assert!(e.contains("trusted_proxies"), "{e}");
    }

    #[test]
    fn loopback_requires_explicit_dev_flag() {
        let mut c = Config {
            listen: "127.0.0.1:18080".parse().unwrap(),
            data_dir: PathBuf::from("d"),
            web_root: PathBuf::from("w"),
            run_dir: PathBuf::from("r"),
            config_path: PathBuf::from("c.toml"),
            docker_socket: "/var/run/docker.sock".into(),
            form: Form::Native,
            tier: Tier::Lifecycle,
            tls_cert: None,
            tls_key: None,
            tls_enabled: None,
            allow_insecure_http: false,
            entry_prefix: None,
            allow_unsigned: false,
            allow_reduced_sandbox: false,
            trusted_proxies: vec![],
            authorized_roots: vec![],
            external_url: None,
            login_concurrency: 2,
            trash_retention_days: 30,
            require_initial_password_change: false,
            ext_exec_timeout: std::time::Duration::from_secs(15 * 60),
            ext_batch_timeout: std::time::Duration::from_secs(30 * 60),
            catalog: Default::default(),
            dev_http: false,
            plaintext_behind_proxy: false,
            tls_active: false,
        };
        assert!(c.validate().is_err());
        c.allow_insecure_http = true;
        c.validate().unwrap();
        assert!(c.dev_http);
    }

    #[test]
    fn plaintext_requires_trusted_proxy_when_not_loopback() {
        let mut c = Config::load(None, false).unwrap();
        c.listen = "0.0.0.0:18080".parse().unwrap();
        c.tls_cert = None;
        c.tls_key = None;
        c.allow_insecure_http = true;
        c.trusted_proxies = vec![];
        // 只有 allow_insecure_http、没有可信反代 = 裸奔，拒绝
        assert!(c.validate().is_err());
        c.trusted_proxies = vec![Cidr::parse("172.18.0.0/16").unwrap()];
        c.validate().unwrap();
        assert!(c.plaintext_behind_proxy);
        assert!(!c.dev_http);
    }

    #[test]
    fn tls_enabled_without_cert_fails_readably() {
        let mut c = Config::load(None, false).unwrap();
        c.listen = "0.0.0.0:18080".parse().unwrap();
        c.tls_enabled = Some(true);
        c.tls_cert = None;
        c.tls_key = None;
        let e = c.validate().unwrap_err().to_string();
        assert!(e.contains("tls_enabled"), "{e}");
        assert!(e.contains("tls_cert"), "{e}");
    }

    #[test]
    fn tls_off_allows_lan_plaintext_and_downgrades_cookie() {
        // 关闭 TLS 直接监听局域网地址：必须允许启动，且 Cookie 走非 __Host- 形态。
        let mut c = Config::load(None, false).unwrap();
        c.listen = "0.0.0.0:18080".parse().unwrap();
        c.tls_enabled = Some(false);
        c.tls_cert = None;
        c.tls_key = None;
        c.allow_insecure_http = false;
        c.trusted_proxies = vec![];
        c.validate().unwrap();
        assert!(c.dev_http, "明文直连必须降级 Cookie");
        assert!(!c.plaintext_behind_proxy);
        assert_eq!(
            skiff_identity::session_cookie_name(c.dev_http),
            "skiff_dev_session"
        );
        // 反代形态仍使用 __Host- + Secure
        c.tls_enabled = None;
        c.allow_insecure_http = true;
        c.trusted_proxies = vec![Cidr::parse("172.18.0.0/16").unwrap()];
        c.dev_http = false;
        c.plaintext_behind_proxy = false;
        c.validate().unwrap();
        assert!(!c.dev_http);
        assert_eq!(
            skiff_identity::session_cookie_name(c.dev_http),
            "__Host-skiff_session"
        );
    }

    #[test]
    fn invalid_entry_prefix_fails_startup() {
        let mut c = Config::load(None, true).unwrap();
        c.entry_prefix = Some("api".into()); // 保留段 + 长度不足
        let e = c.validate().unwrap_err().to_string();
        assert!(e.contains("entry_prefix"), "{e}");
        c.entry_prefix = Some("abc12345".into());
        c.validate().unwrap();
    }

    #[test]
    fn invalid_trusted_proxy_cidr_fails_startup() {
        let e = parse_trusted_proxies(&["10.0.0.0/8".into(), "not-a-cidr".into()])
            .unwrap_err()
            .to_string();
        assert!(e.contains("not-a-cidr"), "{e}");
        assert!(parse_trusted_proxies(&["172.18.0.0/16".into()]).is_ok());
    }

    #[test]
    fn require_initial_password_change_defaults_off_and_can_be_enabled() {
        // 默认关闭：初始口令可直接登录，不强制首登改密。
        let c = Config::load(None, true).unwrap();
        assert!(!c.require_initial_password_change);

        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(&path, "require_initial_password_change = true\n").unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert!(c.require_initial_password_change, "配置显式开启后应生效");
    }

    #[test]
    fn ext_timeouts_default_and_can_be_overridden_by_file() {
        // 默认单扩展 15 分钟、批量 30 分钟（生产值不变）。
        let c = Config::load(None, true).unwrap();
        assert_eq!(c.ext_exec_timeout.as_secs(), 15 * 60);
        assert_eq!(c.ext_batch_timeout.as_secs(), 30 * 60);

        // 文件可把超时压到秒级，供测试机验证超时失败路径。
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(
            &path,
            "ext_exec_timeout_secs = 3\next_batch_timeout_secs = 5\n",
        )
        .unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert_eq!(c.ext_exec_timeout.as_secs(), 3);
        assert_eq!(c.ext_batch_timeout.as_secs(), 5);
    }

    #[test]
    fn default_paths_follow_www_layout() {
        let c = Config::load(None, true).unwrap();
        if cfg!(unix) {
            assert_eq!(c.data_dir, PathBuf::from("/www/skiff"));
            assert_eq!(c.web_root, PathBuf::from("/www"));
        }
        assert!(c.data_dir.is_absolute() || !cfg!(unix));
    }

    #[test]
    fn probe_addr_substitutes_unspecified() {
        let mut c = Config::load(None, true).unwrap();
        c.listen = "0.0.0.0:18080".parse().unwrap();
        assert_eq!(c.probe_addr().ip().to_string(), "127.0.0.1");
    }

    #[test]
    fn catalog_defaults_on_with_official_source_and_reads_file_section() {
        let c = Config::load(None, true).unwrap();
        assert!(c.catalog.enabled, "出厂默认启用官方源");
        assert_eq!(c.catalog.channel, "stable");
        let want: Vec<String> = skiff_app::catalog::OFFICIAL_MIRRORS
            .iter()
            .map(|m| (*m).to_string())
            .collect();
        assert_eq!(c.catalog.mirrors, want, "默认镜像必须是官方源");
        assert!(!c.catalog.allow_unsigned);
        // 出厂即内置官方公钥：装配出的 `public_key` 是**生效值**（结构体不再回落，
        // 所以这里断言等值而不只是 `is_some`——回落若被写回结构体，这条会红）。
        assert_eq!(
            c.catalog.public_key_hex(),
            skiff_app::catalog::verify::BUILTIN_PUBLIC_KEY,
            "缺省 [catalog].public_key 时必须装配出内置官方公钥"
        );
        assert!(c.catalog.public_key_is_builtin());

        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(
            &path,
            "[catalog]\nenabled = true\nchannel = \"night\"\n\
             mirrors = [\"https://cdn.example/skiff\"]\ntimeout_secs = 5\n",
        )
        .unwrap();
        let c = Config::load(Some(path.clone()), true).unwrap();
        assert!(c.catalog.enabled);
        assert_eq!(c.catalog.channel, "night");
        assert_eq!(c.catalog.mirrors, vec!["https://cdn.example/skiff"]);
        assert_eq!(c.catalog.timeout.as_secs(), 5);

        // 自建源要写自己的公钥：显式值必须覆盖内置值，否则验签永远对不上。
        let custom = "11".repeat(32);
        std::fs::write(&path, format!("[catalog]\npublic_key = \"{custom}\"\n")).unwrap();
        let c = Config::load(Some(path.clone()), true).unwrap();
        assert_eq!(c.catalog.public_key_hex(), Some(custom.as_str()));
        assert!(!c.catalog.public_key_is_builtin());
    }

    /// 用户可以在配置里关掉官方源：`enabled = false` 必须一次网络调用都不发生。
    #[test]
    fn catalog_can_be_disabled_explicitly() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(&path, "[catalog]\nenabled = false\n").unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert!(!c.catalog.enabled);
    }

    /// 显式 `mirrors = []` 表示「不联网、只用本地快照」，不能被默认值顶掉。
    #[test]
    fn catalog_explicit_empty_mirrors_is_respected() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(&path, "[catalog]\nmirrors = []\n").unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert!(c.catalog.mirrors.is_empty());
    }

    /// 协议只收 http/https：内网 HTTP 是定案形态，其它协议仍拒绝。
    #[test]
    fn catalog_accepts_http_mirrors_but_rejects_other_schemes() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("http.toml");
        std::fs::write(
            &path,
            "[catalog]\nmirrors = [\"http://mirror.example/skiff\", \"https://cdn.example/skiff\"]\n",
        )
        .unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert_eq!(
            c.catalog.mirrors,
            vec!["http://mirror.example/skiff", "https://cdn.example/skiff"]
        );

        let bad = dir.path().join("ftp.toml");
        std::fs::write(&bad, "[catalog]\nmirrors = [\"ftp://mirror/skiff\"]\n").unwrap();
        assert!(Config::load(Some(bad), true).is_err());
    }

    /// 文件里显式写的 `mirrors` 必须原样生效，不能被新的默认值覆盖
    /// （测试机已配置 `https://10.10.15.4:8443`，升级后必须保留）。
    #[test]
    fn catalog_explicit_mirrors_are_not_replaced_by_default() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(
            &path,
            "[catalog]\nmirrors = [\"https://10.10.15.4:8443\"]\n",
        )
        .unwrap();
        let c = Config::load(Some(path), true).unwrap();
        assert_eq!(
            c.catalog.mirrors,
            vec!["https://10.10.15.4:8443"],
            "显式配置优先于默认值"
        );
    }

    /// `[catalog].ca_bundle`：空值 = 保持现状（只用内置根）；指定了就必须可加载，
    /// 文件缺失/内容非法直接拒绝启动，绝不静默回退。
    #[test]
    fn catalog_ca_bundle_is_optional_and_strict() {
        // 空值：与历史行为完全一致。
        let c = Config::load(None, true).unwrap();
        assert!(
            c.catalog.extra_roots.is_empty(),
            "未配置 ca_bundle 时不应有额外根"
        );

        let dir = tempfile::tempdir().unwrap();
        let write_cfg = |name: &str, bundle: &std::path::Path| {
            let path = dir.path().join(name);
            let value = toml::Value::String(bundle.display().to_string()).to_string();
            std::fs::write(&path, format!("[catalog]\nca_bundle = {value}\n")).unwrap();
            path
        };

        // 文件不存在：拒绝启动，且错误里点明是 ca_bundle。
        let missing = dir.path().join("no-such-ca.pem");
        let e = Config::load(Some(write_cfg("missing.toml", &missing)), true)
            .unwrap_err()
            .to_string();
        assert!(e.contains("ca_bundle"), "{e}");

        // 内容不是 PEM：同样拒绝，不能当成「空根」放行。
        let broken = dir.path().join("broken.pem");
        std::fs::write(&broken, "not a certificate").unwrap();
        let e = Config::load(Some(write_cfg("broken.toml", &broken)), true)
            .unwrap_err()
            .to_string();
        assert!(e.contains("ca_bundle"), "{e}");

        // 合法 CA：只追加信任锚，内置根仍在（不会顶掉公网根）。
        let mut params = rcgen::CertificateParams::default();
        params.is_ca = rcgen::IsCa::Ca(rcgen::BasicConstraints::Unconstrained);
        params
            .distinguished_name
            .push(rcgen::DnType::CommonName, "skiff-test-ca");
        params.key_usages = vec![
            rcgen::KeyUsagePurpose::KeyCertSign,
            rcgen::KeyUsagePurpose::CrlSign,
        ];
        let ca = rcgen::Certificate::from_params(params).unwrap();
        let good = dir.path().join("ca.pem");
        std::fs::write(&good, ca.serialize_pem().unwrap()).unwrap();
        let c = Config::load(Some(write_cfg("good.toml", &good)), true).unwrap();
        assert_eq!(c.catalog.extra_roots.len(), 1);
    }

    #[test]
    fn catalog_rejects_bad_scheme_channel_and_bad_key() {
        let dir = tempfile::tempdir().unwrap();
        for (name, body) in [
            (
                "mirror",
                "[catalog]\nmirrors = [\"ftp://insecure/skiff\"]\n",
            ),
            ("channel", "[catalog]\nchannel = \"beta\"\n"),
            ("key", "[catalog]\npublic_key = \"zz\"\n"),
            ("timeout", "[catalog]\ntimeout_secs = 0\n"),
        ] {
            let path = dir.path().join(format!("{name}.toml"));
            std::fs::write(&path, body).unwrap();
            assert!(
                Config::load(Some(path), true).is_err(),
                "{name} 非法配置必须启动失败"
            );
        }
    }

    #[test]
    fn catalog_allow_unsigned_only_in_dev_mode() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(&path, "[catalog]\nenabled = true\nallow_unsigned = true\n").unwrap();

        // 生产形态（非 loopback 明文 + 可信反代终止 TLS）：必须拒绝。
        let mut c = Config::load(Some(path.clone()), false).unwrap();
        c.listen = "0.0.0.0:18080".parse().unwrap();
        c.allow_insecure_http = true;
        c.trusted_proxies = vec![Cidr::parse("172.18.0.0/16").unwrap()];
        let e = c.validate().unwrap_err().to_string();
        assert!(e.contains("allow_unsigned"), "{e}");

        // 开发模式（loopback 明文 / --dev）：放行。
        let mut dev = Config::load(Some(path), true).unwrap();
        dev.listen = "127.0.0.1:18080".parse().unwrap();
        dev.dev_http = true;
        dev.validate().unwrap();
    }

    /// 面板写入 → 重启加载的往返：文件末尾是 `[catalog]` 时写顶层键，
    /// 新文件必须能按真实结构重新加载（旧实现会把键并进 `[catalog]` 导致 startup crash-loop）。
    #[test]
    fn panel_write_then_restart_loads_roundtrip() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        std::fs::write(
            &path,
            "listen = \"127.0.0.1:18080\"\n\n[catalog]\nchannel = \"stable\"\n",
        )
        .unwrap();

        skiff_app::panel_settings::write_config_updates_via(
            &path,
            &[
                ("listen", Some("\"127.0.0.1:18443\"".into())),
                ("entry_prefix", Some("\"abc12345\"".into())),
                ("tls_enabled", Some("false".into())),
            ],
            |p, b| std::fs::write(p, b).map_err(|e| e.to_string()),
        )
        .unwrap();

        let reloaded = Config::load(Some(path), true).expect("写入后的配置必须能被重启加载");
        assert_eq!(reloaded.listen, "127.0.0.1:18443".parse().unwrap());
        assert_eq!(reloaded.entry_prefix.as_deref(), Some("abc12345"));
        assert_eq!(reloaded.tls_enabled, Some(false));
    }
}
