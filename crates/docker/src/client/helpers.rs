//! 纯辅助：exec 输出截断、目标引用、日志选项与容器配置映射。

use super::*;

/// 把 exec 输出追加到缓冲；超过上限后只写一次截断标记，后续 chunk 丢弃。
///
/// 调用方仍需继续消费流（否则容器侧可能阻塞在写端），这里只负责不再吃内存。
pub(super) fn push_exec_output(out: &mut String, chunk: &str, truncated: &mut bool) {
    if *truncated {
        return;
    }
    let room = EXEC_OUTPUT_MAX_BYTES.saturating_sub(out.len());
    if chunk.len() <= room {
        out.push_str(chunk);
        return;
    }
    let mut cut = room.min(chunk.len());
    while cut > 0 && !chunk.is_char_boundary(cut) {
        cut -= 1;
    }
    out.push_str(&chunk[..cut]);
    out.push_str("\n[输出超过 1 MiB，已截断]\n");
    *truncated = true;
}

/// `exec` 目标：`execute` 只认 `id`，这里把容器名同时填进 `id`。
///
/// Docker 的容器引用既接受 id 也接受 name，因此旧的 `exec_capture(container)`
/// 调用点无需改签名。
pub(super) fn exec_target(container: &str) -> ObjectRef {
    ObjectRef {
        id: container.to_string(),
        name: container.to_string(),
        labels: std::collections::BTreeMap::new(),
    }
}

/// 解析 `exec` 返回值；字段缺失按失败码 `-1`、非超时处理。
pub(super) fn exec_result(v: &serde_json::Value) -> (i64, String, bool) {
    let code = v.get("code").and_then(|x| x.as_i64()).unwrap_or(-1);
    let output = v
        .get("output")
        .and_then(|x| x.as_str())
        .unwrap_or_default()
        .to_string();
    let timed_out = v
        .get("timed_out")
        .and_then(|x| x.as_bool())
        .unwrap_or(false);
    (code, output, timed_out)
}

pub(super) fn logs_options(tail: usize, follow: bool) -> qp::LogsOptions {
    qp::LogsOptions {
        follow,
        stdout: true,
        stderr: true,
        since: 0,
        until: 0,
        timestamps: true,
        tail: tail.to_string(),
    }
}

pub(super) fn to_row(c: ContainerSummary) -> ContainerRow {
    let labels: std::collections::BTreeMap<String, String> =
        c.labels.unwrap_or_default().into_iter().collect();
    let name = c
        .names
        .unwrap_or_default()
        .first()
        .map(|n| n.trim_start_matches('/').to_string())
        .unwrap_or_default();
    let protected = labels
        .get(crate::policy::LABEL_PROTECTED)
        .map(|v| v == "true")
        .unwrap_or(false)
        || name == "skiff";
    let unprotected_kernel = !protected
        && labels
            .get(crate::policy::LABEL_PROJECT)
            .is_some_and(|project| project == "sites");
    ContainerRow {
        id: c.id.unwrap_or_default(),
        name,
        image: c.image.unwrap_or_default(),
        image_id: c.image_id.unwrap_or_default(),
        state: c
            .state
            .map(|s| state_str(s).to_string())
            .unwrap_or_default(),
        status: c.status.unwrap_or_default(),
        project: labels
            .get(crate::policy::LABEL_PROJECT)
            .or_else(|| labels.get("com.docker.compose.project"))
            .cloned(),
        owner: labels.get(crate::policy::LABEL_OWNER).cloned(),
        labels,
        protected,
        unprotected_kernel,
    }
}

pub(super) fn state_str(s: ContainerSummaryStateEnum) -> &'static str {
    match s {
        ContainerSummaryStateEnum::CREATED => "created",
        ContainerSummaryStateEnum::RUNNING => "running",
        ContainerSummaryStateEnum::PAUSED => "paused",
        ContainerSummaryStateEnum::RESTARTING => "restarting",
        ContainerSummaryStateEnum::EXITED => "exited",
        ContainerSummaryStateEnum::REMOVING => "removing",
        ContainerSummaryStateEnum::DEAD => "dead",
        _ => "",
    }
}

pub(super) fn build_config(spec: &ContainerSpec) -> ContainerCreateBody {
    let mut port_bindings: bollard::models::PortMap = HashMap::new();
    for p in &spec.ports {
        let key = format!(
            "{}/{}",
            p.container,
            p.protocol.clone().unwrap_or_else(|| "tcp".into())
        );
        port_bindings
            .entry(key)
            .or_insert_with(|| Some(Vec::new()))
            .get_or_insert_with(Vec::new)
            .push(PortBinding {
                host_ip: None,
                host_port: Some(p.host.to_string()),
            });
    }

    let mounts: Vec<DockerMount> = spec
        .mounts
        .iter()
        .map(|m| match m {
            crate::policy::Mount::Volume {
                source,
                target,
                read_only,
            } => DockerMount {
                target: Some(target.clone()),
                source: Some(source.clone()),
                typ: Some(MountType::VOLUME),
                read_only: Some(*read_only),
                ..Default::default()
            },
            crate::policy::Mount::Bind {
                source,
                target,
                read_only,
            } => DockerMount {
                target: Some(target.clone()),
                source: Some(source.clone()),
                typ: Some(MountType::BIND),
                read_only: Some(*read_only),
                ..Default::default()
            },
        })
        .collect();

    let restart_policy = spec.restart.as_ref().map(|r| RestartPolicy {
        name: Some(match r.as_str() {
            "always" => RestartPolicyNameEnum::ALWAYS,
            "unless-stopped" => RestartPolicyNameEnum::UNLESS_STOPPED,
            "no" => RestartPolicyNameEnum::NO,
            _ => RestartPolicyNameEnum::ON_FAILURE,
        }),
        maximum_retry_count: r
            .strip_prefix("on-failure:")
            .and_then(|n| n.parse::<i64>().ok()),
    });

    let healthcheck = spec.healthcheck.as_ref().map(|h| HealthConfig {
        test: Some(h.test.clone()),
        interval: h.interval_secs.map(|s| s.saturating_mul(1_000_000_000)),
        timeout: h.timeout_secs.map(|s| s.saturating_mul(1_000_000_000)),
        retries: h.retries,
        start_period: None,
        start_interval: None,
    });

    let networking_config = if spec.networks.is_empty() || spec.network_mode.is_some() {
        None
    } else {
        let mut endpoints = HashMap::new();
        for (idx, net) in spec.networks.iter().enumerate() {
            let mut endpoint = bollard::models::EndpointSettings::default();
            if idx == 0 {
                if let Some(ip) = spec.network_ip.as_ref().filter(|ip| !ip.is_empty()) {
                    endpoint.ipam_config = Some(bollard::models::EndpointIpamConfig {
                        ipv4_address: Some(ip.clone()),
                        ..Default::default()
                    });
                }
            }
            endpoints.insert(net.clone(), endpoint);
        }
        Some(NetworkingConfig {
            endpoints_config: Some(endpoints),
        })
    };

    let log_config = spec.log_driver.as_ref().map(|driver| HostConfigLogConfig {
        typ: Some(driver.clone()),
        config: Some({
            let mut opts = HashMap::new();
            if let Some(size) = &spec.log_max_size {
                opts.insert("max-size".to_string(), size.clone());
                opts.insert("max-file".to_string(), "3".to_string());
            }
            opts
        }),
    });

    ContainerCreateBody {
        image: Some(spec.image.clone()),
        cmd: spec.command.clone(),
        entrypoint: spec.entrypoint.clone(),
        env: Some(
            spec.env
                .iter()
                .map(|(k, v)| format!("{k}={v}"))
                .collect::<Vec<_>>(),
        ),
        labels: Some(
            spec.labels
                .iter()
                .map(|(k, v)| (k.clone(), v.clone()))
                .collect(),
        ),
        host_config: Some(HostConfig {
            port_bindings: if spec.network_mode.is_some() {
                None
            } else {
                Some(port_bindings)
            },
            mounts: Some(mounts),
            restart_policy,
            network_mode: spec.network_mode.clone(),
            log_config,
            memory: spec.memory_limit_mb.map(|m| m.saturating_mul(1024 * 1024)),
            memory_swap: spec.memory_swap_mb.map(|m| {
                if m < 0 {
                    m
                } else {
                    m.saturating_mul(1024 * 1024)
                }
            }),
            nano_cpus: spec.nano_cpus,
            pids_limit: spec.pids_limit,
            cpu_shares: spec.cpu_shares,
            cpu_period: spec.cpu_period,
            cpu_quota: spec.cpu_quota,
            ..Default::default()
        }),
        healthcheck,
        networking_config,
        ..Default::default()
    }
}
