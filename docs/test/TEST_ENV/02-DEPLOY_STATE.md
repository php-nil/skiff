# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-01 就地升级（当前；包 head `ba3183a`，`sha256=ad0c8a79…`）**
> - 背景：P5 ambient CAP_NET_BIND_SERVICE + exec_replace 内核原语 + realm 官方插件（`b436d09`）落地后的升级轮。链路上修掉四个 CI/验收问题（libc 符号、推送树不自洽、非 root 降权、budding.rs 过期断言），CI run（head `ba3183a`）**全绿**（含「单测（Linux）」）。见 `docs/changes/2026-12-01.md`。
> - **包**：Release run `46539250859`（dispatch head `ba3183a`，`publish=true`、`release_tag=v0.1.0`）amd64 15,068,667 B `sha256=ad0c8a79c46d1d13892aad496596337f73bc774fe3e5feb14cfc46d5e683791c`（测试机 `sha256sum -c` 侧车 OK；官方 8 插件包含 `com.skiff.realm-0.1.0.wbpkg`）。
> - **就地升级**：测试机直连 GitHub Release 下载（`--retry -C -` 断连续传）→ `sh install.sh --listen 0.0.0.0:18080 --tls off` exit 0（配置与 7 插件数据保留）→ accept.sh **34 PASS / 0 FAIL / 3 SKIP**（SKIP：PF4 装后不适用 / A6h 已改密 / B0 未传口令）。
> - **realm 专项验收（通过）**：安装验签 OK → 看门狗拉起（内核重启后 0.21s）→ 进程 uid **200897** 独立插件 UID、exec 嵌套后最终进程即 vendor realm v2.9.6 → `plugin config com.skiff.realm endpoints …` 写入后漂移重启 **5.08s**（pid 24799→25023）→ 10022/10023 → 本机 sshd **SSH-2.0-OpenSSH_10.0p2 banner 直连**（数据面零中转）→ disable/enable 生命周期闭环（enable 后 8s 内看门狗重拉）。
> - **两个验收发现**（修复合与待决策见 `docs/changes/2026-12-01.md` 与 [TEST_LEDGER.md](../TEST_LEDGER.md)）：① 熔断无恢复通道（首装未配置的 exec_replace 插件 15s 内烧完 3 次失败后永久 error，配置好也拉不起，只能重启内核）→ 待决策；② disable 只写库不停进程 → 已在看门狗补对称收敛（下一个包生效，当前机器包 `ba3183a` 未含）。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `46539250859`（dispatch `ref=main`，head `ba3183a`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-11-30 23:52 UTC（本机 12-01 07:52）。本轮改用 **tag 不可用时由 dispatch 触发**（同前），但**测试机取包路径从 api.github.com artifact 改为 Release 资产直连下载**（匿名可用，`--retry -C -` 续传过 GitHub 偶发 reset）。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`ba3183a`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 本轮覆盖 11-28 `d16bc26` 的资产，下表只列当前。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 15,068,667 B | `ad0c8a79c46d1d13892aad496596337f73bc774fe3e5feb14cfc46d5e683791c` |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 本轮已构建并覆盖资产，未下载实测 | 见 Release `checksums.txt` |

- **下载与核对**：测试机 `curl -L --retry -C -` 直连 GitHub Release → 侧车 `sha256sum -c` → 包内 `checksums.txt` 复核（本轮侧车 OK）。GitHub 下载偶发连接重置，续传循环 6 次内成功。
- **Release 触发方式**：开发机用 git credential manager 取 token 后 `POST .../actions/workflows/release.yml/dispatches`（`version=0.1.0`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`）。

### 6.1 镜像侧产物（开发机 `serve` 托管，2026-11-25）

这套产物是**发布侧**，不属于 Release 资产；由开发机 `publish` 生成，测试机从它取数。

| 项 | 值 |
| --- | --- |
| 产物目录 | 开发机 `target/skiff-server/dist`（18 个文件：`channels/stable/*` 4 个 + `runtime-index/*` 3 个 + `blobs/sha256/*` 3 个 + `schema/*` 8 个） |
| 发布命令 | `SKIFF_SIGNING_KEY=<seed> SKIFF_SERVER_PUBLIC_KEY=<pub> skiff-server publish --catalog deploy/skiff-server/catalog --schema deploy/skiff-server/schema --out target/skiff-server/dist` |
| 渠道清单 | `channel=stable`、`seq=1`、`generated_at=2026-11-25T10:07:00Z`（与 `catalog/stable/channel.json` 一致） |
| 签名 | `manifest.key_id=707cede37fad5c348298ac466c726e248dc7e416dd697e20fbf75de04c441ac2`（= sha256(公钥 `7a9cb5d3…da2b`)）；Ed25519 detached，`manifest.json.sig` 244 B |
| 索引 | `index.json` 8,303 B、`sha256=2921ccf4b45e3e6db210922c5135a244d077277ca39f2fdc03e1076e0f10df61`；条目 plugins 1 / apps 1 / runtimes 23 / upgrades 1 |
| 版本清单（不签名） | `runtime-index/php.json` 1,030 B `5871e1cd…`；`node.json` 777 B `60af05e0…`；`rust.json` 214 B `19a13fd7…`（每份都是产物同一份字节，`check --builtin-index` 对 php 报「内置副本一致：1 份」） |
| 发布二进制 | 开发机 `target/debug/skiff-server.exe` 12,793,856 B `sha256=f8f9d2acc20da88d3d5afe89b7f2d6613cbb1cc196c8f425568b2f273167983b`（Windows 构建，仅本机演练用；正式分发用 Release 里的 musl 静态二进制） |
