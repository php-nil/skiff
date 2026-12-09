# 内核调度器底层实现说明（`skiff-sched`）

> 状态：P1 底层能力已实现，并已完成 SQLite 仓储、1s tick、插件门、内置执行体、
> Web 管理面与 cron 插件降级的接线（2026-11-06，见 §8）。
> 契约：`docs/contract/KERNEL_SCHEDULER_CONTRACT.md`
> 代码：`crates/sched`（包名 `skiff-sched`，已在根 `Cargo.toml` members 登记）
> 依赖边界：只依赖 `chrono` / `serde` / `serde_json` / `thiserror` / `skiff-cron`；
> 不依赖 `skiff-store` / `skiff-docker` / `skiff-wire` / `skiff-web`，未引 tokio。

## 1. 实现补充结论

> 任务模型、缓冲、执行语义、持久化与 API 的规范以 [KERNEL_SCHEDULER_CONTRACT.md](../contract/KERNEL_SCHEDULER_CONTRACT.md) §3–§10 为准；本节只记实现取舍与必须补强的点。

### 1.1 落地时容易踩的坑

1. **1s tick 不能同步执行执行体**。契约写的是 1s 调度循环，但插件 RPC 可能跑几十秒。必须保证 `tick` 只出票、执行放到独立任务；否则所有任务会被最慢的执行体串行阻塞。本 crate 的「出票 / 结算」两段式就是为此设计。
2. **超时无法强杀执行体**。超时只释放单飞锁并进入冷却，晚到的结果必须丢弃。上层要以 `run_id` + `snapshot_id` 作为幂等键；本 crate 已拒绝同一票据重复结算，但「旧结果晚到」需要上层按 `run_id` 丢弃。
3. **`retain_across_ticks=false` 容易写错**。契约要求「回执后无论 verdict，未被取走的点清空」，清空边界必须是**快照时刻的 tail**，不能用当前 tail，否则会误删执行期间新采样的点。本项目按前者实现。
4. **全局 64 MiB / 128 MiB 与「降级」的表述有歧义**。§4.5 表格说全局超限「先丢最旧再拒收」，正文又说「全局超限时暂停 `source=plugin` 且 `overflow=reject` 的采样，直到回落到 90%」。实现把两者拆成软限（默认 64 MiB，触发降级）与硬限（默认 128 MiB，触发腾挪/拒收），需要产品侧确认这一解释。
5. **插件配额 16 MiB / 64 MiB 未区分口径**。实现把 16 MiB 当作默认运营配额（超出即拒收新采样），64 MiB 只作为配置校验上限。
6. **DST 与时区**。`chrono::Local` 对不存在的本地时刻返回 `None`（cron 跳过该次），对重复时刻取较早；跨时区部署必须显式设置 `TZ`，否则同一表达式在不同机器上触发时间不同。
7. **错过计算不能依赖 `last_run.at`**。任务失败、跳过、手动触发都会污染 `last_run`。实现用独立的 `next_boundary / next_due` 游标计算，时钟回拨时也不推进游标。
8. **历史与审计写库频率**。每次执行一条 `task_runs`、每条审计一条记录，全量同步写 SQLite 会成为高频任务的瓶颈；接线时应批量提交，并落实 30 天 / 500 条保留策略。
9. **运行态只在内存**。进程重启后 `running` 会回到 `idle`；接线后需要在启动时按 `scheduled_tasks.state` 做一次状态校正。
10. **缓冲不落盘的代价**。P1 接受重启丢缓冲，但必须每次启动对「声明了 buffer 的任务」记一次 `buffer.lost_on_restart`，避免数据静默消失。

## 2. crate 结构与公开 API

### 2.1 模块

| 文件 | 职责 |
| --- | --- |
| `src/model.rs` | 任务模型、字段级校验、生命期/运行态状态机、补丁与过滤 |
| `src/buffer.rs` | 单任务内存缓冲、三种溢出、四种回执、水位与计量、告警信号 |
| `src/schedule.rs` | cron / interval 求值、抖动、本地时区与 DST 处理 |
| `src/clock.rs` | `Clock` 抽象、`SystemClock`、`ManualClock` |
| `src/exec.rs` | 执行体 trait、票据、批次、回执、错误分类、运行记录 |
| `src/scheduler/{mod,engine,tick,complete}.rs` | 调度状态机、tick 出票、结算、配额与降级、审计 |
| `src/store.rs` | `TaskStore` 抽象 + 内存实现 |
| `src/audit.rs` | 审计动作/主体/结果/事件结构 |
| `src/error.rs` | `TaskError` |

### 2.2 模型

- `TaskId`：`[A-Za-z0-9._:-]{1,96}`。
- `TaskKind`：`Builtin { name }` / `Plugin { id, method }`；字符串形式 `builtin:<name>`、`plugin:<id>:<method>`；`plugin` 方法禁止 `scheduler`、`task.*`、`buffer.*`（自调防线）。
- `TaskSource`：`Site / Docker / Plugin / System`，字符串形式 `site:<x>`、`docker:<x>`、`plugin:<id>`、`system`。
- `Schedule`：`Cron { expr, tz, jitter_secs }` / `Interval { secs, align }`；interval 最小 5s，jitter 0–600s。
- `TaskSpec`：`enabled / payload(≤4 KiB) / timeout(1–600s，默认 30) / retry / concurrency / missed / buffer / created_by / created_at / updated_at`。
  - `retry.max ≤ 10`，表示**额外重试次数**；`missed=all` 仅允许内置任务且 `retry.max=0`。
- `Task`：`spec + state(active/blocked/disabled_by_system) + blocked_reason + last_run`。
- `TaskState`：`idle / queued / running / blocked / failed / disabled`，带合法迁移表。

### 2.3 缓冲

```rust
Buffer::new(cfg: BufferConfig, aggregate_rule: Option<AggregateRule>) -> Self
Buffer::push(&mut self, at: i64, data: Value, now: i64) -> PushReport
Buffer::snapshot(&mut self, max_batch_bytes: usize) -> Snapshot
Buffer::commit(&mut self, snapshot_id: u64, verdict: Option<Verdict>, now: i64)
    -> Result<CommitOutcome, BufferError>
Buffer::stat(&self) -> BufferStat
Buffer::estimate_bytes(data: &Value) -> usize   // 序列化字节 + 32 B/点
```

- 单点上限 64 KiB；单任务容量默认 4 MiB、上限 16 MiB；单次批次按 `max_batch_bytes`（默认 512 KiB）最旧优先截断。
- 溢出 `drop_oldest / aggregate / reject`；`aggregate` 无规则时降级为 `drop_oldest`。
- 高水位 80%（每 10 分钟最多一次）、`overflow`、`recovered`、`point_too_large` 以 `BufferSignal` 返回。
- `commit` 先校验 `snapshot_id` 与水位，再变更缓冲；校验失败保留 pending，缓冲一字节不动。

### 2.4 执行体与票据

```rust
pub trait Executor {
    fn sample(&mut self, ctx: &SampleContext) -> Result<Option<Value>, ExecError>;
    fn execute(&mut self, ctx: &RunContext, batch: &Batch) -> Result<ExecOutput, ExecError>;
}
```

- `RunContext` 带 `run_id / task_id / kind / source / trigger / attempt / started_at / snapshot_id / missed_count / payload / cancelled`。
- `Verdict`：`Persist { persisted_upto }`、`Keep`、`Discard`、`Partial { persisted_upto }`；`None` 等价 `Keep`。
- `ErrorClass`：`spawn / timeout / unavailable / invalid_params / executor_failed / protocol / cancelled`，前三种为瞬时错误。
- `RunRecord`：开始/结束/耗时/结果/错误类与详情/`request_id`/`consumed_upto`/`output_bytes`/`missed_count`。

### 2.5 调度器

```rust
Scheduler::in_memory(cfg, clock) -> Result<Scheduler, TaskError>
Scheduler::new(store, cfg, clock) -> Result<Scheduler<S>, TaskError>

register(spec, now, clock) -> Result<Task, TaskError>   // (kind, source) 幂等 upsert
update(id, patch, now, clock) -> Result<Task, TaskError>
set_enabled(id, enabled, now, clock) -> Result<Task, TaskError>
delete(id, now) -> Result<(), TaskError>
push(id, value, now) -> Result<PushReport, TaskError>
tick(clock, gate) -> TickReport { runs, samples, records, audits }
run_now(id, actor, now, gate) -> Result<RunTicket, TaskError>
finish(run_id, Result<ExecOutput, ExecError>, now) -> Result<FinishOutcome, TaskError>
timeout(run_id, now) -> Result<RunRecord, TaskError>
cancel(id) -> bool
apply_sample(ticket, Result<Option<Value>, ExecError>, now) -> Result<Option<PushReport>, TaskError>
```

只读视图：`list / get / history / audits / task_state / sample_failures / is_degraded / global_bytes / plugin_bytes / buffer_stat`。

`PluginGate` 抽象插件可用性（`Ready / Disabled / NotInstalled / ApiMismatch`），生产实现由接线层基于 Supervisor 提供。

## 3. 与契约的差异

| # | 契约 | 本轮实现 | 说明 |
| --- | --- | --- | --- |
| D1 | 内核内置 1s `tokio::time::interval` 循环 | 只提供 `tick` 原语，由上层驱动 | 不引 tokio；便于注入时间做演算测试；1s 节拍由接线层保证 |
| D2 | `Scheduler` trait（`&self` + `RunHandle`） | `Scheduler<S>` 结构体（`&mut self` + `RunTicket` 两段式） | 运行态与缓冲都在内存，必须可变；出票/结算避免同步阻塞 |
| D3 | `scheduled_tasks / task_runs / task_state_changes` 三张表 | 前两张已落 SQLite（schema v10）；状态变化并入审计 | 适配器在 `crates/app/src/tasks/`；不单独建 `task_state_changes` |
| D4 | `history(id, page)` 分页 | `history(id, limit)` 倒序 | 分页由 Web/仓储层在 SQL 上做 |
| D5 | `push` 返回 `Result<(), TaskError>` | 返回 `PushReport`（含 `outcome / signals / net_bytes`） | 让调用方知道拒收原因与丢点计量 |
| D6 | 插件按需 ensure / 健康等待 / 熔断 / `task_pinned` | `PluginGate` 只返回状态；ensure/health 在执行体适配层 | 复用 `Supervisor` 的职责不搬进纯逻辑 crate |
| D7 | 插件只能创建 `plugin:<self>:`、`source` 由内核注入、每插件 ≤20 条、推送限速 100 点/秒 | 前三条已实现；推送限速在能力面按任务滚动窗口实现 | `scheduler` 能力面强制 id 前缀 / source / 配额；`buffer.push` 只对 `scheduler:manage` 且本人任务开放，每任务每秒 100 点；采样执行链路仍由插件自行驱动 |
| D8 | `last_error` 作为任务字段展示 | 落在 `RunRecord.error_class/error_detail/request_id`；`Task.last_run` 只保留结果摘要 | 避免任务行频繁写；失败详情走执行历史 |
| D9 | 全局「超限」的单一阈值 | 软限（默认 64 MiB）触发降级；硬限（默认 128 MiB）先腾挪再拒收 | 契约表格与正文对「降级/超限」表述不一致，按两者拆分 |
| D10 | 单插件 16 MiB / 64 MiB | 16 MiB 为拒收配额；64 MiB 仅配置校验上限 | 同上，契约未区分运营配额与配置上限 |
| D11 | `aggregate` 按 `payload.aggregate` 合并任意点 | 仅合并数值字段（`sum/last/max/min`），非数值窗口降级为丢最旧 | 避免对结构不同的点做隐式语义猜测 |
| D12 | 停机/崩溃恢复与状态校正 | 缓冲不落盘；`running` 只在内存 | 库里无运行态列，重启天然回 `idle`；启动按声明写 `buffer.lost_on_restart` |
| D13 | `delete` 无时间参数 | `delete(id, now)` | 审计需要准确时间戳，补一个 `now` |

## 4. 为接 SQLite / Web 预留的 trait 边界

### 4.1 持久化：`TaskStore`

```rust
pub trait TaskStore {
    fn list_tasks(&self) -> Vec<Task>;
    fn get_task(&self, id: &str) -> Option<Task>;
    fn put_task(&mut self, task: Task) -> Result<(), TaskError>;
    fn delete_task(&mut self, id: &str) -> Result<Option<Task>, TaskError>;
    fn append_run(&mut self, run: RunRecord) -> Result<(), TaskError>;
    fn list_runs(&self, task_id: &str, limit: usize) -> Vec<RunRecord>;
    fn append_audit(&mut self, event: AuditEvent) -> Result<(), TaskError>;
    fn list_audits(&self, limit: usize) -> Vec<AuditEvent>;
}
```

映射建议：

| 结构 | 表 | 字段 |
| --- | --- | --- |
| `TaskSpec` | `scheduled_tasks` | `schedule_json / payload_json / retry_json / buffer_json` 直接序列化；`state / blocked_reason / last_run_json` 跟 `Task` 走 |
| `RunRecord` | `task_runs` | 一一对应；`consumed_upto` 建议加列 |
| `AuditEvent` | `audit` | `action = action_str()`，`actor = as_string()`，`target / outcome / detail` |

约束：`skiff-sched` **不反向依赖** `store`。SQLite 适配器建议放在 `crates/core`（已同时依赖 store 与 sched），或在 `crates/store` 中新增 `sched_store.rs` 并让 store 依赖 sched——前者不会把调度语义漏进存储层，推荐前者。

### 4.2 执行体适配：`Executor`

- 内置任务：在 `crates/core` 实现 `Executor`，直接调用 fs/backup 等能力。
- 插件任务：把 `execute` 适配为 `Supervisor::ensure + health(≤5s) + interop:call`；失败映射：
  - 拉起失败 → `ErrorClass::Spawn`、`ErrorPhase::Ensure`
  - 健康等待超时 → `Spawn` / `Health`
  - RPC 超时 → 由调度层 `timeout()` 记录 `Timeout`；RPC 返回错误 → `ExecutorFailed/InvalidParams`
  - 回执缺字段/越界 → `Protocol`
- 同步 trait 意味着长调用必须放到阻塞池（`tokio::task::spawn_blocking`）或独立执行线程；`tick` 循环只做出票与结算。

### 4.3 插件可用性：`PluginGate`

由 `crates/core` 基于 Supervisor 实现：已安装/已启用/manifest API 兼容 → `Ready`；否则返回对应 blocked 原因。本 crate 只在状态变化时写一次 `task.blocked` 审计。

### 4.4 Web 管理面

- 路由与模板不在本 crate；需要的只读数据已全部暴露：`list / get / history / audits / buffer_stat / task_state / global_bytes`。
- 写操作对应 `register/update/set_enabled/delete/run_now`；权限矩阵（viewer/operator/admin）与 CSRF 在 Web 层实现。
- `run_now` 用 `AuditActor` 区分管理员/插件/系统，审计由 scheduler 内部写 `task.trigger`。

## 5. 后续接线顺序

1. **表结构（最终 schema v10，设计稿曾记 v8）**：由当前负责 `crates/store/src/db.rs` 的会话落地 `scheduled_tasks` / `task_runs` 与索引；本 crate 不改。
2. **仓储适配器**：实现 `TaskStore`（建议放 `crates/core` 的适配模块），补齐启动加载、状态校正、`buffer.lost_on_restart`、保留清理。
3. **tick 装配**：在 `crates/core/src/server.rs` 起 1s 循环（与 30s 巡检分离）：`tick → 对每个 RunTicket spawn_blocking 执行 → finish/timeout → 批量写 run/audit`。
4. **执行体与插件门**：实现内置 `Executor`，再把插件 `sample/execute` 适配到 Supervisor + interop；接通 `PluginGate`。
5. **内置任务**：`site-backup`、`db-vacuum`（P1），`cert-renew` 等只注册禁用占位。
6. **Web/UI**：任务列表/详情/历史/手动触发/启停；viewer 只读、Admin + CSRF 写；最后移除 manifest `cron` 解析与 `run_cron`。
7. **插件迁移**：`cron` 降为 UI、`monitor`/`guard` 注册任务；此步必须在上面的内核链路验收通过后做。

> 执行结果（2026-11-06）：1–6 已完成；第 7 步只完成 `cron`（纯管理 UI）。
> 执行结果（2026-11-08）：第 7 步完成——`monitor` / `guard` 迁移到任务模型，
> `run_cron` 与 manifest `cron` 执行路径已删除（见 §8.6）。

## 6. 已知风险

- **执行体晚到**：超时后插件仍可能完成并返回；接线层必须以 `run_id` 丢弃晚到结果，不能只看任务 id。
- **单飞只在内存**：崩溃重启后 `running` 状态需要启动校正，否则任务会长期处于「运行中」。
- **内存估算偏乐观**：计量按 `serde_json` 字节 + 32 B/点，未计 `VecDeque` 容量与分配器碎片；全局 128 MiB 是近似值，建议接线时留 10% 余量。
- **审计写入放大**：每次执行至少一条 run + 一条 audit；高频任务需批量提交，避免 SQLite 写锁成为瓶颈。
- **降级只在本进程**：`is_degraded` 是进程内状态，不做跨进程/跨机协调（契约本身也是单机模型）。
- **`aggregate` 语义有限**：仅数值字段可合并；结构化采样点（如容器列表）不适用，超限会退化为丢最旧。
- **DST 依赖宿主时区**：`Clock::to_local/local_to_epoch` 基于 `chrono::Local`；容器部署必须显式 `TZ`，否则 cron 结果随环境漂移。
- **全局软/硬限解释待产品确认**（见 §3 D9/D10）；若产品要求「达到 64 MiB 即腾挪拒收」，只需调整 `SchedulerConfig` 的默认值与判定顺序。

## 7. 本轮验证

```text
cargo fmt --all                                              # 通过
cargo build -p skiff-sched --locked                          # 通过
cargo test  -p skiff-sched --locked                          # 45 passed; 0 failed
cargo clippy -p skiff-sched --all-targets --locked -- -D warnings   # 通过
```

测试分布：`buffer` 15、`model` 8、`schedule` 4、`scheduler` 16、`store` 1、`clock` 1。

覆盖点：

- 缓冲容量与三种溢出（丢最旧 / 聚合 / 拒绝）、聚合无规则降级、单点 >64 KiB、批次截断、跨 tick 保留开关、高水位/恢复。
- 四种回执与未回执默认 `keep`、`persist` 水位删除、`partial` 部分删除、`discard` 全清、水位越界协议失败且缓冲不动、同一快照禁止重复结算。
- 单飞跳过、`queue_one` 单槽位、超时 + 60s 冷却、错过 `skip/once/all`（含 `max_catch_up` 与 `missed_count`）。
- 手动触发与忙碌拒绝、并发任务互不阻塞、禁用任务不调度与重新启用。
- 仅瞬时错误重试与退避、`attempt` 递增。
- 全局软限降级（暂停插件 reject 采样）与回落恢复、全局硬限对 `drop_oldest` 任务先行腾挪。
- 注入时间下的 cron 触发、本地时区换算、DST 跳变日跳过不存在的本地时刻。
- 时钟回拨告警与 >600s 暂停/恢复、插件 gate blocked 与恢复。
- `Executor` 两段式接口从票据到回执的完整往返。

## 8. 接线结果（2026-11-06）

### 8.1 落库（schema v10 → 当前 v11）

- `crates/store/src/db/tasks.rs`：`scheduled_tasks`（17 列）/ `task_runs`（14 列）。
  调度语义不落列：`schedule_json / payload_json / retry_json / buffer_json / last_run_json`
  整体序列化，`state / blocked_reason` 跟 `Task` 走，`concurrency / missed` 存枚举字符串。
- 索引：`source`、`enabled`、`task_runs(task_id, finished_at DESC)`、
  `task_runs(finished_at)`（保留清理）。v12 起**没有** `(kind, source)` 唯一索引：内置任务的
  幂等键在调度器内存按 `(kind, source)` 处理，插件任务的唯一键是 id 里的 `local_key`，
  同一 `(kind, source)` 允许挂多条。
- `PRAGMA user_version` 9 → 10，`SCHEMA_V10` 建表；`mark_tasks_loaded()` 保持空实现——
  运行态只在内存，重启后 `running` 直接回 `idle`，不需要状态校正列。

### 8.2 仓储与 tick 装配（`crates/app/src/tasks/`）

- **偏离建议位置**：适配器放 `crates/app` 而非 `crates/core`。`core` 是可执行 crate（无 lib），
  而 Web 与插件 UDS 都经 `AppState` 取任务服务；`app` 是唯一同时被两者依赖的装配层，
  同时避免 `skiff-store` 反向依赖 `skiff-sched`。
- `SqliteTaskStore` 实现 `TaskStore`；`TaskService` 持有 `Mutex<Scheduler<SqliteTaskStore>>`。
- `tick_once`：锁内只 `tick` + 落 records/audits + 收集票据；锁外
  `tokio::spawn(drive_run / drive_sample)` 执行。超时由 `timeout` 结算，晚到 `finish`
  按 `run_id` 拒绝；`retain_across_ticks=false` 的清空边界由 crate 的快照 tail 保证。
- 插件任务超时不丢弃执行体：`drive_run` 把执行体放进独立 task，超时只中断等待，
  同时把 `task_id -> run_id` 写入 `reentry_block`；新一轮调度命中即以
  `ErrorClass::ReentryBlocked` 结算失败（`sched.reentry_blocked`），执行体真正返回
  （回执到达或插件重启报错）后按同一 `run_id` 解除。内置任务维持「超时即丢执行体」。
- 启动：`Scheduler::new` 装载（声明缓冲的任务写 `buffer.lost_on_restart`）→
  `seed_builtins`（`builtin:db-vacuum`，`0 4 * * 0`）→ `seed_manifest_tasks`
  （按已安装插件的 manifest `[[task]]` 补种，已存在不覆盖；回收插件已卸载或声明已消失的
  `created_by=system:manifest` 任务）。
- 内置执行体：`site-backup`（`tar` 打包站点根到 `data_dir/backups/sites/<domain>`）、
  `db-vacuum`（`Db::backup_to` 到 `data_dir/backups/db`），同步实现经 `spawn_blocking`。
- 插件门：未安装 → `NotInstalled`、禁用 → `Disabled`、`api != "1.2"` → `ApiMismatch`、
  其余 `Ready`；不可用只写 `task.blocked` 审计，不产生失败运行记录。
- 插件执行：`BusyGuard` 标记执行中的插件，期间该插件回调 `scheduler` 一律 403（防重入）。
- 错误映射：`NotInstalled | CircuitOpen → Unavailable`、`Spawn → Spawn`、
  `Manifest | Store → Protocol`、`Unsupported | Ipc → ExecutorFailed`。

### 8.3 能力面与权限

- 路由 `/api/v1/capability/scheduler/call`（`skiff-wire::CAP_SCHEDULER_CALL`），
  SDK 暴露 `scheduler_call(method, params)`；方法覆盖 `task.list/get/history/register/update/delete/run`
  与 `buffer.push` / `buffer.stat`。`buffer.push` 需 `scheduler:manage`、`buffer.stat` 需
  `scheduler:read`，都只作用于本人任务；单点上限与三层配额由 `Scheduler::push` 校验，
  能力面另加每任务 100 点/秒限速。
- 插件只能看 / 管 `source = plugin:<self>`；新增 `scheduler:admin` 仅供内核指定 UI，
  可跨来源并可用 `target`。插件任务 id 固定 `plugin:<caller>:<local_key>`，
  `local_key` 1–64 位 `[A-Za-z0-9._-]`，每插件 ≤20 条，`payload` 必须对象并注入 `key`。
- Web：viewer 只读任务与历史；启停 / 立即执行 / 删除要 Admin + CSRF；内置任务不可删。
- **未接**：定时向插件索要采样点的执行链路仍只在进程内，未通过 UDS 暴露。

### 8.4 站点备份与 cron 插件

- 站点详情页新增 `#site-backup` 区块：开关直连内核 `site-backup` 任务
  （默认 `0 3 * * *`，payload `{domain}`），不跳计划任务页；间隔可选每天/每周一/每月 1 日，
  执行时间为本地 `HH:MM`；关闭只置 `enabled=false`，计划与运行历史保留。
- cron 插件删除 `tick` / `cron` 声明与自带计时器，改为纯管理 UI：
  `jobs.list/create/update/toggle/remove/run → task.*`、`targets → interop_catalog`；
  manifest `requires` 增加 `scheduler`，`[[permissions]] capability="scheduler"`
  覆盖 `read/manage/run/admin`；菜单元标签改「任务编辑器」，避免与内核「任务审计 → 计划任务」重名。
- **`manifest.cron` 已停用**：`run_cron` / `minute_index` / `plugin.cron_deprecated` 已从
  `crates/core/src/server.rs` 删除；`Manifest::cron` 仅保留解析兼容，内核不再读取。

### 8.5 门禁实测

```text
cargo fmt --all --check                                              # 通过
cargo clippy --workspace --all-targets --all-features --locked -- -D warnings   # 通过（--jobs 1）
cargo test   --workspace --locked                                   # 478 passed; 0 failed; 1 ignored
cargo fmt    --manifest-path plugins/Cargo.toml --all --check       # 通过
cargo clippy --manifest-path plugins/Cargo.toml --all-targets --locked -- -D warnings  # 通过
cargo test   --manifest-path plugins/Cargo.toml --locked            # 21 passed; 0 failed
```

> 注：Windows 开发机上并行 rustc 会偶发 `STATUS_STACK_BUFFER_OVERRUN`，
> 以 `CARGO_INCREMENTAL=0` + `--jobs 1` 复跑即稳定通过，与代码无关。

### 8.6 monitor / guard 迁移（2026-11-08）

- **声明**：`crates/pkgfmt/src/manifest/` 新增 `[[task]]`（`ManifestTask`），校验 key 唯一、
  `expr`/`interval_secs` 二选一、`sample_method` 与采样间隔配套、超时/容量/批次上限与保留入口；
  旧 `cron` 字段只解析不再读取。
- **种入**：`crates/app/src/tasks/seed.rs::seed_manifest_tasks` 在 `TaskService::open` 启动装配时执行，
  并在 Web 安装/升级成功后由 `TaskService::sync_manifest_tasks` 即时补种；卸载走
  `TaskService::drop_plugin_tasks` 回收 `source=plugin:<id>` 全部任务（CLI `plugin remove`
  在 `crates/core/src/commands/` 直连库删除同 source 行）。CLI 安装在运行中的内核里不触发
  同步，重启后由启动装配补齐。
- **升级刷新**（2026-11-09 补）：已存在任务不再 `continue`，而是用 `manifest_task_patch`
  比对声明与库内 spec，差异字段（`kind` / `schedule` / `payload` / `timeout_secs` / `buffer`）
  走 `Scheduler::update`；`enabled`、`created_by`、`created_at`、`last_run`、`state` 与
  `task_runs` 历史一律保留（不做删了重建）。manifest 撤掉的声明任务按 `created_by =
  "system:manifest"` 回收。
- **授权补齐**（2026-11-09 补，2026-11-10 扩对象 hint）：`crates/plugin/src/install.rs` 升级时先按新声明过滤既有
  grants（未声明的 perm 清除），再只在「相对已装 manifest 新声明的 perm」上补授——
  不翻案用户当初拒绝过的项，旧 manifest 不可解析时保守不补。对象授权同口径：`resource_hints`
  与 `[interop].consumes` 派生的 `plugin:<id>` 只补新增项，只增不减（移除 hint 不回收）。
  只读动词且无新增对象授权仅记 `info`；命中敏感动词（写/删除/执行类，`is_sensitive_perm`）
  或任何新增对象授权时记 `warn` 与审计 `plugin.grant_upgrade`，detail 为
  `升级补授授权: {全部新增项}；来源: {manifest 新声明 / resource_hints/[interop]}；版本 {from} → {to}（敏感: {敏感动词}）`。
- **monitor**：任务 `plugin:com.skiff.monitor:sample`（kind `plugin:com.skiff.monitor:execute`，
  source `plugin:com.skiff.monitor`，`sample_interval=60s`、`schedule=*/5`、缓冲 4 MiB / 批 512 KiB）。
  插件只留 `sample`（返回点、更新 `prev.json` 基线）、`execute`（批次**追加** `samples.jsonl`，
  超 480 行压缩为 240 行，回 `persist`）
  与只读 `snapshot/history/config`；`tick` 已删除。
- **guard**：任务 `plugin:com.skiff.guard:reconcile`（每分钟），执行体返回无 `verdict` 的
  `ExecOutput`（等价 `keep`），摘要进 `detail`；`tick` 与 UI「立即巡检」已删除，UI 只读。
- **单路径证据**：`run_cron` 已删除；两插件启动日志打印 `[plugin:<id>:<key>] 巡检/采样由内核调度器驱动`；
  monitor `snapshot`、guard `status` 返回 `scheduler.driver = "kernel"` 与 `task_id`。
- **未做**：`task_pinned`（60s 采样小于 300s 回收阈值，当前不影响常驻）；guard 的 docker events
  实时主链路（P2，无 events 能力面）。

### 8.7 内置任务的命令动作走 exec 作业（2026-11-16）

- **为什么**：站点备份原来用 `tar` crate 在进程内打包——内核自己在做文件 IO，既没有作业、
  没有过程日志，超时也只能「放弃等待、进程继续跑」。这与「`exec` / `fs` 是唯一入口，
  所有操作都要经过、都有记录」的约定冲突：计划任务是内核的动作，不是例外。
- **分工**：**有外部命令**的内置任务（`site-backup` → `tar`）提交 `host.exec` 作业，
  命令经 `skiff_host` 跑；**没有命令可跑**的内置任务留在进程内——
  `db-vacuum`（SQLite `backup_to`）、`audit-prune`（SQL 删除）是库内事务，
  `trash-prune` 走内核 `AdminFs`（fs 原语，已有 `fs.remove` 审计）。判据是
  「这件事有没有一个可执行文件」，不是「任务是不是内置的」。
- **代码**：执行体 `run_exec_job` / `handle_channel_failure` / `truncate` 从
  `crates/core/src/kernel/exec.rs` 迁到 `crates/app/src/host.rs`，成为
  `drive_exec_job` / `clip_text`——插件 `exec` 路由与计划任务共用同一份；
  新增 `KernelExec::run(&Db, &JobService)`（提交 + 审计 + 执行 + 读回终态）与
  `AppState::exec_kernel`。`TaskService` 改为持有 `Arc<JobService>`（`AppState.jobs`
  同步改 `Arc`），不再各自 new 一份——作业路由缓存与重启收尾必须只有一份。
- **作业口径**：`target_type=host`、`target_id=<任务 id>`（同任务串行、跨任务不阻塞）、
  `created_by=system`、`params.origin="sched"`；审计 `actor=system` / `source=sched` /
  `action=exec.run`，detail 带 `bin`、`risk`、`job`、`argv`、`timeout`、`origin`、`target`。
- **语义变化**：任务规格 `timeout_secs` 现在是作业与通道的超时——超时即
  `systemctl stop` 瞬态单元，不再只是「内核不等了」；站点备份默认上限由 30s 提到
  600s（`SITE_BACKUP_TIMEOUT_SECS`），否则真实站点必然超时。
- **目录侧**：备份目录改走 `AdminFs::ensure_dir_kernel`（逐级建、每级留 `fs.mkdir` 审计），
  `crates/app` 不再依赖 `tar` crate；`xtask check` 的内核文件写基线 141 → 140。
- **验证**：`cargo fmt --all --check`、`clippy -D warnings`（app/core/web）通过；
  `skiff-app` 353、`skiff-web` 87 + 203、`skiff --bins` 53、`skiff-host` 6、`skiff-model` 44。
  **未上机验收**：`tar` 的真实打包与单元清理只在 Linux 跑得到；开发机上验证的是
  「作业成对出现 / 缺 `tar` 时提交前就拒」两条分支。

