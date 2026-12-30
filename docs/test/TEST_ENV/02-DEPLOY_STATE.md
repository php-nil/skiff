# 当前部署与 Release 资产（§5 当前轮 + §6）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §5 当前生效一轮 + §6，历史轮次已压成 03-DEPLOY_LOG.md 的坐标表（2026-11-16 整理）。

---

## 5. 当前部署

> **2026-12-30 21:40 还原后干净首装 + budding 1.9.21 同步（当前；包 head `1e5e136`）**
> - **包**：CI `52758925029` 全绿（head `1e5e136`）/ Release `52759800678`（`ref=main`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`，success；资产覆盖于 2026-12-30T13:34:50Z）；amd64 `10,292,062 B`、`sha256=1125e6afd81090a86178e31bb0245d10d47a53b33c4054d9971e14e53dc8a3ce`（开发机经 GitHub API asset 下载后 scp 到测试机，`sha256sum -c` OK）。
> - **安装**：2026-12-30 21:40 还原后干净首装 `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0，新前缀 **`w493qsmh`**，配置追加 `allow_insecure_http` / `allow_reduced_sandbox` / `[catalog].mirrors=[jsDelivr, raw]`（`sha256=abeb2e460ba1bd5753244b6b639ea97a21cf7a3e2269de6b6792074477f4083a`），`systemctl start skiff` active、`/healthz` 200，二进制 `21,305,232 B`（2026-12-30 21:40:31 +0800）；`accept.sh --group all --install-exit 0 --pkg-dir … --now …` → **50 PASS / 0 FAIL / 2 SKIP**。
> - **本轮改动**：budding `1.9.11 → 1.9.21`（主包 `1,284,607 B` / CSS `639,714 B` / 图标 `4,867 B` + woff2 `4,108 B` / 6 个 Pack；1.9.12 呈现壳改由 basic 组装配，1.9.17 `tree-select`，1.9.18–1.9.19 `repeater` + `minItems`/`maxItems`，1.9.20 移除 `empty-state` 改 `result`，1.9.21 `outlet` 默认 `keepAlive: true`）；壳页 `outlet` 显式 `keepAlive: false` 保持切回页面重新取数，`SHELL_VERSION 74 → 75`；仓内无 `empty-state` / `loop` / `service` 残留；详见 `docs/changes/2026-12-30.md`。
> - **实机验证**：主包/CSS/图标/6 个 Pack 均 200 且版本名 `1.9.21`，壳页含 `v=75`；`GET /ui/v1/store?scope=plugins&refresh=1` → `seq=6 / total=8` 全 `0.1.2`，8 个官方插件经 prepare→confirm 装齐；`/ui/v1/session` 与 `/ui/v1/routes` 200。
> - **浏览器**：本机 headless Chromium + CDP 真实鼠标/键盘事件：登录/概览、网站列表与新建弹窗（`站点类型` 下拉 3 项）、Web 日志、审计表（6 行）、testkit 自检表（7 行）与 `RPC · ping` + `pong` 图层、计划任务动态表与新建弹窗、防火墙协议下拉 3 项、插件中心/市场（8×`0.1.2`）、文件列表，10 组流程零 console error / 零失败请求；另专项验证 SPA 切到 Docker「容器」再回「网站列表」重新请求 `/ui/v1/page?path=%2Fsites`（`keepAlive: false` 生效、整页不刷新）与配额校验 toast（`.v-snackbar__content` 正常渲染）；截图在 `.workbuddy/screens-1.9.21/`（临时目录，不入库）。
> - **访问**：`http://10.10.15.4:18080/w493qsmh/login`，用户 `admin`，口令见测试机 `/root/iter/admin-pw.txt`。
>
> **2026-12-23 22:52 还原后干净首装 + budding 1.9.11 同步（`data.items` 迁移 / 插件 0.1.2）+ 壳页 RPC 图层修复（前一轮；终包 head `e83189c`）**
> - **包**：首轮 `1e03c62` CI `51346562614` 全绿 / Release `51346610355`（`ref=main`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`，success）；浏览器实测发现 testkit ping 探针抛 `reading 'path'` 后补修 `e83189c`（`budding-boot.js` openLayer 补 `node.path` + `SHELL_VERSION 74`）→ 终轮 **CI `51358295287` 全绿 / Release `51358296941` success**；终包 amd64 `10,235,149 B`、`sha256=23904c9b706a8404e3f217e74d0c993790dbb56d48685e0340316e67f64af482`（开发机经 GitHub API asset 下载后 scp 到测试机，`sha256sum -c` OK；本轮测试机直连 GitHub 与 raw 仅约 8–11 KB/s）。
> - **安装**：2026-12-23 22:03 还原后干净首装 `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0，新前缀 **`zxt7vf9v`**，`accept.sh --group all` → **50 PASS / 0 FAIL / 2 SKIP**；22:52 终包 `sh install.sh` 就地升级 exit 0，前缀仍 `zxt7vf9v`，配置保留（`sha256=a7dcdfd1…5983`），二进制 `21,170,064 B`（2026-12-23 22:52:30 +0800）、active、`/healthz` 200，`accept.sh --group all --install-exit 0 --password …` → **49 PASS / 0 FAIL / 3 SKIP**。
> - **本轮改动**：① budding `1.9.6 → 1.9.11`（主包 1,191,991 B / CSS 614,698 B / 图标 4,867 B + woff2 4,108 B / 6 个 Pack；1.9.11 移除 `loop`/`service`，仓内无残留）；② 1.9.7 破坏性迁移：宿主 `schema_kit`、`runtimes/site/config/backup/web_page`、`_file-row.json` 与 12 份插件 Schema 全部由 `props.items` 迁到 `data.items`（表达式走 `dataExp.items`），`skiff-pkgfmt` 白名单新增 `data`/`dataExp` 并拒收旧写法；③ 官方插件 `0.1.1 → 0.1.2`，catalog `seq=6`，`deploy/mirror/` 14 个 blob 重签刷新（`skiff-server check --require-signature` 通过）；④ 壳页 `showRpcResult` 的 `openLayer` 补 `{ scope, node }` 上下文；详见 `docs/changes/2026-12-23.md`。
> - **实机验证**：商店 `GET /ui/v1/store?scope=plugins&refresh=1` → `seq=6 / total=8` 全 `0.1.2`；8 个官方插件经 prepare→confirm 全部安装成功（guard/monitor/realm running）；宿主 27 个 `skiff:page`/静态 Schema 与 17 个插件视图 Schema 全 200 且 0 条旧 `props.items`/`loop`/`service`；测试机原 `raw` 慢流导致 ftp 包超时，显式配置 `[catalog].mirrors = [jsDelivr, raw]` 后装齐（仅本机网络适配，默认顺序不变）。
> - **浏览器**：平台 `browser_use` 子代理返回 `Browser guest is not ready`（阻塞，不继续重试）；改用本机 headless Chromium + CDP 模拟登录/页面切换/弹窗/下拉/插件探针，9 组流程零 console error、零失败请求；截图（`.workbuddy/screens/` 临时目录，不入库）核对概览、网站新建弹窗与站点类型 3 选项、审计表 6 行、testkit 自检表与 `RPC · ping` + `pong` 图层、计划任务动态表、防火墙协议 3 选项、插件市场 8×`0.1.2`、文件列表均正常。
> - **访问**：`http://10.10.15.4:18080/zxt7vf9v/login`，用户 `admin`，口令见测试机 `/root/iter/admin-pw.txt`。
>
> **2026-12-20 14:53 就地升级：PHP 配置文件直编（www.conf 改 SIGUSR2 热重载，php.ini/conf.d 保留重启）+ 统一原地写（前一轮；包 head `ddbfb39`）**
> - **包**：CI `50592296642` 全绿，Release `50592296642`（`ref=main`、`publish=true`、
>   `release_tag=v0.1.0`、`skip_plugins=false`，success）；amd64 `9,813,878 B` tar.gz、
>   `sha256=b62eefb098c7ba678215eea7586af77e6fd8bc25dcbe32594ee61e83a690f02c`
>   （测试机直连 Release artifacts 下载，`sha256sum -c` OK）。
> - **安装**：就地升级 `sh install.sh` exit 0；前缀仍 **`664qh94g`**；二进制 `21,101,328 B`
>   （2026-12-20 14:53:22 +0800）、active、`/healthz` 200；`accept.sh --group all
>   --install-exit 0 --pkg-dir … --now …` → **34 PASS / 0 FAIL / 3 SKIP**。
> - **本轮改动**：`save_php_config_file` 按文件类型分流生效方式——`www.conf`（FPM 池级）
>   由整容器 Restart 改为 `docker_runtime_reload`（SIGUSR2，与「PHP 参数」表单同口径）；
>   `php.ini` / `conf.d/*.ini` 保留 Restart（主配置/扩展加载发生在进程启动期）；统一改用
>   `write_in_place` 原地写（单文件 bind mount rename 换 inode 后容器读不到新内容——
>   见 12-19 修复的同类问题）；新增 `PhpConfigEffect { Reload, Restart }` 枚举，handler
>   成功文案动态切换「已热重载生效」 vs 「已重启」。详见 `docs/changes/2026-12-20.md`。
> - **实机验证（www.conf 热重载专项）**：`www.conf` 宿主 `inode=4325560`、容器内同 inode
>   且内容 `pm.max_children=26`。`python truncate+write` 原地改为 27 → **宿主 inode 仍
>   4325560**（原地写保留 ✓）→ **容器 inode 仍 4325560**（挂载稳定 ✓）→ **容器内容立读
>   27** ✓。`kill -USR2 1` → **master PID 1 不变**（容器不重启 ✓）→ workers 从
>   13/14/15 换新（热重载成功 ✓）。中途误用过 `sed -i`（rename-based）导致 inode 换
>   4325521→4325560、容器 bind mount 断链仍读旧值 20（完美复现 12-19 场景），验证了
>   原地写是必需的。`www.conf` 已恢复原值 `pm.max_children=20`。
> - **浏览器**：本轮未重跑（平台 Browser guest 未就绪），以实机 inode/进程/内容断言补证。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机 `/root/iter/admin-pw.txt`。
>
> **2026-12-20 00:08 就地升级：nginx 主配置/性能参数保存改 reload 优先 + 运行环境状态写回幂等（前一轮；包 head `c1b841e`）**
> - **包**：CI `50506799671` 全绿，Release `50507709351`（`ref=main`、`publish=true`、
>   `release_tag=v0.1.0`、`skip_plugins=false`，success）；amd64 `10,199,849 B`、
>   `sha256=3b7ad85dd70b46c9f486b8ec505bc09f476376fe30a2cb625aa8de1a228dd2a9`
>   （测试机直连 Release 下载，`sha256sum -c` OK）。
> - **安装**：就地升级 `sh install.sh` exit 0；前缀仍 **`664qh94g`**；二进制 `21,092,240 B`
>   （2026-12-20 00:07:54 +0800）、active、`/healthz` 200；`accept.sh --group all
>   --pkg-dir … --install-exit 0 --password … --now …` → **49 PASS / 0 FAIL / 3 SKIP**。
> - **本轮改动**：① `apply_nginx_main`（Web 主配置与性能参数保存）由整容器 restart 改为
>   reload 优先（worker PID 换代自证，失败/未换代才回退重启，失败回滚原主配置），
>   候选校验/落盘/激活全程持有 `nginx_write_lock`；② 改运行环境端口重写 vhost 改走
>   `activate_nginx()`；③ `set_runtime_status` 状态未变化时不写库，不再每次读页面刷新
>   `updated_at`。详见 `docs/changes/2026-12-19.md`。
> - **实机验证**：静态站点 `nginx-hotreload.test`（集群 host 网络 80）依次保存性能参数
>   （keepalive_timeout 65→66）、主配置原样保存、恢复性能参数：三次接口均在 0.176–0.194s
>   返回 200 并提示「已保存并通过 nginx -t，随后重载」/「主配置已通过 nginx -t 并重载」；
>   100ms 采样 11 次全 200；容器 `StartedAt=2026-12-18T15:39:56.867953395Z`、PID1 13230
>   前后不变，worker `603 604 605 606` → `705 706 707 708` 换代；连续两次
>   `GET /ui/v1/runtimes` 的 `updated_at` 均为 `2026-12-19T15:40:19Z`（未漂移）；
>   测试站点已删除、`sites` 表 0 行。
> - **浏览器**：本轮未重跑（平台 Browser guest 未就绪），以实机 HTTP / 容器 / 进程断言补证。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机 `/root/iter/admin-pw.txt`。
>
> **2026-12-19 23:12 就地升级：PHP 参数保存热重载 + 单文件 bind mount 原地写修复（前一轮；包 head `3f1469c`）**
> - **包**：首轮 `d91055a`（热重载 + 体积目标修订）CI `50497566874` 全绿、Release
>   `50498325772` success，amd64 `10,199,915 B`、`sha256=4a7d1616…65ac`；上机实测发现
>   单文件 bind mount 旧 inode 问题（host 320M、容器内仍 256M）后补修 `3f1469c`
>   （`WriteMode::ReplaceInPlace`），CI `50501208452` 全绿、Release `50501819548`
>   （`ref=main`、`publish=true`、`release_tag=v0.1.0`、`skip_plugins=false`，success）；
>   终包 amd64 `10,199,571 B`、
>   `sha256=f8b4a557bddf6c076c0de344c72de781af810a0d7b3c03a02b5ccdcf2724a998`
>   （测试机直连 Release 下载，`sha256sum` 一致，速度明显快于开发机代理）。
> - **安装**：就地升级 `sh install.sh` exit 0；前缀仍 **`664qh94g`**；二进制 `21,092,240 B`
>   （2026-12-19 23:12:27 +0800）、active、`/healthz` 200；`accept.sh --group all
>   --pkg-dir … --install-exit 0 --password … --now …` → **49 PASS / 0 FAIL / 3 SKIP**。
>   测试机为清掉 r5 测试遗留的错位挂载，将 `skiff-php-php-8.5.13` 重启过一次（重新解析
>   宿主 inode）。
> - **本轮改动**：① PHP 参数保存从整容器 `docker restart` 改为
>   `POST /containers/{id}/kill?signal=SIGUSR2`（新增 `Verb::Reload` / `containers.reload`，
>   固定信号、仅 PHP-FPM 热重载）；② 修复热重载不生效：`www.conf` 是单文件 bind mount，
>   原子 rename 换 inode 后容器仍指向旧 inode，`skiff-fs` 新增
>   `WriteMode::ReplaceInPlace`、`AdminFs::write_in_place`，保存与回滚均原地写；
>   ③ 二进制体积目标按实测修订为 ≤22MB ELF / ≤11MB tar.gz。详见 `docs/changes/2026-12-19.md`。
> - **实机验证**：PHP 站点 `php-hotreload.test` 将 `memory_limit` 从 `256M` 保存为 `320M`：
>   保存 0.112s 返回「PHP 配置已保存并热重载生效」，101 次采样全 200（256M×13 → 320M×88），
>   容器 `StartedAt=2026-12-19T15:12:31.283822822Z`、PID1 22236 不变，worker 22281-22283 →
>   22417-22419 轮换；宿主与 `docker exec` 容器内 `www.conf` 同为 320M。还原 `256M` 后双端
>   均 256M，宿主 inode 保持 `4325521`；测试站点已删除、`/www/sites` 为空。
> - **浏览器**：本轮未重跑（平台 Browser guest 未就绪），以实机 HTTP / 容器 / 进程断言补证。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机 `/root/iter/admin-pw.txt`。
>
> **2026-12-19 21:50 就地升级：插件熔断半开恢复 + 官方插件 0.1.1 刷新（前一轮；包 head `23b40d5`）**
> - **包**：CI `50491861242` 全绿，Release `50492699311`（`ref=main`、`publish=true`、
>   `release_tag=v0.1.0`、`skip_plugins=false`，success）；amd64 `10,197,542 B`、
>   `sha256=362c25db0afd9f699c43969818896aaf3a6a1eb95e66eca8ac41fec52dae22ac`
>   （侧车一致，测试机校验同值）。
> - **安装**：就地升级 `sh install.sh` exit 0；`config.toml` 保留
>   `sha256=81c5ea95…ef490`；前缀仍 **`664qh94g`**；二进制 `21,079,952 B`
>   （2026-12-19 21:50:18 +0800）、active、`/healthz` 200；`accept.sh --group all
>   --install-exit 0` → **49 PASS / 0 FAIL / 3 SKIP**。
> - **本轮改动**：① 熔断 60s 冷却后放行半开试探（失败重新计时、成功清零；配置漂移 /
>   重新启用仍立即清零）；② 官方插件 0.1.0→0.1.1（realm 随包 schema + 未配置空闲；
>   新包同时带 amd64/arm64 载荷），catalog seq 5 与 `deploy/mirror/` 已刷新。
>   详见 `docs/changes/2026-12-19.md`。
> - **实机验证**：商店 `refresh=1` → `fresh / seq=5 / total=8`，8 条均显示
>   `0.1.0 → 0.1.1 升级`；经商店 API prepare→confirm 升级 realm 成功，
>   `/664qh94g/plugins/com.skiff.realm/schema/main` 200（1922 B）；随后其余 7 个同链路
>   升级完成，最终 8 个官方插件均为 `0.1.1`；`skiff plugin disable com.skiff.realm` 7s 内
>   进程停止、重新启用 running；熔断实测：占住 10033 写入转发配置 13.6s 进 error，释放端口
>   不改配置 66.3s 后自动 running 并回 `SSH-2.0-OpenSSH`（收尾已还原 `endpoints=[]` 空闲）。
> - **浏览器**：本轮未重跑（平台 Browser guest 未就绪），以实机 Schema / 作业 / CLI 断言补证。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
>
> **2026-12-18 23:45 就地升级：Web 安装进度页修复「接口不存在」+ 安装态 UX 优化（前一包 head `c06bc5a`）**
> - **包**：首轮 `314a2f6` CI `50325460317` 单测红（`budding.rs` 旧静态签名断言）→ 提交 `c06bc5a` 修断言；
>   终轮 **CI `50327125732` 全绿**，**Release `50327125890`**（`ref=main`、`publish=true`、
>   `release_tag=v0.1.0`、`skip_plugins=false`，success）；amd64 `10,197,523 B`、
>   `sha256=8429f8f43d3999c06cd7d3b959054eea6d279c825a2c450045599ade72c228e0`
>   （侧车一致，测试机 `sha256sum -c` OK）。
> - **安装**：测试机就地升级 `sh install.sh`（无参数）exit 0；`config.toml` 保留
>   `sha256=81c5ea95…ef490`；前缀仍 **`664qh94g`**；二进制 `21,084,048 B`
>   （2026-12-18 23:38:41 +0800）、active、`/healthz` 200。
> - **本轮改动**：`web_page.rs::install_steps_table` 曾把 `API_BASE + "/web/install"` 传给
>   `list_table`（内部再拼 `API_BASE`），实际请求 `/ui/v1/ui/v1/web/install` 404 导致整块报
>   「接口不存在」。改为进行中由页面根 `source` 每 2 秒轮询 `/ui/v1/web/install`
>   （`dataPath: "data"`），进度卡用 `progress` 进度条 + `${phase_label} · ${progress}%`，
>   步骤表本地 `items: "${steps}"`，失败/中断/完成提示由 `visibleOn` 随轮询切换，完成卡给
>   「刷新页面」并移除手动「刷新安装进度」按钮；未安装且无记录时改展示安装引导卡，不再铺
>   空指标卡 / 空 Nginx 运行指标；失败/中断步骤表改本地快照，告警下方就近提供「查看任务详情」
>   与「重试安装」。详见 `docs/changes/2026-12-18.md`。
> - **验收表**：`accept.sh --group all --pkg-dir … --install-exit 0 --password … --now …` →
>   **49 PASS / 0 FAIL / 3 SKIP**（SKIP：装后端口占用、`initial-admin.txt` 已删、未开登录限流）。
> - **实机验证**：`/ui/v1/web/install` 200；已安装状态页 Schema 无 `/ui/v1/ui/v1`、无「接口不存在」，
>   摘要卡「最近一次安装」；触发 `POST /ui/v1/runtimes/web/rebuild` 抓到运行态 Schema：页面根
>   `source.url=/ui/v1/web/install`、`dataPath=data`、`autoRefresh=2000`，进度条 `${progress}`，
>   步骤表本地 `${steps}` 且无独立 `source`；作业 1 秒 `succeeded`、容器 active、PHP 容器未受影响。
> - **浏览器**：本轮未重跑（上一轮平台 Browser guest 未就绪），以实机 Schema / 作业过渡断言补证。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
>
> **2026-12-18 22:35 还原后干净首装 + 三次出包修复闭环：budding 1.9.6 同步（前一包 head `09d69d3`）**
> - **包**：首轮 `38250d3`（CI `50309620491` / Release `50309686056`）、二轮 `a34da99`
>   （CI `50314619086` / Release `50314619024`）、终轮 **`09d69d3`**（CI run `50318865852`
>   全绿；Release run `50318863494`，`ref=main`、`publish=true`、`release_tag=v0.1.0`、
>   `skip_plugins=false`，success）；amd64 `10,191,965 B`、`sha256=35f4d91a…83cc`
>   （经代理下载后测试机 `sha256sum -c` OK）。
> - **安装**：测试机还原为空机后干净首装 `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start`
>   exit 0；`config.toml` 补 `allow_insecure_http = true` / `allow_reduced_sandbox = true`
>   后 `systemctl start skiff`；新前缀 **`664qh94g`**，`/healthz` 200。后两轮就地升级
>   `sh install.sh`（无参数）exit 0，配置逐字节保留 `sha256=81c5ea95…ef490`；终轮二进制
>   `21,067,664 B`（12-18 22:53:24 +0800）、active。
> - **本轮改动与修复**：budding 1.9.4 → 1.9.6（主包/CSS/图标换名、新增 `markdown` Pack 与
>   `PACK_TYPES` 注册、`SHELL_VERSION` 72→73；1.9.5 弃用 `service`）。浏览器首测日志页暴露
>   两处根因：① `service` 只读 `schemaApi`/`schema`，不消费 `props.api`，取数失效 → 迁到
>   页面根节点 `source`（`dataPath: "data"`）；② 1.9.5+ 数据域键在作用域**顶层**，旧
>   `${data.*}` 恒 undefined → 日志/模块表达式改 `${loaded}` / `${text}` / `${module}` 等，
>   同步修 `schema_kit::code_from_text` 与 `site_page/overview.rs` 状态卡。详见
>   `docs/changes/2026-12-18.md`。
> - **验收表**：`accept.sh --group all --install-exit 0 --password … --now …` →
>   **49 PASS / 0 FAIL / 3 SKIP**（SKIP：装后端口占用、`initial-admin.txt` 已删、未开登录限流）。
> - **HTTP/插件回归**：8 个官方插件经商店 API 安装成功（guard/monitor running，realm 缺
>   `endpoints` 启动失败属预期，其余按需空闲）；45 个 `skiff:page` 路由 Schema 端点 200；
>   `/ui/v1/web/logs` 200（`loaded=true`、`reason=nginx 运行环境未安装`）、
>   `/ui/v1/web/modules/build` 200；budding 1.9.6 主包 + 6 个 Pack + 图标资产全 200。
> - **浏览器**：登录 + 概览 PASS（截图 `skiff-overview.jpg`：6 组菜单、4 张统计卡、0 console
>   error）；插件市场表格 8 行 PASS；Web 日志页首测 FAIL（截图 `skiff-web-logs.jpg`）驱动
>   修复；终态复测被平台 **Browser guest is not ready / Browser viewport is not ready**
>   阻塞（多次子代理与直连工具同根因，非页面问题），以 Schema/HTTP 断言补证。
> - **未决观察**：商店镜像 `deploy/mirror/` 仍为 2026-12-09 产物，realm 商店包仍是旧
>   `ui/main.html`（无 `schema/main.json`，`/plugins/com.skiff.realm/schema/main` 404），
>   与本轮 budding 改动无关，需重建镜像 blob 刷新；浏览器驱动恢复后补做终态点按复验。
> - **访问**：`http://10.10.15.4:18080/664qh94g/login`，用户 `admin`，口令见测试机
>   `/root/iter/admin-pw.txt`。
> - 更早的部署轮次见 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md)。

## 6. Release 资产台账（当前资产；历史坐标见 03-DEPLOY_LOG.md）

测试期只有 `v0.1.0` 一个 tag，**每次 dispatch 都用 `--clobber` 覆盖同一 Release 的同名资产**，因此「某轮的资产 sha」只在该轮有效；对比历史请查 [03-DEPLOY_LOG.md](03-DEPLOY_LOG.md) 的坐标表。

- **当前资产来源**：Release run `52759800678`（dispatch `ref=main`，head `1e5e136`，`publish=true`、`release_tag=v0.1.0`），success；资产覆盖于 2026-12-30T13:34:50Z。
- **tag 与资产不同源**：tag `v0.1.0` 仍指向上古提交，与资产构建提交（`1e5e136`）不同——这是「不移动 tag + dispatch 覆盖资产」的约定结果。

| 资产 | 大小 | sha256 |
| --- | --- | --- |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz` | 10,292,062 B | `1125e6afd81090a86178e31bb0245d10d47a53b33c4054d9971e14e53dc8a3ce`（head `1e5e136`） |
| `skiff-0.1.0-x86_64-unknown-linux-musl.tar.gz.sha256` | 111 B | 侧车，内容即上一行摘要 |
| `skiff-0.1.0-aarch64-unknown-linux-musl.tar.gz` | 本轮同 Release 构建，未下载实测（见 Release `checksums.txt`） |

- **取包口径**：2026-12-30 本轮由开发机经 GitHub API asset 端点 `gh release download` 下载后 scp 到测试机，`sha256sum -c` OK（测试机直连 GitHub 仍慢）；`checksums.txt` 里的其它资产名在 tar 包内不存在，校验只认本 tar 行。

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
