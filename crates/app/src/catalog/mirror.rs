//! v2 镜像协议：根文档 + 四个组件清单（`skiff.mirror/v1`）。
//!
//! 契约见 `docs/plugin/SKIFF_SERVER/10-MIRROR-V2.md`。本模块只负责结构、字段校验与
//! 到内部 [`Index`] 的转换；拉取、验签、防回滚与缓存由 [`super::CatalogService`] 负责。
//! 组件里的包地址允许任意 `https://` 或相对路径，完整性只认 `sha256 + size`。

use std::collections::{BTreeMap, BTreeSet};

use serde::Deserialize;

use super::model::{
    validate_api, validate_channel, validate_plain_version, validate_semver,
    validate_sha256_digest, validate_summary, validate_timestamp, AppEntry, Index, PluginEntry,
    RevokedEntry, RuntimeEntry, UpgradeEntry, INDEX_SCHEMA,
};
use crate::sites::runtime_catalog;

// 镜像协议的 schema 标识与组件键：与服务端生成侧共用同一份契约常量。
pub use skiff_catalog_fmt::mirror::{
    COMPONENTS, COMP_DOCKER_APPS, COMP_KERNEL_UPGRADES, COMP_PLUGINS, COMP_RUNTIME_IMAGES,
    DOCKER_APPS_SCHEMA, KERNEL_UPGRADES_SCHEMA, PLUGINS_SCHEMA, ROOT_SCHEMA, RUNTIME_IMAGES_SCHEMA,
};

#[derive(Debug, Clone, Deserialize)]
pub struct MirrorRoot {
    pub schema: String,
    pub id: String,
    pub channel: String,
    pub generated_at: String,
    pub seq: u64,
    pub components: BTreeMap<String, ComponentRef>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct ComponentRef {
    pub url: String,
    pub sha256: String,
    pub size: u64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Category {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct RevokedItem {
    pub id: String,
    pub version: String,
    #[serde(default)]
    pub sha256: Option<String>,
    pub reason: String,
    pub at: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PluginsDoc {
    pub schema: String,
    pub generated_at: String,
    #[serde(default)]
    pub categories: Vec<Category>,
    #[serde(default)]
    pub items: Vec<PluginItem>,
    #[serde(default)]
    pub revoked: Vec<RevokedItem>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PluginItem {
    pub id: String,
    #[serde(default)]
    pub name: String,
    pub summary: String,
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default)]
    pub keywords: Vec<String>,
    pub versions: Vec<PluginVersion>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PluginVersion {
    pub version: String,
    pub api: String,
    #[serde(default)]
    pub requires: Vec<String>,
    pub published_at: String,
    #[serde(default)]
    pub yanked: bool,
    #[serde(default)]
    pub yank_reason: Option<String>,
    pub pkg_sha256: String,
    pub pkg_url: String,
    pub size: u64,
}

#[derive(Debug, Clone, Deserialize)]
pub struct DockerAppsDoc {
    pub schema: String,
    pub generated_at: String,
    #[serde(default)]
    pub categories: Vec<Category>,
    #[serde(default)]
    pub items: Vec<DockerAppItem>,
    #[serde(default)]
    pub revoked: Vec<RevokedItem>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct DockerAppItem {
    pub id: String,
    #[serde(default)]
    pub name: String,
    pub summary: String,
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default)]
    pub keywords: Vec<String>,
    #[serde(default)]
    pub icon: Option<String>,
    #[serde(default)]
    pub homepage: Option<String>,
    #[serde(default)]
    pub featured: bool,
    pub versions: Vec<DockerAppVersion>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct DockerAppVersion {
    pub version: String,
    pub min_kernel: String,
    pub compose_sha256: String,
    pub compose_url: String,
    pub size: u64,
    pub published_at: String,
    #[serde(default)]
    pub yanked: bool,
    #[serde(default)]
    pub yank_reason: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct RuntimeImagesDoc {
    pub schema: String,
    pub generated_at: String,
    #[serde(default)]
    pub kinds: BTreeMap<String, RuntimeKindDoc>,
    #[serde(default)]
    pub revoked: Vec<RevokedItem>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct RuntimeKindDoc {
    #[serde(default)]
    pub default: Option<String>,
    #[serde(default)]
    pub versions: Vec<RuntimeVersion>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct RuntimeVersion {
    pub version: String,
    pub image: String,
    pub image_digest: String,
    #[serde(default)]
    pub eol: Option<String>,
    pub api_min: String,
    #[serde(default)]
    pub yanked: bool,
    #[serde(default)]
    pub yank_reason: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct KernelUpgradesDoc {
    pub schema: String,
    pub generated_at: String,
    #[serde(default)]
    pub items: Vec<UpgradeItem>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct UpgradeItem {
    pub version: String,
    pub arch: String,
    #[serde(default)]
    pub channel: Option<String>,
    pub min_from: String,
    pub changelog_url: String,
    pub pkg_sha256: String,
    pub pkg_url: String,
    pub size: u64,
}

/// 已解析的组件集合。
#[derive(Debug, Default, Clone)]
pub struct Bodies {
    pub plugins: Option<PluginsDoc>,
    pub docker_apps: Option<DockerAppsDoc>,
    pub runtime_images: Option<RuntimeImagesDoc>,
    pub kernel_upgrades: Option<KernelUpgradesDoc>,
}

pub enum Component {
    Plugins(PluginsDoc),
    DockerApps(DockerAppsDoc),
    RuntimeImages(RuntimeImagesDoc),
    KernelUpgrades(KernelUpgradesDoc),
}

impl Bodies {
    pub fn insert(&mut self, name: &str, component: Component) -> Result<(), String> {
        match (name, component) {
            (COMP_PLUGINS, Component::Plugins(doc)) => self.plugins = Some(doc),
            (COMP_DOCKER_APPS, Component::DockerApps(doc)) => self.docker_apps = Some(doc),
            (COMP_RUNTIME_IMAGES, Component::RuntimeImages(doc)) => self.runtime_images = Some(doc),
            (COMP_KERNEL_UPGRADES, Component::KernelUpgrades(doc)) => {
                self.kernel_upgrades = Some(doc)
            }
            (name, _) => return Err(format!("组件类型与键名不匹配: {name}")),
        }
        Ok(())
    }
}

impl MirrorRoot {
    pub fn validate(&self) -> Result<(), String> {
        if self.schema != ROOT_SCHEMA {
            return Err(format!("根文档 schema 非法: {}", self.schema));
        }
        if self.id.is_empty() || self.id.chars().count() > 128 {
            return Err("根文档 id 必须是 1..=128 个字符".into());
        }
        validate_channel(&self.channel)?;
        validate_timestamp(&self.generated_at)?;
        if self.seq == 0 {
            return Err("根文档 seq 必须从 1 开始".into());
        }
        if self.components.is_empty() {
            return Err("根文档 components 不能为空".into());
        }
        if !COMPONENTS
            .iter()
            .any(|name| self.components.contains_key(*name))
        {
            return Err("根文档 components 至少包含一个已知组件".into());
        }
        for (name, component) in &self.components {
            if !name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
                return Err(format!("组件键名非法: {name}"));
            }
            if component.url.trim().is_empty() {
                return Err(format!("组件 {name} 缺少 url"));
            }
            // 组件地址允许相对路径（相对根文档解析）；显式写了其它协议才拒绝。
            if component.url.contains("://") && !is_http_url(&component.url) {
                return Err(format!(
                    "组件 {name} 的 url 只支持 http(s) 或相对路径: {}",
                    component.url
                ));
            }
            super::model::validate_hex64(&component.sha256, &format!("组件 {name} 摘要"))?;
            if component.size == 0 {
                return Err(format!("组件 {name} 的 size 必须大于 0"));
            }
        }
        Ok(())
    }

    /// 契约之外的组件键：调用方记日志后忽略。
    pub fn unknown_components(&self) -> Vec<&str> {
        self.components
            .keys()
            .map(String::as_str)
            .filter(|name| !COMPONENTS.contains(name))
            .collect()
    }

    pub fn component(&self, name: &str) -> Option<&ComponentRef> {
        self.components.get(name)
    }
}

/// 按组件键解析并校验文档。未知键由调用方跳过，不进入这里。
pub fn parse_component(name: &str, bytes: &[u8]) -> Result<Component, String> {
    match name {
        COMP_PLUGINS => {
            let doc: PluginsDoc =
                serde_json::from_slice(bytes).map_err(|e| format!("插件清单解析失败: {e}"))?;
            doc.validate()?;
            Ok(Component::Plugins(doc))
        }
        COMP_DOCKER_APPS => {
            let doc: DockerAppsDoc = serde_json::from_slice(bytes)
                .map_err(|e| format!("Docker 应用清单解析失败: {e}"))?;
            doc.validate()?;
            Ok(Component::DockerApps(doc))
        }
        COMP_RUNTIME_IMAGES => {
            let doc: RuntimeImagesDoc =
                serde_json::from_slice(bytes).map_err(|e| format!("运行环境清单解析失败: {e}"))?;
            doc.validate()?;
            Ok(Component::RuntimeImages(doc))
        }
        COMP_KERNEL_UPGRADES => {
            let doc: KernelUpgradesDoc =
                serde_json::from_slice(bytes).map_err(|e| format!("内核升级清单解析失败: {e}"))?;
            doc.validate()?;
            Ok(Component::KernelUpgrades(doc))
        }
        other => Err(format!("未知组件: {other}")),
    }
}

impl PluginsDoc {
    fn validate(&self) -> Result<(), String> {
        if self.schema != PLUGINS_SCHEMA {
            return Err(format!("插件清单 schema 非法: {}", self.schema));
        }
        validate_timestamp(&self.generated_at)?;
        validate_categories(&self.categories)?;
        let mut seen = BTreeSet::new();
        for item in &self.items {
            validate_id(&item.id, "插件 id")?;
            validate_summary(&item.summary, "插件 summary")?;
            if item.versions.is_empty() {
                return Err(format!("插件 {} 没有任何版本", item.id));
            }
            for version in &item.versions {
                validate_semver(&version.version, "插件版本")?;
                validate_api(&version.api)?;
                validate_timestamp(&version.published_at)?;
                if let Some(reason) = &version.yank_reason {
                    validate_summary(reason, "插件 yank_reason")?;
                }
                validate_artifact(
                    &format!("插件 {} {}", item.id, version.version),
                    &version.pkg_sha256,
                    &version.pkg_url,
                    version.size,
                )?;
                if !seen.insert((item.id.clone(), version.version.clone())) {
                    return Err(format!("插件条目重复: {} {}", item.id, version.version));
                }
            }
        }
        validate_revoked(&self.revoked)?;
        Ok(())
    }
}

impl DockerAppsDoc {
    fn validate(&self) -> Result<(), String> {
        if self.schema != DOCKER_APPS_SCHEMA {
            return Err(format!("Docker 应用清单 schema 非法: {}", self.schema));
        }
        validate_timestamp(&self.generated_at)?;
        validate_categories(&self.categories)?;
        let mut seen = BTreeSet::new();
        for item in &self.items {
            validate_id(&item.id, "应用 id")?;
            validate_summary(&item.summary, "应用 summary")?;
            if item.versions.is_empty() {
                return Err(format!("应用 {} 没有任何版本", item.id));
            }
            for version in &item.versions {
                validate_semver(&version.version, "应用版本")?;
                validate_semver(&version.min_kernel, "应用 min_kernel")?;
                validate_timestamp(&version.published_at)?;
                if let Some(reason) = &version.yank_reason {
                    validate_summary(reason, "应用 yank_reason")?;
                }
                validate_artifact(
                    &format!("应用 {} {}", item.id, version.version),
                    &version.compose_sha256,
                    &version.compose_url,
                    version.size,
                )?;
                if !seen.insert((item.id.clone(), version.version.clone())) {
                    return Err(format!("应用条目重复: {} {}", item.id, version.version));
                }
            }
        }
        validate_revoked(&self.revoked)?;
        Ok(())
    }
}

impl RuntimeImagesDoc {
    fn validate(&self) -> Result<(), String> {
        if self.schema != RUNTIME_IMAGES_SCHEMA {
            return Err(format!("运行环境清单 schema 非法: {}", self.schema));
        }
        validate_timestamp(&self.generated_at)?;
        for (kind, doc) in &self.kinds {
            if runtime_catalog::kind_def(kind).is_none() {
                return Err(format!("运行环境 kind 非法: {kind}"));
            }
            let mut seen = BTreeSet::new();
            for version in &doc.versions {
                validate_plain_version(&version.version, "运行环境版本")?;
                if version.image.trim().is_empty() {
                    return Err("运行环境镜像不能为空".into());
                }
                validate_sha256_digest(&version.image_digest, "运行环境镜像 digest")?;
                validate_api(&version.api_min)?;
                if let Some(eol) = &version.eol {
                    validate_date(eol, "运行环境 eol")?;
                }
                if let Some(reason) = &version.yank_reason {
                    validate_summary(reason, "运行环境 yank_reason")?;
                }
                if !seen.insert(version.version.clone()) {
                    return Err(format!("运行环境 {kind} 版本重复: {}", version.version));
                }
            }
            if let Some(default) = &doc.default {
                if !doc.versions.iter().any(|v| &v.version == default) {
                    return Err(format!(
                        "运行环境 {kind} 的 default 不在版本列表中: {default}"
                    ));
                }
            }
        }
        validate_revoked(&self.revoked)?;
        Ok(())
    }
}

impl KernelUpgradesDoc {
    fn validate(&self) -> Result<(), String> {
        if self.schema != KERNEL_UPGRADES_SCHEMA {
            return Err(format!("内核升级清单 schema 非法: {}", self.schema));
        }
        validate_timestamp(&self.generated_at)?;
        let mut seen = BTreeSet::new();
        for item in &self.items {
            validate_semver(&item.version, "升级版本")?;
            if item.arch != "x86_64" && item.arch != "aarch64" {
                return Err(format!("升级架构非法: {}", item.arch));
            }
            if let Some(channel) = &item.channel {
                validate_channel(channel)?;
            }
            validate_semver(&item.min_from, "升级 min_from")?;
            if !item.changelog_url.starts_with("https://") {
                return Err(format!(
                    "changelog_url 必须是 https: {}",
                    item.changelog_url
                ));
            }
            validate_artifact(
                &format!("升级条目 {} {}", item.version, item.arch),
                &item.pkg_sha256,
                &item.pkg_url,
                item.size,
            )?;
            if !seen.insert((item.version.clone(), item.arch.clone())) {
                return Err(format!("升级条目重复: {} {}", item.version, item.arch));
            }
        }
        Ok(())
    }
}

/// 组件集合 → 内部扁平索引。`root_url` 用于把组件相对路径解析成绝对地址。
pub fn to_index(root: &MirrorRoot, bodies: &Bodies, root_url: &str) -> Result<Index, String> {
    let component_base = |name: &str| -> Option<String> {
        root.component(name)
            .and_then(|c| resolve_url(root_url, &c.url).ok())
    };
    // 组件里的包地址可能是绝对地址：与组件地址套同一套主机策略，
    // 公网根不得把包正文指到回环/私网。
    let guard = |resolved: String| -> Result<String, String> {
        validate_component_url(root_url, &resolved)?;
        Ok(resolved)
    };

    let mut plugins = Vec::new();
    let mut revoked = Vec::new();
    if let Some(doc) = &bodies.plugins {
        let base =
            component_base(COMP_PLUGINS).ok_or_else(|| "插件组件缺少可解析的地址".to_string())?;
        for item in &doc.items {
            for version in &item.versions {
                plugins.push(PluginEntry {
                    id: item.id.clone(),
                    name: (!item.name.trim().is_empty()).then(|| item.name.clone()),
                    categories: item.categories.clone(),
                    tags: item.tags.clone(),
                    keywords: item.keywords.clone(),
                    version: version.version.clone(),
                    api: version.api.clone(),
                    requires: version.requires.clone(),
                    summary: item.summary.clone(),
                    published_at: version.published_at.clone(),
                    yanked: version.yanked,
                    yank_reason: version.yank_reason.clone(),
                    pkg_sha256: Some(version.pkg_sha256.clone()),
                    pkg_url: Some(guard(resolve_url(&base, &version.pkg_url)?)?),
                    size: Some(version.size),
                });
            }
        }
        revoked = to_revoked(&doc.revoked);
    }

    let mut apps = Vec::new();
    let mut revoked_apps = Vec::new();
    if let Some(doc) = &bodies.docker_apps {
        let base = component_base(COMP_DOCKER_APPS)
            .ok_or_else(|| "Docker 应用组件缺少可解析的地址".to_string())?;
        for item in &doc.items {
            for version in &item.versions {
                apps.push(AppEntry {
                    id: item.id.clone(),
                    name: (!item.name.trim().is_empty()).then(|| item.name.clone()),
                    categories: item.categories.clone(),
                    tags: item.tags.clone(),
                    keywords: item.keywords.clone(),
                    version: version.version.clone(),
                    summary: item.summary.clone(),
                    min_kernel: version.min_kernel.clone(),
                    compose_sha256: Some(version.compose_sha256.clone()),
                    compose_url: Some(guard(resolve_url(&base, &version.compose_url)?)?),
                    size: Some(version.size),
                    yanked: version.yanked,
                    yank_reason: version.yank_reason.clone(),
                });
            }
        }
        revoked_apps = to_revoked(&doc.revoked);
    }

    let mut runtimes = Vec::new();
    let mut revoked_runtimes = Vec::new();
    if let Some(doc) = &bodies.runtime_images {
        for (kind, kind_doc) in &doc.kinds {
            for version in &kind_doc.versions {
                runtimes.push(RuntimeEntry {
                    kind: kind.clone(),
                    version: version.version.clone(),
                    image: version.image.clone(),
                    image_digest: version.image_digest.clone(),
                    eol: version.eol.clone(),
                    api_min: version.api_min.clone(),
                    default: kind_doc.default.as_deref() == Some(version.version.as_str()),
                    yanked: version.yanked,
                    yank_reason: version.yank_reason.clone(),
                });
            }
        }
        revoked_runtimes = to_revoked(&doc.revoked);
    }

    let mut upgrades = Vec::new();
    if let Some(doc) = &bodies.kernel_upgrades {
        let base = component_base(COMP_KERNEL_UPGRADES)
            .ok_or_else(|| "内核升级组件缺少可解析的地址".to_string())?;
        for item in &doc.items {
            upgrades.push(UpgradeEntry {
                version: item.version.clone(),
                arch: item.arch.clone(),
                channel: item.channel.clone().unwrap_or_else(|| root.channel.clone()),
                min_from: item.min_from.clone(),
                changelog_url: item.changelog_url.clone(),
                pkg_sha256: Some(item.pkg_sha256.clone()),
                pkg_url: Some(guard(resolve_url(&base, &item.pkg_url)?)?),
                size: Some(item.size),
            });
        }
    }

    Ok(Index {
        schema: INDEX_SCHEMA.to_string(),
        channel: root.channel.clone(),
        seq: root.seq,
        generated_at: root.generated_at.clone(),
        plugins,
        apps,
        runtimes,
        upgrades,
        revoked,
        revoked_apps,
        revoked_runtimes,
    })
}

fn to_revoked(items: &[RevokedItem]) -> Vec<RevokedEntry> {
    items
        .iter()
        .map(|r| RevokedEntry {
            id: r.id.clone(),
            version: r.version.clone(),
            sha256: r.sha256.clone(),
            reason: r.reason.clone(),
            at: r.at.clone(),
        })
        .collect()
}

fn validate_categories(categories: &[Category]) -> Result<(), String> {
    let mut seen = BTreeSet::new();
    for category in categories {
        // `id` 是去重键，不强制 ASCII：官方源的分类直接就是展示名（如「系统」「安全」），
        // 服务端会原样写进 `categories`，客户端不依赖 id 的字符形态。
        let id_ok = !category.id.trim().is_empty()
            && category.id.chars().count() <= 32
            && !category.id.chars().any(char::is_control);
        if !id_ok {
            return Err(format!("分类 id 非法: {}", category.id));
        }
        if category.name.trim().is_empty() || category.name.chars().count() > 32 {
            return Err(format!("分类名称非法: {}", category.name));
        }
        if !seen.insert(category.id.as_str()) {
            return Err(format!("分类 id 重复: {}", category.id));
        }
    }
    Ok(())
}

fn validate_revoked(items: &[RevokedItem]) -> Result<(), String> {
    for item in items {
        validate_id(&item.id, "吊销条目 id")?;
        validate_plain_version(&item.version, "吊销条目版本")?;
        validate_summary(&item.reason, "吊销原因")?;
        validate_timestamp(&item.at)?;
        if let Some(sha) = &item.sha256 {
            super::model::validate_hex64(sha, "吊销条目摘要")?;
        }
    }
    Ok(())
}

fn validate_id(value: &str, label: &str) -> Result<(), String> {
    if value.is_empty() || value.chars().count() > 128 || value.contains(char::is_whitespace) {
        return Err(format!("{label} 必须是 1..=128 个非空白字符: {value}"));
    }
    Ok(())
}

fn validate_artifact(label: &str, sha: &str, url: &str, size: u64) -> Result<(), String> {
    super::model::validate_hex64(sha, "内容摘要").map_err(|e| format!("{label}: {e}"))?;
    if url.trim().is_empty() {
        return Err(format!("{label} 缺少内容地址"));
    }
    if size == 0 {
        return Err(format!("{label} 的 size 必须大于 0"));
    }
    Ok(())
}

/// 日期格式校验：必须是真实存在的 `YYYY-MM-DD`（不只是长度 10）。
fn validate_date(value: &str, label: &str) -> Result<(), String> {
    if chrono::NaiveDate::parse_from_str(value, "%Y-%m-%d").is_err() {
        return Err(format!("{label} 必须是有效的 YYYY-MM-DD: {value}"));
    }
    Ok(())
}

/// detached 签名地址：`.sig` 必须插在 query / fragment 之前，不能直接拼在末尾。
pub fn signature_url(url: &str) -> String {
    let split = url.find(['?', '#']).unwrap_or(url.len());
    format!("{}.sig{}", &url[..split], &url[split..])
}

/// 相对地址按「组件文档自身地址」的目录解析；绝对 http(s) 原样返回。
pub fn resolve_url(base_doc: &str, url: &str) -> Result<String, String> {
    let url = url.trim();
    if url.is_empty() {
        return Err("地址为空".into());
    }
    if url.starts_with("http://") || url.starts_with("https://") {
        return Ok(url.to_string());
    }
    let base = base_doc
        .split(['?', '#'])
        .next()
        .ok_or_else(|| format!("基地址非法: {base_doc}"))?;
    let (scheme, rest) = base
        .split_once("://")
        .ok_or_else(|| format!("基地址缺少协议: {base_doc}"))?;
    if scheme != "http" && scheme != "https" {
        return Err(format!("基地址协议非法: {base_doc}"));
    }
    if let Some(path) = url.strip_prefix('/') {
        let authority = rest.split('/').next().unwrap_or_default();
        return Ok(format!("{scheme}://{authority}/{path}"));
    }
    let dir = match rest.rfind('/') {
        Some(idx) => &rest[..=idx],
        None => return Ok(format!("{scheme}://{rest}/{url}")),
    };
    Ok(format!("{scheme}://{dir}{url}"))
}

/// 组件地址的 SSRF 约束：公网根不得把组件指到回环/私网/链路本地地址。
pub fn validate_component_url(root_url: &str, component_url: &str) -> Result<(), String> {
    let resolved = resolve_url(root_url, component_url)?;
    let root_host = host_of(root_url).ok_or_else(|| format!("根地址无法解析主机: {root_url}"))?;
    let component_host =
        host_of(&resolved).ok_or_else(|| format!("组件地址无法解析主机: {resolved}"))?;
    if is_private_host(&root_host) || is_public_host(&component_host) {
        return Ok(());
    }
    Err(format!("公网根文档不允许把组件指向内网地址: {resolved}"))
}

fn is_http_url(url: &str) -> bool {
    url.starts_with("http://") || url.starts_with("https://")
}

/// 镜像配置项 → 包正文（blob）的基址。
///
/// 两种镜像形态都要能拼 `blobs/sha256/<hex>`：
/// - **基址**形态（出厂默认，`…/deploy/mirror`）：原样返回；
/// - **v2 根文档**形态（`…/deploy/mirror/skiff.json`）：去掉最后一段文件名，
///   正文与根文档同目录。根文档挂在站点根（`https://host/skiff.json`）时
///   退化为 `https://host`。
///
/// 返回 `None` 表示该项不能当正文源（空串、非 http(s)、去掉目录后无主机）。
pub fn blob_base(mirror: &str) -> Option<String> {
    let url = mirror.trim().trim_end_matches('/');
    if url.is_empty() || !is_http_url(url) {
        return None;
    }
    let path_only = url.split(['?', '#']).next().unwrap_or(url);
    let is_root_doc = path_only.ends_with(".json");
    if !is_root_doc {
        return Some(url.to_string());
    }
    // 根文档：去掉 `?query`/`#fragment` 后再截最后一段文件名。
    let (scheme, rest) = url.split_once("://")?;
    match rest.rfind('/') {
        Some(idx) if idx > 0 => {
            let dir = rest[..idx].trim_end_matches('/');
            if dir.is_empty() {
                Some(format!("{scheme}://{rest}"))
            } else {
                Some(format!("{scheme}://{dir}"))
            }
        }
        // `https://host/skiff.json`：正文基址就是站点根。
        _ => Some(format!("{scheme}://{rest}")),
    }
}

fn host_of(url: &str) -> Option<String> {
    let rest = url
        .strip_prefix("http://")
        .or_else(|| url.strip_prefix("https://"))?;
    let authority = rest.split(['/', '?', '#']).next()?;
    let authority = authority.rsplit('@').next()?;
    if let Some(rest) = authority.strip_prefix('[') {
        let host = rest.split(']').next()?;
        return Some(host.to_string());
    }
    Some(authority.split(':').next()?.to_string())
}

fn is_private_host(host: &str) -> bool {
    if host.eq_ignore_ascii_case("localhost") || host.ends_with(".localhost") {
        return true;
    }
    host.parse::<std::net::IpAddr>()
        .map(is_private_ip)
        .unwrap_or(false)
}

fn is_public_host(host: &str) -> bool {
    if host.eq_ignore_ascii_case("localhost") || host.ends_with(".localhost") {
        return false;
    }
    match host.parse::<std::net::IpAddr>() {
        Ok(ip) => !is_private_ip(ip),
        Err(_) => true,
    }
}

fn is_private_ip(ip: std::net::IpAddr) -> bool {
    match ip {
        std::net::IpAddr::V4(v4) => {
            v4.is_private()
                || v4.is_loopback()
                || v4.is_link_local()
                || v4.is_unspecified()
                || v4.is_broadcast()
        }
        std::net::IpAddr::V6(v6) => {
            v6.is_loopback()
                || v6.is_unspecified()
                || (v6.segments()[0] & 0xffc0) == 0xfe80
                || (v6.segments()[0] & 0xfe00) == 0xfc00
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn blob_base_covers_base_and_root_doc_forms() {
        // 基址形态：原样（去尾斜杠）。
        assert_eq!(
            blob_base("https://cdn.jsdelivr.net/gh/x/y@main/deploy/mirror/").as_deref(),
            Some("https://cdn.jsdelivr.net/gh/x/y@main/deploy/mirror")
        );
        // v2 根文档形态：正文与根文档同目录。
        assert_eq!(
            blob_base("https://host/mirror/skiff.json").as_deref(),
            Some("https://host/mirror")
        );
        // 根文档挂在站点根：正文基址就是站点根。
        assert_eq!(
            blob_base("https://host/skiff.json").as_deref(),
            Some("https://host")
        );
        // query / fragment 不影响目录推导。
        assert_eq!(
            blob_base("https://host/a/skiff.json?token=1").as_deref(),
            Some("https://host/a")
        );
        // 非 http(s) 与空串不能当正文源。
        assert_eq!(blob_base(""), None);
        assert_eq!(blob_base("file:///srv/mirror"), None);
    }

    fn root(seq: u64) -> MirrorRoot {
        MirrorRoot {
            schema: ROOT_SCHEMA.into(),
            id: "test".into(),
            channel: "stable".into(),
            generated_at: "2026-12-04T00:00:00Z".into(),
            seq,
            components: BTreeMap::from([(
                COMP_PLUGINS.to_string(),
                ComponentRef {
                    url: "plugins.json".into(),
                    sha256: "a".repeat(64),
                    size: 10,
                },
            )]),
        }
    }

    #[test]
    fn root_rejects_bad_schema_seq_and_component_url() {
        let mut r = root(1);
        r.validate().unwrap();
        r.seq = 0;
        assert!(r.validate().is_err());
        r.seq = 1;
        r.schema = "skiff.mirror/v2".into();
        assert!(r.validate().is_err());
        let mut r = root(1);
        r.components.get_mut(COMP_PLUGINS).unwrap().url = "ftp://x".into();
        assert!(r.validate().is_err());
    }

    #[test]
    fn categories_accept_display_names() {
        // 官方源直接用中文展示名当分类；id 不再要求 ASCII slug。
        validate_categories(&[Category {
            id: "系统".into(),
            name: "系统".into(),
        }])
        .unwrap();
        assert!(validate_categories(&[
            Category {
                id: "系统".into(),
                name: "系统".into(),
            },
            Category {
                id: "系统".into(),
                name: "重复".into(),
            }
        ])
        .is_err());
    }

    #[test]
    fn resolves_relative_and_absolute_urls() {
        assert_eq!(
            resolve_url("https://a.example/skiff/skiff.json", "plugins.json").unwrap(),
            "https://a.example/skiff/plugins.json"
        );
        assert_eq!(
            resolve_url("https://a.example/skiff/skiff.json", "/x/y.json").unwrap(),
            "https://a.example/x/y.json"
        );
        assert_eq!(
            resolve_url(
                "https://a.example/skiff/skiff.json",
                "https://b.example/p.json"
            )
            .unwrap(),
            "https://b.example/p.json"
        );
    }

    #[test]
    fn rejects_component_pointing_at_internal_host_from_public_root() {
        assert!(validate_component_url(
            "https://a.example/skiff.json",
            "http://127.0.0.1:8080/plugins.json"
        )
        .is_err());
        assert!(validate_component_url(
            "http://10.66.52.7:8080/skiff.json",
            "http://10.66.52.8:8080/plugins.json"
        )
        .is_ok());
    }

    #[test]
    fn converts_plugins_and_apps_into_flat_index() {
        let root = root(3);
        let bodies = Bodies {
            plugins: Some(PluginsDoc {
                schema: PLUGINS_SCHEMA.into(),
                generated_at: "2026-12-04T00:00:00Z".into(),
                categories: vec![],
                items: vec![PluginItem {
                    id: "com.example.demo".into(),
                    name: "Demo".into(),
                    summary: "演示".into(),
                    categories: vec![],
                    tags: vec![],
                    keywords: vec![],
                    versions: vec![PluginVersion {
                        version: "1.0.0".into(),
                        api: "1.0".into(),
                        requires: vec!["docker".into()],
                        published_at: "2026-12-01T00:00:00Z".into(),
                        yanked: false,
                        yank_reason: None,
                        pkg_sha256: "b".repeat(64),
                        pkg_url: "demo.wbpkg".into(),
                        size: 3,
                    }],
                }],
                revoked: vec![],
            }),
            ..Default::default()
        };
        let index = to_index(&root, &bodies, "https://a.example/skiff/skiff.json").unwrap();
        assert_eq!(index.channel, "stable");
        assert_eq!(index.seq, 3);
        assert_eq!(index.plugins.len(), 1);
        assert_eq!(
            index.plugins[0].pkg_url.as_deref(),
            Some("https://a.example/skiff/demo.wbpkg")
        );
    }
}
