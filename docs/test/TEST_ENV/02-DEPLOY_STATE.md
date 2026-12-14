# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-14 07:43 就地升级：包正文多源回退 + 升级下载作业化（当前；包 head `ab80dea`）**
> - **包**：CI run `49179189157` 全绿；Release run `49179689732`（`ref=main`、`publish=true`、
>   `release_tag=v0.1.0`、`skip_plugins=false`）success。
>   amd64 `10,136,108 B`、`sha256=385f61a6…d3c3`，测试机经 `api.github.com` 资产端点下载
>   （200 / 3.58 s）后 `sha256sum -c` OK。
> - **安装**：`sh install.sh`（无参数，不改 `config.toml`）exit 0；二进制 `20,944,784 B`
>   （2026-12-14 07:43:49 +0800）；`active`、`/healthz` 200；前缀仍 **`g6ddu4yf`**；
>   升级前配置 `sha256=3df2daff…cc59e`。
> - **本轮修的两个缺陷（均上机复现）**：① `POST /ui/v1/store/upgrades/{version}/download`
>   同步下载撞 30 s 请求上限 → 504 且审计写不出来；② 商店 prepare 卡 40% 约 4m46s。
>   修法 = 正文多源回退（共享 180 s 总预算按剩余源均分）+ 下载作业化（`upgrade.download`）。
> - **修复后实测**：升级包下载作业 **1 s** 完成（`upgrade.download ok reason=staged … size=122`）；
>   不存在的版本 `9.9.9` → 作业 `failed` / `error_class=not_found` / 审计
>   `reason=not_found`；prepare 在「raw 先、jsDelivr 后」双源下 **93 s**（单源时 189 s，
>   修复前同步 4m46s），安装作业随后 `succeeded`。
> - **配置变动（本轮有意）**：上一轮 `write_sweep.sh` 通过 `POST /ui/v1/settings/catalog`
>   把镜像写成只剩 raw 一条，导致多源回退无从生效；本轮同一端点写回**出厂双源**
>   （raw + jsDelivr）并重启，配置 `sha256=5eab8c14…a06ff1`，审计
>   `settings.catalog.update ok enabled=true channel=stable mirrors=2 key=builtin`。
> - **验收表**：`accept.sh --group all --install-exit 0 --password … --now …` →
>   **49 PASS / 0 FAIL / 3 SKIP**（SKIP：装后端口占用、`initial-admin.txt` 已删、未开登录限流）。
> - **访问**：`http://10.10.15.4:18080/g6ddu4yf/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - **未决观察**：`/www/sites/<域名>/index` 实测 `0755 skiff-web:skiff-web`，与
>   [DEPLOY_TEST/01-PREGATE.md](../DEPLOY_TEST/01-PREGATE.md) §1.1 标称的 `2775 / 0664` 不符；
>   `/www/skiff/plugins/.incoming` 有 1 个 404,488 B 暂存包（成功 prepare 的残留，24h TTL 自清）。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `49179689732`（dispatch `ref=main`，head `ab80dea`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-13T23:4x（UTC）。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向上古提交，与资产构建提交（`ab80dea`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 10,136,108 B | `385f61a6462ce88b2710789fea9b25525bb527fa4922f5339cd82369ec58d3c3`（head `ab80dea`） |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 9,706,698 B | 本轮已构建并覆盖资产，未下载实测（见 Release `checksums.txt`） |

- **取包口径**：开发机 `github.com:443` 不通，测试机直连 `api.github.com/.../releases/assets/<id>`（`Accept: application/octet-stream`）下载；`checksums.txt` 里的其它三个资产名在 tar 包内不存在，校验只认本 tar 行。

### 6.1 镜像侧产物（仓库 `deploy/mirror/`，v2，2026-12-09 更新）

这套产物是**发布侧**，不属于 Release 资产；由开发机 `skiff-server mirror` 生成并 push 到
`php-nil/skiff` 的 `main`，测试机从 raw 地址取数。

| 项 | 值 |
| --- | --- |
| 根地址 | `https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror/skiff.json` |
| 产物目录 | 仓库 `deploy/mirror/`：`skiff.json` + `.sig` + `plugins.json` / `docker-apps.json` / `runtime-images.json` / `kernel-upgrades.json` + `blobs/sha256/*` + `channels/` + `schema/`（共 35 文件） |
| 发布命令 | `SKIFF_SIGNING_KEY=<seed> SKIFF_SERVER_PUBLIC_KEY=<pub> skiff-server mirror --catalog deploy/skiff-server/catalog --schema deploy/skiff-server/schema --out <dist> --channel stable --id skiff-official` |
| 渠道 | `channel=stable`、`seq=4`、`generated_at=2026-12-09T15:00:00Z`（与 `catalog/stable/channel.json` 一致） |
| 签名 | 公钥 `638ea221b2c29b8b470d36a64d977987d54eb882b26e6ce62b799e060fcd5cb4`；`key_id=aff5b80a6f298a48c16195fa9ae9747617378855ef598c54342a6f023bac6243`（= sha256(公钥)）；Ed25519 detached `skiff.json.sig` |
| 组件 | 插件 8（官方，一版一行聚合）/ 应用 5（hello-app + Nginx / MySQL / PostgreSQL / Redis 模板）/ 运行环境 23 / 升级 1；14 个 blob；分类由条目去重收集 |
| 密钥 | 测试期临时 Ed25519；私钥只在开发机仓库外 `%USERPROFILE%\.skiff-secrets\catalog-signing.pem`，仓库与文档不保存 |
| 客户端配置 | 测试机 `/etc/skiff/config.toml` 的 `[catalog]`：`enabled=true`、`channel="stable"`、`mirrors=["<根地址>"]`、`public_key="<公钥>"`；就地升级不改该段 |
