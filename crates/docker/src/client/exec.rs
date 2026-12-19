//! 容器内执行：create/start/execute 与带超时的输出捕获。

use super::*;

impl DockerService {
    pub async fn create_exec(
        &self,
        container: &str,
        cmd: Vec<String>,
    ) -> Result<String, DockerError> {
        let exec = self
            .client()?
            .create_exec(
                container,
                CreateExecOptions::<String> {
                    cmd: Some(cmd),
                    attach_stdin: Some(true),
                    attach_stdout: Some(true),
                    attach_stderr: Some(true),
                    tty: Some(true),
                    ..Default::default()
                },
            )
            .await
            .map_err(api_err)?;
        Ok(exec.id)
    }

    pub async fn start_exec(&self, exec_id: &str) -> Result<StartExecResults, DockerError> {
        self.client()?
            .start_exec(
                exec_id,
                Some(StartExecOptions {
                    detach: false,
                    tty: true,
                    output_capacity: None,
                }),
            )
            .await
            .map_err(api_err)
    }

    /// 需要额外参数（镜像名、容器规格、删除选项）的动词也在这里分发；
    /// 参数走 `DockerParams` 强类型枚举，而不是 `args: Value`，字段白名单不可绕过。
    pub async fn execute(
        &self,
        verb: Verb,
        target: Option<&ObjectRef>,
        params: DockerParams,
    ) -> Result<serde_json::Value, DockerError> {
        let need_target = || DockerError::Unsupported(format!("{} 需要指定对象", verb.as_str()));
        let id = || -> Result<String, DockerError> {
            let t = target.ok_or_else(need_target)?;
            if t.id.is_empty() {
                return Err(DockerError::Unsupported(format!(
                    "{} 需要对象 id（不能只用名字）",
                    verb.as_str()
                )));
            }
            Ok(t.id.clone())
        };
        let as_value = |v: serde_json::Value| Ok(v);

        match verb {
            Verb::ContainersList => {
                let rows = self.list_containers().await?;
                Ok(serde_json::to_value(rows).unwrap_or(serde_json::Value::Null))
            }
            Verb::ContainerInspect => {
                let v = self.inspect_container(&id()?).await?;
                Ok(serde_json::to_value(v).unwrap_or(serde_json::Value::Null))
            }
            Verb::ContainerLogs => {
                let tail = match params {
                    DockerParams::ContainerLogs { tail } => tail,
                    _ => 200,
                };
                as_value(serde_json::json!(self.logs(&id()?, tail).await?))
            }
            Verb::ImagesList => {
                let rows = self.list_images().await?;
                Ok(serde_json::to_value(rows).unwrap_or(serde_json::Value::Null))
            }
            Verb::NetworksList => {
                let rows = self.list_networks().await?;
                Ok(serde_json::to_value(rows).unwrap_or(serde_json::Value::Null))
            }
            Verb::VolumesList => {
                let rows = self.list_volumes().await?;
                Ok(serde_json::to_value(rows).unwrap_or(serde_json::Value::Null))
            }
            Verb::Info => self.info().await,
            Verb::Version => self.version().await,
            Verb::Start => {
                self.start_container(&id()?).await?;
                Ok(serde_json::Value::Null)
            }
            Verb::Stop => {
                self.stop_container(&id()?).await?;
                Ok(serde_json::Value::Null)
            }
            Verb::Restart => {
                self.restart_container(&id()?).await?;
                Ok(serde_json::Value::Null)
            }
            Verb::Reload => {
                self.reload_container(&id()?).await?;
                Ok(serde_json::Value::Null)
            }
            Verb::Kill => {
                self.kill_container(&id()?).await?;
                Ok(serde_json::Value::Null)
            }
            Verb::ContainerCreate => match params {
                DockerParams::ContainerCreate(spec) => {
                    let created = self.create_container(&spec).await?;
                    Ok(serde_json::json!({ "id": created }))
                }
                _ => Err(DockerError::Unsupported(
                    "containers.create 需要容器规格".into(),
                )),
            },
            Verb::ContainerRemove => match params {
                DockerParams::ContainerRemove { force } => {
                    self.remove_container(&id()?, force).await?;
                    Ok(serde_json::Value::Null)
                }
                _ => Err(DockerError::Unsupported(
                    "containers.remove 需要显式删除选项".into(),
                )),
            },
            Verb::ContainerUpdate => match params {
                DockerParams::ContainerUpdate(limits) => {
                    if limits.is_empty() {
                        return Err(DockerError::Unsupported(
                            "containers.update 至少需要一个资源字段".into(),
                        ));
                    }
                    self.update_container(&id()?, &limits).await?;
                    Ok(serde_json::Value::Null)
                }
                _ => Err(DockerError::Unsupported(
                    "containers.update 需要资源限制参数".into(),
                )),
            },
            Verb::ComposeUp => match params {
                DockerParams::ComposeUp(project) => self.compose_up(&project).await,
                _ => Err(DockerError::Unsupported(
                    "compose.up 需要已解析的项目计划".into(),
                )),
            },
            Verb::ComposeDown => match params {
                DockerParams::ComposeDown {
                    project,
                    remove_volumes,
                } => self.compose_down(&project, remove_volumes).await,
                _ => Err(DockerError::Unsupported(
                    "compose.down 需要项目名与删卷选项".into(),
                )),
            },
            Verb::Exec => match params {
                DockerParams::Exec { cmd, timeout } if !cmd.is_empty() => {
                    let (code, output, timed_out) =
                        self.exec_capture_impl(&id()?, cmd, timeout).await?;
                    Ok(serde_json::json!({
                        "code": code,
                        "output": output,
                        "timed_out": timed_out,
                    }))
                }
                _ => Err(DockerError::Unsupported(
                    "containers.exec 需要容器目标与非空命令".into(),
                )),
            },
            Verb::ImagePull => match params {
                DockerParams::ImagePull(image) if !image.trim().is_empty() => {
                    self.pull_image(&image).await?;
                    Ok(serde_json::Value::Null)
                }
                _ => Err(DockerError::Unsupported("images.pull 需要镜像引用".into())),
            },
            other => Err(DockerError::Unsupported(format!(
                "{} 需要专用参数，走类型化接口（不在通用分发内）",
                other.as_str()
            ))),
        }
    }

    pub async fn inspect_exec(&self, exec_id: &str) -> Result<serde_json::Value, DockerError> {
        let r = self
            .client()?
            .inspect_exec(exec_id)
            .await
            .map_err(api_err)?;
        serde_json::to_value(r).map_err(|e| DockerError::Api(e.to_string()))
    }

    /// 在容器内跑一条只读命令并收集输出与退出码（用于 `nginx -t` 等校验）。
    ///
    /// 对外签名不变，但实际执行走 [`Self::execute`]：动词 → 分发只有一处，
    /// 需要策略/审计的调用方可以在同一层拦截。
    pub async fn exec_capture(
        &self,
        container: &str,
        cmd: Vec<String>,
    ) -> Result<(i64, String), DockerError> {
        let v = self
            .execute(
                Verb::Exec,
                Some(&exec_target(container)),
                DockerParams::Exec { cmd, timeout: None },
            )
            .await?;
        let (code, output, _) = exec_result(&v);
        Ok((code, output))
    }

    /// 带硬超时的 `exec_capture`：超时后停止等待并**返回已采集的输出**，
    /// 供任务中心把失败尾巴留在日志里。
    ///
    /// Docker Engine 没有 kill exec 的接口，超时只是不再等待；容器内脚本可能
    /// 仍在运行，调用方应在提示里说明并提供重建路径。
    pub async fn exec_capture_timeout(
        &self,
        container: &str,
        cmd: Vec<String>,
        limit: std::time::Duration,
    ) -> Result<(i64, String, bool), DockerError> {
        let v = self
            .execute(
                Verb::Exec,
                Some(&exec_target(container)),
                DockerParams::Exec {
                    cmd,
                    timeout: Some(limit),
                },
            )
            .await?;
        Ok(exec_result(&v))
    }

    /// `exec` 的实际实现：建 exec → 附加收集输出 → 查询退出码。
    ///
    /// 超时只停止等待（Docker 无 kill exec 接口），返回已采集输出与 `timed_out`。
    async fn exec_capture_impl(
        &self,
        container: &str,
        cmd: Vec<String>,
        limit: Option<std::time::Duration>,
    ) -> Result<(i64, String, bool), DockerError> {
        let exec_id = self.create_exec(container, cmd).await?;
        let mut out = String::new();
        let mut truncated = false;
        let mut timed_out = false;
        if let StartExecResults::Attached { mut output, .. } = self.start_exec(&exec_id).await? {
            match limit {
                Some(limit) => {
                    let deadline = tokio::time::Instant::now() + limit;
                    loop {
                        match tokio::time::timeout_at(deadline, output.next()).await {
                            Ok(Some(Ok(v))) => {
                                push_exec_output(&mut out, &v.to_string(), &mut truncated)
                            }
                            Ok(Some(Err(e))) => return Err(api_err(e)),
                            Ok(None) => break,
                            Err(_) => {
                                timed_out = true;
                                break;
                            }
                        }
                    }
                }
                None => {
                    while let Some(chunk) = output.next().await {
                        match chunk {
                            Ok(v) => push_exec_output(&mut out, &v.to_string(), &mut truncated),
                            Err(e) => return Err(api_err(e)),
                        }
                    }
                }
            }
        }
        if timed_out {
            return Ok((-1, out, true));
        }
        let info = self.inspect_exec(&exec_id).await?;
        let code = info.get("ExitCode").and_then(|v| v.as_i64()).unwrap_or(-1);
        Ok((code, out, false))
    }
}
