//! 运行结算：成功/失败记录、重试与下一次出票、缓冲信号与审计事件。

use super::*;

pub(super) fn make_ticket(
    task: &Task,
    rt: &mut TaskRuntime,
    trigger: Trigger,
    attempt: u32,
    now: i64,
    missed_count: u64,
) -> Option<RunTicket> {
    if rt.active.is_some() {
        return None;
    }
    let (meta, points) = match (task.spec.buffer.as_ref(), rt.buffer.as_mut()) {
        (Some(cfg), Some(buffer)) => {
            let snapshot = buffer.snapshot(cfg.max_batch_bytes);
            (snapshot.meta, snapshot.points)
        }
        _ => (SnapshotMeta::empty(), Vec::new()),
    };
    rt.run_seq += 1;
    let run_id = format!("{}:{now}:{}", task.spec.id.as_str(), rt.run_seq);
    let context = RunContext::new(
        task,
        run_id.clone(),
        trigger,
        attempt,
        now,
        meta.id,
        missed_count,
    );
    let cancel = context.cancellation_token();
    rt.active = Some(ActiveRun {
        run_id,
        started_at: now,
        attempt,
        trigger,
        snapshot: meta,
        missed_count,
        cancel,
    });
    rt.state = TaskState::Running;
    Some(RunTicket {
        context,
        batch: Batch {
            snapshot_id: meta.id,
            points,
            truncated: meta.truncated,
        },
    })
}

pub(super) struct Completed {
    pub(super) record: RunRecord,
    pub(super) next: Option<RunTicket>,
    pub(super) removed_bytes: usize,
    pub(super) signals: Vec<BufferSignal>,
}

pub(super) fn complete_success(
    task: &mut Task,
    rt: &mut TaskRuntime,
    active: ActiveRun,
    output: ExecOutput,
    outcome: &CommitOutcome,
    consumed: Option<u64>,
    now: i64,
) -> Completed {
    let duration_ms = (now - active.started_at).max(0) * 1000;
    rt.state = TaskState::Idle;
    rt.attempt = 0;
    rt.retry_at = None;
    let record = RunRecord {
        id: active.run_id,
        task_id: task.spec.id.clone(),
        trigger: active.trigger,
        attempt: active.attempt,
        started_at: active.started_at,
        finished_at: now,
        result: RunResult::Ok,
        error_class: None,
        error_detail: output.detail,
        duration_ms,
        request_id: None,
        consumed_upto: consumed,
        output_bytes: output.output_bytes,
        missed_count: active.missed_count,
    };
    task.last_run = Some(LastRun {
        at: now,
        result: RunResult::Ok,
        duration_ms,
        trigger: active.trigger,
    });
    let next = pending_ticket(task, rt, now);
    Completed {
        record,
        next,
        removed_bytes: outcome.removed_bytes,
        signals: outcome.signals.clone(),
    }
}

pub(super) fn complete_failure(
    task: &mut Task,
    rt: &mut TaskRuntime,
    active: ActiveRun,
    error: ExecError,
    now: i64,
    cfg: SchedulerConfig,
) -> Completed {
    let duration_ms = (now - active.started_at).max(0) * 1000;
    let result = match error.class {
        ErrorClass::Timeout => RunResult::Timeout,
        ErrorClass::Cancelled => RunResult::Cancelled,
        _ => RunResult::Fail,
    };
    let retry_index = active.attempt.saturating_sub(1) as usize;
    // attempt 从 1 开始，retry.max 表示「允许的额外尝试次数」：
    // max=1 时第一次失败可以再试一次，第二次失败不再重试。
    let retryable = error.class.is_transient()
        && task.spec.retry.allows(error.class)
        && active.attempt <= task.spec.retry.max;
    if retryable {
        let backoff = task.spec.retry.backoff_for(retry_index);
        rt.attempt = active.attempt + 1;
        let wait = if error.class == ErrorClass::Timeout {
            backoff.max(cfg.cooldown_secs)
        } else {
            backoff
        };
        rt.retry_at = Some(now + wait);
        rt.state = TaskState::Failed;
    } else {
        rt.attempt = 0;
        rt.catch_up_remaining = 0;
        rt.state = if error.class == ErrorClass::Cancelled {
            TaskState::Idle
        } else {
            TaskState::Failed
        };
    }
    if error.class == ErrorClass::Timeout {
        rt.cooldown_until = now + cfg.cooldown_secs;
    }
    let next = if retryable {
        None
    } else {
        pending_ticket(task, rt, now)
    };
    let mut detail = format!(
        "[{}:{}] {}",
        error.phase.as_str(),
        error.class.as_str(),
        error.message
    );
    if let Some(plugin_id) = &error.plugin_id {
        detail.push_str(&format!("；plugin={plugin_id}"));
    }
    if let Some(request_id) = &error.request_id {
        detail.push_str(&format!("；request={request_id}"));
    }
    let record = RunRecord {
        id: active.run_id,
        task_id: task.spec.id.clone(),
        trigger: active.trigger,
        attempt: active.attempt,
        started_at: active.started_at,
        finished_at: now,
        result,
        error_class: Some(error.class),
        error_detail: Some(detail),
        duration_ms,
        request_id: error.request_id,
        consumed_upto: None,
        output_bytes: 0,
        missed_count: active.missed_count,
    };
    task.last_run = Some(LastRun {
        at: now,
        result,
        duration_ms,
        trigger: active.trigger,
    });
    Completed {
        record,
        next,
        removed_bytes: 0,
        signals: Vec::new(),
    }
}

pub(super) fn pending_ticket(task: &Task, rt: &mut TaskRuntime, now: i64) -> Option<RunTicket> {
    if !task.spec.enabled {
        rt.catch_up_remaining = 0;
        rt.pending_one = false;
        return None;
    }
    if rt.catch_up_remaining > 0 {
        rt.catch_up_remaining -= 1;
        return make_ticket(task, rt, Trigger::CatchUp, 1, now, 0);
    }
    if rt.pending_one {
        rt.pending_one = false;
        return make_ticket(task, rt, Trigger::Schedule, 1, now, 0);
    }
    None
}

pub(super) fn skipped_record(
    task: &Task,
    rt: &mut TaskRuntime,
    trigger: Trigger,
    now: i64,
    reason: &str,
) -> RunRecord {
    rt.run_seq += 1;
    RunRecord {
        id: format!("{}:{now}:skip{}", task.spec.id.as_str(), rt.run_seq),
        task_id: task.spec.id.clone(),
        trigger,
        attempt: 0,
        started_at: now,
        finished_at: now,
        result: RunResult::SkippedBusy,
        error_class: None,
        error_detail: Some(reason.to_string()),
        duration_ms: 0,
        request_id: None,
        consumed_upto: None,
        output_bytes: 0,
        missed_count: 0,
    }
}

pub(super) fn empty_commit() -> CommitOutcome {
    CommitOutcome {
        removed_points: 0,
        removed_bytes: 0,
        remaining_points: 0,
        remaining_bytes: 0,
        signals: Vec::new(),
    }
}

pub(super) fn reject_report(reason: RejectReason, bytes: usize) -> PushReport {
    PushReport {
        outcome: PushOutcome::Rejected { reason, bytes },
        signals: Vec::new(),
        net_bytes: 0,
    }
}

pub(super) fn task_event(
    at: i64,
    action: AuditAction,
    target: &str,
    outcome: AuditOutcome,
    detail: Option<String>,
) -> AuditEvent {
    AuditEvent::new(at, action, AuditActor::System, target, outcome, detail)
}

pub(super) fn signal_event(id: &str, signal: &BufferSignal, now: i64) -> Option<AuditEvent> {
    match signal {
        BufferSignal::HighWatermark => Some(task_event(
            now,
            AuditAction::BufferHighWatermark,
            id,
            AuditOutcome::Ok,
            Some("缓冲达到 80% 高水位".to_string()),
        )),
        BufferSignal::Overflow => Some(task_event(
            now,
            AuditAction::BufferOverflow,
            id,
            AuditOutcome::Skipped,
            Some("缓冲溢出：按策略丢弃/聚合/拒收".to_string()),
        )),
        BufferSignal::Recovered => Some(task_event(
            now,
            AuditAction::BufferRecovered,
            id,
            AuditOutcome::Ok,
            Some("缓冲已回落到高水位以下".to_string()),
        )),
        BufferSignal::PointTooLarge => Some(task_event(
            now,
            AuditAction::BufferPointTooLarge,
            id,
            AuditOutcome::Fail,
            Some("单点超过 64 KiB 上限".to_string()),
        )),
    }
}
