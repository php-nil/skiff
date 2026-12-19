# 验收结论：当前轮与最近两轮（§8）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §8 最近三轮 + 历史轮次台账（其余轮次已精简）（2026-11-16 整理）。

---

## 8. 最近一次验收结论（截至 2026-12-19 22:00：插件熔断半开恢复 + 官方插件 0.1.1 刷新）

**2026-12-19 21:50 就地升级（当前包 head `23b40d5`）：插件熔断半开恢复 + 官方插件 0.1.1 刷新 PASS**

- **CI/Release（通过）**：CI `50491861242` 全绿（首轮 `a63203e` 单测红：`crates/web/tests/main_flow/plugins.rs`
  硬编码 testkit `0.1.0` 断言 → `23b40d5` 同步 `0.1.1`）；Release `50492699311`（head `23b40d5`，
  `publish=true`）success；amd64 `10,197,542 B` /
  `362c25db0afd9f699c43969818896aaf3a6a1eb95e66eca8ac41fec52dae22ac`，测试机 `sha256sum` 一致。
- **部署（通过）**：就地升级 `sh install.sh` exit 0，`config.toml` 保留（`81c5ea95…ef490`）、
  前缀仍 `664qh94g`，二进制 `21,079,952 B`、active、`/healthz` 200；
  `accept.sh --group all --install-exit 0` → **49 PASS / 0 FAIL / 3 SKIP**。
- **商店与插件包（通过）**：镜像刷新 `seq=5`、`generated_at=2026-12-19T00:00:00Z`，8 官方插件
  0.1.1（双架构载荷，key_id `ed73de3e…cd47`）；测试机 `GET /ui/v1/store?scope=plugins&refresh=1`
  → `fresh / seq=5 / total=8`，8 条均 `action=升级`（`0.1.0 → 0.1.1`）；经商店 API
  prepare→confirm 升级 `com.skiff.realm` 成功，`/664qh94g/plugins/com.skiff.realm/schema/main`
  200（1922 B）；其余 7 个同链路升级完成，最终 8 个插件均为 `0.1.1`（为防单源慢，sources 首次
  prepare 超过单轮 60s 等待后在重试轮完成，非功能失败）。
- **熔断与 disable 复验（通过）**：占住 127.0.0.1:10033 写入 realm 转发配置，看门狗 13.6s 连续
  3 次拉起失败进 `error`；释放端口且不改配置，66.3s（60s 冷却 + tick）后自动半开试探恢复
  `running`，转发返回 `SSH-2.0-OpenSSH_…`；收尾还原 `endpoints=[]` 空闲。`skiff plugin disable
  com.skiff.realm` 后 7s 内插件进程消失（`ps` 无残留）、列表 `enabled=false/installed`，
  `enable` 后恢复 `running`。
- **浏览器**：本轮未重跑（平台 Browser guest 未就绪），以实机 Schema / 作业 / CLI 断言补证。
- **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。

**2026-12-18 23:45 就地升级（前一包 head `c06bc5a`）：Web 安装进度页「接口不存在」修复 + 安装态体验优化 PASS**

- **CI/Release（通过）**：首轮 `314a2f6` CI `50325460317` 单测红（`budding.rs` 旧静态入口断言
  仍期望 `install_steps_table(auto_refresh)` 与表格 `source.autoRefresh`）→ 同步断言后提交
  `c06bc5a`；终轮 CI `50327125732` 全绿、Release `50327125890`（head `c06bc5a`，`publish=true`）
  success；amd64 `10,197,523 B` / `8429f8f43d3999c06cd7d3b959054eea6d279c825a2c450045599ade72c228e0`，
  测试机 `sha256sum -c` OK。
- **部署（通过）**：就地升级 `sh install.sh` exit 0，`config.toml` 保留（`81c5ea95…ef490`）、
  前缀仍 `664qh94g`，二进制 `21,084,048 B`、active、`/healthz` 200；
  `accept.sh --group all --pkg-dir … --install-exit 0` → **49 PASS / 0 FAIL / 3 SKIP**。
- **本轮缺陷与修复（通过）**：`web_page.rs::install_steps_table` 向 `list_table` 传了带
  `API_BASE` 的路径，被二次拼接成 `/ui/v1/ui/v1/web/install` 404（页面报「接口不存在」）；
  改为页面根 `source` 每 2s 轮询 `/ui/v1/web/install` + `progress` 进度条 + 本地步骤表
  `items: "${steps}"`，失败/中断/完成提示随数据切换；未安装无记录改为引导卡；失败态步骤本地快照
  并提供「查看任务详情」「重试安装」。
- **实机验证（通过）**：`/ui/v1/web/install` 200；已安装状态页 Schema 无 `/ui/v1/ui/v1` 与
  「接口不存在」；触发 `POST /ui/v1/runtimes/web/rebuild` 后作业运行窗口内抓到 Schema：
  `source.url=/ui/v1/web/install`、`dataPath=data`、`autoRefresh=2000`、进度条 `${progress}`、
  步骤表本地 `${steps}` 且无独立 `source`；作业 1 秒 `succeeded`、容器 active、PHP 容器未受影响。
- **浏览器**：本轮未重跑自动化（上一轮平台 Browser guest 未就绪），以实机 Schema / 作业过渡
  断言补证。
- **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。

**2026-12-18 22:55 还原后干净首装 + 三次出包修复闭环（前一包 head `09d69d3`）：budding 1.9.6 PASS（终态浏览器复测受平台阻塞）**

- **CI/Release（通过）**：三轮 CI 均全绿（`50309620491` / `50314619086` / **`50318865852`**）；
  终轮 Release `50318863494`（head `09d69d3`，`publish=true`）双架构 + publish success；
  amd64 `10,191,965 B` / `35f4d91a…83cc`，测试机 `sha256sum -c` OK。
- **安装（通过）**：还原空机 `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0，
  配置补 `allow_insecure_http` / `allow_reduced_sandbox` 后启动；前缀 `664qh94g`；
  后两轮就地升级 `sh install.sh` exit 0、`config.toml` 逐字节保留
  （`81c5ea95…ef490`）；终轮二进制 `21,067,664 B`、active、`/healthz` 200。
- **部署级（通过）**：`accept.sh --group all --install-exit 0 --password … --now …` →
  **49 PASS / 0 FAIL / 3 SKIP**（SKIP：装后端口占用、`initial-admin.txt` 已删、未开登录限流）。
- **资源与页面（通过）**：budding 1.9.6 主包、6 个 Pack（含新增 `markdown`）、图标 CSS/woff2
  均 200；45 个 `skiff:page` 路由的 Schema 端点 200；`/ui/v1/web/logs` 200
  （`loaded=true`、`reason=nginx 运行环境未安装`）、`/ui/v1/web/modules/build` 200；
  8 个官方插件经商店 API 安装成功（guard/monitor running；realm 缺配置启动失败属预期）。
- **浏览器（部分通过 + 平台阻塞）**：登录 + 概览 PASS（截图 `skiff-overview.jpg`，6 组菜单、
  4 张统计卡、0 console error）；插件市场表格 8 行 PASS（`source` 渲染正常）；Web 日志页
  首测 FAIL（截图 `skiff-web-logs.jpg`：占位符不消失/统计为空）→ 修复 `service`→页面根
  `source` 与表达式 `${data.*}`→顶层键两处根因并两次重发；终态复测被平台
  **Browser guest is not ready / viewport not ready** 阻塞（非页面问题，后续补点按）。
- **本轮缺陷闭环**：① 1.9.4 `Service` 组件不消费 `props.api` → 日志/模块取数失效；
  ② 1.9.5+ 数据域键为顶层（`${loaded}`/`${text}`/`${module}`），旧 `${data.*}` 恒空；
  同步修 `schema_kit::code_from_text` 与 `site_page/overview.rs` 状态卡。
- **未决观察**：`deploy/mirror/` 仍为 2026-12-09 产物，realm 商店包仍是旧 `ui/main.html`
  （无 `schema/main.json`，插件视图 404），需重建镜像刷新；与本次 budding 改动无关。
- **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。

**2026-12-14 就地升级（head `ab80dea`）：升级下载 504 / prepare 假进度 PASS**

- **CI（通过）**：run `49179189157` 全绿（`单测（Linux）`、Clippy、MSRV、冒烟、契约、插件包链路、
  rustfmt、shellcheck、商店清单均 success）。Release run `49179689732`（head `ab80dea`，
  `publish=true`）双架构 + publish success；amd64 `10,136,108 B` / `385f61a6…d3c3`，
  测试机 `sha256sum -c` OK。
- **升级（通过）**：`sh install.sh`（无参数，不改 `config.toml`）exit 0；二进制
  `20,944,784 B`（07:43:49 +0800）；`active`、`/healthz` 200；前缀仍 `g6ddu4yf`。
- **部署级（通过）**：`accept.sh --group all --install-exit 0 --password … --now …` →
  **49 PASS / 0 FAIL / 3 SKIP**（SKIP：装后端口占用、`initial-admin.txt` 已删、未开登录限流）。
- **本轮缺陷 1 已闭环——升级包下载**：修复前 `POST /ui/v1/store/upgrades/0.1.1/download`
  30 s 后 504、审计里没有 `upgrade.download`；修复后同一端点 **0 s 返回 `job_id`**，
  作业 **1 s** 变成 `已完成`，`result` 带 `path/sha256/size/source`，审计
  `upgrade.download ok reason=staged … size=122`。不存在的版本 `9.9.9` → 作业 `failed`、
  `error_class=not_found`、审计 `reason=not_found [not_found] 已验证目录中没有 9.9.9（x86_64）升级条目`。
- **本轮缺陷 2 已闭环——prepare 假进度**：同一双源配置下 prepare **93 s** 完成并 `succeeded`
  （单源时 189 s；修复前同步链路 4m46s）。93 s 的构成：raw 吃满它那 90 s 份额后由 jsDelivr
  接手——多源回退第一次在真机上真的被用到。
- **收尾动作（有意变更配置）**：上一轮 `write_sweep.sh` 把 `[catalog].mirrors` 写成只剩 raw，
  多源回退无从生效；本轮经 `POST /ui/v1/settings/catalog` 写回出厂双源（raw + jsDelivr）并重启，
  审计 `settings.catalog.update ok enabled=true channel=stable mirrors=2 key=builtin`。
- **未决/未做**：浏览器侧未点（本端点 2026-12-09 起没有页面入口，仅内部调用与用例）；
  `/www/sites/<域名>/index` 权限与文档标称不符（见 02-DEPLOY_STATE 未决观察）。
- **访问**：`http://10.10.15.4:18080/g6ddu4yf/login`，用户 `admin`，口令见 `/root/iter/admin-pw.txt`。

> 中间一轮（2026-12-10 05:35，head `5fa366b`：出厂默认启用官方源 + 后台换源 + 上传安装，
> 49/0/3）的完整结论已归档，坐标见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。
>
> 再下一轮（2026-12-09，head `c564575`：商店/文件 UI 修复 + 目录换根与跨 scope 缓存）全文保留：

**2026-12-09 就地升级（head `c564575` / 16,239,590 B / `39f5c4e9…ace9e`）：部署 + 浏览器 PASS**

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
