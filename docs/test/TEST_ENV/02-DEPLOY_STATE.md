# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-01 干净首装（当前；包 head `7719d49`）**
> - 背景：上游 budding 1.8.9 同步（新增 echarts/office/pdf Pack + 完整 dataExp/visibleOn 条件）+ 测试机整体还原。CI Run `46613279795` **全绿**（11/11，含 Linux 单测 155 passed）。Release Run `46614991783` success。commit 链：`799e0da`（产物同步）→ `c4b2355`（断言修）→ `c9d01d1`（fmt）→ `366da6f`（forEach 断言）→ `7719d49`（forEach 最终断言）。
> - **包**：Release run `46614991783`（dispatch head `7719d49`，`publish=true`、`release_tag=v0.1.0`）amd64 16,070,318 B。
> - **干净首装**：测试机直连 GitHub Release 下载 → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0 → `systemctl start skiff` → healthz OK。安装自动建 skiff-plugins/skiff-web(201000) 运行组、自动信任官方发布包公钥（8 插件未自动安装）、Docker 29.7.2 自动就绪。
> - **验收全 PASS**（浏览器 6 步）：① 登录页渲染 ✅；② admin 登录跳概览 ✅；③ 管理壳完整 ✅；④ 控制台零错误 ✅；⑤ budding 1.8.9 资源全部 HTTP 200（10 个：主包 JS/CSS + code/terminal/echarts/office/pdf 5 Pack + 图标 CSS/woff2 + boot.js）✅；⑥ Dashboard/Docker(5 子页)/Sites/Files 多页面导航零控制台错误 ✅。
> - **访问**：`http://10.10.15.4:18080/mauxi352/login`，用户 `admin`，初始口令文件 `/www/skiff/initial-admin.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `46614991783`（dispatch `ref=main`，head `7719d49`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-01 09:25 UTC。本轮为测试机还原后的干净首装，测试机取包路径不变。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`7719d49`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 本轮覆盖了上一轮 `46539250859` 的资产，下表只列当前。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,070,318 B | 见 Release `checksums.txt`（head `7719d49` 构建） |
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
