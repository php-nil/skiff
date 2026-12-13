//! 联网同步与下载：v2 镜像根文档与旧渠道 manifest 两套同步路径、验签与 blob 下载。
//!
//! 服务主体的装配、TTL 记忆、镜像退避与回退编排在 [`super::service`]；
//! 本模块只做「发请求 → 校验 → 落缓存」的单镜像执行体。

use std::collections::BTreeMap;
use std::time::{Duration, Instant};

use chrono::SecondsFormat;
use sha2::{Digest, Sha256};
use tracing::{info, warn};

use super::cache;
use super::fetch::{self, Conditional};
use super::mirror::{self, Bodies, MirrorRoot};
use super::model::{Index, Manifest, SignatureFile};
use super::view::{CatalogScope, CatalogSnapshot, CatalogState};
use super::{CatalogService, DownloadError};

/// 确认性问题（验签/防回滚/摘要/结构）——不再尝试下一个镜像，直接拒绝。
pub(super) struct Rejected {
    pub(super) kind: RejectKind,
    pub(super) detail: String,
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
pub(super) enum RejectKind {
    /// 验签失败、未签名、缺公钥或签名文件损坏。
    Signature,
    /// `seq` 小于已见值（防回滚）。
    Seq,
    /// 清单/索引结构不符、大小或 sha256 不一致。
    Digest,
}

impl RejectKind {
    pub(super) fn code(self) -> &'static str {
        match self {
            Self::Signature => "signature",
            Self::Seq => "seq",
            Self::Digest => "digest",
        }
    }
}

/// 该镜像不可用（网络、HTTP 状态、解析）——按序回退下一个镜像。
pub(super) struct Unavailable(pub(super) String);

pub(super) enum Failure {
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

/// 距本轮抓取截止时间还剩多少；耗尽即按「拉取超时」失败，不再发起新请求。
fn remaining_budget(deadline: Instant) -> Result<Duration, Failure> {
    let remaining = deadline.saturating_duration_since(Instant::now());
    if remaining.is_zero() {
        Err(Unavailable("目录抓取超时（总预算已耗尽）".into()).into())
    } else {
        Ok(remaining)
    }
}

fn now_rfc3339() -> String {
    chrono::Utc::now().to_rfc3339_opts(SecondsFormat::Secs, true)
}

impl CatalogService {
    /// 按条目摘要下载包正文到 `dest`：大小与 sha256 都通过才原子替换到 `dest`。
    ///
    /// 任何失败都不留文件（`dest` 清掉）——安装链路不允许半装状态。
    ///
    /// **多源回退**：`base` 是「目录快照的来源镜像」，只代表清单从哪来，不代表正文
    /// 一定通。相对地址（`blobs/sha256/<hex>`）会把 `base` 排在第一，再按配置顺序
    /// 补齐其它镜像的正文基址，逐源尝试且**共享** `BLOB_TIMEOUT` 总预算（每源只拿
    /// `mirror_budget(剩余, 剩余源数)`）——与目录抓取同一口径。
    /// 2026-12-14 上机实测：raw 对小 JSON 秒回、对 400 KB 包卡满 180 s，单源策略下
    /// 商店安装要 3 分 6 秒；多源回退让备用源立刻接手。
    ///
    /// 绝对包地址不参与回退：它指向哪台主机由条目决定，换镜像等于换文件。
    pub(super) fn download_entry(
        &self,
        base: &str,
        sha: Option<&str>,
        url_path: Option<&str>,
        size: Option<u64>,
        dest: &std::path::Path,
    ) -> Result<(), DownloadError> {
        let sha = sha.ok_or_else(|| DownloadError::Digest("目录条目缺少内容摘要".into()))?;
        let url_path =
            url_path.ok_or_else(|| DownloadError::Digest("目录条目缺少内容地址".into()))?;
        let size = size.ok_or_else(|| DownloadError::Digest("目录条目缺少字节数".into()))?;

        let result = if url_path.starts_with("http://") || url_path.starts_with("https://") {
            // 绝对包地址与组件地址同一套主机策略：公网镜像不得把正文指到内网。
            mirror::validate_component_url(base, url_path)
                .map_err(|e| DownloadError::Digest(format!("包地址被拒绝: {e}")))?;
            self.store_blob(url_path, sha, size, dest, fetch::BLOB_TIMEOUT)
        } else {
            let bases = self.blob_sources(base);
            self.store_blob_from_mirrors(&bases, url_path, sha, size, dest)
        };
        if result.is_err() {
            // 失败包必须清掉：暂存目录里的残留会被下次「复用」当已下载。
            if dest.exists() {
                let _ = self.admin_fs.remove_kernel(dest);
            }
        }
        result
    }

    /// 正文下载的候选基址：目录来源镜像优先，其后是配置里的其它镜像。
    ///
    /// 去重按字符串精确比较（同源不同写法只会在极端配置下出现，多试一次无害）。
    fn blob_sources(&self, base: &str) -> Vec<String> {
        let mut out: Vec<String> = Vec::new();
        let primary = base.trim_end_matches('/');
        if !primary.is_empty() {
            out.push(primary.to_string());
        }
        for mirror in &self.settings.mirrors {
            let Some(candidate) = mirror::blob_base(mirror) else {
                continue;
            };
            if !out.iter().any(|u| u == &candidate) {
                out.push(candidate);
            }
        }
        out
    }

    /// 按候选基址顺序下载，共享 `BLOB_TIMEOUT` 总预算；全部失败时把每源原因拼进错误。
    fn store_blob_from_mirrors(
        &self,
        bases: &[String],
        url_path: &str,
        sha: &str,
        size: u64,
        dest: &std::path::Path,
    ) -> Result<(), DownloadError> {
        if bases.is_empty() {
            return Err(DownloadError::Download(
                "没有可用的镜像基址（配置里既无基址也无根文档地址）".into(),
            ));
        }
        let deadline = Instant::now() + fetch::BLOB_TIMEOUT;
        let total = bases.len();
        let mut errors: Vec<String> = Vec::new();
        // 摘要/大小不符是「这个源给错了内容」，与网络失败同样换下一个源；但**最终分类必须
        // 保住 `digest`**：它表示「拿到的字节不可信」，退化成 `download` 会让运维去查网络，
        // 而真正的问题是镜像内容坏/被替换（2026-12-14 用例抓到过这个退化）。
        let mut digest_hit: Option<String> = None;
        for (idx, base) in bases.iter().enumerate() {
            let left = deadline.saturating_duration_since(Instant::now());
            if left.is_zero() {
                errors.push(format!("{base}: 包下载总预算已耗尽"));
                break;
            }
            let budget = super::mirror_budget(left, total - idx);
            let url = format!("{base}/{url_path}");
            match self.store_blob(&url, sha, size, dest, budget) {
                Ok(()) => return Ok(()),
                // 本地写盘失败换源也没用：直接透出，别把 io 说成「所有镜像都不行」。
                Err(e @ DownloadError::Io(_)) => return Err(e),
                Err(e) => {
                    if let DownloadError::Digest(m) = &e {
                        if digest_hit.is_none() {
                            digest_hit = Some(m.clone());
                        }
                    }
                    errors.push(format!("{base}: {e}"));
                }
            }
        }
        let detail = errors.join("；");
        if let Some(first) = digest_hit {
            return Err(DownloadError::Digest(format!(
                "所有镜像的正文都不符合目录声明：{first}（逐源：{detail}）"
            )));
        }
        Err(DownloadError::Download(format!(
            "所有镜像均未取到可用包：{detail}"
        )))
    }

    fn store_blob(
        &self,
        url: &str,
        sha: &str,
        size: u64,
        dest: &std::path::Path,
        budget: std::time::Duration,
    ) -> Result<(), DownloadError> {
        let reply = self
            .transport
            .get_blob_within(url, budget)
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

    /// v2 根文档同步：根验签 → seq 防回滚 → 逐组件按摘要拉取 → 转换为内部索引。
    pub(super) fn sync_one_mirror(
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

    pub(super) fn check_signature_root(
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
        super::verify::verify_root_signature(key, root_bytes, signature.unwrap())
            .map_err(|e| Rejected::signature(format!("根文档验签失败: {e}")).into())
    }

    /// 旧渠道同步：manifest 验签 → 防回滚 → index 摘要校验 → 落缓存。
    pub(super) fn sync_one(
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
        super::verify::verify_manifest(key, manifest_bytes, manifest, signature.unwrap())
            .map_err(|e| Rejected::signature(format!("验签失败: {e}")).into())
    }
}
