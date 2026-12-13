//! 目录客户端的服务主体：装配、TTL 记忆、镜像退避与回退编排。
//!
//! 联网同步（v2 镜像根文档 / 旧渠道 manifest）、验签与 blob 下载在
//! [`super::sync`]；展示词汇与「索引 → 页面行」映射在 [`super::view`]。

use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use sha2::{Digest, Sha256};
use skiff_plugin::install::version_gt;
use skiff_store::Db;
use tracing::{error, info, warn};

use crate::admin_fs::AdminFs;

use super::cache;
use super::fetch::{SharedTransport, UreqTransport};
use super::mirror::{self, Bodies};
use super::model::{Index, SignatureFile};
use super::sync::Failure;
use super::view::{
    entries_of, installable_version_in, installable_versions, takedown_of, version_cmp,
    CatalogScope, CatalogSnapshot, CatalogState, Takedown,
};
use super::{
    CatalogSettings, DownloadError, PluginPackage, UpgradePackage, DEFAULT_TTL, FAILURE_TTL,
    FETCH_BUDGET,
};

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

/// 镜像连续失败后的退避基数：10s → 20s → 40s …（只影响自动刷新，手动刷新绕过）。
const MIRROR_BACKOFF_BASE: Duration = Duration::from_secs(10);
/// 单个镜像的退避上限：到期后自动刷新会再给它一次机会。
const MIRROR_BACKOFF_MAX: Duration = Duration::from_secs(300);

pub struct CatalogService {
    pub(super) settings: CatalogSettings,
    pub(super) root: PathBuf,
    pub(super) transport: SharedTransport,
    pub(super) public_key: Option<[u8; 32]>,
    memo: Mutex<HashMap<CatalogScope, Memo>>,
    /// 按镜像基地址记录的失败退避，避免慢/死镜像每次自动刷新都白等一个超时。
    health: Mutex<HashMap<String, MirrorHealth>>,
    /// 单次刷新的总预算（所有镜像共享）；测试可注入短预算。
    pub(super) fetch_budget: Duration,
    /// 失败审计出口。未装配时只记日志：目录判定不依赖数据库可用性。
    audit_db: OnceLock<Arc<Db>>,
    /// 缓存落盘的内核文件通道（`<data_dir>/catalog/` 是内核自己维护的缓存）。
    pub(super) admin_fs: Arc<AdminFs>,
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
            .and_then(|raw| super::verify::parse_public_key(raw).ok());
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

    /// 已装版本的撤包事实：只读内存快照或本地缓存，不联网。
    ///
    /// 页面用它给「已安装但已被撤包/吊销」的插件加一条提示；离线、无镜像、
    /// 目录未刷新时同样可用，因为信息来自上次验签通过的签名索引。
    /// 返回事实本身（[`Takedown`]），措辞由 `web` 决定。
    pub fn cached_takedown(&self, id: &str, version: &str) -> Option<Takedown> {
        if !self.settings.enabled {
            return None;
        }
        if let Ok(memo) = self.memo.lock() {
            if let Some(index) = memo
                .get(&CatalogScope::Plugins)
                .and_then(|m| m.index.as_ref())
            {
                return takedown_of(index, id, version);
            }
        }
        takedown_of(&self.cached_index()?, id, version)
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
                // 按 scope 局部刷新会把其它组件留在旧快照里。当前 scope 的组件
                // 从未落盘时，复用缓存会把「没拉过」显示成「空目录」；视为未命中，
                // 交给 load() 走一次补齐拉取（根文档 304 时只补缺的组件）。
                if !mirror_cache_covers(&cached.root, &cached.components, scope) {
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
            if ok {
                // 一次成功刷新可能换根或换组件摘要，其它 scope 的 memo 可能已过期；
                // 清掉后让它们回读磁盘缓存（缺组件时再由完整性检查补齐）。
                memo.clear();
            }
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
    pub(super) fn current_key_id(&self) -> Option<String> {
        self.public_key.as_ref().map(super::verify::key_id_of)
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
        for name in mirror::COMPONENTS {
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

    /// 把记忆结果的时间戳拨到指定时刻（仅测试用：模拟 TTL/冷却到期）。
    #[cfg(test)]
    pub(super) fn rewind_memo(&self, scope: CatalogScope, at: Instant) {
        if let Ok(mut memo) = self.memo.lock() {
            if let Some(m) = memo.get_mut(&scope) {
                m.at = at;
            }
        }
    }

    pub(super) fn load(
        &self,
        force: bool,
        scope: CatalogScope,
    ) -> (CatalogSnapshot, Option<Index>, String) {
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
        // 所有镜像共享同一个截止时间（慢镜像/静默丢包不能把页面预算耗在逐个回退上），
        // 但**每个源只拿自己那一份**（`mirror_budget` 按剩余源数均分）：否则首个源
        // 不可达时会独吞整份预算，备用源连一次机会都没有——出厂默认 raw 在前、
        // jsDelivr 回落，raw 被丢包的网络里首启商店就成了空态（2026-12-10 上机实测）。
        let deadline = Instant::now() + self.fetch_budget;
        let sources_total = targets.len();
        for (idx, mirror) in targets.iter().enumerate() {
            let base = mirror.trim_end_matches('/');
            if base.is_empty() {
                continue;
            }
            let left = deadline.saturating_duration_since(Instant::now());
            if left.is_zero() {
                errors.push(format!(
                    "{base}: 目录抓取总预算 {}s 已耗尽",
                    self.fetch_budget.as_secs()
                ));
                break;
            }
            let mirror_deadline = Instant::now() + super::mirror_budget(left, sources_total - idx);
            let result = if is_root_mirror(base) {
                let cached = mirror_cached
                    .as_ref()
                    .filter(|(url, _)| url.as_str() == base)
                    .map(|(_, cached)| cached);
                self.sync_one_mirror(base, cached, mirror_deadline, scope)
            } else {
                self.sync_one(base, legacy_cached.as_ref(), mirror_deadline, scope)
            };
            match result {
                Ok(triple) => {
                    self.mark_mirror_ok(base);
                    return triple;
                }
                Err(Failure::Rejected(r)) if r.kind == super::sync::RejectKind::Signature => {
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

    pub(super) fn snapshot_from_index(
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

/// 缓存根声明的当前 scope 组件是否都已落盘**且与根摘要一致**。
/// 只判存在不够：根换版后旧组件仍在盘上，复用会把旧清单混进新根。
fn mirror_cache_covers(
    root: &mirror::MirrorRoot,
    components: &BTreeMap<String, Vec<u8>>,
    scope: CatalogScope,
) -> bool {
    scope.components().iter().all(|name| {
        // 根里根本没声明的组件视为「该类数据为空」，不算缺缓存。
        let Some(component) = root.component(name) else {
            return true;
        };
        components.get(*name).is_some_and(|bytes| {
            bytes.len() as u64 == component.size
                && hex::encode(Sha256::digest(bytes)) == component.sha256
        })
    })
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

/// 镜像地址形态：以 `.json` 结尾的按 v2 根文档处理，其余按旧渠道基址处理。
fn is_root_mirror(url: &str) -> bool {
    let path = url.split(['?', '#']).next().unwrap_or(url);
    path.ends_with(".json")
}

#[cfg(test)]
mod coverage_tests {
    use super::*;
    use crate::catalog::mirror::{ComponentRef, MirrorRoot};

    fn component(url: &str, bytes: &[u8]) -> ComponentRef {
        ComponentRef {
            url: url.to_string(),
            sha256: hex::encode(Sha256::digest(bytes)),
            size: bytes.len() as u64,
        }
    }

    fn root() -> MirrorRoot {
        MirrorRoot {
            schema: "skiff.mirror/v1".to_string(),
            id: "test".to_string(),
            channel: "stable".to_string(),
            generated_at: "2026-12-09T00:00:00Z".to_string(),
            seq: 1,
            components: BTreeMap::from([
                (
                    mirror::COMP_PLUGINS.to_string(),
                    component("plugins.json", b"plugins"),
                ),
                (
                    mirror::COMP_DOCKER_APPS.to_string(),
                    component("docker-apps.json", b"apps"),
                ),
            ]),
        }
    }

    #[test]
    fn missing_scoped_component_is_not_covered() {
        let root = root();
        let only_plugins =
            BTreeMap::from([(mirror::COMP_PLUGINS.to_string(), b"plugins".to_vec())]);
        assert!(mirror_cache_covers(
            &root,
            &only_plugins,
            CatalogScope::Plugins
        ));
        assert!(
            !mirror_cache_covers(&root, &only_plugins, CatalogScope::DockerApps),
            "只拉过插件时，Docker 应用页必须视为未命中缓存"
        );
        assert!(
            !mirror_cache_covers(&root, &only_plugins, CatalogScope::All),
            "全量 scope 缺任一组件也不算覆盖"
        );
    }

    #[test]
    fn stale_component_digest_is_not_covered() {
        let root = root();
        // 旧根留下的插件字节仍在盘上，但摘要已不匹配：必须视为未命中。
        let stale = BTreeMap::from([(mirror::COMP_PLUGINS.to_string(), b"old-plugins".to_vec())]);
        assert!(!mirror_cache_covers(&root, &stale, CatalogScope::Plugins));
    }

    #[test]
    fn component_absent_from_root_counts_as_empty() {
        let root = root();
        let none = BTreeMap::new();
        // 根里没声明 runtime_images：该类数据本就为空，不应阻止缓存复用。
        assert!(mirror_cache_covers(
            &root,
            &none,
            CatalogScope::RuntimeImages
        ));
    }
}
