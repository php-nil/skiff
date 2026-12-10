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
///
/// **平均分给仍在队列里的源**（[`mirror_budget`]）：共享一个截止时间是必要的
/// （否则 n 个源就是 n 个超时），但「先到先得整份」会让首个源不可达时独占预算、
/// 后面的备用源一次都试不到——出厂默认两个源（raw 在前、jsDelivr 回落）在
/// raw 被静默丢包的网络里正好踩这个坑，首启商店直接空态。
pub const FETCH_BUDGET: Duration = Duration::from_secs(10);

/// 第 `i` 个镜像（`sources_left` 含自己）能拿到的预算：剩余总量按源数均分。
///
/// 只要前面某个源失败得快，剩余预算就自动变大，下一个源拿到更多——所以这里
/// 不是固定切片，而是每次现算的「公平份额」。不设下限：下限一旦大于均分份额，
/// 首个源又会吃掉后面所有源的机会；真的需要更多时间就该调大总预算或减少源数。
pub(super) fn mirror_budget(left: Duration, sources_left: usize) -> Duration {
    if left.is_zero() || sources_left == 0 {
        return Duration::ZERO;
    }
    left / sources_left as u32
}

/// 官方源：仓库 `deploy/mirror/` 的**基址**（其下有 `channels/<channel>/`）。
///
/// 为什么不用 v2 根文档地址（`…/skiff.json`）：`runtime_index::index_target` 在 v2 根
/// 组件未命中缓存时要按「基址 + `channels/<ch>/runtime-index/<kind>.json`」拼运行环境
/// 清单地址，根文档形态会直接返回「无远端清单」——新生儿第一次打开「新建运行环境」
/// 就只剩目录大版本可用。两种形态客户端都支持，但出厂值选基址，两个入口都能用。
///
/// 顺序即优先级：GitHub raw 最新（5 分钟级缓存），jsDelivr 作可达性回落
/// （国内网络常见 raw 不通）。两处是同一份仓库文件，签名与 `seq` 防回滚由客户端校验，
/// 中间 CDN 拿到过期副本只会被摘要/`seq` 拒掉，不会污染缓存。
pub const OFFICIAL_MIRRORS: &[&str] = &[
    "https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror",
    "https://cdn.jsdelivr.net/gh/php-nil/skiff@main/deploy/mirror",
];

/// 目录接入的运行期配置（由 `Config` 的 `[catalog]` 段派生）。
#[derive(Debug, Clone)]
pub struct CatalogSettings {
    /// 默认 `true`：出厂即带官方源（用户可在「设置 → 插件商店源」改镜像或关闭）。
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
    /// 面向用户的默认值（出厂配置）：启用 + 官方源 + 内置官方公钥。
    ///
    /// 测试要「一定不联网」请显式写 `enabled: false` **并清空 `mirrors`**
    /// （只关 enabled 不够：默认镜像指向真实公网地址，CI runner 有网）。
    /// 配置文件缺省字段时由 `core::config` 按同一口径装配，这里是结构体级默认。
    fn default() -> Self {
        Self {
            enabled: true,
            channel: "stable".into(),
            mirrors: OFFICIAL_MIRRORS.iter().map(|m| (*m).to_string()).collect(),
            public_key: verify::BUILTIN_PUBLIC_KEY.map(str::to_string),
            allow_unsigned: false,
            timeout: DEFAULT_TIMEOUT,
            extra_roots: Vec::new(),
        }
    }
}

impl CatalogSettings {
    /// 生效的可信公钥：**已装配好的值**，字段本身就是最终答案。
    ///
    /// `public_key` 只在装配处填补（`core::config` 从 `[catalog].public_key` 读，
    /// 缺省时填 [`verify::BUILTIN_PUBLIC_KEY`]），结构体本身不做回落——这样
    /// `None` 只有一个含义：**本机没有任何可信公钥**，安装/下载必须拒绝
    /// （`StoreInstallError::KeyMissing`）。若把回落写在这里，那条拒绝分支就再
    /// 也无法被构造出来，安全保证会退化成不可测的死码。
    pub fn public_key_hex(&self) -> Option<&str> {
        self.public_key.as_deref()
    }

    /// 生效公钥是否就是本构建内置的官方公钥（设置页标注「内置」用）。
    ///
    /// 用户手抄同一串也算内置——页面要回答的是「现在信的是不是我」，不是「谁填的」。
    /// 没有内置公钥的构建恒为 `false`。
    pub fn public_key_is_builtin(&self) -> bool {
        match (self.public_key.as_deref(), verify::BUILTIN_PUBLIC_KEY) {
            (Some(key), Some(builtin)) => key.eq_ignore_ascii_case(builtin),
            _ => false,
        }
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
