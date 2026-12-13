//! 目录的领域词汇：状态、目录行与「索引 → 目录行」的映射。
//!
//! **这里只产出领域事实，不产展示文案**（2026-12-13 D10 收口）：撤包是
//! [`Takedown`]（撤回 / 下架 / EOL 三类事实），兼容性是 [`Compat`]（API 等级、
//! 能力依赖、内核下限），按钮文案与中文说明一律在 `web` 的
//! `views::store` 拼——`app` 不再持任何只有页面会读的视图形状。
//!
//! 索引到行的映射只在 [`entries_of`] 一处完成；「当前可安装版本」由
//! [`installable_versions`] 基于行上的 `installable` 选出，比较语义只有
//! [`version_cmp`] 一份，不存在第二套「最大版本」算法。

use std::collections::{BTreeMap, HashMap};

use skiff_plugin::install::version_gt;

use super::mirror;
use super::model::{AppEntry, Index, PluginEntry, RuntimeEntry, UpgradeEntry};
use super::CatalogSettings;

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

/// 撤包事实。三种来源互斥，按「吊销 > 下架 > EOL」取第一条命中的。
///
/// 只记事实与原始原因，具体措辞（「该版本已被服务端撤回：…」）由 `web` 决定。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Takedown {
    /// 服务端 `revoked[]` 命中：整份清单里该 `(id, version)` 被吊销。
    Revoked { reason: String },
    /// 条目自身 `yanked`：已下架，可能带原因。
    Yanked { reason: Option<String> },
    /// 运行环境到 EOL 日期（不是「已过期」，只是终点日）。
    Eol { date: String },
}

impl Takedown {
    /// 原始原因（EOL 返回日期）。空串表示「下架但没写原因」。
    pub fn reason(&self) -> &str {
        match self {
            Self::Revoked { reason } => reason,
            Self::Yanked { reason } => reason.as_deref().unwrap_or(""),
            Self::Eol { date } => date,
        }
    }
}

/// 兼容性声明：服务这个条目要求的 API 等级 / 能力 / 内核下限。
///
/// 展示文案（`API 1.3 · docker, fs` / `内核 ≥ 1.2.0 · 默认`）在 `web` 拼；
/// 这里保留结构化字段，避免把「· 默认」这类排版写进内核。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Compat {
    /// 插件：API 等级与所需宿主能力面。
    Plugin { api: String, requires: Vec<String> },
    /// Docker 应用模板：内核下限。
    App { min_kernel: String },
    /// 运行环境：API 下限与是否为该类型默认版本。
    Runtime { api_min: String, default: bool },
    /// 内核升级包：可升级来源下限与架构。
    Upgrade { min_from: String, arch: String },
}

/// 页面的一行（四类条目共用一套列）。**只含领域数据**。
#[derive(Debug, Clone)]
pub struct CatalogRow {
    /// 稳定标识（安装 POST 用它）。
    pub name: String,
    /// 条目自称的展示名；空则用 `name`。
    pub display_name: String,
    pub categories: Vec<String>,
    pub version: String,
    /// 来源：渠道名或镜像引用。
    pub source: String,
    pub updated_at: String,
    pub compat: Compat,
    pub note: String,
    /// 非空表示该行是「全部不可安装」时的最高版本，且带撤包/下架/EOL 事实。
    pub takedown: Option<Takedown>,
    /// 该行是否为当前可安装版本（商店页选择器与安装 POST 同源）。
    pub installable: bool,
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
            Self::All => mirror::COMPONENTS,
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
    pub plugins: Vec<CatalogRow>,
    pub apps: Vec<CatalogRow>,
    pub runtimes: Vec<CatalogRow>,
    pub upgrades: Vec<CatalogRow>,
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
    pub(super) fn empty(settings: &CatalogSettings, state: CatalogState, message: String) -> Self {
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

/// 指定 `(id, version)` 的撤包事实：`revoked[]` 优先于 `yanked`。
pub(super) fn takedown_of(index: &Index, id: &str, version: &str) -> Option<Takedown> {
    if let Some(entry) = index.revoked(id, version) {
        return Some(Takedown::Revoked {
            reason: entry.reason.clone(),
        });
    }
    let entry = index
        .plugins
        .iter()
        .find(|p| p.id == id && p.version == version && p.yanked)?;
    Some(Takedown::Yanked {
        reason: non_empty(entry.yank_reason.as_deref()),
    })
}

fn non_empty(reason: Option<&str>) -> Option<String> {
    reason
        .map(str::trim)
        .filter(|r| !r.is_empty())
        .map(str::to_string)
}

/// 应用模板提示（R2e）：独立吊销命名空间优先于 `yanked`。
fn app_takedown(index: &Index, entry: &AppEntry) -> Option<Takedown> {
    if let Some(revoked) = index.revoked_app(&entry.id, &entry.version) {
        return Some(Takedown::Revoked {
            reason: revoked.reason.clone(),
        });
    }
    entry.yanked.then(|| Takedown::Yanked {
        reason: non_empty(entry.yank_reason.as_deref()),
    })
}

/// 运行环境提示（R2e）：吊销 > 下架 > EOL。
fn runtime_takedown(index: &Index, entry: &RuntimeEntry) -> Option<Takedown> {
    if let Some(revoked) = index.revoked_runtime(&entry.kind, &entry.version) {
        return Some(Takedown::Revoked {
            reason: revoked.reason.clone(),
        });
    }
    if entry.yanked {
        return Some(Takedown::Yanked {
            reason: non_empty(entry.yank_reason.as_deref()),
        });
    }
    entry
        .eol
        .as_ref()
        .map(|date| Takedown::Eol { date: date.clone() })
}

/// 版本比较的唯一入口：与插件安装共用 `skiff_plugin::install::version_gt` 的语义。
pub(super) fn version_cmp(a: &str, b: &str) -> std::cmp::Ordering {
    if version_gt(a, b) {
        std::cmp::Ordering::Greater
    } else if version_gt(b, a) {
        std::cmp::Ordering::Less
    } else {
        std::cmp::Ordering::Equal
    }
}

/// 四类条目 → 目录行。只做领域映射，不拼文案。
///
/// **按 id 聚合**：目录里一个插件/应用/运行环境可以有多个版本，页面只出一行，
/// 行上带 `version_count` 与全部 `versions`；`version` 是「当前可安装/推荐」的版本。
/// 否则每版本一行会让商店出现大量重复行、条目计数虚高。
pub(super) fn entries_of(index: &Index, scope: CatalogScope) -> CatalogEntries {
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

fn grouped_plugins(index: &Index) -> Vec<CatalogRow> {
    let mut groups: BTreeMap<&str, Vec<&PluginEntry>> = BTreeMap::new();
    for p in &index.plugins {
        groups.entry(p.id.as_str()).or_default().push(p);
    }
    groups
        .into_iter()
        .map(|(id, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows
                .iter()
                .find(|p| takedown_of(index, &p.id, &p.version).is_none());
            let top = chosen.copied().unwrap_or(rows[0]);
            CatalogRow {
                name: id.to_string(),
                display_name: top.name.clone().unwrap_or_else(|| id.to_string()),
                categories: top.categories.clone(),
                version: top.version.clone(),
                source: index.channel.clone(),
                updated_at: top.published_at.clone(),
                compat: Compat::Plugin {
                    api: top.api.clone(),
                    requires: top.requires.clone(),
                },
                note: top.summary.clone(),
                takedown: if chosen.is_some() {
                    None
                } else {
                    takedown_of(index, &top.id, &top.version)
                },
                installable: chosen.is_some(),
                version_count: rows.len(),
                versions: rows.iter().map(|p| p.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_apps(index: &Index) -> Vec<CatalogRow> {
    let mut groups: BTreeMap<&str, Vec<&AppEntry>> = BTreeMap::new();
    for a in &index.apps {
        groups.entry(a.id.as_str()).or_default().push(a);
    }
    groups
        .into_iter()
        .map(|(id, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows.iter().find(|a| app_takedown(index, a).is_none());
            let top = chosen.copied().unwrap_or(rows[0]);
            CatalogRow {
                name: id.to_string(),
                display_name: top.name.clone().unwrap_or_else(|| id.to_string()),
                categories: top.categories.clone(),
                version: top.version.clone(),
                source: index.channel.clone(),
                updated_at: index.generated_at.clone(),
                compat: Compat::App {
                    min_kernel: top.min_kernel.clone(),
                },
                note: top.summary.clone(),
                takedown: if chosen.is_some() {
                    None
                } else {
                    app_takedown(index, top)
                },
                installable: chosen.is_some(),
                version_count: rows.len(),
                versions: rows.iter().map(|a| a.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_runtimes(index: &Index) -> Vec<CatalogRow> {
    let mut groups: BTreeMap<&str, Vec<&RuntimeEntry>> = BTreeMap::new();
    for r in &index.runtimes {
        groups.entry(r.kind.as_str()).or_default().push(r);
    }
    groups
        .into_iter()
        .map(|(kind, mut rows)| {
            rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
            let chosen = rows
                .iter()
                .find(|r| r.default && runtime_takedown(index, r).is_none())
                .or_else(|| rows.iter().find(|r| runtime_takedown(index, r).is_none()));
            let top = chosen.copied().unwrap_or(rows[0]);
            CatalogRow {
                name: kind.to_string(),
                display_name: kind.to_string(),
                categories: Vec::new(),
                version: top.version.clone(),
                source: top.image.clone(),
                updated_at: index.generated_at.clone(),
                compat: Compat::Runtime {
                    api_min: top.api_min.clone(),
                    default: top.default,
                },
                note: top.image_digest.clone(),
                takedown: if chosen.is_some() {
                    None
                } else {
                    runtime_takedown(index, top)
                },
                installable: chosen.is_some(),
                version_count: rows.len(),
                versions: rows.iter().map(|r| r.version.clone()).collect(),
            }
        })
        .collect()
}

fn grouped_upgrades(index: &Index) -> Vec<CatalogRow> {
    if index.upgrades.is_empty() {
        return Vec::new();
    }
    let mut rows: Vec<&UpgradeEntry> = index.upgrades.iter().collect();
    rows.sort_by(|a, b| version_cmp(&b.version, &a.version));
    let top = rows[0];
    vec![CatalogRow {
        // 升级通道是全局单行，不属于某个插件；`name` 用稳定 id，展示名由 `web` 定。
        name: "kernel".into(),
        display_name: String::new(),
        categories: Vec::new(),
        version: top.version.clone(),
        source: top.channel.clone(),
        updated_at: index.generated_at.clone(),
        compat: Compat::Upgrade {
            min_from: top.min_from.clone(),
            arch: top.arch.clone(),
        },
        note: top.changelog_url.clone(),
        takedown: None,
        installable: true,
        version_count: rows.len(),
        versions: rows.iter().map(|u| u.version.clone()).collect(),
    }]
}

/// 同一 id 的可安装版本：`installable` 为真（未 yank、未命中 `revoked[]`）的最大版本。
///
/// **商店页选择器与安装 POST 共用这一处判定**：页面显示哪个版本，`prepare`
/// 就装哪个版本。`installable` 本身由 [`entries_of`] 从 `revoked[]` / `yanked` 推导，
/// 因此不存在第二套「最大版本」算法。
pub fn installable_versions(items: &[CatalogRow]) -> HashMap<String, String> {
    let mut out: HashMap<String, String> = HashMap::new();
    for it in items.iter().filter(|i| i.installable) {
        match out.get(&it.name) {
            Some(cur) if version_cmp(&it.version, cur) != std::cmp::Ordering::Greater => {}
            _ => {
                out.insert(it.name.clone(), it.version.clone());
            }
        }
    }
    out
}

/// 索引级入口：与 [`installable_versions`] 同一口径（先映射成目录行再选最大）。
pub(super) fn installable_version_in(index: &Index, id: &str) -> Option<String> {
    installable_versions(&entries_of(index, CatalogScope::Plugins).plugins).remove(id)
}
