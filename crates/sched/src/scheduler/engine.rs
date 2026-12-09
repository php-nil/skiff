//! `Scheduler` 的公开方法与状态变更：注册/更新/删除、push、tick、run_now、finish、超时与采样。

use super::*;

impl Scheduler<MemoryTaskStore> {
    pub fn in_memory(cfg: SchedulerConfig, clock: &dyn Clock) -> Result<Self, TaskError> {
        Self::new(MemoryTaskStore::new(), cfg, clock)
    }
}

impl<S: TaskStore> Scheduler<S> {
    pub fn new(store: S, cfg: SchedulerConfig, clock: &dyn Clock) -> Result<Self, TaskError> {
        cfg.validate()?;
        let now = clock.now();
        let mut runtime = HashMap::new();
        let tasks = store.list_tasks();
        for task in tasks {
            let rt = build_runtime(&task, now, clock);
            runtime.insert(task.spec.id.to_string(), rt);
        }
        let mut scheduler = Self {
            store,
            cfg,
            runtime,
            global_bytes: 0,
            plugin_bytes: HashMap::new(),
            degraded: false,
        };
        // 缓冲只活在内存里：从持久化层装载后必然为空，按契约记一次审计。
        let buffered: Vec<String> = scheduler
            .store
            .list_tasks()
            .into_iter()
            .filter(|t| t.spec.buffer.is_some())
            .map(|t| t.spec.id.to_string())
            .collect();
        for id in buffered {
            let _ = scheduler.store.append_audit(task_event(
                now,
                AuditAction::BufferLostOnRestart,
                &id,
                AuditOutcome::Skipped,
                Some("内存缓冲在进程重启后已清空".to_string()),
            ));
        }
        Ok(scheduler)
    }

    pub fn config(&self) -> &SchedulerConfig {
        &self.cfg
    }

    pub fn store(&self) -> &S {
        &self.store
    }

    pub fn list(&self, filter: &crate::model::TaskFilter) -> Vec<Task> {
        self.store
            .list_tasks()
            .into_iter()
            .filter(|t| filter.matches(t))
            .collect()
    }

    pub fn get(&self, id: &str) -> Option<Task> {
        self.store.get_task(id)
    }

    pub fn history(&self, id: &str, limit: usize) -> Vec<RunRecord> {
        self.store.list_runs(id, limit)
    }

    pub fn audits(&self, limit: usize) -> Vec<AuditEvent> {
        self.store.list_audits(limit)
    }

    pub fn task_state(&self, id: &str) -> Option<TaskState> {
        self.runtime.get(id).map(|rt| rt.state)
    }

    /// 下一次计划触发时间（本地时间戳）；停用/不可解析/未排程时为 `None`。
    pub fn next_run_at(&self, id: &str) -> Option<i64> {
        self.runtime.get(id).and_then(|rt| rt.next_due)
    }

    pub fn sample_failures(&self, id: &str) -> u64 {
        self.runtime
            .get(id)
            .map(|rt| rt.sample_failures)
            .unwrap_or(0)
    }

    pub fn is_degraded(&self) -> bool {
        self.degraded
    }

    pub fn global_bytes(&self) -> usize {
        self.global_bytes
    }

    pub fn plugin_bytes(&self, plugin_id: &str) -> usize {
        self.plugin_bytes.get(plugin_id).copied().unwrap_or(0)
    }

    pub fn buffer_stat(&self, id: &str) -> Option<crate::buffer::BufferStat> {
        self.runtime
            .get(id)
            .and_then(|rt| rt.buffer.as_ref().map(Buffer::stat))
    }

    /// 注册或更新任务：内置任务按 `kind + source` 幂等（重复注册按更新处理），
    /// 插件任务按 `id`（`plugin:<id>:<local_key>`）幂等。
    pub fn register(
        &mut self,
        spec: crate::model::TaskSpec,
        now: i64,
        clock: &dyn Clock,
    ) -> Result<Task, TaskError> {
        spec.validate()?;
        // 幂等键：内置任务按 `(kind, source)`（同一站点只能有一条 site-backup）；
        // 插件任务按 `id`（`plugin:<id>:<local_key>` 已编码唯一键），否则同一插件
        // 对同一目标的多条任务会互相覆盖。
        let existing = if spec.kind.is_builtin() {
            self.store
                .list_tasks()
                .into_iter()
                .find(|t| t.spec.kind == spec.kind && t.spec.source == spec.source)
                .map(|t| t.spec.id.to_string())
        } else {
            self.store
                .get_task(spec.id.as_str())
                .map(|t| t.spec.id.to_string())
        };

        if let Some(existing_id) = existing {
            let mut task = self
                .store
                .get_task(&existing_id)
                .ok_or_else(|| TaskError::NotFound(existing_id.clone()))?;
            let old_schedule = task.spec.schedule.clone();
            let old_buffer = task.spec.buffer.clone();
            let old_enabled = task.spec.enabled;
            let created_at = task.spec.created_at;
            let created_by = task.spec.created_by.clone();

            task.spec = spec;
            task.spec.id = TaskId::new(existing_id)?;
            task.spec.created_at = created_at;
            task.spec.created_by = created_by;
            task.spec.updated_at = now;
            task.spec.validate()?;
            self.store.put_task(task.clone())?;
            self.reconfigure_runtime(
                &task,
                OldSpec {
                    schedule: old_schedule,
                    buffer: old_buffer,
                    enabled: old_enabled,
                },
                now,
                clock,
                true,
            );
            self.audit_event(
                now,
                AuditAction::TaskUpdate,
                AuditActor::System,
                task.spec.id.as_str(),
                AuditOutcome::Ok,
                Some("重复注册按更新处理".to_string()),
            );
            Ok(task)
        } else {
            if self.store.get_task(spec.id.as_str()).is_some() {
                return Err(TaskError::DuplicateId(spec.id.to_string()));
            }
            let mut task = Task::new(spec);
            task.spec.created_at = now;
            task.spec.updated_at = now;
            self.store.put_task(task.clone())?;
            let rt = build_runtime(&task, now, clock);
            self.runtime.insert(task.spec.id.to_string(), rt);
            self.audit_event(
                now,
                AuditAction::TaskCreate,
                AuditActor::System,
                task.spec.id.as_str(),
                AuditOutcome::Ok,
                None,
            );
            Ok(task)
        }
    }

    pub fn update(
        &mut self,
        id: &str,
        patch: &TaskPatch,
        now: i64,
        clock: &dyn Clock,
    ) -> Result<Task, TaskError> {
        let mut task = self
            .store
            .get_task(id)
            .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
        let old_schedule = task.spec.schedule.clone();
        let old_buffer = task.spec.buffer.clone();
        let old_enabled = task.spec.enabled;
        if !patch.apply_to(&mut task.spec) {
            return Ok(task);
        }
        task.spec.updated_at = now;
        task.spec.validate()?;
        self.store.put_task(task.clone())?;
        self.reconfigure_runtime(
            &task,
            OldSpec {
                schedule: old_schedule,
                buffer: old_buffer,
                enabled: old_enabled,
            },
            now,
            clock,
            false,
        );
        self.audit_event(
            now,
            AuditAction::TaskUpdate,
            AuditActor::System,
            task.spec.id.as_str(),
            AuditOutcome::Ok,
            None,
        );
        Ok(task)
    }

    pub fn set_enabled(
        &mut self,
        id: &str,
        enabled: bool,
        now: i64,
        clock: &dyn Clock,
    ) -> Result<Task, TaskError> {
        let patch = TaskPatch {
            enabled: Some(enabled),
            ..TaskPatch::default()
        };
        self.update(id, &patch, now, clock)
    }

    pub fn delete(&mut self, id: &str, now: i64) -> Result<(), TaskError> {
        // `builtin:` 由内核种入（如 db-vacuum / site-backup），删掉只会让能力缺席，
        // 重启才由 seed_builtins 重建。UI 隐藏按钮不是安全边界，删除入口必须自己拒。
        if id.starts_with("builtin:") {
            return Err(TaskError::BuiltinProtected(id.to_string()));
        }
        self.delete_inner(id, now)
    }

    /// 级联删除：内核自身的维护路径专用（删站后清理 `site:<domain>` 的 site-backup）。
    /// `builtin:` 保护只拦用户/插件入口；站点已消失时其备份任务必须一并移除，
    /// 否则任务会指向不存在的站点直到重启。调用方需自行确保前置对象已经删除。
    pub fn delete_cascade(&mut self, id: &str, now: i64) -> Result<(), TaskError> {
        self.delete_inner(id, now)
    }

    fn delete_inner(&mut self, id: &str, now: i64) -> Result<(), TaskError> {
        let task = self
            .store
            .delete_task(id)?
            .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
        if let Some(rt) = self.runtime.remove(id) {
            if let Some(active) = &rt.active {
                active.cancel.store(true, Ordering::SeqCst);
            }
            if let Some(buffer) = rt.buffer {
                let bytes = buffer.bytes();
                self.global_bytes = self.global_bytes.saturating_sub(bytes);
                self.modify_plugin_bytes(task.spec.plugin_id(), -(bytes as i64));
            }
        }
        self.audit_event(
            now,
            AuditAction::TaskDelete,
            AuditActor::System,
            id,
            AuditOutcome::Ok,
            None,
        );
        Ok(())
    }

    /// 写一个采样点。三层配额在写前校验，写后更新全局/插件计量。
    pub fn push(&mut self, id: &str, data: Value, now: i64) -> Result<PushReport, TaskError> {
        let task = self
            .store
            .get_task(id)
            .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
        let buffer_cfg = task
            .spec
            .buffer
            .as_ref()
            .ok_or_else(|| TaskError::Protocol(format!("任务 {id} 未声明缓冲")))?;
        let point_bytes = Buffer::estimate_bytes(&data);
        let plugin = task.spec.plugin_id().map(str::to_string);

        if point_bytes > POINT_MAX_BYTES {
            self.audit_event(
                now,
                AuditAction::BufferPointTooLarge,
                AuditActor::System,
                id,
                AuditOutcome::Fail,
                Some(format!("{point_bytes} B > {POINT_MAX_BYTES} B")),
            );
            return Ok(reject_report(RejectReason::PointTooLarge, point_bytes));
        }
        // 全局降级期间，插件来源 + reject 策略的采样暂停。
        if self.degraded
            && task.spec.source.is_plugin()
            && buffer_cfg.overflow == OverflowPolicy::Reject
        {
            self.audit_event(
                now,
                AuditAction::BufferOverflow,
                AuditActor::System,
                id,
                AuditOutcome::Skipped,
                Some("全局缓冲降级，暂停插件 reject 采样".to_string()),
            );
            return Ok(reject_report(RejectReason::GlobalDegraded, point_bytes));
        }
        if let Some(plugin_id) = &plugin {
            let used = self.plugin_bytes.get(plugin_id).copied().unwrap_or(0);
            if used + point_bytes > self.cfg.plugin_limit_bytes {
                self.audit_event(
                    now,
                    AuditAction::BufferOverflow,
                    AuditActor::System,
                    id,
                    AuditOutcome::Skipped,
                    Some(format!("插件 {plugin_id} 缓冲配额已满")),
                );
                return Ok(reject_report(RejectReason::PluginQuota, point_bytes));
            }
        }
        if self.global_bytes + point_bytes > self.cfg.global_limit_bytes {
            let deficit = self.global_bytes + point_bytes - self.cfg.global_limit_bytes;
            self.evict_for(deficit, id, now);
            if self.global_bytes + point_bytes > self.cfg.global_limit_bytes {
                self.audit_event(
                    now,
                    AuditAction::BufferOverflow,
                    AuditActor::System,
                    id,
                    AuditOutcome::Fail,
                    Some("全局缓冲达到硬上限，拒收新点".to_string()),
                );
                return Ok(reject_report(RejectReason::GlobalDegraded, point_bytes));
            }
        }

        let report = {
            let rt = self
                .runtime
                .get_mut(id)
                .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
            match rt.buffer.as_mut() {
                Some(buffer) => buffer.push(now, data, now),
                None => return Err(TaskError::Protocol(format!("任务 {id} 未声明缓冲"))),
            }
        };

        if let PushOutcome::Accepted { .. } = &report.outcome {
            self.global_bytes = (self.global_bytes as i64 + report.net_bytes).max(0) as usize;
            self.modify_plugin_bytes(plugin.as_deref(), report.net_bytes);
        }
        self.refresh_degraded(now);
        for signal in &report.signals {
            if let Some(event) = signal_event(id, signal, now) {
                let _ = self.store.append_audit(event);
            }
        }
        Ok(report)
    }

    /// 到点扫描：只产出票据与跳过记录，不执行。
    pub fn tick(&mut self, clock: &dyn Clock, gate: &dyn PluginGate) -> TickReport {
        let now = clock.now();
        let cfg = self.cfg;
        let mut ids: Vec<String> = self.runtime.keys().cloned().collect();
        ids.sort();
        let mut report = TickReport::default();
        for id in ids {
            let Some(mut task) = self.store.get_task(&id) else {
                continue;
            };
            let original = task.clone();
            let out = {
                let Some(rt) = self.runtime.get_mut(&id) else {
                    continue;
                };
                process_task(
                    &mut task,
                    rt,
                    &TickCtx {
                        cfg: &cfg,
                        now,
                        clock,
                        gate,
                    },
                )
            };
            if out.task_changed || task != original {
                let _ = self.store.put_task(task);
            }
            for record in out.records {
                let _ = self.store.append_run(record.clone());
                report.records.push(record);
            }
            for event in out.audits {
                let _ = self.store.append_audit(event.clone());
                report.audits.push(event);
            }
            if let Some(run) = out.run {
                report.runs.push(run);
            }
            if let Some(sample) = out.sample {
                report.samples.push(sample);
            }
        }
        report
    }

    pub fn run_now(
        &mut self,
        id: &str,
        actor: AuditActor,
        now: i64,
        gate: &dyn PluginGate,
    ) -> Result<RunTicket, TaskError> {
        let task = self
            .store
            .get_task(id)
            .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
        if !task.spec.enabled {
            self.audit_event(
                now,
                AuditAction::TaskTrigger,
                actor,
                id,
                AuditOutcome::Fail,
                Some("任务已停用".to_string()),
            );
            return Err(TaskError::Disabled(id.to_string()));
        }
        if task.state == LifecycleState::Blocked {
            let reason = task
                .blocked_reason
                .map(BlockedReason::hint)
                .unwrap_or("任务被阻塞");
            self.audit_event(
                now,
                AuditAction::TaskTrigger,
                actor,
                id,
                AuditOutcome::Fail,
                Some(reason.to_string()),
            );
            return Err(TaskError::Disabled(format!("{id}：{reason}")));
        }
        if let TaskKind::Plugin { id: plugin_id, .. } = &task.spec.kind {
            let status = gate.plugin_status(plugin_id);
            if status != PluginStatus::Ready {
                self.audit_event(
                    now,
                    AuditAction::TaskTrigger,
                    actor,
                    id,
                    AuditOutcome::Fail,
                    Some(format!("插件 {plugin_id} 不可用")),
                );
                return Err(TaskError::Disabled(format!("插件 {plugin_id} 不可用")));
            }
        }

        let ticket = {
            let rt = self
                .runtime
                .get_mut(id)
                .ok_or_else(|| TaskError::NotFound(id.to_string()))?;
            if rt.active.is_some() || rt.pending_one {
                None
            } else {
                make_ticket(&task, rt, Trigger::Manual, 1, now, 0)
            }
        };
        match ticket {
            Some(ticket) => {
                self.audit_event(
                    now,
                    AuditAction::TaskTrigger,
                    actor,
                    id,
                    AuditOutcome::Ok,
                    Some(format!("run_id={}", ticket.context.run_id)),
                );
                Ok(ticket)
            }
            None => {
                self.audit_event(
                    now,
                    AuditAction::TaskTrigger,
                    actor,
                    id,
                    AuditOutcome::Skipped,
                    Some("任务仍在运行".to_string()),
                );
                Err(TaskError::Busy(id.to_string()))
            }
        }
    }

    /// 结算一次执行；未知或已结算的 run_id 会得到协议错误（防止重复消费）。
    pub fn finish(
        &mut self,
        run_id: &str,
        result: Result<ExecOutput, ExecError>,
        now: i64,
    ) -> Result<FinishOutcome, TaskError> {
        let id = self
            .runtime
            .iter()
            .find(|(_, rt)| {
                rt.active
                    .as_ref()
                    .map(|a| a.run_id.as_str() == run_id)
                    .unwrap_or(false)
            })
            .map(|(id, _)| id.clone())
            .ok_or_else(|| TaskError::Protocol(format!("未知或已结算的运行：{run_id}")))?;
        let mut task = self
            .store
            .get_task(&id)
            .ok_or_else(|| TaskError::NotFound(id.clone()))?;
        let cfg = self.cfg;
        let plugin = task.spec.plugin_id().map(str::to_string);

        let completed = {
            let rt = self
                .runtime
                .get_mut(&id)
                .ok_or_else(|| TaskError::NotFound(id.clone()))?;
            let active = rt
                .active
                .take()
                .ok_or_else(|| TaskError::Protocol(format!("运行已结算：{run_id}")))?;
            match result {
                Ok(output) => {
                    let commit = match rt.buffer.as_mut() {
                        Some(buffer) => {
                            buffer.commit(active.snapshot.id, output.verdict.clone(), now)
                        }
                        None => Ok(empty_commit()),
                    };
                    match commit {
                        Ok(outcome) => {
                            let consumed =
                                output.verdict.as_ref().and_then(Verdict::persisted_upto);
                            complete_success(&mut task, rt, active, output, &outcome, consumed, now)
                        }
                        Err(err) => {
                            let error = ExecError::protocol(format!("回执结算失败：{err}"));
                            complete_failure(&mut task, rt, active, error, now, cfg)
                        }
                    }
                }
                Err(error) => complete_failure(&mut task, rt, active, error, now, cfg),
            }
        };

        let _ = self.store.put_task(task);
        if completed.removed_bytes > 0 {
            self.global_bytes = self.global_bytes.saturating_sub(completed.removed_bytes);
            self.modify_plugin_bytes(plugin.as_deref(), -(completed.removed_bytes as i64));
            self.refresh_degraded(now);
        }

        let task_id = id;
        let mut audits = Vec::new();
        for signal in &completed.signals {
            if let Some(event) = signal_event(&task_id, signal, now) {
                audits.push(event);
            }
        }
        let run_outcome = match completed.record.result {
            RunResult::Ok => AuditOutcome::Ok,
            RunResult::SkippedBusy | RunResult::Cancelled => AuditOutcome::Skipped,
            RunResult::Fail | RunResult::Timeout => AuditOutcome::Fail,
        };
        audits.push(task_event(
            now,
            AuditAction::TaskRun,
            &task_id,
            run_outcome,
            completed.record.error_detail.clone(),
        ));
        for event in &audits {
            let _ = self.store.append_audit(event.clone());
        }
        let _ = self.store.append_run(completed.record.clone());
        Ok(FinishOutcome {
            record: completed.record,
            next: completed.next,
            audits,
        })
    }

    /// 超时结算：中断等待，不杀执行体；记 timeout 并进入冷却。
    pub fn timeout(&mut self, run_id: &str, now: i64) -> Result<RunRecord, TaskError> {
        let error = ExecError::new(
            ErrorClass::Timeout,
            ErrorPhase::Call,
            "执行超时；等待被中断，执行体不杀",
        );
        Ok(self.finish(run_id, Err(error), now)?.record)
    }

    /// 协作式取消：置位取消 token；执行体自行检查并尽快返回。
    pub fn cancel(&mut self, id: &str) -> bool {
        match self.runtime.get_mut(id) {
            Some(rt) => match &rt.active {
                Some(active) => {
                    active.cancel.store(true, Ordering::SeqCst);
                    true
                }
                None => false,
            },
            None => false,
        }
    }

    /// 采样回填：`Ok(Some(value))` 写入缓冲，`Ok(None)` 表示本次无点可采（不算失败）。
    pub fn apply_sample(
        &mut self,
        ticket: &SampleTicket,
        result: Result<Option<Value>, ExecError>,
        now: i64,
    ) -> Result<Option<PushReport>, TaskError> {
        let id = ticket.context.task_id.to_string();
        {
            let rt = self
                .runtime
                .get_mut(&id)
                .ok_or_else(|| TaskError::NotFound(id.clone()))?;
            rt.sample_in_flight = false;
            if result.is_err() {
                rt.sample_failures += 1;
            }
        }
        match result {
            Ok(Some(value)) => self.push(&id, value, now).map(Some),
            _ => Ok(None),
        }
    }

    fn reconfigure_runtime(
        &mut self,
        task: &Task,
        old: OldSpec,
        now: i64,
        clock: &dyn Clock,
        force_state_refresh: bool,
    ) {
        let id = task.spec.id.to_string();
        if let std::collections::hash_map::Entry::Vacant(slot) = self.runtime.entry(id.clone()) {
            slot.insert(build_runtime(task, now, clock));
            return;
        }
        if old.buffer != task.spec.buffer {
            let removed = {
                let rt = self
                    .runtime
                    .get_mut(&id)
                    .expect("runtime presence checked above");
                rt.buffer.take()
            };
            if let Some(buffer) = removed {
                let bytes = buffer.bytes();
                self.global_bytes = self.global_bytes.saturating_sub(bytes);
                self.modify_plugin_bytes(task.spec.plugin_id(), -(bytes as i64));
            }
            let rt = self
                .runtime
                .get_mut(&id)
                .expect("runtime presence checked above");
            rt.buffer = task
                .spec
                .buffer
                .as_ref()
                .map(|cfg| Buffer::new(cfg.clone(), aggregate_rule(task)));
            rt.next_sample_at = task.spec.buffer.as_ref().and_then(|cfg| {
                cfg.sample_method
                    .as_ref()
                    .map(|_| now + cfg.sample_interval_secs as i64)
            });
            rt.sample_in_flight = false;
        }
        if old.schedule != task.spec.schedule {
            let rt = self
                .runtime
                .get_mut(&id)
                .expect("runtime presence checked above");
            rt.parsed = ParsedSchedule::parse(&task.spec.schedule).ok();
            reset_cursor(task, rt, clock, now);
        }
        if old.enabled != task.spec.enabled || force_state_refresh {
            let rt = self
                .runtime
                .get_mut(&id)
                .expect("runtime presence checked above");
            if task.spec.enabled {
                if task.state != LifecycleState::Blocked {
                    rt.state = TaskState::Idle;
                }
            } else {
                rt.state = TaskState::Disabled;
                rt.pending_one = false;
                if let Some(active) = &rt.active {
                    active.cancel.store(true, Ordering::SeqCst);
                }
            }
        }
    }

    /// 全局硬上限腾挪：只动 `drop_oldest` 的任务，从最旧点开始丢。
    fn evict_for(&mut self, deficit: usize, except: &str, now: i64) {
        let mut keys: Vec<String> = self
            .runtime
            .keys()
            .filter(|k| k.as_str() != except)
            .cloned()
            .collect();
        keys.sort();
        let mut freed = 0usize;
        for key in keys {
            if freed >= deficit {
                break;
            }
            let removed = {
                let Some(rt) = self.runtime.get_mut(&key) else {
                    continue;
                };
                match rt.buffer.as_mut() {
                    Some(buffer) if buffer.config().overflow == OverflowPolicy::DropOldest => {
                        let target = buffer.bytes().saturating_sub(deficit - freed);
                        buffer.drop_oldest_until(target)
                    }
                    _ => (0, 0),
                }
            };
            let (points, bytes) = removed;
            if bytes == 0 {
                continue;
            }
            freed += bytes;
            self.global_bytes = self.global_bytes.saturating_sub(bytes);
            if let Some(plugin) = self
                .store
                .get_task(&key)
                .and_then(|t| t.spec.plugin_id().map(str::to_string))
            {
                self.modify_plugin_bytes(Some(&plugin), -(bytes as i64));
            }
            self.audit_event(
                now,
                AuditAction::BufferOverflow,
                AuditActor::System,
                &key,
                AuditOutcome::Skipped,
                Some(format!("全局上限腾挪：丢弃 {points} 点 / {bytes} B")),
            );
        }
    }

    fn refresh_degraded(&mut self, now: i64) {
        let soft = self.cfg.global_soft_limit_bytes;
        if !self.degraded && self.global_bytes >= soft {
            self.degraded = true;
            self.audit_event(
                now,
                AuditAction::BufferOverflow,
                AuditActor::System,
                "global",
                AuditOutcome::Skipped,
                Some(format!(
                    "全局缓冲达到软上限：{}/{} B",
                    self.global_bytes, soft
                )),
            );
        } else if self.degraded && (self.global_bytes as f64) <= (soft as f64) * 0.9 {
            self.degraded = false;
            self.audit_event(
                now,
                AuditAction::BufferRecovered,
                AuditActor::System,
                "global",
                AuditOutcome::Ok,
                Some(format!("全局缓冲回落到 {}/{} B", self.global_bytes, soft)),
            );
        }
    }

    fn modify_plugin_bytes(&mut self, plugin: Option<&str>, delta: i64) {
        if let Some(plugin_id) = plugin {
            let entry = self.plugin_bytes.entry(plugin_id.to_string()).or_insert(0);
            *entry = (*entry as i64 + delta).max(0) as usize;
        }
    }

    fn audit_event(
        &mut self,
        at: i64,
        action: AuditAction,
        actor: AuditActor,
        target: &str,
        outcome: AuditOutcome,
        detail: Option<String>,
    ) {
        let _ = self
            .store
            .append_audit(AuditEvent::new(at, action, actor, target, outcome, detail));
    }
}
