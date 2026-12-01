# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-01 就地升级：三级菜单回到 budding 原生组件、删除自定义样式（当前；包 head `2426623`）**
> - 背景：上一轮在 `skiff-shell.css` 写了一整套 `.skiff-l3*` 外观，属于宿主过度参与前端表现层。
>   本轮菜单节点改为原生 `btn-toggle`（`variant:text` / `color:primary` / `rounded:0` /
>   `density:comfortable`），删除全部自定义 CSS；`/ui/v1/page` 直接输出该节点，壳脚本仍只有
>   `withSubnav` 一次前插。上游「L3 子导航组件」诉求已记入
>   `docs/sdui/BUDDING_UPSTREAM_BACKLOG.md` §三。
>   CI Run `46662748925` 全绿；Release run `46663816279` success。
> - **包**：Release run `46663816279`（dispatch head `2426623`，`publish=true`、`release_tag=v0.1.0`）amd64 16,067,033 B `adcd1248…2c55`（测试机 `sha256sum` 一致）。
> - **升级**：`sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0 → `systemctl restart skiff`；前缀 `mauxi352`、`config.toml` 与容器保留；`/healthz` 200，`skiff.css?v=58` 生效。
> - **验收（浏览器 PASS）**：`/sites/web` 菜单为 `v-btn-group v-btn-toggle bud-btn-toggle rounded-0 mb-4`，无 `skiff-l3` 类；四项可见，当前项 `text-primary`；点击配置/日志/模块/状态，URL 与正文正确切换、高亮移动。
> - **访问**：`http://10.10.15.4:18080/mauxi352/login`，用户 `admin`，初始口令文件 `/www/skiff/initial-admin.txt`（口令见文件）。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `46663816279`（dispatch `ref=main`，head `2426623`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-01 14:20 UTC。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`2426623`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 本轮覆盖了上一轮 `46656173782` 的资产，下表只列当前。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,067,033 B | `adcd1248c3df149dacbea7666f0c8d55c87cb655ffc3d85d18c902ef9cdd2c55`（head `2426623`） |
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
