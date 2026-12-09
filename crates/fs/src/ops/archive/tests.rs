//! 压缩/解压的路径与限额用例。

use super::*;

use super::*;

#[test]
fn safe_rel_rejects_traversal_and_absolute() {
    assert!(safe_rel("../etc/passwd").is_err());
    assert!(safe_rel("a/../../b").is_err());
    assert!(safe_rel("/etc/passwd").is_err());
    assert!(safe_rel("C:/Windows/x").is_err());
    assert!(safe_rel("a\\b").is_err());
    assert!(safe_rel("./a/b").is_ok());
    assert_eq!(safe_rel("a/b").unwrap(), PathBuf::from("a").join("b"));
}

/// 回滚失败时 `cleanup` 必须把仍存在的路径交回调用方，而不是静默吞掉。
#[test]
fn cleanup_reports_paths_it_cannot_remove() {
    let td = tempfile::tempdir().unwrap();
    let dir = td.path().join("busy");
    fs::create_dir(&dir).unwrap();
    fs::write(dir.join("child.txt"), b"x").unwrap();

    let limits = ExtractLimits {
        max_entries: 1,
        max_entry_bytes: 1,
        max_total_bytes: 1,
    };
    let mut st = ExtractState::new(td.path().to_path_buf(), limits, false);
    st.created.push((dir.clone(), true));

    let leftovers = st.cleanup();
    assert_eq!(leftovers, vec![dir]);
    assert!(leftover_note(&leftovers).contains("未能自动清理"));
}
