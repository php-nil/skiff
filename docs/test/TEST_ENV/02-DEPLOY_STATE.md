# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-05 就地升级：插件安装改为两段式任务（当前；包 head `5689f25`）**
> - 背景：`POST /ui/v1/store/plugins/{id}/install` 与 `POST /ui/v1/plugins/confirm`
>   不再同步阻塞，改为提交 `plugin.prepare` / `plugin.install` 作业并立即返回 `{job_id}`；
>   新增 `GET /ui/v1/plugins/install/{job_id}` 轮询状态/阶段/失败原因；页面改为
>   「提交 → 轮询 → 确认页/成功提示」。
> - **包**：Release run `47443401550`（dispatch head `5689f25`，`publish=true`、`release_tag=v0.1.0`）
>   amd64 **16,297,654 B** `5a9c265cd96489bffe57befa5bf087f8acc32bbc479e10d69823a58d9b790981`（测试机侧车校验 OK）。
> - **升级**：`sh install.sh --no-start` exit 0 → active；前缀 `3h33qphq`、`/etc/skiff/config.toml`
>   逐字节保留（`e37b056b…85023`）；`/healthz` 200。
> - **部署验收**：服务 `active`、`/healthz` 200；测试机 `budding-boot.js` 已含
>   `pollPluginJob` 与「已提交安装任务：下载并验签」文案；`GET /ui/v1/plugins/install/{job_id}`
>   与 `POST /ui/v1/store/plugins/{id}/install` 未登录均 401（路由已注册）。
>   CI `test` / `plugins` 已覆盖准备失败作业、确认安装成功作业与轮询权限用例。
> - **访问**：`http://10.10.15.4:18080/3h33qphq/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`（沿用）。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `47443401550`（dispatch `ref=main`，head `5689f25`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-04 23:20（UTC）左右。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`5689f25`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 上一轮 head `b8b8d72` 的资产已被当前 run 覆盖，历史坐标见 03-DEPLOY_LOG.md。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,297,654 B | `5a9c265cd96489bffe57befa5bf087f8acc32bbc479e10d69823a58d9b790981`（head `5689f25`） |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 本轮已构建并覆盖资产，未下载实测 | 见 Release `checksums.txt` |

- **下载与核对**：测试机 `curl -L --retry -C -` 直连 GitHub Release → 侧车 `sha256sum -c` → 包内 `checksums.txt` 复核（本轮侧车 OK）。GitHub 下载偶发连接重置，续传循环 6 次内成功。
- **Release 触发方式**：开发机用 git credential manager 取 token 后 `POST .../actions/workflows/release.yml/dispatches`（`version=0.1.0`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`）。

### 6.1 镜像侧产物（仓库 `deploy/mirror/`，v2，2026-12-04）

这套产物是**发布侧**，不属于 Release 资产；由开发机 `skiff-server mirror` 生成并 push 到
`php-nil/skiff` 的 `main`，测试机从 raw 地址取数。

| 项 | 值 |
| --- | --- |
| 根地址 | `https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror/skiff.json` |
| 产物目录 | 仓库 `deploy/mirror/`：`skiff.json` + `.sig` + `plugins.json` / `docker-apps.json` / `runtime-images.json` / `kernel-upgrades.json` + `blobs/sha256/*` |
| 发布命令 | `SKIFF_SIGNING_KEY=<seed> SKIFF_SERVER_PUBLIC_KEY=<pub> skiff-server mirror --catalog deploy/skiff-server/catalog --schema deploy/skiff-server/schema --out <dist> --channel stable --id skiff-official` |
| 渠道 | `channel=stable`、`seq=3`、`generated_at=2026-12-04T12:00:00Z`（与 `catalog/stable/channel.json` 一致） |
| 签名 | 公钥 `638ea221b2c29b8b470d36a64d977987d54eb882b26e6ce62b799e060fcd5cb4`；`key_id=aff5b80a6f298a48c16195fa9ae9747617378855ef598c54342a6f023bac6243`（= sha256(公钥)）；Ed25519 detached `skiff.json.sig` |
| 组件 | 插件 8（官方，一版一行聚合）/ 应用 1 / 运行环境 23 / 升级 1；`deploy/mirror` 10 个 blob；分类由条目去重收集 |
| 密钥 | 测试期临时 Ed25519；私钥只在开发机仓库外 `%USERPROFILE%\.skiff-secrets\catalog-signing.pem`，仓库与文档不保存 |
| 客户端配置 | 测试机 `/etc/skiff/config.toml` 的 `[catalog]`：`enabled=true`、`channel="stable"`、`mirrors=["<根地址>"]`、`public_key="<公钥>"`；就地升级不改该段 |
