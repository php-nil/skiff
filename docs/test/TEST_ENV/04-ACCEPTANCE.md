# 验收结论：当前轮与最近两轮（§8）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §8 最近三轮 + 历史轮次台账（其余轮次已精简）（2026-11-16 整理）。

---

## 8. 最近一次验收结论（截至 2026-12-05 08:40：商店 UI 交互修正）

**2026-12-05 就地升级（当前包 head `777d7f2` / 16,302,305 B / `51c32cc5…964e`）：商店交互 PASS**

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

**2026-12-05 就地升级（上一包 head `b8b8d72` / 16,280,353 B / `93feb5ad…8f56`）：页面拆分与目录收口 PASS**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh --no-start` exit 0 → `systemctl restart skiff`；`/healthz` 200；前缀 `3h33qphq`、`config.toml` 逐字节保留（`e37b056b…85023`）。
- **安装/升级（通过）**：`POST /ui/v1/store/plugins/{id}/install` 对 cron/guard/monitor 连续三次均 200；首轮偶发 `timed out reading response` 由 `b8b8d72` 的 blob 超时 180s + 重试一次修复。
- **页面拆分（通过）**：`/{p}/plugins/store` 只出插件分区 + 内核升级通道；`/{p}/docker/store` 只出应用模板；两页壳页 `Accept: text/html` 均 200，未登录 303 到登录页。
- **目录（通过）**：`seq=3`；插件页 `cached`/「目录未更新（304）」、`total=8`（8 官方插件，占位 `com.example.hello` 已移除）；Docker 页 `scope=docker_apps`、`total=1`；`source` 为 raw 根地址、`key_configured=true`、`allow_unsigned=false`。
- **搜索/分类/分页（通过）**：`q=guard&cat=系统` 命中 1 条；条目带 `version_count/versions`；插件页分类栏 9 项。
- **运行环境（通过）**：`/ui/v1/runtimes/versions?kind=php` 返回 `source=registry`、`failed=false`、`generated_at=2026-12-04T12:00:00Z`、13 条。
- **首轮问题（已修复）**：首装后插件页报「组件 plugins 校验失败: 分类 id 非法: 系统」，回退旧缓存；`b791c4f` 放宽分类 id 校验并补单测，重发资产后通过。

---

**2026-12-04 就地升级（上一包 head `40c7960` / 16,244,880 B / `c20f0b0e…f44f`）：v2 目录对接 PASS**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh` exit 0 → active；`/healthz` 200；前缀 `3h33qphq`、`[catalog]` 段逐字节保留。
- **目录（通过）**：`[catalog].mirrors` 指向
  `https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror/skiff.json`；
  首次刷新 `state.code=fresh`、`seq=2`、`total=34`（插件 9 / 应用 1 / 运行环境 23 / 升级 1），
  `source` 为根地址、`key_configured=true`、`allow_unsigned=false`。
- **缓存（通过）**：第二次 `?refresh=1` 为 `state.code=cached`，消息「目录未更新（304），展示 … 的本地缓存」。
- **元数据（通过）**：插件分区 `display_name` 为中文名（`容器守护`、`资源监控`、`防火墙` 等），
  `categories` 为 `系统 / 安全` 这类连接串；`name` 仍是稳定 id，安装动作不受影响。
- **运行环境（通过）**：`/ui/v1/runtimes/versions?kind=php` 返回 `source=registry`、`failed=false`、
  `generated_at=2026-12-04T00:00:00Z`、13 条，来源为 `runtime_images` 组件。
- **未做**：断网降级（MIRROR-06）未单独制造断网，由 `catalog::tests` 的离线缓存用例覆盖；
  `accept.sh` 全量、浏览器逐页巡检未在本轮重跑。

**2026-12-04 20:48 就地升级（包 head `0693484` / 16,170,987 B / `8240c605…cc5c`）：壳层精简与 Pack 修复 PASS**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh` exit 0 → active；`/healthz` 200，前缀 `3h33qphq`、`config.toml`（`4ccb2e2f…b47fa`）、容器与站点保留。
- **accept.sh（通过）**：`--group all` **34 PASS / 0 FAIL / 3 SKIP**（PF4 装后端口不适用 / A6h 无口令文件 / B0 未传口令）。
- **浏览器（通过）**：登录后概览正常；侧栏品牌图标为 `favicon.svg`；配置页纵向标签左右两列（tablist x=244.8 w=102.6、面板 x=360）；code 编辑器行号与 nginx.conf 全文正常；新建站点弹窗页脚 bottom=539.2 ≤ 视口 571（吸底）；全程 0 console error。
- **缺陷与修复（2 轮）**：
  1. 1.9.0 内联 `packs` 对 bundled Pack 报「检测到重复的 runtime/SDK 实例」——pack 只导出 renderers、未导出 kernel `runtimeId`；`.external` 变体依赖打包器解析裸模块。回退 `registerPack(url)`，并记入上游台账 §三-10。
  2. 首次修复包未生效：`budding-boot.js` 按 `?v=63` 命中一年 immutable 缓存。升 `SHELL_VERSION` 63→64 后，新壳与修复生效，code 渲染器复验通过。
- **未做**：terminal / office / pdf 三个 Pack 未逐一打开页面验证（与 code 共用 `registerPack` 注册路径）；`accept.sh` 之外的 fs 能力面、插件降权等未重复跑。

**2026-12-03 就地升级（包 head `858f162` / 16,132,489 B / `962412b6…779e`）：布局与模块在线管理 PASS**

**2026-12-03 就地升级（当前包 head `858f162` / 16,132,489 B / `962412b6…779e`）：布局与模块在线管理 PASS**

- **升级（通过）**：测试机直连 GitHub Release → 侧车 `sha256sum -c` OK → `sh install.sh --no-start` exit 0 → `systemctl restart skiff`；`/healthz` 200，前缀 `3h33qphq`、`config.toml`、容器与站点保留。
- **配置页（通过）**：`.skiff-side-tabs` 实测 flex row：tablist `x=245,w=176`，面板 `x=698`，同一 `top=148`；三个标签可切换。修复了原先「标题全宽竖排、内容在下方」。
- **日志页（通过）**：三级子导航 `height=40px` 可见（原被压成 0）；筛选表单 `bud-form-body--inline`，6 个字段两行紧凑排布；正文显示 2 行访问日志。
- **模块页（通过）**：
  - 内置 geoip / image_filter / xslt：`built=true`（以 `nginx -V` 的 `--with-http_*_module=dynamic` 判定）；GeoIP 启用 → `modules.conf` 写入 `load_module …/ngx_http_geoip_module.so;`、主配置第 2 行自动插入 `include /www/nginx/modules.conf;`，`nginx -t` successful；停用后清单清空、`nginx -t` 仍 successful。
  - 第三方 vts：构建作业 `web.module.build` succeeded（约 2.5 分钟），产出 `ngx_http_vhost_traffic_status_module.so` 657,432 B；启用后 `nginx -t` successful、`/healthz` 200；停用 → 删除产物后目录清空。
- **修正过程**：内置模块最初全部显示「未构建」——容器 stdout 采集在 TTY 下不稳定；改为用 `nginx -V` 的 configure 参数判定。
- **受限**：最后一轮浏览器环境报 `Browser viewport is not ready`，模块页 UI 改用同源 Schema 断言（toggle / build / remove 动作与 chip 文案均在）；配置页与日志页的浏览器实测已完成。
- **未做**：`accept.sh --group all` 本轮未全跑（改动集中在 UI schema、模块管理与 nginx 配置生成）。

**2026-12-03 还原后干净首装 + 修复包就地升级（包 head `b47084c` / 16,090,628 B / `ebdfd2e7…9291`）：accept 49/0/3 + 浏览器三页 PASS**

- **前置与安装（通过）**：测试机还原（uptime 归零、无 `/root/iter`、无站群数据）→ 干净首装 `1eacd51`（`install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0）→ 手工补 `allow_insecure_http` / `allow_reduced_sandbox` → `systemctl start skiff`，前缀 `3h33qphq`。
- **首版问题与修复**：日志页正文空白、状态码分布缺失——`service` 作用域是宿主原样 `{ data }` 信封，Schema 需绑定 `${data.text}` / `${data.status_counts}`；模块分类把 `--add-module=../ngx_lua_upstream` 误归 Stream——改为只认 `--with-stream*` / `--with-http*` 前缀。修复包 `b47084c` 就地升级（`install.sh --no-start` exit 0 → restart），配置、前缀、OpenResty 容器保留。
- **`accept.sh --group all`（通过）**：**49 PASS / 0 FAIL / 3 SKIP**（PF4 装后端口不适用 / A6h 已改密机器无口令文件 / B4 未开限流）；`/healthz` 200。
- **浏览器专项（通过）**：
  - 配置页：竖向标签页「主配置 / 性能参数 / 包含与站点」可切换；主配置为带行号 `code` 编辑器，含「校验并重载」；三个面板无控制台报错。
  - 日志页：进入即显示 2 行访问日志（行号 1/2），状态码分布 `4xx × 2`；`status=404` 提交后地址栏更新且正文仍 2 行；「自动刷新」下拉含关闭/5/10/30 秒。
  - 模块页：指标卡 `openresty/1.31.8.1` / 39 个模块 / 54 项编译参数；编译参数代码块可复制；模块表含 HTTP/Stream/其他分类；只读说明可见。
- **补救记录**：配置保存按钮的浏览器点击验证因浏览器视口不可用（`Browser viewport is not ready`）一次 BLOCKED；已用同构请求 `POST /ui/v1/web/config {value,language}` 验证后端接受 `value` 并完成 `nginx -t` + 重载。
- **未做**：模块在线增删（架构上需自定义镜像/动态模块文件通道，列入待决策）；日志自动轮询的长时间稳定性未做 soak。

**2026-12-01 就地升级（当前包 head `2426623` / 16,067,033 B / `adcd1248…2c55`）：原生组件与切换 PASS**

- **前置与升级（通过）**：测试机直连 GitHub Release 下载 → `sha256sum` 与发布清单一致 → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → `systemctl restart skiff`。前缀 `mauxi352`、`config.toml` 与容器保留；`/healthz` 200，壳页 `skiff.css?v=58`。
- **原生组件（通过）**：`/sites/web` 菜单容器 class 为 `v-btn-group v-btn-toggle bud-btn-toggle rounded-0 mb-4`，单按钮为 `v-btn`，**无 `skiff-l3` 等自定义类**；仓库已无 `.skiff-l3*` 规则。
- **交互（通过）**：四项均可见，当前项 `v-btn--active text-primary`；点击配置/日志/模块/状态，URL 与正文切换、高亮同步移动。
- **上游诉求（已入账）**：请求原生「页面内子导航」组件（items + active + change/tabClick，最好有 `variant:"tabs"`），见 `docs/sdui/BUDDING_UPSTREAM_BACKLOG.md` §三-5。

**2026-12-01 就地升级（包 head `e4eb8ca` / 16,068,234 B / `b23a11d4…6a4d`）：三级菜单外观与交互 PASS**

- **前置与升级（通过）**：测试机直连 GitHub Release 下载 → `sha256sum` 与发布清单一致 → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → `systemctl restart skiff`。前缀 `mauxi352`、`config.toml` 与容器保留；`/healthz` 200，壳页 `skiff.css?v=57`。
- **外观与交互（通过）**：`/sites/web` 四个页签均为纯文字 `<a>`，`border-radius: 0`、背景透明；首项「状态」left=244 与标题「Web 服务」left=244 对齐；当前项文字为主色 `rgb(23,169,142)`，`::after` 为 2px 主色底轨；点「配置」后 URL 变 `/sites/web/config`、正文切换为 nginx 配置、高亮类移动到配置项。
- **结构（通过）**：菜单节点由 `/ui/v1/page` 直接返回（`flex` + `link` + `skiff-l3__item--on`），壳脚本只做一次前插；内置页与插件多视图同一出口。

**2026-12-01 就地升级（包 head `1e0d184` / 16,069,014 B / `f7507e48…6e0b`）：三级菜单专项 PASS**

- **前置与升级（通过）**：测试机直连 GitHub Release 下载 → `sha256sum` 与发布清单一致 → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → `systemctl restart skiff`。前缀 `mauxi352`、`config.toml` 与容器保留；`/healthz` 200，壳页 `skiff.css?v=56`。
- **三级菜单（通过）**：
  - `/sites/web`：顶部 `btn-toggle` 显示 状态/配置/日志/模块，状态高亮；依次点击配置/日志/模块/状态，URL 与正文正确切换，无渲染错误、无控制台报错。
  - `/sites/runtimes` 列表无菜单；进入 `php-8.5.13` 详情后显示 基础信息/配置/扩展/站点/管理/日志 六项，基础信息高亮；点配置后 URL 含 `/config` 且正文切换。
- **未做 / 受限**：插件多视图未验证——测试机当前 0 个已安装插件（已安装页空态），无法进入插件功能页；`accept.sh` 全量未跑（本轮只改页面输出与壳层渲染）。

**2026-12-01 就地升级（包 head `c686830` / 16,069,676 B / `58c93ff7…fd7c`）：浏览器 3 组专项全 PASS**

- **前置与升级（通过）**：测试机直连 GitHub Release 下载 → 侧车 `sha256sum -c` OK → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → `systemctl restart skiff`。前缀 `mauxi352`、`config.toml`、官方插件与容器保留；`/healthz` 200，壳页 `skiff.css?v=55` / `budding-boot.js?v=55` 生效。
- **浏览器专项（通过）**：
  - ① `/sites/web`：列表 → 运行环境 → Web 服务三次切换，正文均重绘、地址正确，**无 `insertBefore` / 组件渲染失败**；页内三级子菜单 3 项可见可点。
  - ② 新建运行环境：弹窗正常包含类型/版本下拉，**无「清单获取失败」与 `10.66.52.7`**；版本下拉展开 7 项（8.6.0 最新 … 8.4.26）。
  - ③ 文件管理：表头为 名称/大小/修改时间/权限/属主/操作；行操作仅 下载/重命名/删除；展开 `log/` 行可见 复制/权限/属主/压缩 与当前路径；「位置」卡见 上级目录/刷新/回收站/配额管理。
- **未做**：`accept.sh` 全量本轮未跑（改动仅 UI schema/壳脚本，未触后端端点）；镜像侧清单刷新与 MIRROR 组未重跑。

**2026-12-01 就地升级（包 head `ba3183a` / 15,068,667 B / `ad0c8a79…`）：accept 34/0/3，realm 全链路实测通过**

- **前置与升级（通过）**：`d16bc26` 包升级轮。测试机直连 GitHub Release 下载资产（断连 1 次续传成功）→ 侧车 `sha256sum -c` OK → `sh install.sh --listen 0.0.0.0:18080 --tls off` exit **0**（`config.toml` 与 7 插件数据保留，official/ 变 8 包）。`accept.sh` **34 PASS / 0 FAIL / 3 SKIP**（SKIP：PF4 装后端口不适用 / A6h 已改密机器无口令文件 / B0 未传口令）；服务 active、前缀 `hbpdks37` 不变。
- **realm 专项（通过，全部实测）**：
  - 安装：`skiff plugin install … --yes`，验签 OK（指纹 `ed73de3e…`）、grants=0、沙箱降级警告符合当前形态；
  - 拉起：内核重启后看门狗 **0.21s** 拉起；进程 uid **200897**（独立插件 UID），cmd 为 `/www/skiff/plugins/com.skiff.realm/versions/0.1.0/bin/amd64/realm -c …/data/realm.toml`——**supervisor 跟踪的 PID 即 exec 嵌套后的最终转发进程**（M2 形态落地验证）；
  - 配置：`skiff plugin config com.skiff.realm endpoints '[]'` 写入 → spawn 重写 `data/config.json` → 壳渲染 realm.toml → exec realm；
  - 转发：`0.0.0.0:10022`/`10023` → `127.0.0.1:22`，`/dev/tcp` 直连均吐 `SSH-2.0-OpenSSH_10.0p2 Debian-7+deb13u4` banner（数据面零中转）；
  - 漂移：config set 后看门狗 stop+ensure，pid 24799→25023，**5.08s**（5s tick + 拉起，符合设计）；新值落 config.json；
  - 启停：disable → `plugin list` disabled（进程停收敛见下「发现②」）；enable → 看门狗 8s 内重拉、转发恢复。
- **负面路径（实测，符合设计）**：首装后未配置时，壳在 1s 静置窗内退出，内核判失败并带 stderr 尾巴（「config.json 缺少 endpoints」逐字可见），5s tick 重试 3 次后进熔断 error 态——崩溃循环防护生效。
- **发现（2 项）**：
  - ① **熔断无恢复通道**（待决策，见 TEST_LEDGER）：连续 3 次失败后 `ensure` 永远返回 CircuitOpen（`failures` 仅 spawn 成功清零，无半开/衰减；config set / enable 都不重置）。realm 这类「装好再配置」的 exec_replace 插件会稳定踩中：装完 15s 内熔断，配置好后不再被拉起，只能重启内核。本轮实测即踩中，靠 `systemctl restart skiff` 解锁。
  - ② **disable 是孤儿运行态**：`skiff plugin disable` 只写库（CLI 独立进程无法通知 supervisor），常驻插件进程继续跑。已在看门狗补对称收敛（disabled 且在跑 → stop），随下一包生效；本轮机器上的包（`ba3183a`）尚未含此修复。
- **未做**：realm 数据面吞吐对比裸跑（设计目标「零损失」未实测）；熔断恢复通道修复（待决策）；`requires_cap_net_bind_service=true` 的特权端口路径未在真机验证（realm manifest 取 false）。

**2026-11-28 干净首装（包 `d16bc26` / 14,530,619 B / `0b0c0a14…`）：accept 47/0/2 + D0 4/0**

- 前提与验收全文见 `docs/changes/2026-11-28.md`；要点：还原后干净首装（Debian 13 trixie）、`install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit 0、前缀 `hbpdks37`、7 官方插件全装（沙箱降级）、SDUI 列表/新建页/详情 5 tab 无 panic、服务 430s 零 crash；同日追加 OpenResty + PHP 8.5 runtime 与三站点（静态 200 / 反代 502 目标空属预期 / PHP 200）。

**2026-11-27 干净首装 + 就地升级（包 `3fbf8e2` / 12,552,580 B / `baac26fb…`）：三组回归 106·32·20 全绿，浏览器 44 路由 0 FAIL**

- **前置与安装（通过）**：测试机还原为干净系统（无 `/etc/skiff`、无 `/www/skiff`、18080 空闲、Docker 29.7.2 在位、时钟已同步）。preflight **7 PASS / 1 SKIP**（PF3 需 `--now`）→ `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → 追加 `allow_insecure_http`、`allow_reduced_sandbox`、`[catalog]` → `systemctl start skiff`。`skiff.service` active、`/healthz` 200、前缀 **`gu9uhtu3`**、`skiff doctor` 全 ok、`official/` 7 包 + `public-key.txt`。
- **升级（通过）**：`cda4553` → `3fbf8e2` 一次 `sh install.sh --no-start`（不传 `--listen/--tls`），exit 0、`/etc/skiff/config.toml` **逐字节相同**（`sha256=cc50e3b2…`）、前缀不变、7 插件与 2 容器全保留、`/healthz` 200。
- **能力面（通过）**：7 个官方插件（cron / firewall / ftp / guard / monitor / sources / testkit）全部「已验签」，各自独立 UID 运行、`firewall.status` / `sources.status` / `guard.status` / `cron.jobs.list` RPC 均返回结果；`php-8.5`（`php:8.5-fpm-alpine`，`8.5.13`）running；OpenResty 已装；三站点 `matrix.local`（PHP）/ `matrix-static.local`（静态）/ `matrix-proxy.local`（反代，上游 18081，`X-Upstream: 18081` 透传）均 200。
- **回归（通过）**：`round.sh` **106**、`round_ext.sh` **32**、`round_ext2.sh` **20**，全 0 FAIL；`accept.sh` preflight+A+D0 **34 PASS / 0 FAIL / 3 SKIP**，B 组（`--group b --password`）**15 PASS / 0 FAIL / 1 SKIP**（SKIP 为未开限流 / 装后阶段端口断言 / 首装口令文件已消耗）。
- **浏览器（通过）**：44 条路由（菜单枚举 + 站点详情子视图 + 插件功能页）**44 PASS / 0 FAIL**，0 CompileError / 0 pageerror；`/sites/runtimes/none` 作为负向用例断言「运行环境不存在：none」落地页。
- **本批修掉的缺陷**：站点生命周期误用「重启容器」——增删别名、建站、站点启停、默认站切换、删站都调 `restart_nginx()`，实测加别名后首个请求 `Failed to connect`、`StartedAt` 每次变化，**其它站点**也在窗口内不可服务。改为 `activate_nginx()`（reload 优先、回退重启）；建站补 `nginx -t`；别名写入-校验-生效收进同一把锁。复验：上述五类动作全程 `StartedAt` 不变、其它站点首个请求 200。
- **已知行为（非缺陷）**：reload 生效为异步收敛（0.2–0.5 s），期间旧 worker 按旧配置应答（新别名 404、停站仍 200），用例按「2 秒内收敛」判；保存 PHP 运行参数 = 重启 PHP 容器（同环境站点约 3.2 秒 503）；`proxy_target` 必须带 `http://`；CLI 装插件后 manifest 任务要到下次启动才种入。
- **未做**：aarch64 仍未装机实测（只有 qemu 冒烟）；MIRROR-08/09 篡改与异钥反例、防火墙 fail2ban M 组本轮未重跑（上一轮已闭环）；nginx **主配置**保存仍走重启（本轮有意不动，见 `docs/changes/2026-11-27.md` 四）。

**2026-11-26 干净首装 + 三次就地升级（当前包 `a915b6e` / 12,542,260 B / `c038e313…`）：三组回归 106·30·20 全绿，浏览器 44 路由 0 FAIL**

- **前置与安装（通过）**：测试机还原为干净系统（无 `/etc/skiff`、无 `/www/skiff`、18080 空闲、Docker 29.7.2 在位）。preflight **8/8 PASS** → `sh install.sh --listen 0.0.0.0:18080 --tls off --no-start` exit **0** → 追加 `allow_insecure_http` 与 `[catalog]` → `systemctl restart skiff`。`skiff.service` enabled+active、`/healthz` 200、前缀 **`5e3yz2yr`**、`skiff doctor` 六项 ok、`official/` 7 包 + `public-key.txt`。
- **升级（通过）**：`070ff1d` → `7810675` → `a915b6e` 三次都是 `sh install.sh --no-start`（不传 `--listen/--tls`），exit 0、`/etc/skiff/config.toml` **逐字节相同**、前缀不变、7 插件与容器全保留、`/healthz` 200。
- **能力面（通过）**：7 个官方插件（cron / firewall / ftp / guard / monitor / sources / testkit）全部「已验签」；`php-8.5`（`php:8.5.13-fpm-alpine`）running；OpenResty 已装；三站点 `matrix.local`（PHP）/ `matrix-static.local`（静态）/ `matrix-proxy.local`（反代，上游 18081）均 200，PHP 页 `PHP Version 8.5.13`。
- **回归（通过）**：`accept.sh` **47 PASS / 0 FAIL / 5 SKIP**（SKIP 全部是本次调用不适用：未传 `--now` / `--install-exit`、装后阶段端口占用、已改密机器无 `initial-admin.txt`、未开限流）；`round.sh` **106**、`round_ext.sh` **30**、`round_ext2.sh` **20**，全 0 FAIL。
- **浏览器（通过）**：44 条路由（菜单枚举 + 站点详情子视图 + 插件功能页）**44 PASS / 0 FAIL**，0 CompileError；`/sites/runtimes/none` 作为负向用例断言「运行环境不存在：none」落地页。
- **回收站（通过，Playwright 实点）**：删除 → 页面 0 error → 点「恢复」→ 条目退出回收站且文件回原路径；构造「目标已存在」→ 点「恢复」→ 弹覆盖确认 → 覆盖成功；另以 API 验「彻底删除」条目与丢弃目录一并消失。
- **自建镜像（通过）**：三类清单 `source=registry`、`failed=false`（PHP 13 / Node 9 / Rust 1）。中途开发机 `serve` 随会话退出导致 `Connection refused`，测试机按设计降级（PHP→`builtin`、Node/Rust→`catalog`），重启后 `?refresh=true` 回到 `registry`——降级与恢复都符合预期。
- **本批修掉的缺陷**：① 面板只改 `gzip on/off` 时不提交 `gzip_types`，内核渲出 `gzip_types ;`，`nginx -t` 失败并回滚保存；② 回收站「恢复」把壳对象当动作数组元素，整页 `CompileError`；③ PHP 配置保存文案写「重载 FPM」而实际重启容器（约 3.2 秒 503），且真实错误页被套上「该功能正在适配中」。
- **已知行为（非缺陷）**：保存 PHP 运行参数 = 重启容器 → 同环境站点约 3.2 秒 503（采样 150 次、非 200 共 29 次），已在页面提示写明；`crates/docker/src/client.rs` 的自定义信号白名单决定不做 `USR2` 热重载（改动属策略决策，见 [TEST_LEDGER.md](../TEST_LEDGER.md)）。
- **镜像侧（通过）**：MIRROR-08 篡改（等长改版本号）→「校验失败：索引摘要与 manifest 不符」；MIRROR-08 异钥 →「验签失败: 清单 key_id 与固定公钥不匹配」；两次都 `can_install=false` 且保留上次成功快照。MIRROR-09 `runtimes --channel stable` 4.3 秒、全「未变」、内置副本无变化。临时 8081/8082 服务与临时 dist 已清理，客户端配置按备份原样恢复。
- **未做**：aarch64 仍未装机实测（只有 qemu 冒烟）；`com.example.hello` 占位包（镜像里故意放的那个）依旧按设计被拒装；长时间观测类（闲置 RSS / 并发登录）不进每轮。

**2026-11-25 20:55 就地升级到 `a0f27c8` 包（12,538,544 B / `2d0e29b7…`）：MIRROR-01~09 全部通过，含面板侧三类清单**

- **前置**：11-24 后半到 11-25 的积压改动先提交（`7918bac` / `7e3146f`），CI 一跑露出 9 项 `main_flow` 过期断言（写操作改走 `writePost`、`routes` 新增 `data.subviews`、C12 删 `handlers::files::page`、页头主操作迁 `page.content.actions`、配额测试落在受保护目录）。修完（`f194751` + `a0f27c8`）CI run `45616188710` **全绿**。
- **升级**：`7e3146f` 包 → `a0f27c8` 包两跳都是 `sh install.sh --no-start`（不传 `--listen/--tls`），exit 0、`config.toml` 与升级前逐字节相同、`official/` 7 包、前缀 `8au3xewy`、`/healthz` 200。
- **清单（通过）**：三类 `/ui/v1/runtimes/versions` 均 `source=registry`、`failed=false`、`generated_at=2026-11-25T10:07:00Z`；PHP 13 / Node 9 / Rust 1，每分支 3 条；弹窗三个下拉共 23 项、无「已 EOL」、`8.6.0（最新）`；提示行给出 `http://10.66.52.7:8080/channels/stable/runtime-index/{php,node,rust}.json` 固定路径。
- **篡改与伪造（通过）**：改 `index.json` 一字节（保持长度）→「校验失败：索引摘要与 manifest 不符：声明 2921ccf4…，实得 48f24d21…」；换异钥产物 →「验签失败: 清单 key_id 与固定公钥不匹配（清单 c0d75726…，公钥 707cede3…）」。两次都 `can_install=false` 且保留上次成功快照。
- **本批修掉的缺陷**：① 清单 `eol` 是日期，面板按「非空即 EOL」解析，导致 13 个 PHP 版本全标「已 EOL」（含刚发的 `8.6.0`）；② `skiff-server <子命令> --help` 报「参数 --help 缺少取值」。
- **未做**：`accept.sh` 全量、浏览器巡检、`sync` 到独立镜像站、清单签名（二期）。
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
