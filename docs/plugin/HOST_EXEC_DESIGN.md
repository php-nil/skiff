# exec：宿主机命令执行能力面（粗授权 + 全审计 + 运行记录）

> 状态：**作业化通道已落地（2026-11-16）；轻量通道 `exec/run_light` 已落地（2026-11-19）；RuntimeMaxSec 兜底、确认页风险标注、升级强制复核已补（2026-11-19）**。
> 试点与上机验收未落地（§6.3）
> 一句话：命令执行照 `fs` 那套做——内核只提供两条执行接口（作业化 + 轻量），授权粒度都是「哪个二进制」（`bin:` 对象授权）；**文件读写进审计、任务执行进运行记录、只读探测进精简审计**；执行通道 `skiff_host` 是唯一实现，插件与内核自身的动作共用，区别只在要不要授权、要不要作业。**没有命令模板 DSL。**
> 相关：[DESIGN.md](../DESIGN.md) §11 决策 #10 / #13 ｜ [KERNEL_EXEC_CONTRACT.md](../contract/KERNEL_EXEC_CONTRACT.md) ｜ [KERNEL_FIREWALL_CONTRACT.md](../contract/KERNEL_FIREWALL_CONTRACT.md) / [KERNEL_FTP_CONTRACT.md](../contract/KERNEL_FTP_CONTRACT.md)（legacy，冻结） ｜ [plugins/README.md](../../plugins/README.md)

---

## 一、要解决的问题与取舍

### 1.1 问题

插件进程全程降权（决策 #7，不动摇），任何宿主特权动作必须经内核能力面。但能力面词汇表是封闭集合（`skiff-wire` 里逐条写死的 `CAP_*` 路由），插件需要一个表外特权动词时只能给内核加能力面。这不是偶发，已两次结构性失守：`ftp`（内核侧 2265 行）与 `firewall`（内核侧 1815 行）都是「插件只做组合、不新增内核接口」原则的破例，每加一个执行型域都要发内核版。目标只有一条：**新的宿主特权功能 = 只发插件包，不动内核**。

### 1.2 为什么不做命令模板（方案 A 否决留档）

曾设计过「manifest 里声明 `[[host_action]]` 命令模板 + 内核按模板渲染 argv」的方案（槽类型系统、逐条确认页、firewall/ftp 全量迁移）。否决理由：

| 理由 | 说明 |
| --- | --- |
| 表面积约为目标的三倍 | 模板结构 + 槽类型系统 + 渲染器 + 校验器 + 逐条确认页 + 4000 行迁移，而项目定位是轻量面板 |
| 「零内核改动」打折 | 二进制白名单与槽类型表仍是内核侧封闭集合：加 `nginx`、加一个新的值类型照样发内核版 |
| 迁移是纯成本 | firewall/ftp 已有契约与测试、改动频率低；把 4000 行搬进插件包提升不了任何用户可见能力 |
| 类型系统防错了对象 | 丰富槽类型防的是「命令跑坏」（可靠性），不是「提权」（安全）。安全不变量只有几条且与领域无关，见 §3 |

代价是运行期权限面变粗（授权 `apt-get` 就等于授权 root）。这个代价是明示的，不是漏洞：真实边界是**「谁写的包 + 装之前看了确认页 + 每次执行留审计与运行记录」**，与 `fs` 授权一个 `path:` 根后插件能在该根内任意写是同一级别的信任。

### 1.3 为什么不是特权伴随进程

签名 root 组件跑在内核外，签名与审计成本等于内核代码，信任链爆炸——否决，不设过渡态。

---

## 二、模型：与 fs 同构，但记录分流

`fs` 今天就是「粗粒度授权 + 全量审计」，`exec` 不做第二套授权模型：

| `fs` | `exec` |
| --- | --- |
| 权限串 `fs:write` | 权限串 `exec:run`（只有一个动词） |
| 对象授权 `path:/www/sites/foo` | 对象授权 `bin:/usr/bin/fail2ban-client` |
| `fsgrant::resolve` 判授权根包含 | `execgrant::resolve` 判二进制身份（§3） |
| 不预声明「要写哪个文件」 | 不预声明「要跑哪条命令」，插件自己决定 |

**分流点只有一处，但决定了整条链路**：

| | 文件读写 | 命令执行 |
| --- | --- | --- |
| 耗时 | 毫秒级，请求内完成 | 由命令决定（`fail2ban-client status` 几十毫秒，`apt-get install` 几分钟） |
| 记录 | **审计日志**（`audit`，保留 90 天） | **运行记录**（`jobs` + `job_logs`，保留 7 天 / 200 条） |
| 过程 | 无过程可言，记「谁动了哪个路径」 | 有过程：逐行输出、退出码、可取消 |
| 失败 | 当场返回错误码 | 作业结算为 `failed`，过程日志保留 |

命令如果也按请求-响应等结果，「慢」就会变成「超时失败」，插件只能盲目重试；而一份只记了第一行和最后一行结果的审计，复查时什么也说明不了。

### 谁授权、谁执行、谁记录

一条命令涉及四件互相独立的事。混在一起，每个调用点就会各自实现一遍执行逻辑：

| 层 | 负责什么 | 唯一实现在哪 |
| --- | --- | --- |
| 协议 | 插件怎么提请求（提交 / 查询 / 取消） | `crates/core/src/kernel/exec.rs` |
| 授权 | 这条命令**能不能**跑（三道闸，§3） | `skiff_plugin::execgrant` |
| 通道 | **怎么**起进程、读流、超时、取消、清理 | **`crates/host`（`skiff_host`）** |
| 记录 | 谁跑过什么、跑到哪、输出了什么 | `audit`（文件读写）/ `jobs` + `job_logs`（任务执行） |

**授权与通道正交**，这是本设计的骨架：

- 插件调 `exec` 面 → 先授权（§3），通过后进通道 → 作业记录；
- 内核自己发起的动作（安装流程里的宿主命令、只读探测）→ **没有授权问题**（它本来就是内核），直接进通道 → 作业记录。

两条路只在**入口**上不同。`skiff_host` 是唯一实现：`core` 的 firewall/ftp、`app` 的安装与探测、插件经 `exec` 提交的命令，跑的是同一份「起进程 / 逐行读 / 250ms 取消检查 / 超时后清理」。所以「环境安装要不要经过 exec」是个错误问法——它**不经过 `exec` 协议**（不需要 `bin:` 授权），但**必须经过同一条通道**，否则 app 层每处宿主命令都要再写一遍超时与收尾，那才是真正的重复实现。通道有两种执行模式，共用同一套读流/超时/取消/清理：

| 模式 | 起法 | 用于 |
| --- | --- | --- |
| 特权（`HostSpec::privileged`） | `systemd-run` 瞬态单元，root，不继承主服务沙箱 | `apt`/`systemctl`/`pure-pw`/`nft` |
| 普通（`HostSpec::direct`） | 直接起子进程 | `openssl` 生成证书、`ip` 只读探测 |

不用 `systemd-run` 跑一次 `openssl x509`：单元创建本身比命令还慢，且这类命令不需要 root。区别只在「怎么起进程」，不在「怎么等结果」。

### 2.1 提交执行（`exec/run`）

```
POST /api/v1/capability/exec/run          # wire::routes::CAP_EXEC_RUN
{ "binary": "/usr/bin/apt-get",
  "argv": ["install", "-y", "fail2ban"],
  "stdin": "…可选，敏感内容走这里（不落库）…",
  "timeout_sec": 600,                     # 命令自身的运行上限
  "wait_sec": 0,                          # 本次请求愿意等多久，0 = 纯异步
  "title": "安装 fail2ban" }              # 可选，任务中心列表展示
```

响应：

```json
{ "job_id": "job-1763...", "status": "queued", "active": true,
  "phase": "queued", "phase_label": "排队", "progress": 0,
  "cancellable": true, "cancel_requested": false,
  "logs": { "entries": [], "min_seq": null, "max_seq": 0 } }
```

`wait_sec > 0` 时内核在前台最多等这么久：等到了终态就直接带结果返回，没等到就带着 `running` 返回 `job_id`——**两种情况的响应形状一致**，插件按 `active` 判断要不要继续轮询。终态快照额外带 `exit_code` / `error_class` / `error_detail` / `result`，并把 `result.success`、`result.code` 提到顶层（`success` / `code`），让「只关心成没成」的编排不必钻进 `result`。**非零退出不是错误**：作业结算为 `failed` + `error_class=exit`，但 `result` 里保留 `stdout`/`stderr`（各截断 64KiB）——装完配、配完重启的编排要靠它判断下一步。只有被拒（4xx）、同插件已有命令在跑（409）与通道失败才在提交阶段返回错误。

### 2.2 查询与取消

```
POST /api/v1/capability/exec/status       # CAP_EXEC_STATUS
{ "job_id": "job-…", "after": 0, "limit": 200, "wait_ms": 0 }
# after = 已读到的最大 seq；limit=0 不要日志；wait_ms>0 为长轮询（0–30s）

POST /api/v1/capability/exec/cancel       # CAP_EXEC_CANCEL
{ "job_id": "job-…" }
```

`status` 返回作业状态 + 结果 + 增量日志（`seq` 单调、轮转后不重编号，与任务中心 SSE 同一份数据）。**只允许查询/取消本插件提交的作业**：归属写在提交时的 `params.plugin`，由内核写入、不接受调用方传参——否则一个插件能读到别人命令的输出（里面可能有密码）。`wait_ms` 是长轮询：作业未结束时内核最多挂起这么久再返回，响应形状不变；SDK 的 `host_exec_status_wait` 与 `host_exec_full` 用它替代固定 200ms 短轮询（见 [IPC_OPTIMIZATION.md](IPC_OPTIMIZATION.md) §三 P0-4）。

### 2.3 manifest

```toml
requires = ["exec", "identity", "fs"]

[[permissions]]
capability = "exec"
verbs = ["run"]

resource_hints = [
  "bin:/usr/bin/apt-get",
  "bin:/usr/bin/fail2ban-client",
  "bin:/usr/bin/systemctl",
  "path:/etc/fail2ban/jail.d",
]
```

`bin:` 与 `path:` 走同一套安装期确认（逐条勾选、落库为 `object` grant）；`exec` 能力在受限形态（1Panel Docker 包）不可授予，与 `firewall` / `ftp` 一致。

### 2.4 与环境安装是同一套作业

运行环境安装（`runtime.install`）、Web 服务安装（`web.install`）、PHP 扩展安装（`runtime.ext.*`）、镜像拉取、站点创建，本来就在 `jobs` / `job_logs` 上：同一张表、同一套状态机、同一个 SSE 详情页、同一套取消。命令执行接进来之后，任务中心里只有两种形态的差别，没有第二套机制：

| | 安装类作业 | 命令执行作业 |
| --- | --- | --- |
| `kind` | `runtime.install` / `web.install` / … | `host.exec` |
| 进度 | 多步骤快照（`steps_json`），按真实阶段推进 | 无天然进度，`progress = -1`（不确定态），过程看日志 |
| 日志 | 内核按阶段写 note + 命令输出尾巴 | stdout/stderr 逐行写入（`out` / `err`） |
| 取消 | 阶段边界检查 `cancel_requested` | 250ms tick 检查，命中即 `systemctl stop` 单元 |
| 重试 | 有执行器，可重试 | **不提供**：重放一条特权命令必须重新走插件授权（插件可能已卸载、`bin:` 可能已收回） |

安装类作业的实现手段是 Docker API 与文件操作，不需要 `bin:` 授权——但**凡是落到宿主进程的动作（装包、重启服务、生成证书、探测地址）都走 `skiff_host` 同一条通道**，日志写进同一个作业。统一的是记录、生命周期与执行通道；不统一的是授权——插件要授权，内核自己不要。`app` 侧的入口只有三个：`AppState::run_host_in_job`（作业内：过程行写 `job_logs`、取消接 `cancel_requested`、错误翻中文）、`host::run_host`（作业外、需要区分「超时」与「起不来」）与 `host::run_host_msg`（作业外、失败即整段放弃的只读探测）。**没有例外**：`sites.rs` 的证书解析与配对校验也已改走通道（`direct` 模式、10s 上限），为此 `site_tls_info` 变成 async。`crates/app` / `crates/core` 的非测试代码里 `Command::new` 为 0，由 `xtask check-channel` 守着。

### 2.5 轻量通道（`exec/run_light`）

作业化通道对长任务是必须的（`apt-get install` 几分钟、失败后要能取消），但短命令 / 只读探测走作业化是浪费：多一次 INSERT + 轮询使 **RTT 翻倍**；同目标唯一活跃锁让并发探测互相抢槽 → **409 + 作业中心被探测记录污染**；防火墙插件一页 ≈ 10 条探测，首次打开可能 **5~10 秒**。轻量通道解决这个——**同授权、并行跑、不进作业中心、单次返回**。

#### 2.5.1 两条通道的边界

| | `exec/run`（作业化） | `exec/run_light`（轻量） |
|---|---|---|
| 语义 | 提交作业 → 轮询 → 等终态 | 起进程 → 等结果（一次 HTTP 返回） |
| 作业中心 | 写 jobs + job_logs、可取消 | ❌ 不写 |
| 审计 | `exec.run`（job_id + argv 全文 + timeout） | `exec.run_light`（binary + risk + argv 截断） |
| 并发控制 | 同插件只 1 条活跃（部分索引锁） | 无作业锁；每插件信号量限流（建议 8） |
| timeout 上限 | 默认 600s、上限 3600s | 默认 10s、上限 **30s** |
| HTTP 往返 | 提交 1 次 + 轮询 N 次 | **1 次** |
| 适用命令 | 长耗时（>2s）、有副作用、需要取消/过程日志 | 短命令（<5s）/ 只读探测（`nft --version` / `dpkg-query` / `systemctl is-active`） |
| SDK 方法 | `host_exec` / `host_exec_full` / `host_exec_submit` / `host_exec_status` / `host_exec_cancel` | `host_exec_light(binary, argv, timeout_sec)` |
| stdin | 支持 | 内核侧支持（与作业化共用 ExecRequest 结构），SDK 故意不暴露 |

两条通道都用 `HostSpec::privileged`：探测必须看到「变更时会看到的同一状态」，不能因为「只读」改走 `direct`（`direct` 继承主服务沙箱，可能得出与作业化不同的结论）。代价是每条探测多一次瞬态单元创建，实测量级待上机确认（§6.3）。

#### 2.5.2 权限管控

**与 `exec/run` 完全同口径，复用所有判定**：

```
请求进来 → exec:run → Native+Linux → execgrant::resolve → argv/stdin 上限
         → 起进程 + 精简审计 + 单次返回（每一步与 exec/run 相同）
```

差异只有一处：**去掉长任务专用的作业管理层**（不排队、不写 jobs、不跟取消）——不绕过授权，也不引入新的判定维度。链路上的四步都是 `exec/run` 的既有步骤，其中 `execgrant::resolve` 内部再走契约 §3 的六步；「三道闸」是按判定性质分组，不是执行顺序。

#### 2.5.3 执行流程

```rust
// 伪代码，位置：crates/core/src/kernel/exec.rs
pub(super) async fn exec_run_light(...) -> Response {
    // 1~4：与 exec_run 相同的前置判定（exec:run / 形态 / execgrant::resolve / argv 上限），
    //       timeout 单独夹到 [1, 30]（默认 10）
    // 5. 审计只记「请求已放行」：写失败落盘兜底；执行结果不写审计，只进响应
    state.audit_or_log(&format!("plugin:{id}"), "uds", "exec.run_light", "", "ok", &detail);

    // 6. 起进程、等结果 —— 与作业化同一条通道，只是不带 cancel / 作业日志
    let result = skiff_app::host::run_host(
        HostSpec::privileged(&bin, &argv)
            .prefix("skiff-exec-light")
            .timeout(timeout_sec)
            .stdin(stdin.as_deref()),
    ).await;

    // 7. 单次 HTTP 返回 {success, code, stdout, stderr, truncated}
    //    两路各自 clip_text 到 64KiB；Timeout → 504（结果未知），Spawn/Io → 500
}
```

关键设计点：

- **不 submit 作业，因此没有排队与活跃锁** → 并发请求各跑各的；上限见 §2.5.6
- **timeout 上限硬夹 30s** → 跑超过 30s 的命令不应该走轻量通道，它本身就是长任务
- **审计只写请求侧**：binary + risk + argv 截断，不写 exit_code（那是运行日志）；成败只在 HTTP 响应里

#### 2.5.4 审计记录对比

同一条 `nft --version`：

```
exec.run        detail=bin=/usr/sbin/nft risk=scoped job=job_x83k2 argv=--version timeout=600s
exec.run_light  detail=bin=/usr/sbin/nft risk=scoped argv=--version
```

轻量通道审计**不写 job_id**（没作业）、**不写 exit_code**（属运行日志范畴）；action 不同（`exec.run` vs `exec.run_light`），90 天追溯里可 filter 分开。

#### 2.5.5 改动清单

| 模块 | 改动 |
|---|---|
| `crates/wire/src/lib.rs` | 新增 `CAP_EXEC_RUN_LIGHT = "/api/v1/capability/exec/run_light"` |
| `crates/core/src/kernel/exec.rs` | 新增 `exec_run_light` handler（复用 execgrant::resolve、grant 检查、audit、run_host_msg）；顺带把审计入口从 `db().audit` 收口到 `AppState::audit_or_log`（补齐写失败落盘兜底） |
| `crates/core/src/kernel/routes.rs` | 注册新路由 |
| `crates/sdk/src/lib.rs` | 新增 `Plugin::host_exec_light(binary, argv, timeout_sec)` |
| `docs/contract/KERNEL_EXEC_CONTRACT.md` | §2 补轻量路由与状态码，§5 补 `exec.run_light` 审计行，§8 补用例 |
| `plugins/firewall` | `h_status` / `h_rules_list` 的探测改走 `host_exec_light`（有副作用的命令保持作业化） |

**不需要改**：execgrant（判定复用）、skiff_host（通道已存在）、store（无新表）、manifest（`exec:run` 同时覆盖两条通道）。

#### 2.5.6 安全不变量

| 不变量 | 如何保证 |
|---|---|
| 不能绕过授权 | 复用 execgrant::resolve + `exec:run` 检查 |
| 包装器类（shell/python/systemd-run）不能通过 | execgrant 内 `bin_risk`：Wrapper 档直接拒 |
| 不能长时间占用进程池 | timeout 硬夹 30s，到点 kill |
| 并发有界 | 每插件信号量（上限建议 8，超出 429）；作业化通道仍只允许 1 条活跃 |
| 审计不丢 | 同步写 `AppState::audit_or_log`，写失败落盘兜底（与作业化同一出口） |
| 轻量通道 stdin 不进审计 | stdin 只在内存里传给 HostSpec，不进 detail、不落库 |
| 两条通道审计可区分 | action 分别是 `exec.run` vs `exec.run_light` |

**曾有的缺口已补**：瞬态单元此前未带 `RuntimeMaxSec`，内核侧放弃等待（UDS 断开）后可能继续跑；2026-11-19 起 `systemd_run_argv` 传 `--property=RuntimeMaxSec={timeout}+10s` 兜底（§6.2）。

#### 2.5.7 防火墙插件迁移示例（预期收益）

```rust
// 迁移前：每条探测走 host_exec_full → 抢作业槽 → 409 → 页面慢
// 迁移后：探测走 host_exec_light → 不建作业、不抢锁 → 只受 30s 上限约束
fn h_status(p: &Plugin) -> Result<Value, RpcError> {
    // 同一 handler 内仍是同步串行；并行来自 status / rules.list 各占一个插件线程
    let nft_ok = p.host_exec_light(NFT, &["--version"], Some(5))
        .map(|v| v.get("success").and_then(Value::as_bool).unwrap_or(false))
        .unwrap_or(false);
    let ipt_ok = p.host_exec_light(IPTABLES, &["--version"], Some(5)).unwrap_or_default();
    let f2b_installed = p.host_exec_light(DPKG_QUERY, &["-s", "fail2ban"], Some(5)).unwrap_or_default();
    let f2b_running = p.host_exec_light(SYSTEMCTL, &["is-active", "fail2ban"], Some(5)).unwrap_or_default();
    // 真正有副作用的命令 → 仍然走 host_exec_full（不变）
    // p.host_exec(NFT, &["add", "rule", ...])
    Ok(json!({ ... }))
}
```

迁移后 OnceLock 缓存仍值得保留（省进程启动与审计行）；「首屏几百 ms」需上机实测。**作业中心彻底干净**——只剩有副作用的操作，探测只留审计精简行。

---

## 三、判定：三道闸，缺一不可

判定唯一实现在 `skiff_plugin::execgrant`；纯词汇（前缀、风险档、包装器名单）在 `skiff_model::exec`，打包校验与运行期共用一份，不会出现「打包放行、运行拒绝」。三道闸全部在**提交那一刻**跑完，失败直接 4xx，不会留下一个「建好了但跑不动」的作业。下表按**判定性质**分组，不是执行顺序；实际顺序是形式 → 存在 → 本体/数据根 → 包装器 → 授权，以 [KERNEL_EXEC_CONTRACT.md](../contract/KERNEL_EXEC_CONTRACT.md) §3 为唯一口径。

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

