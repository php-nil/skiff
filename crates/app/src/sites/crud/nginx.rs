//! nginx 激活：平滑 reload 优先、worker 换代自证、失败回退容器重启。

use super::*;
use crate::AppState;

/// nginx 激活结果：平滑 reload（已自证 worker 换代）或回退到容器重启。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum NginxActivation {
    Reloaded,
    Restarted,
}

/// nginx 激活动作的抽象：生产走 Docker；单测注入内存实现复现并发重启窗口。
#[allow(async_fn_in_trait)]
pub(crate) trait NginxControl {
    async fn container_running(&self) -> Result<bool, String>;
    async fn worker_generation(&self) -> Result<String, String>;
    async fn reload(&self) -> Result<(), String>;
    async fn restart(&self) -> Result<(), String>;
}

/// reload 后等待 worker 换代的轮询：50ms × 20 = 最多 1s。
const RELOAD_CONFIRM_TRIES: u32 = 20;
const RELOAD_CONFIRM_INTERVAL: std::time::Duration = std::time::Duration::from_millis(50);

/// 重载优先的激活流程（调用方必须持有 [`super::nginx_write_lock`]）。
///
/// - 容器未运行：直接走重启（重启也能把停止的容器拉起来）；
/// - reload 返回失败：回退重启；
/// - reload 成功但 worker 未换代：master 没有采纳新配置，回退重启，
///   让原有「重启后仍起不来就回滚」的失败语义继续兜底。
///
/// 不能只以「进程还活着」判断 reload 生效：master 读到坏配置时会继续用旧
/// worker 服务，进程同样活着。worker PID 集合换代才证明新配置已被加载。
pub(crate) async fn activate_with<N: NginxControl>(nginx: &N) -> Result<NginxActivation, String> {
    if nginx.container_running().await? {
        match nginx.worker_generation().await {
            Ok(before) if !before.is_empty() => match nginx.reload().await {
                Ok(()) => {
                    for _ in 0..RELOAD_CONFIRM_TRIES {
                        tokio::time::sleep(RELOAD_CONFIRM_INTERVAL).await;
                        if let Ok(after) = nginx.worker_generation().await {
                            if !after.is_empty() && after != before {
                                tracing::info!(
                                    before = %before,
                                    after = %after,
                                    "nginx 已平滑 reload（worker PID 换代）"
                                );
                                return Ok(NginxActivation::Reloaded);
                            }
                        }
                    }
                    tracing::warn!(
                        before = %before,
                        "nginx reload 后 worker 未换代，回退重启容器"
                    );
                }
                Err(e) => tracing::warn!(error = %e, "nginx reload 失败，回退重启容器"),
            },
            Ok(_) => tracing::warn!("未读到 nginx worker 进程，回退重启容器"),
            Err(e) => tracing::warn!(error = %e, "读取 nginx worker 进程失败，回退重启容器"),
        }
    }
    nginx.restart().await.map(|()| NginxActivation::Restarted)
}

/// 供模块管理等内核路径复用的「reload/重启确认」入口。
///
/// 调用方必须已持有 [`super::nginx_write_lock`]（模块管理在写 include 时先持锁）。
pub(crate) async fn reload_nginx_locked(state: &AppState) -> Result<NginxActivation, String> {
    activate_with(&DockerNginx { state }).await
}

/// 生产环境的 nginx 激活实现。
pub(super) struct DockerNginx<'a> {
    pub(super) state: &'a AppState,
}

impl NginxControl for DockerNginx<'_> {
    async fn container_running(&self) -> Result<bool, String> {
        let rows = self
            .state
            .docker()
            .list_containers()
            .await
            .map_err(|e| format!("读取容器列表失败：{e}"))?;
        let c = rows
            .iter()
            .find(|c| c.name == NGINX_CONTAINER)
            .ok_or_else(|| "nginx 运行环境未安装".to_string())?;
        Ok(c.state == "running")
    }

    async fn worker_generation(&self) -> Result<String, String> {
        nginx_worker_generation(self.state).await
    }

    async fn reload(&self) -> Result<(), String> {
        let first = match self
            .state
            .docker()
            .exec_capture(
                NGINX_CONTAINER,
                vec!["nginx".into(), "-s".into(), "reload".into()],
            )
            .await
        {
            Ok((0, _)) => return Ok(()),
            Ok((_, out)) => format!("nginx -s reload：{}", out.trim()),
            Err(e) => format!("nginx -s reload：{e}"),
        };
        // OpenResty 镜像的入口脚本名是 `openresty`，不同构建的 PATH 可能只暴露其一。
        if let Ok((0, _)) = self
            .state
            .docker()
            .exec_capture(
                NGINX_CONTAINER,
                vec!["openresty".into(), "-s".into(), "reload".into()],
            )
            .await
        {
            return Ok(());
        }
        // 最后按主配置里的 pid 文件直接给 master 发 SIGHUP（`nginx -s` 内部也是这么做的）。
        let hup = self
            .state
            .docker()
            .exec_capture(
                NGINX_CONTAINER,
                vec![
                    "sh".into(),
                    "-c".into(),
                    "kill -HUP \"$(cat /var/run/nginx.pid)\"".into(),
                ],
            )
            .await;
        match hup {
            Ok((0, _)) => Ok(()),
            Ok((_, out)) => Err(format!("{first}；kill -HUP：{}", out.trim())),
            Err(e) => Err(format!("{first}；kill -HUP：{e}")),
        }
    }

    async fn restart(&self) -> Result<(), String> {
        self.state
            .restart_nginx_locked()
            .await
            .map_err(|e| e.to_string())
    }
}

/// 容器内 nginx worker 进程集合（排序后）。
///
/// master 是容器 PID 1，`children` 直接给出 worker / cache manager；老内核没有该文件
/// （procfs 的 `stat` size 恒为 0，不能用 `-s` 判断）或不可读时，退化为按进程名扫描。
/// 探测只做「读文件 + 打标记」，判定留在 [`parse_worker_probe`] 里，便于单测覆盖。
async fn nginx_worker_generation(state: &AppState) -> Result<String, String> {
    const SCRIPT: &str = r#"if [ -r /proc/1/task/1/children ] && [ -n "$(cat /proc/1/task/1/children 2>/dev/null)" ]; then
    for p in $(cat /proc/1/task/1/children); do echo "C $p"; done
else
    for d in /proc/[0-9]*; do
        p=${d#/proc/}
        [ -r "$d/comm" ] || continue
        c=$(cat "$d/comm" 2>/dev/null) || continue
        [ -n "$c" ] && echo "S $p $c"
    done
fi"#;
    let (code, out) = state
        .docker()
        .exec_capture(
            NGINX_CONTAINER,
            vec!["sh".into(), "-c".into(), SCRIPT.into()],
        )
        .await
        .map_err(|e| format!("读取 nginx worker 进程失败：{e}"))?;
    if code != 0 {
        return Err(format!("读取 nginx worker 进程失败：{}", out.trim()));
    }
    let pids = parse_worker_probe(&out);
    if pids.is_empty() {
        return Err(format!("未读到 nginx worker 进程：{}", out.trim()));
    }
    Ok(pids
        .iter()
        .map(u32::to_string)
        .collect::<Vec<_>>()
        .join(" "))
}

/// 进程名是否属于 nginx 家族。OpenResty 镜像里 master 与 worker 的 `comm` 都是
/// `openresty`，只匹配 `nginx` 会让退化路径恒空、reload 分支永远走不到。
pub(crate) fn is_nginx_comm(comm: &str) -> bool {
    matches!(comm.trim(), "nginx" | "openresty")
}

/// 解析 worker 探测输出（纯函数）。
///
/// 每行两种形态：
/// - `C <pid>`：`/proc/1/task/1/children` 里的进程号；
/// - `S <pid> <comm>`：`children` 不可读/为空时，按 `comm` 退化扫描的结果。
///
/// 返回排序去重后的 worker PID 集合。master（PID 1）一律排除；退化路径只认
/// [`is_nginx_comm`] 的进程名，其余（`sh` / `cat` 等）丢弃。
pub(crate) fn parse_worker_probe(output: &str) -> Vec<u32> {
    let mut pids = Vec::new();
    for line in output.lines() {
        let mut parts = line.split_whitespace();
        match parts.next() {
            Some("C") => {
                if let Some(pid) = parts.next().and_then(|p| p.parse::<u32>().ok()) {
                    if pid != 1 {
                        pids.push(pid);
                    }
                }
            }
            Some("S") => {
                let pid = parts.next().and_then(|p| p.parse::<u32>().ok());
                let comm = parts.next();
                if let (Some(pid), Some(comm)) = (pid, comm) {
                    if pid != 1 && is_nginx_comm(comm) {
                        pids.push(pid);
                    }
                }
            }
            _ => {}
        }
    }
    pids.sort_unstable();
    pids.dedup();
    pids
}
