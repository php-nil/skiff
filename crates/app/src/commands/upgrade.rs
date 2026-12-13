//! 内核升级只读段（Skiff-server P3）：升级提示、手动下载与摘要校验。
//!
//! **不执行升级**：不停服、不替换包、不跑迁移。本模块只把已验证渠道索引里声明的
//! 升级包下载到 `<data_dir>/upgrade/incoming/` 并核对 `size` + `sha256`；签名锚点是
//! 渠道 manifest（索引摘要由固定公钥验签），升级包本身不再单独签名
//! （`docs/plugin/SKIFF_SERVER.md` §9 决策 4）。
//!
//! 拒绝原因与商店安装共用一套 `reason=<code>` 口径，由本模块随作业落
//! `upgrade.download` 审计。任何失败都清理 `.part` 与目标文件，不留下半包。
//!
//! **下载走作业，不走同步请求**：包是 MB~数十 MB 级，`/ui/v1` 非流式请求上限
//! 30 s（`web::middleware::REQUEST_TIMEOUT`）。同步下载会把「源慢」变成笼统 504，
//! 且请求 future 丢弃后阻塞任务仍在跑、审计写不出来。作业形态见
//! [`start_download_job`]。

use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::{Duration, SystemTime};

use sha2::{Digest, Sha256};
use skiff_plugin::install::version_gt;
use tracing::info;

use crate::admin_fs::AdminFs;
use crate::catalog::{CatalogService, DownloadError};
use crate::commands::{incoming, Actor};
use crate::jobs::{self as app_jobs, Job, JobError, JobSubmit};
use crate::AppState;

/// 当前内核版本：与 `skiff-core` 落 `AppState.version` 的来源一致（workspace 统一版本）。
pub const KERNEL_VERSION: &str = env!("CARGO_PKG_VERSION");

/// 升级包暂存目录（相对 `data_dir`）。
pub const UPGRADE_DIR: &str = "upgrade";

/// 暂存子目录：只放待人工处理的升级包与下载中的 `.part`。
pub const INCOMING_DIR: &str = "incoming";

/// 暂存包保留时长：与插件 `.incoming` 同一 24h 口径。
pub const INCOMING_TTL: Duration = Duration::from_secs(24 * 60 * 60);

/// 清理 `<data_dir>/upgrade/incoming` 下超过 `ttl` 的升级包与 `.part`
/// （进程启动、每次下载前各调用一次）。
///
/// 只删本模块命名的 `*.tar.gz` 与 `*.part`，目录里其它文件一律不碰。
pub fn cleanup_stale_incoming(fs: &AdminFs, data_dir: &Path, ttl: Duration) -> usize {
    let removed = incoming::cleanup_expired(
        fs,
        &data_dir.join(UPGRADE_DIR).join(INCOMING_DIR),
        SystemTime::now(),
        ttl,
        &[".tar.gz", ".part"],
    );
    if removed > 0 {
        info!(removed, ttl_secs = ttl.as_secs(), "已清理过期升级暂存包");
    }
    removed
}

/// 宿主机架构：清单 `arch` 口径（`x86_64` / `aarch64`），不沿用包内 `amd64`/`arm64`。
pub fn host_arch() -> &'static str {
    match std::env::consts::ARCH {
        "x86_64" => "x86_64",
        "aarch64" => "aarch64",
        _ => "unsupported",
    }
}

/// 一次手动下载的输入。
#[derive(Debug, Clone)]
pub struct UpgradeDownloadRequest {
    /// 目标版本；`None` 表示渠道里高于当前版本的最高版本。
    pub version: Option<String>,
    pub arch: String,
    pub current: String,
    pub data_dir: PathBuf,
    /// 内核文件通道：暂存清扫、损坏包丢弃与目录准备都要留痕。
    pub admin_fs: Arc<AdminFs>,
}

/// 已下载并通过摘要校验的暂存升级包。
#[derive(Debug, Clone)]
pub struct StagedUpgrade {
    pub version: String,
    pub arch: String,
    pub path: PathBuf,
    pub sha256: String,
    pub size: u64,
    pub channel: String,
    /// 命中的镜像基地址。
    pub source: String,
    /// 磁盘上已有且摘要一致时为 true：本次没有重新下载。
    pub reused: bool,
}

#[derive(Debug)]
pub enum UpgradeDownloadError {
    /// 商店目录未启用。
    Disabled,
    /// 未配置固定公钥：升级包无法确认来自可信索引，不提供下载。
    KeyMissing,
    /// 已验证目录里没有该版本/架构的升级条目（含渠道未发布升级数据）。
    NotFound(String),
    /// 目标版本不高于当前版本：拒绝降级与同版本重下。
    Downgrade(String),
    /// 网络、HTTP 非 200 或传输层错误。
    Download(String),
    /// 条目缺三件套、大小或 sha256 不符。
    Digest(String),
    /// 读/写暂存目录失败。
    Io(String),
}

impl UpgradeDownloadError {
    /// 稳定的原因码：审计与页面提示共用，与 `StoreInstallError::reason` 同口径。
    pub fn reason(&self) -> &'static str {
        match self {
            Self::Disabled => "disabled",
            Self::KeyMissing => "no_key",
            Self::NotFound(_) => "not_found",
            Self::Downgrade(_) => "downgrade",
            Self::Download(_) => "download",
            Self::Digest(_) => "digest",
            Self::Io(_) => "io",
        }
    }

    pub fn message(&self) -> String {
        let detail = match self {
            Self::Disabled => "商店目录未启用".to_string(),
            Self::KeyMissing => "未配置固定 Ed25519 公钥，不提供升级下载".to_string(),
            Self::NotFound(m)
            | Self::Downgrade(m)
            | Self::Download(m)
            | Self::Digest(m)
            | Self::Io(m) => m.clone(),
        };
        format!("[{}] {detail}", self.reason())
    }
}

impl std::fmt::Display for UpgradeDownloadError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.message())
    }
}

impl std::error::Error for UpgradeDownloadError {}

impl From<DownloadError> for UpgradeDownloadError {
    fn from(value: DownloadError) -> Self {
        match value {
            DownloadError::Download(m) => Self::Download(m),
            DownloadError::Digest(m) => Self::Digest(m),
            DownloadError::Io(m) => Self::Io(m),
        }
    }
}

/// 取条目 → 拒绝降级 → 下载到暂存 → 校验 sha256。做阻塞 I/O，调用方必须放进
/// `spawn_blocking`。
pub fn download(
    catalog: &CatalogService,
    req: &UpgradeDownloadRequest,
) -> Result<StagedUpgrade, UpgradeDownloadError> {
    // 下载前先回收过期暂存：刚落的包 mtime 新，不会被 24h TTL 误删。
    cleanup_stale_incoming(&req.admin_fs, &req.data_dir, INCOMING_TTL);
    if !catalog.enabled() {
        return Err(UpgradeDownloadError::Disabled);
    }
    if catalog.settings().public_key_hex().is_none() {
        return Err(UpgradeDownloadError::KeyMissing);
    }

    let package = match req.version.as_deref() {
        Some(version) => catalog.upgrade_package(version, &req.arch),
        None => catalog.latest_upgrade(&req.current, &req.arch),
    }
    .ok_or_else(|| {
        let want = req.version.as_deref().unwrap_or("最新");
        UpgradeDownloadError::NotFound(format!("已验证目录中没有 {want}（{}）升级条目", req.arch))
    })?;

    if !version_gt(&package.entry.version, &req.current) {
        return Err(UpgradeDownloadError::Downgrade(format!(
            "拒绝降级或同版本重下：当前 {}，目标 {}",
            req.current, package.entry.version
        )));
    }

    let sha = package
        .entry
        .pkg_sha256
        .as_deref()
        .ok_or_else(|| UpgradeDownloadError::Digest("目录条目缺少内容摘要".into()))?;
    let size = package
        .entry
        .size
        .ok_or_else(|| UpgradeDownloadError::Digest("目录条目缺少字节数".into()))?;

    let dir = req.data_dir.join(UPGRADE_DIR).join(INCOMING_DIR);
    let dest = dir.join(format!(
        "skiff-{}-{}.tar.gz",
        package.entry.version, package.entry.arch
    ));

    let mut reused = false;
    if dest.is_file() {
        match verify_file(&dest, sha, size) {
            Ok(()) => reused = true,
            Err(e) => {
                // 暂存被截断/替换：丢弃后重下，绝不把可疑文件当已下载。
                tracing::warn!(
                    path = %dest.display(),
                    error = %e,
                    "暂存升级包校验失败，丢弃后重新下载"
                );
                let _ = req.admin_fs.remove_kernel(&dest);
            }
        }
    }

    if !reused {
        req.admin_fs
            .ensure_dir_kernel(&dir)
            .map_err(UpgradeDownloadError::Io)?;
        catalog.download_upgrade(&package, &dest)?;
    }

    info!(
        version = %package.entry.version,
        arch = %package.entry.arch,
        path = %dest.display(),
        sha256 = %sha,
        reused,
        "内核升级包已暂存并通过摘要校验"
    );

    Ok(StagedUpgrade {
        version: package.entry.version,
        arch: package.entry.arch,
        path: dest,
        sha256: sha.to_string(),
        size,
        channel: package.channel,
        source: package.base,
        reused,
    })
}

/// 升级包下载的审计动作：成功暂存与各类拒绝都落这一条。
pub const AUDIT_ACTION: &str = "upgrade.download";

/// 提交一次「下载升级包」作业，返回作业句柄（提交即返回，进度与结果看作业）。
///
/// 审计与失败原因都在执行体内落（与 `store::start_prepare_job` 同构）：
/// 同步请求在 30 s 超时后 future 会被丢弃，写在 handler 里的审计根本走不到。
pub fn start_download_job(
    state: &Arc<AppState>,
    req: UpgradeDownloadRequest,
    actor: Actor,
    role: &str,
) -> Result<Job, JobError> {
    let version = req
        .version
        .clone()
        .filter(|v| !v.trim().is_empty())
        .unwrap_or_else(|| "latest".to_string());
    let job = state.jobs().submit(JobSubmit {
        kind: app_jobs::KIND_UPGRADE_DOWNLOAD.into(),
        target_type: app_jobs::TARGET_UPGRADE.into(),
        target_id: version.clone(),
        title: format!("下载内核升级包 {version}"),
        params: serde_json::json!({ "version": version, "arch": req.arch }),
        created_by: actor.username.clone(),
        created_by_role: role.to_string(),
        requester_ip: actor.ip.clone(),
        // 单次阻塞下载，没有可插入的取消边界；如实标记为不可中断。
        cancellable: false,
    })?;
    let state = Arc::clone(state);
    let job_id = job.id.clone();
    tokio::spawn(async move {
        state
            .jobs()
            .set_phase(&job_id, "download", "下载并校验升级包", 40, false);
        let worker = Arc::clone(&state);
        let staged = tokio::task::spawn_blocking(move || download(worker.catalog(), &req)).await;
        match staged {
            Ok(Ok(staged)) => {
                state.audit_or_log(
                    &actor.username,
                    &actor.ip,
                    AUDIT_ACTION,
                    &staged.version,
                    "ok",
                    &format!(
                        "reason=staged channel={} source={} sha256={} size={} path={} reused={}",
                        staged.channel,
                        staged.source,
                        staged.sha256,
                        staged.size,
                        staged.path.display(),
                        staged.reused
                    ),
                );
                state.jobs().finish_ok(
                    &job_id,
                    "升级包已暂存并通过摘要校验",
                    serde_json::json!({
                        "version": staged.version,
                        "arch": staged.arch,
                        "channel": staged.channel,
                        "source": staged.source,
                        "sha256": staged.sha256,
                        "size": staged.size,
                        "path": staged.path.display().to_string(),
                        "reused": staged.reused,
                    }),
                );
            }
            Ok(Err(e)) => {
                state.audit_or_log(
                    &actor.username,
                    &actor.ip,
                    AUDIT_ACTION,
                    &version,
                    "fail",
                    &format!("reason={} {e}", e.reason()),
                );
                state.jobs().finish_err(&job_id, e.reason(), &e.message());
            }
            Err(join) => {
                let detail = format!("下载任务异常终止：{join}");
                state.audit_or_log(
                    &actor.username,
                    &actor.ip,
                    AUDIT_ACTION,
                    &version,
                    "fail",
                    &format!("reason=internal {detail}"),
                );
                state.jobs().finish_err(&job_id, "internal", &detail);
            }
        }
    });
    Ok(job)
}

/// 复核磁盘上已有暂存包的大小与 sha256；任一不符都视为不可用。
fn verify_file(path: &Path, sha256: &str, size: u64) -> Result<(), String> {
    let bytes = fs::read(path).map_err(|e| format!("读取暂存包失败: {e}"))?;
    if bytes.len() as u64 != size {
        return Err(format!(
            "大小不符：清单 {size} 字节，本地 {} 字节",
            bytes.len()
        ));
    }
    let actual = hex::encode(Sha256::digest(&bytes));
    if actual != sha256 {
        return Err(format!("sha256 不符：清单 {sha256}，本地 {actual}"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use std::sync::Arc;

    use sha2::{Digest, Sha256};

    use crate::catalog::fetch::testing::FakeTransport;
    use crate::catalog::fetch::HttpReply;
    use crate::catalog::model::{INDEX_SCHEMA, MANIFEST_SCHEMA};
    use crate::catalog::verify::testing::{sign_hello, test_key, TestKey};
    use crate::catalog::CatalogSettings;

    use super::*;

    const MIRROR: &str = "https://mirror.example/skiff";

    struct Fixture {
        dir: tempfile::TempDir,
        fake: Arc<FakeTransport>,
        key: TestKey,
    }

    impl Fixture {
        fn new() -> Self {
            Self {
                dir: tempfile::tempdir().unwrap(),
                fake: FakeTransport::new(),
                key: test_key(7),
            }
        }

        /// 通道夹具：数据根与站点根都落在本用例的临时目录，审计写内存库。
        fn admin(&self) -> Arc<AdminFs> {
            Arc::new(AdminFs::with_paths(
                self.dir.path().to_path_buf(),
                self.dir.path().join("www"),
                Arc::new(skiff_store::Db::open_in_memory().unwrap()),
            ))
        }

        fn service(&self) -> Arc<CatalogService> {
            CatalogService::with_transport(
                CatalogSettings {
                    enabled: true,
                    channel: "stable".into(),
                    mirrors: vec![MIRROR.into()],
                    public_key: Some(self.key.public_hex.clone()),
                    allow_unsigned: false,
                    timeout: std::time::Duration::from_secs(1),
                    extra_roots: Vec::new(),
                },
                self.dir.path().join("catalog"),
                self.fake.clone(),
            )
        }

        fn service_without_key(&self) -> Arc<CatalogService> {
            CatalogService::with_transport(
                CatalogSettings {
                    enabled: true,
                    channel: "stable".into(),
                    mirrors: vec![MIRROR.into()],
                    public_key: None,
                    allow_unsigned: false,
                    timeout: std::time::Duration::from_secs(1),
                    extra_roots: Vec::new(),
                },
                self.dir.path().join("catalog"),
                self.fake.clone(),
            )
        }

        fn request(&self, version: Option<&str>) -> UpgradeDownloadRequest {
            UpgradeDownloadRequest {
                version: version.map(str::to_string),
                arch: "x86_64".into(),
                current: "0.1.0".into(),
                data_dir: self.dir.path().join("data"),
                admin_fs: self.admin(),
            }
        }

        fn incoming(&self) -> PathBuf {
            self.dir
                .path()
                .join("data")
                .join(UPGRADE_DIR)
                .join(INCOMING_DIR)
        }

        fn files(&self) -> Vec<String> {
            fs::read_dir(self.incoming())
                .map(|it| {
                    it.flatten()
                        .map(|e| e.file_name().to_string_lossy().to_string())
                        .collect()
                })
                .unwrap_or_default()
        }

        fn blob_calls(&self) -> usize {
            self.fake
                .calls()
                .iter()
                .filter(|(url, _)| url.contains("/blobs/sha256/"))
                .count()
        }

        /// 发布一份升级条目（可空），并让 blob 地址返回 `payload`；返回声明的 sha256。
        fn serve(&self, upgrades: &[(&str, &str)], payload: &[u8]) -> String {
            self.serve_inner(upgrades, payload, payload)
        }

        /// 条目声明 `declared` 的摘要/大小，但 blob 实际返回 `served`（模拟篡改）。
        fn serve_tampered(
            &self,
            upgrades: &[(&str, &str)],
            declared: &[u8],
            served: &[u8],
        ) -> String {
            self.serve_inner(upgrades, declared, served)
        }

        fn serve_inner(&self, upgrades: &[(&str, &str)], declared: &[u8], served: &[u8]) -> String {
            let sha = hex::encode(Sha256::digest(declared));
            let entries: Vec<_> = upgrades
                .iter()
                .map(|(version, arch)| {
                    serde_json::json!({
                        "version": version,
                        "arch": arch,
                        "channel": "stable",
                        "min_from": "0.1.0",
                        "changelog_url": "https://example.invalid/changelog",
                        "pkg_sha256": sha,
                        "pkg_url": format!("blobs/sha256/{sha}"),
                        "size": declared.len()
                    })
                })
                .collect();
            let index = serde_json::to_vec(&serde_json::json!({
                "schema": INDEX_SCHEMA,
                "channel": "stable",
                "seq": 1,
                "generated_at": "2026-11-10T00:00:00Z",
                "upgrades": entries
            }))
            .unwrap();
            let manifest = serde_json::to_vec(&serde_json::json!({
                "schema": MANIFEST_SCHEMA,
                "channel": "stable",
                "seq": 1,
                "generated_at": "2026-11-10T00:00:00Z",
                "key_id": self.key.key_id(),
                "index": {
                    "path": "index.json",
                    "sha256": hex::encode(Sha256::digest(&index)),
                    "size": index.len()
                }
            }))
            .unwrap();
            let sig = serde_json::to_vec(&serde_json::json!({
                "alg": "ed25519",
                "key_id": self.key.key_id(),
                "sig": sign_hello(&self.key, &manifest)
            }))
            .unwrap();
            self.fake.push(
                &format!("{MIRROR}/channels/stable/manifest.json"),
                HttpReply {
                    status: 200,
                    body: manifest,
                    etag: None,
                    last_modified: None,
                    final_url: None,
                },
            );
            self.fake.push(
                &format!("{MIRROR}/channels/stable/manifest.json.sig"),
                HttpReply {
                    status: 200,
                    body: sig,
                    etag: None,
                    last_modified: None,
                    final_url: None,
                },
            );
            self.fake.push(
                &format!("{MIRROR}/channels/stable/index.json"),
                HttpReply {
                    status: 200,
                    body: index,
                    etag: None,
                    last_modified: None,
                    final_url: None,
                },
            );
            if !upgrades.is_empty() {
                self.fake.push(
                    &format!("{MIRROR}/blobs/sha256/{sha}"),
                    HttpReply {
                        status: 200,
                        body: served.to_vec(),
                        etag: None,
                        last_modified: None,
                        final_url: None,
                    },
                );
            }
            sha
        }
    }

    #[test]
    fn missing_upgrade_data_is_not_found_and_touches_no_blob() {
        let fx = Fixture::new();
        fx.serve(&[], b"unused");
        let err = download(&fx.service(), &fx.request(None)).unwrap_err();
        assert_eq!(err.reason(), "not_found");
        assert!(fx.files().is_empty());
        assert_eq!(fx.blob_calls(), 0);
    }

    #[test]
    fn download_requires_configured_key() {
        let fx = Fixture::new();
        let err = download(&fx.service_without_key(), &fx.request(None)).unwrap_err();
        assert_eq!(err.reason(), "no_key");
        assert!(fx.fake.calls().is_empty(), "缺公钥不得触网");
    }

    #[test]
    fn download_rejects_downgrade_and_same_version() {
        let fx = Fixture::new();
        fx.serve(&[("0.1.0", "x86_64")], b"pkg");
        let svc = fx.service();
        assert_eq!(
            download(&svc, &fx.request(Some("0.1.0")))
                .unwrap_err()
                .reason(),
            "downgrade"
        );
        assert_eq!(fx.blob_calls(), 0);
        assert!(fx.files().is_empty());
    }

    #[test]
    fn download_stages_and_verifies_then_reuses_existing_file() {
        let fx = Fixture::new();
        let payload = b"skiff-upgrade-payload";
        let sha = fx.serve(&[("0.2.0", "x86_64")], payload);
        let svc = fx.service();

        let staged = download(&svc, &fx.request(None)).expect("下载应成功");
        assert_eq!(staged.version, "0.2.0");
        assert_eq!(staged.sha256, sha);
        assert_eq!(staged.size, payload.len() as u64);
        assert!(!staged.reused);
        assert_eq!(fs::read(&staged.path).unwrap(), payload);
        assert_eq!(staged.path, fx.incoming().join("skiff-0.2.0-x86_64.tar.gz"));
        assert_eq!(fx.files(), vec!["skiff-0.2.0-x86_64.tar.gz".to_string()]);
        let calls = fx.blob_calls();
        assert_eq!(calls, 1);

        // 第二次：磁盘文件摘要一致 → 直接复用，不再发 blob 请求。
        let again = download(&svc, &fx.request(None)).expect("复用应成功");
        assert!(again.reused);
        assert_eq!(fx.blob_calls(), calls);
    }

    #[test]
    fn digest_mismatch_discards_partial_and_leaves_nothing() {
        let fx = Fixture::new();
        // 同长度、不同内容：大小校验通过，sha256 必须失败。
        fx.serve_tampered(&[("0.2.0", "x86_64")], b"expected", b"tampered");
        let err = download(&fx.service(), &fx.request(None)).unwrap_err();
        assert_eq!(err.reason(), "digest");
        assert!(
            fx.files().is_empty(),
            "摘要不符不得留下半包: {:?}",
            fx.files()
        );
    }

    #[test]
    fn tampered_staged_file_is_discarded_and_downloaded_again() {
        let fx = Fixture::new();
        let payload = b"skiff-upgrade-payload";
        fx.serve(&[("0.2.0", "x86_64")], payload);
        let svc = fx.service();
        let dest = fx.incoming().join("skiff-0.2.0-x86_64.tar.gz");
        fs::create_dir_all(fx.incoming()).unwrap();
        fs::write(&dest, b"corrupted").unwrap();

        let staged = download(&svc, &fx.request(None)).expect("坏文件应重下");
        assert!(!staged.reused);
        assert_eq!(fs::read(&staged.path).unwrap(), payload);
    }

    #[test]
    fn incoming_ttl_sweeps_only_expired_upgrade_files() {
        let fx = Fixture::new();
        let dir = fx.incoming();
        fs::create_dir_all(&dir).unwrap();
        let pkg = dir.join("skiff-0.2.0-x86_64.tar.gz");
        let part = dir.join("skiff-0.2.0-x86_64.part");
        let notes = dir.join("notes.txt");
        for f in [&pkg, &part, &notes] {
            fs::write(f, b"x").unwrap();
        }

        let now = SystemTime::now();
        // 刚落的包（1h）与未到 TTL（23h）都不能误删。
        assert_eq!(
            incoming::cleanup_expired(
                &fx.admin(),
                &dir,
                now + Duration::from_secs(3600),
                INCOMING_TTL,
                &[".tar.gz", ".part"],
            ),
            0
        );
        assert_eq!(
            incoming::cleanup_expired(
                &fx.admin(),
                &dir,
                now + Duration::from_secs(23 * 3600),
                INCOMING_TTL,
                &[".tar.gz", ".part"],
            ),
            0
        );
        assert!(pkg.is_file(), "未到 TTL 的升级包不得删除");

        // 25h：只删升级包与 `.part`，目录里的其它文件不动。
        assert_eq!(
            incoming::cleanup_expired(
                &fx.admin(),
                &dir,
                now + Duration::from_secs(25 * 3600),
                INCOMING_TTL,
                &[".tar.gz", ".part"],
            ),
            2
        );
        assert!(!pkg.exists());
        assert!(!part.exists());
        assert!(notes.is_file(), "清理不得动目录里的非暂存文件");
    }
}
