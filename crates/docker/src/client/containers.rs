//! 容器生命周期：列表、详情、启停/重建、日志流。

use super::*;

impl DockerService {
    pub async fn list_containers(&self) -> Result<Vec<ContainerRow>, DockerError> {
        let items = self
            .client()?
            .list_containers(Some(qp::ListContainersOptions {
                all: true,
                ..Default::default()
            }))
            .await
            .map_err(api_err)?;
        Ok(items.into_iter().map(to_row).collect())
    }

    pub async fn inspect_container(
        &self,
        id: &str,
    ) -> Result<ContainerInspectResponse, DockerError> {
        self.client()?
            .inspect_container(id, None::<qp::InspectContainerOptions>)
            .await
            .map_err(api_err)
    }

    /// 由**引擎状态**重建对象视图，供能力面授权判定使用。
    ///
    /// 插件请求体里的 `name`/`labels` 一律不采信：`io.skiff.owner`、
    /// `io.skiff.protected` 是授权输入，若由调用方自报就能伪造「自己的容器」，
    /// 进而对任意 id 执行非破坏性动词。这里按完整 id 精确匹配，不做前缀猜测。
    pub async fn object_ref(&self, id: &str) -> Result<ObjectRef, DockerError> {
        if id.is_empty() {
            return Err(DockerError::Unsupported("缺少容器 id".into()));
        }
        let rows = self.list_containers().await?;
        let row = rows
            .into_iter()
            .find(|c| c.id == id)
            .ok_or_else(|| DockerError::Api(format!("容器不存在: {id}")))?;
        Ok(ObjectRef {
            id: row.id,
            name: row.name,
            labels: row.labels,
        })
    }

    /// 镜像元数据：只读、按 image id 取，用于读取 `*_VERSION` 与 repo digest。
    pub async fn inspect_image(&self, image: &str) -> Result<ImageInfo, DockerError> {
        let i = self.client()?.inspect_image(image).await.map_err(api_err)?;
        let config = i.config.unwrap_or_default();
        Ok(ImageInfo {
            id: i.id.unwrap_or_default(),
            env: config.env.unwrap_or_default(),
            repo_digests: i.repo_digests.unwrap_or_default(),
            tags: i.repo_tags.unwrap_or_default(),
            user: config.user,
            entrypoint: config.entrypoint.unwrap_or_default(),
        })
    }

    pub async fn start_container(&self, id: &str) -> Result<(), DockerError> {
        let result = self
            .client()?
            .start_container(id, None::<qp::StartContainerOptions>)
            .await
            .map_err(api_err);
        match result {
            // 容器本来就在跑：Docker 返回 304，与 `stop_container` 同一口径按幂等成功处理。
            Err(DockerError::NotModified) => Ok(()),
            other => other,
        }
    }

    pub async fn stop_container(&self, id: &str) -> Result<(), DockerError> {
        let result = self
            .client()?
            .stop_container(
                id,
                Some(qp::StopContainerOptions {
                    signal: None,
                    t: Some(10),
                }),
            )
            .await
            .map_err(api_err);
        match result {
            // 容器本来就没在跑：Docker 返回 304，按幂等成功处理。
            Err(DockerError::NotModified) => Ok(()),
            other => other,
        }
    }

    pub async fn restart_container(&self, id: &str) -> Result<(), DockerError> {
        self.client()?
            .restart_container(
                id,
                Some(qp::RestartContainerOptions {
                    signal: None,
                    t: Some(10),
                }),
            )
            .await
            .map_err(api_err)
    }

    /// 资源限制热更新（`containers.update`）。只提交显式给出的字段；
    /// `0` 表示清除该上限，`-1` 只用于交换区/CPU 配额的「不限制」语义。
    pub async fn update_container(
        &self,
        id: &str,
        limits: &ResourceLimits,
    ) -> Result<(), DockerError> {
        let body = ContainerUpdateBody {
            cpu_shares: limits.cpu_shares,
            cpu_period: limits.cpu_period,
            cpu_quota: limits.cpu_quota,
            memory: limits
                .memory_limit_mb
                .map(|mb| mb.saturating_mul(1024 * 1024)),
            memory_swap: limits.memory_swap_mb.map(|mb| {
                if mb < 0 {
                    mb
                } else {
                    mb.saturating_mul(1024 * 1024)
                }
            }),
            pids_limit: limits.pids_limit,
            ..Default::default()
        };
        self.client()?
            .update_container(id, body)
            .await
            .map_err(api_err)
    }

    /// 默认信号（SIGKILL）。自定义信号不在通用 kill 通道里，避免「用 SIGUSR 干别的」。
    pub async fn kill_container(&self, id: &str) -> Result<(), DockerError> {
        self.client()?
            .kill_container(id, Some(qp::KillContainerOptions::default()))
            .await
            .map_err(api_err)
    }

    /// 向容器 PID1 发固定 SIGUSR2：仅 PHP-FPM 池配置热重载使用，不暴露任意信号。
    ///
    /// 与 `kill_container` 分开命名，避免把「可指定信号」误当成通用能力；
    /// 容器未运行时 Engine 返回 409，由调用方决定是跳过还是报错。
    pub async fn reload_container(&self, id: &str) -> Result<(), DockerError> {
        self.client()?
            .kill_container(
                id,
                Some(qp::KillContainerOptions {
                    signal: "SIGUSR2".to_string(),
                }),
            )
            .await
            .map_err(api_err)
    }

    /// 一次性取最近 `tail` 行日志（详情页首屏）。
    pub async fn logs(&self, id: &str, tail: usize) -> Result<String, DockerError> {
        let mut stream = self.client()?.logs(id, Some(logs_options(tail, false)));
        let mut out = String::new();
        while let Some(chunk) = stream.next().await {
            match chunk {
                Ok(line) => out.push_str(&line.to_string()),
                Err(e) => return Err(api_err(e)),
            }
        }
        Ok(out)
    }

    /// 跟随日志（SSE）。断连由调用方 drop 流，Docker 侧连接随之关闭（§6.2）。
    pub fn stream_logs(
        &self,
        id: String,
        tail: usize,
    ) -> impl Stream<Item = Result<String, DockerError>> + Send + 'static {
        let client = self.docker.clone();
        async_stream::stream! {
            let Some(client) = client else {
                yield Err(DockerError::Unavailable("未连接 Docker".into()));
                return;
            };
            let mut s = client.logs(&id, Some(logs_options(tail, true)));
            while let Some(chunk) = s.next().await {
                match chunk {
                    Ok(line) => yield Ok(line.to_string()),
                    Err(e) => {
                        yield Err(api_err(e));
                        return;
                    }
                }
            }
        }
    }
}
