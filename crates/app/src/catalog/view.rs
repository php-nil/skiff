//! 目录的展示词汇：状态、页面行与「索引 → 页面行」的映射。
//!
//! 索引到行的映射只在 [`entries_of`] 一处完成；`installable_versions` 与
//! `newest_versions` 共用 [`version_cmp`] 的比较语义，不存在第二套「最大版本」算法。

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

/// 撤包提示的唯一口径：`revoked[]` 优先于 `yanked`，两者都不命中则返回 `None`。
pub(super) fn takedown_note(index: &Index, id: &str, version: &str) -> Option<String> {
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
fn app_note(index: &Index, entry: &AppEntry) -> String {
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
fn runtime_note(index: &Index, entry: &RuntimeEntry) -> String {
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
pub(super) fn version_cmp(a: &str, b: &str) -> std::cmp::Ordering {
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

fn plugin_warn(index: &Index, p: &PluginEntry) -> String {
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
    let mut rows: Vec<&UpgradeEntry> = index.upgrades.iter().collect();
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
pub(super) fn installable_version_in(index: &Index, id: &str) -> Option<String> {
    installable_versions(&entries_of(index, CatalogScope::Plugins).plugins).remove(id)
}
