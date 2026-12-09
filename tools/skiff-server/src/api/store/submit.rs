//! 提交记录的落库与新建：插件包、应用模板与运行环境三种入口。

use super::review::namespace_allows;
use super::*;

pub(super) fn submissions_dir(state: &Path) -> PathBuf {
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

pub(super) fn write_record(state: &Path, submission: &Submission) -> Result<(), ApiError> {
    let dir = submissions_dir(state);
    fs::create_dir_all(&dir).map_err(|_| ApiError::internal())?;
    let path = record_path(state, &submission.sid);
    let tmp = path.with_extension("json.tmp");
    let bytes = serde_json::to_vec_pretty(submission).map_err(|_| ApiError::internal())?;
    fs::write(&tmp, bytes).map_err(|_| ApiError::internal())?;
    fs::rename(&tmp, &path).map_err(|_| ApiError::internal())
}

pub(super) fn read_record(state: &Path, sid: &str) -> Result<Option<Submission>, ApiError> {
    match fs::read(record_path(state, sid)) {
        Ok(bytes) => serde_json::from_slice(&bytes)
            .map(Some)
            .map_err(|_| ApiError::internal()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(_) => Err(ApiError::internal()),
    }
}

pub(super) fn all_records(state: &Path) -> Result<Vec<Submission>, ApiError> {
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
pub(super) struct SidLock {
    path: PathBuf,
}

impl SidLock {
    pub(super) fn acquire(state: &Path, sid: &str) -> Result<Self, ApiError> {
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
pub(super) fn reopen_record(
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
