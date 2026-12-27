//! 插件体系（内核侧，核心③）：安装/升级/卸载、Supervisor、UDS JSON-RPC。
//!
//! 沙箱现状（**必须如实标注**，支持矩阵与降级表见 `docs/plugin/PLUGIN_SANDBOX_DESIGN.md`）：
//! - 已实现：独立 UID/GID（unix，按插件 id 稳定分配）、`PR_SET_NO_NEW_PRIVS`、
//!   `setrlimit`(AS/NOFILE/NPROC/FSIZE)、`PR_SET_PDEATHSIG`、env 白名单、一次性
//!   身份令牌经 stdin 交付（不落环境变量）、空闲回收、崩溃退避与熔断、**landlock
//!   文件白名单**（Linux，`sandbox::landlock`）。
//! - **未实现**：cgroups v2 限额、nftables 出网收口。等级判定（L2/L1/L0）见
//!   `sandbox::SandboxCapability`；`requires_full_sandbox = true` 的插件在非 L2 下
//!   默认拒装/拒拉起，admin 显式开启 `allow_reduced_sandbox` 后才可降级并收到警告（§4.2）。

pub mod capability;
/// 宿主命令执行授权（内核 `exec` handler 调用的 `bin:` 判定，见 `execgrant` 模块文档）。
pub mod execgrant;
/// 宿主机防火墙/fail2ban 能力面（内核 `firewall` handler 调用的判定与命令编排）。
pub mod firewall;
pub mod fsgrant;
pub mod fsops;
/// 宿主机 pure-ftpd 能力面（内核 `ftp` handler 调用的判定与命令编排）。
pub mod ftp;
pub mod install;
pub mod interop;
pub mod ipc;
pub mod sandbox;
pub mod supervisor;
pub mod trust;

pub use capability::CapabilityHost;
pub use install::{
    install_options, install_package, uninstall_package, InstallOptions, InstalledInfo, PluginError,
};
// 清单词汇的 canonical 定义在 skiff-pkgfmt；此处转出仅为兼容，新代码请直接 `use skiff_pkgfmt::…`。
pub use skiff_pkgfmt::manifest::{Capability, Manifest, RunMode};
pub use supervisor::{Supervisor, SupervisorConfig};
pub use trust::{resolve as resolve_trust, TrustDecision, TrustError};
