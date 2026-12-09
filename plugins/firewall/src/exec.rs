use super::*;

// ── exec 辅助 ──
//
// 两条通道分工（`docs/contract/KERNEL_EXEC_CONTRACT.md` §2）：

// - **轻量**（`host_exec_light`）：只读探测 / 版本查询。不建作业、不抢同插件唯一
//   活跃槽位，一页十几条探测可以并发跑；
// - **作业化**（`host_exec_full`）：有副作用、可能耗时（改规则、装包、重启服务），
//   过程输出与取消都在任务中心。

/// 只读探测：结果只看 `success`，不抛错（探测失败=不可用）。
pub(super) fn light_probe(p: &Plugin, binary: &str, argv: &[&str]) -> bool {
    p.host_exec_light(binary, argv, Some(10))
        .map(|o| o.get("success").and_then(Value::as_bool) == Some(true))
        .unwrap_or(false)
}

/// 只读查询：成功返回 stdout，非零退出转成 `RpcError`（与 `exec_ok` 同口径）。
pub(super) fn light_ok(
    p: &Plugin,
    binary: &str,
    argv: &[&str],
    t: u64,
) -> Result<String, RpcError> {
    let out = p
        .host_exec_light(binary, argv, Some(t))
        .map_err(common::rpc_err)?;
    let stdout = out.get("stdout").and_then(Value::as_str).unwrap_or("");
    let stderr = out.get("stderr").and_then(Value::as_str).unwrap_or("");
    if out.get("success").and_then(Value::as_bool) != Some(true) {
        let code = out.get("code").and_then(Value::as_i64).unwrap_or(-1);
        let detail = first_nonempty(stderr, stdout);
        return Err(RpcError::internal(format!(
            "{binary} 退出码 {code}：{}",
            if detail.trim().is_empty() {
                "未知"
            } else {
                detail.trim()
            }
        )));
    }
    Ok(first_nonempty(stdout, stderr).to_string())
}

/// 只读查询（不判成败）：`systemctl is-active` 这类「非零退出也是有效答案」的用。
pub(super) fn light_any(
    p: &Plugin,
    binary: &str,
    argv: &[&str],
    t: u64,
) -> Result<String, RpcError> {
    let out = p
        .host_exec_light(binary, argv, Some(t))
        .map_err(common::rpc_err)?;
    let stdout = out.get("stdout").and_then(Value::as_str).unwrap_or("");
    let stderr = out.get("stderr").and_then(Value::as_str).unwrap_or("");
    Ok(first_nonempty(stdout, stderr).to_string())
}

// 作业化的 `exec_raw` / `exec_ok` / `exec_any` 已收进 `skiff-plugin-common`
// （响应解读单一来源，见该 crate 的 `exec_outcome`）；这里只保留本插件专用的
// 轻量通道辅助。

/// 两路输出取第一个非空（`trim` 后）的；都为空返回空串。
///
/// 内核的 `stdout`/`stderr` 字段**恒定存在**（可能为空串），不能用
/// `or_else`：`Some("")` 会让真实的另一路输出永远读不到。
fn first_nonempty<'a>(primary: &'a str, fallback: &'a str) -> &'a str {
    if primary.trim().is_empty() {
        fallback
    } else {
        primary
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn first_nonempty_skips_blank_streams() {
        // 字段存在但为空串时，必须回退另一路（`or_else` 在这里失效）。
        assert_eq!(first_nonempty("", "err"), "err");
        assert_eq!(first_nonempty(" \n", "err"), "err");
        assert_eq!(first_nonempty("out", "err"), "out");
        assert_eq!(first_nonempty("", ""), "");
    }
}
