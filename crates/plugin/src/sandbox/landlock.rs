//! landlock 文件白名单（Linux）。
//!
//! 规则在 spawn 前由父进程打开路径 fd，子进程 `pre_exec` 里只做 syscall（不分配内存）。
//! 只限制文件系统访问；出网收口由 nftables 负责（尚未实现）。

use std::ffi::CString;
use std::io;
use std::os::fd::{AsRawFd, FromRawFd, OwnedFd};
use std::os::unix::ffi::OsStrExt;
use std::path::{Path, PathBuf};

use skiff_store::Grant;

const SYS_LANDLOCK_CREATE_RULESET: libc::c_long = 444;
const SYS_LANDLOCK_ADD_RULE: libc::c_long = 445;
const SYS_LANDLOCK_RESTRICT_SELF: libc::c_long = 446;
const LANDLOCK_CREATE_RULESET_VERSION: u32 = 1;
const LANDLOCK_RULE_PATH_BENEATH: u32 = 1;

const ACCESS_FS_EXECUTE: u64 = 1 << 0;
const ACCESS_FS_WRITE_FILE: u64 = 1 << 1;
const ACCESS_FS_READ_FILE: u64 = 1 << 2;
const ACCESS_FS_READ_DIR: u64 = 1 << 3;
const ACCESS_FS_REMOVE_DIR: u64 = 1 << 4;
const ACCESS_FS_REMOVE_FILE: u64 = 1 << 5;
const ACCESS_FS_MAKE_DIR: u64 = 1 << 7;
const ACCESS_FS_MAKE_REG: u64 = 1 << 8;
const ACCESS_FS_MAKE_SOCK: u64 = 1 << 9;
const ACCESS_FS_MAKE_FIFO: u64 = 1 << 10;
const ACCESS_FS_MAKE_SYM: u64 = 1 << 12;
const ACCESS_FS_REFER: u64 = 1 << 13;
const ACCESS_FS_TRUNCATE: u64 = 1 << 14;
const ACCESS_FS_IOCTL_DEV: u64 = 1 << 15;

/// 查询内核 landlock ABI 版本；不支持或被禁用时返回 `None`。
pub fn abi_version() -> Option<u32> {
    // SAFETY: 查询 ABI 版本时 attr 为 NULL、size 为 0，是内核约定的探测调用。
    let rc = unsafe {
        libc::syscall(
            SYS_LANDLOCK_CREATE_RULESET,
            std::ptr::null::<libc::c_void>(),
            0usize,
            LANDLOCK_CREATE_RULESET_VERSION,
        )
    };
    if rc > 0 {
        Some(rc as u32)
    } else {
        None
    }
}

/// 当前 ABI 支持的全部文件系统访问位（作为 `handled_access_fs`）。
pub fn supported_mask(abi: u32) -> u64 {
    let mut m = (1u64 << 13) - 1;
    if abi >= 2 {
        m |= ACCESS_FS_REFER;
    }
    if abi >= 3 {
        m |= ACCESS_FS_TRUNCATE;
    }
    if abi >= 5 {
        m |= ACCESS_FS_IOCTL_DEV;
    }
    m
}

pub fn dir_ro(_abi: u32) -> u64 {
    ACCESS_FS_EXECUTE | ACCESS_FS_READ_FILE | ACCESS_FS_READ_DIR
}

pub fn dir_rw(abi: u32) -> u64 {
    let mut m = dir_ro(abi)
        | ACCESS_FS_WRITE_FILE
        | ACCESS_FS_REMOVE_DIR
        | ACCESS_FS_REMOVE_FILE
        | ACCESS_FS_MAKE_DIR
        | ACCESS_FS_MAKE_REG
        | ACCESS_FS_MAKE_SOCK
        | ACCESS_FS_MAKE_FIFO
        | ACCESS_FS_MAKE_SYM;
    if abi >= 2 {
        m |= ACCESS_FS_REFER;
    }
    if abi >= 3 {
        m |= ACCESS_FS_TRUNCATE;
    }
    m & supported_mask(abi)
}

pub fn file_ro(_abi: u32) -> u64 {
    ACCESS_FS_READ_FILE
}

pub fn file_rw(abi: u32) -> u64 {
    let mut m = ACCESS_FS_READ_FILE | ACCESS_FS_WRITE_FILE;
    if abi >= 3 {
        m |= ACCESS_FS_TRUNCATE;
    }
    m & supported_mask(abi)
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RuleSpec {
    pub path: PathBuf,
    pub access: u64,
    /// 必需路径打不开时让拉起失败（fail closed）；可选路径（系统库、设备）缺失则跳过。
    pub required: bool,
}

/// 计算一个插件进程的 landlock 规则集合（父进程执行，可分配内存）。
pub fn plan(
    plugin_root: &Path,
    run_plugin_dir: &Path,
    grants: &[Grant],
    data_root: &Path,
    abi: u32,
) -> Vec<RuleSpec> {
    let mut out = Vec::new();
    for p in [
        "/usr",
        "/lib",
        "/lib64",
        "/bin",
        "/sbin",
        "/etc/ssl",
        "/etc/ca-certificates",
        "/sys/kernel/mm/transparent_hugepage",
    ] {
        out.push(RuleSpec {
            path: PathBuf::from(p),
            access: dir_ro(abi),
            required: false,
        });
    }
    for p in [
        "/etc/ld.so.cache",
        "/etc/localtime",
        "/etc/resolv.conf",
        "/etc/hosts",
        "/etc/nsswitch.conf",
    ] {
        out.push(RuleSpec {
            path: PathBuf::from(p),
            access: file_ro(abi),
            required: false,
        });
    }
    for p in ["/dev/null", "/dev/zero", "/dev/urandom", "/dev/random"] {
        out.push(RuleSpec {
            path: PathBuf::from(p),
            access: file_rw(abi),
            required: false,
        });
    }
    out.push(RuleSpec {
        path: plugin_root.join("versions"),
        access: dir_ro(abi),
        required: true,
    });
    for sub in ["data", "cache", "run"] {
        out.push(RuleSpec {
            path: plugin_root.join(sub),
            access: dir_rw(abi),
            required: true,
        });
    }
    out.push(RuleSpec {
        path: run_plugin_dir.to_path_buf(),
        access: dir_rw(abi),
        required: true,
    });

    let writable = grants.iter().any(|g| {
        g.kind == "perm"
            && matches!(
                g.value.as_str(),
                "fs:write" | "fs:mkdir" | "fs:remove" | "fs:rename"
            )
    });
    let protected = crate::fsgrant::protected_roots(data_root);
    for raw in crate::fsgrant::roots_of(grants) {
        let Ok(canon) = std::fs::canonicalize(&raw) else {
            continue;
        };
        // 授权根包含（或被包含于）内核自有目录时整条跳过：landlock 没有 deny 规则，
        // 不能把 skiff.db / 其他插件目录一并放给插件。
        if protected
            .iter()
            .any(|p| canon.starts_with(p) || p.starts_with(&canon))
        {
            continue;
        }
        let Ok(meta) = std::fs::metadata(&canon) else {
            continue;
        };
        let access = if meta.is_dir() {
            if writable {
                dir_rw(abi)
            } else {
                dir_ro(abi)
            }
        } else if writable {
            file_rw(abi)
        } else {
            file_ro(abi)
        };
        out.push(RuleSpec {
            path: canon,
            access,
            required: false,
        });
    }
    out
}

/// 父进程打开规则路径的 `O_PATH` fd；子进程 `pre_exec` 里直接用这些 fd 加规则。
pub fn open_rules(rules: &[RuleSpec]) -> io::Result<Vec<(OwnedFd, u64)>> {
    let mut out = Vec::new();
    for r in rules {
        let c = CString::new(r.path.as_os_str().as_bytes())
            .map_err(|_| io::Error::new(io::ErrorKind::InvalidInput, "沙箱路径含 NUL"))?;
        // SAFETY: c 是合法 C 字符串；O_PATH 不读取文件内容，失败返回 -1。
        let fd = unsafe { libc::open(c.as_ptr(), libc::O_PATH | libc::O_CLOEXEC) };
        if fd < 0 {
            if r.required {
                return Err(io::Error::new(
                    io::Error::last_os_error().kind(),
                    format!("沙箱路径不可打开: {}", r.path.display()),
                ));
            }
            continue;
        }
        // SAFETY: fd >= 0 且由本函数独占，交由 OwnedFd 管理关闭。
        out.push((unsafe { OwnedFd::from_raw_fd(fd) }, r.access));
    }
    Ok(out)
}

/// 在子进程 `pre_exec` 中限制自身（async-signal-safe：只做 syscall/close）。
///
/// # Safety
/// 必须在 `PR_SET_NO_NEW_PRIVS` 之后、`execve` 之前调用；调用后进程的文件访问被永久收窄。
pub unsafe fn restrict(rules: &[(OwnedFd, u64)], abi: u32) -> io::Result<()> {
    #[repr(C)]
    struct RulesetAttr {
        handled_access_fs: u64,
    }
    #[repr(C)]
    struct PathBeneathAttr {
        allowed_access: u64,
        parent_fd: i32,
    }

    let handled = supported_mask(abi);
    let attr = RulesetAttr {
        handled_access_fs: handled,
    };
    // SAFETY: attr 在本栈帧内有效，size 与内核 ABI 一致。
    let ruleset = libc::syscall(
        SYS_LANDLOCK_CREATE_RULESET,
        &attr as *const RulesetAttr,
        std::mem::size_of::<RulesetAttr>(),
        0u32,
    ) as i32;
    if ruleset < 0 {
        return Err(io::Error::last_os_error());
    }

    let mut fail: Option<io::Error> = None;
    for (fd, access) in rules {
        let pb = PathBeneathAttr {
            allowed_access: *access & handled,
            parent_fd: fd.as_raw_fd(),
        };
        let rc = libc::syscall(
            SYS_LANDLOCK_ADD_RULE,
            ruleset as libc::c_long,
            LANDLOCK_RULE_PATH_BENEATH as libc::c_long,
            &pb as *const PathBeneathAttr,
            0u32,
        );
        if rc != 0 {
            fail = Some(io::Error::last_os_error());
            break;
        }
    }
    if fail.is_none() {
        // 在子进程里解析 `/proc/self`，只放行自身 proc 条目（不放开整个 /proc）。
        let path = b"/proc/self\0";
        let pfd = libc::open(
            path.as_ptr() as *const libc::c_char,
            libc::O_PATH | libc::O_CLOEXEC,
        );
        if pfd >= 0 {
            let pb = PathBeneathAttr {
                allowed_access: dir_ro(abi) & handled,
                parent_fd: pfd,
            };
            let _ = libc::syscall(
                SYS_LANDLOCK_ADD_RULE,
                ruleset as libc::c_long,
                LANDLOCK_RULE_PATH_BENEATH as libc::c_long,
                &pb as *const PathBeneathAttr,
                0u32,
            );
            libc::close(pfd);
        }
    }
    if fail.is_none() {
        let rc = libc::syscall(SYS_LANDLOCK_RESTRICT_SELF, ruleset as libc::c_long, 0u32);
        if rc != 0 {
            fail = Some(io::Error::last_os_error());
        }
    }
    libc::close(ruleset);
    match fail {
        Some(e) => Err(e),
        None => Ok(()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::os::unix::process::CommandExt;

    #[test]
    fn masks_follow_abi() {
        assert_eq!(supported_mask(1) & ACCESS_FS_REFER, 0);
        assert_eq!(supported_mask(2) & ACCESS_FS_REFER, ACCESS_FS_REFER);
        assert_eq!(supported_mask(2) & ACCESS_FS_TRUNCATE, 0);
        assert_eq!(supported_mask(3) & ACCESS_FS_TRUNCATE, ACCESS_FS_TRUNCATE);
        assert_eq!(supported_mask(5) & ACCESS_FS_IOCTL_DEV, ACCESS_FS_IOCTL_DEV);
        assert_eq!(dir_rw(1) & ACCESS_FS_REFER, 0);
        assert_eq!(dir_rw(2) & ACCESS_FS_REFER, ACCESS_FS_REFER);
        assert_eq!(dir_rw(3) & ACCESS_FS_TRUNCATE, ACCESS_FS_TRUNCATE);
        assert_eq!(dir_rw(3) & !supported_mask(3), 0);
    }

    fn grant(kind: &str, value: &str) -> Grant {
        Grant {
            kind: kind.into(),
            value: value.into(),
        }
    }

    #[test]
    fn plan_skips_protected_roots_and_applies_grant_access() {
        let base = tempfile::tempdir().unwrap();
        let data_root = base.path().join("data");
        let plugin_root = data_root.join("plugins/com.example.p");
        for sub in ["versions", "data", "cache", "run"] {
            std::fs::create_dir_all(plugin_root.join(sub)).unwrap();
        }
        let run_dir = base.path().join("run/plugins/com.example.p");
        std::fs::create_dir_all(&run_dir).unwrap();
        let granted = base.path().join("granted");
        std::fs::create_dir_all(&granted).unwrap();
        let grants = vec![
            grant("object", &format!("path:{}", granted.display())),
            grant("object", &format!("path:{}", data_root.display())),
            grant("perm", "fs:read"),
        ];
        let rules = plan(&plugin_root, &run_dir, &grants, &data_root, 3);
        let granted_rule = rules
            .iter()
            .find(|r| r.path == std::fs::canonicalize(&granted).unwrap())
            .expect("授权根应进入规则");
        assert_eq!(granted_rule.access, dir_ro(3));
        assert!(
            !rules.iter().any(|r| r.path == data_root),
            "包含内核数据根的授权根必须整条跳过"
        );
        let data_rule = rules
            .iter()
            .find(|r| r.path == plugin_root.join("data"))
            .unwrap();
        assert_eq!(data_rule.access, dir_rw(3));
        assert!(data_rule.required);
    }

    #[test]
    fn restrict_denies_unlisted_and_allows_listed() {
        let Some(abi) = abi_version() else {
            eprintln!("跳过：当前内核未启用 landlock");
            return;
        };
        let base = tempfile::tempdir().unwrap();
        let data_root = base.path().join("data");
        let plugin_root = data_root.join("plugins/com.example.p");
        for sub in ["versions", "data", "cache", "run"] {
            std::fs::create_dir_all(plugin_root.join(sub)).unwrap();
        }
        let run_dir = base.path().join("run/plugins/com.example.p");
        std::fs::create_dir_all(&run_dir).unwrap();
        let allowed = base.path().join("allowed");
        std::fs::create_dir_all(&allowed).unwrap();
        std::fs::write(allowed.join("ok.txt"), "ok").unwrap();
        let secret = base.path().join("secret");
        std::fs::create_dir_all(&secret).unwrap();
        std::fs::write(secret.join("secret.txt"), "secret").unwrap();

        let grants = vec![
            grant("object", &format!("path:{}", allowed.display())),
            grant("perm", "fs:read"),
        ];
        let rules = plan(&plugin_root, &run_dir, &grants, &data_root, abi);
        let allowed_for_child = allowed.clone();
        let secret_for_child = secret.clone();

        let run = |cmd: String| {
            let opened = open_rules(&rules).unwrap();
            let mut c = std::process::Command::new("/bin/sh");
            c.arg("-c").arg(cmd);
            // SAFETY: pre_exec 只调用 async-signal-safe 的 prctl/syscall/close。
            unsafe {
                c.pre_exec(move || {
                    if libc::prctl(libc::PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0 {
                        return Err(io::Error::last_os_error());
                    }
                    restrict(&opened, abi)
                });
            }
            c.output().unwrap()
        };
        let ok = run(format!("cat {}/ok.txt", allowed_for_child.display()));
        assert!(
            ok.status.success(),
            "已授权目录应可读: {}",
            String::from_utf8_lossy(&ok.stderr)
        );
        let denied = run(format!("cat {}/secret.txt", secret_for_child.display()));
        assert!(
            !denied.status.success(),
            "未授权目录必须被拒: stdout={} stderr={}",
            String::from_utf8_lossy(&denied.stdout),
            String::from_utf8_lossy(&denied.stderr)
        );
    }
}
