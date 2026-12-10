# 验收结论：当前轮与最近两轮（§8）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §8 最近三轮 + 历史轮次台账（其余轮次已精简）（2026-11-16 整理）。

---

## 8. 最近一次验收结论（截至 2026-12-10 17:15：出厂默认启用官方源 + 后台换源 + 自己上传插件包）

**2026-12-10 就地升级（当前包 head `5fa366b`）：商店「开箱可用、源可换、包可上传」PASS**

- **CI（通过）**：run `48510021863` 全绿（11 个 job，含新增的上传/换源/预算均分用例）。
  Release run `48510983123`（head `5fa366b`，`publish=true`）双架构 + publish success。
- **出厂默认实测（通过，本轮核心）**：清 `/www/skiff/catalog` 缓存 + 摘掉 `config.toml` 的
  `[catalog]` 段（＝全新安装形态）→ 重启 → 登录 → `GET /ui/v1/store`：
  `state=fresh`、`source=https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror`、
  `total=8`、`seq=4`、`key_configured=true`、`can_install=true`、首屏 **1038 ms**。
  配置文件里**一个 `[catalog]` 键都没有**，用户不需要任何手工配置。
- **后台换源（通过）**：`POST /ui/v1/settings/catalog` 提交 `enabled=true` / `stable` /
  「jsDelivr 尾斜杠 + 同项重复」/ 空公钥 → 200；写盘后
  `mirrors = ["https://cdn.jsdelivr.net/gh/php-nil/skiff@main/deploy/mirror"]`
  （尾斜杠去掉、重复合并），其余根键（`entry_prefix` / `listen` / `tls_enabled` /
  `allow_reduced_sandbox` / `allow_insecure_http`）逐字未变；审计
  `settings.catalog.update ok enabled=true channel=stable mirrors=1 key=builtin`；
  重启 + 清缓存后 `state=fresh` / `source=jsDelivr` / `total=8`——换源真生效。
- **自己上传安装（通过）**：非法包（8 KiB 随机）→ 400 `tar 解析失败`，`.incoming` 不增；
  官方 `com.skiff.testkit`（337,688 B，取自 `deploy/mirror/blobs/sha256/…`）→ 200，
  `from=upload` / `channel=local` / `source=本地上传` / `token_len=24` / 6 条权限；
  `POST /ui/v1/plugins/install/confirm` → 作业 `succeeded` → `skiff plugin list` 见
  `com.skiff.testkit 0.1.0 installed`（验完 `plugin remove` 清掉）。
- **上机暴露的缺陷（已修，本包内含）**：raw.githubusercontent 在该机**偶发静默超时**
  （curl 12 s 无响应），而抓取循环把 10 s 总预算整份交给第一个源 → raw 吃满后
  `deadline` 归零、jsDelivr 一次都没被访问，出厂默认在真实网络里等于只有一个源。
  改为按剩余源数均分（`catalog::mirror_budget`，`cargo` 用例
  `unreachable_first_mirror_still_falls_back_to_next` 钉住）。
- **未复跑**：`accept.sh --group all`（上轮 49 PASS / 0 FAIL / 3 SKIP 的契约本批未改）。
- **访问**：`http://10.10.15.4:18080/wq2kujhi/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。

> 上一轮（2026-12-10 05:35）：插件改商店单通道，发布包不再携带 `.wbpkg`（head `18e94d4`）

**2026-12-10 就地升级（当前包 head `18e94d4` / 10,113,855 B / `eca42534…17e02`）：分发单通道切换 PASS**

- **CI（通过）**：run `48406842741` 全绿（单测、Clippy、MSRV、冒烟、契约、插件包链路、rustfmt、shellcheck、商店清单全部 success）。
- **Release（首轮失败已修）**：run `48405566124` 的 arm64 job 在「打包」步报
  `Exec format error`——`pack-release.sh` 拿目标架构的 `skiff-plugin` 派生公钥，在 x86 runner
  上跑不起来。修复：`release.yml` 先 `cargo build -p skiff-sdk --bin skiff-plugin` 生成宿主工具，
  经 `SKIFF_PUBKEY_TOOL` 传给脚本。重跑 `48407827096` 双架构 + publish 全 success。
- **升级（通过）**：Actions artifact `release-amd64`（12,142,660 B zip）→ 侧车
  `sha256sum -c` OK → `sh install.sh`（**不带参数**，不改 `config.toml`）exit 0；
  服务 `active`、`/healthz` 200；前缀仍 `wq2kujhi`，`/etc/skiff/config.toml`
  `709d259d…ed01ab` 与升级前逐字节相同。
- **部署级（通过）**：`accept.sh --group all --install-exit 0 --password … --now … --pkg-dir …`
  **49 PASS / 0 FAIL / 3 SKIP**（SKIP 为装后端口占用、initial-admin 已删、未开登录限流）。
- **产物结构（通过）**：包内 `official/` **只有** `public-key.txt`（65 B），无任何 `.wbpkg`；
  `official/` 8 个旧包已在升级后手工清理（安装器按设计不删，只 warn + 给清理命令）。
- **TOFU 同源（通过）**：启动日志 `已自动信任官方发布包公钥 key_id=ed73de3e87df8805…`；
  `sha256(公钥)` = `ed73de3e87df8805b952d18e4f1d95329bd34f7ff40865b3cd94fd247343cd47`，
  与商店 8 个 `.wbpkg` 的 `manifest.key_id` 完全一致——种子信任的正是商店包的签名键。
- **商店安装闭环（通过）**：`POST /ui/v1/store/plugins/com.skiff.cron/install` → prepare 作业
  `succeeded`（返回 `signed=true`、`key_id=ed73de3e…`、6 条权限、token）→
  `POST /ui/v1/plugins/install/confirm` → install 作业 `succeeded`、`redirect_to=/{p}/plugins`；
  `skiff plugin list` 显示 `com.skiff.cron 0.1.0 installed`，`/ui/v1/plugins`
  `enabled_count=1`，商店该行 `action=重装`，壳页 `/{p}/plugins` 200。
- **随包同步已消失（通过）**：清空 `official/*.wbpkg` 后 `systemctl restart skiff`，
  `/healthz` 200、插件仍在、启动日志无任何 official/随包相关行——确认「重启不再自动装/升官方插件」。
- **顺带修工具**：`tools/iter.sh fetch` 的 artifact 解析原按 `tr '{' '\n'` 切多行 JSON，
  永远取不到 id（本轮实测「该 run 没有 amd64 产物」），改为 python 解析；`unzip` 缺失时
  回退 `python3 zipfile`（测试机无 unzip）。
- **产品反馈 / 待决策**：全新装机若不配 `[catalog]` 且无网，官方插件无来源（原随包兜底已删）；
  `deploy/mirror/` 的 `channels/`、`schema/` 兼容产物是否随目录入库仍未定。

**2026-12-09 上一轮就地升级（head `c564575` / 16,239,590 B / `39f5c4e9…ace9e`）：部署 + 浏览器 PASS**

- **CI（通过）**：run `48352954816` 全绿（`单测（Linux）`、`Clippy`、`MSRV`、冒烟、契约、插件包链路、rustfmt、shellcheck 均 success）。
- **升级（通过）**：测试机侧车 `sha256sum -c` OK，且与 GitHub Release digest 一致 → 包内 `install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0 → `systemctl start skiff`；服务 `active`、`/healthz` 200；前缀仍 `wq2kujhi`，`config.toml` 保留。
- **部署级（通过）**：`accept.sh --group all --install-exit 0 --now … --pkg-dir …` **49 PASS / 0 FAIL / 3 SKIP**（SKIP 为装后端口占用、initial-admin 已删、未开登录限流）。
- **运行环境端点（通过，CI）**：旧拆分丢失的 `POST /ui/v1/runtimes/{id}/extensions/{key}/{op}`、`/pecl`、`/sites/{domain}/unbind` 已恢复；`sites::ui_runtime_writes_require_csrf_and_permission` 由 404 恢复为预期的 403/200 断言。
- **目录缓存换根 / 跨 scope（通过）**：清 `/www/skiff/catalog/mirrors` 并重启后，`scope=plugins` → `state=fresh`、`seq=4`、8 条；随后 `scope=docker_apps`（不带 refresh）→ `state=cached`、`seq=4`、**total=5**（hello-app、MySQL、Nginx、PostgreSQL、Redis）；再回 `scope=plugins` → 仍 `seq=4`/8 条。修复前旧实现先开插件市场再开 Docker 应用为空、换根后插件页仍显示旧 seq。
- **插件市场（通过，浏览器 + 截图）**：表头 7 列「名称/状态/版本/分类/兼容性/说明/操作」，无空的「提示」列；8 行官方插件均有「安装」；无「内核升级」入口；有数据时不显示目录状态横幅。
- **安装/卸载行操作（通过，浏览器 + 截图）**：点「安装」→ 确认页 → 确认安装后行变为「已安装 · 已启用」并出现「重装 / 卸载」；点「卸载」弹确认框「确认卸载 com.skiff.cron？数据目录会保留。」→ 确定后回到「未安装 / 安装」，提示「插件已卸载」。
- **应用模板（通过，浏览器 + 截图）**：左侧 Docker →「应用模板」，URL `/docker/apps`，5 行（hello-app、MySQL 8.4、Nginx 静态站点、PostgreSQL 16、Redis 7），表头「名称/版本/分类/说明」，无目录状态横幅。
- **文件管理（通过，浏览器 + 截图）**：真实鼠标点击 `nginx/` 后 URL 变为 `/files?path=%2Fwww%2Fnginx`，breadcrumb 更新为「根目录 / www / nginx」，`window.__skiffMarker` 保留（无整页刷新）。
- **console**：以上流程 0 error。
- **产品反馈**：应用模板目前只展示，安装入口仍是「前往 Docker 编排（新建项目）」；`deploy/mirror` 的 `channels/`、`schema/` 兼容产物是否随目录入库见待决策。

**2026-12-09 08:10 就地升级（上一包 head `a16040f` / 16,347,538 B / `dd48ac74…3328`）：realm 页面原生化 + 运行环境实装 PASS**

- **升级（通过）**：测试机侧车 `sha256sum` 一致 → 包内 `install.sh --no-start` exit 0 → `systemctl restart skiff`；服务 `active`、`/healthz` 200；前缀仍 `75ey899r`，就地升级不覆盖 `config.toml`；启动时官方包同步按内容差异重装 realm 0.1.0。
- **部署级（通过）**：`accept.sh` **49 PASS / 0 FAIL / 3 SKIP**（SKIP 为装后端口占用、initial-admin 已删、未开登录限流）。
- **realm 页面（通过，浏览器 + 截图）**：左侧「工具 → Realm 转发」打开后仍在面板壳内，URL 保持 `/{p}/plugins/com.skiff.realm/main`，不再自动追加 `?legacy=1`；页面随面板主题，页头无重复标题，console 0 消息。修复前旧实现整页跳出面板、固定深色。
- **运行环境（通过，浏览器 + 截图）**：经「网站 → 新建运行环境」安装 PHP 8.6.0（`php:8.6.0-fpm-alpine`）：状态自「执行中：拉取镜像」→「运行中」；详情「实测版本：8.6.0」；日志 `fpm is running` / `ready to handle connections`；socket `/www/runtime/php/php-8.6.0/php-fpm.sock` 已生成，容器内 `php -v` 为 8.6.0。
- **realm 转发（通过）**：`endpoints=[{"listen":"127.0.0.1:10022","remote":"127.0.0.1:22"}]` 保持生效，`127.0.0.1:10022` 监听并返回 `SSH-2.0-OpenSSH_10.0p2` banner。
- **产品反馈**：无新增待决策问题；realm 的配置写入仍按设计走宿主 CLI，面板 web 配置表单仍未立项。

---

> 更早轮次（2026-12-05 `5689f25` 及以前）见 [04-ACCEPTANCE/01-ARCHIVE.md](04-ACCEPTANCE/01-ARCHIVE.md)。

## 历史轮次台账（2026-11-16 精简）

> 下表只留「日期 + 版本 + 轮次标题」，每轮完整的逐项断言与实测数字已随本轮整理删除；需要复盘时看当轮 `docs/changes/YYYY-MM-DD.md`、对应提交与 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标。
> 现行口径：只保留最近三轮完整结论（上文），旧轮次不再作为判定依据。

- 2026-11-17 00:06–00:35 `2847580` 资产就地覆盖安装 + 全组验收：Docker 409 语义修正上机确认，0 FAIL（preflight+A 29 PASS、认证 14 PASS、D0 4 PASS）
- 2026-11-16 23:22–23:55 `280345e` 全新安装 + 定向回归：安装/认证/授权/审计通过，0 FAIL（accept.sh preflight+A 32 PASS、B 组 13 PASS）
- 2026-11-15 23:04–23:57 `v0.1.0` 全新安装 + 全量回归：本机可执行批次全部通过
- 2026-11-15 22:33–23:05 `704b890` 站点网络模型验收：八项全部通过
- 2026-11-15 21:12–21:30 `e5df734` 站点网络模型验收：第 1 项失败停手（专用网络与宿主 docker0 网段冲突），第 7 项被动复现通过
- 2026-11-15 15:35–15:52 `3b5c433` Node 端口冲突 / crash-loop 复验：五项全部通过
- 2026-11-15 14:43–14:47 `fb7412d` PHP / Node 站点全链路验收：PHP 与 Node 正常路径通过，第 3 项 Node 端口冲突失败
- 2026-11-15 13:47–14:05 `fb7412d`（镜像源预算/取消还原、Node 健康 20s、现网 `nginx -t` 10s）验收：四项全部通过
- 2026-11-15 12:34–13:10 `d025258`（内核健壮性 C 批：临时单元超时清理 / 审计兜底 / Docker 重启超时与就绪预算 / `nginx -t` 统一通道）验收：第 1、2、4、5 项通过，第 3 项不通过
- 2026-11-15 08:10–08:35 `7946e93`（界面预设/三层配色 + 列表页内弹窗新建）验收：全部通过
- 2026-11-15 01:58–02:18 `7eeb0fd`（文件管理「改属主」请求体类型修复）验收：五项全部通过
- 2026-11-15 01:20–01:35 `194d6a1`（Docker 资源动作与设置保存键分离）验收：第 3 项失败停手
- 2026-11-15 00:39–00:50 `53b06bf`（P0/P1/P2 交互改造 + budding r5 + Web 安装进度持久化）验收：第 2 项失败停手
- 2026-11-14 19:26–19:55 `56e5790`（主题 CSS 变量 + 菜单精简 + Web 服务安装/运维）验收
- 2026-11-14 16:09–16:18 `10deadf`（查询态页内跳转重渲染 + 列表场景空态）验收
- 2026-11-14 14:39–14:47 `008ecff`（budding 1.8.0-r4 + 概览/容器列表精修）验收
- 2026-11-14 08:30–08:33 `16cbe9a`（作业日志路径按 `Accept` 分流）验收
- 2026-11-14 07:46–07:51 `c535343`（budding 1.8.0-r3 三处缺陷修复）验收
- 2026-11-13 21:37–22:05 `91813f1`（budding 1.8.0-r3）验收
- 2026-11-13 20:55–21:06 `1abcf4d` 四项修复验收
- 2026-11-13 20:11–20:20 files 原生页与概览系统状态卡补验（`3d00543`）
- 2026-11-13 19:53–20:00 插件功能页原生化验收（`4da21cd`）
- 2026-11-13 20:15–20:40 转发层 10 s 超时修复与复验（18081 → 18080）
- 2026-11-13 18:55–20:10 compose down 断连诊断 + 商店真实安装链路（镜像站恢复）
- 2026-11-13 18:20–19:00 写操作验收（Docker / Compose / 运行环境 / 商店 / 文件 / Web 页，`b7771c3`）
- 2026-11-13 14:46–16:05 终端 / 审计 / 日志验收（`4c1a1aa`）
- 2026-11-13 09:52–10:00 复验 `281dc9d`（上轮两项不通过）
- 2026-11-13 09:18–09:30 admin 外壳 + 插件标签修复验收（22 页 + 外壳专项，`d06bdab`）
- 2026-11-13 08:17–08:25 budding 迁移页浏览器巡检（22 页，`51914a6`）
- 2026-11-12 15:44–15:58 商店抓取静默丢包超时修复（`7e322a3`）
- 2026-11-11 21:38–21:48 R0 发布面 API 端到端验收（`189d581`，`tools/skiff-server`）
- 2026-11-11 23:03–23:13 R1 撤包 / 吊销 / 审计查询验收（`7d4a9b4`，`tools/skiff-server`）
- 2026-11-11 23:07–23:18 R1 修复复验（`f3b6f89`）
- 2026-11-11 21:20–21:30 宿主 `pure-ftpd` / `fail2ban` 补装与 FTP / fail2ban 用例复验（未重装 Skiff，库/配置未变）
- 2026-11-11 21:10–21:18 测试机快照还原后全量重建验收（形态三）
- 2026-11-12 08:41–08:48 §15 维护路径 + 站点文件 0.1.3 + R2a/b/c/d 发布面（`13a054c`）
- 2026-11-12 09:25–09:41 R2e 分 kind 撤包 + 维护任务失败文案（`87a636e`）
- 2026-11-12 10:31–11:05 商店安装选择器（`085bc18`）
- 2026-11-12 12:47–13:10 SDUI 解耦八条上机回归（`0eeabbe`）
- 2026-11-12 14:58–15:25 商店目录 TTL 与降级（`a988085`）
