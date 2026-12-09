# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-09 23:55 就地升级：商店/文件/应用模板 UI 修复 + 目录换根与跨 scope 缓存（当前；包 head `c564575`）**
> - **背景**：上一轮浏览器反馈——插件市场无安装/卸载按钮、`/plugins` 命名与 URL 混乱、
>   `/files` 点击名称整页跳转、`/docker/apps` 信息冗余且无应用；另实测发现
>   「先开插件市场再开 Docker 应用为空」与换根后插件页仍显示旧 `seq`。
> - **修复**：budding 1.9.4 行操作 / 展开行迁到节点顶层 `content.rowActions` /
>   `content.expand`；插件市场表格去掉空的「提示」列、安装说明并入「说明」、
>   缓存命中且有数据时不再显示目录状态横幅、已装同版本显示「重装」；Docker
>   二级菜单改名「应用模板」；新增 Nginx / MySQL / PostgreSQL / Redis 4 个
>   Compose 模板（镜像 digest 实测）；目录缓存按组件 `sha256+size` 校验，
>   成功刷新清空其它 scope 的 memo。另修复旧拆分遗留：`installer_prelude` 可见性、
>   运行环境 `extensions/{key}/{op}` / `pecl` / `sites/{domain}/unbind` 三条端点
>   丢失，以及与之相关的 CI 用例。
> - **包**：CI run `48352954816` 全绿、Release run `48354198947`（dispatch head `c564575`，`publish=true`、
>   `release_tag=v0.1.0`）amd64 **16,239,590 B**
>   `39f5c4e92111484a9f4a561fedf0dc069aaad8b152a0fed6ddc31bb2efdace9e`（测试机侧车校验 OK）。
> - **安装**：就地升级 `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start`
>   exit 0 → `systemctl start skiff`；前缀仍 `wq2kujhi`，`/etc/skiff/config.toml` 保留。
> - **部署验收**：`/healthz` 200；`accept.sh --group all --install-exit 0 --now … --pkg-dir …`
>   **49 PASS / 0 FAIL / 3 SKIP**（SKIP 为装后端口占用、initial-admin 已删、未开登录限流）。
> - **目录与页面实测**：清 `/www/skiff/catalog/mirrors` + 重启后，先取
>   `scope=plugins` → `fresh`、`seq=4`、8 条；再取 `scope=docker_apps`（无 refresh）
>   → `cached`、`seq=4`、**5 条应用**；回取 plugins 仍 `seq=4` / 8 条。浏览器实测：
>   插件市场 7 列（无「提示」）/ 8 行 / 有「安装」，无「内核升级」；「应用模板」
>   5 行、无目录状态横幅；文件管理真实点击 `nginx/` → `/files?path=%2Fwww%2Fnginx`
>   且 `window.__skiffMarker` 保留（无整页刷新）；安装「计划任务」后行显示
>   「重装 / 卸载」，卸载确认后回到「安装」并提示「插件已卸载」；console 0 error。
> - **访问**：`http://10.10.15.4:18080/wq2kujhi/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `48354198947`（dispatch `ref=main`，head `c564575`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-09（UTC 16:5x）左右。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`c564575`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 上一轮 head `a9a2b95` 的资产已被当前 run 覆盖，历史坐标见 03-DEPLOY_LOG.md。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,239,590 B | `39f5c4e92111484a9f4a561fedf0dc069aaad8b152a0fed6ddc31bb2efdace9e`（head `c564575`） |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 本轮已构建并覆盖资产，未下载实测 | 见 Release `checksums.txt` |

- **下载与核对**：测试机 `curl -L --retry -C -` 直连 GitHub Release → 侧车 `sha256sum -c` → 包内 `checksums.txt` 复核（本轮侧车 OK）。GitHub 下载偶发连接重置，续传循环 6 次内成功。
- **Release 触发方式**：开发机用 git credential manager 取 token 后 `POST .../actions/workflows/release.yml/dispatches`（`version=0.1.0`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`）。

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
