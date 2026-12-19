//! 插件 Supervisor：拉起 / 健康检查 / 空闲回收 / 崩溃退避与熔断 / 降权 / 沙箱边界。
//!
//! 进程表、拉起门、熔断与生命周期编排在本文件；进程拉起与沙箱细节在
//! [`spawn`]，子进程输出采集在 [`output`]。
//!
//! **未实现的沙箱能力**（landlock / cgroups v2 / nftables 出网收口）见 crate 文档；
//! 本模块只承诺「独立 UID + 文件权限 + 资源上限」这一层。

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};

use skiff_store::{Db, PluginRecord};
use tokio::sync::Mutex;
use tracing::{debug, info};

use self::output::PluginOutput;

/// 插件子进程输出采集（stderr 尾部环形缓冲 + 限速转出）。
///
/// 插件 stdout/stderr 若直连 `/dev/null`，启动横幅、panic 与初始化失败原因在
/// `journalctl -u skiff` 里全部丢失；若把原始字节直接拼进内核 stdout，多插件输出
/// 会互相穿插并绕开日志框架。
#[cfg_attr(not(any(unix, test)), allow(dead_code))]
mod output;

/// 插件进程拉起：环境/目录准备、降权与沙箱 pre_exec、健康检查判定。
mod spawn;

use crate::install::manifest_of;
#[cfg(unix)]
use crate::install::plugin_uid;
use crate::ipc;

#[derive(Debug, Clone)]
pub struct SupervisorConfig {
    /// `/run/skiff`
    pub run_root: PathBuf,
    /// `/www/skiff`（SKIFF_DATA_DIR）
    pub data_root: PathBuf,
    pub kernel_socket: PathBuf,
    pub health_timeout: Duration,
    pub allow_reduced_sandbox: bool,
}

impl SupervisorConfig {
    pub fn new(data_root: impl Into<PathBuf>, run_root: impl Into<PathBuf>) -> Self {
        let run_root = run_root.into();
        Self {
            kernel_socket: run_root.join("kernel.sock"),
            run_root,
            data_root: data_root.into(),
            health_timeout: Duration::from_secs(5),
            allow_reduced_sandbox: false,
        }
    }
}

#[derive(Debug, thiserror::Error)]
pub enum SupervisorError {
    #[error("插件未安装: {0}")]
    NotInstalled(String),
    #[error("平台不支持: {0}")]
    Unsupported(String),
    #[error("拉起失败: {0}")]
    Spawn(String),
    #[error("熔断中（连续失败 {0} 次）")]
    CircuitOpen(u32),
    #[error("manifest 非法: {0}")]
    Manifest(String),
    #[error("IPC: {0}")]
    Ipc(#[from] ipc::IpcError),
    #[error("存储: {0}")]
    Store(#[from] skiff_store::StoreError),
}

struct Running {
    child: ChildGuard,
    socket: PathBuf,
    token: String,
    last_used: Instant,
    /// 正在处理中的 RPC 数。`last_used` 只在请求**开始前**刷新，长 RPC 期间
    /// 它不会前进；空闲回收必须同时看这里，否则超过 `idle_timeout_sec` 的
    /// 长作业（如 `apt-get install`）会在轮询途中被 SIGTERM 杀掉。
    inflight: Arc<AtomicUsize>,
    /// 本次运行的输出采集状态（stderr 尾巴 + 计数）。
    output: Arc<PluginOutput>,
    /// stdout/stderr 的读取任务；进程退出后应尽快收尾。
    pumps: Vec<tokio::task::JoinHandle<()>>,
}

impl Running {
    /// 仅 unix 拉起路径与测试会构造 `Running`。
    #[cfg(any(unix, test))]
    fn new(
        child: ChildGuard,
        socket: PathBuf,
        token: String,
        output: Arc<PluginOutput>,
        pumps: Vec<tokio::task::JoinHandle<()>>,
    ) -> Self {
        Self {
            child,
            socket,
            token,
            last_used: Instant::now(),
            inflight: Arc::new(AtomicUsize::new(0)),
            output,
            pumps,
        }
    }
}

/// 在途 RPC 计数守卫：进入 `Supervisor::call` 时 +1，返回/panic/取消时 -1。
struct InflightGuard(Arc<AtomicUsize>);

impl InflightGuard {
    fn new(counter: Arc<AtomicUsize>) -> Self {
        counter.fetch_add(1, Ordering::AcqRel);
        Self(counter)
    }
}

impl Drop for InflightGuard {
    fn drop(&mut self) {
        self.0.fetch_sub(1, Ordering::AcqRel);
    }
}

/// 子进程所有权：`tokio::process::Child` 被丢弃时**不会**杀进程。
///
/// 只要 `Running` 不是经 `terminate` 正常结束就被丢弃（重复插入覆盖、`ensure` 的调用方
/// future 在拉起中途被取消），子进程就失去归属、永久泄漏。Drop 里补一刀 SIGKILL，
/// 保证无主孤儿子进程被立即回收；对已经退出的进程再调 `start_kill` 是无害的。
struct ChildGuard(Option<tokio::process::Child>);

impl std::ops::Deref for ChildGuard {
    type Target = tokio::process::Child;
    fn deref(&self) -> &Self::Target {
        self.0.as_ref().expect("ChildGuard 只在 Drop 中取走进程")
    }
}

impl std::ops::DerefMut for ChildGuard {
    fn deref_mut(&mut self) -> &mut Self::Target {
        self.0.as_mut().expect("ChildGuard 只在 Drop 中取走进程")
    }
}

impl Drop for ChildGuard {
    fn drop(&mut self) {
        if let Some(mut child) = self.0.take() {
            let _ = child.start_kill();
        }
    }
}

#[derive(Default)]
struct Failure {
    count: u32,
    blocked_until: Option<Instant>,
}

/// 连续失败达到该次数进入熔断（插件状态标 `error`）。
const CIRCUIT_THRESHOLD: u32 = 3;
/// 熔断冷却时间：到期后放行一次试探（半开），试探失败重新计时。
const CIRCUIT_COOLDOWN: Duration = Duration::from_secs(60);

/// 内核代管配置的漂移指纹：spawn 应用成功时记录，看门狗据此发现另一进程
/// （CLI `plugin config set`）改了配置。只对 `exec_replace` 插件生效。
fn config_hash(entries: &[(String, String, bool)]) -> u64 {
    use std::hash::Hasher;
    let mut hasher = std::collections::hash_map::DefaultHasher::new();
    for (k, v, secret) in entries {
        hasher.write(k.as_bytes());
        hasher.write_u8(0);
        hasher.write(v.as_bytes());
        hasher.write_u8(u8::from(*secret));
    }
    hasher.finish()
}

pub struct Supervisor {
    cfg: SupervisorConfig,
    db: Arc<Db>,
    running: Mutex<HashMap<String, Running>>,
    failures: Mutex<HashMap<String, Failure>>,
    /// 按插件 id 的 spawn 门：同一插件的拉起必须串行，否则并发 `ensure` 各起一个进程。
    spawn_gates: Mutex<HashMap<String, Arc<Mutex<()>>>>,
    /// 按插件 id 的输出采集状态；跨插件重启保留，用于冻结上一次 stderr 尾巴。
    outputs: Mutex<HashMap<String, Arc<PluginOutput>>>,
    /// 各插件进程当前应用的内核代管配置指纹（spawn 成功时记录）。
    applied_config: Mutex<HashMap<String, u64>>,
}

impl Supervisor {
    pub fn new(cfg: SupervisorConfig, db: Arc<Db>) -> Self {
        Self {
            cfg,
            db,
            running: Mutex::new(HashMap::new()),
            failures: Mutex::new(HashMap::new()),
            spawn_gates: Mutex::new(HashMap::new()),
            outputs: Mutex::new(HashMap::new()),
            applied_config: Mutex::new(HashMap::new()),
        }
    }

    pub fn config(&self) -> &SupervisorConfig {
        &self.cfg
    }

    /// 取（必要时创建）该插件的输出采集状态。
    #[cfg(unix)]
    async fn plugin_output(&self, id: &str) -> Arc<PluginOutput> {
        self.outputs
            .lock()
            .await
            .entry(id.to_string())
            .or_default()
            .clone()
    }

    /// 上一次运行结束时的 stderr 尾巴（崩溃诊断用；新运行不会覆盖它）。
    pub async fn last_exit_output(&self, id: &str) -> Option<String> {
        self.outputs
            .lock()
            .await
            .get(id)
            .and_then(|out| out.last_exit())
    }

    /// 插件身份令牌（kernel.sock 侧校验 UID ↔ 插件 id 与 token，§4.2）。
    pub async fn token_of(&self, id: &str) -> Option<String> {
        self.running.lock().await.get(id).map(|r| r.token.clone())
    }

    pub async fn is_running(&self, id: &str) -> bool {
        self.running.lock().await.contains_key(id)
    }

    /// 清空拉起失败熔断。显式启用或配置漂移后调用：用户修正配置/重新启用
    /// 应当获得一次新的拉起机会，而不是被上一次的失败计数永久挡住。
    pub async fn reset_failures(&self, id: &str) {
        self.failures.lock().await.remove(id);
    }

    /// 记录「最近一次尝试/应用的内核代管配置指纹」。
    ///
    /// 成功拉起时是已应用值；拉起失败时也记下尝试值，这样后续 `plugin config`
    /// 改配置时看门狗仍能识别漂移，重置熔断并重试。
    async fn remember_config(&self, id: &str) {
        let Some(hash) = self.db.plugin_config(id).ok().map(|c| config_hash(&c)) else {
            return;
        };
        self.applied_config
            .lock()
            .await
            .insert(id.to_string(), hash);
    }

    /// 插件自己的 socket：`/run/skiff/plugins/{id}/plugin.sock`。
    ///
    /// 只在一处定义——SDK 侧绑定的是 Supervisor 通过 `SKIFF_PLUGIN_SOCKET`
    /// 传进去的同一个路径，两边各拼一次就会出现「进程起来了但探不到」。
    pub fn socket_path(&self, id: &str) -> PathBuf {
        self.cfg
            .run_root
            .join("plugins")
            .join(id)
            .join("plugin.sock")
    }

    /// 确保插件已拉起，返回 socket 路径。
    pub async fn ensure(&self, rec: &PluginRecord) -> Result<PathBuf, SupervisorError> {
        self.ensure_spawned(rec, || async {
            let manifest =
                manifest_of(rec).map_err(|e| SupervisorError::Manifest(e.to_string()))?;
            self.spawn(rec, &manifest).await
        })
        .await
    }

    /// `ensure` 的可注入版本：`spawn` 只在确实需要拉起时调用一次（测试可传计数替身）。
    ///
    /// 「快路径复查 → 取门 → 门内复查」三道关，保证同一插件同一时刻只有一个进程在拉起；
    /// 已在跑的直接复用。没有这层门时，并发 `ensure` 会在锁外各 spawn 一个进程，
    /// 后被插入 `running` 的那份覆盖先前那份、先前进程无人回收（2026-11-06 测试机
    /// 反复出现同一插件多个 pid、进程泄漏）。
    async fn ensure_spawned<F, Fut>(
        &self,
        rec: &PluginRecord,
        spawn: F,
    ) -> Result<PathBuf, SupervisorError>
    where
        F: FnOnce() -> Fut,
        Fut: std::future::Future<Output = Result<Running, SupervisorError>>,
    {
        self.reap_exited(&rec.id).await;
        {
            let mut running = self.running.lock().await;
            if let Some(r) = running.get_mut(&rec.id) {
                r.last_used = Instant::now();
                return Ok(r.socket.clone());
            }
        }

        let gate = self.spawn_gate(&rec.id).await;
        let _gate = gate.lock().await;

        // 等门期间别人可能已经拉起：直接复用，不要新起。
        {
            let mut running = self.running.lock().await;
            if let Some(r) = running.get_mut(&rec.id) {
                r.last_used = Instant::now();
                return Ok(r.socket.clone());
            }
        }

        {
            // 冷却窗口内直接拒绝；窗口到期后放行一次试探（半开），
            // 由下方 spawn 结果决定恢复还是重新计时——不能永久锁死。
            let failures = self.failures.lock().await;
            if let Some(f) = failures.get(&rec.id) {
                if let Some(until) = f.blocked_until {
                    if Instant::now() < until {
                        return Err(SupervisorError::CircuitOpen(f.count));
                    }
                }
            }
        }

        match spawn().await {
            Ok(r) => {
                let socket = r.socket.clone();
                {
                    let mut running = self.running.lock().await;
                    running.insert(rec.id.clone(), r);
                }
                // 异步锁先释放再写库：`set_plugin_status` 是同步 SQLite，
                // 持着 `running` 锁做磁盘 I/O 会拖住所有插件启动/查询（§15）。
                self.failures.lock().await.remove(&rec.id);
                self.remember_config(&rec.id).await;
                // 进程已经拉起：状态回写失败不能反过来让调用方以为启动失败，
                // 否则会重试/误判，而实际进程已在跑。记日志后照常返回 socket。
                if let Err(e) = self.db.set_plugin_status(&rec.id, "running", "") {
                    tracing::warn!(plugin = %rec.id, error = %e, "插件状态回写失败（进程已运行）");
                }
                Ok(socket)
            }
            Err(e) => {
                let mut failures = self.failures.lock().await;
                let f = failures.entry(rec.id.clone()).or_default();
                f.count += 1;
                let backoff = match f.count {
                    1 => Duration::from_millis(500),
                    2 => Duration::from_secs(2),
                    _ => CIRCUIT_COOLDOWN,
                };
                f.blocked_until = Some(Instant::now() + backoff);
                let count = f.count;
                drop(failures);
                self.remember_config(&rec.id).await;
                let detail = format!("拉起失败（第 {count} 次）：{e}");
                let status = if count >= CIRCUIT_THRESHOLD {
                    "error"
                } else {
                    "degraded"
                };
                let _ = self.db.set_plugin_status(&rec.id, status, &detail);
                let _ = self
                    .db
                    .audit("system", "local", "plugin.spawn", &rec.id, "fail", &detail);
                Err(e)
            }
        }
    }

    /// 摘掉已经退出的运行态（外部 kill、插件自崩）。
    ///
    /// `ensure` 原先只按 `running` 里有没有条目判断“是否在跑”，外部杀掉子进程后
    /// 下一个 RPC 会一直连死 socket（Connection refused）：既不复活，也不把崩溃前的
    /// stderr 转出。复用前先 `try_wait`，已退出就摘掉条目；尾巴留在共享的
    /// `PluginOutput` 里，由下一次 `spawn` 的 `begin_run` 冻结并写进日志。
    async fn reap_exited(&self, id: &str) {
        let dead = {
            let mut running = self.running.lock().await;
            let exited = running
                .get_mut(id)
                .is_some_and(|r| matches!(r.child.try_wait(), Ok(Some(_))));
            if exited {
                running.remove(id)
            } else {
                None
            }
        };
        if let Some(mut r) = dead {
            // 进程已退出，读端很快 EOF；先收尾读取任务，保证尾巴完整。
            output::drain_pumps(&mut r.pumps).await;
            let tail = r.output.tail_text();
            let (emitted, suppressed) = r.output.stats();
            debug!(plugin = %id, emitted, suppressed, tail, "插件进程已退出，输出采集收尾");
            let _ = std::fs::remove_file(&r.socket);
            let _ = self.db.set_plugin_status(id, "installed", "");
        }
    }

    /// 取（必要时创建）该插件的 spawn 门。
    async fn spawn_gate(&self, id: &str) -> Arc<Mutex<()>> {
        let mut gates = self.spawn_gates.lock().await;
        gates
            .entry(id.to_string())
            .or_insert_with(|| Arc::new(Mutex::new(())))
            .clone()
    }

    /// 调用插件 RPC（自动拉起）。超时/错误不熔断进程本身，由 ensure 的失败计数负责。
    pub async fn call(
        &self,
        rec: &PluginRecord,
        method: &str,
        params: serde_json::Value,
    ) -> Result<serde_json::Value, SupervisorError> {
        let socket = self.ensure(rec).await?;
        // 在途保护必须在 `ensure` 之后立刻生效：`ensure` 已刷新 `last_used`，
        // 但真正耗时的是接下来的 RPC，期间不能只靠 `last_used` 判空闲。
        let inflight = match self.running.lock().await.get_mut(&rec.id) {
            Some(r) => {
                r.last_used = Instant::now();
                Arc::clone(&r.inflight)
            }
            // 极窄窗口内被外部停掉：不带计数继续调用，让本次 RPC 自然失败。
            None => Arc::new(AtomicUsize::new(0)),
        };
        let _guard = InflightGuard::new(inflight);
        Ok(ipc::rpc_call(&socket, method, params).await?)
    }

    pub async fn stop(&self, id: &str) {
        let Some(mut r) = self.running.lock().await.remove(id) else {
            return;
        };
        terminate(&mut r.child).await;
        // 进程退出后读端会收到 EOF；顺带把当前 stderr 尾巴留作诊断。
        output::drain_pumps(&mut r.pumps).await;
        let tail = r.output.take_tail();
        r.output.record_exit(&tail);
        let (emitted, suppressed) = r.output.stats();
        debug!(plugin = id, emitted, suppressed, "插件输出采集收尾");
        let _ = std::fs::remove_file(&r.socket);
        let _ = self.db.set_plugin_status(id, "installed", "");
        info!(plugin = id, "插件进程已停止");
    }

    pub async fn stop_all(&self) {
        let ids: Vec<String> = self.running.lock().await.keys().cloned().collect();
        for id in ids {
            self.stop(&id).await;
        }
    }

    /// 空闲回收（默认 300s，`resident` 除外）。由后台 tick 调用。
    pub async fn reap_idle(&self) {
        self.reap_idle_with(|_| false).await;
    }

    /// 带「外部忙碌」判定的空闲回收。
    ///
    /// `inflight` 只覆盖「内核还在等这条 RPC」的窗口；内核的 RPC 上限是 30s，
    /// 而 `host_exec_full` 之类的长作业会在内核放弃等待后继续在插件里轮询。
    /// 调用方（内核 tick）因此再传入一个忙碌判定——例如「该插件还有活跃的
    /// `host.exec` 作业」——这段时间同样不允许回收。
    pub async fn reap_idle_with<F>(&self, is_busy: F)
    where
        F: Fn(&str) -> bool,
    {
        let now = Instant::now();
        // 先只在锁内收集「确实空闲」的候选，外部忙碌判定放到锁外：
        // 它会查库（活跃作业），不应在持有进程表锁时执行，也只为候选付代价。
        let mut candidates = Vec::new();
        {
            let running = self.running.lock().await;
            for (id, r) in running.iter() {
                let Ok(Some(rec)) = self.db.plugin(id) else {
                    continue;
                };
                let Ok(manifest) = manifest_of(&rec) else {
                    continue;
                };
                if manifest.run == skiff_pkgfmt::manifest::RunMode::Resident {
                    continue;
                }
                // `last_used` 只在 RPC 开始前刷新；执行中的请求必须靠 inflight 挡住回收。
                if r.inflight.load(Ordering::Acquire) > 0 {
                    continue;
                }
                let idle = Duration::from_secs(manifest.idle_timeout_sec);
                if now.duration_since(r.last_used) >= idle {
                    candidates.push(id.clone());
                }
            }
        }
        let to_stop: Vec<String> = candidates.into_iter().filter(|id| !is_busy(id)).collect();
        for id in to_stop {
            self.stop(&id).await;
            let _ = self
                .db
                .audit("system", "local", "plugin.reap", &id, "ok", "idle timeout");
        }
    }

    /// 常驻插件看门狗：内核 tick 调用（`server.rs` 5s 一轮）。
    ///
    /// - enabled 且 `run = resident` 的插件不在跑 → `ensure`（M2 `exec_replace` 插件
    ///   没有 RPC 面，`call()` 永远不会拉起它，首次启动与崩溃自愈都靠这里）；
    /// - `exec_replace` 插件在跑但内核代管配置与进程应用的不一致（配置写入方是独立
    ///   CLI 进程，无法直接通知 supervisor）→ stop + ensure 让新配置生效；
    /// - disabled 的插件仍在跑 → stop（disable 同样只写库，不停进程；不做对称收敛
    ///   的话常驻插件会变成孤儿运行态，2026-12-01 真机验收发现）；
    /// - on-demand 插件照旧由 RPC 拉起 / idle 回收，这里不碰。
    ///
    /// 熔断语义与 `ensure` 一致：连续失败 3 次停在 error 态，看门狗不绕过熔断，
    /// 避免崩溃循环的插件被无限重拉。
    pub async fn ensure_residents_with<F>(&self, is_busy: F)
    where
        F: Fn(&str) -> bool,
    {
        let Ok(records) = self.db.list_plugins() else {
            return;
        };
        for rec in records {
            if !rec.enabled {
                self.reap_exited(&rec.id).await;
                let running = self.running.lock().await.contains_key(&rec.id);
                if running {
                    info!(plugin = %rec.id, "插件已停用，停止常驻进程");
                    self.stop(&rec.id).await;
                    let _ = self.db.audit(
                        "system",
                        "local",
                        "plugin.watchdog",
                        &rec.id,
                        "ok",
                        "disabled：看门狗收敛停掉常驻进程",
                    );
                }
                continue;
            }
            let Ok(manifest) = manifest_of(&rec) else {
                continue;
            };
            if manifest.run != skiff_pkgfmt::manifest::RunMode::Resident || is_busy(&rec.id) {
                continue;
            }

            self.reap_exited(&rec.id).await;
            let running = self.running.lock().await.contains_key(&rec.id);

            if manifest.exec_replace {
                let applied = self.applied_config.lock().await.get(&rec.id).copied();
                let current = self.db.plugin_config(&rec.id).ok().map(|c| config_hash(&c));
                let drifted = applied.is_some() && current.is_some() && applied != current;
                if drifted {
                    info!(plugin = %rec.id, "内核代管配置漂移，重启常驻插件使新配置生效");
                    if running {
                        self.stop(&rec.id).await;
                    }
                    // 配置已变化：清掉上一次的失败熔断，给新配置一次拉起机会。
                    self.reset_failures(&rec.id).await;
                    let _ = self.ensure(&rec).await;
                } else if !running {
                    let _ = self.ensure(&rec).await;
                }
            } else if !running {
                let _ = self.ensure(&rec).await;
            }
        }
    }
}

#[cfg(unix)]
async fn terminate(child: &mut tokio::process::Child) {
    if let Some(pid) = child.id() {
        // SAFETY: 向自己拉起的子进程发信号。
        unsafe {
            libc::kill(pid as i32, libc::SIGTERM);
        }
    }
    match tokio::time::timeout(Duration::from_secs(5), child.wait()).await {
        Ok(_) => {}
        Err(_) => {
            let _ = child.kill().await;
        }
    }
}

#[cfg(not(unix))]
async fn terminate(child: &mut tokio::process::Child) {
    let _ = child.kill().await;
}

/// 运行目录清理（重启即清 `run/`，§5.2）。
///
/// 重建后必须把属主还回去：`remove_dir_all` + `create_dir_all` 出来的是 root 0700，
/// 而插件是以独立 UID 跑的——不 chown 的话，重启一次插件就写不进自己的 run/，
/// 表现是「昨天还好，今天启动就报权限错」。
pub fn clean_run_dirs(data_root: &Path) {
    let plugins = data_root.join("plugins");
    let Ok(entries) = std::fs::read_dir(&plugins) else {
        return;
    };
    for e in entries.flatten() {
        let run = e.path().join("run");
        if !run.is_dir() {
            continue;
        }
        let _ = std::fs::remove_dir_all(&run);
        let _ = std::fs::create_dir_all(&run);
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let id = e.file_name().to_string_lossy().to_string();
            let uid = plugin_uid(&id);
            let _ = std::fs::set_permissions(&run, std::fs::Permissions::from_mode(0o700));
            if let Ok(c) = std::ffi::CString::new(run.to_string_lossy().as_bytes()) {
                // SAFETY: 合法 C 字符串；非 root 环境失败也无妨（那本来就没有降权）。
                unsafe { libc::chown(c.as_ptr(), uid, uid) };
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};

    fn rec(id: &str) -> PluginRecord {
        PluginRecord {
            id: id.into(),
            name: id.into(),
            version: "1.0.0".into(),
            api: "v1".into(),
            key_id: String::new(),
            manifest: "{}".into(),
            enabled: true,
            status: "installed".into(),
            status_detail: String::new(),
            active_version: "1.0.0".into(),
            installed_at: 0,
            grants: Vec::new(),
        }
    }

    fn supervisor(dir: &std::path::Path) -> Arc<Supervisor> {
        Arc::new(Supervisor::new(
            SupervisorConfig::new(dir, dir.join("run")),
            Arc::new(Db::open_in_memory().unwrap()),
        ))
    }

    /// 替身进程：真 child 只为验证所有权与回收，不依赖 Docker / 真插件。
    #[cfg(unix)]
    fn fake_child() -> ChildGuard {
        ChildGuard(Some(
            tokio::process::Command::new("sleep")
                .arg("60")
                .stdin(std::process::Stdio::null())
                .stdout(std::process::Stdio::null())
                .spawn()
                .expect("测试替身 sleep 拉起失败"),
        ))
    }

    #[cfg(windows)]
    fn fake_child() -> ChildGuard {
        ChildGuard(Some(
            tokio::process::Command::new("cmd")
                .args(["/C", "ping", "-n", "120", "127.0.0.1"])
                .stdin(std::process::Stdio::null())
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .spawn()
                .expect("测试替身 ping 拉起失败"),
        ))
    }

    /// 同一插件并发 ensure：只允许拉起一次，其余在门内复查后复用同一 socket。
    #[tokio::test]
    async fn concurrent_ensure_spawns_once() {
        let dir = tempfile::tempdir().unwrap();
        let sup = supervisor(dir.path());
        let r = rec("com.skiff.concurrent");
        let spawned = Arc::new(AtomicUsize::new(0));

        let mut tasks = Vec::new();
        for _ in 0..16 {
            let sup = sup.clone();
            let r = r.clone();
            let spawned = spawned.clone();
            tasks.push(tokio::spawn(async move {
                sup.ensure_spawned(&r, || {
                    spawned.fetch_add(1, Ordering::SeqCst);
                    async {
                        // 留出窗口，让其余调用都卡在门上，而不是走快路径
                        tokio::time::sleep(Duration::from_millis(50)).await;
                        Ok(Running::new(
                            fake_child(),
                            sup.socket_path(&r.id),
                            "test".into(),
                            Arc::new(PluginOutput::default()),
                            Vec::new(),
                        ))
                    }
                })
                .await
            }));
        }

        let mut sockets = Vec::new();
        for t in tasks {
            sockets.push(t.await.unwrap().unwrap());
        }

        assert_eq!(
            spawned.load(Ordering::SeqCst),
            1,
            "同一插件并发 ensure 只应拉起一个进程"
        );
        assert!(sockets.iter().all(|s| *s == sockets[0]));
        assert!(sup.is_running("com.skiff.concurrent").await);
    }

    /// 外部 kill 后 supervisor 仍持有旧条目：下一次 ensure 必须摘掉并重新拉起，
    /// 而不是把死 socket 直接交给调用方（否则 RPC 只会收到 Connection refused）。
    #[tokio::test]
    async fn ensure_respawns_after_child_exit() {
        let dir = tempfile::tempdir().unwrap();
        let sup = supervisor(dir.path());
        let r = rec("com.skiff.exited");

        let mut guard = exited_child();
        let _ = guard.wait().await;
        {
            let mut running = sup.running.lock().await;
            running.insert(
                r.id.clone(),
                Running::new(
                    guard,
                    sup.socket_path(&r.id),
                    "old".into(),
                    Arc::new(PluginOutput::default()),
                    Vec::new(),
                ),
            );
        }

        let spawned = Arc::new(AtomicUsize::new(0));
        let socket = sup
            .ensure_spawned(&r, || {
                spawned.fetch_add(1, Ordering::SeqCst);
                async {
                    Ok(Running::new(
                        live_child(),
                        sup.socket_path(&r.id),
                        "new".into(),
                        Arc::new(PluginOutput::default()),
                        Vec::new(),
                    ))
                }
            })
            .await
            .unwrap();

        assert_eq!(
            spawned.load(Ordering::SeqCst),
            1,
            "已退出的旧条目必须被摘掉并重新拉起"
        );
        assert_eq!(socket, sup.socket_path(&r.id));
        assert!(sup.is_running("com.skiff.exited").await);
    }

    /// 立即退出的替身进程：模拟被外部 kill 的子进程。
    #[cfg(unix)]
    fn exited_child() -> ChildGuard {
        ChildGuard(Some(
            tokio::process::Command::new("sh")
                .args(["-c", "exit 7"])
                .stdin(std::process::Stdio::null())
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .spawn()
                .expect("测试替身 sh 拉起失败"),
        ))
    }

    #[cfg(windows)]
    fn exited_child() -> ChildGuard {
        ChildGuard(Some(
            tokio::process::Command::new("cmd")
                .args(["/C", "exit 7"])
                .stdin(std::process::Stdio::null())
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .spawn()
                .expect("测试替身 cmd 拉起失败"),
        ))
    }

    /// 仍在运行的替身进程：Windows 下用 `timeout` 撑住，Unix 复用 `fake_child`。
    #[cfg(unix)]
    fn live_child() -> ChildGuard {
        fake_child()
    }

    #[cfg(windows)]
    fn live_child() -> ChildGuard {
        ChildGuard(Some(
            tokio::process::Command::new("cmd")
                .args(["/C", "timeout /T 60 /NOBREAK"])
                .stdin(std::process::Stdio::null())
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .spawn()
                .expect("测试替身 timeout 拉起失败"),
        ))
    }

    /// 回归：长 RPC 期间 `last_used` 不再前进，必须靠 inflight 计数挡住空闲回收。
    ///
    /// 历史问题：`apt-get install` 这类超过 `idle_timeout_sec` 的作业在插件侧轮询
    /// 结果时，内核 tick 会按「已空闲」把插件进程 SIGTERM 掉。
    #[tokio::test]
    async fn reap_idle_skips_inflight_rpc() {
        let dir = tempfile::tempdir().unwrap();
        let sup = supervisor(dir.path());
        let r = slow_rec("com.skiff.slow");
        sup.db.upsert_plugin(&r).unwrap();

        let mut running = Running::new(
            live_child(),
            sup.socket_path(&r.id),
            "t".into(),
            Arc::new(PluginOutput::default()),
            Vec::new(),
        );
        running.last_used = Instant::now() - Duration::from_secs(3600);
        let inflight = Arc::clone(&running.inflight);
        sup.running.lock().await.insert(r.id.clone(), running);

        let guard = InflightGuard::new(Arc::clone(&inflight));
        sup.reap_idle().await;
        assert!(
            sup.is_running(&r.id).await,
            "在途 RPC 期间插件不得被空闲回收"
        );

        drop(guard);
        // 内核已放弃等待但插件仍在跑长作业：外部忙碌判定同样要挡住回收。
        sup.reap_idle_with(|_| true).await;
        assert!(
            sup.is_running(&r.id).await,
            "有活跃长作业时插件不得被空闲回收"
        );

        sup.reap_idle().await;
        assert!(
            !sup.is_running(&r.id).await,
            "在途结束且空闲超时后应照常回收"
        );
    }

    /// 带可解析 manifest 的记录（`reap_idle` 需要读 `idle_timeout_sec` / `run`）。
    fn slow_rec(id: &str) -> PluginRecord {
        let mut r = rec(id);
        r.manifest = format!(
            "id = \"{id}\"\nname = \"Slow\"\nversion = \"1.0.0\"\nkey_id = \"{}\"\n\
             api = \"1.0\"\nrequires_full_sandbox = false\nidle_timeout_sec = 30\n",
            "0".repeat(64)
        );
        r
    }

    /// 没有归属的子进程：`Running` 被直接丢弃时必须被回收，而不是继续在后台跑。
    #[cfg(target_os = "linux")]
    #[tokio::test]
    async fn dropped_running_reaps_orphan_child() {
        let pid = {
            let r = Running::new(
                fake_child(),
                PathBuf::from("/tmp/skiff-test.sock"),
                "test".into(),
                Arc::new(PluginOutput::default()),
                Vec::new(),
            );
            let pid = r.child.id().expect("子进程应有 pid");
            drop(r);
            pid
        };

        // SIGKILL 送达后进程最多短暂停留为僵尸，不能继续是活的睡眠态。
        let mut alive = true;
        for _ in 0..100 {
            tokio::time::sleep(Duration::from_millis(20)).await;
            match std::fs::read_to_string(format!("/proc/{pid}/stat")) {
                Ok(stat) => {
                    let state = stat
                        .rsplit(')')
                        .next()
                        .and_then(|s| s.trim().chars().next());
                    if matches!(state, Some('Z') | Some('X')) {
                        alive = false;
                        break;
                    }
                }
                Err(_) => {
                    alive = false;
                    break;
                }
            }
        }
        assert!(!alive, "丢弃 Running 后孤儿子进程仍存活（pid {pid}）");
    }

    /// 跨平台的「同时往 stdout / stderr 各写一行」的替身进程。
    fn noisy_child() -> tokio::process::Child {
        #[cfg(windows)]
        let mut cmd = {
            let mut c = tokio::process::Command::new("cmd");
            c.args([
                "/C",
                "echo plugin-stdout-line & echo plugin-stderr-line 1>&2",
            ]);
            c
        };
        #[cfg(unix)]
        let mut cmd = {
            let mut c = tokio::process::Command::new("sh");
            c.args(["-c", "echo plugin-stdout-line; echo plugin-stderr-line >&2"]);
            c
        };
        cmd.stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::piped())
            .stderr(std::process::Stdio::piped())
            .spawn()
            .expect("测试替身进程拉起失败")
    }

    /// 回归：插件的 stdout/stderr 确实被读取任务采集并转出（不是只改重定向方向）。
    #[tokio::test]
    async fn output_pump_collects_stdout_and_stderr() {
        let mut child = noisy_child();
        let output = Arc::new(PluginOutput::default());
        let mut pumps = Vec::new();
        if let Some(stdout) = child.stdout.take() {
            pumps.push(output::spawn_output_pump(
                "t".into(),
                output::StreamKind::Stdout,
                stdout,
                output.clone(),
            ));
        }
        if let Some(stderr) = child.stderr.take() {
            pumps.push(output::spawn_output_pump(
                "t".into(),
                output::StreamKind::Stderr,
                stderr,
                output.clone(),
            ));
        }
        let _ = child.wait().await;
        output::drain_pumps(&mut pumps).await;

        let tail = output.tail_text();
        assert!(
            tail.contains("plugin-stderr-line"),
            "stderr 未被采集：{tail:?}"
        );
        assert_eq!(output.stats().0, 2, "stdout 与 stderr 各应转出一条");
    }

    /// 回归：插件重启时上一次 stderr 尾巴被冻结保留，不被新运行的输出覆盖。
    #[tokio::test]
    async fn previous_stderr_tail_survives_restart() {
        let output = PluginOutput::default();
        output.push_stderr(b"old-crash-reason");
        output.begin_run("t");
        assert!(
            output.tail_text().is_empty(),
            "新运行应从空缓冲开始，避免把旧输出算成新崩溃原因"
        );
        assert_eq!(output.last_exit().as_deref(), Some("old-crash-reason"));

        output.push_stderr(b"new-run-output");
        assert_eq!(
            output.last_exit().as_deref(),
            Some("old-crash-reason"),
            "新运行的输出不应覆盖上一次崩溃尾巴"
        );
    }

    #[test]
    fn config_hash_distinguishes_values_and_secrets() {
        let base = vec![("k".to_string(), "v".to_string(), false)];
        let same = vec![("k".to_string(), "v".to_string(), false)];
        let value_changed = vec![("k".to_string(), "v2".to_string(), false)];
        let secret_changed = vec![("k".to_string(), "v".to_string(), true)];
        assert_eq!(config_hash(&base), config_hash(&same));
        assert_ne!(config_hash(&base), config_hash(&value_changed));
        assert_ne!(config_hash(&base), config_hash(&secret_changed));
    }

    /// 假壳测试插件：manifest 为 resident + exec_replace，bin 为不退出的 shell 脚本
    /// （exec_replace 只看进程生死，不做 /healthz）。
    #[cfg(unix)]
    fn setup_exec_replace(dir: &std::path::Path, id: &str) -> Arc<Supervisor> {
        use std::os::unix::fs::PermissionsExt;

        let sup = supervisor(dir);
        let mut r = rec(id);
        r.manifest = format!(
            "id = \"{id}\"\nname = \"Dog\"\nversion = \"1.0.0\"\nkey_id = \"{}\"\n\
             api = \"1.0\"\nrequires_full_sandbox = false\nrun = \"resident\"\n\
             resident_reason = \"无 RPC 面的常驻服务\"\nexec_replace = true\n",
            "0".repeat(64)
        );
        sup.db.upsert_plugin(&r).unwrap();
        let bin = crate::install::plugin_version_dir(dir, id, "1.0.0")
            .join("bin")
            .join(skiff_pkgfmt::host_arch())
            .join("plugin");
        std::fs::create_dir_all(bin.parent().unwrap()).unwrap();
        std::fs::write(&bin, "#!/bin/sh\nsleep 30\n").unwrap();
        std::fs::set_permissions(&bin, std::fs::Permissions::from_mode(0o755)).unwrap();
        std::fs::create_dir_all(crate::install::plugin_root(dir, id).join("data")).unwrap();
        sup
    }

    /// 看门狗：enabled 的 resident `exec_replace` 插件由看门狗拉起（`call()` 不会
    /// 拉起无 RPC 面的插件），spawn 落盘 `config.json`；内核代管配置漂移后重启，
    /// 新值随下一次 spawn 写进插件 data 目录。
    #[cfg(unix)]
    #[tokio::test]
    async fn ensure_residents_starts_exec_replace_and_restarts_on_drift() {
        let dir = tempfile::tempdir().unwrap();
        let id = "com.skiff.residentdog";
        let sup = setup_exec_replace(dir.path(), id);
        let data_dir = crate::install::plugin_root(dir.path(), id).join("data");

        sup.ensure_residents_with(|_| false).await;
        assert!(sup.is_running(id).await, "看门狗应拉起 resident 插件");
        assert!(
            data_dir.join("config.json").exists(),
            "spawn 应把内核代管配置落盘为 config.json"
        );

        // 配置漂移 → 看门狗重启，新值写进插件 data 目录。
        sup.db
            .set_plugin_config(id, "endpoints", "[{\"listen\":\"127.0.0.1:20000\"}]", false)
            .unwrap();
        sup.ensure_residents_with(|_| false).await;
        assert!(sup.is_running(id).await, "漂移重启后插件应仍在跑");
        let written = std::fs::read_to_string(data_dir.join("config.json")).unwrap();
        assert!(
            written.contains("endpoints"),
            "config.json 应包含新值: {written}"
        );

        // 配置未再变化：看门狗不应反复重启（进程 pid 保持不变）。
        let pid_before = sup.running.lock().await.get(id).and_then(|r| r.child.id());
        sup.ensure_residents_with(|_| false).await;
        let pid_after = sup.running.lock().await.get(id).and_then(|r| r.child.id());
        assert_eq!(pid_before, pid_after, "配置未漂移时看门狗不得重启插件");

        sup.stop(id).await;
    }

    /// 配置漂移必须清掉上一次的失败熔断：realm 这类 exec_replace 插件首次安装
    /// 可能因未配置失败三次进入 error；用户写入合法配置后应能自动恢复，而不是
    /// 只能重启内核。
    #[cfg(unix)]
    #[tokio::test]
    async fn config_drift_resets_failure_circuit() {
        let dir = tempfile::tempdir().unwrap();
        let id = "com.skiff.circuitdog";
        let sup = setup_exec_replace(dir.path(), id);
        sup.remember_config(id).await;

        // 模拟已连续失败三次、仍在退避窗口内的熔断态。
        sup.failures.lock().await.insert(
            id.to_string(),
            Failure {
                count: 3,
                blocked_until: Some(Instant::now() + Duration::from_secs(60)),
            },
        );
        assert!(!sup.is_running(id).await);

        sup.db
            .set_plugin_config(id, "endpoints", "[{\"listen\":\"127.0.0.1:20001\"}]", false)
            .unwrap();
        sup.ensure_residents_with(|_| false).await;

        assert!(sup.is_running(id).await, "配置漂移后应重置熔断并拉起");
        assert!(
            sup.failures.lock().await.get(id).is_none(),
            "成功拉起后失败计数应清零"
        );
        sup.stop(id).await;
    }

    /// 熔断冷却到期后必须放行一次试探（半开）：成功即清零恢复，
    /// 不能在 `count >= 3` 后永久返回 CircuitOpen（此前只能重启内核解锁）。
    #[tokio::test]
    async fn half_open_circuit_probes_after_cooldown() {
        let dir = tempfile::tempdir().unwrap();
        let sup = supervisor(dir.path());
        let r = rec("com.skiff.halfopen");
        let attempts = Arc::new(AtomicUsize::new(0));

        // 冷却窗口内：拒绝拉起，不调用 spawn。
        sup.failures.lock().await.insert(
            r.id.clone(),
            Failure {
                count: CIRCUIT_THRESHOLD,
                blocked_until: Some(Instant::now() + Duration::from_secs(60)),
            },
        );
        let probe = attempts.clone();
        let err = sup
            .ensure_spawned(&r, || {
                probe.fetch_add(1, Ordering::SeqCst);
                async { Err(SupervisorError::Spawn("不应被调用".into())) }
            })
            .await
            .unwrap_err();
        assert!(matches!(
            err,
            SupervisorError::CircuitOpen(CIRCUIT_THRESHOLD)
        ));
        assert_eq!(attempts.load(Ordering::SeqCst), 0, "冷却期内不得尝试拉起");

        // 窗口到期：放行一次试探，成功后清掉失败计数。
        sup.failures.lock().await.insert(
            r.id.clone(),
            Failure {
                count: CIRCUIT_THRESHOLD,
                blocked_until: Some(Instant::now() - Duration::from_secs(1)),
            },
        );
        let probe = attempts.clone();
        let socket = sup
            .ensure_spawned(&r, || {
                probe.fetch_add(1, Ordering::SeqCst);
                async {
                    Ok(Running::new(
                        live_child(),
                        sup.socket_path(&r.id),
                        "probe".into(),
                        Arc::new(PluginOutput::default()),
                        Vec::new(),
                    ))
                }
            })
            .await
            .unwrap();
        assert_eq!(attempts.load(Ordering::SeqCst), 1, "冷却到期应放行一次试探");
        assert_eq!(socket, sup.socket_path(&r.id));
        assert!(
            sup.failures.lock().await.get(&r.id).is_none(),
            "试探成功后应清零失败计数"
        );
        sup.stop(&r.id).await;
    }

    /// 看门狗对 disabled 的常驻插件做对称收敛：disable 只写库（独立 CLI 进程
    /// 停不了 supervisor 持有的进程），下一个 tick 必须把还在跑的进程停掉。
    #[cfg(unix)]
    #[tokio::test]
    async fn watchdog_stops_disabled_resident() {
        let dir = tempfile::tempdir().unwrap();
        let id = "com.skiff.disableddog";
        let sup = setup_exec_replace(dir.path(), id);

        sup.ensure_residents_with(|_| false).await;
        assert!(sup.is_running(id).await, "前置：插件应已由看门狗拉起");

        sup.db.set_plugin_enabled_state(id, false).unwrap();
        sup.ensure_residents_with(|_| false).await;
        assert!(!sup.is_running(id).await, "disable 后看门狗应停掉常驻进程");
    }
}
