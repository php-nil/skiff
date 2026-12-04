//! 商店目录客户端（Skiff-server P1：只读接入，不做安装）。
//!
//! 职责只有四件事：按渠道拉取 `channels/<name>/{manifest.json,manifest.json.sig,index.json}`、
//! 用固定 Ed25519 公钥验签、做 `seq` 防回滚与摘要校验、把最近一次成功快照落本地缓存。
//! 任何一步失败都**不使用**新清单：页面继续展示上次成功快照并标注状态。
//!
//! 本模块不碰现有插件安装/信任链路：它只产出展示用快照，不写业务表；唯一写库的是
//! `catalog.refresh` 失败审计（写失败只记日志，不改变拒绝语义）。

pub mod cache;
pub mod fetch;
pub mod mirror;
pub mod model;
pub mod verify;

use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use chrono::SecondsFormat;
use sha2::{Digest, Sha256};
use skiff_plugin::install::version_gt;
use skiff_store::Db;
use tracing::{error, info, warn};

use crate::admin_fs::AdminFs;
use fetch::{Conditional, SharedTransport, UreqTransport};
use mirror::{Bodies, MirrorRoot, COMPONENTS};
use model::{Index, Manifest, PluginEntry, SignatureFile, UpgradeEntry};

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
/// 镜像连续失败后的退避基数：10s → 20s → 40s …（只影响自动刷新，手动刷新绕过）。
const MIRROR_BACKOFF_BASE: Duration = Duration::from_secs(10);
/// 单个镜像的退避上限：到期后自动刷新会再给它一次机会。
const MIRROR_BACKOFF_MAX: Duration = Duration::from_secs(300);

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

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CatalogState {
    /// 配置未开启，页面不出现。
    Disabled,
    /// 本次成功拉取并校验通过。
    Fresh,
    /// 条件请求 304 或未配置镜像，展示缓存。
    Cached,
    /// 网络/HTTP 失败，展示缓存（无缓存则空态）。
    Offline,
    /// 验签、防回滚、摘要或结构校验失败：拒绝新清单，保留旧快照。
    Rejected,
}

impl CatalogState {
    pub fn is_failure(self) -> bool {
        matches!(self, Self::Rejected)
    }

    pub fn is_stale(self) -> bool {
        matches!(self, Self::Cached | Self::Offline | Self::Rejected)
    }
}

/// 页面展示的一行（四类条目共用一套列）。
#[derive(Debug, Clone, Default)]
pub struct CatalogItem {
    /// 稳定标识（安装 POST 用它）。
    pub name: String,
    /// 展示名；空则用 `name`。
    pub display_name: String,
    pub categories: Vec<String>,
    pub version: String,
    /// 来源：渠道名、镜像引用或镜像地址。
    pub source: String,
    pub updated_at: String,
    pub compatibility: String,
    pub note: String,
    /// 非空时按警示展示（已撤回 / 已 EOL 等）。
    pub warn: String,
    /// 该行是否为当前可安装版本（商店页选择器与安装 POST 同源）。
    pub installable: bool,
    /// 按钮文案：安装 / 升级。
    pub action: String,
    /// 不可安装或推荐版本说明（按钮旁展示）。
    pub install_note: String,
    /// 同一 `name` 在目录里的版本数（行已按 id 聚合，不再一版一行）。
    pub version_count: usize,
    /// 同一 `name` 的全部版本（降序），供页面展开查看。
    pub versions: Vec<String>,
}

/// 一次目录取数只拉当前页面需要的组件，避免进插件页也下载 Docker 应用清单。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum CatalogScope {
    Plugins,
    DockerApps,
    RuntimeImages,
    KernelUpgrades,
    /// 插件页同时展示内核升级通道。
    PluginsAndUpgrades,
    All,
}

impl CatalogScope {
    /// 该 scope 需要拉取/解析的组件键。
    pub fn components(self) -> &'static [&'static str] {
        match self {
            Self::Plugins => &[mirror::COMP_PLUGINS],
            Self::DockerApps => &[mirror::COMP_DOCKER_APPS],
            Self::RuntimeImages => &[mirror::COMP_RUNTIME_IMAGES],
            Self::KernelUpgrades => &[mirror::COMP_KERNEL_UPGRADES],
            Self::PluginsAndUpgrades => &[mirror::COMP_PLUGINS, mirror::COMP_KERNEL_UPGRADES],
            Self::All => COMPONENTS,
        }
    }

    fn includes_plugins(self) -> bool {
        matches!(self, Self::Plugins | Self::PluginsAndUpgrades | Self::All)
    }

    fn includes_apps(self) -> bool {
        matches!(self, Self::DockerApps | Self::All)
    }

    fn includes_runtimes(self) -> bool {
        matches!(self, Self::RuntimeImages | Self::All)
    }

    fn includes_upgrades(self) -> bool {
        matches!(
            self,
            Self::KernelUpgrades | Self::PluginsAndUpgrades | Self::All
        )
    }
}

#[derive(Debug, Clone, Default)]
pub struct CatalogEntries {
    pub plugins: Vec<CatalogItem>,
    pub apps: Vec<CatalogItem>,
    pub runtimes: Vec<CatalogItem>,
    pub upgrades: Vec<CatalogItem>,
}

impl CatalogEntries {
    pub fn total(&self) -> usize {
        self.plugins.len() + self.apps.len() + self.runtimes.len() + self.upgrades.len()
    }
}

/// 一次只读快照：页面渲染只依赖它，不直接接触 HTTP/缓存细节。
#[derive(Debug, Clone)]
pub struct CatalogSnapshot {
    pub state: CatalogState,
    pub channel: String,
    pub seq: Option<u64>,
    /// 上次成功拉取时间（UTC RFC3339）。
    pub fetched_at: String,
    /// 实际命中的镜像基地址。
    pub source: String,
    pub message: String,
    pub entries: CatalogEntries,
    /// 是否允许未签名渠道（页面顶部需给出警示）。
    pub allow_unsigned: bool,
    /// 是否配置了固定公钥。
    pub key_configured: bool,
}

impl CatalogSnapshot {
    fn empty(settings: &CatalogSettings, state: CatalogState, message: String) -> Self {
        Self {
            state,
            channel: settings.channel.clone(),
            seq: None,
            fetched_at: String::new(),
            source: String::new(),
            message,
            entries: CatalogEntries::default(),
            allow_unsigned: settings.allow_unsigned,
            key_configured: settings.public_key_hex().is_some(),
        }
    }
}

/// 确认性问题（验签/防回滚/摘要/结构）——不再尝试下一个镜像，直接拒绝。
struct Rejected {
    kind: RejectKind,
    detail: String,
}

impl Rejected {
    fn signature(detail: impl Into<String>) -> Self {
        Self {
            kind: RejectKind::Signature,
            detail: detail.into(),
        }
    }

    fn seq(detail: impl Into<String>) -> Self {
        Self {
            kind: RejectKind::Seq,
            detail: detail.into(),
        }
    }

    fn digest(detail: impl Into<String>) -> Self {
        Self {
            kind: RejectKind::Digest,
            detail: detail.into(),
        }
    }
}

/// 拒绝原因分类：审计里落 `reason=<code>`，页面仍用 `detail` 原文。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum RejectKind {
    /// 验签失败、未签名、缺公钥或签名文件损坏。
    Signature,
    /// `seq` 小于已见值（防回滚）。
    Seq,
    /// 清单/索引结构不符、大小或 sha256 不一致。
    Digest,
}

impl RejectKind {
    fn code(self) -> &'static str {
        match self {
            Self::Signature => "signature",
            Self::Seq => "seq",
            Self::Digest => "digest",
        }
    }
}

/// 该镜像不可用（网络、HTTP 状态、解析）——按序回退下一个镜像。
struct Unavailable(String);

enum Failure {
    Rejected(Rejected),
    Unavailable(Unavailable),
}

impl From<Rejected> for Failure {
    fn from(value: Rejected) -> Self {
        Self::Rejected(value)
    }
}

impl From<Unavailable> for Failure {
    fn from(value: Unavailable) -> Self {
        Self::Unavailable(value)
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

/// 内存快照及其原始索引：安装链路既要展示行，也要条目里的摘要/URL/大小。
struct Memo {
    at: Instant,
    snapshot: CatalogSnapshot,
    index: Option<Index>,
    base: String,
    /// 这次结果是否算「成功」（Fresh / Cached）。失败只冷却 [`FAILURE_TTL`]。
    ok: bool,
}

/// 单个镜像的连续失败计数与下次可尝试时间（进程内状态，重启清零）。
#[derive(Debug, Clone, Copy)]
struct MirrorHealth {
    failures: u32,
    retry_at: Instant,
}

pub struct CatalogService {
    settings: CatalogSettings,
    root: PathBuf,
    transport: SharedTransport,
    public_key: Option<[u8; 32]>,
    memo: Mutex<HashMap<CatalogScope, Memo>>,
    /// 按镜像基地址记录的失败退避，避免慢/死镜像每次自动刷新都白等一个超时。
    health: Mutex<HashMap<String, MirrorHealth>>,
    /// 单次刷新的总预算（所有镜像共享）；测试可注入短预算。
    fetch_budget: Duration,
    /// 失败审计出口。未装配时只记日志：目录判定不依赖数据库可用性。
    audit_db: OnceLock<Arc<Db>>,
    /// 缓存落盘的内核文件通道（`<data_dir>/catalog/` 是内核自己维护的缓存）。
    admin_fs: Arc<AdminFs>,
}

impl CatalogService {
    /// 生产装配：缓存根为 `<data_dir>/catalog`，传输走 ureq。
    pub fn new(settings: CatalogSettings, data_dir: &Path, admin_fs: Arc<AdminFs>) -> Arc<Self> {
        let transport: SharedTransport =
            Arc::new(UreqTransport::new(settings.timeout, &settings.extra_roots));
        Self::build(settings, data_dir.join("catalog"), transport, admin_fs)
    }

    /// 测试装配：注入假传输层，绝不触网。
    pub fn with_transport(
        settings: CatalogSettings,
        root: PathBuf,
        transport: SharedTransport,
    ) -> Arc<Self> {
        let admin_fs = Self::inline_test_admin(&root);
        Self::build(settings, root, transport, admin_fs)
    }

    /// 测试装配的文件通道：缓存根即临时目录，审计落点用内存库。
    ///
    /// 只在 `with_transport*`（假传输、不触网）里用：这些用例关心的是「缓存写了
    /// 什么」，不是「审计落在哪张表」，因此不必让每个夹具自己造一份 `AdminFs`。
    fn inline_test_admin(root: &Path) -> Arc<AdminFs> {
        let db = Db::open_in_memory().expect("内存库");
        Arc::new(AdminFs::with_paths(
            root.to_path_buf(),
            root.join("www"),
            Arc::new(db),
        ))
    }

    /// 测试装配：额外指定单次刷新的总预算（生产固定 [`FETCH_BUDGET`]）。
    pub fn with_transport_budget(
        settings: CatalogSettings,
        root: PathBuf,
        transport: SharedTransport,
        fetch_budget: Duration,
    ) -> Arc<Self> {
        let admin_fs = Self::inline_test_admin(&root);
        let mut svc = Self::build(settings, root, transport, admin_fs);
        Arc::get_mut(&mut svc)
            .expect("刚构造的 Arc 独占")
            .fetch_budget = fetch_budget;
        svc
    }

    fn build(
        settings: CatalogSettings,
        root: PathBuf,
        transport: SharedTransport,
        admin_fs: Arc<AdminFs>,
    ) -> Arc<Self> {
        let public_key = settings
            .public_key_hex()
            .and_then(|raw| verify::parse_public_key(raw).ok());
        if !settings.extra_roots.is_empty() {
            // 只报数量：证书内容与路径都不进日志。
            info!(
                roots = settings.extra_roots.len(),
                "catalog 已加载额外信任 CA 根（仍强制 https）"
            );
        }
        Arc::new(Self {
            settings,
            root,
            transport,
            public_key,
            memo: Mutex::new(HashMap::new()),
            health: Mutex::new(HashMap::new()),
            fetch_budget: FETCH_BUDGET,
            audit_db: OnceLock::new(),
            admin_fs,
        })
    }

    /// 该镜像当前是否允许自动刷新尝试（退避未到期则跳过）。
    fn mirror_ready(&self, base: &str) -> bool {
        match self.health.lock() {
            Ok(h) => h.get(base).is_none_or(|m| m.retry_at <= Instant::now()),
            // 锁中毒不应阻断拉取：按可用处理，让正常路径继续。
            Err(_) => true,
        }
    }

    /// 记录一次「镜像不可用」并进入指数退避；成功一次即清零。
    fn mark_mirror_failed(&self, base: &str) {
        if let Ok(mut health) = self.health.lock() {
            let failures = health.get(base).map_or(0, |m| m.failures) + 1;
            let exp = failures.saturating_sub(1).min(5);
            let delay = MIRROR_BACKOFF_BASE
                .saturating_mul(1u32 << exp)
                .min(MIRROR_BACKOFF_MAX);
            health.insert(
                base.to_string(),
                MirrorHealth {
                    failures,
                    retry_at: Instant::now() + delay,
                },
            );
        }
    }

    fn mark_mirror_ok(&self, base: &str) {
        if let Ok(mut health) = self.health.lock() {
            health.remove(base);
        }
    }

    /// 装配审计出口（启动期调用一次）。重复装配无副作用。
    pub fn set_audit_db(&self, db: Arc<Db>) {
        let _ = self.audit_db.set(db);
    }

    /// 验收/审计口径：`catalog.refresh` 失败落一条审计；写失败只记日志，
    /// 拒绝语义与页面展示不受影响。
    fn audit_refresh_failure(&self, detail: &str) {
        let Some(db) = self.audit_db.get() else {
            return;
        };
        if let Err(e) = db.audit(
            "system",
            "-",
            "catalog.refresh",
            &self.settings.channel,
            "fail",
            detail,
        ) {
            error!(
                error = %e,
                action = "catalog.refresh",
                channel = %self.settings.channel,
                "审计写入失败（目录判定已按原结果继续）"
            );
        }
    }

    pub fn settings(&self) -> &CatalogSettings {
        &self.settings
    }

    pub fn enabled(&self) -> bool {
        self.settings.enabled
    }

    /// 取当前快照。`force` 为 true 时绕过 TTL、失败冷却与镜像退避（页面「刷新」）。
    ///
    /// 本方法会做阻塞网络 I/O，调用方必须放进 `spawn_blocking`。
    pub fn snapshot(&self, force: bool) -> CatalogSnapshot {
        self.refresh(force, CatalogScope::All).0
    }

    /// 只拉当前页面需要的组件（插件页不下载 Docker 应用清单）。
    pub fn snapshot_scoped(&self, force: bool, scope: CatalogScope) -> CatalogSnapshot {
        self.refresh(force, scope).0
    }

    /// 在已验证快照里找插件条目（安装链路用）。
    ///
    /// 未启用、校验失败、没有可用镜像来源时返回 `None`：这些状态下页面不提供
    /// 安装入口，命令层也不能凭一份未验证的目录下载任何东西。
    pub fn plugin_package(&self, id: &str, version: Option<&str>) -> Option<PluginPackage> {
        let (snapshot, index, base) = self.refresh(false, CatalogScope::Plugins);
        if matches!(
            snapshot.state,
            CatalogState::Disabled | CatalogState::Rejected
        ) || base.is_empty()
        {
            return None;
        }
        let index = index?;
        let entry = index
            .plugins
            .iter()
            .filter(|p| p.id == id && version.map(|v| p.version == v).unwrap_or(true))
            .max_by(|a, b| version_cmp(&a.version, &b.version))?
            .clone();
        let revoked = index
            .revoked(&entry.id, &entry.version)
            .map(|r| r.reason.clone());
        Some(PluginPackage {
            entry,
            base,
            channel: index.channel.clone(),
            revoked,
        })
    }

    /// 可安装版本：未 yank、未命中 `revoked[]` 的最大版本。
    ///
    /// 商店页选择器与安装 POST 共用这一处判定（页面显示哪个版本就装哪个）。
    pub fn installable_package(&self, id: &str) -> Option<PluginPackage> {
        let (snapshot, index, base) = self.refresh(false, CatalogScope::Plugins);
        if matches!(
            snapshot.state,
            CatalogState::Disabled | CatalogState::Rejected
        ) || base.is_empty()
        {
            return None;
        }
        let index = index?;
        let version = installable_versions(&snapshot.entries.plugins).remove(id)?;
        let entry = index
            .plugins
            .iter()
            .find(|p| p.id == id && p.version == version)?
            .clone();
        Some(PluginPackage {
            entry,
            base,
            channel: index.channel.clone(),
            revoked: None,
        })
    }

    /// 已安装插件能否升级：返回当前可安装版本（未 yank/吊销的最大版本）。
    ///
    /// 与 [`Self::installable_package`] 同源；只读内存快照或本地缓存，不联网。
    pub fn cached_installable_version(&self, id: &str) -> Option<String> {
        if !self.settings.enabled {
            return None;
        }
        if let Ok(memo) = self.memo.lock() {
            if let Some(index) = memo
                .get(&CatalogScope::Plugins)
                .and_then(|m| m.index.as_ref())
            {
                return installable_version_in(index, id);
            }
        }
        installable_version_in(&self.cached_index()?, id)
    }

    /// 已安装插件在**不联网**前提下的撤包提示：只读内存快照或本地缓存。
    ///
    /// 页面用它给「已安装但已被撤包/吊销」的插件加一条提示；离线、无镜像、
    /// 目录未刷新时同样可用，因为信息来自上次验签通过的签名索引。
    pub fn cached_takedown(&self, id: &str, version: &str) -> Option<String> {
        if !self.settings.enabled {
            return None;
        }
        if let Ok(memo) = self.memo.lock() {
            if let Some(index) = memo
                .get(&CatalogScope::Plugins)
                .and_then(|m| m.index.as_ref())
            {
                return takedown_note(index, id, version);
            }
        }
        takedown_note(&self.cached_index()?, id, version)
    }

    /// 在已验证快照里找指定版本、当前架构的内核升级条目。
    ///
    /// 与 `plugin_package` 同一取舍：目录未启用、被拒绝或没有可用镜像来源时返回
    /// `None`——页面据此安静展示「无可用升级」，命令层也不能凭未验证目录下载。
    pub fn upgrade_package(&self, version: &str, arch: &str) -> Option<UpgradePackage> {
        let (snapshot, index, base) = self.refresh(false, CatalogScope::KernelUpgrades);
        if matches!(
            snapshot.state,
            CatalogState::Disabled | CatalogState::Rejected
        ) || base.is_empty()
        {
            return None;
        }
        let index = index?;
        let entry = index
            .upgrades
            .iter()
            .find(|u| u.version == version && u.arch == arch && u.channel == index.channel)?
            .clone();
        Some(UpgradePackage {
            entry,
            base,
            channel: index.channel.clone(),
        })
    }

    /// 渠道清单里高于 `current` 的最高升级条目；没有则返回 `None`（页面空态）。
    pub fn latest_upgrade(&self, current: &str, arch: &str) -> Option<UpgradePackage> {
        let (snapshot, index, base) = self.refresh(false, CatalogScope::KernelUpgrades);
        if matches!(
            snapshot.state,
            CatalogState::Disabled | CatalogState::Rejected
        ) || base.is_empty()
        {
            return None;
        }
        let index = index?;
        let entry = index
            .upgrades
            .iter()
            .filter(|u| u.arch == arch && u.channel == index.channel)
            .filter(|u| version_gt(&u.version, current))
            .max_by(|a, b| version_cmp(&a.version, &b.version))?
            .clone();
        Some(UpgradePackage {
            entry,
            base,
            channel: index.channel.clone(),
        })
    }

    /// 按条目摘要下载插件包到 `dest`：先写 `<dest>.part`，大小与 sha256 都通过才 rename。
    ///
    /// 任何失败都不留文件（`dest` 与 `.part` 都清掉）——安装链路不允许半装状态。
    pub fn download_blob(&self, package: &PluginPackage, dest: &Path) -> Result<(), DownloadError> {
        let entry = &package.entry;
        self.download_entry(
            &package.base,
            entry.pkg_sha256.as_deref(),
            entry.pkg_url.as_deref(),
            entry.size,
            dest,
        )
    }

    /// 按条目摘要下载升级包到 `dest`，校验口径与插件包完全一致。
    pub fn download_upgrade(
        &self,
        package: &UpgradePackage,
        dest: &Path,
    ) -> Result<(), DownloadError> {
        let entry = &package.entry;
        self.download_entry(
            &package.base,
            entry.pkg_sha256.as_deref(),
            entry.pkg_url.as_deref(),
            entry.size,
            dest,
        )
    }

    fn download_entry(
        &self,
        base: &str,
        sha: Option<&str>,
        url_path: Option<&str>,
        size: Option<u64>,
        dest: &Path,
    ) -> Result<(), DownloadError> {
        let sha = sha.ok_or_else(|| DownloadError::Digest("目录条目缺少内容摘要".into()))?;
        let url_path =
            url_path.ok_or_else(|| DownloadError::Digest("目录条目缺少内容地址".into()))?;
        let size = size.ok_or_else(|| DownloadError::Digest("目录条目缺少字节数".into()))?;

        // v2 条目可以是绝对地址；旧条目的 `blobs/sha256/<sha>` 仍按镜像基址拼接。
        let url = if url_path.starts_with("http://") || url_path.starts_with("https://") {
            // 绝对包地址与组件地址同一套主机策略：公网镜像不得把正文指到内网。
            mirror::validate_component_url(base, url_path)
                .map_err(|e| DownloadError::Digest(format!("包地址被拒绝: {e}")))?;
            url_path.to_string()
        } else {
            format!("{}/{url_path}", base.trim_end_matches('/'))
        };
        let result = self.store_blob(&url, sha, size, dest);
        if result.is_err() {
            // 失败包必须清掉：暂存目录里的残留会被下次「复用」当已下载。
            if dest.exists() {
                let _ = self.admin_fs.remove_kernel(dest);
            }
        }
        result
    }

    fn store_blob(
        &self,
        url: &str,
        sha: &str,
        size: u64,
        dest: &Path,
    ) -> Result<(), DownloadError> {
        let reply = self
            .transport
            .get_blob(url)
            .map_err(|e| DownloadError::Download(format!("下载失败: {e}")))?;
        if reply.status != 200 {
            return Err(DownloadError::Download(format!(
                "下载失败: HTTP {}",
                reply.status
            )));
        }
        if reply.body.len() as u64 != size {
            return Err(DownloadError::Digest(format!(
                "包大小与目录不符：目录 {size} 字节，实得 {} 字节",
                reply.body.len()
            )));
        }
        let actual = hex::encode(Sha256::digest(&reply.body));
        if actual != sha {
            return Err(DownloadError::Digest(format!(
                "包摘要与目录不符：目录 {sha}，实得 {actual}"
            )));
        }
        if let Some(parent) = dest.parent() {
            self.admin_fs
                .ensure_dir_kernel(parent)
                .map_err(DownloadError::Io)?;
        }
        // 包正文直接写 dest：write_kernel_mode 是 Replace + 原子替换，
        // 一次完成「发布」，等于 POSIX rename 的发布语义；权限 0o600 与原 set_private 一致。
        // AdminFs 初始化已把 max_request_bytes 调到 MAX_FILE_BYTES，
        // 内核自身 write_kernel 支持一次性写数十 MB 的包正文。
        self.admin_fs
            .write_kernel_mode(dest, &reply.body, 0o600)
            .map_err(DownloadError::Io)
    }

    fn refresh(
        &self,
        force: bool,
        scope: CatalogScope,
    ) -> (CatalogSnapshot, Option<Index>, String) {
        if !self.settings.enabled {
            return (
                CatalogSnapshot::empty(
                    &self.settings,
                    CatalogState::Disabled,
                    "商店目录未启用".into(),
                ),
                None,
                String::new(),
            );
        }
        if !force {
            if let Ok(memo) = self.memo.lock() {
                if let Some(m) = memo.get(&scope) {
                    // 成功按一天复用；失败只冷却 5 分钟，允许较快重试。
                    let ttl = if m.ok { DEFAULT_TTL } else { FAILURE_TTL };
                    if m.at.elapsed() < ttl {
                        return (m.snapshot.clone(), m.index.clone(), m.base.clone());
                    }
                }
            }
            // 进程重启后内存为空：磁盘快照未过 JSON TTL 时直接复用，不联网。
            let prefer_mirror = self
                .settings
                .mirrors
                .first()
                .is_some_and(|m| is_root_mirror(m.trim_end_matches('/')));
            let use_mirror_cache = || -> Option<(CatalogSnapshot, Option<Index>, String)> {
                let (url, cached) = self.cached_mirror_for_current_key()?;
                if !cache_fresh(&cached.meta.fetched_at) {
                    return None;
                }
                self.cached_mirror_snapshot(
                    &url,
                    &cached,
                    CatalogState::Cached,
                    "本地缓存未过期（JSON TTL 一天），直接复用；点「刷新」可强制重拉",
                    scope,
                )
            };
            let use_legacy_cache = || -> Option<(CatalogSnapshot, Option<Index>, String)> {
                let cached = self.cached_for_current_key(&self.settings.channel)?;
                if !cache_fresh(&cached.meta.fetched_at) {
                    return None;
                }
                Some(self.cached_snapshot(
                    &cached,
                    CatalogState::Cached,
                    "本地缓存未过期（JSON TTL 一天），直接复用；点「刷新」可强制重拉",
                    scope,
                ))
            };
            if prefer_mirror {
                if let Some(result) = use_mirror_cache() {
                    return result;
                }
                if let Some(result) = use_legacy_cache() {
                    return result;
                }
            } else {
                if let Some(result) = use_legacy_cache() {
                    return result;
                }
                if let Some(result) = use_mirror_cache() {
                    return result;
                }
            }
        }
        let (snap, index, base) = self.load(force, scope);
        let ok = !matches!(snap.state, CatalogState::Offline | CatalogState::Rejected);
        if let Ok(mut memo) = self.memo.lock() {
            memo.insert(
                scope,
                Memo {
                    at: Instant::now(),
                    snapshot: snap.clone(),
                    index: index.clone(),
                    base: base.clone(),
                    ok,
                },
            );
        }
        (snap, index, base)
    }

    /// 当前配置的公钥指纹；未配置公钥（仅开发模式允许未签名渠道）时为 `None`。
    fn current_key_id(&self) -> Option<String> {
        self.public_key.as_ref().map(verify::key_id_of)
    }

    /// 读缓存，但只接受「写入时的公钥指纹 == 当前配置」的那份。
    ///
    /// 换钥后旧快照不能再用：既不展示旧条目，也不允许凭旧条目安装；同时让它
    /// 等价于「没有缓存」，条件请求头自然为空 → 忽略 ETag 强制重拉新清单。
    fn cached_for_current_key(&self, channel: &str) -> Option<cache::CachedCatalog> {
        let cached = cache::load(&self.root, channel)?;
        let current = self.current_key_id();
        if cached.meta.key_id == current {
            return Some(cached);
        }
        info!(
            channel = %channel,
            cached_key = cached.meta.key_id.as_deref().unwrap_or("-"),
            current_key = current.as_deref().unwrap_or("-"),
            "商店目录公钥已变更，丢弃旧缓存并强制重新拉取"
        );
        None
    }

    /// v2 运行环境组件地址与摘要（不联网，只读缓存）。旧形态返回 `None`。
    pub fn runtime_images_component(&self) -> Option<(String, String)> {
        if !self.settings.enabled {
            return None;
        }
        let (root_url, cached) = self.cached_mirror_for_current_key()?;
        let component = cached.root.component(mirror::COMP_RUNTIME_IMAGES)?;
        let base = if cached.meta.root_url.is_empty() {
            root_url
        } else {
            cached.meta.root_url.clone()
        };
        let url = mirror::resolve_url(&base, &component.url).ok()?;
        Some((url, component.sha256.clone()))
    }

    /// 读 v2 根文档缓存，但只接受「写入时的公钥指纹 == 当前配置」的那份。
    fn cached_mirror_for_current_key(&self) -> Option<(String, cache::CachedMirror)> {
        let current = self.current_key_id();
        for mirror in &self.settings.mirrors {
            let url = mirror.trim_end_matches('/');
            if !is_root_mirror(url) {
                continue;
            }
            let key = cache::mirror_key(url);
            let Some(cached) = cache::load_mirror(&self.root, &key) else {
                continue;
            };
            if cached.meta.key_id != current || cached.root.channel != self.settings.channel {
                continue;
            }
            // 缓存根也必须按当前策略重新验签：运行环境组件等旁路读取不能绕过根验签。
            if !self.verify_cached_root(&cached) {
                warn!(source = %url, "镜像缓存根验签失败，已忽略该缓存");
                continue;
            }
            return Some((url.to_string(), cached));
        }
        None
    }

    /// 缓存根按当前策略重新验签（未签名渠道只在显式允许时通过）。
    fn verify_cached_root(&self, cached: &cache::CachedMirror) -> bool {
        let signature = cached
            .signature
            .as_ref()
            .and_then(|bytes| serde_json::from_slice::<SignatureFile>(bytes).ok());
        self.check_signature_root(&cached.root_bytes, signature.as_ref())
            .is_ok()
    }

    /// 不联网取当前缓存索引：旧渠道缓存优先，其次 v2 根文档缓存。
    fn cached_index(&self) -> Option<Index> {
        if let Some(cached) = self.cached_for_current_key(&self.settings.channel) {
            return Some(cached.index);
        }
        let (url, cached) = self.cached_mirror_for_current_key()?;
        self.index_from_mirror_cache(&url, &cached)
    }

    fn bodies_from_cache(&self, cached: &cache::CachedMirror) -> Option<Bodies> {
        let mut bodies = Bodies::default();
        let mut found = false;
        for name in COMPONENTS {
            if cached.root.component(name).is_none() {
                continue;
            }
            // 按 scope 局部缓存时，其它组件可能还没拉过：跳过即可，不能整份丢缓存。
            let Some(bytes) = cached.components.get(*name) else {
                continue;
            };
            let Ok(component) = mirror::parse_component(name, bytes) else {
                continue;
            };
            if bodies.insert(name, component).is_ok() {
                found = true;
            }
        }
        found.then_some(bodies)
    }

    fn index_from_mirror_cache(&self, url: &str, cached: &cache::CachedMirror) -> Option<Index> {
        let bodies = self.bodies_from_cache(cached)?;
        let base = if cached.meta.root_url.is_empty() {
            url
        } else {
            cached.meta.root_url.as_str()
        };
        mirror::to_index(&cached.root, &bodies, base).ok()
    }

    fn cached_mirror_snapshot(
        &self,
        url: &str,
        cached: &cache::CachedMirror,
        state: CatalogState,
        message: impl Into<String>,
        scope: CatalogScope,
    ) -> Option<(CatalogSnapshot, Option<Index>, String)> {
        let index = self.index_from_mirror_cache(url, cached)?;
        let snapshot = self.snapshot_from_index(
            &index,
            state,
            message.into(),
            url.to_string(),
            cached.meta.fetched_at.clone(),
            scope,
        );
        Some((snapshot, Some(index), url.to_string()))
    }

    /// 缓存回退的统一出口：优先与配置的首个镜像同形态的缓存，再退回另一种。
    fn fallback_or_empty(
        &self,
        legacy: Option<&cache::CachedCatalog>,
        mirror: Option<&(String, cache::CachedMirror)>,
        state: CatalogState,
        cached_message: &str,
        empty_message: &str,
        scope: CatalogScope,
    ) -> (CatalogSnapshot, Option<Index>, String) {
        let prefer_mirror = self
            .settings
            .mirrors
            .first()
            .is_some_and(|m| is_root_mirror(m.trim_end_matches('/')));
        if prefer_mirror {
            let cached = mirror.and_then(|(url, cached)| {
                self.cached_mirror_snapshot(url, cached, state, cached_message, scope)
            });
            if let Some(result) = cached {
                return result;
            }
        }
        if let Some(cached) = legacy {
            return self.cached_snapshot(cached, state, cached_message, scope);
        }
        let cached = mirror.and_then(|(url, cached)| {
            self.cached_mirror_snapshot(url, cached, state, cached_message, scope)
        });
        if let Some(result) = cached {
            return result;
        }
        (
            CatalogSnapshot::empty(&self.settings, state, empty_message.to_string()),
            None,
            String::new(),
        )
    }

    fn load(&self, force: bool, scope: CatalogScope) -> (CatalogSnapshot, Option<Index>, String) {
        let channel = &self.settings.channel;
        let legacy_cached = self.cached_for_current_key(channel);
        let mirror_cached = self.cached_mirror_for_current_key();
        if self.settings.mirrors.is_empty() {
            if legacy_cached.is_none() && mirror_cached.is_none() {
                return (
                    CatalogSnapshot::empty(
                        &self.settings,
                        CatalogState::Rejected,
                        "尚未配置镜像地址，也没有本地缓存；请在「设置 → 商店目录」填写镜像地址后刷新"
                            .into(),
                    ),
                    None,
                    String::new(),
                );
            }
            return self.fallback_or_empty(
                legacy_cached.as_ref(),
                mirror_cached.as_ref(),
                CatalogState::Cached,
                "未配置镜像地址，正在使用本地缓存",
                "尚未配置镜像地址，也没有本地缓存；请在「设置 → 商店目录」填写镜像地址后刷新",
                scope,
            );
        }

        // 自动刷新：跳过仍在退避期的镜像，避免每次 TTL 到期都白等一个超时。
        // 手动刷新（`force`）绕过退避，用户点击即视为「现在就重试」。
        let ready: Vec<&String> = if force {
            self.settings.mirrors.iter().collect()
        } else {
            self.settings
                .mirrors
                .iter()
                .filter(|m| self.mirror_ready(m.trim_end_matches('/')))
                .collect()
        };
        let targets: Vec<&String> = if !force && ready.is_empty() {
            if legacy_cached.is_some() || mirror_cached.is_some() {
                // 全部退避中且已有快照：直接展示缓存，不再发请求；失败审计已在上次尝试记过，
                // 这里不再重复写，避免每次页面访问都刷一条。
                return self.fallback_or_empty(
                    legacy_cached.as_ref(),
                    mirror_cached.as_ref(),
                    CatalogState::Offline,
                    "镜像源暂不可达（退避中），正在使用本地缓存；点「刷新」可立即重试",
                    "镜像源暂不可达（退避中），点「刷新」可立即重试",
                    scope,
                );
            }
            // 没有缓存时至少给第一个镜像一次机会，避免首次访问就永久空态。
            self.settings.mirrors.iter().take(1).collect()
        } else {
            ready
        };

        let mut errors: Vec<String> = Vec::new();
        // 所有镜像共享同一个截止时间：慢镜像/静默丢包不能把页面预算耗在逐个回退上。
        let deadline = Instant::now() + self.fetch_budget;
        for mirror in targets {
            let base = mirror.trim_end_matches('/');
            if base.is_empty() {
                continue;
            }
            if deadline.saturating_duration_since(Instant::now()).is_zero() {
                errors.push(format!(
                    "{base}: 目录抓取总预算 {}s 已耗尽",
                    self.fetch_budget.as_secs()
                ));
                break;
            }
            let result = if is_root_mirror(base) {
                let cached = mirror_cached
                    .as_ref()
                    .filter(|(url, _)| url.as_str() == base)
                    .map(|(_, cached)| cached);
                self.sync_one_mirror(base, cached, deadline, scope)
            } else {
                self.sync_one(base, legacy_cached.as_ref(), deadline, scope)
            };
            match result {
                Ok(triple) => {
                    self.mark_mirror_ok(base);
                    return triple;
                }
                Err(Failure::Rejected(r)) if r.kind == RejectKind::Signature => {
                    warn!(channel = %channel, source = base, reason = %r.kind.code(), detail = %r.detail, "商店目录验签失败");
                    self.audit_refresh_failure(&format!("reason={} {}", r.kind.code(), r.detail));
                    return self.fallback_or_empty(
                        legacy_cached.as_ref(),
                        mirror_cached.as_ref(),
                        CatalogState::Rejected,
                        &format!("验签失败：{}；已拒绝该清单并保留上次成功快照", r.detail),
                        &format!("验签失败：{}", r.detail),
                        scope,
                    );
                }
                Err(Failure::Rejected(r)) => {
                    // 摘要/seq 不一致按「该镜像不可信」跳过，继续尝试下一个镜像；
                    // 全部镜像都失败时回退到上次成功快照。
                    warn!(channel = %channel, source = base, reason = %r.kind.code(), detail = %r.detail, "镜像清单校验失败，已跳过");
                    self.audit_refresh_failure(&format!("reason={} {}", r.kind.code(), r.detail));
                    self.mark_mirror_failed(base);
                    errors.push(format!("{base}: reason={} {}", r.kind.code(), r.detail));
                }
                Err(Failure::Unavailable(u)) => {
                    self.mark_mirror_failed(base);
                    errors.push(format!("{base}: {}", u.0));
                }
            }
        }

        let detail = errors.join("；");
        self.audit_refresh_failure(&format!("reason=offline {detail}"));
        self.fallback_or_empty(
            legacy_cached.as_ref(),
            mirror_cached.as_ref(),
            CatalogState::Offline,
            &format!("镜像源不可达，正在使用本地缓存；点「刷新」可立即重试（{detail}）"),
            &format!("尚未连上任何镜像源，也没有本地缓存；请在「设置 → 商店目录」填写镜像地址后刷新（{detail}）"),
            scope,
        )
    }

    /// v2 根文档同步：根验签 → seq 防回滚 → 逐组件按摘要拉取 → 转换为内部索引。
    fn sync_one_mirror(
        &self,
        root_url: &str,
        cached: Option<&cache::CachedMirror>,
        deadline: Instant,
        scope: CatalogScope,
    ) -> Result<(CatalogSnapshot, Option<Index>, String), Failure> {
        let channel = &self.settings.channel;
        let cond = Conditional {
            etag: cached.and_then(|c| c.meta.etag_root.as_deref()),
            last_modified: cached.and_then(|c| c.meta.last_modified_root.as_deref()),
        };
        let reply = self
            .transport
            .get_within(root_url, &cond, remaining_budget(deadline)?)
            .map_err(|e| Unavailable(format!("根文档拉取失败: {e}")))?;
        // 组件与 `.sig` 都必须按跟随重定向后的最终地址解析。
        let effective_root = reply
            .final_url
            .clone()
            .unwrap_or_else(|| root_url.to_string());
        let (root_bytes, etag_root, last_modified_root, not_modified) = match reply.status {
            200 => (reply.body, reply.etag, reply.last_modified, false),
            304 => {
                let cached = cached
                    .ok_or_else(|| Unavailable("根文档返回 304，但本地没有可复用快照".into()))?;
                (
                    cached.root_bytes.clone(),
                    cached.meta.etag_root.clone(),
                    cached.meta.last_modified_root.clone(),
                    true,
                )
            }
            code => return Err(Unavailable(format!("根文档 HTTP {code}")).into()),
        };

        let root: MirrorRoot = serde_json::from_slice(&root_bytes)
            .map_err(|e| Unavailable(format!("根文档解析失败: {e}")))?;
        root.validate()
            .map_err(|e| Rejected::digest(format!("根文档校验失败: {e}")))?;
        if root.channel != *channel {
            return Err(Rejected::digest(format!(
                "根文档渠道 {} 与配置渠道 {channel} 不一致",
                root.channel
            ))
            .into());
        }
        for unknown in root.unknown_components() {
            warn!(
                source = root_url,
                component = unknown,
                "镜像根文档包含未知组件，已忽略"
            );
        }

        // 304 表示根文档未变：缓存里的根写入前已经验过签，但仍按「当前」策略再校验一次
        // （例如用户刚把 allow_unsigned 关掉，不能靠旧缓存绕过）。
        let (signature, signature_file) = if not_modified {
            let raw = cached.and_then(|c| c.signature.clone());
            let parsed = raw
                .as_ref()
                .and_then(|bytes| serde_json::from_slice::<SignatureFile>(bytes).ok());
            (raw, parsed)
        } else {
            let fetched = self.fetch_signature(&effective_root, deadline)?;
            let raw = fetched.as_ref().map(|(bytes, _)| bytes.clone());
            let parsed = fetched.map(|(_, sig)| sig);
            (raw, parsed)
        };
        self.check_signature_root(&root_bytes, signature_file.as_ref())?;

        if let Some(c) = cached {
            if root.seq < c.meta.seq {
                return Err(Rejected::seq(format!(
                    "根文档 seq {} 小于已见值 {}（防回滚）",
                    root.seq, c.meta.seq
                ))
                .into());
            }
        }

        let mut bodies = Bodies::default();
        let mut component_bytes = BTreeMap::new();
        for name in scope.components() {
            let name = *name;
            let Some(component) = root.component(name) else {
                continue;
            };
            mirror::validate_component_url(&effective_root, &component.url)
                .map_err(|e| Unavailable(format!("组件 {name} 地址被拒绝: {e}")))?;
            let absolute = mirror::resolve_url(&effective_root, &component.url)
                .map_err(|e| Unavailable(format!("组件 {name} 地址解析失败: {e}")))?;
            let bytes = match cached.and_then(|c| c.components.get(name)) {
                Some(bytes)
                    if bytes.len() as u64 == component.size
                        && hex::encode(Sha256::digest(bytes)) == component.sha256 =>
                {
                    bytes.clone()
                }
                _ => {
                    // 组件也必须吃总预算，不能被一个慢镜头把页面拖满。
                    let reply = self
                        .transport
                        .get_within(
                            &absolute,
                            &Conditional::default(),
                            remaining_budget(deadline)?,
                        )
                        .map_err(|e| Unavailable(format!("组件 {name} 拉取失败: {e}")))?;
                    if reply.status != 200 {
                        return Err(
                            Unavailable(format!("组件 {name} HTTP {}", reply.status)).into()
                        );
                    }
                    if reply.body.len() as u64 != component.size {
                        return Err(Unavailable(format!(
                            "组件 {name} 大小不符：声明 {} 字节，实得 {} 字节",
                            component.size,
                            reply.body.len()
                        ))
                        .into());
                    }
                    let actual = hex::encode(Sha256::digest(&reply.body));
                    if actual != component.sha256 {
                        return Err(Unavailable(format!(
                            "组件 {name} 摘要不符：声明 {}，实得 {actual}",
                            component.sha256
                        ))
                        .into());
                    }
                    reply.body
                }
            };
            let component = mirror::parse_component(name, &bytes)
                .map_err(|e| Unavailable(format!("组件 {name} 校验失败: {e}")))?;
            bodies
                .insert(name, component)
                .map_err(|e| Unavailable(e.to_string()))?;
            component_bytes.insert(name.to_string(), bytes);
        }

        let index = mirror::to_index(&root, &bodies, &effective_root)
            .map_err(|e| Unavailable(format!("镜像条目转换失败: {e}")))?;

        let fetched_at = now_rfc3339();
        let meta = cache::MirrorMeta {
            root_url: effective_root.clone(),
            channel: channel.clone(),
            seq: root.seq,
            fetched_at: fetched_at.clone(),
            key_id: self.current_key_id(),
            etag_root,
            last_modified_root,
        };
        if let Err(e) = cache::save_mirror(
            &self.admin_fs,
            &self.root,
            &cache::mirror_key(root_url),
            &root_bytes,
            signature.as_deref(),
            &component_bytes,
            &meta,
        ) {
            warn!(error = %e, "镜像缓存写入失败");
        }

        let (state, message) = if not_modified {
            (
                CatalogState::Cached,
                format!("目录未更新（304），展示 {root_url} 的本地缓存"),
            )
        } else {
            info!(channel = %channel, seq = root.seq, source = root_url, "镜像目录已更新");
            (
                CatalogState::Fresh,
                format!("已从 {root_url} 更新到 seq {}", root.seq),
            )
        };
        Ok((
            self.snapshot_from_index(
                &index,
                state,
                message,
                root_url.to_string(),
                fetched_at,
                scope,
            ),
            Some(index),
            root_url.to_string(),
        ))
    }

    fn check_signature_root(
        &self,
        root_bytes: &[u8],
        signature: Option<&SignatureFile>,
    ) -> Result<(), Failure> {
        let unsigned = signature.map(|s| s.is_placeholder()).unwrap_or(true);
        if unsigned {
            return if self.settings.allow_unsigned {
                Ok(())
            } else {
                Err(Rejected::signature(
                    "根文档未签名或签名为占位，默认拒绝（仅开发模式可显式允许）",
                )
                .into())
            };
        }
        let Some(key) = self.public_key.as_ref() else {
            return Err(
                Rejected::signature("根文档已签名，但客户端未配置固定 Ed25519 公钥").into(),
            );
        };
        verify::verify_root_signature(key, root_bytes, signature.unwrap())
            .map_err(|e| Rejected::signature(format!("根文档验签失败: {e}")).into())
    }

    fn sync_one(
        &self,
        base: &str,
        cached: Option<&cache::CachedCatalog>,
        deadline: Instant,
        scope: CatalogScope,
    ) -> Result<(CatalogSnapshot, Option<Index>, String), Failure> {
        let channel = &self.settings.channel;
        let manifest_url = format!("{base}/channels/{channel}/manifest.json");
        let cond = Conditional {
            etag: cached.and_then(|c| c.meta.etag_manifest.as_deref()),
            last_modified: cached.and_then(|c| c.meta.last_modified_manifest.as_deref()),
        };
        let reply = self
            .transport
            .get_within(&manifest_url, &cond, remaining_budget(deadline)?)
            .map_err(|e| Unavailable(format!("manifest 拉取失败: {e}")))?;
        let (manifest_bytes, etag_manifest, last_modified_manifest, not_modified) = match reply
            .status
        {
            200 => (reply.body, reply.etag, reply.last_modified, false),
            304 => {
                let c = cached
                    .ok_or_else(|| Unavailable("manifest 返回 304，但本地没有可复用快照".into()))?;
                (
                    c.manifest_bytes.clone(),
                    c.meta.etag_manifest.clone(),
                    c.meta.last_modified_manifest.clone(),
                    true,
                )
            }
            code => return Err(Unavailable(format!("manifest HTTP {code}")).into()),
        };

        let manifest: Manifest = serde_json::from_slice(&manifest_bytes)
            .map_err(|e| Unavailable(format!("manifest 解析失败: {e}")))?;
        manifest
            .validate()
            .map_err(|e| Rejected::digest(format!("manifest 校验失败: {e}")))?;
        if manifest.channel != *channel {
            return Err(Rejected::digest(format!(
                "manifest 渠道 {} 与配置渠道 {channel} 不一致",
                manifest.channel
            ))
            .into());
        }

        // 304 表示内容未变：复用原始签名，但仍按「当前」策略再校验一次
        // （例如用户刚关掉 allow_unsigned，不能靠旧缓存绕过）。
        let signature = if not_modified {
            let raw = cached.and_then(|c| c.signature.clone());
            let parsed = raw
                .as_ref()
                .and_then(|bytes| serde_json::from_slice::<SignatureFile>(bytes).ok());
            self.check_signature(&manifest_bytes, &manifest, parsed.as_ref())?;
            raw
        } else {
            let fetched = self.fetch_signature(&manifest_url, deadline)?;
            self.check_signature(
                &manifest_bytes,
                &manifest,
                fetched.as_ref().map(|(_, sig)| sig),
            )?;
            fetched.map(|(raw, _)| raw)
        };

        // 防回滚：seq 一旦见过更大的值，小值直接拒绝（不覆盖缓存）。
        if let Some(c) = cached {
            if manifest.seq < c.meta.seq {
                return Err(Rejected::seq(format!(
                    "清单 seq {} 小于已见值 {}（防回滚）",
                    manifest.seq, c.meta.seq
                ))
                .into());
            }
        }

        let index_url = format!("{base}/channels/{channel}/index.json");
        let cond = Conditional {
            etag: cached.and_then(|c| c.meta.etag_index.as_deref()),
            last_modified: cached.and_then(|c| c.meta.last_modified_index.as_deref()),
        };
        let reply = self
            .transport
            .get_within(&index_url, &cond, remaining_budget(deadline)?)
            .map_err(|e| Unavailable(format!("index 拉取失败: {e}")))?;
        let (index_bytes, etag_index, last_modified_index) = match reply.status {
            200 => (reply.body, reply.etag, reply.last_modified),
            304 => {
                let c = cached
                    .ok_or_else(|| Unavailable("index 返回 304，但本地没有可复用快照".into()))?;
                (
                    c.index_bytes.clone(),
                    c.meta.etag_index.clone(),
                    c.meta.last_modified_index.clone(),
                )
            }
            code => return Err(Unavailable(format!("index HTTP {code}")).into()),
        };

        if index_bytes.len() as u64 != manifest.index.size {
            return Err(Rejected::digest(format!(
                "索引大小与 manifest 声明不符：声明 {} 字节，实得 {} 字节",
                manifest.index.size,
                index_bytes.len()
            ))
            .into());
        }
        let actual = hex::encode(Sha256::digest(&index_bytes));
        if actual != manifest.index.sha256 {
            return Err(Rejected::digest(format!(
                "索引摘要与 manifest 不符：声明 {}，实得 {actual}",
                manifest.index.sha256
            ))
            .into());
        }

        let index: Index = serde_json::from_slice(&index_bytes)
            .map_err(|e| Rejected::digest(format!("索引解析失败: {e}")))?;
        if index.channel != manifest.channel || index.seq != manifest.seq {
            return Err(Rejected::digest(format!(
                "索引与 manifest 不一致：索引 {}/seq {}，manifest {}/seq {}",
                index.channel, index.seq, manifest.channel, manifest.seq
            ))
            .into());
        }
        index
            .validate(Some(&cache::blob_dir(&self.root)))
            .map_err(|e| Rejected::digest(format!("索引条目校验失败: {e}")))?;

        let fetched_at = now_rfc3339();
        let meta = cache::CacheMeta {
            channel: channel.clone(),
            seq: manifest.seq,
            fetched_at: fetched_at.clone(),
            source: base.to_string(),
            // 记录写入时生效的公钥指纹，供下次载入判断「是否已换钥」。
            key_id: self.current_key_id(),
            etag_manifest,
            last_modified_manifest,
            etag_index,
            last_modified_index,
        };
        if let Err(e) = cache::save(
            &self.admin_fs,
            &self.root,
            channel,
            &manifest_bytes,
            // 保存原始签名字节：重新序列化会改变字段顺序，验签输入就对不上了。
            signature.as_deref(),
            &index_bytes,
            &meta,
        ) {
            // 缓存写失败不影响本次展示，但下次仍需重新拉取。
            warn!(error = %e, "商店目录缓存写入失败");
        }

        let (state, message) = if not_modified {
            (
                CatalogState::Cached,
                format!("目录未更新（304），展示 {base} 的本地缓存"),
            )
        } else {
            info!(channel = %channel, seq = manifest.seq, source = base, "商店目录已更新");
            (
                CatalogState::Fresh,
                format!("已从 {base} 更新到 seq {}", manifest.seq),
            )
        };
        Ok((
            self.snapshot_from_index(&index, state, message, base.to_string(), fetched_at, scope),
            Some(index),
            base.to_string(),
        ))
    }

    /// 返回签名文件的**原始字节**与解析结果：缓存必须落原始字节，
    /// 重新序列化会改变字段顺序导致下次验签失败。
    fn fetch_signature(
        &self,
        manifest_url: &str,
        deadline: Instant,
    ) -> Result<Option<(Vec<u8>, SignatureFile)>, Failure> {
        let url = mirror::signature_url(manifest_url);
        let reply = self
            .transport
            .get_within(&url, &Conditional::default(), remaining_budget(deadline)?)
            .map_err(|e| Unavailable(format!("签名拉取失败: {e}")))?;
        match reply.status {
            200 => match serde_json::from_slice::<SignatureFile>(&reply.body) {
                Ok(sig) => Ok(Some((reply.body, sig))),
                Err(e) => Err(Rejected::signature(format!("签名文件解析失败: {e}")).into()),
            },
            404 => Ok(None),
            code => Err(Unavailable(format!("签名 HTTP {code}")).into()),
        }
    }

    fn check_signature(
        &self,
        manifest_bytes: &[u8],
        manifest: &Manifest,
        signature: Option<&SignatureFile>,
    ) -> Result<(), Failure> {
        let unsigned = signature.map(|s| s.is_placeholder()).unwrap_or(true);
        if unsigned {
            return if self.settings.allow_unsigned {
                Ok(())
            } else {
                Err(
                    Rejected::signature("渠道未签名或签名为占位，默认拒绝（仅开发模式可显式允许）")
                        .into(),
                )
            };
        }
        let Some(key) = self.public_key.as_ref() else {
            return Err(Rejected::signature("渠道已签名，但客户端未配置固定 Ed25519 公钥").into());
        };
        verify::verify_manifest(key, manifest_bytes, manifest, signature.unwrap())
            .map_err(|e| Rejected::signature(format!("验签失败: {e}")).into())
    }

    fn cached_snapshot(
        &self,
        cached: &cache::CachedCatalog,
        state: CatalogState,
        message: impl Into<String>,
        scope: CatalogScope,
    ) -> (CatalogSnapshot, Option<Index>, String) {
        let mut snap = self.snapshot_from_index(
            &cached.index,
            state,
            message.into(),
            cached.meta.source.clone(),
            cached.meta.fetched_at.clone(),
            scope,
        );
        snap.seq = Some(cached.manifest.seq);
        (snap, Some(cached.index.clone()), cached.meta.source.clone())
    }

    fn snapshot_from_index(
        &self,
        index: &Index,
        state: CatalogState,
        message: String,
        source: String,
        fetched_at: String,
        scope: CatalogScope,
    ) -> CatalogSnapshot {
        CatalogSnapshot {
            state,
            channel: index.channel.clone(),
            seq: Some(index.seq),
            fetched_at,
            source,
            message,
            entries: entries_of(index, scope),
            allow_unsigned: self.settings.allow_unsigned,
            key_configured: self.public_key.is_some(),
        }
    }
}

/// 撤包提示的唯一口径：`revoked[]` 优先于 `yanked`，两者都不命中则返回 `None`。
fn takedown_note(index: &Index, id: &str, version: &str) -> Option<String> {
    if let Some(entry) = index.revoked(id, version) {
        return Some(format!("该版本已被服务端撤回：{}", entry.reason));
    }
    let entry = index
        .plugins
        .iter()
        .find(|p| p.id == id && p.version == version && p.yanked)?;
    Some(match entry.yank_reason.as_deref() {
        Some(reason) if !reason.trim().is_empty() => {
            format!("该版本已被服务端下架：{reason}")
        }
        _ => "该版本已被服务端下架（yanked），请升级到新版本".to_string(),
    })
}

/// 应用模板提示（R2e）：独立吊销命名空间优先于 `yanked`。
fn app_note(index: &Index, entry: &crate::catalog::model::AppEntry) -> String {
    if let Some(revoked) = index.revoked_app(&entry.id, &entry.version) {
        return format!("已撤回：{}", revoked.reason);
    }
    if entry.yanked {
        return match entry.yank_reason.as_deref() {
            Some(reason) if !reason.trim().is_empty() => format!("已下架：{reason}"),
            _ => "已下架".into(),
        };
    }
    String::new()
}

/// 运行环境提示（R2e）：吊销 > 下架 > EOL。
fn runtime_note(index: &Index, entry: &crate::catalog::model::RuntimeEntry) -> String {
    if let Some(revoked) = index.revoked_runtime(&entry.kind, &entry.version) {
        return format!("已撤回：{}", revoked.reason);
    }
    if entry.yanked {
        return match entry.yank_reason.as_deref() {
            Some(reason) if !reason.trim().is_empty() => format!("已下架：{reason}"),
            _ => "已下架".into(),
        };
    }
    entry
        .eol
        .as_ref()
        .map(|eol| format!("已 EOL（{eol}）"))
        .unwrap_or_default()
}

/// 版本比较的唯一入口：与插件安装共用 `skiff_plugin::install::version_gt` 的语义。
fn version_cmp(a: &str, b: &str) -> std::cmp::Ordering {
    if version_gt(a, b) {
        std::cmp::Ordering::Greater
    } else if version_gt(b, a) {
        std::cmp::Ordering::Less
    } else {
        std::cmp::Ordering::Equal
    }
}

/// 四类条目 → 页面行。只做展示映射，不再引入新的语义。
///
/// **按 id 聚合**：目录里一个插件/应用/运行环境可以有多个版本，页面只出一行，
/// 行上带 `version_count` 与全部 `versions`；`version` 是「当前可安装/推荐」的版本。
/// 否则每版本一行会让商店出现大量重复行、条目计数虚高。
fn entries_of(index: &Index, scope: CatalogScope) -> CatalogEntries {
    CatalogEntries {
        plugins: if scope.includes_plugins() {
            grouped_plugins(index)
        } else {
            Vec::new()
        },
        apps: if scope.includes_apps() {
            grouped_apps(index)
        } else {
            Vec::new()
        },
        runtimes: if scope.includes_runtimes() {
            grouped_runtimes(index)
        } else {
            Vec::new()
        },
        upgrades: if scope.includes_upgrades() {
            grouped_upgrades(index)
        } else {
            Vec::new()
        },
    }
}

fn plugin_warn(index: &Index, p: &crate::catalog::model::PluginEntry) -> String {
    match (index.revoked(&p.id, &p.version), p.yanked) {
        (Some(r), _) => format!("已撤回：{}", r.reason),
        (None, true) => match p.yank_reason.as_deref() {
            Some(reason) if !reason.trim().is_empty() => format!("已撤回：{reason}"),
            _ => "已撤回".into(),
        },
        (None, false) => String::new(),
    }
}

fn grouped_plugins(index: &Index) -> Vec<CatalogItem> {
    use crate::catalog::model::PluginEntry;
    let mut groups: BTreeMap<&str, Vec<&PluginEntry>> = BTreeMap::new();
    for p in &index.plugins {
        groups.entry(p.id.as_str()).or_default().push(p);
    }
    groups
        .into_iter()
        .map(|(id, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows.iter().find(|p| plugin_warn(index, p).is_empty());
            let top = chosen.copied().unwrap_or(rows[0]);
            let compatibility = if top.requires.is_empty() {
                format!("API {}", top.api)
            } else {
                format!("API {} · {}", top.api, top.requires.join(", "))
            };
            let warn = if chosen.is_some() {
                String::new()
            } else {
                plugin_warn(index, top)
            };
            CatalogItem {
                name: id.to_string(),
                display_name: top.name.clone().unwrap_or_else(|| id.to_string()),
                categories: top.categories.clone(),
                version: top.version.clone(),
                source: index.channel.clone(),
                updated_at: top.published_at.clone(),
                compatibility,
                note: top.summary.clone(),
                install_note: if warn.is_empty() {
                    String::new()
                } else {
                    "目录中没有可安装的版本".into()
                },
                warn,
                installable: chosen.is_some(),
                action: "安装".into(),
                version_count: rows.len(),
                versions: rows.iter().map(|p| p.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_apps(index: &Index) -> Vec<CatalogItem> {
    use crate::catalog::model::AppEntry;
    let mut groups: BTreeMap<&str, Vec<&AppEntry>> = BTreeMap::new();
    for a in &index.apps {
        groups.entry(a.id.as_str()).or_default().push(a);
    }
    groups
        .into_iter()
        .map(|(id, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows.iter().find(|a| app_note(index, a).is_empty());
            let top = chosen.copied().unwrap_or(rows[0]);
            CatalogItem {
                name: id.to_string(),
                display_name: top.name.clone().unwrap_or_else(|| id.to_string()),
                categories: top.categories.clone(),
                version: top.version.clone(),
                source: index.channel.clone(),
                updated_at: index.generated_at.clone(),
                compatibility: format!("内核 ≥ {}", top.min_kernel),
                note: top.summary.clone(),
                warn: if chosen.is_some() {
                    String::new()
                } else {
                    app_note(index, top)
                },
                installable: chosen.is_some(),
                action: "安装".into(),
                install_note: if chosen.is_some() {
                    String::new()
                } else {
                    "目录中没有可安装的版本".into()
                },
                version_count: rows.len(),
                versions: rows.iter().map(|a| a.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_runtimes(index: &Index) -> Vec<CatalogItem> {
    let mut groups: BTreeMap<&str, Vec<&crate::catalog::model::RuntimeEntry>> = BTreeMap::new();
    for r in &index.runtimes {
        groups.entry(r.kind.as_str()).or_default().push(r);
    }
    groups
        .into_iter()
        .map(|(kind, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows
                .iter()
                .find(|r| r.default && runtime_note(index, r).is_empty())
                .or_else(|| rows.iter().find(|r| runtime_note(index, r).is_empty()));
            let top = chosen.copied().unwrap_or(rows[0]);
            CatalogItem {
                name: kind.to_string(),
                display_name: kind.to_string(),
                categories: Vec::new(),
                version: top.version.clone(),
                source: top.image.clone(),
                updated_at: index.generated_at.clone(),
                compatibility: format!(
                    "内核 ≥ {}{}",
                    top.api_min,
                    if top.default { " · 默认" } else { "" }
                ),
                note: top.image_digest.clone(),
                warn: if chosen.is_some() {
                    String::new()
                } else {
                    runtime_note(index, top)
                },
                installable: chosen.is_some(),
                action: "安装".into(),
                install_note: String::new(),
                version_count: rows.len(),
                versions: rows.iter().map(|r| r.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_upgrades(index: &Index) -> Vec<CatalogItem> {
    if index.upgrades.is_empty() {
        return Vec::new();
    }
    let mut rows: Vec<&crate::catalog::model::UpgradeEntry> = index.upgrades.iter().collect();
    rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
    let top = rows[0];
    vec![CatalogItem {
        name: "内核升级".into(),
        display_name: "内核升级".into(),
        categories: Vec::new(),
        version: top.version.clone(),
        source: format!("{} · {}", top.channel, top.arch),
        updated_at: index.generated_at.clone(),
        compatibility: format!("≥ {} · {}", top.min_from, top.arch),
        note: top.changelog_url.clone(),
        warn: String::new(),
        installable: true,
        action: "安装".into(),
        install_note: String::new(),
        version_count: rows.len(),
        versions: rows.iter().map(|u| u.version.clone()).collect(),
    }]
}

/// 同一 id 的可安装版本：`warn` 为空（未 yank、未命中 `revoked[]`）的最大版本。
///
/// **商店页选择器与安装 POST 共用这一处判定**：页面显示哪个版本，`prepare`
/// 就装哪个版本。`warn` 本身由 [`entries_of`] 从 `revoked[]` / `yanked` 推导，
/// 因此不存在第二套「最大版本」算法。
pub fn installable_versions(items: &[CatalogItem]) -> HashMap<String, String> {
    let mut out: HashMap<String, String> = HashMap::new();
    for it in items.iter().filter(|i| i.warn.is_empty()) {
        match out.get(&it.name) {
            Some(cur) if version_cmp(&it.version, cur) != std::cmp::Ordering::Greater => {}
            _ => {
                out.insert(it.name.clone(), it.version.clone());
            }
        }
    }
    out
}

/// 同一 id 的最高版本（不看 yank/吊销）：用于「全部不可安装」时在原行展示原因。
pub fn newest_versions(items: &[CatalogItem]) -> HashMap<String, String> {
    let mut out: HashMap<String, String> = HashMap::new();
    for it in items {
        match out.get(&it.name) {
            Some(cur) if version_cmp(&it.version, cur) != std::cmp::Ordering::Greater => {}
            _ => {
                out.insert(it.name.clone(), it.version.clone());
            }
        }
    }
    out
}

/// 索引级入口：与 [`installable_versions`] 同一口径（先映射成页面行再选最大）。
fn installable_version_in(index: &Index, id: &str) -> Option<String> {
    installable_versions(&entries_of(index, CatalogScope::Plugins).plugins).remove(id)
}

/// 距本轮抓取截止时间还剩多少；耗尽即按「拉取超时」失败，不再发起新请求。
fn remaining_budget(deadline: Instant) -> Result<Duration, Failure> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    if remaining.is_zero() {
        Err(Unavailable("目录抓取超时（总预算已耗尽）".into()).into())
    } else {
        Ok(remaining)
    }
}

/// 磁盘快照是否仍在 JSON TTL 内。按 `meta.json` 的 `fetched_at` 判定，跨进程有效；
/// 时间戳缺失/无法解析一律视为过期（宁可多拉一次，不把坏元数据当新鲜）。
fn cache_fresh(fetched_at: &str) -> bool {
    let Ok(at) = chrono::DateTime::parse_from_rfc3339(fetched_at) else {
        return false;
    };
    let age = chrono::Utc::now().signed_duration_since(at.with_timezone(&chrono::Utc));
    age < chrono::Duration::from_std(DEFAULT_TTL).unwrap_or(chrono::Duration::days(1))
}

fn now_rfc3339() -> String {
    chrono::Utc::now().to_rfc3339_opts(SecondsFormat::Secs, true)
}

/// 镜像地址形态：以 `.json` 结尾的按 v2 根文档处理，其余按旧渠道基址处理。
fn is_root_mirror(url: &str) -> bool {
    let path = url.split(['?', '#']).next().unwrap_or(url);
    path.ends_with(".json")
}

#[cfg(test)]
mod tests;
