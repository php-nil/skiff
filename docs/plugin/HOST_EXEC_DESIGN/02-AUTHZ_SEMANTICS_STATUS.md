# exec 设计（二）：判定、执行期语义与实施状态（§三–§七）

> 上级：[HOST_EXEC_DESIGN.md](../HOST_EXEC_DESIGN.md) ｜ 相关：[KERNEL_EXEC_CONTRACT.md](../../contract/KERNEL_EXEC_CONTRACT.md) ｜ [KERNEL_FIREWALL_CONTRACT.md](../../contract/KERNEL_FIREWALL_CONTRACT.md) / [KERNEL_FTP_CONTRACT.md](../../contract/KERNEL_FTP_CONTRACT.md)（legacy，冻结）

---

## 三、判定：三道闸，缺一不可

判定唯一实现在 `skiff_plugin::execgrant`；纯词汇（前缀、风险档、包装器名单）在 `skiff_model::exec`，打包校验与运行期共用一份，不会出现「打包放行、运行拒绝」。三道闸全部在**提交那一刻**跑完，失败直接 4xx，不会留下一个「建好了但跑不动」的作业。下表按**判定性质**分组，不是执行顺序；实际顺序是形式 → 存在 → 本体/数据根 → 包装器 → 授权，以 [KERNEL_EXEC_CONTRACT.md](../../contract/KERNEL_EXEC_CONTRACT.md) §3 为唯一口径。

| 闸 | 内容 | 拒绝理由 |
| --- | --- | --- |
| ① 授权 | `exec:run` 权限串（精确命中，不留 `exec:*` 通配）+ canonical 路径**精确等于**某条 `bin:` 授权 | `NotGranted` |
| ② 本体 | 普通文件、有执行位、**组/其他人不可写**、属主为 root、不在内核数据根内 | `NotTrusted` / `NotExecutable` / `Protected` |
| ③ 语义 | 不是包装器/解释器（shell、`python`、`find`、`awk`/`sed`、编辑器与分页器、`systemd-run`、`crontab`、`su`/`sudo`…） | `Wrapper` |

- **②是 `bin:` 模型独有的交叉提权面**：插件先用自己的 `path:` 授权在可写目录放一个假 `systemctl`，再请求以 root 执行它。`fs` 单独用没有这条路径，所以文件本体必须查。
- **③必须是黑名单而不是白名单**：白名单是封闭集合，加一个二进制就要发内核版——那正是要消灭的成本。黑名单只需要覆盖「白名单永远补不完的包装器类」。
- **目录级授权不支持**：`bin:/usr/bin` 等于授权整台机器，`canonical_bins` 只收 `is_file()` 的授权值。
- **argv 不参与判定**：授权一个二进制就是授权它作为 root 能做的一切。这是本模型的固有粒度（§1.2），内核不假装能校验参数形状。

### 3.1 防护栏（不是授权，是防炸）

**作业化通道 / 轻量通道各自的防护栏**（重叠的项两条通道共享）：

| 项 | `exec/run`（作业化） | `exec/run_light`（轻量） | 越界行为 |
| --- | --- | --- | --- |
| argv 条数 / 单条 / 总长 | 64 / 4 KiB / 16 KiB | 同作业化 | 拒绝（截断后执行一个和请求不一样的命令更糟） |
| `stdin` | 64 KiB | 同作业化 | 拒绝 |
| `timeout_sec` | 默认 600，上限 3600 | 默认 10，上限 **30** | 夹到上限 |
| `wait_sec` | 上限 120 | —（一次 HTTP 返回，无等待） | 夹到上限 |
| 单路输出上限 | 64 KiB | 同作业化 | 按字符边界截断 + `truncated` 标记 |
| 单作业过程日志行数 | 2000 行 | —（不写作业日志） | 停止写入并留一行说明 |
| 同插件并发 | **1 条活跃**（部分索引锁 → 409） | 每插件信号量（当前 8，超出 429） | 作业化被拒、轻量照跑 |

**同一插件同时只跑一条作业化命令**：用插件 id 作作业目标，与「同目标唯一活跃作业」的部分索引一致。插件需要并发时自己排队——它比内核更清楚哪两条命令能并行。**轻量通道不走这套**（无作业、无锁），但前提是命令本身就是短探测。

### 3.2 风险标注

`bin_risk()` 三档：`wrapper`（拒绝）/ `root-equiv`（授出即等价 root：`apt-get`、`systemctl`、`cp`、`chmod`、`tee`…）/ `scoped`（`fail2ban-client`、`pure-pw`、`nft`）。**只用于标注，不用于拦截**——`root-equiv` 名单注定不完整（`cp` + `chmod` 就能种一个 setuid root 二进制），它服务的是审计与确认页，不是判定。

---

## 四、执行期语义

- **通道无例外**：宿主机进程只能经 `skiff_host`——`crates/app` / `crates/core` 的非测试代码出现 `Command::new` 会让 `cargo run -p xtask -- check-channel` 失败（fork 点可能逃逸：漏了超时、漏了单元清理、漏了审计）。插件侧的 `exec` 面与内核自身的作业执行体走的是同一份实现，差别只在入口要不要授权。
- **执行通道**：`skiff_host::run_stream`（`crates/host`）→ `systemd-run --wait --pipe --collect` 瞬态单元，不经 shell，不继承主服务沙箱。超时与取消都走 `systemctl stop` 单元（只 kill 本地客户端不够，真实副作用还在单元里跑）。`direct` 模式直接 kill 子进程；它只用于不需要 root 的短命令，所以不存在「杀不干净」的后果。
- **日志**：stdout → `out`、stderr → `err`，逐行追加。日志是**过程**的唯一事实源；`result` 只放头部累积与退出码。
- **stdin 不落库**：提交时放进进程内 map，执行体启动时取走即删。作业参数里只有 `binary` / `argv` / `timeout_sec` / `risk`——密码、私钥不该因为「有作业记录」就长期留在磁盘上。代价是进程重启时在途作业拿不到 stdin，但重启本来就会把在途作业结算为「中断」。
- **失败分类**映射到任务中心的 `error_class`：`exit`（跑了但非零退出）、`timeout`（到点已停止单元）、`channel`（起不来/管道失败）、`cancelled`（独立状态，不算失败）。四类对用户要采取的动作完全不同。

---

## 五、边界

- **只适用 systemd 直装形态**：能力面在受限形态不可授予；特权模式依赖 `systemd-run` 瞬态单元（`skiff_host` 的前提）。
- **不做**：shell 解释、常驻进程、交互式命令、PTY。编排（顺序、条件、重试）由插件用多次提交组合，`exec:run` 一次只跑一条。
- **firewall/ftp 冻结**：`CAP_FIREWALL_CALL` / `CAP_FTP_CALL` 保留不动、不再扩展，标注 legacy。哪个域下次真要改，再把内核侧的 argv 编排搬进插件包（纯插件侧变更，届时按需付账）。冻结的具体形态：firewall 面全方法统一返回「已迁移，请更新调用方」400（授权与部署形态判定仍在拒绝之前，越权照样落 `deny` 审计），ftp 面只留只读查询（`status` / `sites.list` / `accounts.list`）；SDK 的 `firewall_call` / `ftp_call` 一并保留。**两处 400 与只读残留都是这条决定的兑现，不是待删死代码**——旧调用方应拿到可读的迁移提示，而不是 404。
- **不做旧版本兼容**：当前为测试开发阶段（AGENTS.md 4.2），`exec` 是新能力面，无迁移包袱。

---

## 六、实施状态

### 6.1 已落地（2026-11-16）

| 位置 | 内容 |
| --- | --- |
| `crates/wire` | `CAP_EXEC_RUN` / `CAP_EXEC_STATUS` / `CAP_EXEC_CANCEL` + 稳定性测试 |
| `crates/model/src/exec.rs` | `bin:` 前缀、包装器/root-equiv 名单、`bin_risk`（6 个单测） |
| `crates/plugin/src/execgrant.rs` | 三道闸判定 + `ExecError`（9 个单测） |
| `crates/core/src/kernel/exec.rs` | 提交/查询/取消三个 handler + 审计（7 个单测）；执行体不在这里 |
| `crates/host`（`skiff-host`） | **执行通道唯一实现**：`run` / `run_stream`，特权（`systemd-run`）与普通（直起子进程）两种模式，共用读流 / 250ms 取消检查 / 超时后清理（6 个单测） |
| `crates/app/src/host.rs` | 唯一执行体 `drive_exec_job`（过程行进 `job_logs`、取消接作业、错误翻中文，2000 行上限），插件路由与内核计划任务共用；`KernelExec::run` / `exec_kernel`、`run_host_in_job`、`run_host` / `run_host_msg` |
| 内核计划任务 | `site-backup` 改为提交 `host.exec` 作业跑 `tar`（原为进程内 `tar` crate）：任务运行记录与作业成对出现，任务 `timeout_secs` 即通道超时 |
| 已收口的调用点 | `docker_daemon`（`systemctl restart docker`，特权）、`sites/network`（`ip` 只读探测，8s 上限）、`sites/crud`（`openssl` 自签生成，30s 上限）、`kernel/{ftp,firewall,exec}` |
| `crates/app/src/jobs.rs` | `KIND_HOST_EXEC`；`finish_err_result`（失败仍保留 stdout/stderr） |
| `crates/pkgfmt/src/manifest/` | `Capability::Exec`、`bin:` 资源校验（拒绝包装器/目录）、hints→能力映射 |
| `crates/sdk/src/lib.rs` | `host_exec`（提交+等到结束）/ `host_exec_submit` / `host_exec_status` / `host_exec_cancel` / `bin_grants` |
| `crates/web/src/handlers/jobs.rs` | 任务中心识别 `host.exec`：类型/目标文案（插件提交与计划任务分开显示），隐藏重试 |
| `xtask check` | 通道闸：`app`/`core` 非测试代码出现 `Command::new` 即红；内核文件写扫描面覆盖 `crates/app/src` 与 `crates/web/src`，只允许 `FS_WRITE_ALLOWED` 白名单内的例外（白名单现为空），新增文件或超登记处数即红 |
| `crates/wire`（2026-11-19） | `CAP_EXEC_RUN_LIGHT` + 路由稳定性测试 |
| `crates/core/src/kernel/exec.rs`（2026-11-19） | `exec_run_light` handler：复用 execgrant/授权/形态判定，timeout 夹到 `[1, 30]`，每插件信号量 8（超出 429），审计 `exec.run_light`（无 job_id / exit_code / stdin）；审计入口统一收口到 `AppState::audit_or_log` |
| `crates/sdk/src/lib.rs`（2026-11-19） | `host_exec_light(binary, argv, timeout_sec)`：一次 HTTP 返回 `{success, code, stdout, stderr, truncated}` |
| `plugins/firewall`（2026-11-19） | `h_status` / `h_rules_list` 的探测（含后端探测、fail2ban 状态、链 dump）改走轻量通道；有副作用的规则增删、装包、重启仍走作业化 |

### 6.2 已补（2026-11-19）

1. **升级强制复核**（安全硬前提，已修）：`install.rs` 升级分支不再静默补授新增的 `object grant` （`resource_hints` + `[interop].consumes` 派生项）——只有用户在确认页显式勾选的才补。permission 级别的自动补授保持不变（能力扩大但不直接给 root）。
2. **确认页风险标注**：`PluginConfirmPage.resources` 从 `Vec<String>` 改为`Vec<ResourceRow { value, risk }>`，`bin:` 前缀自动注入 `root-equiv` / `scoped` / `wrapper`。模板里 `root-equiv` 标红色警示 + **默认不勾选**，强制用户注意。
3. **RuntimeMaxSec 兜底**：`systemd_run_argv` 现已传 `--property=RuntimeMaxSec={timeout_secs + 10}`。Rust 进程崩了/重启了，systemd 也会在 +10s 后强杀瞬态单元，避免孤儿 root 进程。

### 6.3 未落地

1. **试点**：`net.apply` 至今是 501 空壳，用它跑通「manifest → 确认页 → exec → 运行记录 → 审计」全链路。**不要选「改 SSH 端口」**（重启失败即锁死机器），选幂等可恢复的动作（时区、swap、装并 enable 一个无害服务）。
2. **上机验收**：`systemd-run` 真实执行路径只在 Linux 跑得到；轻量通道 429/504 行为同样待实测。

### 6.4 待决策

- `bin:` 是否需要「二进制 + 子命令前缀」的细粒度（如 `bin:/usr/bin/systemctl restart`）。M1 不做：那是一层新的表达式，等真出现误授权再补，语法上仍是单个字符串。
- 同一瞬间多个插件跑 apt 会撞 dpkg lock：现在只保证「同一插件不同时跑两条」，跨插件仍需全局串行锁。当前不做，交给插件重试与报错。
- 轻量通道并发上限：当前 8（按一页 ≈ 10 条探测估算），需上机实测后调整；跨插件不设全局上限。
- 轻量通道审计量：探测按 90 天保留堆积，是否需要给 `exec.run_light` 单独保留期或采样，取决于实测调用量。

---

## 七、词汇表终态

| 留内核（判定型） | 理由 |
| --- | --- |
| `fs`（路径代数）、`docker`、`identity`、`net` 出网收口 | 判定本身就是安全边界 |
| `exec`（`bin:` 判定 + 包装器黑名单）、`skiff_host`（执行通道）、作业记录、TOFU、审计 | 机制层，一份实现 |

下放插件（执行型）：

| 形态 | 处理 |
| --- | --- |
| firewall / ftp | 冻结为 legacy，不再扩展 |
| 未来的 backup、SSL、监控采集、net | `exec` + `bin:` 授权，**零内核改动** |

