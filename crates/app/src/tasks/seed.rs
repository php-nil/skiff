//! 任务种入与回收：内置任务 seed、manifest `[[task]]` 的声明式补种/刷新/回收。

use serde_json::json;
use skiff_pkgfmt::manifest::ManifestTask;
use skiff_sched::{
    BufferConfig, Clock, Schedule, Scheduler, SystemClock, TaskError, TaskFilter, TaskKind,
    TaskPatch, TaskSource, TaskSpec,
};
use skiff_store::{Db, PluginRecord};

use super::{
    SqliteTaskStore, AUDIT_PRUNE_TASK_ID, BUILTIN_AUDIT_PRUNE, BUILTIN_DB_VACUUM,
    BUILTIN_TRASH_PRUNE, DB_VACUUM_TASK_ID, TRASH_PRUNE_TASK_ID,
};

/// 种下内置任务：目前只有全局 `db-vacuum`（每周日 04:00）。
/// 幂等：已有记录直接跳过，不覆盖用户改过的调度。
pub(super) fn seed_builtins(
    sched: &mut Scheduler<SqliteTaskStore>,
    clock: &SystemClock,
) -> Result<(), String> {
    if sched.get(DB_VACUUM_TASK_ID).is_none() {
        let mut spec = TaskSpec::new(
            DB_VACUUM_TASK_ID,
            TaskKind::builtin(BUILTIN_DB_VACUUM).map_err(|e| e.to_string())?,
            TaskSource::System,
            Schedule::cron("0 4 * * 0"),
        )
        .map_err(|e| e.to_string())?;
        spec.payload = json!({});
        spec.created_by = "system".into();
        spec.created_at = clock.now();
        spec.updated_at = spec.created_at;
        sched
            .register(spec, clock.now(), clock)
            .map_err(|e| e.to_string())?;
    }
    if sched.get(TRASH_PRUNE_TASK_ID).is_none() {
        let mut spec = TaskSpec::new(
            TRASH_PRUNE_TASK_ID,
            TaskKind::builtin(BUILTIN_TRASH_PRUNE).map_err(|e| e.to_string())?,
            TaskSource::System,
            Schedule::cron("30 4 * * *"),
        )
        .map_err(|e| e.to_string())?;
        spec.payload = json!({});
        spec.created_by = "system".into();
        spec.created_at = clock.now();
        spec.updated_at = spec.created_at;
        sched
            .register(spec, clock.now(), clock)
            .map_err(|e| e.to_string())?;
    }
    if sched.get(AUDIT_PRUNE_TASK_ID).is_none() {
        let mut spec = TaskSpec::new(
            AUDIT_PRUNE_TASK_ID,
            TaskKind::builtin(BUILTIN_AUDIT_PRUNE).map_err(|e| e.to_string())?,
            TaskSource::System,
            Schedule::cron("0 5 * * *"),
        )
        .map_err(|e| e.to_string())?;
        spec.payload = json!({});
        spec.created_by = "system".into();
        spec.created_at = clock.now();
        spec.updated_at = spec.created_at;
        sched
            .register(spec, clock.now(), clock)
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// manifest 种入的任务用这个 actor 标记，便于区分「内核按声明种的」与
/// 「插件自己通过能力面注册的」——升级后声明消失时只回收前者。
pub(super) const MANIFEST_TASK_ACTOR: &str = "system:manifest";

/// 按已安装插件的 manifest `[[task]]` 补种/刷新任务，并回收孤儿任务。
///
/// - 缺失项：按声明注册。
/// - 已存在：比对声明与库内 spec，有差异就 `update`（调度/执行方法/payload/超时/缓冲），
///   **保留**用户侧的启用状态、`created_by`、`created_at` 与运行历史——不能用「删了重建」，
///   那会丢历史并把管理员停用的任务重新启用。
/// - 回收两类：插件已卸载（含 cron 等代建的 `source=plugin:<id>` 任务），
///   以及 manifest 已不再声明的内核种子任务。
pub(super) fn seed_manifest_tasks(
    sched: &mut Scheduler<SqliteTaskStore>,
    db: &Db,
    clock: &SystemClock,
) {
    let now = clock.now();
    let installed = match db.list_plugins() {
        Ok(list) => list,
        Err(e) => {
            tracing::warn!(error = %e, "读取插件列表失败，跳过 manifest 任务种入");
            return;
        }
    };
    let mut expected: Vec<String> = Vec::new();
    for rec in &installed {
        let manifest = match skiff_plugin::install::manifest_of(rec) {
            Ok(m) => m,
            Err(e) => {
                tracing::warn!(plugin = %rec.id, error = %e, "manifest 不可解析，跳过任务种入");
                continue;
            }
        };
        if !manifest.cron.is_empty() {
            tracing::warn!(
                plugin = %rec.id,
                "manifest `cron` 已停用（改用 [[task]]），本次忽略"
            );
        }
        for t in &manifest.task {
            let id = format!("plugin:{}:{}", rec.id, t.key);
            expected.push(id.clone());
            let declared = match task_spec_from_manifest(rec, t, now) {
                Ok(spec) => spec,
                Err(e) => {
                    tracing::warn!(plugin = %rec.id, task = %id, error = %e, "manifest 任务声明不可用");
                    continue;
                }
            };
            let existing = sched.get(&id).map(|task| task.spec.clone());
            let Some(existing) = existing else {
                match sched.register(declared, now, clock) {
                    Ok(_) => {
                        tracing::info!(plugin = %rec.id, task = %id, "按 manifest 种入内核任务");
                    }
                    Err(e) => {
                        tracing::warn!(plugin = %rec.id, task = %id, error = %e, "manifest 任务种入失败");
                    }
                }
                continue;
            };
            // 升级后声明可能变了：刷新内核侧 spec，但不动启停状态与历史。
            let (patch, fields) = manifest_task_patch(&existing, &declared);
            if fields.is_empty() {
                continue;
            }
            match sched.update(&id, &patch, now, clock) {
                Ok(_) => {
                    tracing::info!(
                        plugin = %rec.id,
                        task = %id,
                        changed = %fields.join(","),
                        "按 manifest 刷新内核任务（保留启停状态与历史）"
                    );
                }
                Err(e) => {
                    tracing::warn!(plugin = %rec.id, task = %id, error = %e, "manifest 任务刷新失败");
                }
            }
        }
    }

    for task in sched.list(&TaskFilter::default()) {
        let Some(pid) = task.spec.plugin_id() else {
            continue;
        };
        let installed_here = installed.iter().any(|r| r.id == pid);
        let manifest_owned = task.spec.created_by == MANIFEST_TASK_ACTOR;
        let declared = expected
            .iter()
            .any(|id| id.as_str() == task.spec.id.as_str());
        if !installed_here || (manifest_owned && !declared) {
            if let Err(e) = sched.delete(task.spec.id.as_str(), now) {
                tracing::warn!(task = %task.spec.id, error = %e, "孤儿插件任务回收失败");
            }
        }
    }
}

/// 比对库内 spec 与 manifest 声明，只把「声明能决定」的字段放进补丁。
///
/// 刻意不含 `enabled` / `created_by` / `created_at` / `last_run` / `state`：
/// 这些属于用户与运行态，升级刷新不得重置。返回变更字段名仅用于日志。
fn manifest_task_patch(existing: &TaskSpec, declared: &TaskSpec) -> (TaskPatch, Vec<&'static str>) {
    let mut patch = TaskPatch::default();
    let mut fields = Vec::new();
    if existing.kind != declared.kind {
        patch.kind = Some(declared.kind.clone());
        fields.push("kind");
    }
    if existing.schedule != declared.schedule {
        patch.schedule = Some(declared.schedule.clone());
        fields.push("schedule");
    }
    if existing.payload != declared.payload {
        patch.payload = Some(declared.payload.clone());
        fields.push("payload");
    }
    if existing.timeout_secs != declared.timeout_secs {
        patch.timeout_secs = Some(declared.timeout_secs);
        fields.push("timeout_secs");
    }
    match (declared.buffer.as_ref(), existing.buffer.as_ref()) {
        (Some(d), Some(e)) if d != e => {
            patch.buffer = Some(d.clone());
            fields.push("buffer");
        }
        (Some(d), None) => {
            patch.buffer = Some(d.clone());
            fields.push("buffer");
        }
        (None, Some(_)) => {
            patch.clear_buffer = true;
            fields.push("buffer");
        }
        _ => {}
    }
    (patch, fields)
}

/// manifest 声明 → `TaskSpec`。这里做二次校验：manifest 只保形式合法，
/// 调度器限额（超时/缓冲）由 `TaskSpec::validate` 在 `register` 时兜底。
fn task_spec_from_manifest(
    rec: &PluginRecord,
    t: &ManifestTask,
    now: i64,
) -> Result<TaskSpec, TaskError> {
    let kind = TaskKind::plugin(&rec.id, &t.method)?;
    let schedule = match (&t.expr, t.interval_secs) {
        (Some(expr), None) => Schedule::cron(expr.clone()),
        (None, Some(secs)) => Schedule::interval(secs),
        // pkgfmt 已经在解析期拦住这两种情况；这里保留明确错误而不是 panic。
        _ => {
            return Err(TaskError::InvalidSchedule(
                "manifest 任务必须且只能声明 expr 或 interval_secs".into(),
            ))
        }
    };
    let id = format!("plugin:{}:{}", rec.id, t.key);
    let mut spec = TaskSpec::new(id, kind, TaskSource::Plugin(rec.id.clone()), schedule)?;
    spec.enabled = t.enabled;
    spec.payload = json!({ "key": t.key });
    spec.timeout_secs = t.timeout_secs.unwrap_or(skiff_sched::DEFAULT_TIMEOUT_SECS);
    spec.created_by = MANIFEST_TASK_ACTOR.into();
    spec.created_at = now;
    spec.updated_at = now;
    if let Some(method) = &t.sample_method {
        spec.buffer = Some(BufferConfig {
            sample_method: Some(method.clone()),
            sample_interval_secs: t.sample_interval_secs.unwrap_or(30),
            capacity_bytes: t
                .capacity_bytes
                .unwrap_or(skiff_sched::DEFAULT_CAPACITY_BYTES),
            max_batch_bytes: t
                .max_batch_bytes
                .unwrap_or(skiff_sched::DEFAULT_MAX_BATCH_BYTES),
            ..BufferConfig::default()
        });
    }
    Ok(spec)
}
