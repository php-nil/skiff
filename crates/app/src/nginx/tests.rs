//! nginx 配置渲染、探测与日志解析的纯函数用例。

use super::*;

/// 测试用内核文件通道：候选文件清理也要走通道留审计，测试必须给一个真实实例。
fn test_admin(root: &Path) -> Arc<AdminFs> {
    Arc::new(AdminFs::with_paths(
        root.join("data"),
        root.join("www"),
        Arc::new(skiff_store::Db::open_in_memory().expect("内存库")),
    ))
}

#[test]
fn main_conf_has_stub_status_on_loopback_only() {
    let conf = render_main_nginx_conf(&NginxParams::default());
    assert!(conf.contains("listen 127.0.0.1:8081;"), "{conf}");
    assert!(conf.contains("location = /nginx_status"), "{conf}");
    assert!(conf.contains("stub_status;"), "{conf}");
    assert!(conf.contains("access_log off;"), "{conf}");
    assert!(conf.contains("allow 127.0.0.1;"), "{conf}");
    assert!(conf.contains("deny all;"), "{conf}");
    // 不占 9000、不对外监听状态端点。
    assert!(!conf.contains("9000"));
}

#[test]
fn main_conf_sets_worker_rlimit_nofile_above_connections() {
    let big = NginxParams {
        worker_connections: 2048,
        ..Default::default()
    };
    let conf = render_main_nginx_conf(&big);
    assert!(conf.contains("worker_rlimit_nofile 2048;"), "{conf}");
    assert!(conf.contains("worker_connections 2048;"), "{conf}");
    assert_eq!(conf.matches("worker_rlimit_nofile").count(), 1);
    // 下限 1024，避免把 worker_connections 调小时压低 fd 限制。
    let small = NginxParams {
        worker_connections: 64,
        ..Default::default()
    };
    assert!(
        render_main_nginx_conf(&small).contains("worker_rlimit_nofile 1024;"),
        "{}",
        render_main_nginx_conf(&small)
    );
}

#[test]
fn main_conf_omits_empty_gzip_types_directive() {
    // API 漏传 gzip_types 时 handler 会构造空串；渲成 `gzip_types ;` 会让
    // nginx -t 直接失败（invalid number of arguments），保存被回滚。
    let empty = NginxParams {
        gzip_types: "   ".into(),
        ..Default::default()
    };
    let conf = render_main_nginx_conf(&empty);
    assert!(!conf.contains("gzip_types"), "{conf}");
    assert!(conf.contains("gzip on;"), "{conf}");
    // 非空值仍要原样写出。
    let listed = NginxParams {
        gzip_types: "text/plain".into(),
        ..Default::default()
    };
    assert!(
        render_main_nginx_conf(&listed).contains("    gzip_types text/plain;\n"),
        "{}",
        render_main_nginx_conf(&listed)
    );
}

#[test]
fn nginx_test_warnings_are_collected() {
    let out = "nginx: the configuration file /www/nginx/nginx.conf syntax is ok\n\
               nginx: [warn] 2048 worker_connections exceed open file resource limit: 1024\n\
               nginx: configuration file /www/nginx/nginx.conf test is successful\n";
    let warnings = test_warnings(out);
    assert_eq!(warnings.len(), 1);
    assert!(warnings[0].contains("worker_connections exceed"));
    assert!(test_warnings("nginx: configuration file ... test is successful").is_empty());
}

#[test]
fn candidate_guard_removes_leftover_on_drop() {
    let dir = std::env::temp_dir().join(format!(
        "skiff-nginx-candidate-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0)
    ));
    std::fs::create_dir_all(&dir).expect("创建临时目录");
    let path = dir.join("nginx.conf.candidate");
    std::fs::write(&path, "worker_processes auto;").expect("写候选配置");
    {
        let _guard = CandidateFile {
            path: path.clone(),
            fs: test_admin(&dir),
        };
    }
    assert!(!path.exists(), "离开作用域后候选文件应被删除");

    // 成功路径 rename 后文件已不存在：drop 不得 panic。
    let _guard = CandidateFile {
        path: path.clone(),
        fs: test_admin(&dir),
    };
    drop(_guard);
    std::fs::remove_dir_all(&dir).ok();
}

#[test]
fn stale_kernel_conf_gets_stub_block_back_once() {
    let stale = "# 由 Skiff 内核生成\nworker_processes auto;\nevents {}\nhttp {\n}\n";
    assert!(!stale.contains("stub_status;"));
    let fixed = ensure_stub_block(stale);
    assert!(fixed.contains("listen 127.0.0.1:8081;"), "{fixed}");
    assert!(fixed.contains("stub_status;"), "{fixed}");
    // 只追加一段；再次 ensure 时由调用方 `contains("stub_status;")` 短路。
    assert_eq!(fixed.matches("location = /nginx_status").count(), 1);
}

#[test]
fn diff_summary_points_at_changed_line() {
    let old = "worker_processes auto;\nworker_connections 1024;\n";
    let new = "worker_processes 4;\nworker_connections 1024;\n";
    let diff = diff_summary(old, new, 6);
    assert!(diff.contains("第 1 行"), "{diff}");
    assert!(diff.contains("worker_processes auto"), "{diff}");
    assert!(diff.contains("worker_processes 4"), "{diff}");
    assert_eq!(diff_summary(old, old, 6), "内容与当前主配置相同");
    assert!(diff_summary("", new, 6).contains("当前主配置不存在"));
}

#[test]
fn stub_status_parser_reads_all_seven_numbers() {
    let body = "Active connections: 3 \n\
                server accepts handled requests\n\
                \x20 12 12 40 \n\
                Reading: 0 Writing: 1 Waiting: 2 \n";
    let got = parse_stub_status(body).expect("应解析");
    assert_eq!(got, (3, 12, 12, 40, 0, 1, 2));
}

#[test]
fn log_level_filter_and_normalization() {
    assert!(matches_level("[error] 123#0: upstream timed out", "error"));
    assert!(!matches_level("[warn] 123#0: something", "error"));
    assert!(matches_level("[warn] 123#0: something", "all"));
    assert_eq!(nginx_level_label("bogus"), "all");
    assert_eq!(nginx_level_label("crit"), "crit");
}

#[test]
fn tail_reader_reads_bounded_bytes_and_keeps_complete_lines() {
    // 每行 20 字节；200 字节预算恰好 10 行，不应因截断丢整行。
    let dir = std::env::temp_dir().join(format!("skiff-nginx-tail-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let path = dir.join("access.log");
    let content: String = (0..3000)
        .map(|i| format!("line {i:04} 200 0.001\n"))
        .collect();
    std::fs::write(&path, &content).unwrap();

    let chunk = read_tail_chunk(&path, 200).expect("读取尾部");
    assert_eq!(chunk.scanned_bytes, 200);
    assert_eq!(chunk.file_bytes, content.len() as u64);
    assert!(chunk.truncated, "只读尾部必须标记截断");
    assert_eq!(chunk.lines.len(), 10);
    assert_eq!(
        chunk.lines.first().map(String::as_str),
        Some("line 2999 200 0.001")
    );
    assert_eq!(
        chunk.lines.last().map(String::as_str),
        Some("line 2990 200 0.001")
    );

    let full = read_tail_chunk(&path, LOG_TAIL_BYTES).expect("读取全文");
    assert!(!full.truncated);
    assert_eq!(full.lines.len(), 3000);
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn tail_reader_drops_partial_first_line() {
    let dir = std::env::temp_dir().join(format!("skiff-nginx-part-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let path = dir.join("error.log");
    std::fs::write(&path, "aaaa 200\nbbbb 404\ncccc 500\n").unwrap();
    // 从倒数第 14 字节开始，切在 "bbbb 404\n" 中间。
    let chunk = read_tail_chunk(&path, 14).expect("读取尾部");
    assert!(chunk.truncated);
    assert_eq!(chunk.lines, vec!["cccc 500".to_string()]);
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn status_filter_supports_exact_and_class() {
    let line = r#"1.2.3.4 - - [01/Jan/2026:00:00:00 +0800] "GET / HTTP/1.1" 404 123 "-""#;
    assert!(status_matches(line, "404"));
    assert!(status_matches(line, "4xx"));
    assert!(!status_matches(line, "200"));
    assert!(!status_matches(line, "5xx"));
    assert!(status_matches(line, ""));
    assert!(status_matches(line, "bogus"));
}

#[test]
fn resty_fallback_uses_openresty_lua_socket() {
    let args = probe_stub_resty_args();
    assert_eq!(args.first().map(String::as_str), Some("resty"));
    assert_eq!(args.get(1).map(String::as_str), Some("-e"));
    let script = &args[2];
    assert!(script.contains("ngx.socket.tcp()"), "{script}");
    assert!(script.contains("nginx_status"), "{script}");
    assert!(script.contains("print(d)"), "{script}");
}
