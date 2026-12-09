//! 调度循环（契约 §5）与内存计量（契约 §4.2）。
//!
//! 设计要点：
//!
//! - **tick 只产票，不执行**：`tick` 返回 [`RunTicket`] / [`SampleTicket`]，上层跑完调用
//!   [`Scheduler::finish`] / [`Scheduler::apply_sample`] 结算。这样同步/异步执行体都能接，
//!   本 crate 也不用引 tokio。
//! - **单飞**：每个任务同一时刻最多一个在飞批次；`concurrency=skip` 直接记 skipped_busy，
//!   `queue_one` 只保留一个待执行槽位。
//! - **超时不杀**：超时只释放单飞锁、记 timeout 并进入 60s 冷却；取消是协作式的
//!   （`RunContext::is_cancelled`），由执行体自己检查。
//! - **全局计量**：先按单任务容量、再按插件配额、最后按全局上限三层校验；全局超限先丢
//!   `drop_oldest` 任务的最旧点，仍不够才拒收，并暂停「插件来源 + reject」的采样直到回落。

use std::collections::HashMap;
use std::sync::atomic::Ordering;

use serde_json::Value;

use crate::audit::{AuditAction, AuditActor, AuditEvent, AuditOutcome};
use crate::buffer::{
    AggregateRule, Buffer, BufferConfig, BufferSignal, CommitOutcome, OverflowPolicy, PushOutcome,
    PushReport, RejectReason, SnapshotMeta, POINT_MAX_BYTES,
};
use crate::clock::Clock;
use crate::error::TaskError;
use crate::exec::{
    Batch, ErrorClass, ErrorPhase, ExecError, ExecOutput, RunContext, RunRecord, RunResult,
    RunTicket, SampleContext, SampleTicket, Trigger, Verdict,
};
use crate::model::{
    BlockedReason, Concurrency, LastRun, LifecycleState, MissedPolicy, Schedule, Task, TaskId,
    TaskKind, TaskPatch, TaskState, CLOCK_SKEW_PAUSE_SECS,
};
use crate::schedule::ParsedSchedule;
use crate::store::{MemoryTaskStore, TaskStore};

pub const GLOBAL_SOFT_LIMIT_BYTES: usize = 64 * 1024 * 1024;
pub const GLOBAL_LIMIT_BYTES: usize = 128 * 1024 * 1024;
pub const PLUGIN_LIMIT_BYTES: usize = 16 * 1024 * 1024;
pub const PLUGIN_HARD_LIMIT_BYTES: usize = 64 * 1024 * 1024;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SchedulerConfig {
    /// 全局软上限：超过即进入降级（暂停插件来源 + reject 策略的采样）。
    pub global_soft_limit_bytes: usize,
    /// 全局硬上限：超过先腾挪 drop_oldest，再拒收新点。
    pub global_limit_bytes: usize,
    /// 单插件配额。
    pub plugin_limit_bytes: usize,
    /// 单插件配置上限（配置校验用）。
    pub plugin_hard_limit_bytes: usize,
    pub cooldown_secs: i64,
    pub max_catch_up: u64,
    pub max_missed_scan: u64,
}

impl Default for SchedulerConfig {
    fn default() -> Self {
        Self {
            global_soft_limit_bytes: GLOBAL_SOFT_LIMIT_BYTES,
            global_limit_bytes: GLOBAL_LIMIT_BYTES,
            plugin_limit_bytes: PLUGIN_LIMIT_BYTES,
            plugin_hard_limit_bytes: PLUGIN_HARD_LIMIT_BYTES,
            cooldown_secs: 60,
            max_catch_up: 10,
            max_missed_scan: 10_000,
        }
    }
}

impl SchedulerConfig {
    pub fn validate(&self) -> Result<(), TaskError> {
        if self.global_soft_limit_bytes == 0
            || self.global_soft_limit_bytes > self.global_limit_bytes
        {
            return Err(TaskError::InvalidBuffer(
                "全局软上限必须在 (0, 硬上限] 之间".to_string(),
            ));
        }
        if self.plugin_limit_bytes == 0 || self.plugin_limit_bytes > self.plugin_hard_limit_bytes {
            return Err(TaskError::InvalidBuffer(
                "插件配额必须在 (0, 插件上限] 之间".to_string(),
            ));
        }
        if self.cooldown_secs < 1 {
            return Err(TaskError::InvalidBuffer(
                "cooldown_secs 必须至少 1s".to_string(),
            ));
        }
        if self.max_catch_up == 0 {
            return Err(TaskError::InvalidBuffer(
                "max_catch_up 必须至少 1".to_string(),
            ));
        }
        if self.max_missed_scan == 0 {
            return Err(TaskError::InvalidBuffer(
                "max_missed_scan 必须至少 1".to_string(),
            ));
        }
        Ok(())
    }
}

/// 插件是否可执行。生产实现由 `skiff-plugin` 提供。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PluginStatus {
    Ready,
    Disabled,
    NotInstalled,
    ApiMismatch,
}

pub trait PluginGate {
    fn plugin_status(&self, plugin_id: &str) -> PluginStatus;
}

/// 只用于内置任务或测试：所有插件都视为就绪。
#[derive(Debug, Clone, Copy, Default)]
pub struct AllPluginsReady;

impl PluginGate for AllPluginsReady {
    fn plugin_status(&self, _plugin_id: &str) -> PluginStatus {
        PluginStatus::Ready
    }
}

#[derive(Debug, Default)]
pub struct TickReport {
    pub runs: Vec<RunTicket>,
    pub samples: Vec<SampleTicket>,
    pub records: Vec<RunRecord>,
    pub audits: Vec<AuditEvent>,
}

#[derive(Debug)]
pub struct FinishOutcome {
    pub record: RunRecord,
    pub next: Option<RunTicket>,
    pub audits: Vec<AuditEvent>,
}

/// 更新前需要对比的旧配置，用来决定哪些运行时状态要重建。
pub(super) struct OldSpec {
    pub(super) schedule: Schedule,
    pub(super) buffer: Option<BufferConfig>,
    pub(super) enabled: bool,
}

pub(super) struct ActiveRun {
    pub(super) run_id: String,
    pub(super) started_at: i64,
    pub(super) attempt: u32,
    pub(super) trigger: Trigger,
    pub(super) snapshot: SnapshotMeta,
    pub(super) missed_count: u64,
    pub(super) cancel: std::sync::Arc<std::sync::atomic::AtomicBool>,
}

pub(super) struct TaskRuntime {
    pub(super) state: TaskState,
    pub(super) last_observed_at: i64,
    pub(super) skew_reported: bool,
    pub(super) clock_paused: bool,
    pub(super) parsed: Option<ParsedSchedule>,
    pub(super) next_boundary: Option<i64>,
    pub(super) next_due: Option<i64>,
    pub(super) next_sample_at: Option<i64>,
    pub(super) sample_in_flight: bool,
    pub(super) sample_failures: u64,
    pub(super) active: Option<ActiveRun>,
    pub(super) pending_one: bool,
    pub(super) cooldown_until: i64,
    pub(super) retry_at: Option<i64>,
    pub(super) attempt: u32,
    pub(super) catch_up_remaining: u64,
    pub(super) run_seq: u64,
    pub(super) buffer: Option<Buffer>,
}

pub struct Scheduler<S: TaskStore = MemoryTaskStore> {
    pub(super) store: S,
    pub(super) cfg: SchedulerConfig,
    pub(super) runtime: HashMap<String, TaskRuntime>,
    pub(super) global_bytes: usize,
    pub(super) plugin_bytes: HashMap<String, usize>,
    pub(super) degraded: bool,
}

mod complete;
mod engine;
mod tick;

use complete::*;
use tick::*;
