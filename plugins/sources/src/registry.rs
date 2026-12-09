use super::*;

// ---------------------------------------------------------------- 镜像源

pub(super) fn probe_registry(base: &str) -> Value {
    let base = base.trim().trim_end_matches('/').to_string();
    match registry_sample(&base) {
        Ok(sample) => sample_done(&base, &sample),
        Err(e) => probe_error(&base, &e),
    }
}

pub(super) fn registry_sample(base: &str) -> Result<Sample, String> {
    let agent = agent();
    let manifest_url = format!("{base}/v2/{PROBE_REPO}/manifests/{PROBE_TAG}");

    let mut token: Option<String> = None;
    let mut via_token = false;
    let manifest = match get_json(&agent, &manifest_url, None) {
        Ok(v) => v,
        Err(ProbeError::Auth(challenge)) => {
            let t = fetch_token(&agent, &challenge, PROBE_REPO)?;
            let v = get_json(&agent, &manifest_url, Some(&t)).map_err(|e| e.text())?;
            via_token = true;
            token = Some(t);
            v
        }
        Err(e) => return Err(e.text()),
    };

    // `alpine:latest` 通常是多架构 index，要再取一次子清单才是层列表。
    let digest = match first_layer(&manifest) {
        Some(d) => d,
        None => {
            let child = child_for_amd64(&manifest)
                .ok_or_else(|| "清单既无 layers，也没有 linux/amd64 子清单".to_string())?;
            let child_url = format!("{base}/v2/{PROBE_REPO}/manifests/{child}");
            let child_manifest =
                get_json(&agent, &child_url, token.as_deref()).map_err(|e| e.text())?;
            first_layer(&child_manifest).ok_or_else(|| "子清单无 layers".to_string())?
        }
    };
    let blob_url = format!("{base}/v2/{PROBE_REPO}/blobs/{digest}");
    let (bytes, elapsed) = read_range(&agent, &blob_url, token.as_deref())?;
    Ok(Sample {
        kind: "blob",
        bytes,
        elapsed,
        via_token,
    })
}

pub(super) fn apply_registry(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let raw = common::param_str(params, "mirrors");
    let mirrors = parse_mirrors(&raw).map_err(RpcError::invalid_params)?;

    // 读不到就中止：按空配置合并会整文件覆盖，把 data-root / log-driver 冲掉。
    let existing = plugin.fs_host_read_text(DAEMON_JSON).map_err(|_| {
        RpcError::internal(
            "读不到 /etc/docker/daemon.json。请先在「设置 → Docker」保存一次镜像源，或确认文件权限",
        )
    })?;
    let merged = merge_daemon_json(&existing, &mirrors).map_err(RpcError::invalid_params)?;
    if merged.trim() == existing.trim() {
        return Ok(json!({ "ok": true, "written": false, "note": "镜像源未变化" }));
    }

    plugin
        .fs_host_write_text(DAEMON_JSON, &merged)
        .map_err(common::rpc_err)?;

    // SIGHUP 热重载：不重启进程、不动运行中的容器。
    let reload = plugin.host_exec(SYSTEMCTL, &["reload", "docker"]);
    if let Err(e) = reload {
        // 写回原文，避免「文件改了但没生效」这种半截状态。
        let _ = plugin.fs_host_write_text(DAEMON_JSON, &existing);
        return Err(common::rpc_err(e));
    }

    match effective_mirrors(plugin) {
        Ok(actual) if same_mirrors(&actual, &mirrors) => Ok(json!({
            "ok": true,
            "written": true,
            "applied": "reload",
            "note": "已生效（热重载），运行中的容器未受影响",
        })),
        Ok(actual) => {
            let _ = plugin.fs_host_write_text(DAEMON_JSON, &existing);
            let _ = plugin.host_exec(SYSTEMCTL, &["reload", "docker"]);
            Err(RpcError::internal(format!(
                "重载后 Docker 未切换到新镜像源（当前 {} 条），已还原",
                actual.len()
            )))
        }
        Err(e) => {
            let _ = plugin.fs_host_write_text(DAEMON_JSON, &existing);
            let _ = plugin.host_exec(SYSTEMCTL, &["reload", "docker"]);
            Err(RpcError::internal(format!(
                "无法确认是否生效（{e}），已还原为原配置"
            )))
        }
    }
}
