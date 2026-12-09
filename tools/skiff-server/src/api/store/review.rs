//! 审核面：列出、详情、通过/驳回/撤回、发布标记与下架。

use super::submit::{all_records, read_record, submissions_dir, write_record, SidLock};
use super::*;

pub(super) fn namespace_allows(prefixes: &[String], id: &str) -> bool {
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
    if super::super::takedown::revoked_key(&server.state, &record.key_id)? {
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
