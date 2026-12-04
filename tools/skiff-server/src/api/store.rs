//! 提交记录、幂等与状态机（§17.3/§17.4）。
//!
//! 落盘只用文件：`state/submissions/<sid>.json` 与 `<sid>/package.wbpkg`。
//! 幂等键是 `(id, version, sha256)`：同三元组重复提交返回同一 `sid` 且状态不变。
//! 非法迁移一律 412；版本冲突（同版本不同摘要、已发布）一律 409。

use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::json;
use sha2::{Digest, Sha256};

use super::auth::{sha256_hex, Authenticated};
use super::multipart;
use super::package;
use super::{json_response, now_rfc3339, ApiError, ApiServer, MAX_PACKAGE_BYTES};
use crate::events::{self, Event};
use crate::http::{Request, Response};
use crate::model::{
    AppEntry, AppEnv, AppImage, AppPort, PluginEntry, RuntimeEntry, KNOWN_CHANNELS,
};

const SUBMISSION_SCHEMA: &str = "skiff.server.submission/v1";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum State {
    Pending,
    Rejected,
    Approved,
    Withdrawn,
    Published,
}

impl State {
    pub fn as_str(self) -> &'static str {
        match self {
            State::Pending => "pending",
            State::Rejected => "rejected",
            State::Approved => "approved",
            State::Withdrawn => "withdrawn",
            State::Published => "published",
        }
    }
}

/// 提交的条目类型（§17.3）：插件是既有形态，模板/运行环境在 R2c/R2d 接入。
///
/// 与 `TakedownInfo::kind`（yank / revoke）不是一回事，后者描述处置动作。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EntryKind {
    #[default]
    Plugin,
    App,
    Runtime,
}

impl EntryKind {
    pub fn as_str(self) -> &'static str {
        match self {
            EntryKind::Plugin => "plugin",
            EntryKind::App => "app",
            EntryKind::Runtime => "runtime",
        }
    }

    /// 插件是唯一既有形态：记录里不落 `kind`，保持旧文件与旧客户端看到的字节不变。
    pub fn is_plugin(&self) -> bool {
        *self == EntryKind::Plugin
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct EntryMeta {
    pub summary: String,
    pub channel: String,
    #[serde(default)]
    pub requires: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub changelog_url: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub license: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub source_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Review {
    pub key_id: String,
    pub action: String,
    pub at: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub reason_code: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub comment: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReleaseInfo {
    pub seq: u64,
    pub at: String,
}

/// 站内可见的撤回信息（不触发任何推送；`GET /submissions/{sid}` 直接展示）。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TakedownInfo {
    pub kind: String,
    pub reason: String,
    pub key_id: String,
    pub at: String,
}

/// 应用模板的提交元数据（除 `id`/`version`/`summary` 之外的部分）。
///
/// compose 文件本身不在这里：它以原始字节落在 `state/submissions/<sid>/compose.yaml`，
/// 发布时按摘要复制成内容寻址 blob。
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AppMeta {
    pub min_kernel: String,
    #[serde(default)]
    pub images: Vec<AppImage>,
    #[serde(default)]
    pub env: Vec<AppEnv>,
    #[serde(default)]
    pub ports: Vec<AppPort>,
    #[serde(default)]
    pub volumes: Vec<String>,
}

/// 运行环境专有元数据：镜像与 digest 在提交后不可改，`eol`/`default` 只能走元数据修订。
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct RuntimeMeta {
    pub image: String,
    pub image_digest: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eol: Option<String>,
    #[serde(default)]
    pub default: bool,
}

/// 已发布的运行环境条目的元数据修订（R2d）：只允许改 `eol` / `default`。
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RuntimeRevision {
    pub schema: String,
    pub id: String,
    pub sid: String,
    pub kind: String,
    pub version: String,
    pub image_digest: String,
    pub channel: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eol: Option<String>,
    pub default: bool,
    pub key_id: String,
    pub at: String,
    /// `release` 应用后写入的 `seq`；`None` 表示尚未应用。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub seq: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Submission {
    pub schema: String,
    pub sid: String,
    /// 缺省即插件：旧 `state/submissions/*.json` 没有该字段，照常解析。
    #[serde(default, skip_serializing_if = "EntryKind::is_plugin")]
    pub kind: EntryKind,
    pub plugin_id: String,
    pub version: String,
    pub api: String,
    pub key_id: String,
    pub sha256: String,
    pub size: u64,
    pub state: State,
    pub channel: String,
    pub entry: EntryMeta,
    pub requires: Vec<String>,
    pub created_at: String,
    pub updated_at: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub review: Option<Review>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub release: Option<ReleaseInfo>,
    /// 已发布版本被撤包/吊销后的站内提示（不推送；`GET /submissions/{sid}` 直接展示）。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub takedown: Option<TakedownInfo>,
    /// 应用模板专有元数据；插件记录不落该字段。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub app: Option<AppMeta>,
    /// 运行环境专有元数据；插件与应用记录不落该字段。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub runtime: Option<RuntimeMeta>,
}

fn submissions_dir(state: &Path) -> PathBuf {
    state.join("submissions")
}

fn record_path(state: &Path, sid: &str) -> PathBuf {
    submissions_dir(state).join(format!("{sid}.json"))
}

pub fn sid_of(plugin_id: &str, version: &str, sha256: &str) -> String {
    let digest = Sha256::digest(format!("{plugin_id}\0{version}\0{sha256}").as_bytes());
    format!("sub-{}", &hex::encode(digest)[..24])
}

/// 应用模板的 `sid`：与插件加 `app` 域前缀，避免同名同版本的插件/应用撞 id。
pub fn sid_of_app(id: &str, version: &str, sha256: &str) -> String {
    let digest = Sha256::digest(format!("app\0{id}\0{version}\0{sha256}").as_bytes());
    format!("sub-{}", &hex::encode(digest)[..24])
}

/// 运行环境的 `sid`：身份是 `(kind, version, image_digest)`。
pub fn sid_of_runtime(kind: &str, version: &str, image_digest: &str) -> String {
    let digest = Sha256::digest(format!("runtime\0{kind}\0{version}\0{image_digest}").as_bytes());
    format!("sub-{}", &hex::encode(digest)[..24])
}

fn write_record(state: &Path, submission: &Submission) -> Result<(), ApiError> {
    let dir = submissions_dir(state);
    fs::create_dir_all(&dir).map_err(|_| ApiError::internal())?;
    let path = record_path(state, &submission.sid);
    let tmp = path.with_extension("json.tmp");
    let bytes = serde_json::to_vec_pretty(submission).map_err(|_| ApiError::internal())?;
    fs::write(&tmp, bytes).map_err(|_| ApiError::internal())?;
    fs::rename(&tmp, &path).map_err(|_| ApiError::internal())
}

fn read_record(state: &Path, sid: &str) -> Result<Option<Submission>, ApiError> {
    match fs::read(record_path(state, sid)) {
        Ok(bytes) => serde_json::from_slice(&bytes)
            .map(Some)
            .map_err(|_| ApiError::internal()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(_) => Err(ApiError::internal()),
    }
}

fn all_records(state: &Path) -> Result<Vec<Submission>, ApiError> {
    let dir = submissions_dir(state);
    let Ok(entries) = fs::read_dir(&dir) else {
        return Ok(Vec::new());
    };
    let mut out = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        let Ok(bytes) = fs::read(&path) else { continue };
        if let Ok(record) = serde_json::from_slice::<Submission>(&bytes) {
            out.push(record);
        }
    }
    out.sort_by(|a, b| a.created_at.cmp(&b.created_at).then(a.sid.cmp(&b.sid)));
    Ok(out)
}

/// 单提交独占锁：并发 approve 只有一个能进入状态迁移。
struct SidLock {
    path: PathBuf,
}

impl SidLock {
    fn acquire(state: &Path, sid: &str) -> Result<Self, ApiError> {
        let path = submissions_dir(state).join(format!("{sid}.lock"));
        fs::create_dir_all(submissions_dir(state)).map_err(|_| ApiError::internal())?;
        match fs::OpenOptions::new()
            .create_new(true)
            .write(true)
            .open(&path)
        {
            Ok(_) => Ok(Self { path }),
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {
                Err(ApiError::precondition("submission is being processed"))
            }
            Err(_) => Err(ApiError::internal()),
        }
    }
}

impl Drop for SidLock {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.path);
    }
}

/// 临时文件守卫：任何失败路径都不在 state 里留半截包。
struct TempFile(PathBuf);

impl Drop for TempFile {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

/// POST /api/v1/submissions
pub fn create(
    server: &ApiServer,
    auth: &Authenticated,
    request: &Request,
    body: &[u8],
) -> Result<Response, ApiError> {
    let author = auth.require_author()?.clone();
    let content_type = request
        .header("content-type")
        .ok_or_else(|| ApiError::bad_request("缺少 Content-Type"))?;
    let parts = multipart::parse(content_type, body).map_err(|message| {
        if message.contains("64 MiB") {
            ApiError::new(413, "payload_too_large", message)
        } else {
            ApiError::bad_request(message)
        }
    })?;
    if parts.package.is_empty() {
        return Err(ApiError::unprocessable("package 为空"));
    }
    if parts.package.len() > MAX_PACKAGE_BYTES {
        return Err(ApiError::new(
            413,
            "payload_too_large",
            "package 超过 64 MiB 上限",
        ));
    }
    let entry: EntryMeta = serde_json::from_slice(&parts.entry)
        .map_err(|e| ApiError::unprocessable(format!("entry 不是合法 JSON: {e}")))?;
    if !KNOWN_CHANNELS.contains(&entry.channel.as_str()) {
        return Err(ApiError::unprocessable(format!(
            "未知渠道: {}",
            entry.channel
        )));
    }

    let sha = sha256_hex(&parts.package);
    let size = parts.package.len() as u64;
    let tmp_dir = server.state.join("tmp");
    fs::create_dir_all(&tmp_dir).map_err(|_| ApiError::internal())?;
    let tmp_path = tmp_dir.join(format!("{sha}.wbpkg"));
    fs::write(&tmp_path, &parts.package).map_err(|_| ApiError::internal())?;
    let _tmp_guard = TempFile(tmp_path.clone());

    let meta = package::verify(&tmp_path, &auth.public_key)?;
    let manifest = &meta.manifest;
    if manifest.key_id != auth.key_id {
        return Err(ApiError::unprocessable("包内 key_id 与请求签名密钥不一致"));
    }
    let requires: Vec<String> = manifest
        .requires
        .iter()
        .map(|c| c.as_str().to_string())
        .collect();
    if !entry.requires.is_empty() && entry.requires != requires {
        return Err(ApiError::unprocessable(
            "entry.requires 与包内 manifest 的能力面声明不一致",
        ));
    }
    if !namespace_allows(&author.id_prefixes, &manifest.id) {
        return Err(ApiError::forbidden());
    }
    if meta.package_bytes > MAX_PACKAGE_BYTES as u64 {
        return Err(ApiError::new(
            413,
            "payload_too_large",
            "package 超过 64 MiB 上限",
        ));
    }

    let sid = sid_of(&manifest.id, &manifest.version, &sha);
    let _lock = SidLock::acquire(&server.state, &sid)?;
    let now = now_rfc3339();

    // 幂等：同 (id, version, sha256) 返回同一提交。
    if let Some(existing) = read_record(&server.state, &sid)? {
        if existing.state == State::Rejected || existing.state == State::Withdrawn {
            // 被驳回/撤回后允许同一摘要重新进入待审（不新建记录）。
            return reopen_record(server, auth, existing);
        }
        server.audit(&auth.key_id, "submit", &sid, "duplicate");
        return Ok(json_response(
            200,
            &serde_json::to_value(&existing).unwrap_or_default(),
        ));
    }

    // 版本不可变：同 (id, version) 已有别的摘要，或已发布。
    for other in all_records(&server.state)? {
        if other.plugin_id == manifest.id && other.version == manifest.version {
            if other.state == State::Published {
                return Err(ApiError::conflict("该版本已发布，版本不可变"));
            }
            if other.sha256 != sha {
                return Err(ApiError::conflict("同版本已有不同摘要的提交"));
            }
        }
    }

    let final_dir = submissions_dir(&server.state).join(&sid);
    fs::create_dir_all(&final_dir).map_err(|_| ApiError::internal())?;
    let final_path = final_dir.join("package.wbpkg");
    fs::rename(&tmp_path, &final_path).map_err(|_| ApiError::internal())?;

    let source_entry = PluginEntry {
        id: manifest.id.clone(),
        name: None,
        categories: Vec::new(),
        tags: Vec::new(),
        keywords: Vec::new(),
        version: manifest.version.clone(),
        api: manifest.api.clone(),
        channel: entry.channel.clone(),
        key_id: manifest.key_id.clone(),
        requires: requires.clone(),
        summary: entry.summary.clone(),
        published_at: now.clone(),
        yanked: false,
        yank_reason: None,
        pkg_sha256: None,
        pkg_url: None,
        size: None,
        asset: Some(format!("assets/{sha}.wbpkg")),
    };
    source_entry
        .validate_source()
        .map_err(|e| ApiError::unprocessable(format!("条目不合法: {e}")))?;

    let submission = Submission {
        schema: SUBMISSION_SCHEMA.to_string(),
        sid: sid.clone(),
        kind: EntryKind::Plugin,
        plugin_id: manifest.id.clone(),
        version: manifest.version.clone(),
        api: manifest.api.clone(),
        key_id: auth.key_id.clone(),
        sha256: sha,
        size,
        state: State::Pending,
        channel: entry.channel.clone(),
        entry,
        requires,
        created_at: now.clone(),
        updated_at: now,
        review: None,
        release: None,
        takedown: None,
        app: None,
        runtime: None,
    };
    write_record(&server.state, &submission)?;
    server.audit(&auth.key_id, "submit", &sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(events::EVENT_TYPE_SUBMISSION_CREATED, &sid, &server.channel)
            .actor(&auth.key_id)
            .subject(
                submission.kind.as_str(),
                &submission.plugin_id,
                &submission.version,
            )
            .submission(&sid),
    );
    Ok(json_response(
        201,
        &serde_json::to_value(&submission).unwrap_or_default(),
    ))
}

/// 被驳回/撤回后同一摘要重新提交：复用原记录，重新进入待审。
fn reopen_record(
    server: &ApiServer,
    auth: &Authenticated,
    mut record: Submission,
) -> Result<Response, ApiError> {
    record.state = State::Pending;
    record.updated_at = now_rfc3339();
    write_record(&server.state, &record)?;
    server.audit(&auth.key_id, "submit", &record.sid, "reopened");
    // 通知失败不影响提交结果：outbox 写入是 best-effort。
    let _ = events::emit(
        &server.state,
        &Event::new(
            events::EVENT_TYPE_SUBMISSION_CREATED,
            &format!("{}:reopened:{}", record.sid, record.updated_at),
            &server.channel,
        )
        .actor(&auth.key_id)
        .subject(record.kind.as_str(), &record.plugin_id, &record.version)
        .submission(&record.sid)
        .reopened(true),
    );
    Ok(json_response(
        200,
        &serde_json::to_value(&record).unwrap_or_default(),
    ))
}

/// 应用模板提交的 `entry` 部分（派生字段一律由服务端生成）。
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct AppEntryInput {
    id: String,
    version: String,
    summary: String,
    min_kernel: String,
    #[serde(default)]
    images: Vec<AppImage>,
    #[serde(default)]
    env: Vec<AppEnv>,
    #[serde(default)]
    ports: Vec<AppPort>,
    #[serde(default)]
    volumes: Vec<String>,
}

/// POST /api/v1/apps
///
/// 与插件提交共用审核链路（`/api/v1/submissions/{sid}/…`），区别只有三点：
/// 载荷是 `entry` + `compose`，compose 必须落在受支持子集内（`skiff-compose`），
/// 且作者身份由请求签名确立（不要求额外签名信封）。
pub fn create_app(
    server: &ApiServer,
    auth: &Authenticated,
    request: &Request,
    body: &[u8],
) -> Result<Response, ApiError> {
    let author = auth.require_author()?.clone();
    let content_type = request
        .header("content-type")
        .ok_or_else(|| ApiError::bad_request("缺少 Content-Type"))?;
    let parts = multipart::parse(content_type, body).map_err(multipart_error)?;
    if !parts.package.is_empty() {
        return Err(ApiError::bad_request("应用提交不接受 package 部分"));
    }
    if parts.compose.is_empty() {
        return Err(ApiError::unprocessable("compose 为空"));
    }
    let input: AppEntryInput = serde_json::from_slice(&parts.entry)
        .map_err(|e| ApiError::unprocessable(format!("entry 不是合法 JSON: {e}")))?;
    let text = std::str::from_utf8(&parts.compose)
        .map_err(|_| ApiError::unprocessable("compose 必须是 UTF-8 文本"))?;
    // 严格子集：与运行时/xtask 共用 `skiff-compose`，不在这里另写一套解析。
    skiff_compose::parse(text, "skiff-app")
        .map_err(|e| ApiError::unprocessable(format!("compose 不在受支持子集内: {e}")))?;
    if !namespace_allows(&author.id_prefixes, &input.id) {
        return Err(ApiError::forbidden());
    }

    let sha = sha256_hex(&parts.compose);
    let size = parts.compose.len() as u64;
    let source_entry = AppEntry {
        id: input.id.clone(),
        name: None,
        categories: Vec::new(),
        tags: Vec::new(),
        keywords: Vec::new(),
        icon: None,
        homepage: None,
        featured: false,
        version: input.version.clone(),
        summary: input.summary.clone(),
        min_kernel: input.min_kernel.clone(),
        images: input.images.clone(),
        env: input.env.clone(),
        ports: input.ports.clone(),
        volumes: input.volumes.clone(),
        compose_sha256: None,
        compose_url: None,
        size: None,
        asset: Some(format!("assets/{sha}.yaml")),
        yanked: false,
        yank_reason: None,
    };
    source_entry
        .validate_source()
        .map_err(|e| ApiError::unprocessable(format!("条目不合法: {e}")))?;

    let sid = sid_of_app(&input.id, &input.version, &sha);
    let _lock = SidLock::acquire(&server.state, &sid)?;
    let now = now_rfc3339();

    if let Some(existing) = read_record(&server.state, &sid)? {
        if existing.state == State::Rejected || existing.state == State::Withdrawn {
            return reopen_record(server, auth, existing);
        }
        server.audit(&auth.key_id, "submit", &sid, "duplicate");
        return Ok(json_response(
            200,
            &serde_json::to_value(&existing).unwrap_or_default(),
        ));
    }

    // 版本不可变：同 (kind=app, id, version) 已有别的摘要，或已发布。
    for other in all_records(&server.state)? {
        if other.kind != EntryKind::App
            || other.plugin_id != input.id
            || other.version != input.version
        {
            continue;
        }
        if other.state == State::Published {
            return Err(ApiError::conflict("该版本已发布，版本不可变"));
        }
        if other.sha256 != sha {
            return Err(ApiError::conflict("同版本已有不同摘要的提交"));
        }
    }

    let tmp_dir = server.state.join("tmp");
    fs::create_dir_all(&tmp_dir).map_err(|_| ApiError::internal())?;
    let tmp_path = tmp_dir.join(format!("{sha}.yaml"));
    fs::write(&tmp_path, &parts.compose).map_err(|_| ApiError::internal())?;
    let _tmp_guard = TempFile(tmp_path.clone());
    let final_dir = submissions_dir(&server.state).join(&sid);
    fs::create_dir_all(&final_dir).map_err(|_| ApiError::internal())?;
    fs::rename(&tmp_path, compose_path(&server.state, &sid)).map_err(|_| ApiError::internal())?;

    let submission = Submission {
        schema: SUBMISSION_SCHEMA.to_string(),
        sid: sid.clone(),
        kind: EntryKind::App,
        plugin_id: input.id.clone(),
        version: input.version.clone(),
        // 应用模板没有插件 manifest 的 `api` 字段；留空表示不适用。
        api: String::new(),
        key_id: auth.key_id.clone(),
        sha256: sha,
        size,
        state: State::Pending,
        channel: server.channel.clone(),
        entry: EntryMeta {
            summary: input.summary.clone(),
            channel: server.channel.clone(),
            requires: Vec::new(),
            changelog_url: None,
            license: None,
            source_url: None,
        },
        requires: Vec::new(),
        created_at: now.clone(),
        updated_at: now,
        review: None,
        release: None,
        takedown: None,
        app: Some(AppMeta {
            min_kernel: input.min_kernel,
            images: input.images,
            env: input.env,
            ports: input.ports,
            volumes: input.volumes,
        }),
        runtime: None,
    };
    write_record(&server.state, &submission)?;
    server.audit(&auth.key_id, "submit", &sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(events::EVENT_TYPE_SUBMISSION_CREATED, &sid, &server.channel)
            .actor(&auth.key_id)
            .subject(
                submission.kind.as_str(),
                &submission.plugin_id,
                &submission.version,
            )
            .submission(&sid),
    );
    Ok(json_response(
        201,
        &serde_json::to_value(&submission).unwrap_or_default(),
    ))
}

/// multipart 解析失败到 API 错误的映射（超限是 413，其余是 400）。
fn multipart_error(message: String) -> ApiError {
    if message.contains("64 MiB") || message.contains("1 MiB") {
        ApiError::new(413, "payload_too_large", message)
    } else {
        ApiError::bad_request(message)
    }
}

const RUNTIME_REVISION_SCHEMA: &str = "skiff.server.runtime-revision/v1";

fn revisions_dir(state: &Path) -> PathBuf {
    state.join("runtime_revisions")
}

fn revision_path(state: &Path, id: &str) -> PathBuf {
    revisions_dir(state).join(format!("{id}.json"))
}

/// `release` 用：尚未应用到源数据的运行环境元数据修订。
pub fn pending_runtime_revisions(state: &Path) -> Result<Vec<RuntimeRevision>, ApiError> {
    let dir = revisions_dir(state);
    let Ok(entries) = fs::read_dir(&dir) else {
        return Ok(Vec::new());
    };
    let mut out = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        let Ok(bytes) = fs::read(&path) else { continue };
        let Ok(revision) = serde_json::from_slice::<RuntimeRevision>(&bytes) else {
            continue;
        };
        if revision.seq.is_none() {
            out.push(revision);
        }
    }
    out.sort_by(|a, b| a.at.cmp(&b.at).then(a.id.cmp(&b.id)));
    Ok(out)
}

/// `release` 用：修订已随产物发布，记录其 `seq`。
pub fn mark_runtime_revision_released(state: &Path, id: &str, seq: u64) -> Result<(), ApiError> {
    let path = revision_path(state, id);
    let bytes = fs::read(&path).map_err(|_| ApiError::internal())?;
    let mut revision: RuntimeRevision =
        serde_json::from_slice(&bytes).map_err(|_| ApiError::internal())?;
    revision.seq = Some(seq);
    let tmp = path.with_extension("json.tmp");
    let bytes = serde_json::to_vec_pretty(&revision).map_err(|_| ApiError::internal())?;
    fs::write(&tmp, bytes).map_err(|_| ApiError::internal())?;
    fs::rename(&tmp, &path).map_err(|_| ApiError::internal())
}

/// POST /api/v1/runtimes
///
/// 运行环境只做提交/审核/展示：提交只登记元数据，不携带任何二进制资产。
/// `default` 必须在提交时为 `false`，发布后通过 `POST /api/v1/submissions/{sid}/revise` 调整。
pub fn create_runtime(
    server: &ApiServer,
    auth: &Authenticated,
    _request: &Request,
    body: &[u8],
) -> Result<Response, ApiError> {
    auth.require_author()?;
    let input: RuntimeEntryInput = serde_json::from_slice(body)
        .map_err(|e| ApiError::unprocessable(format!("entry 不是合法 JSON: {e}")))?;
    if input.default {
        return Err(ApiError::unprocessable(
            "default 只能在发布后通过元数据修订设置",
        ));
    }
    let source_entry = RuntimeEntry {
        kind: input.kind.clone(),
        version: input.version.clone(),
        image: input.image.clone(),
        image_digest: input.image_digest.clone(),
        eol: input.eol.clone(),
        api_min: input.api_min.clone(),
        default: false,
        yanked: false,
        yank_reason: None,
    };
    source_entry
        .validate()
        .map_err(|e| ApiError::unprocessable(format!("条目不合法: {e}")))?;

    let sha = input.image_digest.clone();
    let sid = sid_of_runtime(&input.kind, &input.version, &sha);
    let _lock = SidLock::acquire(&server.state, &sid)?;
    let now = now_rfc3339();

    if let Some(existing) = read_record(&server.state, &sid)? {
        if let Some(meta) = &existing.runtime {
            if meta.image != input.image {
                return Err(ApiError::conflict("同一 image_digest 的镜像引用不可改"));
            }
        }
        if existing.state == State::Rejected || existing.state == State::Withdrawn {
            return reopen_record(server, auth, existing);
        }
        server.audit(&auth.key_id, "submit", &sid, "duplicate");
        return Ok(json_response(
            200,
            &serde_json::to_value(&existing).unwrap_or_default(),
        ));
    }

    // 版本不可变：同 (kind, version) 已有别的 digest，或已发布。
    for other in all_records(&server.state)? {
        if other.kind != EntryKind::Runtime
            || other.plugin_id != input.kind
            || other.version != input.version
        {
            continue;
        }
        if other.state == State::Published {
            return Err(ApiError::conflict("该版本已发布，版本不可变"));
        }
        if other.sha256 != sha {
            return Err(ApiError::conflict("同版本已有不同 digest 的提交"));
        }
    }

    let submission = Submission {
        schema: SUBMISSION_SCHEMA.to_string(),
        sid: sid.clone(),
        kind: EntryKind::Runtime,
        plugin_id: input.kind.clone(),
        version: input.version.clone(),
        // 运行环境的 `api_min` 复用记录的 `api` 字段。
        api: input.api_min.clone(),
        key_id: auth.key_id.clone(),
        sha256: sha,
        size: 0,
        state: State::Pending,
        channel: server.channel.clone(),
        entry: EntryMeta {
            summary: String::new(),
            channel: server.channel.clone(),
            requires: Vec::new(),
            changelog_url: None,
            license: None,
            source_url: None,
        },
        requires: Vec::new(),
        created_at: now.clone(),
        updated_at: now,
        review: None,
        release: None,
        takedown: None,
        app: None,
        runtime: Some(RuntimeMeta {
            image: input.image,
            image_digest: input.image_digest,
            eol: input.eol,
            default: false,
        }),
    };
    write_record(&server.state, &submission)?;
    server.audit(&auth.key_id, "submit", &sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(events::EVENT_TYPE_SUBMISSION_CREATED, &sid, &server.channel)
            .actor(&auth.key_id)
            .subject(
                submission.kind.as_str(),
                &submission.plugin_id,
                &submission.version,
            )
            .submission(&sid),
    );
    Ok(json_response(
        201,
        &serde_json::to_value(&submission).unwrap_or_default(),
    ))
}

/// POST /api/v1/submissions/{sid}/revise
///
/// 已发布运行环境的元数据修订：只接受 `eol` 与 `default`，镜像与 digest 一律不可改。
/// 修订先落 `state/runtime_revisions/`，由下一次 `release` 应用到源数据并递增 `seq`。
pub fn revise_runtime(
    server: &ApiServer,
    auth: &Authenticated,
    sid: &str,
    body: &[u8],
) -> Result<Response, ApiError> {
    auth.require_reviewer()?;
    let input: ReviseInput = serde_json::from_slice(body)
        .map_err(|e| ApiError::unprocessable(format!("revise 不是合法 JSON: {e}")))?;
    if input.eol.is_none() && input.default.is_none() {
        return Err(ApiError::unprocessable("修订必须至少给出 eol 或 default"));
    }
    let record = read_record(&server.state, sid)?
        .ok_or_else(|| ApiError::new(404, "not_found", "submission not found"))?;
    if record.kind != EntryKind::Runtime {
        return Err(ApiError::precondition("只有运行环境提交支持元数据修订"));
    }
    if record.state != State::Published {
        return Err(ApiError::precondition("只有已发布的运行环境才能修订元数据"));
    }
    let meta = record.runtime.as_ref().ok_or_else(ApiError::internal)?;
    let effective = RuntimeEntry {
        kind: record.plugin_id.clone(),
        version: record.version.clone(),
        image: meta.image.clone(),
        image_digest: meta.image_digest.clone(),
        eol: input.eol.clone().or_else(|| meta.eol.clone()),
        api_min: record.api.clone(),
        default: input.default.unwrap_or(meta.default),
        yanked: false,
        yank_reason: None,
    };
    effective
        .validate()
        .map_err(|e| ApiError::unprocessable(format!("修订后条目不合法: {e}")))?;

    let now = now_rfc3339();
    let digest = Sha256::digest(
        format!(
            "{sid}\0{now}\0{}\0{}",
            effective.eol.as_deref().unwrap_or("-"),
            effective.default
        )
        .as_bytes(),
    );
    let revision = RuntimeRevision {
        schema: RUNTIME_REVISION_SCHEMA.to_string(),
        id: format!("rev-{}", &hex::encode(digest)[..16]),
        sid: sid.to_string(),
        kind: record.plugin_id.clone(),
        version: record.version.clone(),
        image_digest: meta.image_digest.clone(),
        channel: record.channel.clone(),
        eol: effective.eol.clone(),
        default: effective.default,
        key_id: auth.key_id.clone(),
        at: now,
        seq: None,
    };
    let dir = revisions_dir(&server.state);
    fs::create_dir_all(&dir).map_err(|_| ApiError::internal())?;
    let path = revision_path(&server.state, &revision.id);
    let bytes = serde_json::to_vec_pretty(&revision).map_err(|_| ApiError::internal())?;
    match fs::OpenOptions::new()
        .create_new(true)
        .write(true)
        .open(&path)
    {
        Ok(mut file) => {
            use std::io::Write;
            file.write_all(&bytes).map_err(|_| ApiError::internal())?;
        }
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {}
        Err(_) => return Err(ApiError::internal()),
    }
    server.audit(&auth.key_id, "revise", sid, "ok");
    Ok(json_response(
        202,
        &serde_json::to_value(&revision).unwrap_or_default(),
    ))
}

/// 提交与修订的输入结构（派生字段一律由服务端生成）。
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct RuntimeEntryInput {
    kind: String,
    version: String,
    image: String,
    image_digest: String,
    #[serde(default)]
    eol: Option<String>,
    api_min: String,
    #[serde(default)]
    default: bool,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct ReviseInput {
    #[serde(default)]
    eol: Option<String>,
    #[serde(default)]
    default: Option<bool>,
}

fn namespace_allows(prefixes: &[String], id: &str) -> bool {
    prefixes.iter().any(|prefix| {
        id == prefix
            || id
                .strip_prefix(prefix)
                .map(|rest| rest.starts_with('.'))
                .unwrap_or(false)
    })
}

/// GET /api/v1/submissions[?state=pending]
pub fn list(server: &ApiServer, auth: &Authenticated, query: &str) -> Result<Response, ApiError> {
    let filter = parse_state_filter(query)?;
    let mut out = Vec::new();
    for record in all_records(&server.state)? {
        if let Some(state) = filter {
            if record.state != state {
                continue;
            }
        }
        if !auth.reviewer && record.key_id != auth.key_id {
            continue;
        }
        out.push(record);
    }
    out.truncate(200);
    Ok(json_response(200, &json!({ "submissions": out })))
}

fn parse_state_filter(query: &str) -> Result<Option<State>, ApiError> {
    let mut filter = None;
    for pair in query.split('&').filter(|p| !p.is_empty()) {
        let (key, value) = pair.split_once('=').unwrap_or((pair, ""));
        if key != "state" {
            return Err(ApiError::bad_request(format!("未知查询参数: {key}")));
        }
        filter = Some(match value {
            "pending" => State::Pending,
            "approved" => State::Approved,
            "rejected" => State::Rejected,
            "withdrawn" => State::Withdrawn,
            "published" => State::Published,
            _ => return Err(ApiError::bad_request("state 取值非法")),
        });
    }
    Ok(filter)
}

/// GET /api/v1/submissions/{sid}
pub fn get(server: &ApiServer, auth: &Authenticated, sid: &str) -> Result<Response, ApiError> {
    let record = read_record(&server.state, sid)?
        .ok_or_else(|| ApiError::new(404, "not_found", "not found"))?;
    if !auth.reviewer && record.key_id != auth.key_id {
        return Err(ApiError::forbidden());
    }
    Ok(json_response(
        200,
        &serde_json::to_value(&record).unwrap_or_default(),
    ))
}

/// POST /api/v1/submissions/{sid}/approve
pub fn approve(server: &ApiServer, auth: &Authenticated, sid: &str) -> Result<Response, ApiError> {
    auth.require_reviewer()?;
    let _lock = SidLock::acquire(&server.state, sid)?;
    let mut record = read_record(&server.state, sid)?
        .ok_or_else(|| ApiError::new(404, "not_found", "not found"))?;
    if record.key_id == auth.key_id {
        return Err(ApiError::forbidden());
    }
    // 提交者密钥已吊销：历史版本只能下架，不允许再审出新发布。
    if super::takedown::revoked_key(&server.state, &record.key_id)? {
        return Err(ApiError::conflict("提交者密钥已吊销，不能继续审核"));
    }
    match record.state {
        State::Approved | State::Published => {
            server.audit(&auth.key_id, "approve", sid, "duplicate");
            return Ok(json_response(
                200,
                &serde_json::to_value(&record).unwrap_or_default(),
            ));
        }
        State::Pending => {}
        _ => return Err(ApiError::precondition("当前状态不允许 approve")),
    }
    record.state = State::Approved;
    record.updated_at = now_rfc3339();
    record.review = Some(Review {
        key_id: auth.key_id.clone(),
        action: "approve".to_string(),
        at: record.updated_at.clone(),
        reason_code: None,
        comment: None,
    });
    write_record(&server.state, &record)?;
    server.audit(&auth.key_id, "approve", sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(events::EVENT_TYPE_SUBMISSION_APPROVED, sid, &server.channel)
            .actor(&auth.key_id)
            .subject(record.kind.as_str(), &record.plugin_id, &record.version)
            .submission(sid),
    );
    Ok(json_response(
        202,
        &serde_json::to_value(&record).unwrap_or_default(),
    ))
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct RejectBody {
    reason_code: String,
    #[serde(default)]
    comment: Option<String>,
}

/// POST /api/v1/submissions/{sid}/reject
pub fn reject(
    server: &ApiServer,
    auth: &Authenticated,
    sid: &str,
    body: &[u8],
) -> Result<Response, ApiError> {
    auth.require_reviewer()?;
    let payload: RejectBody = if body.is_empty() {
        return Err(ApiError::bad_request("reject 需要 JSON body"));
    } else {
        serde_json::from_slice(body)
            .map_err(|_| ApiError::bad_request("reject body 不是合法 JSON"))?
    };
    if !matches!(
        payload.reason_code.as_str(),
        "invalid_signature" | "schema" | "id_ownership" | "policy" | "other"
    ) {
        return Err(ApiError::bad_request("reason_code 非法"));
    }
    let _lock = SidLock::acquire(&server.state, sid)?;
    let mut record = read_record(&server.state, sid)?
        .ok_or_else(|| ApiError::new(404, "not_found", "not found"))?;
    if record.key_id == auth.key_id {
        return Err(ApiError::forbidden());
    }
    if record.state != State::Pending {
        return Err(ApiError::precondition("当前状态不允许 reject"));
    }
    record.state = State::Rejected;
    record.updated_at = now_rfc3339();
    record.review = Some(Review {
        key_id: auth.key_id.clone(),
        action: "reject".to_string(),
        at: record.updated_at.clone(),
        reason_code: Some(payload.reason_code),
        comment: payload.comment,
    });
    write_record(&server.state, &record)?;
    server.audit(&auth.key_id, "reject", sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(events::EVENT_TYPE_SUBMISSION_REJECTED, sid, &server.channel)
            .actor(&auth.key_id)
            .subject(record.kind.as_str(), &record.plugin_id, &record.version)
            .submission(sid),
    );
    Ok(json_response(
        200,
        &serde_json::to_value(&record).unwrap_or_default(),
    ))
}

/// POST /api/v1/submissions/{sid}/withdraw
pub fn withdraw(server: &ApiServer, auth: &Authenticated, sid: &str) -> Result<Response, ApiError> {
    auth.require_author()?;
    let _lock = SidLock::acquire(&server.state, sid)?;
    let mut record = read_record(&server.state, sid)?
        .ok_or_else(|| ApiError::new(404, "not_found", "not found"))?;
    if record.key_id != auth.key_id {
        return Err(ApiError::forbidden());
    }
    if record.state != State::Pending {
        return Err(ApiError::precondition("只有待审提交可以撤回"));
    }
    record.state = State::Withdrawn;
    record.updated_at = now_rfc3339();
    write_record(&server.state, &record)?;
    server.audit(&auth.key_id, "withdraw", sid, "ok");
    let _ = events::emit(
        &server.state,
        &Event::new(
            events::EVENT_TYPE_SUBMISSION_WITHDRAWN,
            sid,
            &server.channel,
        )
        .actor(&auth.key_id)
        .subject(record.kind.as_str(), &record.plugin_id, &record.version)
        .submission(sid),
    );
    Ok(json_response(
        200,
        &serde_json::to_value(&record).unwrap_or_default(),
    ))
}

/// 发布 job 用：列出某渠道的 `approved` 提交。
pub fn approved_for(state: &Path, channel: &str) -> Result<Vec<Submission>, ApiError> {
    Ok(all_records(state)?
        .into_iter()
        .filter(|r| r.state == State::Approved && r.channel == channel)
        .collect())
}

/// 发布 job 用：标记已发布并记录 `seq`（幂等：已是 published 时只补 release 信息）。
pub fn mark_published(state: &Path, sid: &str, seq: u64) -> Result<(), ApiError> {
    let _lock = SidLock::acquire(state, sid)?;
    let mut record = read_record(state, sid)?.ok_or_else(ApiError::internal)?;
    if record.state == State::Published {
        return Ok(());
    }
    if record.state != State::Approved {
        return Err(ApiError::precondition("只有 approved 提交可以标记发布"));
    }
    record.state = State::Published;
    record.updated_at = now_rfc3339();
    record.release = Some(ReleaseInfo {
        seq,
        at: record.updated_at.clone(),
    });
    write_record(state, &record)
}

/// 发布 job 用：给已发布提交回写撤包/吊销提示（按 `(kind, id, version)` 命中）。
pub fn attach_takedown(
    state: &Path,
    kind: EntryKind,
    plugin_id: &str,
    version: &str,
    info: &TakedownInfo,
) -> Result<usize, ApiError> {
    let mut count = 0;
    for mut record in all_records(state)? {
        if record.state != State::Published
            || record.kind != kind
            || record.plugin_id != plugin_id
            || record.version != version
        {
            continue;
        }
        if record.takedown.is_some() {
            continue;
        }
        record.takedown = Some(info.clone());
        record.updated_at = now_rfc3339();
        write_record(state, &record)?;
        count += 1;
    }
    Ok(count)
}

/// 包体路径（发布 job 复制到 `catalog/assets/`）。
pub fn package_path(state: &Path, sid: &str) -> PathBuf {
    submissions_dir(state).join(sid).join("package.wbpkg")
}

/// 应用模板的 compose 原文路径（发布 job 按摘要复制到 `catalog/assets/`）。
pub fn compose_path(state: &Path, sid: &str) -> PathBuf {
    submissions_dir(state).join(sid).join("compose.yaml")
}
