//! `com.skiff.cron`：计划任务的**纯管理 UI**。
//!
//! 调度已经全部收归内核（`skiff-sched` + `crates/app/src/tasks.rs`）。本插件不再
//! 自带计时器、不再按表达式匹配任务，只把面板上的查看/新建/启停/删除/立即执行
//! 请求翻译成内核 `scheduler` 能力面（`task.*`）调用：
//!
//! - 任务定义、运行历史、下次触发时间都由内核提供，插件重启不丢任务；
//! - 任务执行由内核调度器发起（内置任务走 Rust 执行体，插件任务走 Supervisor）；
//! - 插件只持有 `scheduler:read/manage/run/admin`，不落任何任务状态文件；
//! - 内核在插件作为执行目标期间拒绝其回调 `scheduler`，因此「任务 → 注册新任务」
//!   的自我繁殖链被切断。

use serde_json::{json, Value};
use skiff_plugin_common as common;
use skiff_sdk::{Plugin, RpcError};

mod ops;
mod params;
mod reader;
mod schedule;
mod view;

use ops::*;
use params::*;
use reader::*;
use schedule::*;
use view::*;

/// 任务条数上限（与内核每插件 ≤20 的硬上限一致；UI 侧提前给出人话错误）。
const MAX_JOBS: usize = 20;
const MAX_NAME: usize = 64;
const MAX_KEY: usize = 64;
const MAX_METHOD: usize = 64;
const MAX_PARAMS_BYTES: usize = 4096;
/// 高级参数范围必须与内核 `skiff-sched` 校验保持一致，插件侧只做提前提示。
const DEFAULT_TIMEOUT_SECS: u64 = 30;
const MAX_TIMEOUT_SECS: u64 = 600;
const MAX_RETRIES: u64 = 10;
const MAX_BACKOFF_SECS: u64 = 3600;
const DEFAULT_BACKOFF_SECS: u64 = 30;
/// 本插件创建的任务 id 前缀：编辑/删除只允许落在这个作用域内。
const SELF_TASK_PREFIX: &str = "plugin:com.skiff.cron:";
const BUILTIN_PREFIX: &str = "builtin:";
/// 本插件自己的 id：任务来源 / 表单默认值都记在这里。
const SELF_ID: &str = "com.skiff.cron";

fn main() {
    let plugin = match Plugin::from_env() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("启动失败: {e}");
            std::process::exit(1);
        }
    };
    let p = plugin.clone();
    if let Err(e) = plugin.serve(move |method, params| match method {
        // 旧插件 RPC 名称保留为薄别名：面板 UI（app.js）与旧调用方都能平滑切换。
        "jobs.list" | "list" | "jobs" => list(&p, &params),
        "jobs.create" | "create" => create(&p, &normalize_params(&params)),
        // 编辑已有任务：与新建共用弹窗，但走 `task.update`，不改任务身份（id/kind/source）。
        "jobs.update" | "update" => update_job(&p, &normalize_params(&params)),
        "jobs.toggle" | "toggle" => toggle(&p, &normalize_params(&params)),
        "jobs.remove" | "remove" => remove(&p, &params),
        "jobs.run" | "run" => run_now(&p, &params),
        "jobs.reschedule" | "reschedule" => reschedule(&p, &normalize_params(&params)),
        // 新壳编辑表单：按 query 里的 job 预填，空 id 表示新建。
        "detail" => detail(&p, &params),
        "targets" => targets(&p),
        "schedule.describe" | "schedule" => schedule_describe(&params),
        "schedule.build" => schedule_build(&params),
        "config" => Ok(config(&p)),
        other => Err(RpcError::method_not_found(other)),
    }) {
        eprintln!("服务异常退出: {e}");
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tokens_reject_paths_and_empty_values() {
        assert!(valid_token("com.skiff.nginx", 128));
        assert!(valid_token("site-a.v1", MAX_KEY));
        assert!(!valid_token("", MAX_KEY));
        assert!(!valid_token("../evil", MAX_KEY));
        assert!(!valid_token("a b", MAX_KEY));
        assert!(!valid_token(&"x".repeat(MAX_KEY + 1), MAX_KEY));
        assert!(valid_method("backup"));
        assert!(valid_method("jobs.create"));
        assert!(!valid_method(""));
    }

    #[test]
    fn task_view_maps_to_legacy_job_shape_without_mutating() {
        let task = json!({
            "id": "plugin:com.skiff.cron:nightly",
            "name": "夜间备份",
            "expr": "0 3 * * *",
            "enabled": true,
            "state": "idle",
            "lifecycle": "enabled",
            "source": SELF_ID,
            "target": "com.skiff.nginx",
            "method": "backup",
            "key": "nightly",
            "payload": {"name": "夜间备份"},
            "last": {"at": 1700000000, "result": "ok", "detail": ""},
            "next_run": {"at": 1700003600, "text": "2023-11-15 03:00:00"},
        });
        let job = task_to_job(&task);
        assert_eq!(job["id"], "plugin:com.skiff.cron:nightly");
        assert_eq!(job["source"], "ui");
        assert_eq!(job["expr"], "0 3 * * *");
        assert_eq!(job["expr_human"], "每天 03:00 执行");
        assert_eq!(job["next_run"]["text"], "2023-11-15 03:00:00");
        assert_eq!(job["last"]["result"], "ok");
        // 纯映射：输入不被改写
        assert!(task.get("next_run").is_some());
        assert!(job.get("tick").is_none());
    }

    #[test]
    fn list_filters_keep_ui_and_system_tasks() {
        let body = json!({"tasks": [
            {"id": "a", "source": "ui", "target": "x", "expr": "0 3 * * *"},
            {"id": "b", "source": "system", "target": "x", "expr": "0 4 * * 0"},
            {"id": "c", "source": "com.skiff.guard", "target": "y", "expr": "* * * * *"},
        ]});
        assert_eq!(jobs_of(&body).len(), 3);
        // source=ui → ui + system；source=system 只留 system
        let only = |s: &str| {
            jobs_of(&body)
                .into_iter()
                .filter(|j| {
                    let src = j["source"].as_str().unwrap_or("");
                    src == s
                })
                .count()
        };
        assert_eq!(only("system"), 1);
        assert_eq!(only("com.skiff.guard"), 1);
    }

    /// 403 不都等于权限不足：内置任务保护保留内核原文，只有「缺少」才补授权指引。
    #[test]
    fn call_err_only_hints_when_permission_is_missing() {
        let builtin = "协议错误: 内核返回 HTTP 403: 内置任务不可删除（只能停用）";
        assert_eq!(
            call_err("builtin:db-vacuum", builtin),
            builtin,
            "内置任务保护不应套授权提示"
        );
        let busy = "协议错误: 内核返回 HTTP 403: 插件正在执行任务，不能再调用 scheduler";
        assert_eq!(call_err("调度器", busy), busy, "执行中互斥不应套授权提示");
        let denied = "协议错误: 内核返回 HTTP 403: 缺少 scheduler:manage";
        assert!(
            call_err("调度器", denied).contains("请确认计划任务持有 scheduler 权限"),
            "真正的权限不足应补授权指引"
        );
    }

    #[test]
    fn require_id_rejects_blank_and_trims() {
        assert!(require_id(&json!({})).is_err());
        assert!(require_id(&json!({"id": "   "})).is_err());
        assert_eq!(require_id(&json!({"id": " j1 "})).unwrap(), "j1");
    }

    #[test]
    fn preset_json_round_trips_every_kind() {
        use skiff_cron::Preset;
        let presets = [
            Preset::Minutes { every: 5 },
            Preset::Hours { every: 2 },
            Preset::Daily { hour: 3, minute: 0 },
            Preset::Weekly {
                days: vec![1, 3, 5],
                hour: 9,
                minute: 30,
            },
            Preset::Monthly {
                day: 1,
                hour: 4,
                minute: 0,
            },
            Preset::Weekdays { hour: 9, minute: 0 },
        ];
        for preset in presets {
            let value = preset_to_json(&preset);
            assert_eq!(preset_from_json(&value).unwrap(), preset, "{value}");
        }
    }

    #[test]
    fn advanced_patch_only_writes_explicit_fields() {
        let none = advanced_patch(&json!({})).unwrap();
        assert!(none.is_empty(), "未改高级项不得产生补丁");

        let patch = advanced_patch(&json!({
            "timeout_secs": 120,
            "retry_max": 2,
            "backoff_secs": 45,
            "concurrency": "queue_one",
        }))
        .unwrap();
        assert_eq!(patch["timeout_secs"], 120);
        assert_eq!(patch["retry"]["max"], 2);
        assert_eq!(patch["retry"]["backoff_secs"], json!([45]));
        assert_eq!(patch["concurrency"], "queue_one");

        // 0 次重试不带退避数组。
        let zero = advanced_patch(&json!({"retry_max": 0, "backoff_secs": 30})).unwrap();
        assert_eq!(zero["retry"]["backoff_secs"], json!([]));
    }

    #[test]
    fn advanced_patch_rejects_out_of_range_values() {
        assert!(advanced_patch(&json!({"timeout_secs": 0})).is_err());
        assert!(advanced_patch(&json!({"timeout_secs": MAX_TIMEOUT_SECS + 1})).is_err());
        assert!(advanced_patch(&json!({"retry_max": MAX_RETRIES + 1})).is_err());
        assert!(advanced_patch(&json!({"retry_max": 1, "backoff_secs": 0})).is_err());
        assert!(advanced_patch(&json!({"concurrency": "parallel"})).is_err());
    }

    #[test]
    fn read_params_object_requires_json_object() {
        assert!(read_params_object(&json!({"params": []})).is_err());
        assert!(read_params_object(&json!({"params": "x"})).is_err());
        assert_eq!(
            read_params_object(&json!({"params": {"k": 1}})).unwrap(),
            Some(json!({"k": 1}))
        );
        assert_eq!(read_params_object(&json!({})).unwrap(), None);
        // schema 的 textarea 给字符串，这里解析成对象。
        assert_eq!(
            read_params_object(&json!({"params_json": "{\"k\":2}"})).unwrap(),
            Some(json!({"k": 2}))
        );
        assert!(read_params_object(&json!({"params_json": "[1]"})).is_err());
        assert!(read_params_object(&json!({"params_json": "{bad"})).is_err());
        assert_eq!(
            read_params_object(&json!({"params_json": "  "})).unwrap(),
            None
        );
    }

    #[test]
    fn form_values_are_normalized() {
        let v = normalize_params(&json!({
            "name": " 夜间备份 ",
            "target": " com.skiff.ftp ",
            "method": " accounts ",
            "expr": " 0 3 * * * ",
            "timeout_secs": "120",
            "retry_max": "2",
            "backoff_secs": "45",
            "enabled": "false",
            "params_json": "{\"a\":1}",
        }));
        assert_eq!(v["name"], json!("夜间备份"));
        assert_eq!(v["target"], json!("com.skiff.ftp"));
        assert_eq!(v["method"], json!("accounts"));
        assert_eq!(v["expr"], json!("0 3 * * *"));
        assert_eq!(v["timeout_secs"], json!(120));
        assert_eq!(v["retry_max"], json!(2));
        assert_eq!(v["backoff_secs"], json!(45));
        assert_eq!(v["enabled"], json!(false));
        assert_eq!(v["params_json"], json!("{\"a\":1}"));
    }

    #[test]
    fn job_view_gets_display_fields() {
        let job = decorate_job(
            json!({
                "id": "plugin:com.skiff.cron:nightly",
                "name": "夜间备份",
                "expr": "0 3 * * *",
                "expr_human": "每天 03:00 执行",
                "enabled": false,
                "state": "blocked",
                "lifecycle": "blocked",
                "blocked_reason": "目标插件未启用",
                "source": "ui",
                "target": "com.skiff.ftp",
                "method": "accounts",
                "last": { "at": 1_700_000_000u64, "result": "ok" },
                "next_run": { "text": "2026-11-14 03:00:00" },
            }),
            1_700_000_600,
        );
        assert_eq!(job["builtin"], json!(false));
        assert_eq!(job["own"], json!(true));
        assert_eq!(job["editable"], json!(true));
        assert_eq!(job["last_text"], json!("10 分钟前 · 成功"));
        assert_eq!(job["next_text"], json!("2026-11-14 03:00:00"));
        assert_eq!(job["state_text"], json!("已阻塞：目标插件未启用"));
        assert_eq!(job["source_text"], json!("本面板"));
        assert_eq!(job["target_method_text"], json!("com.skiff.ftp / accounts"));
        assert_eq!(job["toggle_text"], json!("启用"));
        assert_eq!(job["toggle_enabled"], json!(true));
    }

    #[test]
    fn build_and_describe_share_one_translation() {
        let built = schedule_build(&json!({
            "preset": {"kind": "daily", "hour": 3, "minute": 0}
        }))
        .unwrap();
        assert_eq!(built["ok"], true);
        assert_eq!(built["expr"], "0 3 * * *");
        assert_eq!(built["human"], "每天 03:00 执行");

        let described = schedule_describe(&json!({"expr": "0 3 * * *"})).unwrap();
        assert_eq!(described["valid"], true);
        assert_eq!(described["expr"], "0 3 * * *");
        assert_eq!(described["preset"]["kind"], "daily");
        assert_eq!(described["human"], "每天 03:00 执行");
    }

    #[test]
    fn unmatched_expression_falls_back_to_custom_without_losing_text() {
        let described = schedule_describe(&json!({"expr": "0,30 9 * * *"})).unwrap();
        assert_eq!(described["valid"], true);
        assert!(described["preset"].is_null(), "不该硬套预设");
        assert_eq!(described["expr"], "0,30 9 * * *");
        assert_eq!(described["human"], "");
    }

    #[test]
    fn invalid_expression_is_reported_clearly() {
        for bad in ["* * * *", "60 * * * *", "@reboot", "0 0 0 * *"] {
            let described = schedule_describe(&json!({ "expr": bad })).unwrap();
            assert_eq!(described["valid"], false, "{bad:?}");
            assert_eq!(described["expr"], bad, "原文不能丢");
            assert!(
                described["error"].as_str().unwrap_or("").contains("5 段"),
                "{bad:?} 应给出明确报错"
            );
        }
    }

    #[test]
    fn expr_from_params_prefers_preset_and_validates_custom() {
        let from_preset = expr_from_params(
            &json!({"preset": {"kind": "weekdays", "hour": 9, "minute": 0}}),
            Some("0 3 * * *"),
        )
        .unwrap();
        assert_eq!(from_preset, "0 9 * * 1-5");

        let from_custom = expr_from_params(&json!({"expr": "15 2 * * 6"}), None).unwrap();
        assert_eq!(from_custom, "15 2 * * 6");

        let defaulted = expr_from_params(&json!({}), Some("0 3 * * *")).unwrap();
        assert_eq!(defaulted, "0 3 * * *");

        let bad = expr_from_params(&json!({"expr": "0 25 * * *"}), None).unwrap_err();
        assert!(bad.contains("5 段"), "非法表达式要给人话提示：{bad}");

        let missing = expr_from_params(&json!({}), None).unwrap_err();
        assert!(missing.contains("缺少 preset 或 expr"));
    }

    #[test]
    fn out_of_range_preset_returns_inline_error() {
        let built = schedule_build(&json!({
            "preset": {"kind": "minutes", "every": 60}
        }))
        .unwrap();
        assert_eq!(built["ok"], false);
        assert!(
            built["error"].as_str().unwrap_or("").contains("1–59"),
            "越界要给出范围：{built}"
        );
    }
}
