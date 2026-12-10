# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-10 17:15 就地升级：出厂默认启用官方源 + 后台换源 + 自己上传插件包（当前；包 head `5fa366b`）**
> - **包**：CI run `48510021863` 全绿、Release run `48510983123`（head `5fa366b`，`publish=true`）。
>   amd64 取包 `sha256sum -c` = OK。
> - **安装**：`sh install.sh`（无参数，不改 `config.toml`）exit 0 → `systemctl restart skiff`。
> - **出厂默认实测（核心需求）**：把 `/etc/skiff/config.toml` 的 `[catalog]` 段摘掉（＝全新安装
>   的配置文件形态）+ 清 `/www/skiff/catalog` 缓存 → 重启 → 登录后打开商店：
>   `state=fresh`、`source=https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror`、
>   `total=8`、`key_configured=true`、`can_install=true`、`seq=4`，**首屏 1038 ms**。
>   配置里一个 `[catalog]` 键都没写——出厂即用，无需手改。
> - **后台换源实测**：`POST /ui/v1/settings/catalog` 提交「jsDelivr + 尾斜杠 + 重复项」→ 200，
>   写盘后 `mirrors = ["https://cdn.jsdelivr.net/gh/php-nil/skiff@main/deploy/mirror"]`
>   （尾斜杠去掉、重复合并为 1 条），配置里其余根键（`entry_prefix` / `listen` / `tls_enabled` /
>   `allow_reduced_sandbox` / `allow_insecure_http`）逐字未变，审计 `settings.catalog.update ok
>   enabled=true channel=stable mirrors=1 key=builtin`；重启 + 清缓存后 `state=fresh`、
>   `source=jsDelivr`、`total=8`——换的源真的生效。
> - **自己上传安装实测**：`POST /ui/v1/plugins/install/upload`（裸字节）
>   - 非法包（8 KiB 随机字节）→ 400 `tar 解析失败: Unknown frame descriptor`，
>     `.incoming` 文件数不变（不留暂存）；
>   - 官方 `com.skiff.testkit` 包（337,688 B，取自 `deploy/mirror/blobs/sha256/…`）→ 200，
>     `id=com.skiff.testkit version=0.1.0 from=upload channel=local source=本地上传 token_len=24`，
>     `permissions` 为 manifest 声明的 6 条；
>   - `POST /ui/v1/plugins/install/confirm` → 作业 `job-1796894133-10b4b650` `succeeded`，
>     `skiff plugin list` 出现 `com.skiff.testkit 0.1.0 installed`（验完已 `plugin remove` 清掉）。
> - **上机暴露并修复的缺陷**：raw.githubusercontent 在本机**偶发静默超时**（curl 实测 12 s 无响应），
>   而抓取循环把 10 s 总预算**整份交给第一个源**，raw 吃满后 `deadline` 归零、jsDelivr 一次都没被访问
>   → 出厂默认在真实网络里等于只有一个源。已改为按剩余源数均分（`catalog::mirror_budget`），
>   随本轮包上线（head `dfd9936`/`5fa366b`）。
> - **验收表**：本轮只做了针对性端到端（上述四项 + `/healthz` 200 + 登录），未重跑
>   `accept.sh --group all`（上一轮 49 PASS / 0 FAIL / 3 SKIP 的契约未变）。
> - **访问**：`http://10.10.15.4:18080/wq2kujhi/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。
> - **配置现状**：`/etc/skiff/config.toml` 无 `[catalog]` 段（出厂形态），其余键与上轮逐字相同。
>
> **2026-12-10 05:35 就地升级：插件改为商店单通道，发布包不再携带 `.wbpkg`（包 head `18e94d4`）**
> - **背景**：官方插件此前被发两遍——CI 用发布私钥打 8 个 `.wbpkg` 塞进安装包 `official/`，
>   本地另打一份提交进 `deploy/skiff-server/catalog/assets/official/` 供商店用。同一批源码
>   两条签名链、两处版本升级，安装包一半体积（6.1 MB）是插件二进制。
> - **改动**：删 `crates/plugin/src/official.rs`（`sync_official_plugins`）与 `bootstrap` 启动期
>   随包同步；`skiff-plugin` 新增 `pubkey` 子命令；`pack-release.sh` 只派生
>   `official/public-key.txt`、缺私钥时**不带公钥**（不用临时身份占位，避免 TOFU 钉错
>   key_id）；`install.sh` 只复制公钥并提示历史 `.wbpkg` 残留；`release.yml` 自检反转为
>   「`official/` 不得含 `.wbpkg`」。
> - **包**：CI run `48406842741` 全绿、Release run `48407827096`（dispatch head `18e94d4`，
>   `publish=true`、`release_tag=v0.1.0`，双架构 + publish success）amd64 **10,113,855 B**
>   `eca42534757f55f5bdd6fbbf7da7ad7a8762c193b8796260e3fff094c2a17e02`（比上轮小 6,125,735 B）。
> - **首轮失败已修**：run `48405566124` 的 arm64 job 在「打包」步 `Exec format error`——
>   `pack-release.sh` 用目标架构的 `skiff-plugin` 派生公钥，在 x86 runner 上跑不起来；
>   现由 `release.yml` 先构建宿主工具、经 `SKIFF_PUBKEY_TOOL` 传入。
> - **安装**：就地升级 `sh install.sh`（不带参数 → 不改 `config.toml`）exit 0 →
>   `systemctl restart skiff`；前缀仍 `wq2kujhi`，`/etc/skiff/config.toml`
>   `709d259d…ed01ab` 与升级前逐字节相同。
> - **部署验收**：`/healthz` 200；`accept.sh --group all --install-exit 0 --password … --now …`
>   **49 PASS / 0 FAIL / 3 SKIP**（SKIP 为装后端口占用、initial-admin 已删、未开登录限流）。
> - **单通道闭环实测**：`official/` 只有 `public-key.txt`；启动日志
>   `已自动信任官方发布包公钥 key_id=ed73de3e87df8805…`，该指纹与商店 8 个包的
>   `manifest.key_id` **完全一致**（`sha256(公钥)` 复核过）；经面板商店
>   `POST /ui/v1/store/plugins/com.skiff.cron/install`（prepare）→
>   `POST /ui/v1/plugins/install/confirm`（confirm）两段作业均 `succeeded`，
>   `skiff plugin list` 显示 `com.skiff.cron 0.1.0 installed`，重启后仍在。
> - **残留清理**：升级后 `/www/skiff/official/` 留着上一轮的 8 个 `.wbpkg`（安装器按设计
>   **不删**，只 warn 并给清理命令）；手工 `rm -f` 后目只剩 `public-key.txt`，重启
>   `/healthz` 200、插件仍在、无任何随包同步日志——确认「重启不再自动装/升官方插件」。
> - **访问**：`http://10.10.15.4:18080/wq2kujhi/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `48407827096`（dispatch `ref=main`，head `18e94d4`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-10（UTC 21:2x）左右。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向 `ef7058b2cdc622f300cdc97c4466e482d105740c`，与资产构建提交（`18e94d4`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。
- 上一轮 head `c564575` 的资产已被当前 run 覆盖，历史坐标见 03-DEPLOY_LOG.md。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 10,113,855 B | `eca42534757f55f5bdd6fbbf7da7ad7a8762c193b8796260e3fff094c2a17e02`（head `18e94d4`） |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 本轮已构建并覆盖资产，未下载实测 | 见 Release `checksums.txt` |

- **包长对比**：16,239,590 B（head `c564575`，带 8 个 `.wbpkg`）→ 10,113,855 B（head `18e94d4`，只带 `public-key.txt`），减 6,125,735 B。
- **下载与核对**：本轮走 Actions artifact（`release-amd64`，12,142,660 B zip）到测试机，`sha256sum -c` 侧车 OK；`official/` 内只有 `public-key.txt`（65 B），无 `.wbpkg`。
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
