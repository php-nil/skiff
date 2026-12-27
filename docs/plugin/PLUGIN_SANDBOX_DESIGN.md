# 插件沙箱支持矩阵与降级表（设计稿）

> 状态：**设计定稿；landlock 已实现（Linux），cgroups v2 限额与 nftables 出网收口未实现**（2026-12-27）。收口 [§12.1](../sections/12-pending-tests.md) 的四个架构缺口（内核基线、运行期授权语义、RLIMIT_AS 与 cgroup 双轨、cgroup 进程树清理）；落地顺序与验收挂 §9.1 M4。**尚未实现/未实测的能力声明均为设计目标，不得当已验证事实引用。**

## 1. 目标与边界

- **完整沙箱** = 独立 UID/GID + landlock 文件白名单 + cgroups v2 限额 + nftables 出网收口 + `setrlimit` 兜底（+ 可选 project quota）。
- 诚实边界（沿用 §4.2 / §6.6）：不做自定义 seccomp；沙箱降低事故与越权面，不承诺抵抗内核漏洞或沙箱逃逸；manifest 权限只约束**经内核**的调用，插件进程自身 syscall 不在权限表内，由沙箱约束。

## 2. 机制与内核基线

| 机制 | 作用 | 最低要求 | 不可用时的表现 | 现状 |
| --- | --- | --- | --- | --- |
| 独立 UID/GID + 0600/0711 | 进程身份隔离、封死旁路 | 非 root 宿主 | 非 root 开发机无法降权 | 已实现 |
| landlock ABI v1 | 文件白名单（自身目录 + 授权目录） | Linux ≥5.13 且 LSM 列表含 `landlock` | 文件白名单不生效，仅剩 UID + 文件权限 | 已实现（`crates/plugin/src/sandbox/landlock.rs`，待 CI 验收） |
| cgroups v2 限额 | `memory.max` / `pids.max` / `cpu.max` | cgroup2fs 统一挂载，控制器 `memory`/`pids`/`cpu` 可委托 | 限额不生效，回落 `setrlimit` | 未实现 |
| `cgroup.kill` | 整棵进程树清理 | Linux ≥5.14 | 回落遍历 `cgroup.procs` + 子 cgroup 逐个 SIGKILL | 未实现 |
| nftables owner-match | 按插件 UID 默认拒绝出网 | 内核 nftables + 用户态 `nft` | 出网默认拒绝不生效（不伪装） | 未实现 |
| project quota | `data/` `cache/` 硬磁盘限额 | ext4/xfs 且挂载启用 prjquota | 仅软限额统计与告警 | 未实现 |
| `setrlimit` | AS/NOFILE/NPROC/FSIZE/CORE 兜底 | Linux | — | 已实现 |

**前置探测（已实测，2026-12-27 测试机 10.10.15.4）**：Debian 13、内核 `6.12.113+deb13-amd64`；`/sys/kernel/security/lsm` 含 `landlock`；`/sys/fs/cgroup` 为 `cgroup2fs`，`skiff.service` 可用控制器 `cpuset cpu io memory pids` 且 `cgroup.kill` 存在；`nft` 1.1.3；根分区 ext4。**仅证明前置条件存在，沙箱本身尚未实现，未做任何行为验收。**

**发行版基线（设计目标，待实测）**：Linux ≥5.13（landlock ABI v1 + cgroup v2 统一挂载）。代表性目标：Debian 12/13、Ubuntu 22.04 HWE 及以上、RHEL 9（5.14）。不满足时按 §4 降级，不拒绝启动面板。

## 3. 沙箱等级与判定

| 等级 | 构成 | 判定 |
| --- | --- | --- |
| **L2 完整** | UID + landlock + cgroups（memory/pids/cpu）+ nftables 出网 | 三项全部生效（project quota 不支持不影响等级） |
| **L1 部分** | UID + 三项中至少一项生效 | 未全，缺失项逐条记录 |
| **L0 降级** | 仅 UID + `setrlimit`（**当前现状**） | 三项均不可用 |

判定策略：

- `requires_full_sandbox = true`（manifest 默认）：**仅 L2 可无配置安装/拉起**；L1/L0 下默认拒装/拒拉起，`allow_reduced_sandbox = true` 显式开启后放行，并在安装结果、启动日志与审计 `detail` 中写明实际等级与缺失项。
- `requires_full_sandbox = false`：按探测到的等级运行；若 `network_egress` 非空而出网收口不可用，插件状态页显式告警「network_egress 未生效」，不静默假装生效。
- 非 root 运行（开发机/CI）：降权/cgroup/nft 不可用，landlock 仍可无特权生效 → L1（landlock 可用）否则 L0；用例显式开启 `allow_reduced_sandbox`。

## 4. 降级表

| 缺失条件 | 受影响能力 | 等级 | `requires_full_sandbox=true` | 用户可见 | 兜底 |
| --- | --- | --- | --- | --- | --- |
| 内核 <5.13、landlock 不在 LSM 或被禁用 | 文件白名单 | L1（若其余可用）否则 L0 | 拒装/拒拉起，除非 `allow_reduced_sandbox` | 插件状态页列「文件隔离不可用」 | 独立 UID + 0600/0711 |
| cgroup v2 非统一挂载、控制器不可委托、无写权限 | 内存/进程数/CPU 限额 | 同上 | 同上 | 列缺失控制器 | `setrlimit`（`RLIMIT_AS` 默认 256MB，`memory_limit_mb` 可调；`RLIMIT_NPROC`） |
| `nft` 缺失或 nftables 不可用 | 出网默认拒绝 | 同上 | 同上 | 列「出网收口不可用」 | 无（不伪装） |
| project quota 不支持 | 磁盘硬限额 | 不降级 | — | 配额处标「仅软限额」 | 软限额统计与告警 |
| 非 root 运行 | 降权、cgroup、nft | L1（landlock 无特权可用）否则 L0 | 拒装/拒拉起，除非 `allow_reduced_sandbox` | 启动日志告警 | 无 |
| `cgroup.kill` 不存在（5.13） | 进程树清理方式 | 不降级 | — | 无 | 遍历 `cgroup.procs` + 子 cgroup SIGKILL |

## 5. 运行期语义决策

- **授权变更需重启插件**：landlock 规则在进程启动时设定、运行期不可追加。新增/撤销 `path:` 授权后，运行中的进程不即时改变；授权变更响应与审计标注「需重启插件生效」，UI 提示并提供重启入口，**不静默重启**（避免打断在途任务）；下次拉起按最新 grants 生成规则。
- **RLIMIT_AS 与 cgroup 双轨**：cgroups 生效时，`memory_limit_mb`（默认 256MB）只写 `memory.max`，**不再设 `RLIMIT_AS`**（避免误伤 Go/JVM 等预留大地址空间的运行时）；cgroups 不可用时保留现行 `RLIMIT_AS` 兜底。`pids_limit`（默认 128）写 `pids.max`，同时保留 `RLIMIT_NPROC` 兜底。`cpu.max` 默认 `100000 100000`（1 核），暂无 manifest 字段，待实测后定。
- **cgroup 布局**：`skiff.service` 已 `Delegate=yes`；主进程先移入叶子 `skiff.service/main/`，再在 `skiff.service/cgroup.subtree_control` 开启 `+memory +pids +cpu`（满足 no-internal-process 约束），每个插件建 `skiff.service/plugin-<id>/` 叶子。清理优先 `cgroup.kill`，否则递归遍历 `cgroup.procs`。
- **出网模型**：默认拒绝所有 IP 出网；`network_egress` 仅支持 `IP/CIDR[:端口]` 与 `unrestricted`（不做域名放行）；空集 = 全拒（含 loopback；插件↔内核走 UDS，不受影响）。规则用独立表 `inet skiff-egress`，不碰 `com.skiff.firewall` 的 `inet skiff` 与 ufw/firewalld 自有表；规则按插件 UID owner-match 维护，卸载/禁用时清除该 UID 规则。受限列表不隐含放行 DNS——需要域名访问的插件必须声明 `unrestricted`（待实测）。
- **landlock 基线路径（设计目标，实现时以最小可用 + 恶意用例定稿）**：只读系统运行库与必要配置（`/usr`、`/lib`、`/lib64`、`/bin`、`/sbin`、`/etc/ld.so.cache`、`/etc/ssl`、`/dev/null`、`/dev/urandom`、`/dev/zero`）；`versions/` 只读；`data/`、`cache/`、`run/` 读写；授权 `path:` 按 grants 追加。

## 6. 探测与展示面

- 内核在安装前、拉起前探测并输出 `SandboxCapability { landlock, cgroup, nft, quota }` 与等级；探测结果只读、不缓存为长期事实，**只反映已启用能力**（未实现的 cgroups/nftables 不因内核支持而计入）。
- 安装拒绝/降级告警与拉起日志已带等级与缺失项；安装确认页与插件状态页的等级展示待接入。`allow_reduced_sandbox` 仍为显式配置开关（默认 false）。
- 审计与日志在 `detail` 中带 `sandbox_level` 与缺失项，不新增表结构。

## 7. 验收口径（M4）

- 恶意用例：读其他插件 `data/`、写宿主其他路径、TCP/UDP 外联、fork 炸弹、内存超限、cgroup 进程树清理、授权目录变更后重启生效。
- 共存：`inet skiff-egress` 与 `com.skiff.firewall`、ufw、firewalld 共存且 reload 后规则不丢。
- 降级：各缺失条件下等级判定、拒装/告警行为与 UI 展示符合 §3/§4。
- 以上均**未实测**；实现后按 §9.1 M4 门逐项关闭。
