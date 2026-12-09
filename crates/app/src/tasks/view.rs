//! 对 Web 与插件能力面输出的 JSON 视图（不含布局，只做形状转换）。

use chrono::{Local, TimeZone};
use serde_json::{json, Value};
use skiff_plugin::supervisor::SupervisorError;
use skiff_sched::{
    Batch, BufferSignal, ErrorClass, ErrorPhase, ExecError, PushOutcome, PushReport, RejectReason,
    RunRecord, Schedule, Scheduler, Task, TaskState,
};

use super::store::enum_str;
use super::SqliteTaskStore;

pub(super) fn batch_points(batch: &Batch) -> Value {
    serde_json::to_value(&batch.points).unwrap_or_else(|_| json!([]))
}

pub(super) fn point_of(value: Value) -> Option<Value> {
    match value {
        Value::Null => None,
        Value::Object(mut o) => o.remove("point").or(Some(Value::Object(o))),
        other => Some(other),
    }
}

pub(super) fn supervisor_error(e: SupervisorError, plugin: &str) -> ExecError {
    let class = match &e {
        SupervisorError::NotInstalled(_) | SupervisorError::CircuitOpen(_) => {
            ErrorClass::Unavailable
        }
        SupervisorError::Spawn(_) => ErrorClass::Spawn,
        SupervisorError::Manifest(_) | SupervisorError::Store(_) => ErrorClass::Protocol,
        SupervisorError::Unsupported(_) | SupervisorError::Ipc(_) => ErrorClass::ExecutorFailed,
    };
    ExecError::new(class, ErrorPhase::Call, e.to_string()).with_plugin(plugin)
}

// ---------------------------------------------------------------------------
// 视图
// ---------------------------------------------------------------------------

fn fmt_ts(at: Option<i64>) -> Option<String> {
    at.and_then(|t| Local.timestamp_opt(t, 0).single())
        .map(|dt| dt.format("%Y-%m-%d %H:%M:%S").to_string())
}

fn schedule_view(task: &Task) -> (String, Value) {
    match &task.spec.schedule {
        Schedule::Cron { expr, .. } => (
            expr.clone(),
            serde_json::to_value(&task.spec.schedule).unwrap_or(Value::Null),
        ),
        Schedule::Interval { secs, .. } => (
            format!("每 {secs} 秒"),
            serde_json::to_value(&task.spec.schedule).unwrap_or(Value::Null),
        ),
    }
}

pub(super) fn task_view(sched: &Scheduler<SqliteTaskStore>, task: &Task) -> Value {
    let (expr, schedule) = schedule_view(task);
    let next = sched.next_run_at(task.spec.id.as_str());
    let state = sched
        .task_state(task.spec.id.as_str())
        .unwrap_or(TaskState::Idle);
    let origin = if task.spec.created_by.starts_with("admin") {
        "ui"
    } else {
        task.spec.source.plugin_id().unwrap_or("system")
    };
    let plugin_id = task
        .spec
        .kind
        .plugin_id()
        .or_else(|| task.spec.source.plugin_id());
    json!({
        "id": task.spec.id.as_str(),
        "name": task.spec.payload.get("name").and_then(Value::as_str).unwrap_or(task.spec.id.as_str()),
        "expr": expr,
        "schedule": schedule,
        "enabled": task.spec.enabled,
        "state": enum_str(&state),
        "lifecycle": enum_str(&task.state),
        "blocked_reason": task.blocked_reason.as_ref().map(enum_str),
        "source": origin,
        "target": plugin_id,
        "method": task.spec.kind.method(),
        "key": task.spec.payload.get("key").and_then(Value::as_str).unwrap_or(""),
        "payload": task.spec.payload,
        "timeout_secs": task.spec.timeout_secs,
        "last": task.last_run.as_ref().map(|l| json!({
            "at": l.at,
            "at_text": fmt_ts(Some(l.at)),
            "result": l.result.as_str(),
            "detail": "",
        })),
        "next_run": next.map(|at| json!({ "at": at, "text": fmt_ts(Some(at)) })),
    })
}

pub(super) fn push_report_view(report: &PushReport) -> Value {
    let outcome = match &report.outcome {
        PushOutcome::Accepted {
            seq,
            bytes,
            dropped_points,
            dropped_bytes,
            aggregated,
        } => json!({
            "accepted": true,
            "seq": seq,
            "bytes": bytes,
            "dropped_points": dropped_points,
            "dropped_bytes": dropped_bytes,
            "aggregated": aggregated,
        }),
        PushOutcome::Rejected { reason, bytes } => json!({
            "accepted": false,
            "reason": reject_reason_str(reason),
            "bytes": bytes,
        }),
    };
    json!({
        "outcome": outcome,
        "signals": report.signals.iter().map(buffer_signal_str).collect::<Vec<_>>(),
        "net_bytes": report.net_bytes,
    })
}

fn reject_reason_str(reason: &RejectReason) -> &'static str {
    match reason {
        RejectReason::PointTooLarge => "point_too_large",
        RejectReason::Full => "full",
        RejectReason::GlobalDegraded => "global_degraded",
        RejectReason::PluginQuota => "plugin_quota",
    }
}

fn buffer_signal_str(signal: &BufferSignal) -> &'static str {
    match signal {
        BufferSignal::HighWatermark => "high_watermark",
        BufferSignal::Overflow => "overflow",
        BufferSignal::Recovered => "recovered",
        BufferSignal::PointTooLarge => "point_too_large",
    }
}

pub(super) fn run_view(r: &RunRecord) -> Value {
    json!({
        "id": &r.id,
        "task_id": r.task_id.as_str(),
        "trigger": r.trigger.as_str(),
        "attempt": r.attempt,
        "started_at": r.started_at,
        "finished_at": r.finished_at,
        "started_text": fmt_ts(Some(r.started_at)),
        "finished_text": fmt_ts(Some(r.finished_at)),
        "result": r.result.as_str(),
        "error_class": r.error_class.as_ref().map(|c| c.as_str()),
        "error_detail": &r.error_detail,
        "duration_ms": r.duration_ms,
        "output_bytes": r.output_bytes,
        "missed_count": r.missed_count,
    })
}
