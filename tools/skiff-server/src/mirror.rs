//! 从已构建的渠道索引生成 v2 镜像产物：根文档 + 四个组件清单 + 根签名。
//!
//! 输出与现有静态产物同目录：`skiff.json`、`plugins.json`、`docker-apps.json`、
//! `runtime-images.json`、`kernel-upgrades.json` 与 `skiff.json.sig`。组件的包地址沿用
//! 索引里的相对路径（`blobs/sha256/<sha>`），因此客户端按「组件文档所在目录」解析即可。
//!
//! 组件文档只搬运现有索引字段；分类/关键词等展示字段留空，由后续源数据补充，不影响协议。

use std::collections::BTreeMap;

use anyhow::{Context, Result};
use serde::Serialize;

use crate::build::{sha256_hex, Artifact};
use crate::model::{AppEntry, IndexFile, PluginEntry, RevokedEntry, RuntimeEntry, SignatureFile};
use crate::sign::{manifest_signing_input, Signer};

pub const ROOT_SCHEMA: &str = "skiff.mirror/v1";
pub const PLUGINS_SCHEMA: &str = "skiff.mirror.plugins/v1";
pub const DOCKER_APPS_SCHEMA: &str = "skiff.mirror.docker-apps/v1";
pub const RUNTIME_IMAGES_SCHEMA: &str = "skiff.mirror.runtime-images/v1";
pub const KERNEL_UPGRADES_SCHEMA: &str = "skiff.mirror.kernel-upgrades/v1";

#[derive(Serialize)]
struct RootDoc {
    schema: &'static str,
    id: String,
    channel: String,
    generated_at: String,
    seq: u64,
    components: BTreeMap<&'static str, ComponentRef>,
}

#[derive(Serialize)]
struct ComponentRef {
    url: String,
    sha256: String,
    size: u64,
}

#[derive(Serialize)]
struct Category {
    id: String,
    name: String,
}

#[derive(Serialize)]
struct PluginsDoc {
    schema: &'static str,
    generated_at: String,
    categories: Vec<Category>,
    items: Vec<PluginItem>,
    revoked: Vec<RevokedEntry>,
}

#[derive(Serialize)]
struct PluginItem {
    id: String,
    name: String,
    summary: String,
    categories: Vec<String>,
    tags: Vec<String>,
    keywords: Vec<String>,
    versions: Vec<PluginVersion>,
}

#[derive(Serialize)]
struct PluginVersion {
    version: String,
    api: String,
    requires: Vec<String>,
    published_at: String,
    yanked: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    yank_reason: Option<String>,
    pkg_sha256: String,
    pkg_url: String,
    size: u64,
}

#[derive(Serialize)]
struct DockerAppsDoc {
    schema: &'static str,
    generated_at: String,
    categories: Vec<Category>,
    items: Vec<DockerAppItem>,
    revoked: Vec<RevokedEntry>,
}

#[derive(Serialize)]
struct DockerAppItem {
    id: String,
    name: String,
    summary: String,
    categories: Vec<String>,
    tags: Vec<String>,
    keywords: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    icon: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    homepage: Option<String>,
    featured: bool,
    versions: Vec<DockerAppVersion>,
}

#[derive(Serialize)]
struct DockerAppVersion {
    version: String,
    min_kernel: String,
    compose_sha256: String,
    compose_url: String,
    size: u64,
    published_at: String,
    yanked: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    yank_reason: Option<String>,
}

#[derive(Serialize)]
struct RuntimeImagesDoc {
    schema: &'static str,
    generated_at: String,
    kinds: BTreeMap<String, RuntimeKind>,
    revoked: Vec<RevokedEntry>,
}

#[derive(Serialize, Default)]
struct RuntimeKind {
    #[serde(skip_serializing_if = "Option::is_none")]
    default: Option<String>,
    versions: Vec<RuntimeVersion>,
}

#[derive(Serialize)]
struct RuntimeVersion {
    version: String,
    image: String,
    image_digest: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    eol: Option<String>,
    api_min: String,
    yanked: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    yank_reason: Option<String>,
}

#[derive(Serialize)]
struct KernelUpgradesDoc {
    schema: &'static str,
    generated_at: String,
    items: Vec<KernelUpgradeItem>,
}

#[derive(Serialize)]
struct KernelUpgradeItem {
    version: String,
    arch: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    channel: Option<String>,
    min_from: String,
    changelog_url: String,
    pkg_sha256: String,
    pkg_url: String,
    size: u64,
}

/// 在现有产物上追加 v2 文件；包正文（`blobs/`）保持原样。
pub fn build(artifact: &Artifact, channel: &str, id: &str, signer: &Signer) -> Result<Artifact> {
    let index_path = format!("channels/{channel}/index.json");
    let index_bytes = artifact
        .get(&index_path)
        .with_context(|| format!("产物缺少 {index_path}；请先执行 gen/publish"))?;
    let index: IndexFile =
        serde_json::from_slice(index_bytes).with_context(|| format!("解析 {index_path} 失败"))?;

    let mut out = artifact.clone();
    let mut components: BTreeMap<&'static str, ComponentRef> = BTreeMap::new();

    let plugins = plugins_doc(&index)?;
    put_component(
        &mut out,
        &mut components,
        "plugins",
        "plugins.json",
        &plugins,
    )?;
    let apps = apps_doc(&index)?;
    put_component(
        &mut out,
        &mut components,
        "docker_apps",
        "docker-apps.json",
        &apps,
    )?;
    let runtimes = runtime_doc(&index)?;
    put_component(
        &mut out,
        &mut components,
        "runtime_images",
        "runtime-images.json",
        &runtimes,
    )?;
    let upgrades = upgrades_doc(&index)?;
    put_component(
        &mut out,
        &mut components,
        "kernel_upgrades",
        "kernel-upgrades.json",
        &upgrades,
    )?;

    let root = RootDoc {
        schema: ROOT_SCHEMA,
        id: id.to_string(),
        channel: index.channel.clone(),
        generated_at: index.generated_at.clone(),
        seq: index.seq,
        components,
    };
    let root_bytes = pretty(&root)?;
    let signature = SignatureFile {
        alg: "ed25519".to_string(),
        key_id: signer.key_id(),
        sig: signer
            .sign(&manifest_signing_input(&root_bytes))
            .map(hex::encode)
            .unwrap_or_default(),
    };
    out.put("skiff.json".to_string(), root_bytes)?;
    out.put("skiff.json.sig".to_string(), pretty(&signature)?)?;
    Ok(out)
}

fn put_component<T: Serialize>(
    out: &mut Artifact,
    components: &mut BTreeMap<&'static str, ComponentRef>,
    key: &'static str,
    file: &str,
    doc: &T,
) -> Result<()> {
    let bytes = pretty(doc)?;
    let sha = sha256_hex(&bytes);
    let size = bytes.len() as u64;
    out.put(file.to_string(), bytes)?;
    components.insert(
        key,
        ComponentRef {
            url: file.to_string(),
            sha256: sha,
            size,
        },
    );
    Ok(())
}

fn plugins_doc(index: &IndexFile) -> Result<PluginsDoc> {
    let mut items: BTreeMap<String, PluginItem> = BTreeMap::new();
    for entry in &index.plugins {
        let item = items.entry(entry.id.clone()).or_insert_with(|| PluginItem {
            id: entry.id.clone(),
            name: entry.name.clone().unwrap_or_else(|| entry.id.clone()),
            summary: entry.summary.clone(),
            categories: entry.categories.clone(),
            tags: entry.tags.clone(),
            keywords: entry.keywords.clone(),
            versions: Vec::new(),
        });
        item.versions.push(plugin_version(entry)?);
    }
    Ok(PluginsDoc {
        schema: PLUGINS_SCHEMA,
        generated_at: index.generated_at.clone(),
        categories: collect_categories(index.plugins.iter().map(|p| p.categories.as_slice())),
        items: items.into_values().collect(),
        revoked: index.revoked.clone(),
    })
}

fn plugin_version(entry: &PluginEntry) -> Result<PluginVersion> {
    Ok(PluginVersion {
        version: entry.version.clone(),
        api: entry.api.clone(),
        requires: entry.requires.clone(),
        published_at: entry.published_at.clone(),
        yanked: entry.yanked,
        yank_reason: entry.yank_reason.clone(),
        pkg_sha256: required(&entry.pkg_sha256, "插件 pkg_sha256")?,
        pkg_url: required(&entry.pkg_url, "插件 pkg_url")?,
        size: entry
            .size
            .ok_or_else(|| anyhow::anyhow!("插件 {} 缺少 size", entry.id))?,
    })
}

fn apps_doc(index: &IndexFile) -> Result<DockerAppsDoc> {
    let mut items: BTreeMap<String, DockerAppItem> = BTreeMap::new();
    for entry in &index.apps {
        let item = items
            .entry(entry.id.clone())
            .or_insert_with(|| DockerAppItem {
                id: entry.id.clone(),
                name: entry.name.clone().unwrap_or_else(|| entry.id.clone()),
                summary: entry.summary.clone(),
                categories: entry.categories.clone(),
                tags: entry.tags.clone(),
                keywords: entry.keywords.clone(),
                icon: entry.icon.clone(),
                homepage: entry.homepage.clone(),
                featured: entry.featured,
                versions: Vec::new(),
            });
        item.versions.push(app_version(entry, &index.generated_at)?);
    }
    Ok(DockerAppsDoc {
        schema: DOCKER_APPS_SCHEMA,
        generated_at: index.generated_at.clone(),
        categories: collect_categories(index.apps.iter().map(|a| a.categories.as_slice())),
        items: items.into_values().collect(),
        revoked: index.revoked_apps.clone(),
    })
}

fn app_version(entry: &AppEntry, generated_at: &str) -> Result<DockerAppVersion> {
    Ok(DockerAppVersion {
        version: entry.version.clone(),
        min_kernel: entry.min_kernel.clone(),
        compose_sha256: required(&entry.compose_sha256, "应用 compose_sha256")?,
        compose_url: required(&entry.compose_url, "应用 compose_url")?,
        size: entry
            .size
            .ok_or_else(|| anyhow::anyhow!("应用 {} 缺少 size", entry.id))?,
        published_at: generated_at.to_string(),
        yanked: entry.yanked,
        yank_reason: entry.yank_reason.clone(),
    })
}

fn runtime_doc(index: &IndexFile) -> Result<RuntimeImagesDoc> {
    let mut kinds: BTreeMap<String, RuntimeKind> = BTreeMap::new();
    for entry in &index.runtimes {
        let kind = kinds.entry(entry.kind.clone()).or_default();
        if entry.default {
            kind.default = Some(entry.version.clone());
        }
        kind.versions.push(runtime_version(entry));
    }
    Ok(RuntimeImagesDoc {
        schema: RUNTIME_IMAGES_SCHEMA,
        generated_at: index.generated_at.clone(),
        kinds,
        revoked: index.revoked_runtimes.clone(),
    })
}

fn runtime_version(entry: &RuntimeEntry) -> RuntimeVersion {
    RuntimeVersion {
        version: entry.version.clone(),
        image: entry.image.clone(),
        image_digest: entry.image_digest.clone(),
        eol: entry.eol.clone(),
        api_min: entry.api_min.clone(),
        yanked: entry.yanked,
        yank_reason: entry.yank_reason.clone(),
    }
}

fn upgrades_doc(index: &IndexFile) -> Result<KernelUpgradesDoc> {
    let mut items = Vec::new();
    for entry in &index.upgrades {
        items.push(KernelUpgradeItem {
            version: entry.version.clone(),
            arch: entry.arch.clone(),
            channel: Some(entry.channel.clone()),
            min_from: entry.min_from.clone(),
            changelog_url: entry.changelog_url.clone(),
            pkg_sha256: required(&entry.pkg_sha256, "升级包 pkg_sha256")?,
            pkg_url: required(&entry.pkg_url, "升级包 pkg_url")?,
            size: entry
                .size
                .ok_or_else(|| anyhow::anyhow!("升级条目 {} 缺少 size", entry.version))?,
        });
    }
    Ok(KernelUpgradesDoc {
        schema: KERNEL_UPGRADES_SCHEMA,
        generated_at: index.generated_at.clone(),
        items,
    })
}

fn required(value: &Option<String>, label: &str) -> Result<String> {
    value
        .clone()
        .ok_or_else(|| anyhow::anyhow!("{label} 缺失；请使用 publish/gen 生成完整索引"))
}

/// 从条目里收集去重后的分类（保持首次出现顺序），让客户端有完整分类栏。
fn collect_categories<'a>(rows: impl Iterator<Item = &'a [String]>) -> Vec<Category> {
    let mut seen = std::collections::BTreeSet::new();
    let mut out = Vec::new();
    for row in rows {
        for name in row {
            if name.trim().is_empty() || !seen.insert(name.clone()) {
                continue;
            }
            out.push(Category {
                id: name.clone(),
                name: name.clone(),
            });
        }
    }
    out
}

fn pretty<T: Serialize>(value: &T) -> Result<Vec<u8>> {
    let mut bytes = serde_json::to_vec_pretty(value).context("JSON 序列化失败")?;
    bytes.push(b'\n');
    Ok(bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn root_and_components_are_deterministic() {
        let index = IndexFile::empty("stable", 1, "2026-12-04T00:00:00Z");
        let doc = plugins_doc(&index).unwrap();
        let a = pretty(&doc).unwrap();
        let b = pretty(&plugins_doc(&index).unwrap()).unwrap();
        assert_eq!(a, b);
    }
}
