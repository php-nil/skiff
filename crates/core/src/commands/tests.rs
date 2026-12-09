//! CLI 命令的纯函数用例。

use super::*;

/// `--yes` 未显式指定时必须采用 manifest 默认值，否则官方包装完即不可用
/// （files 无 path: 授权 → 所有 RPC 400；cron 无 scheduler:* → 列表 400）。
#[test]
fn yes_install_defaults_to_manifest_declared_permissions_and_hints() {
    let declared = vec!["fs:read".to_string(), "scheduler:read".to_string()];
    let hints = vec!["path:/www".to_string()];

    let (g, r) = resolve_yes_selection(&declared, &hints, &[], &[]).unwrap();
    assert_eq!(g, declared, "未指定 --grant 时应全量授予 manifest 声明权限");
    assert_eq!(r, hints, "未指定 --resource 时应采用 resource_hints");

    // 显式清单覆盖默认值（最小授权安装仍可用）
    let (g, r) = resolve_yes_selection(
        &declared,
        &hints,
        &["fs:read".to_string()],
        &["path:/tmp".to_string()],
    )
    .unwrap();
    assert_eq!(g, vec!["fs:read".to_string()]);
    assert_eq!(r, vec!["path:/tmp".to_string()]);

    // 未声明的权限必须拒绝
    let e = resolve_yes_selection(&declared, &hints, &["docker:run".to_string()], &[])
        .unwrap_err()
        .to_string();
    assert!(e.contains("未在 manifest 中声明"), "{e}");
}

/// 安装报错必须把「包自带公钥」与「包里没带公钥」分开，并给出可复制命令。
#[test]
fn trust_hint_distinguishes_bundled_and_missing_key() {
    let tmp = tempfile::tempdir().unwrap();
    let official = tmp.path().join("official");
    std::fs::create_dir_all(&official).unwrap();
    let pkg = official.join("demo.wbpkg");
    std::fs::write(&pkg, b"pkg").unwrap();

    // 情况一：包目录自带 public-key.txt → 报错给出真实路径与一步命令
    std::fs::write(official.join("public-key.txt"), "aa").unwrap();
    let hint = trust_hint(&pkg, "key-123");
    assert!(hint.contains("包自带公钥但尚未信任"), "{hint}");
    assert!(hint.contains("key-123"));
    assert!(hint.contains("skiff trust import"));
    assert!(hint.contains(&official.join("public-key.txt").display().to_string()));

    // 情况二：包里没带公钥 → 报错说明缺失，并给出预期路径，不能谎称「包自带」
    std::fs::remove_file(official.join("public-key.txt")).unwrap();
    let hint = trust_hint(&pkg, "key-123");
    assert!(hint.contains("包目录未自带 public-key.txt"), "{hint}");
    assert!(hint.contains("skiff trust import"));
    assert!(hint.contains(&official.join("public-key.txt").display().to_string()));
    assert!(!hint.contains("包自带公钥但尚未信任"));
}

/// 迁移只处理普通目录与文件：符号链接既不跟随、也不收集。
#[test]
fn collect_tree_skips_symlinks() {
    let tmp = tempfile::tempdir().unwrap();
    let root = tmp.path();
    std::fs::create_dir_all(root.join("a/b")).unwrap();
    std::fs::write(root.join("a/file.txt"), b"x").unwrap();
    std::fs::write(root.join("top.txt"), b"y").unwrap();
    #[cfg(unix)]
    {
        std::os::unix::fs::symlink(root.join("a"), root.join("link-dir")).unwrap();
        std::os::unix::fs::symlink(root.join("top.txt"), root.join("link-file")).unwrap();
    }

    let mut out = Vec::new();
    collect_tree(root, &mut out).unwrap();
    let names: Vec<String> = out
        .iter()
        .map(|p| {
            p.strip_prefix(root)
                .unwrap()
                .to_string_lossy()
                .replace('\\', "/")
        })
        .collect();
    assert!(names.contains(&"a".to_string()));
    assert!(names.contains(&"a/b".to_string()));
    assert!(names.contains(&"a/file.txt".to_string()));
    assert!(names.contains(&"top.txt".to_string()));
    #[cfg(unix)]
    assert!(
        !names.iter().any(|n| n.starts_with("link-")),
        "符号链接应被跳过: {names:?}"
    );
}
