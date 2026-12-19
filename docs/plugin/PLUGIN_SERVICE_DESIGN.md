# 插件服务原语设计

> **目标**：内核提供最小集合的底层原语，让插件包内自带二进制（realm、HTTP server、自编译代理、任何单文件程序）能被拉起、管理启停、修改配置、保持权限边界。插件侧承担完整的业务逻辑（监听什么端口、读什么配置、暴露多少个 endpoint），内核侧不做任何端口声明预假设。
>
> **落地状态（2026-11-30）**：P5 + M2 exec 嵌套已实现（manifest `requires_cap_net_bind_service` / `exec_replace`、supervisor ambient raise、`memory_limit_mb` 消费、`config.json` 落盘、resident 看门狗），realm 官方插件（`plugins/realm/`，vendor realm v2.9.6 musl 静态二进制）作为完整示例。实现中发现的两处设计缺口已在本文修正：`/healthz` 探测会拦掉纯 exec 插件（§3.5）、resident 插件原本没有任何启动触发（§5 看门狗）。**2026-12-01 真机验收通过**（拉起 0.21s / 漂移重启 5.08s / 端口转发 banner 直连 / disable+enable 闭环），实测数据已回填 §4.3–4.5；验收暴露熔断无恢复通道（待决策，TEST_LEDGER）与 disable 孤儿进程（已修，随下一包）两处。

---

## 1. 核心论点

### 1.1 插件作为服务本体的两种形态

| 形态 | 描述 | 例子 |
|---|---|---|
| **直跑（M1）** | supervisor 拉起的二进制 = 服务本体，进程直接 listen 端口 | Rust 写的 HTTP server、Go 写的 API |
| **exec 嵌套（M2）** | supervisor 固定拉起的 `bin/<arch>/plugin`（壳）一次性 `exec()` 替换成目标二进制，supervisor 跟踪的就是目标进程 | realm（plugin 壳读 config.json → 渲染 realm.toml → exec realm）|

两种形态的共同点：**supervisor 跟踪的 PID 就是最终那个 listen 端口的进程 PID**，没有中间层、没有常驻壳、没有数据面转发。

### 1.2 内核原语最小集

内核要给插件提供的、让它能跑成一个完整服务的**全部底层能力**就是这 5 条：

| # | 原语 | 说明 | 现状 |
|---|---|---|---|
| P1 | **进程拉起与回收** | supervisor：拉起、健康检查、崩溃熔断、idle 回收、启停信号 | 已有 |
| P2 | **隔离与权限** | setuid/setgid 到插件独立 UID、`PR_SET_NO_NEW_PRIVS`、`pids_limit` | 已有 |
| P3 | **文件空间** | 三个目录 `data/` `cache/` `run/` + 三个环境变量，进程独占 | 已有 |
| P4 | **配置持久化** | 内核代管 `config_schema` 取值（宿主 CLI `skiff plugin config list/set` 读写）；`exec_replace` 插件由 spawn 落盘 `<data>/config.json` 读取 | 已有（CLI 读写；web 表单与数组/枚举渲染不存在，见 §8 D1）|
| P5 | **特权端口绑定** | 可选：进程保留 ambient capability `CAP_NET_BIND_SERVICE`，让它能 listen < 1024 | **缺失** |

**就这 5 条。** 不需要 manifest 端口声明、不需要端口冲突检测、不需要 plugin_ports 表、不需要 nginx、不需要新 capability 路由。插件想 listen 1 个端口还是 1000 个端口、是 TCP 还是 UDP、是动态创建还是固定写死 —— 内核全不管，插件自己决定。

### 1.3 可控边界

| 边界 | 靠什么保证 |
|---|---|
| 进程身份 | 所有插件进程 `setuid` 到独立 UID（`plugin_uid(id)`），宿主进程隔离 |
| 权限不外溢 | `PR_SET_NO_NEW_PRIVS` 禁止进程通过 execve 获得新权限（setuid 位与文件 capability 均被忽略）|
| 文件隔离 | `SKIFF_PLUGIN_DATA_DIR` 归插件 UID 所有，其他插件无法读写 |
| 特权端口 | 需 manifest 显式声明 `requires_cap_net_bind_service = true`，内核在 pre_exec 阶段（仍为 root 时）为进程 raise ambient `CAP_NET_BIND_SERVICE`；未声明则只能 bind ≥ 1024 |
| 进程数 | supervisor `pids_limit`（默认 128），防止 fork 炸弹 |
| 进程内存 | `RLIMIT_AS` 默认 256MB 硬限；supervisor 消费 `manifest.memory_limit_mb` 覆盖默认值（见 §5），托管运行时（Go/JVM）由 manifest 显式声明放开 |
| 网络 | 进程只能 bind 宿主网络栈，不能跨容器/跨 namespace（和所有宿主进程同层）|
| 启停权 | 只有内核能 stop/ensure 插件进程，插件自己不能 |
| 配置权 | 用户通过内核 UI 改配置，内核写 JSON → 调 supervisor stop + ensure 让插件读到 |

### 1.4 不在范围内

- **不做 nginx 反代**：插件自己的 HTTP 服务要对外暴露，走 nginx 是另一条设计线（需要时另开）
- **不做端口冲突检测**：进程 listen 冲突时自行崩 → supervisor 自动拉起 + 熔断告警（宿主进程间端口冲突是 sysadmin 层面的问题）
- **不做热重载**：配置变更统一走 stop + ensure（几百毫秒中断，TCP 自动重连），不靠 SIGHUP 热重载
- **不做插件自注册端口**：manifest 端口声明在 §1.2 已说明没意义，删掉
- **不覆盖宿主 systemd 服务场景**：ftp 插件走 exec 编排 systemd 那条线已实现，不在本设计内

---

## 2. 现状事实

| 项目 | 现状 | 证据 |
|---|---|---|
| 插件进程谁拉起 | supervisor（内核），唯一入口 `Supervisor::ensure` | `crates/plugin/src/supervisor.rs` |
| 进程权限 | `setgid`/`setuid` 到插件独立 UID + `PR_SET_NO_NEW_PRIVS` + `PR_SET_PDEATHSIG(SIGTERM)` | `crates/plugin/src/supervisor/spawn.rs`（pre_exec）|
| 拉起文件名固定 | 固定 exec `bin/<arch>/plugin`，不存在其他入口名（M2 的壳必须叫 `plugin`）| `crates/plugin/src/supervisor/spawn.rs` |
| 生命周期 | `resident`（常驻）或 `on-demand`（RPC 触发拉起 + idle 回收）| manifest `run` 字段 |
| 数据目录 | `data/plugins/<id>/{data,cache,run}`，supervisor 拉起时确保存在，进程独占 | `crates/plugin/src/supervisor/spawn.rs` |
| 环境变量 | `SKIFF_PLUGIN_ID` / `SKIFF_PLUGIN_SOCKET` / `SKIFF_PLUGIN_DATA_DIR` / `SKIFF_PLUGIN_CACHE_DIR` / `SKIFF_PLUGIN_RUN_DIR` / `SKIFF_KERNEL_SOCKET` / `SKIFF_PLUGIN_API` / `SKIFF_GRANTED_PERMS` | `crates/plugin/src/supervisor/spawn.rs` |
| 配置 schema | manifest `[config_schema]` 声明字段，内核 schema 原生渲染表单；**类型仅 `string/text/number/bool/password/url`，无 array/enum** | `crates/pkgfmt/src/manifest/model.rs`（`ConfigField`） |
| 进程数限制 | manifest `pids_limit`（默认 128）| `crates/plugin/src/supervisor/spawn.rs` |
| 地址空间限制 | `RLIMIT_AS` 默认 256MB；manifest `memory_limit_mb` 显式放开（P5 落地，见 §5）| `crates/plugin/src/supervisor/spawn.rs` |
| 内存上限字段 | manifest `memory_limit_mb`（P5 起被 supervisor 消费）| `crates/pkgfmt/src/manifest/` |
| CAP_NET_BIND_SERVICE | manifest `requires_cap_net_bind_service` + ambient raise（P5 落地，见 §5）| `crates/plugin/src/supervisor/spawn.rs` |

**硬约束**：没有 CAP_NET_BIND_SERVICE 时，插件进程只能 bind ≥ 1024 的端口。这是 Linux 内核的安全边界，不能绕过，也不应该绕过。

---

## 3. 唯一新增原语：ambient CAP_NET_BIND_SERVICE

P1-P4 已存在，本设计唯一新增的内核能力是 P5 —— 让进程能 listen < 1024。

### 3.1 为什么是 ambient capability，而不是 setcap

`setcap cap_net_bind_service=ep <binary>`（文件 capability）方案**不可行**：spawn 的 `pre_exec` 在 execve 前已置 `PR_SET_NO_NEW_PRIVS`（`supervisor/spawn.rs`），而 **NNP 置位后 execve 会忽略文件 capability**（`man prctl PR_SET_NO_NEW_PRIVS`，Linux 3.5+ 起与 setuid 位同等待遇）。setcap 写进 xattr 的能力在 execve 时被丢弃，插件仍然 bind 不了特权端口。

**ambient capability**（Linux ≥ 4.3，systemd `AmbientCapabilities=` 同机制）绕开这条限制：ambient 是进程自有状态，跨 setuid 与 execve 保留，不受 NNP 影响（NNP 只拦「文件授予」路径）。且纯 syscall 实现，附带消灭 setcap 方案的全部附属品：

| | setcap 方案 | ambient 方案 |
|---|---|---|
| 实现方式 | 外部命令 `Command::new("setcap")` | `libc::capset` + `prctl(PR_CAP_AMBIENT_RAISE)` |
| 宿主依赖 | 需 `setcap` 命令 + libcap2-bin | 无（内核 ≥ 4.3 即可，2016 年起主流发行版均满足）|
| 文件副作用 | 改插件二进制 xattr，卸载/换版本需清理 | 无 |
| 文件系统要求 | data 目录须支持 `security.capability` xattr | 无 |
| install 探测 | 需探测 setcap 可用性（~20 行）| 无（内核过旧时 spawn 报 `EINVAL`，报错文案写明原因）|

### 3.2 Manifest 声明

```toml
# manifest.toml

# 其他已有字段
id       = "com.skiff.realm"
version  = "0.1.0"
run      = "resident"         # realm 必须常驻
requires = []                 # realm 不需要内核能力面

# 新增：唯一新增的 manifest 字段
requires_cap_net_bind_service = true   # 显式声明需要特权端口；默认 false
```

**校验规则**：
- `requires_cap_net_bind_service = true` → 强制 `run = "resident"`（非 resident 的进程本来就不该 listen 特权端口）
- manifest 没声明这个字段 → 默认为 `false`，什么都不做
- 内核 < 4.3（ambient 不支持）→ 不做安装期探测，spawn 时 `prctl(PR_CAP_AMBIENT_*)` 返回 `EINVAL` 直接报错，文案注明「内核版本过低，不支持 ambient capability」

### 3.3 底层实现

**位置**：`plugin/src/supervisor/spawn.rs` 的 `pre_exec` 闭包，`setuid` 之前插一段。

```rust
// 伪代码：pre_exec 内，必须在 setgid/setuid 之前（此时仍是 root）
if requires_cap_net_bind_service {
    // 1. capset：把 CAP_NET_BIND_SERVICE 置入 permitted + inheritable
    //    （ambient raise 的前置条件：cap ∈ permitted ∩ inheritable）
    // 2. prctl(PR_CAP_AMBIENT, PR_CAP_AMBIENT_RAISE, CAP_NET_BIND_SERVICE, 0, 0)
    //    失败（EINVAL = 内核 < 4.3）→ 返回错误，spawn 终止，不降级
}
// 之后 setgid → setuid → NO_NEW_PRIVS → PDEATHSIG 全部不变
```

**关键顺序**：ambient raise 必须在 `setuid` **之前**（root 时 permitted 才含该 cap）；raise 之后 `setuid` 到插件 UID，ambient 随进程保留；NNP 最后置位不构成障碍。M2 形态的 exec 嵌套（plugin 壳 → realm）中 ambient 原样传递给最终二进制——这正是能力要落在「最终 listen 进程」上的要求。

**安全面收敛**：即使 ambient 生效，插件进程也只多了一项「bind < 1024」的窄能力；NNP 仍在，exec 任何 setuid 位二进制都无增益；进程不能借此跨 UID 或突破文件权限。

### 3.4 时序

```
supervisor.spawn(plugin_bin)
  └─ fork
      └─ pre_exec:
           1. 可选 capset + PR_CAP_AMBIENT_RAISE   ← 新增（requires_cap_net_bind_service=true 时）
           2. setgroups（既有）
           3. setgid → setuid                      （既有）
           4. prctl(NO_NEW_PRIVS) → prctl(PDEATHSIG)（既有）
           5. setrlimit × 5 → umask                （既有；RLIMIT_AS 默认 256MB，
                                                     manifest memory_limit_mb 可覆盖）
      └─ execve plugin_bin（M2：壳再 exec 目标二进制，ambient 保留）
```

无文件改动、无外部命令、每次 spawn 重新 raise，无任何跨次残留。

### 3.5 exec_replace：纯 exec 插件的拉起判定（实现期发现的缺口）

spawn 后原有的 `/healthz` 探测（5s 内插件 socket 不通即判失败）会拦掉 M2 纯 exec 插件——目标二进制不提供插件 RPC。因此新增 manifest 字段 **`exec_replace = true`**（强制 `run = "resident"`，无 RPC 面的插件没有 on-demand 拉起触发）：

- supervisor 对这类插件**跳过 /healthz**，改为 1s 静置窗口：窗口内进程退出（配置非法、端口冲突、缺依赖）→ 判失败并带 stderr 尾巴；撑过窗口 → 判成功。持续失败仍由 ensure 失败计数 + 熔断兜底。
- stdout/stderr 采集、SIGTERM 启停、PDEATHSIG 全部照旧——内核跟踪的 PID 就是 exec 后的最终进程。

---

## 4. 典型场景：realm 作为插件

### 4.1 插件包结构与源码布局

内核固定 exec `bin/<arch>/plugin`，M2 的壳文件名必须是 `plugin`，realm 作为旁挂文件。仓库里 vendor 二进制放 `plugins/realm/vendor/<arch>/`（出处与许可见 `vendor/README.md`），`pack.sh` 打包时拷进包的 `bin/<arch>/`，安装解包后 `bin/` 全树 0755：

```
plugins/realm/                     # 仓库内
├── manifest.toml
├── Cargo.toml                     # skiff-plugin-realm，bin 名固定 plugin；只依赖 serde_json（无 SDK，无 RPC）
├── src/main.rs                    # 壳：读 config.json → 渲染 realm.toml → exec 同目录 realm
├── ui/schema/main.json            # 随包 Schema：壳页原生渲染（无 data 源，纯说明 + 操作指引）
└── vendor/{amd64,arm64}/realm     # zhboner/realm v2.9.6 musl 静态二进制（MIT）

com.skiff.realm.wbpkg              # 打包产物
├── manifest.toml
├── bin/{amd64,arm64}/plugin       # 壳（Linux musl 构建，cross 由 CI/打包机产出）
├── bin/{amd64,arm64}/realm        # vendor 拷入
└── ui/main.html
```

**壳的实现语言**：宿主直装形态不保证 python3 等解释器，壳必须是包内自带的静态编译单文件；本壳用 Rust、零 SDK 依赖——exec 之后进程镜像换成 realm，SDK 的 socket 服务没有存在意义。

### 4.2 manifest（`plugins/realm/manifest.toml` 实际取值）

`config_schema` 仅支持 `string/text/number/bool/password/url`，realm 的 endpoint 列表用 `text`（JSON 数组字符串）承载，由壳解析：

```toml
id       = "com.skiff.realm"
api      = "1.3"
run      = "resident"
resident_reason = "realm 是常驻转发服务；内核只跟踪进程生死，无插件 RPC 面（exec_replace）"
requires = []
network_egress = ["unrestricted"]        # 上游地址用户自配，无法预列 CIDR

exec_replace = true                      # 跳过 /healthz，内核只看进程生死（§3.5）
memory_limit_mb = 512                    # realm 是 Rust musl 静态二进制，512MB 余量充足
requires_cap_net_bind_service = false    # 常用 ≥1024；需要特权端口改 true（§3）

[[menu]] parent = "tools" ... view = "main"

[config_schema.endpoints]
type = "text"
label = "转发列表（JSON 数组：listen/remote）"
```

> 数组/枚举的原生渲染（schema 类型扩展）已决策不做，见 §8 D1。

### 4.3 配置变更链（已实现）

内核没有 web 配置表单（P4 的取值由宿主 CLI 写入内核代管库——这是既有事实，web 表单属另一条线）；`exec_replace` 插件无 RPC 面，配置经 spawn 落盘的 `config.json` 到达 realm，漂移由看门狗收敛。CLI 语法是 `plugin config <id> <key> <value>`（没有 `set` 子命令；2026-12-01 真机勘误）：

```
skiff plugin config com.skiff.realm endpoints '[{"listen":"0.0.0.0:10022","remote":"10.0.0.8:22"}]'
  → 内核代管库写入（独立 CLI 进程，无法直接通知 supervisor）
  → 内核看门狗（5s tick）发现 exec_replace 插件配置指纹漂移
  → supervisor.stop → supervisor.ensure
  → spawn 重写 <data_dir>/config.json → pre_exec（可选 ambient）→ exec plugin 壳
  → 壳读 config.json → 渲染 realm.toml → exec realm
```

**实测（2026-12-01 测试机）**：config set → 新 pid 起来全程 **5.08s**（5s tick + 拉起），`config.json` 新值落盘，10022→22 吐出 sshd banner。**未配置/熔断恢复（2026-12-09 修复）**：首次安装未配置时，壳不再退出，而是空闲常驻；写入 `endpoints` 后看门狗检测配置漂移 → 清空失败计数 → stop/ensure → 壳 exec realm。非法配置仍立即退出；连续失败进入 error 后，修正配置（漂移）或在 Web 端重新启用都会立即重置熔断；未发生配置变更时，熔断冷却 60s 后放行一次半开试探，失败重新计时、成功即清零（2026-12-19 补），无需重启内核。

**壳可省**：如果目标二进制能直接读 JSON 配置、或壳能把 config.json 转成启动参数（`realm -l listen -r remote`），壳逻辑可以内联到最小，极端情况下 `plugin` 直接就是转发 wrapper。

### 4.4 性能（2026-12-01 测试机实测回填）

| 指标 | 对比裸跑 realm |
|---|---|
| 数据面吞吐 | **零损失**（设计目标，流量直接进 realm listen 的端口；真机连通性已验：10022/10023 → 本机 sshd banner 直连，吞吐压测未做）|
| 进程启动 | pre_exec 多 capset + prctl 两个 syscall（微秒级）+ 壳一次（毫秒级）；看门狗拉起实测：内核重启后 **0.21s** 进程就位 |
| 常驻内存 | **零额外**（壳 exec 替换成 realm，无壳常驻；真机 ps 确认 supervisor 跟踪的 PID 即 realm 本体，uid=独立插件 UID 200897）|
| 配变延迟 | 实测 **5.08s**（5s tick + stop/ensure + 壳 + exec）；中断窗口即 realm 重启间隙，TCP 由客户端自动重连 |
| 恢复 | 看门狗自动拉起（崩溃自愈实测）+ 熔断机制（负面路径实测：缺配置 15s 内熔断；60s 冷却后半开试探自动恢复，或配置漂移/重新启用立即清零，见 §4.3）|

### 4.5 生命周期

```
启用：
  → manifest 校验 → supervisor.ensure
  → pre_exec raise ambient（如果需要）→ 进程拉起 → listen 端口 → 转发流量

配置变更：
  → CLI 写内核代管库 → 看门狗（5s tick）发现配置指纹漂移
  → supervisor.stop → supervisor.ensure
  → spawn 重写 config.json → 壳渲染 realm.toml → exec realm → listen 新端口
  → 客户端 TCP 自动重连，无感（设计目标）

崩溃自愈：
  → realm 退出 → 看门狗（5s tick）发现 resident 不在跑 → ensure
  → 连续失败 3 次进熔断（error 态），冷却窗口内看门狗不绕过
  → 冷却 60s 到期后放行一次半开试探：成功清零恢复，失败重新计时（§4.3）
  → 配置漂移 / Web 端重新启用立即清零失败计数

禁用：
  → CLI 只写库（enabled=false）；看门狗（5s tick）发现 disabled 且仍在跑 → stop（2026-12-01 补）
  → SIGTERM → realm 退出 → listen 端口释放
  → 数据目录保留（下次启用不丢配置）

卸载：
  → supervisor.stop → 删版本目录 → 删插件记录 → 数据目录可选删
```

---

## 5. 改动清单（已落地，2026-11-30）

| 位置 | 改动内容 |
|---|---|
| `pkgfmt/manifest.rs` | 新增 `exec_replace` / `requires_cap_net_bind_service` 字段（默认 false）+ 校验（true → 强制 resident）+ 用例 |
| `plugin/supervisor/spawn.rs` | pre_exec 条件 capset + `PR_CAP_AMBIENT_RAISE`（setuid 之前，EINVAL 报错注明内核 < 4.3）；消费 `manifest.memory_limit_mb` 覆盖默认 `RLIMIT_AS=256MB`；`exec_replace` 跳过 `/healthz`（1s 静置窗口，§3.5）；spawn 落盘内核代管配置到 `<data>/config.json` + 配置指纹记录 |
| `plugin/supervisor.rs` | `ensure_residents_with` 看门狗（resident 拉起 / 崩溃自愈 / 配置漂移重启，不绕熔断）+ unix 用例 |
| `core/server.rs` + `core/main.rs` | `spawn_resident_watchdog`（5s tick，首轮即启动等于开机拉起 resident 插件）|
| `plugins/realm/` | 官方插件：壳（零 SDK 依赖）+ manifest + 随包 Schema 说明页（`ui/schema/main.json`）+ vendor realm v2.9.6 musl 二进制（amd64/arm64，MIT）|
| `plugins/pack.sh` | PLUGINS 纳入 realm；`vendor/<arch>/` 拷入包的 `bin/<arch>/` |

**未动**：store 表结构、install 解包链（`mark_tree_executable` 已保证 bin/ 全树可执行）、nginx、exec/fs/docker/firewall/scheduler 任何已有链路。P1-P4 原语行为不变。

---

## 6. 风险与应对

| 风险 | 概率 | 应对 |
|---|---|---|
| ~~setcap + NO_NEW_PRIVS 冲突~~ | — | 已规避：改用 ambient capability，见 §3.1，NNP 不影响 ambient |
| 内核 < 4.3，ambient 不可用 | 极低（2016 年后发行版均满足）| spawn 时 `prctl` 返回 `EINVAL` → 报错并注明原因，不降级 |
| realm（Rust musl 静态）撞 `RLIMIT_AS=256MB` 启动失败 | 低（本场景）| supervisor 已消费 `manifest.memory_limit_mb` 覆盖默认值；realm 声明 512MB；Go/JVM 类插件必须显式声明（不声明维持 256MB，可能 spawn 后退出，属插件作者责任面）|
| ambient cap 经 exec 链传给目标二进制之外的程序 | 低 | 该 cap 只覆盖 bind < 1024 一件事；NNP 在，exec setuid 位二进制无增益；进程不能跨 UID 或突破文件权限 |
| 端口冲突 → 反复崩 → 熔断 | 已有机制覆盖 | supervisor 的熔断 + backoff 已实现（`spawn_gate` + circuit breaker），不需要新加 |
| 用户改配置忘了保存 → realm 没重启 | 低 | 配置保存流程自动 stop + ensure，不依赖用户手动触发 |

---

## 7. 总结：内核给插件的最小集合

```
┌─────────────────────────────────────────────────────────┐
│  Skiff 内核                                              │
│                                                         │
│  P1 进程拉起（supervisor）              ← 已有           │
│  P2 隔离与权限（setuid + NO_NEW_PRIVS） ← 已有            │
│  P3 文件空间（data/cache/run）          ← 已有           │
│  P4 配置持久化（config_schema + JSON）  ← 已有            │
│  P5 ambient CAP_NET_BIND_SERVICE       ← 本设计唯一新增   │
│                                                         │
│  不提供：                                                │
│    - 端口声明/冲突检测（插件自己决定）                    │
│    - nginx 反代（另一条线）                              │
│    - 热重载信号（统一 stop + ensure）                     │
│    - 插件间端口协调（宿主 sysadmin 职责）                │
└─────────────────────────────────────────────────────────┘
          │
          │ exec + setuid + ambient cap（可选）
          ▼
┌─────────────────────────────────────────────────────────┐
│  插件进程（二进制本体，UID=plugin_uid(id)）               │
│                                                         │
│  自己决定：                                              │
│    - listen 几个端口、TCP 还是 UDP                        │
│    - 1 层进程还是 N 层（exec 嵌套）                      │
│    - 动态还是固定端点                                    │
│    - 读什么配置文件                                      │
│    - 日志写到哪                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 8. 已决策问题

| # | 问题 | 备选方案 | 决策与理由 |
|---|---|---|---|
| D1 | `config_schema` 原生数组/枚举渲染（realm 的 endpoint 列表目前用 `text` 存 JSON）| A：扩展 `ConfigField` 支持 `array`/`enum`（动 pkgfmt 校验 + web 渲染面 + budding 前端，约百行级）；B：不扩展，列表配置一律 `text`(JSON) 由壳解析，零改动 | **B**。本设计不阻塞；数组渲染等第二个真实插件需要时再做（A），避免为单一场景扩前端渲染面。触发条件：出现第二个无法用扁平/text 承载列表配置的官方插件 |
| D2 | `RLIMIT_AS` 对托管运行时的长期口径 | A：supervisor 消费 `memory_limit_mb` 覆盖默认 256MB；B：manifest 新增 `runtime = "native"/"managed"` 区分，managed 不设 RLIMIT_AS，靠 cgroup（未实现）兜底 | **A（已实施）**。supervisor 已消费该字段；不引入 `runtime` 字段、不绑 cgroup（cgroup 兜底另列实测项 M4）。Go/JVM 类插件不声明 `memory_limit_mb` 时维持 256MB 默认并可能在 spawn 后崩溃退出——这是插件作者的责任面，由 §4.2 示例与商店清单提示兜住 |
