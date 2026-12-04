//! 目录缓存：`<data_dir>/catalog/` 下的原子读写。
//!
//! 布局与 `docs/plugin/SKIFF_SERVER.md` 的服务端产物同构，只是多一层渠道目录与
//! `meta.json`（条件请求头 + 已见 seq）：
//!
//! ```text
//! catalog/
//!   meta.json                 条件请求头、已见 seq、上次成功时间
//!   channels/<name>/manifest.json
//!   channels/<name>/manifest.json.sig
//!   channels/<name>/index.json
//!   blobs/sha256/<hex>        本地已有 blob（P1 不主动下载）
//! ```

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use super::mirror::{MirrorRoot, COMPONENTS};
use super::model::{Index, Manifest};
use crate::admin_fs::AdminFs;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct CacheMeta {
    pub channel: String,
    pub seq: u64,
    /// 上次成功拉取时间（UTC RFC3339 秒级）。
    pub fetched_at: String,
    /// 命中的镜像地址（多地址回退时记录实际来源）。
    pub source: String,
    /// 写入这份缓存时生效的公钥指纹（`sha256(公钥)`）。载入时与当前配置比对，
    /// 不一致即丢弃缓存并忽略 ETag 强制重拉；未配置公钥（未签名渠道）为 `None`。
    #[serde(default)]
    pub key_id: Option<String>,
    pub etag_manifest: Option<String>,
    pub last_modified_manifest: Option<String>,
    pub etag_index: Option<String>,
    pub last_modified_index: Option<String>,
}

#[derive(Debug, Clone)]
pub struct CachedCatalog {
    pub manifest_bytes: Vec<u8>,
    pub manifest: Manifest,
    /// `manifest.json.sig` 的原始字节；未签名渠道为 `None`。
    /// 304 复用时必须原样带回，否则下次写入会把旧签名清掉。
    pub signature: Option<Vec<u8>>,
    pub index_bytes: Vec<u8>,
    pub index: Index,
    pub meta: CacheMeta,
}

pub fn channel_dir(root: &Path, channel: &str) -> PathBuf {
    root.join("channels").join(channel)
}

pub fn blob_dir(root: &Path) -> PathBuf {
    root.join("blobs").join("sha256")
}

/// 读取缓存。任何文件缺失/损坏/校验不过都返回 `None`（等价于「没有可用快照」），
/// 绝不把半截内容当成功快照使用。
pub fn load(root: &Path, channel: &str) -> Option<CachedCatalog> {
    let dir = channel_dir(root, channel);
    let meta: CacheMeta = serde_json::from_slice(&fs::read(dir.join("meta.json")).ok()?).ok()?;
    if meta.channel != channel {
        return None;
    }
    let manifest_bytes = fs::read(dir.join("manifest.json")).ok()?;
    let index_bytes = fs::read(dir.join("index.json")).ok()?;
    let manifest: Manifest = serde_json::from_slice(&manifest_bytes).ok()?;
    let index: Index = serde_json::from_slice(&index_bytes).ok()?;
    manifest.validate().ok()?;
    index.validate(Some(&blob_dir(root))).ok()?;
    if manifest.channel != channel || index.channel != channel || manifest.seq != index.seq {
        return None;
    }
    if manifest.seq != meta.seq {
        return None;
    }
    Some(CachedCatalog {
        manifest_bytes,
        manifest,
        signature: fs::read(dir.join("manifest.json.sig")).ok(),
        index_bytes,
        index,
        meta,
    })
}

/// 写入一份成功快照。先写内容文件，最后写 `meta.json`：
/// 中途失败时旧 `meta.json` 仍指向旧的完整文件集合，不会出现「meta 新、内容旧」。
///
/// 落盘经内核文件通道（`<data_dir>/catalog/` 是内核自己的缓存）：每份文件一条
/// `fs.write` 审计，替换是同目录临时文件 + 原子 `rename`。
pub fn save(
    fs: &AdminFs,
    root: &Path,
    channel: &str,
    manifest_bytes: &[u8],
    signature: Option<&[u8]>,
    index_bytes: &[u8],
    meta: &CacheMeta,
) -> Result<(), String> {
    let dir = channel_dir(root, channel);
    fs.ensure_dir_kernel(&dir)?;
    fs.ensure_dir_kernel(&blob_dir(root))?;
    fs.write_kernel(&dir.join("manifest.json"), manifest_bytes)?;
    match signature {
        Some(bytes) => fs.write_kernel(&dir.join("manifest.json.sig"), bytes)?,
        None => {
            // 上次是签名渠道、这次未签名：清掉旧签名，避免缓存里出现不一致的两份证据。
            let sig = dir.join("manifest.json.sig");
            if sig.exists() {
                fs.remove_kernel(&sig)?;
            }
        }
    }
    fs.write_kernel(&dir.join("index.json"), index_bytes)?;
    let json = serde_json::to_vec_pretty(meta).map_err(|e| format!("序列化缓存元信息失败：{e}"))?;
    fs.write_kernel(&dir.join("meta.json"), &json)
}

/// v2 镜像缓存元信息。
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct MirrorMeta {
    pub root_url: String,
    pub channel: String,
    pub seq: u64,
    pub fetched_at: String,
    #[serde(default)]
    pub key_id: Option<String>,
    pub etag_root: Option<String>,
    pub last_modified_root: Option<String>,
}

/// v2 镜像缓存：根文档原始字节 + 已验证的组件字节。
#[derive(Debug, Clone)]
pub struct CachedMirror {
    pub root_bytes: Vec<u8>,
    pub root: MirrorRoot,
    /// `skiff.json.sig` 的原始字节；未签名根为 `None`。
    pub signature: Option<Vec<u8>>,
    pub components: BTreeMap<String, Vec<u8>>,
    pub meta: MirrorMeta,
}

/// 根地址 → 缓存目录名（地址摘要前 16 位，避免路径里出现 URL 字符）。
pub fn mirror_key(root_url: &str) -> String {
    let digest = Sha256::digest(root_url.as_bytes());
    hex::encode(digest)[..16].to_string()
}

pub fn mirror_dir(root: &Path, key: &str) -> PathBuf {
    root.join("mirrors").join(key)
}

fn component_dir(root: &Path, key: &str) -> PathBuf {
    mirror_dir(root, key).join("components")
}

fn component_file(root: &Path, key: &str, name: &str) -> PathBuf {
    component_dir(root, key).join(format!("{name}.json"))
}

/// 读取 v2 缓存。根文档结构、摘要与组件字节都要过校验；单个组件损坏只从结果中剔除，
/// 由拉取流程重新下载，不把坏数据当成功快照。
pub fn load_mirror(root: &Path, key: &str) -> Option<CachedMirror> {
    let dir = mirror_dir(root, key);
    let meta: MirrorMeta = serde_json::from_slice(&fs::read(dir.join("meta.json")).ok()?).ok()?;
    let root_bytes = fs::read(dir.join("root.json")).ok()?;
    let parsed: MirrorRoot = serde_json::from_slice(&root_bytes).ok()?;
    parsed.validate().ok()?;
    if parsed.channel != meta.channel || parsed.seq != meta.seq {
        return None;
    }
    let mut components = BTreeMap::new();
    for name in COMPONENTS {
        let Some(component) = parsed.component(name) else {
            continue;
        };
        let Ok(bytes) = fs::read(component_file(root, key, name)) else {
            continue;
        };
        if bytes.len() as u64 != component.size {
            continue;
        }
        if hex::encode(Sha256::digest(&bytes)) != component.sha256 {
            continue;
        }
        components.insert((*name).to_string(), bytes);
    }
    Some(CachedMirror {
        root_bytes,
        root: parsed,
        signature: fs::read(dir.join("root.json.sig")).ok(),
        components,
        meta,
    })
}

/// 写入 v2 缓存。整份快照先写进同级的临时目录，最后用目录 rename 发布：
/// 中途崩溃或写失败时上一份好快照原样保留，不会出现「root 新、组件旧」这种半截状态。
/// 已缓存的其它组件会被复制进新目录，避免按 scope 局部刷新时丢掉上次拉到的组件。
pub fn save_mirror(
    fs: &AdminFs,
    root: &Path,
    key: &str,
    root_bytes: &[u8],
    signature: Option<&[u8]>,
    components: &BTreeMap<String, Vec<u8>>,
    meta: &MirrorMeta,
) -> Result<(), String> {
    let final_dir = mirror_dir(root, key);
    let staging = final_dir.with_extension(format!("tmp-{}", std::process::id()));
    fs.ensure_dir_kernel(&root.join("mirrors"))?;
    if staging.exists() {
        fs.remove_tree_kernel(&staging)?;
    }
    fs.ensure_dir_kernel(&staging.join("components"))?;
    // 保留上一份快照里本次没有重新拉取的组件。
    for name in COMPONENTS {
        let from = component_file(root, key, name);
        if !from.is_file() || components.contains_key(*name) {
            continue;
        }
        fs.copy_kernel(
            &from,
            &staging.join("components").join(format!("{name}.json")),
        )?;
    }
    for (name, bytes) in components {
        fs.write_kernel(
            &staging.join("components").join(format!("{name}.json")),
            bytes,
        )?;
    }
    fs.write_kernel(&staging.join("root.json"), root_bytes)?;
    match signature {
        Some(bytes) => fs.write_kernel(&staging.join("root.json.sig"), bytes)?,
        None => {
            let sig = staging.join("root.json.sig");
            if sig.exists() {
                fs.remove_kernel(&sig)?;
            }
        }
    }
    let json = serde_json::to_vec_pretty(meta).map_err(|e| format!("序列化镜像元信息失败：{e}"))?;
    fs.write_kernel(&staging.join("meta.json"), &json)?;
    if final_dir.exists() {
        fs.remove_tree_kernel(&final_dir)?;
    }
    fs.rename_kernel(&staging, &final_dir)
}
