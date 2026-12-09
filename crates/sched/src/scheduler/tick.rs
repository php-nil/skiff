//! tick 判定：单个任务的到期/回拨/追赶/采样决策与出票。

use super::*;

pub(super) struct TickCtx<'a> {
    pub(super) cfg: &'a SchedulerConfig,
    pub(super) now: i64,
    pub(super) clock: &'a dyn Clock,
    pub(super) gate: &'a dyn PluginGate,
}

#[derive(Default)]
pub(super) struct TaskTick {
    pub(super) run: Option<RunTicket>,
    pub(super) sample: Option<SampleTicket>,
    pub(super) records: Vec<RunRecord>,
    pub(super) audits: Vec<AuditEvent>,
    pub(super) task_changed: bool,
}

pub(super) fn process_task(task: &mut Task, rt: &mut TaskRuntime, ctx: &TickCtx<'_>) -> TaskTick {
    let mut out = TaskTick::default();
    let now = ctx.now;

    // 1) 时钟回拨：先告警一次；回拨超过 10 分钟继续暂停，直到时钟恢复。
    if now < rt.last_observed_at {
        if !rt.skew_reported {
            rt.skew_reported = true;
            out.audits.push(task_event(
                now,
                AuditAction::ClockSkew,
                task.spec.id.as_str(),
                AuditOutcome::Fail,
                Some(format!("系统时钟从 {} 回拨到 {now}", rt.last_observed_at)),
            ));
        }
        if rt.last_observed_at - now > CLOCK_SKEW_PAUSE_SECS {
            rt.clock_paused = true;
            rt.state = TaskState::Blocked;
            if task.state != LifecycleState::Blocked {
                task.state = LifecycleState::Blocked;
                task.blocked_reason = Some(BlockedReason::ClockSkew);
                out.task_changed = true;
            }
        }
        return out;
    }
    if rt.clock_paused {
        rt.clock_paused = false;
        rt.skew_reported = false;
        rt.last_observed_at = now;
        rt.state = TaskState::Idle;
        task.state = LifecycleState::Active;
        task.blocked_reason = None;
        reset_cursor(task, rt, ctx.clock, now);
        out.task_changed = true;
    } else {
        rt.skew_reported = false;
        rt.last_observed_at = now;
    }

    // 2) 表达式非法（只可能来自持久化层，注册时已校验）。
    if rt.parsed.is_none() {
        rt.state = TaskState::Blocked;
        if task.state != LifecycleState::Blocked
            || task.blocked_reason != Some(BlockedReason::InvalidSchedule)
        {
            task.state = LifecycleState::Blocked;
            task.blocked_reason = Some(BlockedReason::InvalidSchedule);
            out.task_changed = true;
            out.audits.push(task_event(
                now,
                AuditAction::TaskBlocked,
                task.spec.id.as_str(),
                AuditOutcome::Fail,
                Some(BlockedReason::InvalidSchedule.hint().to_string()),
            ));
        }
        return out;
    }

    // 3) 停用 / 系统停用。
    if !task.spec.enabled || task.state == LifecycleState::DisabledBySystem {
        rt.state = TaskState::Disabled;
        return out;
    }

    // 4) 插件可用性。
    if let TaskKind::Plugin { id, .. } = &task.spec.kind {
        let status = ctx.gate.plugin_status(id);
        if status != PluginStatus::Ready {
            let reason = match status {
                PluginStatus::Ready => unreachable!("上面已排除 Ready"),
                PluginStatus::Disabled => BlockedReason::PluginDisabled,
                PluginStatus::NotInstalled => BlockedReason::NotInstalled,
                PluginStatus::ApiMismatch => BlockedReason::ApiMismatch,
            };
            rt.state = TaskState::Blocked;
            if task.state != LifecycleState::Blocked || task.blocked_reason != Some(reason) {
                task.state = LifecycleState::Blocked;
                task.blocked_reason = Some(reason);
                out.task_changed = true;
                out.audits.push(task_event(
                    now,
                    AuditAction::TaskBlocked,
                    task.spec.id.as_str(),
                    AuditOutcome::Fail,
                    Some(reason.hint().to_string()),
                ));
            }
            return out;
        }
        if task.state == LifecycleState::Blocked {
            task.state = LifecycleState::Active;
            task.blocked_reason = None;
            rt.state = TaskState::Idle;
            reset_cursor(task, rt, ctx.clock, now);
            out.task_changed = true;
        }
    }

    // 5) 采样（与执行独立）。
    if let Some(cfg) = &task.spec.buffer {
        if cfg.sample_method.is_some() && !rt.sample_in_flight {
            if let Some(next) = rt.next_sample_at {
                if now >= next {
                    rt.sample_in_flight = true;
                    rt.next_sample_at = Some(now + cfg.sample_interval_secs as i64);
                    out.sample = Some(SampleTicket {
                        context: SampleContext {
                            task_id: task.spec.id.clone(),
                            method: cfg.sample_method.clone().unwrap_or_default(),
                            at: now,
                        },
                        at: now,
                    });
                }
            }
        }
    }

    // 6) 重试优先：有待重试时不再处理调度到期，避免同任务两条在飞。
    if let Some(retry_at) = rt.retry_at {
        if now >= retry_at {
            rt.retry_at = None;
            let attempt = rt.attempt.max(1);
            match make_ticket(task, rt, Trigger::Retry, attempt, now, 0) {
                Some(ticket) => out.run = Some(ticket),
                None => out.records.push(skipped_record(
                    task,
                    rt,
                    Trigger::Retry,
                    now,
                    "任务仍在运行",
                )),
            }
        }
        return out;
    }

    // 7) 调度到期。
    let Some(next_due) = rt.next_due else {
        return out;
    };
    if now < next_due {
        return out;
    }
    let Some(next_boundary) = rt.next_boundary else {
        reset_cursor(task, rt, ctx.clock, now);
        return out;
    };
    if now < rt.cooldown_until {
        out.records.push(skipped_record(
            task,
            rt,
            Trigger::Schedule,
            now,
            "超时冷却中",
        ));
        reset_cursor(task, rt, ctx.clock, now);
        return out;
    }
    let Some(parsed) = rt.parsed.as_ref() else {
        return out;
    };
    let (count, last_boundary) = parsed.count_due(
        ctx.clock,
        next_boundary,
        task.spec.id.as_str(),
        now,
        ctx.cfg.max_missed_scan,
    );
    if count == 0 {
        reset_cursor(task, rt, ctx.clock, now);
        return out;
    }

    // 8) 并发策略。
    if rt.active.is_some() {
        match task.spec.concurrency {
            Concurrency::Skip => {
                out.records.push(skipped_record(
                    task,
                    rt,
                    Trigger::Schedule,
                    now,
                    "上一轮仍在运行（skip）",
                ));
            }
            Concurrency::QueueOne => {
                if rt.pending_one {
                    out.records.push(skipped_record(
                        task,
                        rt,
                        Trigger::Schedule,
                        now,
                        "待执行队列已满（queue_one）",
                    ));
                } else {
                    rt.pending_one = true;
                }
            }
        }
        reset_cursor(task, rt, ctx.clock, now);
        return out;
    }

    // 9) 错过策略。
    let runs = match task.spec.missed {
        MissedPolicy::Skip | MissedPolicy::Once => 1,
        MissedPolicy::All => count.min(ctx.cfg.max_catch_up),
    };
    let missed = count - runs;
    let trigger = match task.spec.missed {
        MissedPolicy::Skip => Trigger::Schedule,
        MissedPolicy::Once | MissedPolicy::All => Trigger::CatchUp,
    };
    rt.catch_up_remaining = runs - 1;
    rt.state = TaskState::Queued;
    advance_cursor(rt, last_boundary, ctx.clock, task.spec.id.as_str());

    match make_ticket(task, rt, trigger, 1, now, missed) {
        Some(ticket) => out.run = Some(ticket),
        None => out
            .records
            .push(skipped_record(task, rt, trigger, now, "任务仍在运行")),
    }
    out
}

pub(super) fn build_runtime(task: &Task, now: i64, clock: &dyn Clock) -> TaskRuntime {
    let parsed = ParsedSchedule::parse(&task.spec.schedule).ok();
    let (next_boundary, next_due) = parsed
        .as_ref()
        .and_then(|p| p.first_after(clock, now, task.spec.id.as_str()))
        .map(|(boundary, due)| (Some(boundary), Some(due)))
        .unwrap_or((None, None));
    let buffer = task
        .spec
        .buffer
        .as_ref()
        .map(|cfg| Buffer::new(cfg.clone(), aggregate_rule(task)));
    let next_sample_at = task.spec.buffer.as_ref().and_then(|cfg| {
        cfg.sample_method
            .as_ref()
            .map(|_| now + cfg.sample_interval_secs as i64)
    });
    TaskRuntime {
        state: if task.spec.enabled {
            TaskState::Idle
        } else {
            TaskState::Disabled
        },
        last_observed_at: now,
        skew_reported: false,
        clock_paused: false,
        parsed,
        next_boundary,
        next_due,
        next_sample_at,
        sample_in_flight: false,
        sample_failures: 0,
        active: None,
        pending_one: false,
        cooldown_until: 0,
        retry_at: None,
        attempt: 0,
        catch_up_remaining: 0,
        run_seq: 0,
        buffer,
    }
}

pub(super) fn aggregate_rule(task: &Task) -> Option<AggregateRule> {
    task.spec
        .payload
        .get("aggregate")
        .and_then(Value::as_str)
        .and_then(AggregateRule::parse)
}

pub(super) fn reset_cursor(task: &Task, rt: &mut TaskRuntime, clock: &dyn Clock, now: i64) {
    let candidate = rt
        .parsed
        .as_ref()
        .and_then(|parsed| parsed.first_after(clock, now, task.spec.id.as_str()));
    match candidate {
        Some((boundary, due)) => {
            rt.next_boundary = Some(boundary);
            rt.next_due = Some(due);
        }
        None => {
            rt.next_boundary = None;
            rt.next_due = None;
        }
    }
}

pub(super) fn advance_cursor(
    rt: &mut TaskRuntime,
    last_boundary: i64,
    clock: &dyn Clock,
    task_id: &str,
) {
    let candidate = rt.parsed.as_ref().and_then(|parsed| {
        parsed
            .next_boundary_after(clock, last_boundary)
            .map(|boundary| (boundary, parsed.due_at(boundary, task_id)))
    });
    match candidate {
        Some((boundary, due)) => {
            rt.next_boundary = Some(boundary);
            rt.next_due = Some(due);
        }
        None => {
            rt.next_boundary = None;
            rt.next_due = None;
        }
    }
}
