//! `scheduler` 插件能力面：任务读写、缓冲推送与注册的唯一授权入口。

use std::sync::Arc;

use serde_json::{json, Value};
use skiff_sched::{
    AuditActor, Clock, Schedule, Task, TaskFilter, TaskKind, TaskPatch, TaskSource, TaskSpec,
};
use skiff_store::{Grant, PluginRecord};

use super::service::TaskService;
use super::view::{push_report_view, run_view, task_view};
use super::PUSH_PER_SECOND;

impl TaskService {
    // -- 插件能力面 ---------------------------------------------------------

    /// `scheduler` 能力：插件（cron 管理 UI）读写任务的唯一入口。
    ///
    /// 边界：
    /// - `scheduler:read/manage/run` 只作用于**自己来源**的任务；
    /// - `scheduler:admin` 是内核指定的「任务管理 UI」权限（cron 专属），可看/管全量；
    /// - `task.register` 的 kind/source/id 由内核按调用方身份注入，插件无法伪造。
    pub async fn capability(
        self: &Arc<Self>,
        caller: &str,
        method: &str,
        params: Value,
    ) -> Result<Value, String> {
        let read = self.has_perm(caller, "scheduler:read");
        let manage = self.has_perm(caller, "scheduler:manage");
        let run = self.has_perm(caller, "scheduler:run");
        let admin = self.has_perm(caller, "scheduler:admin");
        match method {
            "task.list" => {
                if !read {
                    return Err("缺少 scheduler:read".into());
                }
                let filter = TaskFilter {
                    source: params
                        .get("source")
                        .and_then(Value::as_str)
                        .and_then(|s| TaskSource::parse(s).ok()),
                    enabled: params.get("enabled").and_then(Value::as_bool),
                    ..Default::default()
                };
                let sched = self.scheduler.lock().await;
                let tasks = sched.list(&filter);
                let tasks: Vec<Task> = if admin {
                    tasks
                } else {
                    tasks
                        .into_iter()
                        .filter(|t| t.spec.source.plugin_id() == Some(caller))
                        .collect()
                };
                Ok(json!({
                    "tasks": tasks.iter().map(|t| task_view(&sched, t)).collect::<Vec<_>>(),
                }))
            }
            "task.get" => {
                if !read {
                    return Err("缺少 scheduler:read".into());
                }
                let id = require_id(&params)?;
                let sched = self.scheduler.lock().await;
                let task = sched.get(&id).ok_or_else(|| "任务不存在".to_string())?;
                if !admin && task.spec.source.plugin_id() != Some(caller) {
                    return Err("只能查看自己来源的任务".into());
                }
                Ok(json!({
                    "task": task_view(&sched, &task),
                    "runs": sched.history(&id, 20).iter().map(run_view).collect::<Vec<_>>(),
                }))
            }
            "task.history" => {
                if !read {
                    return Err("缺少 scheduler:read".into());
                }
                let id = require_id(&params)?;
                let limit = params.get("limit").and_then(Value::as_u64).unwrap_or(20) as usize;
                let sched = self.scheduler.lock().await;
                let owned = sched
                    .get(&id)
                    .and_then(|t| t.spec.source.plugin_id().map(str::to_string));
                if !admin && owned.as_deref() != Some(caller) {
                    return Err("只能查看自己来源的任务".into());
                }
                Ok(
                    json!({ "runs": sched.history(&id, limit).iter().map(run_view).collect::<Vec<_>>() }),
                )
            }
            "buffer.push" => {
                if !manage {
                    return Err("缺少 scheduler:manage".into());
                }
                let id = require_id(&params)?;
                let point = params
                    .get("point")
                    .cloned()
                    .ok_or_else(|| "缺少 point".to_string())?;
                self.ensure_owned(caller, &id).await?;
                let now = self.clock.now();
                if !self.allow_push(&id, now) {
                    return Err(format!(
                        "buffer.push 超过限速（每任务 {PUSH_PER_SECOND} 点/秒）"
                    ));
                }
                let mut sched = self.scheduler.lock().await;
                let report = sched.push(&id, point, now).map_err(|e| e.to_string())?;
                Ok(push_report_view(&report))
            }
            "buffer.stat" => {
                if !read {
                    return Err("缺少 scheduler:read".into());
                }
                let id = require_id(&params)?;
                self.ensure_owned(caller, &id).await?;
                let sched = self.scheduler.lock().await;
                let stat = sched
                    .buffer_stat(&id)
                    .ok_or_else(|| "任务不存在".to_string())?;
                Ok(json!({ "stat": stat }))
            }
            "task.register" => {
                if !manage {
                    return Err("缺少 scheduler:manage".into());
                }
                self.register_plugin_task(caller, params).await
            }
            "task.update" => {
                if !manage {
                    return Err("缺少 scheduler:manage".into());
                }
                let id = require_id(&params)?;
                if !admin {
                    self.ensure_owned(caller, &id).await?;
                }
                let patch: TaskPatch = serde_json::from_value(
                    params.get("patch").cloned().unwrap_or_else(|| json!({})),
                )
                .map_err(|e| format!("patch 非法: {e}"))?;
                // `kind` 只允许内核补种（manifest 改 method）使用；插件不得改派自己的执行体。
                if patch.kind.is_some() {
                    return Err("patch.kind 不可修改（契约 §10.2）".into());
                }
                let mut sched = self.scheduler.lock().await;
                let task = sched
                    .update(&id, &patch, self.clock.now(), &self.clock)
                    .map_err(|e| e.to_string())?;
                Ok(json!({ "task": task_view(&sched, &task) }))
            }
            "task.delete" => {
                if !manage {
                    return Err("缺少 scheduler:manage".into());
                }
                let id = require_id(&params)?;
                // 内置任务先于归属校验拒绝：不论调用方是谁，都不能删内核种入的任务。
                ensure_not_builtin(&id)?;
                if !admin {
                    self.ensure_owned(caller, &id).await?;
                }
                let mut sched = self.scheduler.lock().await;
                sched
                    .delete(&id, self.clock.now())
                    .map_err(|e| e.to_string())?;
                Ok(json!({ "deleted": id }))
            }
            "task.run" => {
                if !run {
                    return Err("缺少 scheduler:run".into());
                }
                let id = require_id(&params)?;
                if !admin {
                    self.ensure_owned(caller, &id).await?;
                }
                let actor = AuditActor::Plugin(caller.to_string());
                let record = self.run_task_now(&id, actor).await?;
                Ok(json!({ "run": record }))
            }
            other => Err(format!("未知的 scheduler 方法: {other}")),
        }
    }

    async fn register_plugin_task(&self, caller: &str, params: Value) -> Result<Value, String> {
        let local_key = params
            .get("local_key")
            .and_then(Value::as_str)
            .unwrap_or("")
            .trim()
            .to_string();
        if local_key.is_empty()
            || local_key.len() > 64
            || !local_key
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
        {
            return Err("local_key 必须是 1–64 位 [A-Za-z0-9._-]".into());
        }
        let method = params
            .get("method")
            .and_then(Value::as_str)
            .unwrap_or("")
            .trim()
            .to_string();
        if method.is_empty() {
            return Err("method 不能为空".into());
        }
        // `target` 只允许 `scheduler:admin`（内核指定的任务管理 UI）指定：
        // 普通插件注册的任务只能指向自己，避免借 UI 无授权调度他人。
        let target = params
            .get("target")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty());
        let owner = match target {
            Some(target) if self.has_perm(caller, "scheduler:admin") => target,
            _ => caller,
        };
        if owner.chars().count() > 128 || !valid_plugin_id(owner) {
            return Err("target 插件 id 非法".into());
        }
        let id = format!("plugin:{caller}:{local_key}");
        let kind =
            TaskKind::parse(&format!("plugin:{owner}:{method}")).map_err(|e| e.to_string())?;

        let payload = params
            .get("payload")
            .cloned()
            .map(|mut v| {
                if let Some(o) = v.as_object_mut() {
                    if !o.contains_key("key") {
                        o.insert("key".into(), Value::String(local_key.clone()));
                    }
                }
                v
            })
            .unwrap_or_else(|| json!({ "key": local_key }));
        if !payload.is_object() {
            return Err("payload 必须是 JSON 对象".into());
        }

        let schedule = match params.get("schedule") {
            Some(v) if v.is_object() => {
                serde_json::from_value(v.clone()).map_err(|e| format!("schedule 非法: {e}"))?
            }
            _ => {
                let expr = params
                    .get("expr")
                    .and_then(Value::as_str)
                    .ok_or_else(|| "缺少 schedule 或 expr".to_string())?;
                Schedule::cron(expr)
            }
        };
        let now = self.clock.now();
        let mut sched = self.scheduler.lock().await;
        if sched.get(&id).is_some() {
            let patch = TaskPatch {
                schedule: Some(schedule),
                payload: Some(payload),
                enabled: params.get("enabled").and_then(Value::as_bool),
                timeout_secs: params.get("timeout_secs").and_then(Value::as_u64),
                ..Default::default()
            };
            let task = sched
                .update(&id, &patch, now, &self.clock)
                .map_err(|e| e.to_string())?;
            return Ok(json!({
                "created": false,
                "id": id,
                "task": task_view(&sched, &task),
            }));
        }

        // 每插件任务上限（契约 §10.2：≤20）。任务归属按 `owner` 计：
        // 管理 UI 代他人注册时，配额记在目标插件名下。
        let owned = sched
            .list(&TaskFilter::default())
            .into_iter()
            .filter(|t| t.spec.source.plugin_id() == Some(owner))
            .count();
        if owned >= 20 {
            return Err("每插件最多注册 20 条任务".into());
        }
        let mut spec = TaskSpec::new(
            id.clone(),
            kind,
            TaskSource::Plugin(owner.to_string()),
            schedule,
        )
        .map_err(|e| e.to_string())?;
        spec.payload = payload;
        spec.created_by = format!("plugin:{caller}");
        spec.created_at = now;
        spec.updated_at = now;
        let task = sched
            .register(spec, now, &self.clock)
            .map_err(|e| e.to_string())?;
        Ok(json!({
            "created": true,
            "id": id,
            "task": task_view(&sched, &task),
        }))
    }

    /// 限速窗口按秒滚动；只统计真正进入 scheduler 的点（参数校验失败不计）。
    pub(super) fn allow_push(&self, id: &str, now: i64) -> bool {
        let Ok(mut windows) = self.push_window.lock() else {
            return false;
        };
        let slot = windows.entry(id.to_string()).or_insert((now, 0));
        if slot.0 != now {
            *slot = (now, 0);
        }
        if slot.1 >= PUSH_PER_SECOND {
            return false;
        }
        slot.1 += 1;
        true
    }

    async fn ensure_owned(&self, caller: &str, id: &str) -> Result<(), String> {
        let sched = self.scheduler.lock().await;
        let task = sched.get(id).ok_or_else(|| "任务不存在".to_string())?;
        if task.spec.source.plugin_id() != Some(caller) {
            return Err("只能管理本插件来源的任务".into());
        }
        Ok(())
    }

    fn has_perm(&self, plugin: &str, perm: &str) -> bool {
        self.db
            .plugin(plugin)
            .ok()
            .flatten()
            .map(|p: PluginRecord| p.grants.iter().any(|g: &Grant| g.permits(perm)))
            .unwrap_or(false)
    }
}

/// 插件 id 词法：与 manifest `id` 一致（字母/数字/`.`/`_`/`-`，≤128）。
fn valid_plugin_id(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 128
        && s.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

/// 内置任务（`builtin:`）删除保护。服务层与插件能力面共用同一口径：
/// 允许停用/立即执行，不允许删除（由内核 seed 重建，删了等于能力缺席）。
fn ensure_not_builtin(id: &str) -> Result<(), String> {
    if id.starts_with("builtin:") {
        return Err("内置任务不可删除（只能停用）".to_string());
    }
    Ok(())
}

fn require_id(params: &Value) -> Result<String, String> {
    params
        .get("id")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .ok_or_else(|| "缺少 id".to_string())
}
