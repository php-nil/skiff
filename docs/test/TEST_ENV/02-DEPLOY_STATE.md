# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-09 08:10 就地升级：realm 功能页改为随包 Schema 原生渲染（当前；包 head `a16040f`）**
> - 背景：realm 是唯一没有声明 `ui/schema` 的官方插件；从菜单打开时壳页请求
>   schema 得到 404，自动整页跳 `?legacy=1` 旧 iframe 工作台，表现为跳出面板、
>   页面固定深色、页头标题重复。
> - **修复**：新增 `plugins/realm/ui/schema/main.json`（无 `data` 源的静态说明页：
>   配置 / 状态排障 / 数据面三张卡），manifest 的 `[[menu]]` 声明
>   `schema = "main.json"`；`ui/main.html` 保留为显式 legacy 兜底；官方包回归
>   补入 realm 并断言 `main` 视图必须声明 schema。
> - **包**：Release run `48191935856`（dispatch head `a16040f`，`publish=true`、
>   `release_tag=v0.1.0`）amd64 **16,347,538 B**
>   `dd48ac74b7c650e5e1fb12a1f3034ca9507308f73cec55b3bb08ffab0b623328`（测试机侧车校验 OK）。
> - **安装**：就地升级 `sh install.sh --no-start` exit 0 → `systemctl restart skiff`；
>   前缀仍 `75ey899r`，`/etc/skiff/config.toml` 保留；启动时官方包同步按内容差异
>   重装 realm 0.1.0，新 schema 随包落盘。
> - **部署验收**：`/healthz` 200；`accept.sh` **49 PASS / 0 FAIL / 3 SKIP**。
> - **浏览器实测（真实浏览器 + 截图）**：左侧「工具 → Realm 转发」进入，URL 保持
>   `/{p}/plugins/com.skiff.realm/main`（不再自动追加 `?legacy=1`），页面在壳内
>   原生渲染并跟随面板主题，console 0 消息；「网站 → 运行环境」保留 PHP 8.6.0
>   （状态运行中），详情「实测版本：8.6.0」，日志含 fpm running / ready to handle
>   connections。
> - **访问**：`http://10.10.15.4:18080/75ey899r/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `48191935856`（dispatch `ref=main`，head `a16040f`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-09（UTC 2026-12-09 00:0x）左右。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`a16040f`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 上一轮 head `4e6a6f3` 的资产已被当前 run 覆盖，历史坐标见 03-DEPLOY_LOG.md。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 16,347,538 B | `dd48ac74b7c650e5e1fb12a1f3034ca9507308f73cec55b3bb08ffab0b623328`（head `a16040f`） |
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
