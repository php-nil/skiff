# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-08 23:10 还原后干净首装：上游 budding 1.9.4 同步（当前；包 head `cb328f4`）**
> - 背景：上游 `catalogVersion=1.9.4`（新增 `status` / `badge` 组件与 `redirect.to.replace`；
>   `loop` 自 1.9.3 起弃用），同步主包 / CSS / Pack / 图标并升 `BUDDING_VERSION`。
> - **包**：Release run `48086644923`（dispatch head `cb328f4`，`publish=true`、
>   `release_tag=v0.1.0`）amd64 **16,343,163 B**
>   `f1a167335c22d83b5fda32e595a2572b2398a13f68daa73869c1ef4f229d08c7`（测试机侧车校验 OK）。
> - **安装**：测试机还原（无 `/www/skiff`、无 baseline，Docker 29.7.2 保留）→
>   `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0 →
>   手工补 `allow_insecure_http` / `allow_reduced_sandbox` 与 `[catalog]` → `systemctl start skiff`；
>   前缀 `75ey899r`，`/etc/skiff/config.toml` `a0fefa8b…65ed`。
> - **部署验收**：`/healthz` 200；登录页与壳页引用 `budding-1.9.4.min.{js,css}`、
>   `data-budding-version="1.9.4"`；`accept.sh` **45 PASS / 0 FAIL / 5 SKIP**；
>   28 个菜单页壳页与页面 schema 全 200，8 个插件视图 schema 全 200；
>   5 个 Pack + 图标字体资产 200 且 Pack 均含 `runtimeId`。
> - **补充验证**：Docker Hub 直连超时，改用 `docker.1ms.run` 拉取登记 digest
>   `2cb90d…` 并打 tag，Web 运行环境安装成功（OpenResty 1.31.8.1 running）；
>   新建 `test-budding.local` 静态站返回 200，详情 6 个 tab schema 全 200。
> - **未闭环**：浏览器自动化平台返回 “Browser guest is not ready”，本轮未做真实点按与截图；
>   realm 无 `endpoints` 配置会按设计启动失败，已 `plugin disable`。
> - **访问**：`http://10.10.15.4:18080/75ey899r/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `48086644923`（dispatch `ref=main`，head `cb328f4`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-08 15:05（UTC）左右。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`cb328f4`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 上一轮 head `777d7f2` 的资产已被当前 run 覆盖，历史坐标见 03-DEPLOY_LOG.md。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,343,163 B | `f1a167335c22d83b5fda32e595a2572b2398a13f68daa73869c1ef4f229d08c7`（head `cb328f4`） |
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
