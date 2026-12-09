//! 站点配置模型：宿主路径/镜像设置、删除统计、TLS 信息与证书缓存。

use super::*;

/// 站点的宿主路径与镜像配置（默认值即宿主直装形态）。
///
/// `conf_dir` 是**内核公共配置目录**（默认站、兜底站、站点 include 入口），
/// 不是某个站点自己的 `conf/`；站点级路径都由站点目录派生。
#[derive(Debug, Clone)]
pub struct SiteSettings {
    pub web_root: PathBuf,
    pub sites_dir: PathBuf,
    pub conf_dir: PathBuf,
    /// 运行环境根目录；每个 PHP 版本在 `runtime/php-<version>/` 下独立成套。
    pub runtime_dir: PathBuf,
    /// 数据根：PHP 容器身份初始化脚本等宿主托管文件放在这里。
    pub data_dir: PathBuf,
    pub nginx_image: String,
    pub php_image: String,
    /// 镜像前缀（可空）：非默认版本的应用镜像名需要自己拼，见 `runtime_catalog::image_for`。
    pub image_prefix: String,
    pub port: u16,
    pub registry_mirror: String,
}

/// 删除站点确认页要展示的「具体量」：目录体积、文件数、关联任务与运行环境绑定。
#[derive(Debug, Clone, Default)]
pub struct SiteDeleteStats {
    pub dir_bytes: u64,
    pub file_count: u64,
    pub task_count: usize,
    /// 绑定的运行环境名；无绑定为空。
    pub runtime_name: String,
    /// 绑定运行环境的 kind（`php` / `rust` …）；无绑定为空。
    pub runtime_kind: String,
}

/// 判断宿主路径是否位于某个站点的 `index/` 子树（`<web_root>/sites/<domain>/index/...`）。
pub use skiff_model::is_site_index_path;

/// SSL 标签展示用的证书状态。
#[derive(Debug, Clone)]
pub struct SiteTlsInfo {
    pub enabled: bool,
    pub force_https: bool,
    pub cert_path: String,
    pub key_path: String,
    pub cert_exists: bool,
    pub subject: Option<String>,
    pub issuer: Option<String>,
    pub expires: Option<String>,
}

/// 证书文本字段（`openssl x509` 的解析结果），缓存的就是这一小块。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub(crate) struct TlsCertText {
    pub(crate) subject: Option<String>,
    pub(crate) issuer: Option<String>,
    pub(crate) expires: Option<String>,
}

/// `(mtime, size)`：证书/私钥被改写、重新生成或删除时至少有一项变化。
type FileStamp = (Option<std::time::SystemTime>, u64);

#[derive(Debug, Clone)]
pub(crate) struct TlsInfoCacheEntry {
    pub(crate) cert: FileStamp,
    pub(crate) key: FileStamp,
    pub(crate) text: TlsCertText,
}

/// 证书解析缓存上限：站点数远小于它，超限时顺手回收已删除站点的条目。
const TLS_INFO_CACHE_MAX: usize = 256;

/// SSL 标签的进程内缓存（key = 证书路径）。
///
/// 详情页每次渲染都会问一次证书信息，而 `openssl x509` 是 fork + PEM 解析，
/// 比一次 `stat` 贵几个数量级。失效判定用证书与私钥的 `mtime` + `size`：
/// 上传、重新生成自签证书都会改写文件；站点删除后文件不存在，走
/// `AppState::site_tls_info` 的「不存在」分支并清掉旧条目。
static TLS_INFO_CACHE: std::sync::OnceLock<std::sync::Mutex<HashMap<PathBuf, TlsInfoCacheEntry>>> =
    std::sync::OnceLock::new();

pub(crate) fn tls_info_cache() -> &'static std::sync::Mutex<HashMap<PathBuf, TlsInfoCacheEntry>> {
    // 缓存只是性能优化：锁中毒时取回内部数据继续用，不能因此让证书页永久 500。
    TLS_INFO_CACHE.get_or_init(|| std::sync::Mutex::new(HashMap::new()))
}

pub(crate) fn file_stamp(path: &Path) -> FileStamp {
    match std::fs::metadata(path) {
        Ok(meta) => (meta.modified().ok(), meta.len()),
        Err(_) => (None, 0),
    }
}

/// 解析证书文本字段。失败（openssl 缺失/输出异常）时返回空字段，不影响页面。
///
/// 走统一执行通道（`skiff_host`）：它是**唯一**的宿主机进程入口，这里没有例外。
/// `direct` 模式（不经 systemd-run）——只读解析不要 root，也不值得为它建一个单元。
pub(crate) async fn parse_cert_text(cert: &Path) -> TlsCertText {
    let mut text = TlsCertText::default();
    let args: Vec<String> = vec![
        "x509".into(),
        "-in".into(),
        cert.display().to_string(),
        "-noout".into(),
        "-subject".into(),
        "-issuer".into(),
        "-enddate".into(),
    ];
    let Ok(out) = crate::host::run_host_msg(
        skiff_host::HostSpec::direct("openssl", &args)
            .prefix("skiff-cert")
            .description("skiff 证书文本解析")
            .timeout(10),
    )
    .await
    else {
        return text;
    };
    for line in out.stdout.lines() {
        if let Some(v) = line.strip_prefix("subject=") {
            text.subject = Some(v.trim().to_string());
        } else if let Some(v) = line.strip_prefix("issuer=") {
            text.issuer = Some(v.trim().to_string());
        } else if let Some(v) = line.strip_prefix("notAfter=") {
            text.expires = Some(v.trim().to_string());
        }
    }
    text
}

/// 命中缓存直接返回，否则跑一次 openssl 再写回。
///
/// 锁只保护 map 读写，**不跨 openssl 调用持有**：并发未命中时最多重复解析一次，
/// 也不会把等锁的任务堵在 fork 上。
pub(crate) async fn cached_cert_text(cert: &Path, key: &Path) -> TlsCertText {
    let cert_stamp = file_stamp(cert);
    let key_stamp = file_stamp(key);
    {
        let map = tls_info_cache().lock().unwrap_or_else(|e| e.into_inner());
        if let Some(entry) = map.get(cert) {
            if entry.cert == cert_stamp && entry.key == key_stamp {
                return entry.text.clone();
            }
        }
    }
    let text = parse_cert_text(cert).await;
    let mut map = tls_info_cache().lock().unwrap_or_else(|e| e.into_inner());
    if map.len() >= TLS_INFO_CACHE_MAX {
        map.retain(|path, _| path.exists());
    }
    map.insert(
        cert.to_path_buf(),
        TlsInfoCacheEntry {
            cert: cert_stamp,
            key: key_stamp,
            text: text.clone(),
        },
    );
    text
}

/// 校验证书与私钥：能解析、且公钥一致。返回中文错误供表单展示。
///
/// 四次调用都走统一执行通道；`direct` 模式直起子进程，与解析同一套超时与错误文案。
pub(crate) async fn verify_cert_pair(cert: &Path, key: &Path) -> Result<(), String> {
    async fn out(args: Vec<String>) -> Result<String, String> {
        let o = crate::host::run_host_msg(
            skiff_host::HostSpec::direct("openssl", &args)
                .prefix("skiff-cert")
                .description("skiff 证书校验")
                .timeout(10),
        )
        .await
        .map_err(|e| format!("无法执行 openssl（请安装 openssl）：{e}"))?;
        if !o.success {
            return Err(o.stderr.trim().to_string());
        }
        Ok(o.stdout)
    }
    let cert_s = cert.to_string_lossy().to_string();
    let key_s = key.to_string_lossy().to_string();
    let arg = |parts: &[&str]| -> Vec<String> { parts.iter().map(|s| s.to_string()).collect() };
    out(arg(&["x509", "-in", &cert_s, "-noout"]))
        .await
        .map_err(|e| format!("证书无法解析：{e}"))?;
    out(arg(&["pkey", "-in", &key_s, "-noout"]))
        .await
        .map_err(|e| format!("私钥无法解析：{e}"))?;
    let cert_pub = out(arg(&["x509", "-in", &cert_s, "-noout", "-pubkey"]))
        .await
        .map_err(|e| format!("读取证书公钥失败：{e}"))?;
    let key_pub = out(arg(&["pkey", "-in", &key_s, "-pubout"]))
        .await
        .map_err(|e| format!("读取私钥公钥失败：{e}"))?;
    if cert_pub.trim() != key_pub.trim() {
        return Err("证书与私钥不匹配".into());
    }
    Ok(())
}
