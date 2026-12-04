//! 从源数据目录确定性生成静态产物。
//!
//! 生成规则：
//! - 每个 `catalog/<channel>/` 一份索引，条目数组按稳定键排序；
//! - 源条目的 `asset` 读取后按 sha256 落到 `blobs/sha256/<hex>`，并派生
//!   `*_sha256` / `*_url` / `size`，产物索引里不保留 `asset`；
//! - `generated_at` 与 `seq` 来自源数据，同输入必得同输出（不取系统时间）；
//! - manifest 最后生成，签名覆盖其原始字节，index 摘要因此被间接覆盖。

use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{bail, Context, Result};
use serde::de::DeserializeOwned;
use serde::Serialize;
use serde_json::Value;
use sha2::{Digest, Sha256};

use crate::model::{
    blob_url, validate_channel, AppEntry, ChannelFile, IndexFile, ManifestFile, ManifestIndexRef,
    PluginEntry, RuntimeEntry, SignatureFile, UpgradeEntry,
};
use crate::schema::SchemaSet;
use crate::sign::{manifest_signing_input, Signer};

pub const SCHEMA_FILES: &[&str] = &[
    "app.schema.json",
    "channel.schema.json",
    "index.schema.json",
    "manifest.schema.json",
    "plugin.schema.json",
    "runtime-index.schema.json",
    "runtime.schema.json",
    "signature.schema.json",
    "upgrade.schema.json",
];

/// 版本清单产物名：`channels/<channel>/runtime-index/<kind>.json`，三个类型各一份。
///
/// **路径是契约的一部分**：面板不配置地址，直接按固定路径取（见 SITE_RUNTIME_CONTRACT
/// §4.5）。每个类型只从自己的 `runtimes/` 条目生成；某类型没有条目就不落盘，面板取到
/// 404 会回退内置副本（PHP）或目录大版本（Node.js / Rust）。
const RUNTIME_INDEX_SCHEMA: &str = "runtime-index.schema.json";
/// 三类清单的唯一来源：`build` 按它产出、`sync` 按它补拉、`check` 按它校验。
pub(crate) const RUNTIME_INDEX_KINDS: &[&str] = &["php", "node", "rust"];

#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct Artifact {
    pub files: BTreeMap<String, Vec<u8>>,
}

impl Artifact {
    pub(crate) fn put(&mut self, path: String, bytes: Vec<u8>) -> Result<()> {
        if let Some(existing) = self.files.get(&path) {
            if existing != &bytes {
                bail!("产物路径冲突且内容不同: {path}");
            }
        }
        self.files.insert(path, bytes);
        Ok(())
    }

    pub fn get(&self, path: &str) -> Option<&[u8]> {
        self.files.get(path).map(Vec::as_slice)
    }
}

pub fn sha256_hex(bytes: &[u8]) -> String {
    hex::encode(Sha256::digest(bytes))
}

pub fn build(catalog_dir: &Path, schema_dir: &Path, signer: &Signer) -> Result<Artifact> {
    let schemas = SchemaSet::new(schema_dir);
    let mut artifact = Artifact::default();
    let mut blobs: BTreeMap<String, Vec<u8>> = BTreeMap::new();

    for channel_dir in channel_directories(catalog_dir)? {
        let name = file_name(&channel_dir)?;
        let channel: ChannelFile = read_json(&channel_dir.join("channel.json"))?;
        schemas.validate("channel.schema.json", &to_value(&channel)?)?;
        channel.validate()?;
        if channel.channel != name {
            bail!(
                "渠道目录 {name} 与 channel.json 的 channel={} 不一致",
                channel.channel
            );
        }

        let mut plugins = Vec::new();
        for mut entry in load_entries::<PluginEntry>(
            &channel_dir.join("plugins"),
            "plugin.schema.json",
            &schemas,
        )? {
            entry.validate_source()?;
            if entry.channel != name {
                bail!(
                    "插件 {} 的 channel={} 与目录 {name} 不一致",
                    entry.id,
                    entry.channel
                );
            }
            let (sha, size) = collect_asset(&entry.asset, catalog_dir, &mut blobs)?;
            entry.pkg_sha256 = Some(sha.clone());
            entry.pkg_url = Some(blob_url(&sha));
            entry.size = Some(size);
            entry.asset = None;
            entry.validate_index()?;
            plugins.push(entry);
        }

        let mut apps = Vec::new();
        for mut entry in
            load_entries::<AppEntry>(&channel_dir.join("apps"), "app.schema.json", &schemas)?
        {
            entry.validate_source()?;
            let (sha, size) = collect_asset(&entry.asset, catalog_dir, &mut blobs)?;
            entry.compose_sha256 = Some(sha.clone());
            entry.compose_url = Some(blob_url(&sha));
            entry.size = Some(size);
            entry.asset = None;
            entry.validate_index()?;
            apps.push(entry);
        }

        let mut runtimes = load_entries::<RuntimeEntry>(
            &channel_dir.join("runtimes"),
            "runtime.schema.json",
            &schemas,
        )?;
        for entry in &runtimes {
            entry.validate()?;
        }

        let mut upgrades = Vec::new();
        for mut entry in load_entries::<UpgradeEntry>(
            &channel_dir.join("upgrades"),
            "upgrade.schema.json",
            &schemas,
        )? {
            entry.validate_source()?;
            if entry.channel != name {
                bail!(
                    "升级条目 {} 的 channel={} 与目录 {name} 不一致",
                    entry.version,
                    entry.channel
                );
            }
            let (sha, size) = collect_asset(&entry.asset, catalog_dir, &mut blobs)?;
            entry.pkg_sha256 = Some(sha.clone());
            entry.pkg_url = Some(blob_url(&sha));
            entry.size = Some(size);
            entry.asset = None;
            entry.validate_index()?;
            upgrades.push(entry);
        }

        plugins.sort_by(|a, b| a.id.cmp(&b.id).then_with(|| a.version.cmp(&b.version)));
        apps.sort_by(|a, b| a.id.cmp(&b.id).then_with(|| a.version.cmp(&b.version)));
        runtimes.sort_by(|a, b| a.kind.cmp(&b.kind).then_with(|| a.version.cmp(&b.version)));
        upgrades.sort_by(|a, b| a.version.cmp(&b.version).then_with(|| a.arch.cmp(&b.arch)));
        reject_duplicate_ids("插件", plugins.iter().map(|e| (&e.id, &e.version)))?;
        reject_duplicate_ids("应用", apps.iter().map(|e| (&e.id, &e.version)))?;
        reject_duplicate_ids("运行环境", runtimes.iter().map(|e| (&e.kind, &e.version)))?;
        // 同 kind 至多一个 default：这是 release 时的兜底，API 的元数据修订不做跨条目预判。
        let mut defaults: BTreeMap<&str, &str> = BTreeMap::new();
        for entry in &runtimes {
            if !entry.default {
                continue;
            }
            if let Some(previous) = defaults.insert(entry.kind.as_str(), entry.version.as_str()) {
                bail!(
                    "运行环境 {} 存在多个 default 版本: {} 与 {}",
                    entry.kind,
                    previous,
                    entry.version
                );
            }
        }
        reject_duplicate_ids("升级条目", upgrades.iter().map(|e| (&e.version, &e.arch)))?;

        // 吊销列表：可选源文件，条目同索引里的 `revoked[]`（只增不删）。
        // 应用与运行环境各有独立命名空间（R2e），`revoked[]` 仍只表示插件。
        let revoked = load_revocations(&channel_dir, "revoked.json")?;
        let revoked_apps = load_revocations(&channel_dir, "revoked_apps.json")?;
        let revoked_runtimes = load_revocations(&channel_dir, "revoked_runtimes.json")?;

        let index = IndexFile {
            plugins,
            apps,
            runtimes,
            upgrades,
            revoked,
            revoked_apps,
            revoked_runtimes,
            ..IndexFile::empty(&name, channel.seq, &channel.generated_at)
        };
        index.validate()?;
        schemas.validate("index.schema.json", &to_value(&index)?)?;
        let index_bytes = pretty_json(&index)?;
        let index_sha = sha256_hex(&index_bytes);

        // 版本清单：面板按固定路径取，与 index.json 同批产出；每个类型只产自己那份，
        // 没有条目的类型不落盘（面板取到 404 会回退内置副本 / 目录大版本）。
        for kind in RUNTIME_INDEX_KINDS {
            if let Some(bytes) = runtime_index_bytes(
                &index.runtimes,
                kind,
                &name,
                &channel.generated_at,
                &schemas,
            )? {
                artifact.put(format!("channels/{name}/runtime-index/{kind}.json"), bytes)?;
            }
        }

        let manifest = ManifestFile {
            schema: crate::model::MANIFEST_SCHEMA.to_string(),
            channel: name.clone(),
            seq: channel.seq,
            generated_at: channel.generated_at.clone(),
            key_id: signer.key_id(),
            index: ManifestIndexRef {
                path: "index.json".to_string(),
                sha256: index_sha,
                size: index_bytes.len() as u64,
            },
        };
        manifest.validate()?;
        schemas.validate("manifest.schema.json", &to_value(&manifest)?)?;
        let manifest_bytes = pretty_json(&manifest)?;
        let signature = SignatureFile {
            alg: "ed25519".to_string(),
            key_id: signer.key_id(),
            sig: signer
                .sign(&manifest_signing_input(&manifest_bytes))
                .map(hex::encode)
                .unwrap_or_default(),
        };
        signature.validate()?;
        schemas.validate("signature.schema.json", &to_value(&signature)?)?;

        artifact.put(format!("channels/{name}/index.json"), index_bytes)?;
        artifact.put(format!("channels/{name}/manifest.json"), manifest_bytes)?;
        artifact.put(
            format!("channels/{name}/manifest.json.sig"),
            pretty_json(&signature)?,
        )?;
    }

    if artifact.files.is_empty() {
        bail!("源数据目录下没有任何渠道（期望 catalog/<channel>/channel.json）");
    }
    for (sha, bytes) in blobs {
        artifact.put(format!("blobs/sha256/{sha}"), bytes)?;
    }
    for schema_file in SCHEMA_FILES {
        let path = schema_dir.join(schema_file);
        let bytes =
            fs::read(&path).with_context(|| format!("读取 schema 失败: {}", path.display()))?;
        artifact.put(format!("schema/{schema_file}"), bytes)?;
    }
    Ok(artifact)
}

pub fn write(artifact: &Artifact, out_dir: &Path) -> Result<()> {
    if out_dir.exists() {
        fs::remove_dir_all(out_dir)
            .with_context(|| format!("清理输出目录失败: {}", out_dir.display()))?;
    }
    for (relative, bytes) in &artifact.files {
        let path = out_dir.join(relative);
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)
                .with_context(|| format!("创建目录失败: {}", parent.display()))?;
        }
        fs::write(&path, bytes).with_context(|| format!("写入失败: {}", path.display()))?;
    }
    Ok(())
}

fn channel_directories(catalog_dir: &Path) -> Result<Vec<PathBuf>> {
    let mut dirs = Vec::new();
    for path in read_dir_sorted(catalog_dir)? {
        if !path.is_dir() {
            bail!("源数据根目录只允许子目录: {}", path.display());
        }
        let name = file_name(&path)?;
        if name == "assets" {
            continue;
        }
        validate_channel(&name)?;
        if !path.join("channel.json").is_file() {
            bail!("渠道目录 {} 缺少 channel.json", path.display());
        }
        dirs.push(path);
    }
    dirs.sort();
    Ok(dirs)
}

fn load_entries<T: DeserializeOwned>(
    dir: &Path,
    schema_file: &str,
    schemas: &SchemaSet,
) -> Result<Vec<T>> {
    let mut entries = Vec::new();
    for path in read_dir_sorted(dir)? {
        if !path.is_file() {
            bail!("条目目录只允许文件: {}", path.display());
        }
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            bail!("条目目录只允许 .json: {}", path.display());
        }
        let value: Value = read_json(&path)?;
        schemas
            .validate(schema_file, &value)
            .with_context(|| format!("schema 校验失败: {}", path.display()))?;
        let entry = serde_json::from_value(value)
            .with_context(|| format!("条目结构解析失败: {}", path.display()))?;
        entries.push(entry);
    }
    Ok(entries)
}

fn collect_asset(
    asset: &Option<String>,
    catalog_dir: &Path,
    blobs: &mut BTreeMap<String, Vec<u8>>,
) -> Result<(String, u64)> {
    let asset = asset
        .as_deref()
        .ok_or_else(|| anyhow::anyhow!("源条目缺少 asset"))?;
    let path = catalog_dir.join(asset);
    let bytes = fs::read(&path).with_context(|| format!("读取 asset 失败: {}", path.display()))?;
    let sha = sha256_hex(&bytes);
    let size = bytes.len() as u64;
    blobs.insert(sha.clone(), bytes);
    Ok((sha, size))
}

/// 读取渠道级吊销源文件（`revoked.json` / `revoked_apps.json` / `revoked_runtimes.json`）。
fn load_revocations(channel_dir: &Path, name: &str) -> Result<Vec<crate::model::RevokedEntry>> {
    let path = channel_dir.join(name);
    if !path.is_file() {
        return Ok(Vec::new());
    }
    let text =
        fs::read_to_string(&path).with_context(|| format!("读取失败: {}", path.display()))?;
    serde_json::from_str(&text).with_context(|| format!("解析失败: {}", path.display()))
}

fn reject_duplicate_ids<'a>(
    kind: &str,
    pairs: impl Iterator<Item = (&'a String, &'a String)>,
) -> Result<()> {
    let mut seen = BTreeSet::new();
    for (id, version) in pairs {
        if !seen.insert((id.clone(), version.clone())) {
            bail!("{kind}条目重复: {id} {version}");
        }
    }
    Ok(())
}

fn read_json<T: DeserializeOwned>(path: &Path) -> Result<T> {
    let text = fs::read_to_string(path).with_context(|| format!("读取失败: {}", path.display()))?;
    serde_json::from_str(&text).with_context(|| format!("JSON 解析失败: {}", path.display()))
}

fn pretty_json<T: Serialize>(value: &T) -> Result<Vec<u8>> {
    let mut bytes = serde_json::to_vec_pretty(value).context("JSON 序列化失败")?;
    bytes.push(b'\n');
    Ok(bytes)
}

fn to_value<T: Serialize>(value: &T) -> Result<Value> {
    serde_json::to_value(value).context("JSON 值转换失败")
}

/// 版本清单（`skiff.server.runtime-index/v1`）里的一条。
///
/// **只放面板真正消费的字段**：版本号、EOL 日期、是否默认。镜像引用与 digest 留到
/// 「按 digest 锁定安装」落地时再以 v2 加入——没有消费方就下发，等于让镜像方去核对一个
/// 没人用的值，还会诱使有人手填假 digest。
#[derive(Serialize)]
struct RuntimeIndexVersion<'a> {
    version: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    eol: Option<&'a str>,
    #[serde(skip_serializing_if = "is_false")]
    default: bool,
}

#[derive(Serialize)]
struct RuntimeIndexFile<'a> {
    schema: &'static str,
    kind: &'a str,
    channel: &'a str,
    generated_at: &'a str,
    versions: Vec<RuntimeIndexVersion<'a>>,
}

/// 从该渠道的 `runtimes/` 条目生成某一类型的版本清单；没有可用条目时返回 `None`（不落盘）。
///
/// 输出必须确定性：条目按版本**数值降序**（同版本再按字符串兜底），时间戳取渠道的
/// `generated_at` 而非系统时间——否则同输入会得到不同字节，`seq`/摘要的语义就废了。
/// 已 `yanked` 的条目不下发：它表示该版本已下架，不该再出现在安装选项里。
fn runtime_index_bytes(
    entries: &[RuntimeEntry],
    kind: &str,
    channel: &str,
    generated_at: &str,
    schemas: &SchemaSet,
) -> Result<Option<Vec<u8>>> {
    let mut rows: Vec<&RuntimeEntry> = entries
        .iter()
        .filter(|e| e.kind == kind && !e.yanked)
        .collect();
    if rows.is_empty() {
        return Ok(None);
    }
    rows.sort_by(|a, b| {
        version_key(&b.version)
            .cmp(&version_key(&a.version))
            .then_with(|| b.version.cmp(&a.version))
    });
    let file = RuntimeIndexFile {
        schema: "skiff.server.runtime-index/v1",
        kind,
        channel,
        generated_at,
        versions: rows
            .into_iter()
            .map(|e| RuntimeIndexVersion {
                version: &e.version,
                eol: e.eol.as_deref(),
                default: e.default,
            })
            .collect(),
    };
    let value = to_value(&file)?;
    schemas.validate(RUNTIME_INDEX_SCHEMA, &value)?;
    pretty_json(&file).map(Some)
}

/// 版本数值化排序键：`8.5.13` → (8, 5, 13)；段数不足补 0，非数字段按 0。
pub(crate) fn version_key(version: &str) -> (u64, u64, u64) {
    let mut parts = version.split('.').map(|p| p.parse::<u64>().unwrap_or(0));
    (
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
    )
}

fn is_false(value: &bool) -> bool {
    !*value
}

pub fn read_dir_sorted(dir: &Path) -> Result<Vec<PathBuf>> {
    if !dir.exists() {
        return Ok(Vec::new());
    }
    let mut paths = Vec::new();
    for entry in fs::read_dir(dir).with_context(|| format!("读取目录失败: {}", dir.display()))?
    {
        paths.push(entry.context("读取目录项失败")?.path());
    }
    paths.sort();
    Ok(paths)
}

fn file_name(path: &Path) -> Result<String> {
    path.file_name()
        .and_then(|name| name.to_str())
        .map(str::to_string)
        .ok_or_else(|| anyhow::anyhow!("路径没有合法文件名: {}", path.display()))
}
