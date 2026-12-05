//! 商店目录客户端（Skiff-server P1：只读接入，不做安装）。
//!
//! 职责只有四件事：按渠道拉取 `channels/<name>/{manifest.json,manifest.json.sig,index.json}`、
//! 用固定 Ed25519 公钥验签、做 `seq` 防回滚与摘要校验、把最近一次成功快照落本地缓存。
//! 任何一步失败都**不使用**新清单：页面继续展示上次成功快照并标注状态。
//!
//! 本模块不碰现有插件安装/信任链路：它只产出展示用快照，不写业务表；唯一写库的是
//! `catalog.refresh` 失败审计（写失败只记日志，不改变拒绝语义）。
//!
//! 子模块分层：[`service`] 是服务主体（装配、TTL 记忆、镜像退避、回退编排），
//! [`sync`] 是单镜像联网同步与 blob 下载，[`view`] 是展示词汇与「索引 → 页面行」
//! 映射；`cache` / `fetch` / `mirror` / `model` / `verify` 各管自己的机制。

pub mod cache;
pub mod fetch;
pub mod mirror;
pub mod model;
pub mod verify;

mod service;
mod sync;
mod view;

pub use service::CatalogService;
pub use view::{
    installable_versions, newest_versions, CatalogEntries, CatalogItem, CatalogScope,
    CatalogSnapshot, CatalogState,
};

use std::time::Duration;

use model::{PluginEntry, UpgradeEntry};

/// 单次 HTTP 请求的默认硬超时。
pub const DEFAULT_TIMEOUT: Duration = Duration::from_secs(10);
/// JSON 类资源（`manifest.json` / `.sig` / `index.json`）的本地缓存有效期：一天。
/// `blobs/sha256/*` 内容寻址，视为永久；「刷新」按钮显式绕过。
pub const DEFAULT_TTL: Duration = Duration::from_secs(24 * 60 * 60);
/// 拉取失败（离线 / 校验失败）后的重试间隔：5 分钟，失败不顶满一天。
pub const FAILURE_TTL: Duration = Duration::from_secs(5 * 60);
/// 一次目录刷新中所有镜像共享的总预算。单个镜像再慢也不能把页面预算吃光；
/// 最坏情况还要叠加一次建连上限（[`fetch::CONNECT_TIMEOUT`]）。
pub const FETCH_BUDGET: Duration = Duration::from_secs(10);

/// 目录接入的运行期配置（由 `Config` 的 `[catalog]` 段派生）。
#[derive(Debug, Clone)]
pub struct CatalogSettings {
    /// 默认 `false`：不拉取、不显示商店入口。
    pub enabled: bool,
    pub channel: String,
    /// 镜像基地址；按序回退，末尾斜杠会被忽略。
    pub mirrors: Vec<String>,
    /// 固定 Ed25519 公钥（64 位十六进制）；缺省回落到内置常量。
    pub public_key: Option<String>,
    /// 仅开发模式允许：接受未签名渠道（启动期校验由 core 配置层负责）。
    pub allow_unsigned: bool,
    pub timeout: Duration,
    /// 额外信任的 CA 根（来自 `[catalog].ca_bundle`）。空 = 只用内置根。
    /// 只追加信任锚：仍是 https、仍做完整证书链与主机名校验。
    pub extra_roots: Vec<ureq::rustls::pki_types::CertificateDer<'static>>,
}

impl Default for CatalogSettings {
    fn default() -> Self {
        Self {
            enabled: false,
            channel: "stable".into(),
            mirrors: Vec::new(),
            public_key: None,
            allow_unsigned: false,
            timeout: DEFAULT_TIMEOUT,
            extra_roots: Vec::new(),
        }
    }
}

impl CatalogSettings {
    pub fn public_key_hex(&self) -> Option<&str> {
        self.public_key.as_deref().or(verify::BUILTIN_PUBLIC_KEY)
    }
}

/// 已验证快照里的一个插件条目（安装链路用）。
#[derive(Debug, Clone)]
pub struct PluginPackage {
    pub entry: PluginEntry,
    /// 命中快照的镜像基地址（blob 从同一来源下载）。
    pub base: String,
    pub channel: String,
    /// 该 `(id, version)` 已被服务端吊销时的原因。
    pub revoked: Option<String>,
}

/// 已验证快照里的一个内核升级条目（P3 只读段：提示与手动下载，不执行升级）。
#[derive(Debug, Clone)]
pub struct UpgradePackage {
    pub entry: UpgradeEntry,
    /// 命中快照的镜像基地址（blob 从同一来源下载）。
    pub base: String,
    pub channel: String,
}

/// blob 下载失败的原因：调用方据此区分「下载失败」与「摘要/大小不符」。
#[derive(Debug)]
pub enum DownloadError {
    /// 网络、HTTP 状态或非 200。
    Download(String),
    /// 条目缺摘要/URL/大小，或下载内容与目录声明不符。
    Digest(String),
    /// 写临时文件失败。
    Io(String),
}

impl std::fmt::Display for DownloadError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Download(m) | Self::Digest(m) | Self::Io(m) => f.write_str(m),
        }
    }
}

impl std::error::Error for DownloadError {}

#[cfg(test)]
mod tests;
