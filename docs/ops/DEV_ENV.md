# 开发机环境与本地操作限制

> 只写「本机（Windows 开发机）能做什么、踩过哪些坑」；目标机与测试机口径见 [DEPLOY_TEST.md](../test/DEPLOY_TEST.md)、[TEST_ENV.md](../test/TEST_ENV.md)。
> 编译串行、闸门链路与退出码、内存准入、`PATH` 包装、git 写操作串行的**操作细节只在本文维护**；[AGENTS.md](../../AGENTS.md) §4.1 只保留红线摘要。

## 1. 推送认证：SSH 别名 `github-osfipin`（`gh` 已安装并登录）

- **当前模式（2026-12-15 起）**：仓库 `origin` 为 `git@github-osfipin:php-nil/skiff.git`，不再走 HTTPS + GCM。`~/.ssh/config` 的 `Host github-osfipin` 指向 `ssh.github.com:443`（`User git`、`IdentityFile ~/.ssh/id_ed25519_osfipin`、`IdentitiesOnly yes`），`ProxyCommand` 用 `C:/pf/node/node.exe` 跑 `~/.ssh/httpproxy.js` 向 `10.66.10.12:1010` 发 CONNECT；不依赖 git 的 `http.<url>.proxy` 与 GCM。
- **验证**：`ssh -T github-osfipin` 返回 `Hi php-nil! You've successfully authenticated, but GitHub does not provide shell access.`（退出码 1 是 GitHub 的正常响应，不是失败）；传输层用 `git ls-remote origin HEAD` / `git fetch origin` 验。
- **`gh`**：位于 `C:\pf\gh\gh.exe`，已登录 `php-nil`（keyring，`git_protocol=ssh`）。看 CI：`gh run list --limit 10`、`gh run watch <run_id> --exit-status`、`gh run view <run_id> --log-failed`；手动触发：`gh workflow run ci.yml --ref main`。
- **HTTPS 回退备查**：改回 `https://github.com/...` 时有两个 GCM 坑（全局 `credential.useHttpPath=true` 使查找键带 `/owner/repo` 而弹登录框；GCM 不继承 `http.<url>.proxy`），见 [ITERATION/02-ISSUES_ENV.md](../test/ITERATION/02-ISSUES_ENV.md) §7.1 与 `docs/changes/2026-11-09.md`。

## 2. 卡死的 push 会占住全局锁

- **现象**：push 卡在认证后，后续所有 `git` / `cargo` 一律 `BLOCKED：编译闸门被占用`，退出码 2。
- **原因**：闸门按「持有进程」发放 `Global\SkiffBuild`，挂起的 push 不退出就一直持有；包装器不排队，后来者直接拒绝。
- **做法**：先看 [gate.log](../../.workbuddy/locks/gate.log) 末尾是否有 `ACQUIRED task=git` 而没有对应的 `RELEASED`，再看是否残留 `git` / `git-remote-https` / `git-credential-manager` 进程或 GCM 窗口；确认是本次 push 卡住后再终止该进程树，不要连带杀掉正在编译的进程。

## 3. 本机工具链不稳定：别把「本机编不了」或「本机能跑」当结论

- **现象**：`cargo check/test` 有时停在 `libsqlite3-sys` / `zstd-sys` / `ring` 的构建脚本，报找不到 `cl.exe`。
- **原因**：`rusqlite` 用 `bundled`（自带 SQLite 源码编译）、`zstd` 走 `zstd-sys`、`rustls` 启用 `ring`，三者都需要 C 编译器；`cc-rs` 会去探测 Visual Studio 安装，探测结果随机器状态变化——`where cc/gcc/cl` 查不到也不等于没有。
- **2026-11-18 实测（此前「本机编不了某些 crate」的结论已过期）**：同一台机器 `cargo check -p skiff-store` 与 `clippy -p skiff-web -p skiff-app --all-targets` 均通过（`libsqlite3-sys` 正常 `Compiling`）。所以「本机编不了某些 crate」是条件成立的历史结论，不是常驻事实；**判断某 crate 能不能在本机跑，先跑一次 `check`，别引用本文档的清单**。
- **不受影响的口径**：无论编不编得过，Windows 开发机都**不跑 `cargo test`**，本地只做编译级校验（`AGENTS.md` §4.3）；用例结果以 CI 的 `test` / `test-win` / `plugins` job 为准。
- **插件侧**：`plugins/` 是第二 workspace，根门禁不覆盖，改动交 CI 的 `plugins` job；本机哪怕编得过也不作为验证依据。
- **分工**：本机只做编译级校验与手工试跑，Linux 产物一律由 workflow 编译发布，本机不出发布物。

## 4. 编译与 git 写操作闸门

### 4.1 包装入口与串行令牌

- 同一时间只允许一路 `cargo` 编译或测试（`fmt` / `clippy` / `test` / `build` 及任意 `cargo` 子命令），不分会话、不分开发者。必须经包装入口：`PATH` 靠前的 `tools/bin/cargo.cmd` → `tools/cargo-gate.ps1` → `tools/gate.ps1`，由全局命名互斥体 `Global\SkiffBuild` 发放唯一令牌。
- 拿不到令牌立即以退出码 2 拒绝，**不排队等待**。根 workspace 与 `plugins/` 共用同一把令牌；插件侧命令按 `--manifest-path` 记为 `workspace=plugins` 租约。
- 第二层是单次调用内部：`.cargo/config.toml` 固化 `[build] jobs = 1`，同一时刻只跑一路 `rustc`。`plugins/` 无本地 `.cargo/config.toml`，继承根配置；闸门的插件任务另显式带 `--jobs 1`。
- `cargo fmt` 不取 cargo 的 target 锁，只能靠包装入口拦住，因此 `fmt` 同样必须走该入口。
- 禁止为了并行使用自定义 `CARGO_TARGET_DIR`——它会绕过 cargo 自带的 target 目录锁，是已发生过的真实事故成因。

### 4.2 退出码与全量判定

`pwsh tools/gate.ps1` 的退出码：

| 退出码 | 含义 |
|---|---|
| `0` | 成功 |
| `2` | 锁被占用 |
| `3` | 内存准入拒绝 |
| `4` | 需要 `-AllowFull` |

- 根 workspace 的 `clippy` / `test` / `build` 带 `--workspace` 或 `--all-targets` 且不带 `-Pkg` 时属全量，**必须显式 `-AllowFull`**。
- `exec` 透传模式不拦，需自行判断。
- 全量测试优先交 CI，本地只跑受影响 crate 的快速回归。

### 4.3 内存准入、本机规格与提交泄漏

- 内存准入只看可用物理内存绝对下限（默认 1024 MB，可用 `SKIFF_GATE_MIN_AVAILABLE_MB` 调整），不看 commit 比例。可用物理内存低于 1024 MB 时闸门直接以退出码 3 拒绝：先释放内存，不要通过调低阈值把门降下来。
- 本机实测配置：Dell Vostro 15 3510，11th Gen Intel Core i5-1135G7（4 核 8 线程），物理 **8GB**（约 7.75GB 可用），页面文件 24GB、提交上限 31.75GB。
- 若出现**系统提交量远大于各进程提交量之和**（曾实测 31.19GB/31.75GB vs 进程合计 5.25GB），且编译报 LLVM OOM，属约 25GB 无法归属进程的提交泄漏（疑似 rustc `0xC0000409` 异常退出残留的内核/会话提交），杀进程无效，**重启回收**；不要靠改 build 参数或 `CARGO_TARGET_DIR` 绕过。
- 覆盖不到的入口一律按红线人工遵守：`%USERPROFILE%\.cargo\bin\cargo.exe` 这类绝对路径、rust-analyzer / IDE 内部调用、CI 与其它机器。`.trae/` 只有 `rules/`，没有 shell 前置钩子，工具层无法再加一道拦截。
- **包装是否生效，重启后先自检**：Trae 宿主的 `PATH` 是启动时的快照，仓库 `tools\bin` 可能不在其中，裸敲 `cargo` 会解析到 `cargo.exe` 并绕过包装；必须重启 Trae（含其终端）才继承新 `PATH`。重启后在新 shell 里执行 `where.exe cargo`，首行应为 `<仓库>\tools\bin\cargo.cmd`；若先出现 `%USERPROFILE%\.cargo\bin\cargo.exe`，说明包装未生效，先修 `PATH` 再编译。
- `tools\bin` 不在 `PATH` 里时，裸敲 `cargo` / `git` 会解析到各自的原生 exe 并绕过闸门；`tools\bin\cargo.cmd` 依赖 PowerShell 7（`pwsh`）。

### 4.4 git 写操作串行

- 与编译共用同一把 `Global\SkiffBuild` 令牌，同样必须经包装入口 `tools\bin\git.cmd` 执行。
- 写命令（`add` / `commit` / `merge` / `rebase` / `reset` / `checkout` / `switch` / `restore` / `stash` / `gc` / `prune` / `mv` / `rm` / `tag` / `push` / `fetch` 等）拿不到令牌即退出码 2，不排队；只读命令（`status` / `log` / `diff` / `show` 等）不占令牌，但会在 `gate.log` 记一条 `AUDIT git-read`。
- 仓库已关闭后台自动维护（`gc.auto=0`、`maintenance.auto=false`），避免无人值守时重建 `packed-refs` / 写 `maintenance.lock`；需要回收时人工在闸门里跑一次 `git gc`。
- 提交与推送只由唯一负责会话执行；其它会话只读，不并发写 refs，避免 stale lock 与 `AUTO_MERGE` / `rebase-merge` 残留。
