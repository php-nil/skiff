//! 插件域：商店安装 / 内核升级 / 包确认与兼容门 / 信任与卸载 / L3 页签 / 插件页壳与 Schema / 插件中心写操作。

use crate::common::*;

/// 等待作业进入终态。安装入口只负责提交，执行体由处理器 `tokio::spawn`；
/// 测试与页面一样轮询同一个事实源（`jobs` 表）拿最终结果。
async fn wait_job(state: &skiff_app::AppState, job_id: &str) -> skiff_app::jobs::Job {
    for _ in 0..1000 {
        if let Some(job) = state.jobs().get(job_id) {
            if job.status.terminal() {
                return job;
            }
        }
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    }
    panic!("作业 {job_id} 未在超时内结束");
}

/// 商店安装入口：viewer 无权安装，必须 403 且落 `store.install` deny 审计。
#[tokio::test]
async fn store_install_requires_plugin_manage_permission() {
    let key = skiff_pkgfmt::SigningKey::generate();
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            mirrors: vec!["https://mirror.example/skiff".into()],
            public_key: Some(key.public_hex()),
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "viewer", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/plugins/com.example.demo/install")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from("{}"))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(
        resp.status(),
        StatusCode::FORBIDDEN,
        "viewer 从商店安装必须 403"
    );
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit.iter().any(|e| e.action == "store.install"
            && e.target == "com.example.demo"
            && e.result == "deny"
            && e.detail.contains("reason=permission")),
        "权限拒绝必须落审计: {audit:?}"
    );
}

/// 未配置固定公钥时不得提供商店安装：拒绝并落 `no_key` 审计，且不触网。
#[tokio::test]
async fn store_install_requires_configured_key() {
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            mirrors: vec![],
            public_key: None,
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/plugins/com.example.demo/install")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from("{}"))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST);
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit
            .iter()
            .any(|e| e.action == "store.install" && e.detail.contains("reason=no_key")),
        "缺公钥拒绝必须落审计: {audit:?}"
    );
}

/// 目录不可用（无镜像/无缓存）时拒绝安装：提交即返回 `job_id`，作业失败并落审计，
/// 不留暂存文件；轮询接口能看到失败原因。
#[tokio::test]
async fn store_install_rejects_without_verified_catalog() {
    let key = skiff_pkgfmt::SigningKey::generate();
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            // 无镜像：快照为「未配置镜像地址」，不会发起任何网络请求。
            mirrors: vec![],
            public_key: Some(key.public_hex()),
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/plugins/com.example.demo/install")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from("{}"))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::OK, "提交安装作业应成功");
    let text = body_text(resp).await;
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    let job_id = v["data"]["job_id"]
        .as_str()
        .expect("安装入口必须返回 job_id")
        .to_string();
    let job = wait_job(&h.state, &job_id).await;
    assert_eq!(
        job.status,
        skiff_app::jobs::JobStatus::Failed,
        "目录不可用必须让作业失败: {job:?}"
    );
    assert!(
        job.error_detail
            .as_deref()
            .unwrap_or("")
            .contains("not_found"),
        "失败原因必须可读: {job:?}"
    );
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit.iter().any(|e| e.action == "store.install"
            && e.result == "fail"
            && e.detail.contains("reason=not_found")),
        "目录不可用必须落 not_found 审计: {audit:?}"
    );
    let incoming = h.data_dir.join("plugins").join(".incoming");
    let leftover = std::fs::read_dir(&incoming)
        .map(|it| it.count())
        .unwrap_or(0);
    assert_eq!(leftover, 0, "失败不得留下暂存文件");

    // 轮询接口与作业同源，失败原因原样可见；viewer 无 PluginManage 时 403。
    let (status, _, body) = get_ui(
        &h.app,
        &format!("/ui/v1/plugins/install/{job_id}"),
        Some(&token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let poll: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(poll["data"]["status"], "failed", "{body}");
    assert_eq!(poll["data"]["kind"], "plugin.prepare", "{body}");
    assert!(poll["data"]["error"]
        .as_str()
        .unwrap_or("")
        .contains("not_found"));

    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let (status, _, body) = get_ui(
        &h.app,
        &format!("/ui/v1/plugins/install/{job_id}"),
        Some(&viewer),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{body}");
}

/// 内核升级下载入口：viewer 无权触发，必须 403 且落 `upgrade.download` deny 审计。
#[tokio::test]
async fn upgrade_download_requires_admin_permission() {
    let key = skiff_pkgfmt::SigningKey::generate();
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            mirrors: vec!["https://mirror.example/skiff".into()],
            public_key: Some(key.public_hex()),
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "viewer", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/upgrades/0.2.0/download")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(
        resp.status(),
        StatusCode::FORBIDDEN,
        "viewer 下载升级包必须 403"
    );
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit.iter().any(|e| e.action == "upgrade.download"
            && e.target == "0.2.0"
            && e.result == "deny"
            && e.detail.contains("reason=permission")),
        "权限拒绝必须落审计: {audit:?}"
    );
}

/// 未配置固定公钥时不得下载升级包：拒绝并落 `no_key` 审计，且不触网。
#[tokio::test]
async fn upgrade_download_requires_configured_key() {
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            mirrors: vec![],
            public_key: None,
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/upgrades/0.2.0/download")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST);
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit
            .iter()
            .any(|e| e.action == "upgrade.download" && e.detail.contains("reason=no_key")),
        "缺公钥拒绝必须落审计: {audit:?}"
    );
}

/// 渠道没有升级数据时安静拒绝：提交即返回 `job_id`，失败在作业里落 `not_found`
/// 审计并给出可读原因，且不留暂存目录文件。
#[tokio::test]
async fn upgrade_download_without_catalog_data_is_not_found() {
    let key = skiff_pkgfmt::SigningKey::generate();
    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            // 无镜像：快照为「未配置镜像地址」，不会发起任何网络请求。
            mirrors: vec![],
            public_key: Some(key.public_hex()),
            allow_unsigned: false,
            timeout: std::time::Duration::from_secs(1),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/store/upgrades/0.2.0/download")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(
        resp.status(),
        StatusCode::OK,
        "下载入口提交作业即返回，不再同步等下载"
    );
    let text = body_text(resp).await;
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    let job_id = v["data"]["job_id"]
        .as_str()
        .expect("下载入口必须返回 job_id")
        .to_string();

    let job = wait_job(&h.state, &job_id).await;
    assert_eq!(
        job.status,
        skiff_app::jobs::JobStatus::Failed,
        "无升级数据必须让作业失败: {job:?}"
    );
    assert_eq!(job.kind, "upgrade.download");
    assert_eq!(job.error_class.as_deref(), Some("not_found"), "{job:?}");
    assert!(
        job.error_detail.as_deref().unwrap_or("").contains("0.2.0"),
        "失败必须给出可读原因: {job:?}"
    );
    let audit = h.state.db().recent_audit(10).unwrap();
    assert!(
        audit.iter().any(|e| e.action == "upgrade.download"
            && e.target == "0.2.0"
            && e.result == "fail"
            && e.detail.contains("reason=not_found")),
        "无升级数据必须落 not_found 审计: {audit:?}"
    );
    let incoming = h.data_dir.join("upgrade").join("incoming");
    let leftover = std::fs::read_dir(&incoming)
        .map(|it| it.count())
        .unwrap_or(0);
    assert_eq!(leftover, 0, "失败不得留下半包");
}

/// 安装确认同样走内核 API 兼容门：不兼容包在落库之前就返回 400，
/// 并给出「要求 / 当前」两端的明确文案（稳定错误码 `shape.plugin_api`）。
#[tokio::test]
async fn plugin_confirm_rejects_incompatible_kernel_api() {
    let h = harness();
    let token = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&token);
    let (pkg, pubkey, kid) = build_package_api(&h.data_dir, "1.4");
    h.state.db().trust_key(&kid, &pubkey, "测试作者").unwrap();
    let staged = stage_pkg(&h.data_dir, &pkg);

    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/plugins/install/confirm")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/json")
                .body(Body::from(
                    serde_json::json!({ "token": staged, "grant": [], "resource": [] }).to_string(),
                ))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST);
    let text = body_text(resp).await;
    assert!(
        text.contains("要求内核 API 1.4") && text.contains("当前内核为 1.3"),
        "不兼容包必须说明两端 API 版本: {text}"
    );
}

/// 确认安装：返回 `job_id`，作业成功后插件落库；轮询接口给出成功结果与跳转地址。
#[tokio::test]
async fn plugin_confirm_runs_install_as_job_and_reports_success() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let (pkg, pubkey, kid) = build_package_api(&h.data_dir, "1.0");
    h.state.db().trust_key(&kid, &pubkey, "测试作者").unwrap();
    let token = stage_pkg(&h.data_dir, &pkg);

    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/install/confirm",
        &admin,
        Some(&csrf),
        &serde_json::json!({ "token": token, "grant": [], "resource": [] }),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    let job_id = v["data"]["job_id"]
        .as_str()
        .expect("确认安装必须返回 job_id")
        .to_string();

    let job = wait_job(&h.state, &job_id).await;
    assert_eq!(job.status, skiff_app::jobs::JobStatus::Succeeded, "{job:?}");
    assert_eq!(
        h.state
            .db()
            .plugin("com.example.demo")
            .unwrap()
            .unwrap()
            .version,
        "0.1.0"
    );

    let (status, _, body) = get_ui(
        &h.app,
        &format!("/ui/v1/plugins/install/{job_id}"),
        Some(&admin),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let poll: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(poll["data"]["status"], "succeeded", "{body}");
    assert_eq!(poll["data"]["kind"], "plugin.install", "{body}");
    assert_eq!(poll["data"]["result"]["id"], "com.example.demo", "{body}");
    assert_eq!(poll["data"]["redirect_to"], "/p/plugins", "{body}");
}

#[tokio::test]
async fn uninstall_cleanup_removes_plugin_keys_from_user_prefs() {
    let h = harness();
    let admin = h
        .state
        .db()
        .list_users()
        .unwrap()
        .into_iter()
        .find(|u| u.username == "admin")
        .unwrap();
    h.state
        .db()
        .set_user_pref(
            admin.id,
            "menu.prefs",
            r#"{"v":1,"initialized":true,"hidden":["plugin/com.example.retired/legacy"],"pinned":["plugin/com.example.retired/legacy"],"order":{"sites":["plugin/com.example.retired/legacy"]}}"#,
        )
        .unwrap();
    skiff_app::menu::cleanup_plugin_prefs(h.state.db().as_ref(), "com.example.retired");
    let raw = h
        .state
        .db()
        .get_user_pref(admin.id, "menu.prefs")
        .unwrap()
        .unwrap();
    assert!(
        !raw.contains("com.example.retired"),
        "卸载后偏好里不得残留该插件键: {raw}"
    );
}

/// 任何直接导航到插件功能页都必须落到壳页，DOM 里不得出现 iframe。
#[tokio::test]
async fn plugin_view_document_navigation_serves_shell_placeholder() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;

    // 不带任何 Sec-Fetch-* 头（反向代理剥离后的形态）也必须落到占位页。
    for headers in [None, Some(("sec-fetch-dest", "document"))] {
        let mut builder = Request::builder()
            .uri("/p/plugins/com.example.info/main")
            .header(header::COOKIE, format!("skiff_dev_session={admin}"))
            .header(header::ACCEPT, "text/html");
        if let Some((name, value)) = headers {
            builder = builder.header(name, value);
        }
        let resp = h
            .app
            .clone()
            .oneshot(builder.body(Body::empty()).unwrap())
            .await
            .unwrap();
        let status = resp.status();
        let html = body_text(resp).await;
        assert_eq!(status, StatusCode::OK);
        assert!(html.contains("该功能正在适配中"), "{html}");
        assert!(
            !html.contains("<iframe") && !html.contains("data-workbench-frame"),
            "壳页占位不得内嵌 iframe 工作台: {html}"
        );
    }
}

/// 插件 schema 端点：与 RPC 同权限（`PluginManage`），只返回通过静态校验的 JSON；
/// 未知视图 404，viewer 不得取 schema，也不得打开功能页。
#[tokio::test]
async fn plugin_schema_is_permission_gated_and_serves_json() {
    let h = harness();
    let manifest = r#"id = "com.example.schema"
name = "Schema Demo"
version = "0.1.0"
key_id = "0000000000000000000000000000000000000000000000000000000000000000"
api = "1.3"
requires_full_sandbox = false
[[ui]]
label = "Schema 演示"
path = "legacy.html"
[[menu]]
id = "schema-demo"
parent = "tools"
label = "Schema 演示"
view = "list"
  [[menu.items]]
  id = "list"
  label = "列表"
  view = "list"
  schema = "list.json"
"#
    .to_string();
    seed_declared_plugin(h.state.db().as_ref(), manifest, true);
    let schema_dir = h
        .data_dir
        .join("plugins/com.example.schema/versions/0.1.0/ui/schema");
    std::fs::create_dir_all(&schema_dir).unwrap();
    std::fs::write(
        schema_dir.join("list.json"),
        r#"{"version":1,"data":{"status":{"method":"status"}},"page":{"type":"page","props":{"title":"列表"},"body":[{"type":"text","props":{"text":"{{data.status.count}}"}}]}}"#,
    )
    .unwrap();

    let admin = login(&h.app, "admin", "pw-test-123").await;
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/p/plugins/com.example.schema/schema/list")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::OK);
    assert_eq!(
        resp.headers()
            .get(header::CONTENT_TYPE)
            .and_then(|v| v.to_str().ok()),
        Some("application/json")
    );
    assert!(body_text(resp).await.contains("\"version\":1"));

    // 未知视图：不回落 main。
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/p/plugins/com.example.schema/schema/nope")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::NOT_FOUND);

    // 运行期校验失败：schema 内容不合法是「输入包不成立」，按 400 返回
    // （`shape.plugin_schema`），不得归因成内核 500。
    std::fs::write(
        schema_dir.join("list.json"),
        r#"{"version":1,"page":{"type":""}}"#,
    )
    .unwrap();
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/p/plugins/com.example.schema/schema/list")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST);

    // viewer：功能页与 schema 都应 403（和 RPC 同权限口径）。
    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    for uri in [
        "/p/plugins/com.example.schema/list",
        "/p/plugins/com.example.schema/schema/list",
    ] {
        let resp = h
            .app
            .clone()
            .oneshot(
                Request::builder()
                    .uri(uri)
                    .header(header::COOKIE, format!("skiff_dev_session={viewer}"))
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(
            resp.status(),
            StatusCode::FORBIDDEN,
            "viewer 访问 {uri} 必须 403"
        );
    }
}

/// 官方测试插件 `com.skiff.testkit`：多视图 L2 + 单视图对照 + 概览槽位。
/// manifest 随包断言防止测试台与契约漂移。
#[tokio::test]
async fn testkit_plugin_covers_multi_view_single_view_and_slot() {
    let manifest = include_str!("../../../../plugins/testkit/manifest.toml").to_string();
    let m = skiff_pkgfmt::Manifest::parse(&manifest).expect("testkit manifest 必须可解析");
    assert_eq!(m.id, "com.skiff.testkit");
    assert_eq!(m.version, "0.1.2");
    // 功能页走随包 schema 需要 api 1.3：测试台必须跟新壳一起演进，否则它验证的是
    // 一套面板里已经看不到的旧界面。
    assert_eq!(m.api, "1.3");
    assert_eq!(m.menu.len(), 2, "必须同时覆盖多视图与单视图两种 L2");
    assert_eq!(
        m.menu[0].effective_views(),
        vec!["main", "check", "group"],
        "多视图 L2 必须声明 main/check/group"
    );
    assert!(
        m.menu[1].items.is_empty() && m.menu[1].view == "single",
        "对照 L2 必须是无 L3 的单视图"
    );
    // 四个视图都必须声明随包 schema。
    for view in ["main", "check", "group", "single"] {
        let expect = format!("{view}.json");
        assert_eq!(
            m.schema_for_view(view),
            Some(expect.as_str()),
            "{view} 视图必须声明随包 schema"
        );
    }
    assert_eq!(
        m.schema_files().len(),
        4,
        "四个 schema 文件（去重后）都要被 manifest 引用"
    );
    assert!(
        m.mount.iter().any(|x| x.slot == "overview.actions"),
        "testkit 必须声明概览槽位（与 monitor 的 health 槽位不冲突）"
    );
    assert_eq!(
        m.requires_str(),
        vec!["fs", "identity", "interop", "scheduler"]
    );
    assert!(m.resource_hints.iter().any(|h| h == "path:/proc"));
    assert_eq!(m.interop.consumes, vec!["com.skiff.cron:jobs.list"]);
    assert!(m.interop.provides.iter().any(|p| p.method == "probe"));
    assert!(
        m.task.iter().any(|t| t.key == "busy-probe"
            && t.method == "busy_probe"
            && !t.enabled
            && t.sample_method.as_deref() == Some("buffer_sample")
            && t.capacity_bytes == Some(4096)),
        "testkit 的 BusyGuard 探针任务必须同时声明缓冲（TASK-06 的 buffer.push 落点）"
    );

    let h = harness();
    seed_declared_plugin(h.state.db().as_ref(), manifest, true);
    let admin = login(&h.app, "admin", "pw-test-123").await;

    // 信息与管理数据走 `/ui/v1/plugins/{id}`（旧 SSR 信息页已删除）。
    let (status, _, body) = get_ui(
        &h.app,
        "/ui/v1/plugins/com.skiff.testkit",
        Some(&admin),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["data"]["plugin"]["name"], "插件架构测试台");
    assert_eq!(v["data"]["entry_href"], "/p/plugins/com.skiff.testkit/main");

    // 概览槽位由 budding 壳页按 `/ui/v1/overview` 的 `health_plugin` 拉取：
    // 服务端不再渲染槽位 HTML，这里只确认入口页是壳页。
    let (status, html) = get_html(&h.app, "/p", &admin).await;
    assert_eq!(status, StatusCode::OK);
    assert!(html.contains(r#"id="skiff-root""#), "{html}");
}

/// 官方包「装完即可用」回归。
///
/// 规则：**每个**官方包要么声明至少一条可用的默认授权建议（`bin:` / `path:` /
/// `container:` / `project:` / `plugin:`），要么在下表里**显式列名并写明原因**；新包既没默认授权、
/// 又没登记时会直接红。
/// cron 还必须声明 scheduler 能力（否则全新安装后列表 400）。
#[tokio::test]
async fn official_packages_declare_usable_install_defaults() {
    const NO_DEFAULT_GRANT: &[(&str, &str)] = &[
        (
            "com.skiff.guard",
            "守护对象由管理员逐条勾选 container:/project:",
        ),
        ("com.skiff.cron", "只调度插件接口，无宿主资源"),
        (
            "com.skiff.realm",
            "只做 TCP 转发，无宿主对象授权（网络出站单独声明）",
        ),
    ];
    const OFFICIAL: &[(&str, &str)] = &[
        (
            "guard",
            include_str!("../../../../plugins/guard/manifest.toml"),
        ),
        (
            "monitor",
            include_str!("../../../../plugins/monitor/manifest.toml"),
        ),
        (
            "cron",
            include_str!("../../../../plugins/cron/manifest.toml"),
        ),
        ("ftp", include_str!("../../../../plugins/ftp/manifest.toml")),
        (
            "firewall",
            include_str!("../../../../plugins/firewall/manifest.toml"),
        ),
        (
            "sources",
            include_str!("../../../../plugins/sources/manifest.toml"),
        ),
        (
            "testkit",
            include_str!("../../../../plugins/testkit/manifest.toml"),
        ),
        (
            "realm",
            include_str!("../../../../plugins/realm/manifest.toml"),
        ),
    ];

    for (name, src) in OFFICIAL {
        let m = skiff_pkgfmt::Manifest::parse(src)
            .unwrap_or_else(|e| panic!("{name} manifest 必须可解析: {e}"));
        // `bin:<绝对路径>` 是 exec 能力面的默认授权（见 KERNEL_EXEC_CONTRACT §1），
        // 与 path:/container:/project:/plugin: 一样可直接落到安装确认页。
        let usable = |h: &String| {
            h.starts_with("bin:/")
                || h.starts_with("path:/")
                || h.starts_with("container:")
                || h.starts_with("project:")
                || h.starts_with("plugin:")
        };
        for h in &m.resource_hints {
            assert!(
                usable(h),
                "{name} 的默认授权建议不可用（{h}），只接受 bin:/ path:/ container:/ project:/ plugin: 前缀"
            );
        }
        if !m.resource_hints.iter().any(usable) {
            assert!(
                NO_DEFAULT_GRANT.iter().any(|(id, _)| *id == m.id),
                "{} 必须声明可用的默认授权建议，或在 NO_DEFAULT_GRANT 里显式列名并说明原因",
                m.id
            );
        }
    }

    let cron =
        skiff_pkgfmt::Manifest::parse(include_str!("../../../../plugins/cron/manifest.toml"))
            .expect("cron manifest 必须可解析");
    let cron_perms = cron.permission_strings();
    for p in [
        "scheduler:read",
        "scheduler:manage",
        "scheduler:run",
        "scheduler:admin",
    ] {
        assert!(
            cron_perms.iter().any(|x| x == p),
            "cron 缺少 {p}，全新安装后列表会 400: {cron_perms:?}"
        );
    }
    assert!(cron.cron.is_empty(), "cron 插件不得再声明自建 cron 计时器");

    // realm 是纯 exec_replace 插件（无 RPC 面），页面内容只能靠随包 schema 在壳内原生渲染。
    let realm =
        skiff_pkgfmt::Manifest::parse(include_str!("../../../../plugins/realm/manifest.toml"))
            .expect("realm manifest 必须可解析");
    assert_eq!(
        realm.schema_for_view("main"),
        Some("main.json"),
        "realm 的 main 视图必须声明随包 schema"
    );
}

/// 商店安装只认 JSON POST（带 CSRF）：GET 同一路径必须是 405，不能被当成页面。
#[tokio::test]
async fn store_install_get_returns_method_not_allowed() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;

    // 商店安装只认 JSON POST（带 CSRF）：GET 同一路径必须是 405，不能被当成页面。
    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/ui/v1/store/plugins/com.example.demo/install")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::METHOD_NOT_ALLOWED);
}

/// 镜像源被静默丢包（TCP 能连上、但永不回包）时：
/// 页面必须正常 200 并展示降级提示，且 5 分钟冷却内不再发起第二次抓取。
#[tokio::test]
async fn store_api_returns_200_when_mirror_silently_drops_packets() {
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let port = listener.local_addr().unwrap().port();
    let accepted = Arc::new(AtomicUsize::new(0));
    let counter = accepted.clone();
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let Ok(stream) = stream else { break };
            counter.fetch_add(1, Ordering::SeqCst);
            // 持有连接但一个字节都不回：模拟「连得上、无响应」。
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(30));
                drop(stream);
            });
        }
    });

    let h = harness_full_with_catalog(
        Form::Native,
        Tier::Basic,
        skiff_app::catalog::CatalogSettings {
            enabled: true,
            channel: "stable".into(),
            mirrors: vec![format!("http://127.0.0.1:{port}")],
            public_key: None,
            allow_unsigned: false,
            timeout: std::time::Duration::from_millis(800),
            extra_roots: Vec::new(),
        },
    );
    let token = login(&h.app, "admin", "pw-test-123").await;
    let get_store = |app: Router, token: String| async move {
        app.oneshot(
            Request::builder()
                .uri("/ui/v1/store")
                .header(header::COOKIE, format!("skiff_dev_session={token}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap()
    };

    let resp = get_store(h.app.clone(), token.clone()).await;
    assert_eq!(resp.status(), StatusCode::OK, "抓取超时不得变成框架 504");
    let body = body_text(resp).await;
    assert!(
        body.contains("镜像源不可达") || body.contains("尚未连上任何镜像源"),
        "应展示降级提示: {body}"
    );
    assert!(accepted.load(Ordering::SeqCst) >= 1, "首次访问应尝试建连");

    let before = accepted.load(Ordering::SeqCst);
    let resp = get_store(h.app.clone(), token).await;
    assert_eq!(resp.status(), StatusCode::OK);
    assert_eq!(
        accepted.load(Ordering::SeqCst),
        before,
        "5 分钟冷却内不得再次发起抓取"
    );
}

/// 商店规范页交付 budding 壳页。
#[tokio::test]
async fn store_canonical_path_serves_shell() {
    let h = harness_full_with_catalog(Form::Native, Tier::Basic, catalog_enabled_offline());
    let token = login(&h.app, "admin", "pw-test-123").await;
    // 确认页与商店同属 `/plugins` 分组；它必须命中壳页，而不是通用插件功能页路由。
    // Docker 应用页同样必须命中壳页，而不是被 Docker 子页兜底逻辑吞掉。
    for uri in [
        "/p/plugins/store",
        "/p/plugins/store/confirm",
        "/p/docker/apps",
    ] {
        let (status, html) = get_html(&h.app, uri, &token).await;
        assert_eq!(status, StatusCode::OK, "{uri}");
        assert!(html.contains(r#"id="skiff-root""#), "{uri}: {html}");
    }
}

/// 商店只读接口：未认证 401；目录未启用 404；启用后返回冻结字段与单一分区。
#[tokio::test]
async fn ui_store_keeps_auth_and_frozen_fields() {
    let h = harness();
    let (status, _, body) = get_ui(&h.app, "/ui/v1/store", None, None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["error"]["code"], "auth.unauthenticated");

    let token = login(&h.app, "admin", "pw-test-123").await;
    let (status, _, body) = get_ui(&h.app, "/ui/v1/store", Some(&token), None).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "{body}");
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["error"]["code"], "lookup.not_found");

    let h = harness_full_with_catalog(Form::Native, Tier::Basic, catalog_enabled_offline());
    let token = login(&h.app, "admin", "pw-test-123").await;
    let (status, _, body) = get_ui(&h.app, "/ui/v1/store", Some(&token), None).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    let data = &v["data"];
    assert!(data["state"]["code"].is_string());
    assert!(data["state"]["label"].is_string());
    assert!(data["message"].is_string());
    assert_eq!(data["channel"], "stable");
    // 出厂即内置官方公钥：启用目录时 `key_configured` 必须为真。
    assert_eq!(data["key_configured"], serde_json::json!(true));
    // 但本夹具没有镜像地址也没有缓存，目录状态是「拒绝」——安装入口必须关掉：
    // `can_install` 不能在拿不到已验证清单时独立为真。
    assert_eq!(data["can_install"], serde_json::json!(false));
    assert_eq!(data["total"], 0);
    assert_eq!(data["scope"], "plugins");
    assert_eq!(data["sections"].as_array().unwrap().len(), 1);
    assert_eq!(data["sections"][0]["title"], "插件");
    assert!(data["sections"][0]["items"].is_array());
    // 插件市场不再暴露内核升级通道；升级包下载端点仍保留给既有测试与内部调用。
    assert!(data.get("upgrade").is_none());
}

/// 升级包下载：未认证 401、缺 CSRF 403、viewer 403；管理员提交后作业终态为
/// `not_found`（目录无数据不假成功）。
#[tokio::test]
async fn ui_store_upgrade_download_requires_csrf_and_admin() {
    // 目录未启用时也先按未认证处理，不泄露目录状态。
    let h = harness();
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/upgrades/0.2.0/download",
        "",
        None,
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::UNAUTHORIZED, "{text}");

    let h = harness_full_with_catalog(Form::Native, Tier::Basic, catalog_enabled_offline());
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let viewer_csrf = h.state.csrf_token(&viewer);

    // 缺 CSRF：403，先于权限与下载。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/upgrades/0.2.0/download",
        &admin,
        None,
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.csrf_invalid");

    // viewer 无 Admin：403 auth.forbidden，不发起下载。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/upgrades/0.2.0/download",
        &viewer,
        Some(&viewer_csrf),
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.forbidden");

    // 管理员但目录没有任何条目：入口接受提交（200 + job_id），失败落在作业里，
    // 不假成功——终态必须是 `not_found`，而不是静默的「已下载」。
    // （「无可信公钥」拒绝由 `upgrade_download_requires_configured_key` 覆盖，
    //   出厂已内置官方公钥，那条路径只能靠显式构造空公钥的配置触发。）
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/upgrades/0.2.0/download",
        &admin,
        Some(&csrf),
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["data"]["version"], "0.2.0", "{text}");
    let job_id = v["data"]["job_id"]
        .as_str()
        .expect("下载入口必须返回 job_id")
        .to_string();
    let job = wait_job(&h.state, &job_id).await;
    assert_eq!(job.status, skiff_app::jobs::JobStatus::Failed, "{job:?}");
    assert_eq!(job.error_class.as_deref(), Some("not_found"), "{job:?}");
}

/// 商店安装与确认：CSRF、PluginManage 权限和确认令牌校验都复用旧链路。
#[tokio::test]
async fn ui_store_install_and_confirm_keep_csrf_and_permission_semantics() {
    let h = harness_full_with_catalog(Form::Native, Tier::Basic, catalog_enabled_offline());
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let viewer_csrf = h.state.csrf_token(&viewer);

    // 未带 CSRF：403 auth.csrf_invalid。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/plugins/com.example.demo/install",
        &admin,
        None,
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.csrf_invalid");

    // viewer 无 PluginManage：403 auth.forbidden。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/store/plugins/com.example.demo/install",
        &viewer,
        Some(&viewer_csrf),
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.forbidden");

    // 确认接口：令牌非法时 400，且绝不触碰暂存目录。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/install/confirm",
        &admin,
        Some(&csrf),
        &serde_json::json!({ "token": "bad-token" }),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "shape.invalid");
}

/// 插件中心与信息页规范路径交付壳页。
#[tokio::test]
async fn plugins_canonical_paths_serve_shell() {
    let h = harness();
    seed_plugin(h.state.db(), "com.example.ui", "示例界面", "示例", true);
    let token = login(&h.app, "admin", "pw-test-123").await;
    for uri in ["/p/plugins", "/p/plugin/com.example.ui"] {
        let (status, html) = get_html(&h.app, uri, &token).await;
        assert_eq!(status, StatusCode::OK, "{uri}");
        assert!(html.contains(r#"id="skiff-root""#), "{uri}: {html}");
    }
}

/// 插件列表与信息页只读接口：未认证 401；冻结字段；未知插件 404。
#[tokio::test]
async fn ui_plugins_list_and_info_freeze_fields() {
    let h = harness();
    seed_plugin(h.state.db(), "com.example.ui", "示例界面", "示例", true);
    let (status, _, body) = get_ui(&h.app, "/ui/v1/plugins", None, None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["error"]["code"], "auth.unauthenticated");

    let admin = login(&h.app, "admin", "pw-test-123").await;
    let (status, _, body) = get_ui(&h.app, "/ui/v1/plugins", Some(&admin), None).await;
    assert_eq!(status, StatusCode::OK);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    let data = &v["data"];
    assert_eq!(data["enabled_count"], 1);
    assert_eq!(data["disabled_count"], 0);
    assert_eq!(data["can_admin"], true);
    assert_eq!(data["plugins"][0]["id"], "com.example.ui");
    assert_eq!(data["plugins"][0]["status"]["code"], "enabled");
    assert_eq!(data["plugins"][0]["status"]["label"], "已启用 · 未运行");
    assert!(data["plugins"][0]["key_id"].is_string());

    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let (status, _, body) = get_ui(&h.app, "/ui/v1/plugins", Some(&viewer), None).await;
    assert_eq!(status, StatusCode::OK);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["data"]["can_admin"], false);

    let (status, _, body) =
        get_ui(&h.app, "/ui/v1/plugins/com.example.ui", Some(&admin), None).await;
    assert_eq!(status, StatusCode::OK);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    let data = &v["data"];
    assert_eq!(data["plugin"]["id"], "com.example.ui");
    // 只有 `[[ui]]`、没有 `[[menu]]` 的旧包不再合成入口：entry_href 为空。
    assert!(data["entry_href"].as_str().unwrap().is_empty());
    assert!(data["menus"].is_array());
    assert!(data["grants"].is_array());
    assert_eq!(data["can_admin"], true);

    let (status, _, body) = get_ui(&h.app, "/ui/v1/plugins/nope", Some(&admin), None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    let v: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(v["error"]["code"], "lookup.not_found");
}

/// 插件启停/卸载：CSRF 与 PluginManage 权限复用旧 handler 口径。
#[tokio::test]
async fn ui_plugin_toggle_and_delete_keep_csrf_and_permission_semantics() {
    let h = harness();
    seed_plugin(h.state.db(), "com.example.off", "停用示例", "示例", false);
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let viewer_csrf = h.state.csrf_token(&viewer);

    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/com.example.off/toggle",
        &admin,
        None,
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.csrf_invalid");

    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/com.example.off/toggle",
        &viewer,
        Some(&viewer_csrf),
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.forbidden");

    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/com.example.off/toggle",
        &admin,
        Some(&csrf),
        &serde_json::json!({}),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["data"]["enabled"], true);

    // 卸载：无权限时在触碰文件系统之前就被拒绝。
    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/com.example.off/delete",
        &viewer,
        Some(&viewer_csrf),
        &serde_json::json!({ "delete_data": false }),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["error"]["code"], "auth.forbidden");
}

/// 本地上传插件包：落暂存 → 验签 → 返回确认数据；确认后走同一条 `plugin.install` 作业。
///
/// 这条是「商店之外的安装入口」的契约：上传本身不执行任何插件代码，只产出一份
/// 待确认的暂存包；权限/对象授权确认与商店安装完全同一段。
#[tokio::test]
async fn plugin_upload_stages_package_then_confirms_and_installs() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let (pkg, pubkey, kid) = build_package_api(&h.data_dir, "1.0");
    h.state.db().trust_key(&kid, &pubkey, "测试作者").unwrap();
    let bytes = std::fs::read(&pkg).unwrap();

    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/plugins/install/upload")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/octet-stream")
                .body(Body::from(bytes))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::OK);
    let v: serde_json::Value = serde_json::from_str(&body_text(resp).await).unwrap();
    let confirmation = &v["data"];
    assert_eq!(confirmation["id"], "com.example.demo");
    assert_eq!(confirmation["version"], "0.1.0");
    assert_eq!(confirmation["signed"], true, "签名包必须标成已验证");
    assert_eq!(confirmation["from"], "upload", "确认页据此区分来源");
    let token = confirmation["token"]
        .as_str()
        .expect("上传必须返回确认令牌")
        .to_string();
    assert_eq!(token.len(), 24, "令牌长度必须与确认端一致");
    let staged = h
        .data_dir
        .join("plugins")
        .join(".incoming")
        .join(format!("{token}.wbpkg"));
    assert!(staged.exists(), "暂存包必须落在 .incoming/{token}.wbpkg");

    let (status, text) = post_ui_json(
        &h.app,
        "/ui/v1/plugins/install/confirm",
        &admin,
        Some(&csrf),
        &serde_json::json!({ "token": token, "grant": [], "resource": [] }),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{text}");
    let v: serde_json::Value = serde_json::from_str(&text).unwrap();
    let job_id = v["data"]["job_id"].as_str().unwrap().to_string();
    let job = wait_job(&h.state, &job_id).await;
    assert_eq!(job.status, skiff_app::jobs::JobStatus::Succeeded, "{job:?}");
    assert!(h.state.db().plugin("com.example.demo").unwrap().is_some());
    assert!(!staged.exists(), "安装成功后暂存包必须由内核通道清理");

    let audit = h.state.db().recent_audit(20).unwrap();
    assert!(
        audit.iter().any(|e| e.action == "plugin.upload"
            && e.target == "com.example.demo"
            && e.result == "ok"),
        "上传入口必须留审计: {audit:?}"
    );
}

/// 未信任公钥的包上传即被拒，且不把半成品留在暂存区。
#[tokio::test]
async fn plugin_upload_rejects_untrusted_key_and_leaves_no_staging() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    // 不导入公钥：包的签名者不在信任库
    let (pkg, _pubkey, _kid) = build_package_api(&h.data_dir, "1.0");
    let bytes = std::fs::read(&pkg).unwrap();

    let resp = h
        .app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/ui/v1/plugins/install/upload")
                .header(header::COOKIE, format!("skiff_dev_session={admin}"))
                .header("x-csrf-token", csrf.as_str())
                .header(header::CONTENT_TYPE, "application/octet-stream")
                .body(Body::from(bytes))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST);
    let text = body_text(resp).await;
    assert!(
        text.contains("未导入该包的公钥"),
        "必须给出可操作的信任提示: {text}"
    );
    let incoming = h.data_dir.join("plugins").join(".incoming");
    let leftovers = std::fs::read_dir(&incoming)
        .map(|it| it.filter_map(|e| e.ok()).count())
        .unwrap_or(0);
    assert_eq!(leftovers, 0, "验签失败不得留下暂存包");
}

/// 上传入口的准入：无插件管理权限 403、空包 400、缺 CSRF 403。
#[tokio::test]
async fn plugin_upload_requires_permission_csrf_and_nonempty_body() {
    let h = harness();
    let admin = login(&h.app, "admin", "pw-test-123").await;
    let csrf = h.state.csrf_token(&admin);
    let viewer = login(&h.app, "viewer", "pw-test-123").await;
    let viewer_csrf = h.state.csrf_token(&viewer);

    let upload = |session: String, csrf: String, body: Vec<u8>| {
        let app = h.app.clone();
        async move {
            app.oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/ui/v1/plugins/install/upload")
                    .header(header::COOKIE, format!("skiff_dev_session={session}"))
                    .header("x-csrf-token", csrf)
                    .header(header::CONTENT_TYPE, "application/octet-stream")
                    .body(Body::from(body))
                    .unwrap(),
            )
            .await
            .unwrap()
        }
    };

    let resp = upload(viewer.clone(), viewer_csrf.clone(), b"x".to_vec()).await;
    assert_eq!(resp.status(), StatusCode::FORBIDDEN, "viewer 不得上传");

    let resp = upload(admin.clone(), String::new(), b"x".to_vec()).await;
    assert_eq!(resp.status(), StatusCode::FORBIDDEN, "缺 CSRF 头必须拒绝");

    let resp = upload(admin, csrf, Vec::new()).await;
    assert_eq!(resp.status(), StatusCode::BAD_REQUEST, "空包必须拒绝");
}
