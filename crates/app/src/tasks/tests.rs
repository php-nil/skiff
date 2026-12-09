//! `TaskService` 的行为用例：manifest 刷新/回收、重入封锁、缓冲限速、内置任务保护。

use std::sync::Arc;
use std::time::Duration;

use serde_json::json;
use skiff_sched::{
    AuditActor, Clock, Schedule, TaskKind, TaskPatch, TaskSource, TaskSpec, TaskState,
};
use skiff_store::{Db, Grant, NewSite, PluginRecord, TaskRunRow};

use super::seed::MANIFEST_TASK_ACTOR;
use super::service::{Gate, TaskService};
use super::PUSH_PER_SECOND;
use super::{
    audit_cutoff, site_backup_task_id, AUDIT_PRUNE_TASK_ID, BUILTIN_AUDIT_PRUNE, BUILTIN_DB_VACUUM,
    BUILTIN_SITE_BACKUP, DB_VACUUM_TASK_ID, KERNEL_API, TRASH_PRUNE_TASK_ID,
};

fn service(dir: &tempfile::TempDir) -> Arc<TaskService> {
    let db = Arc::new(Db::open(dir.path().join("skiff.db")).unwrap());
    db.create_site(&NewSite {
        domain: "example.com".into(),
        root_dir: dir.path().join("www/example.com").display().to_string(),
        site_type: skiff_store::TYPE_STATIC.into(),
        runtime_id: None,
        proxy_target: None,
        proxy_websocket: false,
    })
    .unwrap();
    std::fs::create_dir_all(dir.path().join("www/example.com")).unwrap();
    let supervisor = Arc::new(skiff_plugin::Supervisor::new(
        skiff_plugin::SupervisorConfig::new(dir.path().to_path_buf(), dir.path().to_path_buf()),
        db.clone(),
    ));
    let jobs = Arc::new(crate::jobs::JobService::new(Arc::clone(&db)));
    TaskService::open(
        db,
        jobs,
        supervisor,
        dir.path().join("www"),
        dir.path().to_path_buf(),
        30,
    )
    .unwrap()
}

fn manifest_with_task(
    version: &str,
    expr: &str,
    method: &str,
    sample_method: &str,
    sample_secs: u64,
    timeout: u64,
) -> String {
    let key_id = "0".repeat(64);
    format!(
        r#"id = "com.example.demo"
name = "Demo"
version = "{version}"
key_id = "{key_id}"
api = "1.0"
run = "on-demand"
requires = ["fs"]

[[task]]
key = "sample"
method = "{method}"
expr = "{expr}"
sample_method = "{sample_method}"
sample_interval_secs = {sample_secs}
timeout_secs = {timeout}
"#
    )
}

fn plugin_record(version: &str, manifest: &str) -> PluginRecord {
    PluginRecord {
        id: "com.example.demo".into(),
        name: "Demo".into(),
        version: version.into(),
        api: KERNEL_API.into(),
        key_id: "0".repeat(64),
        manifest: manifest.into(),
        enabled: true,
        status: "installed".into(),
        status_detail: String::new(),
        active_version: version.into(),
        installed_at: 0,
        grants: vec![],
    }
}

/// 升级刷新：manifest 改了调度/方法/采样/超时 → 库内 spec 跟着更新；
/// 但管理员停用的状态、created_by 与运行历史必须原样保留（不是删了重建）。
#[tokio::test]
async fn manifest_task_refresh_updates_spec_and_keeps_user_state() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let db = Arc::clone(svc.db_handle());
    let task_id = "plugin:com.example.demo:sample";

    db.upsert_plugin(&plugin_record(
        "0.1.0",
        &manifest_with_task("0.1.0", "*/5 * * * *", "execute", "sample", 60, 30),
    ))
    .unwrap();
    svc.sync_manifest_tasks().await;

    let created_at = {
        let sched = svc.scheduler.lock().await;
        let task = sched.get(task_id).expect("任务应被种入");
        assert_eq!(task.spec.schedule, Schedule::cron("*/5 * * * *"));
        assert_eq!(task.spec.timeout_secs, 30);
        assert_eq!(task.spec.created_by, MANIFEST_TASK_ACTOR);
        assert!(task.spec.enabled);
        task.spec.created_at
    };

    // 管理员停用 + 一条运行历史。
    {
        let mut sched = svc.scheduler.lock().await;
        let now = svc.clock.now();
        sched
            .update(
                task_id,
                &TaskPatch {
                    enabled: Some(false),
                    ..Default::default()
                },
                now,
                &svc.clock,
            )
            .unwrap();
    }
    db.append_task_run(&TaskRunRow {
        id: "run-1".into(),
        task_id: task_id.into(),
        trigger: "schedule".into(),
        attempt: 1,
        started_at: 100,
        finished_at: 101,
        result: "ok".into(),
        error_class: None,
        error_detail: None,
        duration_ms: 1000,
        request_id: None,
        consumed_upto: None,
        output_bytes: 0,
        missed_count: 0,
    })
    .unwrap();

    // 升级：调度、执行方法、采样方法/间隔、超时全变。
    db.upsert_plugin(&plugin_record(
        "0.2.0",
        &manifest_with_task("0.2.0", "*/10 * * * *", "run", "probe", 120, 45),
    ))
    .unwrap();
    svc.sync_manifest_tasks().await;

    let sched = svc.scheduler.lock().await;
    let task = sched.get(task_id).expect("刷新不应删任务");
    assert_eq!(task.spec.schedule, Schedule::cron("*/10 * * * *"));
    assert_eq!(task.spec.timeout_secs, 45);
    assert_eq!(
        task.spec.kind,
        TaskKind::plugin("com.example.demo", "run").unwrap()
    );
    let buf = task.spec.buffer.as_ref().expect("缓冲声明应保留");
    assert_eq!(buf.sample_method.as_deref(), Some("probe"));
    assert_eq!(buf.sample_interval_secs, 120);
    // 用户态与历史不受刷新影响。
    assert!(!task.spec.enabled, "管理员停用的状态不能被刷新重新启用");
    assert_eq!(task.spec.created_by, MANIFEST_TASK_ACTOR);
    assert_eq!(task.spec.created_at, created_at);
    drop(sched);

    let row = db.scheduled_task(task_id).unwrap().expect("任务行仍在");
    assert!(!row.enabled);
    assert_eq!(db.task_runs(task_id, 10).unwrap().len(), 1);
}

/// 升级后 manifest 不再声明任务 → 内核种子任务被回收。
#[tokio::test]
async fn manifest_task_removed_on_upgrade_is_reclaimed() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let db = Arc::clone(svc.db_handle());
    let task_id = "plugin:com.example.demo:sample";

    db.upsert_plugin(&plugin_record(
        "0.1.0",
        &manifest_with_task("0.1.0", "*/5 * * * *", "execute", "sample", 60, 30),
    ))
    .unwrap();
    svc.sync_manifest_tasks().await;
    assert!(svc.scheduler.lock().await.get(task_id).is_some());

    db.upsert_plugin(&plugin_record(
        "0.2.0",
        r#"id = "com.example.demo"
name = "Demo"
version = "0.2.0"
key_id = "0000000000000000000000000000000000000000000000000000000000000000"
api = "1.0"
run = "on-demand"
requires = ["fs"]
"#,
    ))
    .unwrap();
    svc.sync_manifest_tasks().await;

    assert!(svc.scheduler.lock().await.get(task_id).is_none());
    assert!(db.scheduled_task(task_id).unwrap().is_none());
}

#[test]
fn tasks_survive_reload() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let db = Arc::clone(svc.db_handle());
    drop(svc);

    let jobs = Arc::new(crate::jobs::JobService::new(Arc::clone(&db)));
    let reloaded = TaskService::open(
        db,
        jobs,
        Arc::new(skiff_plugin::Supervisor::new(
            skiff_plugin::SupervisorConfig::new(dir.path().to_path_buf(), dir.path().to_path_buf()),
            Arc::new(Db::open(dir.path().join("skiff.db")).unwrap()),
        )),
        dir.path().join("www"),
        dir.path().to_path_buf(),
        30,
    )
    .unwrap();
    let sched = reloaded.scheduler.blocking_lock();
    assert!(sched.get(DB_VACUUM_TASK_ID).is_some());
    assert!(sched.get(TRASH_PRUNE_TASK_ID).is_some());
    assert!(sched.get(AUDIT_PRUNE_TASK_ID).is_some());
}

/// 保留窗口是 90 天整：`cutoff = now - 90d`；删除条件是严格小于，
/// 所以恰好 90 天前的记录仍在窗口内（边界由 store 的 `ts < cutoff` 保证）。
#[test]
fn audit_retention_window_is_ninety_days() {
    let now = 1_800_000_000_i64;
    let cutoff = audit_cutoff(now);
    assert_eq!(cutoff, now - 90 * 24 * 3600);
    // 超长的时间戳不会因为乘法溢出而回绕。
    assert_eq!(audit_cutoff(i64::MIN / 2), i64::MIN / 2 - 90 * 24 * 3600);
}

#[tokio::test]
async fn site_backup_switch_registers_and_disables_task() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);

    let on = svc
        .set_site_backup("example.com", true, "weekly", "04:30", "admin")
        .await
        .unwrap();
    assert!(on.enabled);
    assert_eq!(on.task_id, site_backup_task_id("example.com"));
    assert_eq!(on.interval, "weekly");
    assert_eq!(on.time, "04:30");

    let off = svc
        .set_site_backup("example.com", false, "weekly", "04:30", "admin")
        .await
        .unwrap();
    assert!(!off.enabled);
    assert_eq!(off.interval, "weekly", "关闭后仍保留原计划");

    let unknown = svc
        .set_site_backup("nope.example", true, "daily", "03:00", "admin")
        .await;
    assert!(unknown.is_err());
    assert!(svc
        .set_site_backup("example.com", true, "hourly", "03:00", "admin")
        .await
        .is_err());
}

/// 恢复入口的第一道门：归档名来自请求体，必须在碰磁盘前挡住路径穿越。
#[tokio::test]
async fn restore_site_rejects_traversal_archive_and_unknown_site() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);

    let traversal = svc.restore_site("example.com", "../../etc/passwd").await;
    assert!(traversal.is_err(), "带 ../ 的归档名必须被拒");
    assert!(traversal.unwrap_err().contains(".."));

    let wrong_ext = svc.restore_site("example.com", "backup.tar.gz").await;
    assert!(wrong_ext.is_err(), "非 .tar 归档必须被拒");

    // 名称合法时下一道门是站点存在性：未知域名应在读归档前就失败。
    let unknown = svc
        .restore_site("no-such.example", "20261121-030000.tar")
        .await;
    assert!(unknown.is_err());
    assert!(unknown.unwrap_err().contains("站点不存在"));
}

/// 站点备份走 exec 作业：**先看记录，再看产物**。
///
/// 打包不再由内核在进程内完成（那是绕过通道的文件 IO），而是提交一条 `host.exec`
/// 作业跑 `tar`：任务运行记录与作业记录成对出现，过程日志在任务中心。
///
/// 这条用例断言的是**记录与产物必须一致**，而不是「一定成功」：特权通道要求
/// root + systemd，测试机满足，Windows 开发机与以普通用户跑的 CI 不满足
/// （`systemd-run` 会以退出码 1 拒绝）。所以：
/// - 成功 → 必须真有 1 个归档，且作业 `result.success` 为真；
/// - 失败 → 任务如实失败、作业带错误类并已结算，不能停在运行中或假装成功；
/// - 连 `tar` 都没有 → 提交前就拒，不留空作业。
#[tokio::test]
async fn site_backup_runs_through_an_exec_job() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    svc.set_site_backup("example.com", true, "daily", "03:00", "admin")
        .await
        .unwrap();
    let task_id = site_backup_task_id("example.com");
    let record = svc
        .run_task_now(&task_id, AuditActor::Admin("admin".into()))
        .await
        .unwrap();

    match svc
        .jobs
        .latest_for_target(crate::jobs::TARGET_HOST, &task_id)
    {
        Some(job) => {
            assert_eq!(job.kind, crate::jobs::KIND_HOST_EXEC);
            assert!(job.status.terminal(), "作业必须结算，不能停在运行中");
            assert!(job.params["origin"] == "sched", "{}", job.params);
            match record["result"].as_str() {
                Some("ok") => {
                    let archived = dir
                        .path()
                        .join("backups/sites/example.com")
                        .read_dir()
                        .unwrap()
                        .count();
                    assert_eq!(archived, 1, "成功必须有归档：{record}");
                    assert_eq!(job.result["success"], true, "{}", job.result);
                }
                Some("fail") => {
                    assert!(job.error_class.is_some(), "失败必须带错误类：{record}");
                    let detail = record["error_detail"].as_str().unwrap_or_default();
                    assert!(detail.contains(BUILTIN_SITE_BACKUP), "{detail}");
                }
                other => panic!("未预期的任务结果：{other:?} / {record}"),
            }
        }
        None => {
            // 一台机器连 tar 都没有：提交之前就该拒，不留空作业。
            let detail = record["error_detail"].as_str().unwrap_or_default();
            assert_eq!(record["result"], "fail", "{record}");
            assert!(detail.contains("找不到 tar"), "{detail}");
        }
    }
}

/// 真失败路径：备份目录被同名普通文件占住（上机回归复现的正是这个）。
/// 断言运行记录里能说清「哪个任务 / 哪一步 / 怎么办」，而不是裸 `os error`。
#[tokio::test]
async fn db_vacuum_failure_names_task_action_and_next_step() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let blocked = dir.path().join("backups").join("db");
    std::fs::create_dir_all(blocked.parent().unwrap()).unwrap();
    std::fs::write(&blocked, b"occupied by a file").unwrap();

    let record = svc
        .run_task_now(DB_VACUUM_TASK_ID, AuditActor::Admin("admin".into()))
        .await
        .unwrap();
    assert_eq!(record["result"], "fail");
    assert_eq!(record["error_class"], "executor_failed");
    let detail = record["error_detail"].as_str().unwrap_or_default();
    assert!(detail.starts_with("[call:executor_failed] "), "{detail}");
    assert!(detail.contains(BUILTIN_DB_VACUUM), "{detail}");
    assert!(detail.contains("创建数据库备份目录失败"), "{detail}");
    assert!(detail.contains(&blocked.display().to_string()), "{detail}");
    // 「同名文件占住」由通道识别（`ensure_dir_kernel` 拒绝末级非目录），
    // 不再依赖 std::fs 的平台相关 errno 文案。
    assert!(detail.contains("同名文件占用"), "{detail}");
    // 下一步也要说清，而不是让用户自己猜。
    assert!(detail.contains("先移走或改名"), "{detail}");
}

#[tokio::test]
async fn buffer_push_and_stat_are_exposed_to_the_owning_plugin() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let plugin = "com.skiff.monitor";
    svc.db_handle()
        .upsert_plugin(&PluginRecord {
            id: plugin.into(),
            name: "monitor".into(),
            version: "0.1.0".into(),
            api: KERNEL_API.into(),
            key_id: "0".into(),
            manifest: String::new(),
            enabled: true,
            status: "enabled".into(),
            status_detail: String::new(),
            active_version: "0.1.0".into(),
            installed_at: 0,
            grants: vec![
                Grant::perm("scheduler:read"),
                Grant::perm("scheduler:manage"),
            ],
        })
        .unwrap();
    let id = format!("plugin:{plugin}:sample");
    {
        let mut sched = svc.scheduler.lock().await;
        let mut spec = TaskSpec::new(
            id.clone(),
            TaskKind::parse(&id).unwrap(),
            TaskSource::Plugin(plugin.into()),
            Schedule::cron("* * * * *"),
        )
        .unwrap();
        spec.buffer = Some(skiff_sched::BufferConfig::default());
        sched.register(spec, svc.clock.now(), &svc.clock).unwrap();
    }

    let stat = svc
        .capability(plugin, "buffer.stat", json!({ "id": id }))
        .await
        .unwrap();
    assert_eq!(stat["stat"]["points"], 0);
    let pushed = svc
        .capability(
            plugin,
            "buffer.push",
            json!({ "id": id, "point": { "v": 1 } }),
        )
        .await
        .unwrap();
    assert_eq!(pushed["outcome"]["accepted"], true);
    let stat = svc
        .capability(plugin, "buffer.stat", json!({ "id": id }))
        .await
        .unwrap();
    assert_eq!(stat["stat"]["points"], 1);
    // 非本人任务不可读写。
    let denied = svc
        .capability(plugin, "buffer.stat", json!({ "id": "builtin:db-vacuum" }))
        .await;
    assert!(denied.is_err());
}

#[tokio::test]
async fn admin_ui_can_register_a_task_for_another_plugin() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let ui = "com.skiff.cron";
    let target = "com.skiff.testkit";
    svc.db_handle()
        .upsert_plugin(&PluginRecord {
            id: ui.into(),
            name: "cron".into(),
            version: "0.1.0".into(),
            api: KERNEL_API.into(),
            key_id: "0".into(),
            manifest: String::new(),
            enabled: true,
            status: "enabled".into(),
            status_detail: String::new(),
            active_version: "0.1.0".into(),
            installed_at: 0,
            grants: vec![
                Grant::perm("scheduler:read"),
                Grant::perm("scheduler:manage"),
                Grant::perm("scheduler:admin"),
            ],
        })
        .unwrap();
    svc.capability(
        ui,
        "task.register",
        json!({
            "target": target,
            "local_key": "probe",
            "method": "probe",
            "expr": "0 5 * * *",
            "payload": {},
        }),
    )
    .await
    .unwrap();
    let id = format!("plugin:{ui}:probe");
    let sched = svc.scheduler.lock().await;
    let task = sched.get(&id).expect("任务应已注册");
    // 归属必须与执行目标一致，否则模型校验会拒绝（source/kind 同 id）。
    assert_eq!(task.spec.source.plugin_id(), Some(target));
    assert_eq!(
        task.spec.kind.to_string_value(),
        format!("plugin:{target}:probe")
    );
}

#[test]
fn buffer_push_rate_limit_is_per_task_and_per_second() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    for _ in 0..PUSH_PER_SECOND {
        assert!(svc.allow_push("t1", 1000));
    }
    assert!(!svc.allow_push("t1", 1000));
    assert!(svc.allow_push("t1", 1001));
    assert!(svc.allow_push("t2", 1000));
}

#[tokio::test]
async fn plugin_gate_marks_unavailable_as_blocked_instead_of_failure() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    {
        let mut sched = svc.scheduler.lock().await;
        let spec = TaskSpec::new(
            "plugin:com.skiff.none:sample",
            TaskKind::parse("plugin:com.skiff.none:sample").unwrap(),
            TaskSource::Plugin("com.skiff.none".into()),
            Schedule::cron("* * * * *"),
        )
        .unwrap();
        let now = svc.clock.now();
        sched.register(spec, now, &svc.clock).unwrap();
    }
    // 直接 tick：插件未安装 → 任务被挡，不产生运行记录。
    Arc::clone(&svc).tick_once().await;
    let sched = svc.scheduler.lock().await;
    assert_eq!(
        sched.task_state("plugin:com.skiff.none:sample"),
        Some(TaskState::Blocked)
    );
    assert!(sched.history("plugin:com.skiff.none:sample", 10).is_empty());
}

#[tokio::test]
async fn builtin_task_delete_is_rejected_but_disable_and_run_are_allowed() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let ui = "com.skiff.cron";
    svc.db_handle()
        .upsert_plugin(&PluginRecord {
            id: ui.into(),
            name: "cron".into(),
            version: "0.1.0".into(),
            api: KERNEL_API.into(),
            key_id: "0".into(),
            manifest: String::new(),
            enabled: true,
            status: "enabled".into(),
            status_detail: String::new(),
            active_version: "0.1.0".into(),
            installed_at: 0,
            grants: vec![
                Grant::perm("scheduler:read"),
                Grant::perm("scheduler:manage"),
                Grant::perm("scheduler:run"),
                Grant::perm("scheduler:admin"),
            ],
        })
        .unwrap();

    // 服务层（Web 删除入口）：拒绝且行仍在。
    let err = svc.delete_task(DB_VACUUM_TASK_ID).await.unwrap_err();
    assert!(err.contains("内置任务不可删除"), "{err}");
    assert!(svc
        .db_handle()
        .scheduled_task(DB_VACUUM_TASK_ID)
        .unwrap()
        .is_some());

    // 插件能力面（含 scheduler:admin 的 UI 也不能删）。
    let err = svc
        .capability(ui, "task.delete", json!({ "id": DB_VACUUM_TASK_ID }))
        .await
        .unwrap_err();
    assert!(err.contains("内置任务不可删除"), "{err}");
    assert!(svc
        .db_handle()
        .scheduled_task(DB_VACUUM_TASK_ID)
        .unwrap()
        .is_some());

    // 普通任务仍可删。
    svc.capability(
        ui,
        "task.register",
        json!({
            "target": "com.skiff.testkit",
            "local_key": "probe",
            "method": "probe",
            "expr": "0 5 * * *",
            "payload": {},
        }),
    )
    .await
    .unwrap();
    let normal = format!("plugin:{ui}:probe");
    svc.capability(ui, "task.delete", json!({ "id": normal }))
        .await
        .unwrap();
    assert!(svc.db_handle().scheduled_task(&normal).unwrap().is_none());

    // 内置任务可停用/启用（结论：可停用）。
    let off = svc
        .set_enabled_task(DB_VACUUM_TASK_ID, false)
        .await
        .unwrap();
    assert_eq!(off["enabled"], false);
    let on = svc.set_enabled_task(DB_VACUUM_TASK_ID, true).await.unwrap();
    assert_eq!(on["enabled"], true);

    // 内置任务可立即执行（结论：可 run-now）。
    let run = svc
        .run_task_now(DB_VACUUM_TASK_ID, AuditActor::Admin("admin".into()))
        .await
        .unwrap();
    assert_eq!(run["trigger"], "manual");
    assert_eq!(run["result"], "ok");
}

/// 重入状态机：上一轮超时结算（单飞已释放、插件尚未回执）→ 同一任务的新一轮
/// 必须立刻以 `reentry_blocked` 拒绝，而不是再叠加一次执行；回执到达
/// （或插件重启令调用报错）后解除封锁，任务恢复可执行。
#[tokio::test]
async fn timed_out_run_blocks_reentry_until_receipt_arrives() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let db = Arc::clone(svc.db_handle());
    let task_id = "plugin:com.example.demo:sample";
    db.upsert_plugin(&plugin_record(
        "0.1.0",
        &manifest_with_task("0.1.0", "*/5 * * * *", "execute", "sample", 60, 30),
    ))
    .unwrap();
    svc.sync_manifest_tasks().await;

    // 1) 取一张票，并模拟「已超时结算」：上一轮 run 仍在等插件回执。
    let ticket = {
        let mut sched = svc.scheduler.lock().await;
        sched
            .run_now(
                task_id,
                AuditActor::Admin("admin".into()),
                svc.clock.now(),
                &Gate {
                    db: Arc::clone(&svc.db),
                },
            )
            .unwrap()
    };
    let prev_run = "run-prev-timeout".to_string();
    svc.block_reentry(task_id, &prev_run);

    // 2) 新一轮：立即结算为失败并带结构化错误码，未真正调用插件。
    let run_id = ticket.context.run_id.clone();
    Arc::clone(&svc).drive_run(ticket, 30).await;
    let runs = db.task_runs(task_id, 10).unwrap();
    let rejected = runs
        .iter()
        .find(|r| r.id == run_id)
        .expect("重入被拒也要留痕");
    assert_eq!(rejected.result, "fail");
    assert_eq!(rejected.error_class.as_deref(), Some("reentry_blocked"));
    assert!(
        rejected
            .error_detail
            .as_deref()
            .unwrap_or("")
            .contains(&prev_run),
        "{:?}",
        rejected.error_detail
    );

    // 3) 回执到达 → 解除封锁，同一任务恢复可执行（此处插件不可拉起，只验证不再被重入拒绝）。
    assert!(svc.release_reentry(task_id, &prev_run));
    let out = svc
        .run_task_now(task_id, AuditActor::Admin("admin".into()))
        .await
        .unwrap();
    assert_ne!(out["error_class"], "reentry_blocked", "{out}");
}

/// 串行不变量：落盘移出调度锁后，并发的两轮 tick 仍只能为同一任务出一张票。
///
/// 票据与 `Running`/`Queued` 状态在 `sched.tick` 内、锁下产出；锁外只是把
/// `RunRecord` 物化写库，因此第二个 tick 看到的是「已取走」，不会重复执行。
#[tokio::test]
async fn concurrent_ticks_issue_at_most_one_ticket() {
    let dir = tempfile::tempdir().unwrap();
    let svc = service(&dir);
    let task_id = "builtin:test-tick-once";
    {
        let mut sched = svc.scheduler.lock().await;
        let mut spec = TaskSpec::new(
            task_id,
            TaskKind::builtin(BUILTIN_AUDIT_PRUNE).unwrap(),
            // source 用 Site 而不是 System：内置任务按 `(kind, source)` 去重，
            // System + audit-prune 会命中启动时种下的那条并发起「更新」。
            TaskSource::Site("tick-once-test".into()),
            Schedule::interval(5),
        )
        .unwrap();
        spec.payload = json!({});
        spec.created_by = "system".into();
        spec.created_at = svc.clock.now();
        spec.updated_at = spec.created_at;
        sched.register(spec, svc.clock.now(), &svc.clock).unwrap();
    }

    // interval 的最小粒度是 5 s，首次触发落在下一个整 5 秒边界。
    tokio::time::sleep(Duration::from_millis(5200)).await;
    let a = Arc::clone(&svc);
    let b = Arc::clone(&svc);
    let (ra, rb) = tokio::join!(
        tokio::spawn(async move { a.tick_once().await }),
        tokio::spawn(async move { b.tick_once().await })
    );
    ra.unwrap();
    rb.unwrap();

    // 等执行体结算写回（内置任务在 spawn_blocking 里跑，audit-prune 很快）。
    tokio::time::sleep(Duration::from_millis(600)).await;
    let runs = svc.db_handle().task_runs(task_id, 10).unwrap();
    assert_eq!(
        runs.len(),
        1,
        "并发 tick 只能出一张票，实际 {} 条：{:?}",
        runs.len(),
        runs.iter().map(|r| (&r.id, &r.result)).collect::<Vec<_>>()
    );
}
