//! 插件子进程输出采集。
//!
//! 插件 stdout/stderr 若直连 `/dev/null`，启动横幅、panic 与初始化失败原因在
//! `journalctl -u skiff` 里全部丢失；若把原始字节直接拼进内核 stdout，多插件输出
//! 会互相穿插并绕开日志框架。这里逐行经 `tracing` 输出（一条事件一条记录），
//! 同时对单行长度与速率设上限，避免插件高频刷屏把 journald / 磁盘写爆或拖慢内核。
//!
//! 非 unix 宿主不会拉起插件进程，这些采集件只在测试里使用；`allow(dead_code)`
//! 只覆盖「非 unix 且非测试」这一种构建，不掩盖真实未使用。

use std::collections::VecDeque;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};
use tracing::{info, warn};

/// 单行最多保留的字节数（超出截断并标注）。
const OUTPUT_LINE_MAX_BYTES: usize = 1024;
/// 令牌桶容量（突发允许的行数）。
const OUTPUT_BURST: u32 = 128;
/// 令牌桶稳态速率（行/秒）。
const OUTPUT_RATE_PER_SEC: u32 = 20;
/// 保留的 stderr 尾部字节数：拉起失败时原样带进错误与审计。
const STDERR_TAIL_MAX_BYTES: usize = 2048;

/// 单个插件进程的输出采集状态，按插件 id 保存在 `Supervisor` 上，**跨插件重启保留**。
///
/// - `tail`：本次运行最近一段 stderr（有界环形缓冲，默认 2KB）；
/// - `last_exit`：上一次运行结束/失败时的 stderr 尾巴。每次新拉起会把旧尾巴冻结到
///   这里并清空当前缓冲，所以新运行的输出不会覆盖上一次崩溃原因；
/// - `emitted` / `suppressed`：实际转出与因限速丢弃的行数（用于自检与收尾汇总）。
#[derive(Default)]
pub(super) struct PluginOutput {
    tail: std::sync::Mutex<VecDeque<u8>>,
    last_exit: std::sync::Mutex<Option<String>>,
    emitted: AtomicU64,
    suppressed: AtomicU64,
}

impl PluginOutput {
    /// 新一次拉起前调用：冻结上一次的 stderr 尾巴并清空当前缓冲。
    ///
    /// 冻结的内容同时以 `warn` 写进日志，保证「上一次崩溃尾巴」不会因为进程重启
    /// 或缓冲复用而消失。
    pub(super) fn begin_run(&self, id: &str) {
        let previous = self.take_tail();
        if previous.is_empty() {
            return;
        }
        warn!(plugin = %id, "上一次运行的 stderr 尾部: {previous}");
        if let Ok(mut last) = self.last_exit.lock() {
            *last = Some(previous);
        }
    }

    /// 追加一行 stderr 到有界环形缓冲（原始字节，显示时再做 lossy 解码）。
    pub(super) fn push_stderr(&self, line: &[u8]) {
        let Ok(mut tail) = self.tail.lock() else {
            return;
        };
        for &b in line {
            if tail.len() >= STDERR_TAIL_MAX_BYTES {
                tail.pop_front();
            }
            tail.push_back(b);
        }
        if tail.len() >= STDERR_TAIL_MAX_BYTES {
            tail.pop_front();
        }
        tail.push_back(b'\n');
    }

    pub(super) fn tail_text(&self) -> String {
        let Ok(tail) = self.tail.lock() else {
            return String::new();
        };
        String::from_utf8_lossy(&tail.iter().copied().collect::<Vec<u8>>())
            .trim()
            .to_string()
    }

    /// 取出并清空当前 stderr 尾巴。
    pub(super) fn take_tail(&self) -> String {
        let Ok(mut tail) = self.tail.lock() else {
            return String::new();
        };
        let text = String::from_utf8_lossy(&tail.iter().copied().collect::<Vec<u8>>())
            .trim()
            .to_string();
        tail.clear();
        text
    }

    pub(super) fn record_exit(&self, tail: &str) {
        if tail.is_empty() {
            return;
        }
        if let Ok(mut last) = self.last_exit.lock() {
            *last = Some(tail.to_string());
        }
    }

    pub(super) fn last_exit(&self) -> Option<String> {
        self.last_exit.lock().ok().and_then(|s| s.clone())
    }

    /// 实际转出的行数与因限速丢弃的行数（收尾时汇总到日志）。
    pub(super) fn stats(&self) -> (u64, u64) {
        (
            self.emitted.load(Ordering::Relaxed),
            self.suppressed.load(Ordering::Relaxed),
        )
    }
}

#[derive(Debug, Clone, Copy)]
pub(super) enum StreamKind {
    Stdout,
    Stderr,
}

impl StreamKind {
    fn as_str(self) -> &'static str {
        match self {
            StreamKind::Stdout => "stdout",
            StreamKind::Stderr => "stderr",
        }
    }
}

/// 令牌桶：允许 `OUTPUT_BURST` 行突发，之后按 `OUTPUT_RATE_PER_SEC` 行/秒放行。
struct RateBudget {
    tokens: f64,
    last: Instant,
}

impl RateBudget {
    fn new() -> Self {
        Self {
            tokens: f64::from(OUTPUT_BURST),
            last: Instant::now(),
        }
    }

    fn take(&mut self) -> bool {
        let now = Instant::now();
        let elapsed = now.duration_since(self.last).as_secs_f64();
        self.last = now;
        self.tokens =
            (self.tokens + elapsed * f64::from(OUTPUT_RATE_PER_SEC)).min(f64::from(OUTPUT_BURST));
        if self.tokens >= 1.0 {
            self.tokens -= 1.0;
            true
        } else {
            false
        }
    }
}

/// 把一条插件输出转成一条结构化日志（stdout → info，stderr → warn）。
fn emit_line(
    id: &str,
    stream: StreamKind,
    line: &[u8],
    truncated: bool,
    output: &PluginOutput,
    budget: &mut RateBudget,
    skipped: &mut u64,
) {
    if matches!(stream, StreamKind::Stderr) {
        output.push_stderr(line);
    }
    if !budget.take() {
        *skipped += 1;
        output.suppressed.fetch_add(1, Ordering::Relaxed);
        return;
    }
    output.emitted.fetch_add(1, Ordering::Relaxed);
    let text = String::from_utf8_lossy(line);
    let suffix = if truncated {
        " …(单行超长已截断)"
    } else {
        ""
    };
    match stream {
        StreamKind::Stdout => info!(plugin = %id, stream = "stdout", "{text}{suffix}"),
        StreamKind::Stderr => warn!(plugin = %id, stream = "stderr", "{text}{suffix}"),
    }
}

/// 启动一路输出读取任务：分块读取 → 按行切分 → 限额转出。
///
/// 用分块读取而不是 `lines()`，是为了在插件写出超长单行时把内存占用钉在
/// `OUTPUT_LINE_MAX_BYTES`，不让它先把内核堆撑大再做截断。
pub(super) fn spawn_output_pump<R>(
    id: String,
    stream: StreamKind,
    mut reader: R,
    output: Arc<PluginOutput>,
) -> tokio::task::JoinHandle<()>
where
    R: tokio::io::AsyncRead + Unpin + Send + 'static,
{
    tokio::spawn(async move {
        use tokio::io::AsyncReadExt;

        let mut chunk = vec![0u8; 4096];
        let mut line = Vec::with_capacity(OUTPUT_LINE_MAX_BYTES);
        let mut truncated = false;
        let mut budget = RateBudget::new();
        let mut skipped = 0u64;
        loop {
            let n = match reader.read(&mut chunk).await {
                Ok(0) => break,
                Ok(n) => n,
                Err(_) => break,
            };
            for &b in &chunk[..n] {
                if b == b'\n' {
                    emit_line(
                        &id,
                        stream,
                        &line,
                        truncated,
                        &output,
                        &mut budget,
                        &mut skipped,
                    );
                    line.clear();
                    truncated = false;
                } else if line.len() < OUTPUT_LINE_MAX_BYTES {
                    line.push(b);
                } else {
                    truncated = true;
                }
            }
        }
        if !line.is_empty() || truncated {
            emit_line(
                &id,
                stream,
                &line,
                truncated,
                &output,
                &mut budget,
                &mut skipped,
            );
        }
        if skipped > 0 {
            warn!(
                plugin = %id,
                stream = stream.as_str(),
                skipped,
                "插件输出超出限速，已丢弃部分行（只保底采集，不阻塞插件）"
            );
        }
    })
}

/// 等读取任务收尾；超时则中止，避免进程卡死时留下泄留任务。
pub(super) async fn drain_pumps(pumps: &mut Vec<tokio::task::JoinHandle<()>>) {
    for mut handle in pumps.drain(..) {
        if tokio::time::timeout(Duration::from_millis(300), &mut handle)
            .await
            .is_err()
        {
            handle.abort();
        }
    }
}
