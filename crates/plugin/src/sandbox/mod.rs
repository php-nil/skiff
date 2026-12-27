//! 插件沙箱能力探测与等级判定（设计见 `docs/plugin/PLUGIN_SANDBOX_DESIGN.md`）。
//!
//! 探测结果只反映**已启用**的能力：landlock 文件白名单已接入 spawn；cgroups v2 限额
//! 与 nftables 出网收口尚未实现，因此不会因为“内核支持”就报告为可用。

use std::path::Path;

#[cfg(target_os = "linux")]
pub mod landlock;

/// 沙箱实现开关：未实现前探测结果一律按不可用处理，避免“内核支持但未生效”被误判为 L2。
#[cfg(target_os = "linux")]
const CGROUP_ENFORCED: bool = false;
#[cfg(target_os = "linux")]
const NFT_EGRESS_ENFORCED: bool = false;

/// L2 完整 / L1 部分 / L0 降级（仅 UID + setrlimit）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SandboxLevel {
    Full,
    Partial,
    Reduced,
}

impl SandboxLevel {
    pub fn as_str(self) -> &'static str {
        match self {
            SandboxLevel::Full => "L2",
            SandboxLevel::Partial => "L1",
            SandboxLevel::Reduced => "L0",
        }
    }
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct SandboxCapability {
    pub landlock_abi: Option<u32>,
    pub cgroup_v2: bool,
    pub cgroup_controllers: bool,
    pub cgroup_kill: bool,
    pub nftables: bool,
    pub project_quota: bool,
}

impl SandboxCapability {
    pub fn probe(data_root: &Path) -> Self {
        #[cfg(target_os = "linux")]
        {
            Self::probe_linux(data_root)
        }
        #[cfg(not(target_os = "linux"))]
        {
            let _ = data_root;
            Self::default()
        }
    }

    pub fn cgroup_limits(&self) -> bool {
        self.cgroup_v2 && self.cgroup_controllers
    }

    pub fn level(&self) -> SandboxLevel {
        let landlock = self.landlock_abi.is_some();
        let cgroup = self.cgroup_limits();
        let nft = self.nftables;
        if landlock && cgroup && nft {
            SandboxLevel::Full
        } else if landlock || cgroup || nft {
            SandboxLevel::Partial
        } else {
            SandboxLevel::Reduced
        }
    }

    pub fn allows_full(&self) -> bool {
        self.level() == SandboxLevel::Full
    }

    pub fn missing(&self) -> Vec<&'static str> {
        let mut out = Vec::new();
        if self.landlock_abi.is_none() {
            out.push("landlock");
        }
        if !self.cgroup_limits() {
            out.push("cgroups-v2");
        }
        if !self.nftables {
            out.push("nftables");
        }
        out
    }

    #[cfg(target_os = "linux")]
    fn probe_linux(data_root: &Path) -> Self {
        let landlock_abi = landlock::abi_version();
        let cgroup_base = current_cgroup_dir();
        let controllers = std::fs::read_to_string(cgroup_base.join("cgroup.controllers"))
            .or_else(|_| std::fs::read_to_string("/sys/fs/cgroup/cgroup.controllers"))
            .unwrap_or_default();
        let cgroup_v2 = CGROUP_ENFORCED && !controllers.is_empty();
        let cgroup_controllers = cgroup_v2
            && ["memory", "pids", "cpu"]
                .iter()
                .all(|c| controllers.split_whitespace().any(|x| x == *c));
        let cgroup_kill = cgroup_v2
            && (cgroup_base.join("cgroup.kill").exists()
                || Path::new("/sys/fs/cgroup/cgroup.kill").exists());
        let nftables = NFT_EGRESS_ENFORCED && nft_available();
        let project_quota = mount_has_project_quota(data_root);
        Self {
            landlock_abi,
            cgroup_v2,
            cgroup_controllers,
            cgroup_kill,
            nftables,
            project_quota,
        }
    }
}

#[cfg(target_os = "linux")]
fn current_cgroup_dir() -> std::path::PathBuf {
    if let Ok(text) = std::fs::read_to_string("/proc/self/cgroup") {
        for line in text.lines() {
            if let Some(rest) = line.strip_prefix("0::") {
                let p = rest.trim().trim_start_matches('/');
                let base = Path::new("/sys/fs/cgroup");
                return if p.is_empty() {
                    base.to_path_buf()
                } else {
                    base.join(p)
                };
            }
        }
    }
    std::path::PathBuf::from("/sys/fs/cgroup")
}

#[cfg(target_os = "linux")]
fn nft_available() -> bool {
    ["/usr/sbin/nft", "/sbin/nft", "/usr/bin/nft", "/bin/nft"]
        .iter()
        .any(|p| Path::new(p).exists())
}

#[cfg(target_os = "linux")]
fn mount_has_project_quota(data_root: &Path) -> bool {
    let root = std::fs::canonicalize(data_root).unwrap_or_else(|_| data_root.to_path_buf());
    let mut best: Option<(usize, bool)> = None;
    if let Ok(text) = std::fs::read_to_string("/proc/mounts") {
        for line in text.lines() {
            let mut it = line.split_whitespace();
            let _dev = it.next();
            let Some(mp) = it.next() else { continue };
            let Some(opts) = it.next() else { continue };
            let mp_path = Path::new(mp);
            if root.starts_with(mp_path) {
                let len = mp_path.as_os_str().len();
                let has = opts.split(',').any(|o| o == "prjquota" || o == "pquota");
                if best.map(|(l, _)| len > l).unwrap_or(true) {
                    best = Some((len, has));
                }
            }
        }
    }
    best.map(|(_, h)| h).unwrap_or(false)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn caps(landlock: bool, cgroup: bool, nft: bool) -> SandboxCapability {
        SandboxCapability {
            landlock_abi: landlock.then_some(3),
            cgroup_v2: cgroup,
            cgroup_controllers: cgroup,
            nftables: nft,
            ..Default::default()
        }
    }

    #[test]
    fn level_requires_all_three() {
        assert_eq!(caps(true, true, true).level(), SandboxLevel::Full);
        assert_eq!(caps(true, false, false).level(), SandboxLevel::Partial);
        assert_eq!(caps(false, true, false).level(), SandboxLevel::Partial);
        assert_eq!(caps(false, false, true).level(), SandboxLevel::Partial);
        assert_eq!(caps(false, false, false).level(), SandboxLevel::Reduced);
    }

    #[test]
    fn missing_lists_each_dimension() {
        let c = caps(true, false, false);
        assert_eq!(c.missing(), vec!["cgroups-v2", "nftables"]);
        assert!(!c.allows_full());
        assert!(caps(true, true, true).missing().is_empty());
        assert!(caps(true, true, true).allows_full());
    }
}
