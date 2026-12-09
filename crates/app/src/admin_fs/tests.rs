//! `AdminFs` 行为用例：保护前缀、通道写、回收站与配额。

use super::*;
use std::fs;

fn db() -> Arc<Db> {
    Arc::new(Db::open_in_memory().unwrap())
}

fn new_admin(web: &Path, data: &Path) -> AdminFs {
    AdminFs::with_paths(data.to_path_buf(), web.to_path_buf(), db())
}

#[test]
fn round_trip_list_read_write_rename_remove() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let file = web.join("sites/a.conf");
    fs::write(&file, "old").unwrap();

    let listed = admin.list("admin", web.to_str().unwrap()).unwrap();
    assert!(listed.entries.iter().any(|e| e.name == "sites"));

    let read = admin.read("admin", file.to_str().unwrap()).unwrap();
    assert_eq!(read.text, "old");
    assert!(!read.truncated);

    let written = admin.write("admin", file.to_str().unwrap(), "new").unwrap();
    assert_eq!(written.size, 3);
    assert_eq!(fs::read_to_string(&file).unwrap(), "new");

    let to = web.join("sites/b.conf");
    admin
        .rename("admin", file.to_str().unwrap(), to.to_str().unwrap())
        .unwrap();
    assert!(!file.exists());
    assert!(to.exists());

    admin.remove("admin", to.to_str().unwrap()).unwrap();
    assert!(!to.exists());
}

#[test]
fn traversal_escape_maps_to_denied_403() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(&web).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);

    // 越界路径在路径代数处就被拒，错误码与状态码是传输层契约的一部分。
    let denied = admin.read("admin", "../etc/passwd").unwrap_err();
    assert_eq!(denied.code(), "fs.denied");
    assert_eq!(denied.http_status(), 403);
}

#[test]
fn missing_child_reports_not_found_not_denied() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(&web).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let missing = web.join("nope-1862702.txt");
    assert!(matches!(
        admin.read("admin", missing.to_str().unwrap()).unwrap_err(),
        FsError::NotFound(_)
    ));
    assert!(matches!(
        admin.stat("admin", missing.to_str().unwrap()).unwrap_err(),
        FsError::NotFound(_)
    ));
    // 父目录也不存在时仍是「无法解析」，保持原有 403 口径。
    let deep = web.join("no-dir/nope.txt");
    assert!(matches!(
        admin.stat("admin", deep.to_str().unwrap()).unwrap_err(),
        FsError::Denied(_)
    ));
    // 数据根下不存在的子路径也必须硬拒（不能因不存在退化成 404）。
    let hidden = data.join("no-such-plugin-dir");
    assert!(matches!(
        admin.stat("admin", hidden.to_str().unwrap()).unwrap_err(),
        FsError::Denied(_)
    ));
}

#[test]
fn data_root_is_hard_denied_even_for_admin() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(data.join("plugins")).unwrap();
    fs::write(data.join("skiff.db"), b"db").unwrap();
    // 通过软链绕回数据根也必须被拒。
    #[cfg(unix)]
    std::os::unix::fs::symlink(data.join("skiff.db"), web.join("evil.db")).unwrap();

    let admin = new_admin(&web, &data);
    let denied = admin
        .read("admin", data.join("skiff.db").to_str().unwrap())
        .unwrap_err();
    assert!(matches!(denied, FsError::Denied(_)));
    let denied_plugins = admin
        .list("admin", data.join("plugins").to_str().unwrap())
        .unwrap_err();
    assert!(matches!(denied_plugins, FsError::Denied(_)));
    let denied_write = admin
        .write("admin", data.join("skiff.db").to_str().unwrap(), "x")
        .unwrap_err();
    assert!(matches!(denied_write, FsError::Denied(_)));
    let denied_root = admin.remove("admin", "/").unwrap_err();
    assert!(matches!(denied_root, FsError::Denied(_)));

    // 列表里不能出现数据根的任何子项。
    let listed = admin.list("admin", web.to_str().unwrap()).unwrap();
    assert!(!listed.entries.iter().any(|e| e.name == "evil.db"));
}

#[test]
fn kernel_runtime_config_is_protected_but_other_etc_is_not() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    let etc = tmp.path().join("etc");
    let config = etc.join("skiff/config.toml");
    let tls_key = etc.join("certs/privkey.pem");
    let nginx = etc.join("nginx/nginx.conf");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    fs::create_dir_all(config.parent().unwrap()).unwrap();
    fs::create_dir_all(tls_key.parent().unwrap()).unwrap();
    fs::create_dir_all(nginx.parent().unwrap()).unwrap();
    fs::write(&config, b"data_dir = '...'\n").unwrap();
    fs::write(&tls_key, b"KEY").unwrap();
    fs::write(&nginx, b"server {}\n").unwrap();

    let db = db();
    let protected = kernel_protected_paths(&data, &config, Some(&tls_key), None);
    let admin = AdminFs::with_protected(data.clone(), web, db, 30, protected);

    // 运行配置：删除 / 改名 / 覆盖写一律 403，并带可读原因。
    let err = admin.remove("admin", config.to_str().unwrap()).unwrap_err();
    assert_eq!(err.http_status(), 403);
    assert!(err.message().contains("运行配置"), "{}", err.message());
    let err = admin
        .rename(
            "admin",
            config.to_str().unwrap(),
            etc.join("skiff/config.bak").to_str().unwrap(),
        )
        .unwrap_err();
    assert_eq!(err.http_status(), 403);
    let err = admin
        .write("admin", config.to_str().unwrap(), "pwned")
        .unwrap_err();
    assert_eq!(err.http_status(), 403);
    assert_eq!(fs::read(&config).unwrap(), b"data_dir = '...'\n");

    // TLS 材料显式文件保护。
    let err = admin
        .remove("admin", tls_key.to_str().unwrap())
        .unwrap_err();
    assert_eq!(err.http_status(), 403);

    // 内核自身主体（`write_kernel` / `remove_kernel`）：同一批受保护路径必须能写。
    // 否则启动期写回 `entry_prefix` 与面板保存设置都会被自己的守卫拒掉。
    admin.write_kernel(&config, b"data_dir = '...'\n").unwrap();
    assert_eq!(fs::read(&config).unwrap(), b"data_dir = '...'\n");
    admin.write_kernel(&data.join("state.json"), b"{}").unwrap();
    assert_eq!(fs::read(data.join("state.json")).unwrap(), b"{}");

    // 其它 /etc 配置不受影响：允许删除（进回收站）。
    admin.remove("admin", nginx.to_str().unwrap()).unwrap();
    assert!(!nginx.exists());

    // 配额根落在受保护路径上：设置与扫描都拒绝。
    let skiff_dir = etc.join("skiff");
    assert_eq!(
        admin
            .quota_set("admin", skiff_dir.to_str().unwrap(), Some(1), None)
            .unwrap_err()
            .http_status(),
        403
    );
    assert_eq!(
        admin
            .quota_scan("admin", skiff_dir.to_str().unwrap())
            .unwrap_err()
            .http_status(),
        403
    );
}

#[test]
fn oversized_file_is_readonly_and_write_refused() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let big = web.join("big.log");
    let content = "x".repeat(MAX_EDIT_BYTES + 10);
    fs::write(&big, &content).unwrap();

    let read = admin.read("admin", big.to_str().unwrap()).unwrap();
    assert!(read.truncated);
    assert_eq!(read.text.len(), MAX_EDIT_BYTES);

    let err = admin
        .write("admin", big.to_str().unwrap(), "truncated")
        .unwrap_err();
    assert!(matches!(err, FsError::Denied(_)));
    assert_eq!(fs::read_to_string(&big).unwrap(), content);
}

// ---- 回收站 ---------------------------------------------------------

#[test]
fn remove_moves_to_trash_and_restore_brings_back() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let file = web.join("sites/keep.txt");
    fs::write(&file, "hello").unwrap();

    let out = admin.remove("admin", file.to_str().unwrap()).unwrap();
    assert!(out.trash_id.is_some(), "删除必须进回收站");
    assert!(!file.exists());

    let items = admin.trash_list("admin").unwrap();
    assert_eq!(items.len(), 1);
    assert!(items[0].original_path.ends_with("keep.txt"));
    assert_eq!(items[0].kind, "file");
    assert_eq!(items[0].files, 1);

    let id = out.trash_id.unwrap();
    admin.trash_restore("admin", &id, false).unwrap();
    assert_eq!(fs::read_to_string(&file).unwrap(), "hello");
    assert!(
        admin.trash_list("admin").unwrap().is_empty(),
        "恢复后离开回收站"
    );
}

#[test]
fn restore_conflict_needs_explicit_overwrite_and_parent_missing_is_readable() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites/sub")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let file = web.join("sites/sub/conflict.txt");
    fs::write(&file, "old").unwrap();
    let out = admin.remove("admin", file.to_str().unwrap()).unwrap();
    let id = out.trash_id.unwrap();

    fs::write(&file, "new").unwrap();
    let err = admin.trash_restore("admin", &id, false).unwrap_err();
    assert!(matches!(err, FsError::Conflict(_)), "{err:?}");
    assert!(err.message().contains("同名对象"));

    admin.trash_restore("admin", &id, true).unwrap();
    assert_eq!(
        fs::read_to_string(&file).unwrap(),
        "old",
        "覆盖恢复取回收站版本"
    );

    // 父目录被删后恢复失败要有可读提示，不能静默。
    let nested = web.join("sites/sub/nested.txt");
    fs::write(&nested, "x").unwrap();
    let out = admin.remove("admin", nested.to_str().unwrap()).unwrap();
    let id = out.trash_id.unwrap();
    fs::remove_dir_all(web.join("sites/sub")).unwrap();
    let err = admin.trash_restore("admin", &id, false).unwrap_err();
    assert!(
        err.message().contains("父目录") || err.message().contains("parent"),
        "{}",
        err.message()
    );
}

#[test]
fn trash_purge_and_clear_remove_objects() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let a = web.join("sites/a.txt");
    let b = web.join("sites/b.txt");
    fs::write(&a, "a").unwrap();
    fs::write(&b, "b").unwrap();
    let id = admin.remove("admin", a.to_str().unwrap()).unwrap().trash_id;
    admin.remove("admin", b.to_str().unwrap()).unwrap();

    admin.trash_purge("admin", id.as_deref().unwrap()).unwrap();
    assert_eq!(admin.trash_list("admin").unwrap().len(), 1);

    let out = admin.trash_clear("admin").unwrap();
    assert_eq!(out.removed, 1);
    assert!(out.failed.is_empty(), "{:?}", out.failed);
    assert!(admin.trash_list("admin").unwrap().is_empty());
}

#[test]
fn restore_of_protected_original_path_is_denied() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    fs::write(data.join("skiff.db"), b"db").unwrap();
    let db = db();
    let admin = AdminFs::with_paths(data.clone(), web.clone(), db.clone());
    let row = TrashRow {
        id: "legacy-1".into(),
        actor_type: "admin".into(),
        actor_id: "admin".into(),
        original_path: data.join("skiff.db").display().to_string(),
        trash_path: data.join("trash/legacy-1").display().to_string(),
        kind: "file".into(),
        size: 2,
        files: 1,
        mode: None,
        owner: None,
        sha256: None,
        site: None,
        protected: false,
        deleted_at: 1_000,
        expires_at: 2_000,
        nlink: 1,
        restored_at: None,
        purged_at: None,
        quota_root: String::new(),
    };
    db.trash_insert(&row).unwrap();
    let err = admin.trash_restore("admin", "legacy-1", false).unwrap_err();
    assert!(matches!(err, FsError::Denied(_)), "{err:?}");
}

// ---- 配额 -----------------------------------------------------------

#[test]
fn quota_set_rejects_writes_and_scan_updates_usage() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let root = web.join("sites").display().to_string();

    let q = admin.quota_set("admin", &root, Some(200), Some(1)).unwrap();
    assert_eq!(q.max_bytes, Some(200));
    assert_eq!(q.max_files, Some(1));

    let first = web.join("sites/first.bin");
    admin
        .write("admin", first.to_str().unwrap(), &"x".repeat(120))
        .unwrap();
    let second = web.join("sites/second.bin");
    let err = admin
        .write("admin", second.to_str().unwrap(), &"x".repeat(120))
        .unwrap_err();
    assert!(matches!(err, FsError::QuotaExceeded(_)), "{err:?}");
    assert!(err.message().contains("体积") || err.message().contains("容量"));

    let scan = admin.quota_scan("admin", &root).unwrap();
    assert_eq!(scan.used_bytes, 120);
    assert_eq!(scan.used_files, 1);
    assert!(admin.quota_list("admin").unwrap().len() == 1);

    let cancel = admin.quota_cancel("admin", &root).unwrap();
    assert_eq!((cancel.max_bytes, cancel.max_files), (None, None));
    admin
        .write("admin", second.to_str().unwrap(), &"x".repeat(150))
        .unwrap();
    assert!(
        admin.quota_list("admin").unwrap().is_empty(),
        "取消后不再展示"
    );
}

#[test]
fn quota_on_protected_root_is_denied() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(data.join("plugins")).unwrap();
    let admin = new_admin(&web, &data);
    let err = admin
        .quota_set(
            "admin",
            data.join("plugins").to_str().unwrap(),
            Some(1),
            None,
        )
        .unwrap_err();
    assert!(matches!(err, FsError::Denied(_)));
}

#[test]
fn chunked_upload_appends_and_rejects_offset_drift() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    let data = tmp.path().join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(&data).unwrap();
    let admin = new_admin(&web, &data);
    let target = web.join("sites/up.bin");

    admin
        .upload_chunk("admin", target.to_str().unwrap(), 0, b"abc")
        .unwrap();
    assert_eq!(fs::read(&target).unwrap(), b"abc");

    admin
        .upload_chunk("admin", target.to_str().unwrap(), 3, b"def")
        .unwrap();
    assert_eq!(fs::read(&target).unwrap(), b"abcdef");

    // 偏移漂移必须冲突，不能静默写出空洞或截断已有内容。
    let err = admin
        .upload_chunk("admin", target.to_str().unwrap(), 1, b"x")
        .unwrap_err();
    assert!(
        matches!(err, FsError::Conflict(_)),
        "offset 漂移应返回 conflict: {err:?}"
    );
    assert_eq!(fs::read(&target).unwrap(), b"abcdef");

    // 注：AdminFs 的 FsConfig 将 max_request_bytes 从默认 256 KiB 放开到 4 GiB
    // （进程内直调不走 UDS 分帧，需支持 write_kernel 包正文数十 MB），
    // 因此 AdminFs 层面不再触发 TooLarge。请求超限行为由 Fs 层默认配置覆盖
    // （crates/fs/tests/ops.rs::request_and_file_size_limits_are_distinct_errors）。
}

#[test]
fn tree_roots_and_list_dirs_hide_protected_entries() {
    let tmp = tempfile::tempdir().unwrap();
    let web = tmp.path().join("www");
    // 数据根放在 Web 根下，验证目录树会把它从子目录列表里过滤掉。
    let data = web.join("skiff");
    fs::create_dir_all(web.join("sites")).unwrap();
    fs::create_dir_all(web.join("runtime")).unwrap();
    fs::create_dir_all(data.join("plugins")).unwrap();
    fs::write(web.join("sites/readme.txt"), b"x").unwrap();
    let admin = new_admin(&web, &data);

    let roots = admin.roots();
    assert!(
        roots
            .iter()
            .any(|r| r.path == web.join("sites").display().to_string()),
        "站点目录必须是树根之一: {roots:?}"
    );
    assert!(
        roots
            .iter()
            .any(|r| r.path == web.join("runtime").display().to_string()),
        "运行环境必须是树根之一: {roots:?}"
    );
    assert!(
        !roots.iter().any(|r| r.path == data.display().to_string()),
        "受保护的数据根不能作为树根: {roots:?}"
    );

    let dirs = admin.list_dirs("admin", web.to_str().unwrap()).unwrap();
    assert!(dirs.contains(&"sites".to_string()));
    assert!(dirs.contains(&"runtime".to_string()));
    assert!(!dirs.contains(&"skiff".to_string()), "受保护目录必须过滤");
    assert!(
        !dirs.contains(&"readme.txt".to_string()),
        "目录树只返回目录"
    );
    assert!(matches!(
        admin
            .list_dirs("admin", data.to_str().unwrap())
            .unwrap_err(),
        FsError::Denied(_)
    ));
}
