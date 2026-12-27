//! 插件进程拉起：环境/目录准备、降权与沙箱 pre_exec、健康检查判定。
//!
//! 拉起顺序（§4.2）：预建 `/run/skiff/plugins/{id}/`（0700）→ 继承 stdin 一次性交付
//! 身份 token → `setgid`/`setuid` 到插件独立 UID → `PR_SET_NO_NEW_PRIVS` +
//! `PR_SET_PDEATHSIG` + `setrlimit` → landlock 文件白名单（Linux）→ 5s 内
//! `GET /healthz` 不通过即判失败。
//!
//! 沙箱等级与降级表见 `docs/plugin/PLUGIN_SANDBOX_DESIGN.md`：当前已接入 landlock，
//! cgroups v2 限额与 nftables 出网收口**尚未实现**。

#[cfg(unix)]
use super::output;
#[cfg(unix)]
use super::{config_hash, ChildGuard};
use super::{Running, Supervisor, SupervisorError};
#[cfg(unix)]
use std::time::{Duration, Instant};

/// `exec_replace` 插件拉起后的静置窗口：目标二进制没有插件 RPC 面，`/healthz`
/// 永远不通；窗口内进程退出（配置非法、端口冲突、缺依赖）判失败并带 stderr 尾巴，
/// 撑过窗口判成功。比 healthz 窗口短，失败路径仍由 ensure 失败计数 + 熔断兜底。
#[cfg(unix)]
const EXEC_REPLACE_SETTLE: Duration = Duration::from_secs(1);

impl Supervisor {
    #[cfg(unix)]
    pub(super) async fn spawn(
        &self,
        rec: &skiff_store::PluginRecord,
        manifest: &skiff_pkgfmt::Manifest,
    ) -> Result<Running, SupervisorError> {
        use std::process::Stdio;

        let sandbox = crate::sandbox::SandboxCapability::probe(&self.cfg.data_root);
        if !self.cfg.allow_reduced_sandbox
            && manifest.requires_full_sandbox
            && !sandbox.allows_full()
        {
            return Err(SupervisorError::Unsupported(format!(
                "插件要求完整沙箱（requires_full_sandbox = true），当前沙箱等级 {}（缺少: {}）；\
                 需 admin 显式开启 allow_reduced_sandbox 才可降级拉起",
                sandbox.level().as_str(),
                sandbox.missing().join(", ")
            )));
        }
        tracing::debug!(
            plugin = %rec.id,
            level = sandbox.level().as_str(),
            missing = ?sandbox.missing(),
            "沙箱能力探测"
        );

        let bin =
            crate::install::plugin_version_dir(&self.cfg.data_root, &rec.id, &rec.active_version)
                .join("bin")
                .join(skiff_pkgfmt::host_arch())
                .join("plugin");
        if !bin.exists() {
            return Err(SupervisorError::Spawn(format!(
                "可执行文件不存在: {}",
                bin.display()
            )));
        }

        let socket = self.socket_path(&rec.id);
        if let Some(parent) = socket.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| SupervisorError::Spawn(format!("创建运行目录失败: {e}")))?;
            {
                use std::os::unix::fs::PermissionsExt;
                let _ = std::fs::set_permissions(parent, std::fs::Permissions::from_mode(0o700));
                if let Ok(c) = std::ffi::CString::new(parent.to_string_lossy().as_bytes()) {
                    // SAFETY: 合法 C 字符串；非 root 运行时失败，仅告警。
                    let rc = unsafe {
                        libc::chown(
                            c.as_ptr(),
                            crate::install::plugin_uid(&rec.id),
                            crate::install::plugin_uid(&rec.id),
                        )
                    };
                    if rc != 0 {
                        tracing::warn!(dir = %parent.display(), "运行目录 chown 失败（非 root 运行？）");
                    }
                }
            }
        }
        let _ = std::fs::remove_file(&socket);

        let token = hex::random_token();
        // data/cache/run 与安装、卸载共用 `plugin_root` 这一处布局推导：
        // `<data_root>/plugins/<id>/{data,cache,run}`，不在各平台分支各拼一次。
        let root = crate::install::plugin_root(&self.cfg.data_root, &rec.id);
        let data_dir = root.join("data");
        let cache_dir = root.join("cache");
        std::fs::create_dir_all(&cache_dir).ok();
        let run_dir = root.join("run");
        std::fs::create_dir_all(&run_dir).ok();

        // 内核代管的 config_schema 取值落盘为插件可读的 `config.json`（每次 spawn
        // 重写，db 是唯一真相）。RPC 插件走 `config` capability 读取不受影响；
        // `exec_replace` 插件没有 RPC 面，只能从这里拿配置（设计 §4.3 配置变更链）。
        let config_entries = self.db.plugin_config(&rec.id)?;
        std::fs::write(
            data_dir.join("config.json"),
            serde_json::to_vec_pretty(
                &config_entries
                    .iter()
                    .map(|(k, v, _)| (k.clone(), serde_json::Value::String(v.clone())))
                    .collect::<serde_json::Map<String, serde_json::Value>>(),
            )
            .map_err(|e| SupervisorError::Spawn(format!("config.json 序列化失败: {e}")))?,
        )
        .map_err(|e| SupervisorError::Spawn(format!("写 config.json 失败: {e}")))?;
        let applied_hash = config_hash(&config_entries);

        let granted = rec
            .grants
            .iter()
            .filter(|g| g.kind == "perm")
            .map(|g| g.value.clone())
            .collect::<Vec<_>>()
            .join(",");

        let uid = crate::install::plugin_uid(&rec.id);
        // 运行组（若有）作为附加组带上：kernel.sock 是 0660 root:skiff-plugins
        let shared = crate::install::shared_gid();
        let mut cmd = tokio::process::Command::new(&bin);
        cmd.env_clear()
            .env("SKIFF_PLUGIN_ID", &rec.id)
            .env("SKIFF_PLUGIN_SOCKET", &socket)
            .env("SKIFF_PLUGIN_DATA_DIR", &data_dir)
            .env("SKIFF_PLUGIN_CACHE_DIR", &cache_dir)
            .env("SKIFF_PLUGIN_RUN_DIR", &run_dir)
            .env("SKIFF_KERNEL_SOCKET", &self.cfg.kernel_socket)
            .env("SKIFF_PLUGIN_API", &manifest.api)
            .env("SKIFF_GRANTED_PERMS", &granted)
            .env("PATH", "/usr/local/bin:/usr/bin:/bin")
            .current_dir(&run_dir)
            .stdin(Stdio::piped())
            // stdout/stderr 不再丢给 /dev/null：由下方读取任务逐行转进 tracing
            //（落到 journald），插件启动横幅、panic 与初始化失败原因因此可见。
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());

        let nofile = 256u64;
        let nproc = manifest.pids_limit.unwrap_or(128);
        // RLIMIT_AS 默认 256MB 只对 C/Rust 插件安全；托管运行时（Go/JVM/.NET）由
        // manifest `memory_limit_mb` 显式放开（如 realm 是 Go 二进制，声明 1024）。
        let as_limit = manifest
            .memory_limit_mb
            .filter(|v| *v > 0)
            .map(|v| v.saturating_mul(1024 * 1024))
            .unwrap_or(256 * 1024 * 1024);
        // 特权端口（P5）：ambient raise 必须在 setuid 之前完成——进程仍是 root 时
        // permitted 才含 CAP_NET_BIND_SERVICE。ambient 跨 setuid 与 execve 保留，
        // 且不受 NO_NEW_PRIVS 影响（NNP 只拦「文件授予」路径，设计 §3.1）。
        let cap_bind = manifest.requires_cap_net_bind_service;
        // landlock 规则在父进程算好并打开 O_PATH fd，子进程 pre_exec 只做 syscall。
        #[cfg(target_os = "linux")]
        let landlock_rules = match sandbox.landlock_abi {
            Some(abi) => {
                let run_plugin_dir = socket
                    .parent()
                    .map(|p| p.to_path_buf())
                    .unwrap_or_else(|| root.join("run"));
                let plan = crate::sandbox::landlock::plan(
                    &root,
                    &run_plugin_dir,
                    &rec.grants,
                    &self.cfg.data_root,
                    abi,
                );
                let opened = crate::sandbox::landlock::open_rules(&plan)
                    .map_err(|e| SupervisorError::Spawn(format!("landlock 规则准备失败: {e}")))?;
                Some((abi, opened))
            }
            None => None,
        };
        // SAFETY: pre_exec 中只调用 async-signal-safe 的系统调用。
        unsafe {
            cmd.pre_exec(move || {
                if cap_bind {
                    // libc 0.2 未封装 capset 与 ambient uapi（glibc 无 capset 包装，
                    // 手册注明须走 syscall(2)），这里按 linux/capability.h 手动补齐。
                    // capset 置 permitted+inheritable（ambient raise 的前置条件：
                    // cap ∈ permitted ∩ inheritable），随后 raise 进 ambient。
                    const CAP_NET_BIND_SERVICE: u32 = 10;
                    const PR_CAP_AMBIENT: libc::c_int = 47;
                    const PR_CAP_AMBIENT_RAISE: libc::c_ulong = 2;
                    #[repr(C)]
                    struct CapHeader {
                        version: u32,
                        pid: i32,
                    }
                    #[repr(C)]
                    #[derive(Clone, Copy)]
                    struct CapData {
                        effective: u32,
                        permitted: u32,
                        inheritable: u32,
                    }
                    let mut header = CapHeader {
                        version: 0x2008_0522, // _LINUX_CAPABILITY_VERSION_3
                        pid: 0,
                    };
                    // V3 头要求成对的 data 数组：cap 位图按 32 位分段，64 位内核
                    // 全部 cap 位落在前两组里。
                    let mut data = [CapData {
                        effective: 0,
                        permitted: 0,
                        inheritable: 0,
                    }; 2];
                    let bit = 1u32 << CAP_NET_BIND_SERVICE;
                    data[0].effective |= bit;
                    data[0].permitted |= bit;
                    data[0].inheritable |= bit;
                    if libc::syscall(libc::SYS_capset, &mut header, data.as_ptr()) == -1 {
                        return Err(std::io::Error::last_os_error());
                    }
                    if libc::prctl(
                        PR_CAP_AMBIENT,
                        PR_CAP_AMBIENT_RAISE,
                        libc::c_ulong::from(CAP_NET_BIND_SERVICE),
                        0,
                        0,
                    ) != 0
                    {
                        // EINVAL 多为内核 < 4.3（不支持 ambient capability）。
                        return Err(std::io::Error::last_os_error());
                    }
                }
                // 非 root（CI runner / 本机调试）无权降权：setgroups/setgid/setuid
                // 会 EPERM。此时继续跑、不降级报错——「本来就没有降权可言」，与上方
                // chown 失败仅告警是同一原则；root 下失败仍是硬错误。
                let can_drop = libc::geteuid() == 0;
                // 顺序不能反：附加组必须在还是 root 时设置（setgid/setuid 之后就无权改）。
                // 顺带清掉从父进程继承来的附加组，root 的那些组不该漏给插件。
                if let Some(gid) = shared {
                    let groups = [gid];
                    if libc::setgroups(1, groups.as_ptr()) != 0 && can_drop {
                        return Err(std::io::Error::last_os_error());
                    }
                }
                if (libc::setgid(uid) != 0 || libc::setuid(uid) != 0) && can_drop {
                    return Err(std::io::Error::last_os_error());
                }
                if libc::prctl(libc::PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0 {
                    return Err(std::io::Error::last_os_error());
                }
                if libc::prctl(libc::PR_SET_PDEATHSIG, libc::SIGTERM, 0, 0, 0) != 0 {
                    return Err(std::io::Error::last_os_error());
                }
                let limits = [
                    (libc::RLIMIT_AS, as_limit, as_limit),
                    (libc::RLIMIT_NOFILE, nofile, nofile),
                    (libc::RLIMIT_NPROC, nproc, nproc),
                    (libc::RLIMIT_FSIZE, 512 * 1024 * 1024, 512 * 1024 * 1024),
                    (libc::RLIMIT_CORE, 0, 0),
                ];
                for (res, soft, hard) in limits {
                    let rl = libc::rlimit {
                        rlim_cur: soft,
                        rlim_max: hard,
                    };
                    if libc::setrlimit(res, &rl) != 0 {
                        return Err(std::io::Error::last_os_error());
                    }
                }
                #[cfg(target_os = "linux")]
                if let Some((abi, rules)) = landlock_rules.as_ref() {
                    crate::sandbox::landlock::restrict(rules, *abi)?;
                }
                libc::umask(0o077);
                Ok(())
            });
        }

        let mut child =
            ChildGuard(Some(cmd.spawn().map_err(|e| {
                SupervisorError::Spawn(format!("{}: {e}", bin.display()))
            })?));

        // 收集 stdout/stderr：旧尾巴先冻结，再挂读取任务（分块读 + 限速转出）。
        let output = self.plugin_output(&rec.id).await;
        output.begin_run(&rec.id);
        let mut pumps = Vec::new();
        if let Some(stdout) = child.stdout.take() {
            pumps.push(output::spawn_output_pump(
                rec.id.clone(),
                output::StreamKind::Stdout,
                stdout,
                output.clone(),
            ));
        }
        if let Some(stderr) = child.stderr.take() {
            pumps.push(output::spawn_output_pump(
                rec.id.clone(),
                output::StreamKind::Stderr,
                stderr,
                output.clone(),
            ));
        }

        // 一次性身份令牌经 stdin 交付（不落环境变量，退出即失效）
        if let Some(mut stdin) = child.stdin.take() {
            use tokio::io::AsyncWriteExt;
            let line = format!("{token}\n");
            let _ = stdin.write_all(line.as_bytes()).await;
            let _ = stdin.flush().await;
            drop(stdin);
        }

        let failure = if manifest.exec_replace {
            // M2 exec 嵌套：目标二进制不提供插件 RPC，/healthz 永远不通。
            // 静置窗口内进程退出（配置非法、端口冲突、缺依赖）判失败并带 stderr 尾巴，
            // 撑过窗口判成功；持续失败由 ensure 失败计数 + 熔断兜底。
            let deadline = Instant::now() + EXEC_REPLACE_SETTLE;
            loop {
                if let Ok(Some(status)) = child.try_wait() {
                    break Some(format!("插件进程提前退出（{status}）"));
                }
                if Instant::now() >= deadline {
                    break None;
                }
                tokio::time::sleep(Duration::from_millis(100)).await;
            }
        } else {
            let deadline = Instant::now() + self.cfg.health_timeout;
            loop {
                if crate::ipc::healthz(&socket).await {
                    break None;
                }
                // 起不来的插件通常很快就退出（缺依赖、端口冲突、panic）：提前收口，
                // 不必空等满 5s，并把 stderr 尾巴带进错误里。
                if let Ok(Some(status)) = child.try_wait() {
                    break Some(format!("插件进程提前退出（{status}）"));
                }
                if Instant::now() >= deadline {
                    let _ = child.kill().await;
                    break Some("5s 内 /healthz 未通过，判拉起失败".into());
                }
                tokio::time::sleep(Duration::from_millis(100)).await;
            }
        };

        if let Some(reason) = failure {
            output::drain_pumps(&mut pumps).await;
            let tail = output.take_tail();
            output.record_exit(&tail);
            let detail = if tail.is_empty() {
                reason
            } else {
                format!("{reason}；stderr 尾部: {tail}")
            };
            tracing::error!(plugin = %rec.id, "{detail}");
            return Err(SupervisorError::Spawn(detail));
        }

        tracing::info!(plugin = %rec.id, pid = ?child.id(), "插件已拉起（reduced sandbox）");
        self.applied_config
            .lock()
            .await
            .insert(rec.id.clone(), applied_hash);
        Ok(Running::new(child, socket, token, output, pumps))
    }

    #[cfg(not(unix))]
    pub(super) async fn spawn(
        &self,
        _rec: &skiff_store::PluginRecord,
        _manifest: &skiff_pkgfmt::Manifest,
    ) -> Result<Running, SupervisorError> {
        Err(SupervisorError::Unsupported(
            "插件进程外隔离与降权只在 Linux/unix 宿主可用".into(),
        ))
    }
}

#[cfg(unix)]
mod hex {
    pub fn random_token() -> String {
        use rand::RngCore;
        let mut buf = [0u8; 32];
        rand::thread_rng().fill_bytes(&mut buf);
        hex_encode(&buf)
    }
    fn hex_encode(b: &[u8]) -> String {
        ::hex::encode(b)
    }
}
