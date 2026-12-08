# 验收结论：当前轮与最近两轮（§8）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §8 最近三轮 + 历史轮次台账（其余轮次已精简）（2026-11-16 整理）。

---

## 8. 最近一次验收结论（截至 2026-12-08 23:10：budding 1.9.4 同步）

**2026-12-08 还原后干净首装（当前包 head `cb328f4` / 16,343,163 B / `f1a16733…08c7`）：budding 1.9.4 PASS（部署级）**

- **前置与安装（通过）**：测试机还原（无 `/www/skiff`、无 baseline，Docker 29.7.2 保留）→ 直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0 → 手工补 `allow_insecure_http` / `allow_reduced_sandbox` / `[catalog]` → `systemctl start skiff`；新前缀 `75ey899r`、`config.toml` `a0fefa8b…65ed`、`/healthz` 200。
- **产物与契约（通过）**：登录页/壳页引用 `budding-1.9.4.min.js|css?v=1.9.4`、`budding-icons-1.9.4.*`、`data-budding-version="1.9.4"`，无 `1.9.1` 残留；主包 1,113,974 B / CSS 592,750 B；5 个 Pack 与图标全部 200，Pack 均含 `runtimeId`；1.9.1 → 1.9.4 导出面（`embed` / `registerPack` / `VERSION`）逐项一致。
- **页面与接口（通过）**：`accept.sh` **45 PASS / 0 FAIL / 5 SKIP**；按 `/ui/v1/menu` 实际 href 逐项请求，28 个壳页 + 站点详情壳页 200；页面 schema（overview / sites / runtimes / web / docker / compose / store / tasks / audit / files / settings）全 200，组件类型均在 1.9.4 catalog 或宿主自定义动作内，`loop` 使用数 0；8 个官方插件视图 schema 全 200。
- **站点与 Web（通过）**：Docker Hub 直连超时，改用 `docker.1ms.run` 拉取登记 digest `2cb90d…` 后，Web 运行环境安装成功（OpenResty 1.31.8.1 running）；新建 `test-budding.local` 静态站返回 200，站点详情 env/domains/config/ssl/backup/logs 六个 tab schema 全 200，访问日志端点 200。
- **插件（通过/受限）**：8 个官方包安装成功；monitor/guard running，其余 installed；realm 无 `endpoints` 配置时按设计立即退出，已 `plugin disable`。
- **修复（通过）**：`accept.sh` B 组仍用旧路由 `/ui/v1/settings`、`/ui/v1/settings/password`，改为 `/ui/v1/settings/security`、`/ui/v1/account/password` 后 B 组 15/15 PASS。
- **未做**：浏览器自动化平台返回 “Browser guest is not ready”，未做真实点按、截图与 console 断言；本轮结论为 HTTP + Schema + 静态契约级，不替代浏览器复核。

**2026-12-05 就地升级（上一包 head `777d7f2` / 16,302,305 B / `51c32cc5…964e`）：商店交互 PASS**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh --no-start` exit 0 → `systemctl restart skiff`；服务 `active`、`/healthz` 200；前缀 `3h33qphq`、`config.toml` 逐字节保留（`e37b056b…85023`）；登录页引用 `?v=67`。
- **商店 Schema（通过）**：`GET /ui/v1/store?scope=plugins&with_schema=true` 含「刷新目录」按钮、「匹配条目」与 `page` 字段；`q=zzzz-nomatch` 出「没有匹配关键字…」+「清除筛选」；`refresh=1` 304 复用缓存；`page=2` 被服务端钳回 1（`pages=1`）。
- **分区入口（通过）**：`scope=docker_apps` 出「前往 Docker 编排（新建项目）」；插件中心三个页签均含「插件商店」，发现页空态出「前往插件商店」。
- **安装链路（通过）**：`POST /ui/v1/store/plugins/com.skiff.cron/install` 返回 `{job_id}` → 准备作业 succeeded（下载并验签）→ `POST /ui/v1/plugins/confirm` → 安装作业 succeeded，`redirect_to=/3h33qphq/plugins/installed`；安装后列表含 `com.skiff.cron`。
- **边界（通过）**：过期令牌 400「安装包已过期，请重新上传或返回商店重新发起」；同一插件并发提交第二次 409。
- **静态资源（通过）**：`/{p}/static/budding/budding-boot.js?v=67` 含 `skiffStoreCancel` / `storeBusy` / `storeEpoch` / `refresh` 透传。
- **未做**：浏览器内真实点按（翻页/取消按钮/弹窗）未逐项人工复核，以上为同源 HTTP + Schema 断言。

**2026-12-05 就地升级（上一包 head `5689f25` / 16,297,654 B / `5a9c265c…0981`）：安装任务化 PASS（部署级）**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh --no-start` exit 0 → `systemctl restart skiff`；服务 `active`、`/healthz` 200；前缀 `3h33qphq`、`config.toml` 逐字节保留（`e37b056b…85023`）。
- **入口（通过）**：`POST /ui/v1/store/plugins/{id}/install` 与 `POST /ui/v1/plugins/confirm` 均返回 `{job_id}`；新增 `GET /ui/v1/plugins/install/{job_id}` 返回 `kind/status/phase/progress/error/result/redirect_to`，仅 `PluginManage` 可读。
- **前端（通过）**：测试机 `budding-boot.js` 已含 `pollPluginJob` 与「已提交安装任务：下载并验签」文案；安装/确认改为提交后轮询，失败展示作业 `error`。
- **路由（通过）**：新轮询与安装入口未登录均返回 401（已注册，未被 404 吞掉）。
- **用例（通过，CI）**：`cargo test` 的 `test` / `plugins` job 覆盖「目录不可用 → 作业失败 + `not_found` 审计 + 无暂存」「确认安装 → 作业成功、插件落库、轮询 `redirect_to`」「轮询 viewer 403」。
- **待人工（未做）**：受凭证安全限制，未由自动化代为登录点按真实安装；浏览器侧首轮点击验证由用户执行。

---

> 更早轮次（2026-12-05 `b8b8d72` 及以前）见 [04-ACCEPTANCE/01-ARCHIVE.md](04-ACCEPTANCE/01-ARCHIVE.md)。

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
