# 桥接（一）：任务、审计、设置、商店、插件、文件（§5.12–5.17）

> 上级索引：[06-BRIDGE-PAGES-B.md](../06-BRIDGE-PAGES-B.md) ｜ 主题入口：[SDUI_BUDDING_INTEGRATION.md](../../SDUI_BUDDING_INTEGRATION.md) ｜ 正文自 2026-11-26 拆分前原文件逐字搬入，未改内容。

---

### 5.12 任务与作业（第五批，只读）

- `GET /{p}/tasks/scheduled`、`/{p}/tasks/scheduled/{id}`、`/{p}/tasks/jobs`、`/{p}/tasks/jobs/{id}` 交付 budding 壳页；旧 SSR 已随 `/{p}/m/core/*` 深链删除（2026-11-18）。
- 列表/详情复用 `TaskService::list_views` / `detail_view` 与 `Jobs::list` / `tail` / `detail_of`，不新增 SQL。
- 写操作已原生化：`POST /ui/v1/tasks/{id}/toggle|run|delete`、`POST /ui/v1/jobs/{id}/cancel|retry`；分别复用 `TASK_TOGGLE|RUN|DELETE`、`JOB_CANCEL|RETRY` 与既有命令层审计。SSE 实时日志仍待上游通道。

**字段表（冻结，只增不改）**

`GET /ui/v1/tasks?q=&limit=50&cursor=` → `{ "data": { items, total, next_cursor, can_admin } }`

| 字段 | 类型 | 说明 |
|---|---|---|
| `items[].id` / `name` | string | 任务 id / 名称 |
| `items[].expr` / `next_text` | string | 调度表达式与下次运行展示文案 |
| `items[].source` / `target` / `method` | string | 来源、目标、执行方式 |
| `items[].enabled` | bool | 是否启用 |
| `items[].state_label` / `state_class` | string | 状态文案 / 配色 class |
| `items[].last_text` / `last_class` | string | 最近结果文案 / 配色 |
| `items[].builtin` | bool | 内置任务 |
| `next_cursor` | string \| null | 上一页末项任务 id（D10） |

`GET /ui/v1/tasks/{id}` → `{ "data": { task, payload, runs, can_admin } }`；`payload` 为原样 JSON 对象，`runs[]` 字段 `trigger` / `started_text` / `duration` / `result` / `result_class` / `detail` / `missed`。

`GET /ui/v1/jobs?limit=50&cursor=` → `{ "data": { items, total, next_cursor, can_admin } }`

| 字段 | 类型 | 说明 |
|---|---|---|
| `items[].id` / `title` | string | 作业 id / 标题 |
| `items[].kind_label` / `target_label` | string | 类型与目标文案 |
| `items[].status_label` / `status_class` / `phase_label` | string | 状态与阶段 |
| `items[].progress` | number | 进度百分比；`indeterminate` 表示不确定进度 |
| `items[].duration` / `created_by` | string | 耗时与提交人 |
| `items[].created_at` | string | RFC3339 UTC（D9） |
| `items[].active` | bool | 是否进行中 |

`GET /ui/v1/jobs/{id}` → `{ "data": ... }`：作业元数据（同上）+ `created_at` / `started_at` / `finished_at`（RFC3339 UTC，D9，未开始/结束为 null）+ `cancellable` / `cancel_requested` / `created_by_role` / `requester_ip` / `exit_code` / `trigger` / `error_class` / `error_detail` / `result` / `params` / `retry_of` / `can_cancel` / `can_retry` / `lookback` / `logs`（首屏尾巴纯文本，`[HH:MM:SS] 行`）/ `can_admin`。

错误：未认证 401、CSRF 失败 403、viewer 写操作 403（`auth.forbidden`）、任务/作业不存在 404、任务服务不可用 503、内置任务删除与不可重试类型 400（`shape.invalid`）。

写接口：`POST /ui/v1/tasks/{id}/toggle`（body `{enabled}`）、`/run`、`/delete`；`POST /ui/v1/jobs/{id}/cancel`（→ `{id,outcome,message}`，`outcome` 为 `cancelled_now|requested|terminal`）、`/retry`（→ `{id,retry_of}`）。

**渲染映射**

- 页面骨架由服务端产出：`GET /ui/v1/tasks?schema=true`、`/tasks/{id}?schema=true` 由 `handlers/ui/tasks_page.rs` 拼装，作业侧对应 `handlers/ui/jobs_page.rs`；壳脚本只 fetch + `prepareServerSchema`，不再保留 `tasksSchema` / `taskDetailSchema` / `jobsSchema` / `jobDetailSchema`。
- 任务列表：表格（任务/方式/目标/调度/下次运行/状态/最近结果），行点击进详情；`can_admin` 时行内提供「切换启停 / 立即运行」（删除放详情页，便于按内置任务显隐）。
- 任务详情：信息、参数、最近执行表格三块；页头右侧为任务操作（启停 / 立即运行 / 删除）。
- 作业列表：表格（作业/标题/类型/目标/状态/耗时/提交人/创建时间），行点击进详情。
- 作业详情：元数据、参数、结果、日志四条 `card`；`can_cancel` / `can_retry` 时页头右侧给「请求取消 / 重试作业」，取消前确认，重试成功跳新作业详情；日志用 `code` 组件，实时流仍待 SSE 通道。步骤文案（状态、结束时间）由服务端格式化成 `· 名称：状态（详情） · 结束 时间`。

### 5.13 审计（第六批占位 → 第十五批落地）

- `GET /{p}/tasks/audit` 交付 budding 壳页（菜单归属「任务审计」一级），页面为原生只读审计列表；旧 SSR 已随 `/{p}/m/core/*` 深链删除（2026-11-18）；权限口径不变（viewer 403）。
- 权限两处同源：页面与 `GET /ui/v1/audit` 都按 `Permission::AuditRead` 判定（viewer 403，菜单不可见），不新增权限来源。
- 查询：`GET /ui/v1/audit?q=&category=&limit=&cursor=`，落 `{ items, keyword, category, has_more, next_cursor }`。
  - 关键字非空时对 actor / ip / action / target / detail 做 ASCII 不区分大小写的子串匹配（`instr(lower(...))`，`%`/`_` 按字面量处理）。
  - `category` 按动作命名空间分类过滤，口径唯一来源 `skiff_model::AuditCategory`（auth / site / docker / files / plugin / task / system / other）；未知值按全部分类，存量数据不迁移。
  - 排序 `(ts DESC, id DESC)`，走既有 `idx_audit_ts(ts DESC, id DESC)`（schema v19），**未改表、未加索引**；关键字与分类都只做行内过滤。
  - 游标是 `app::cursor::CursorCodec<AuditScope>` 签名游标（HMAC，密钥复用持久化 CSRF 派生密钥，签名域 `cursor:audit:` 隔离），载荷为上一页末项 `(ts,id)` 并与「关键字 + 分类」指纹绑定：换关键字/分类沿用旧游标 400、篡改 400、旧版本 400。`limit` 默认 50、上限 200。
  - 字段冻结：`id` / `ts`（RFC3339 UTC，D9）/ `ts_label`（本地时间文案，服务端 `fmt_local_time`，时区不可判定时给 `—`）/ `category`（分类键）/ `category_label`（分类文案）/ `actor` / `ip` / `action` / `target` / `result` / `detail`（截断 200 字符）。
- 前端：关键字输入 + 分类下拉 + 重置（同时清空两者）+ `table` 列表 + 「下一页（更早记录）」按钮；翻页是向更早的 keyset 前进，不提供随机跳页。
- 页面骨架由 `handlers/ui/audit_page.rs` 在 `?schema=true` 时产出；壳脚本只 fetch，不再保留 `auditSchema`。搜索、重置与翻页统一走宿主动作 `skiffSearch`（读表单 `q`/`category` 或显式 `q`/`category`/`cursor`，`URLSearchParams` 编码，整页跳转）。
- 列表渲染：`table` 固定 `perPage: -1`，把宿主给出的本页全部行渲染出来；审计页再加 `virtual` + `height: 420` 定高内部滚动。服务端游标取本页第 `limit` 条的 `(ts,id)`，与本页最后一条实际渲染行一致，不再出现「本页 50 条只显示 10 条、翻页跳过 40 条」。其余本地列表（运行环境配置/扩展、站点解绑、Compose 项目、菜单、回收站、配额、商店）同规则，不与组件默认每页 10 条错位。
- 本地验证：`main_flow` 覆盖 viewer 403、关键字命中、翻页游标、换关键字与篡改 400；无头浏览器实测页面渲染、`?q=` 过滤与接口层游标翻页（10 条验收数据内，后翻 id 递减、换关键字 400）。

### 5.14 设置（第七批 + 第十一批补齐）

- `GET /{p}/settings/security` 交付 budding 壳页；旧 SSR 已随 `/{p}/m/core/*` 深链删除（2026-11-18）；口令 / TOTP 写接口保留，壳页经 `/ui/v1` 调用。
- 写操作全部迁到 `/ui/v1`，复用旧链路的校验、落盘、审计与错误文案，CSRF 走 `x-csrf-token`：
  - 面板配置 `POST /ui/v1/settings/panel` → `settings::apply_panel_update`（端口 / 安全入口 / TLS）。
  - 口令 `POST /ui/v1/settings/password` → argon2 校验旧口令、写新散列、`rotate_password_session` 轮换会话（响应回传新 `csrf_token` 并重设会话 Cookie）、删除首启 `initial-admin.txt`。错误文案沿用旧页：旧口令错「当前口令不正确」、两次不一致「两次输入的新口令不一致」。
  - TOTP 两步：`POST /ui/v1/settings/totp/setup` 生成并暂存密钥（未启用态），`POST /ui/v1/settings/totp/enable` 校验动态码后启用并一次性返回 10 条备份码。错误文案沿用旧页：「动态码不正确，请确认设备时间后重试」。
  - 公钥 `POST /ui/v1/settings/keys`（导入）与 `POST /ui/v1/settings/keys/{id}`（撤销）→ `decode_public_key` + `trust_key` / `remove_trusted_key`，审计事件 `settings.key.import` / `settings.key.remove`，仅 Admin。
- 强改密期间中间件只放行入口页 `/login`、`/settings/security` 与 `/static/`、`/ui/`、`/api/`；新前端失败一律按 JSON 信封回显，不 PRG。
- 口令框直接声明原生 `type: 'password'`（`autocomplete`：当前口令 `current-password`，新口令 `new-password`）。
- `GET /ui/v1/settings` 返回 `panel` / `account` / `keys` / `can_admin` / `flash`；公钥仅对管理员返回，非管理员为空数组。
- 四页骨架（安全 / 菜单 / 界面 / Docker）都在 `handlers/ui/settings_page.rs`，各 GET 带 `?schema=true` 时多返回顶层 `schema`；壳脚本只 fetch，`settingsSchema` / `menuSettingsSchema` / `uiSettingsSchema` / `dockerSettingsSchema` 已删。写操作仍走宿主动作（`skiffSettingsSave` / `skiffMenuWrite` / `skiffUiThemeWrite` / `skiffUiPreset` / `skiffDockerSettingsWrite`）：菜单与配色由壳页 HTML 下发，保存后必须整页重载；其余写操作只刷新页面内容。
- TOTP 备份码是**一次性响应**（服务端不存），页面上不落库；壳侧改为提交后当场弹宿主图层展示，不经 `sessionStorage` 中转。

**字段表（冻结，只增不改）**

`GET /ui/v1/settings` → `{ "data": { panel, account, keys, can_admin, flash } }`

| 字段 | 类型 | 说明 |
|---|---|---|
| `panel.listen_addr` / `listen_port` | string / number | 当前监听地址与端口 |
| `panel.entry_prefix` | string | 当前入口前缀（不含 `/`） |
| `panel.tls_mode` | string | `auto` / `on` / `off`（与旧页面三态同口径） |
| `panel.tls_cert` / `tls_key` | string | 证书 / 私钥路径（未配置为空串） |
| `panel.config_path` | string | `config.toml` 路径 |
| `panel.plaintext_behind_proxy` | bool | 可信反代终止 TLS 形态 |
| `panel.initial_admin_pending` | bool | 首启口令文件仍在 |
| `account.totp_enabled` / `must_change_password` | bool | 账户安全状态（只读） |
| `account.totp_pending_secret` / `totp_pending_uri` | string | 已生成但未启用的 TOTP 密钥与 `otpauth://` 绑定串；无暂存密钥时为空串 |
| `keys[]` | array | `{key_id, fingerprint_short, label}`；仅管理员返回，viewer 为空 |
| `catalog.enabled` / `channel` / `mirrors[]` | bool / string / array | 插件商店源快照（`mirrors_text` 为换行分隔的表单初值） |
| `catalog.public_key` / `public_key_is_builtin` | string / bool | 生效的根文档签名公钥；`true` 表示来自内置常量（清空表单即回到它） |
| `can_admin` | bool | 是否可编辑面板配置 |
| `flash.notice` / `flash.error` | string | 本次读取消费的会话提示（刷新不重放） |

`POST /ui/v1/settings/panel`，body `{listen_addr, listen_port, entry_prefix, tls_mode, tls_cert, tls_key}`（字符串）→ `{ "data": { "message": "..." } }`；校验失败 400 `shape.invalid`，无权限 403 `auth.forbidden`，CSRF 失败 403 `auth.csrf_invalid`。

其余写动作同形（均为 POST + `x-csrf-token`）：

| 路径 | body | 成功返回 |
|---|---|---|
| `/ui/v1/settings/password` | `{old_password, new_password, confirm_password}` | `{message, csrf_token}`，并下发新会话 Cookie |
| `/ui/v1/settings/totp/setup` | 无 | `{secret, otpauth_uri, message}` |
| `/ui/v1/settings/totp/enable` | `{code}` | `{backup_codes[], message}`（备份码仅此一次） |
| `/ui/v1/settings/keys` | `{public_key, label}` | `{key_id, message}`；仅 Admin |
| `/ui/v1/settings/keys/{id}` | 无 | `{message}`；仅 Admin |
| `/ui/v1/settings/menu` | `{action, key?, layout?, width?, max?}` | `{message}`；偏好只写当前账号，动作与旧表单同源（`up`/`down`/`hide`/`show`/`pin`/`unpin`/`layout`/`width`/`reset`） |
| `/ui/v1/settings/docker` | `{registry_mirror, image_prefix}` | `{message}`；仅 Admin，落盘/回滚/审计与旧表单同源 |
| `/ui/v1/settings/catalog` | `{enabled, channel, mirrors, public_key}` | `{message}`；`mirrors` 为换行/逗号分隔串（只收 http/https，去重去尾斜杠），`public_key` 留空=删行回内置；启用时镜像不得为空；仅 Admin，审计 `settings.catalog.update`，**重启生效** |

**菜单设置与 Docker 设置（第二十二批）**

- `GET /{p}/settings/menu`、`GET /{p}/docker/settings` 交付 budding 壳页；旧 SSR 已随 `/{p}/m/core/*` 深链删除（2026-11-18）。
- 菜单导航的 href 改指向规范路径 `/{p}/settings/menu`、`/{p}/docker/settings`，不再以 `/m/core/...` 作为产品入口；旧 `/{p}/settings/docker` 随 URL 分组调整于 2026-11-20 下线（现直接 404）。
- `GET /ui/v1/settings/menu` → `{layout, width, max_width, groups[{key,label,items[{key,label,href,hidden,pinned,pinnable,plugin,icon}]}]}`；读对登录用户开放（偏好按账号隔离）。页面用「布局按钮 + 内容宽度表单 + 分组表格」，行内「↑ / ↓ / 显隐 / 固定」，底部「恢复默认」（确认后 `action=reset`）。
- `GET /ui/v1/settings/docker` → `{registry_mirror, image_prefix, runtime_index_url, can_admin}`；读对登录用户开放，`can_admin=false` 时页面只读提示。`runtime_index_url` 是**只读的生效地址**（由 `[catalog].mirrors` 首项 + 渠道 + 类型文件名推出，这里给 PHP 那份，同目录还有 `node.json` / `rust.json`，契约 §4.5），不随写操作提交。写操作仅 Admin，失败按 JSON 信封返回（不 PRG），成功刷新页面。

**运行环境详情（第二十三批）**

- `/sites/runtimes` 列表新增「安装运行环境」表单（类型来自 `GET /ui/v1/runtimes/catalog`；版本：三类各一份下拉 `version_php` / `version_node` / `version_rust`，选项来自 `version_indexes.<kind>`，`version_custom` 手填优先；页头「刷新版本清单」依次走 `GET /ui/v1/runtimes/versions?refresh=true&kind=php|node|rust`，口径见契约 §4.5）与「镜像参数」表单（`GET|POST /ui/v1/runtimes/images`）。
- `/sites/runtimes/{id}` 改为真实原生页（原占位与旧版链接删除）：`GET /ui/v1/runtimes/{id}` 一次返回运行环境行、PHP 参数、Node 配置、端口、扩展清单、配置文件列表、当前选中的配置文件内容（`?file=key`）、绑定站点与 `config_mounts_stale`。
- 写操作：生命周期按钮（start/stop/restart/rebuild/sync/delete）走 `POST /ui/v1/runtimes/{id}/action/{action}`，有绑定站点时前端先确认；`POST .../probe` 只回显实测版本；PHP 参数、Node 配置、端口、配置文件、PECL、克隆、解绑各有独立端点，全部复用 `runtime_cmd` 与既有动作权限。
- 扩展表行内「安装 / 卸载」调用 `POST /ui/v1/runtimes/{id}/extensions/{key}/{op}`；批量端点 `POST .../extensions/batch` 已登记，当前页面按单项操作。
- 详情聚合仍是 Admin-only（与旧页同权限）；viewer 直接请求 403，菜单不可见。

**Web 服务页（第二十四批）**

- `GET /{p}/sites/web` 交付 budding 壳页；壳页不做角色分流，数据接口仍是 Admin-only（viewer 请求 403）。
- `GET /ui/v1/web` → `{status, install, config{main_path,main_content,include_path,include_content,sites[],params}, modules, can_admin}`，与旧页同一数据源（`nginx_status`、`site_install_progress`、`nginx_config_view`、`nginx_modules`）。
- `GET /ui/v1/web/logs?load=&kind=&lines=&level=&status=&q=&offset=`：未 `load` 时不触碰文件，返回读取范围、状态码分布、截断标记、行数据与拼好的 `text`。
- 页面拆三级子视图（2026-11-17）：`/{p}/sites/web` 状态、`/config` 配置、`/logs` 日志、`/modules` 模块，每次只渲染当前视图（详见 `01-SCOPE.md` §2.3.1「三级子视图登记」）。
- 配置视图（2026-12-03）：三块内容改为纵向 `tabs`（主配置 / 性能参数 / 包含与站点），主配置用 `code` 组件编辑（节点级 `value` + `saveApi` 直发 `POST /ui/v1/web/config`，保存成功 `refreshPage`）；性能参数表单用 `layout:"inline"` 紧凑排布。1.9.0 起上游 `direction:"vertical"` 原生就是「左侧导航 + 右侧内容」两列，宿主已删除 `.skiff-side-tabs` 补丁类与对应 CSS。
- 日志视图（2026-12-03）：筛选表单改 `layout:"inline"` 并新增「自动刷新」；**筛选只改写当前地址 query 后 `refreshPage`，不再整页跳转**。正文由页面内 `service` 拉 `GET /ui/v1/web/logs`（进入即取，默认访问日志 200 行），`autoRefresh` 由 `?auto=` 秒数决定；`service` 作用域是宿主原样信封，正文 / 统计 / 路径分别绑定 `${data.text}`、`${data.status_counts}`、`${data.path}`，状态码分布用 chip，正文用只读 `code` 查看器。三级子导航节点加 `flex-shrink-0`，长页面不再把它压成 0 高。
- 模块视图（2026-12-03）：版本 / 模块数 / 编译参数数三块指标卡；编译参数逐行 `code` 块；静态模块表按 HTTP / Stream / 其他分类，标注「静态模块，只读」。下方「动态模块」区（2026-12-03 第二轮）支持在线启用 / 停用镜像自带的 `.so`（geoip / image_filter / xslt），并为第三方模块（vts / brotli）提供「构建 → 启用 → 停用 → 删除产物」闭环；构建进度按 3s 轮询 `GET /ui/v1/web/modules/build`。
- 写操作：`POST /ui/v1/web/config`（主配置，`nginx -t` + reload）与 `POST /ui/v1/web/params`（性能参数）；模块 `POST /ui/v1/web/modules/action/toggle|build|remove`（审计 `web.module_toggle` / `web.module_build` / `web.module_remove`）。HTML 表单路径已删除，写入统一经 `nginx::apply_main` / `apply_params`，审计事件 `nginx.config.save` / `nginx.params.save` 不变。失败返回 400 并保留错误文本，不伪装成功。
- 动态模块落盘（2026-12-03）：启用状态只由内核托管的 `<web_root>/nginx/modules.conf` 表达（`load_module` 清单，写经 `AdminFs::write_kernel`），主配置用 `include /www/nginx/modules.conf;` 引入；每次改写先 `nginx -t`，失败回滚并返回原因。构建产物落在 `<web_root>/nginx/modules`（随 `/www` 挂进容器），构建用一次性同镜像容器执行，作业类型 `web.module.build`。
- 骨架：`GET /ui/v1/web?view=status|config|logs|modules&schema=true` 由 `handlers/ui/web_page.rs` 产出，壳脚本只 fetch + `prepareServerSchema`；`webSchema` / `webEnvButton` / `webStepState` / 安装轮询已删。
- 安装进度是表格 `source.autoRefresh = 2000`，由框架轮询；离开页面或节点隐藏自动停止。原先脚本里的 `setTimeout` + `document.querySelector` 改写 DOM 的路径已移除。
- 运维按钮（2026-11-24 调整）：**安装 / 启停 / 重启**进页头 `content.actions`；**重新安装 / 删除容器**留在正文「重新安装与删除」卡片（破坏性动作不占页头）。显隐由服务端按 `container_state` 与安装是否进行中决定，动作 `skiffWebEnv` 留在脚本。
- 安装告警只在**进行中 / 失败 / 中断**时出现，正文一行结论（状态或失败原因），明细走步骤表（进行中轮询 2s，失败态快照）；**已完成收敛为页尾「最近一次安装」摘要卡**（一行 + 「查看任务详情」→ `/tasks/jobs/<id>`）。

### 5.15 商店（第八批）

- `GET /{p}/plugins/store` 与 `GET /{p}/docker/store` 交付 budding 壳页；旧 SSR 商店页已删除（2026-11-18）。两端各自读 `/ui/v1/store` 渲染：插件页取 `plugins`、Docker 页取 `docker_apps`；内核升级面板已于 2026-12-09 从插件页撤下（点击率低，与「只做插件/应用模板」的分区口径不符）。
- `GET /ui/v1/store?scope=plugins|docker_apps&q=&category=&page=&refresh=1` 与旧页面共用 `store::load_view`：同一目录快照、同一可安装版本判定。
- 安装分两段任务（任务中心作业，`target_type=plugin`）：
  1. `POST /ui/v1/store/plugins/{id}/install` → 提交 `plugin.prepare` 作业并立即返回 `{job_id}`；作业内调用 `store::prepare`（下载、摘要/大小、验签、版本与降级校验），成功结果带权限确认数据；审计动作与旧链路一致（`store.install`）。
  2. `POST /ui/v1/plugins/confirm` → 同步校验令牌/信任/兼容性后提交 `plugin.install` 作业并返回 `{job_id}`；作业内执行安装、授权落库与暂存包清理（`plugin.install` 审计）。
- 进度：页面提交后轮询 `GET /ui/v1/plugins/install/{job_id}`（准备/安装两段共用），按 `status` 展示进行中/失败原因；成功时准备段读 `result.confirmation` 渲染确认页，安装段读 `result.id` 并跳转 `redirect_to`。
- 骨架：`GET /ui/v1/store?schema=true` 由 `handlers/ui/store_page.rs` 产出（单分区表格 + 搜索/分类/分页 + 插件页升级通道），壳脚本只 fetch；`storeSchema` / `storeItemTable` 已删。安装动作留在脚本（`skiffStoreInstall` → `skiffStoreConfirm` 两步串行，第二步依赖第一步回传的一次性 token）。
- 升级包下载：`POST /ui/v1/store/upgrades/{version}/download`（Admin + `x-csrf-token`）只做目录启用/公钥判定后提交 `upgrade.download` 作业，返回 `{job_id, version, status}`；下载、摘要校验、暂存与 `upgrade.download` 审计都在作业内完成，页面按 `/ui/v1/jobs/{job_id}` 轮询。2026-12-09 起商店页已不渲染内核升级面板（`data.upgrade` 不再下发），端点保留给内部调用与用例。

**字段表（冻结，只增不改）**

`GET /ui/v1/store` → `{ "data": { state, message, channel, seq, fetched_at, source, allow_unsigned, key_configured, can_install, scope, q, cat, categories[], page, pages, total, sections[] } }`

| 字段 | 类型 | 说明 |
|---|---|---|
| `state` | `{code,label}` | `disabled` / `fresh` / `cached` / `offline` / `rejected` |
| `message` | string | 目录状态说明（与旧页面提示条同一文案） |
| `channel` / `seq` / `fetched_at` / `source` | string | 目录元信息；空值由前端显示 `—` |
| `allow_unsigned` / `key_configured` | bool | 开发态放行 / 固定公钥已配置 |
| `can_install` | bool | 插件分区是否给安装入口 |
| `scope` | string | `plugins` / `docker_apps`，决定页面分区与筛选表单 base |
| `q` / `category` | string | 当前关键字与分类筛选（原样回填表单） |
| `categories[]` | array | 当前分区的分类选项（服务端从条目去重收集） |
| `page` / `pages` | number | 当前页与总页数（每页 20 条） |
| `total` | number | 当前过滤条件下的条目数 |
| `sections[]` | array | `{title, hint, installable, items[]}`；插件页为「插件」，Docker 页为「应用模板」 |
| `sections[].items[]` | array | `{name, display_name, version, version_count, versions, categories, source, updated_at, compatibility, note, warn, installable, action, install_note}` |

`POST /ui/v1/store/upgrades/{version}/download` → `{ "data": { job_id, version, status } }`（作业类型 `upgrade.download`，见 [SKIFF_SERVER §13](../../plugin/SKIFF_SERVER/06-RELEASE_MIRROR.md)；`data.upgrade` 已于 2026-12-09 从商店页撤下，本端点暂无页面入口）

`POST /ui/v1/store/plugins/{id}/install` body `{version?}` → `{ "data": { job_id, id, status } }`

`GET /ui/v1/plugins/install/{job_id}` → `{ "data": { job_id, kind, status, phase, phase_label, progress, error, result, redirect_to } }`；`kind` 为 `plugin.prepare` 或 `plugin.install`，`status` 为 `queued` / `running` / `succeeded` / `failed` / `cancelled`。

准备段 `result.confirmation` = `{ token, id, name, version, api, key_id, signed, permissions[], resources[], required_resources[], optional_resources[], interop_provides[], interop_consumes[], requires[], egress[], channel, source }`

`POST /ui/v1/plugins/confirm` body `{token, grant[], resource[], extra_resource}` → `{ "data": { job_id, id, status } }`；作业成功后轮询结果含 `result.id` 与 `redirect_to`。

错误码：目录未启用 404 `lookup.not_found`；未配公钥 / 包校验或版本失败 400 `shape.invalid`；无 `PluginManage` 403 `auth.forbidden`；CSRF 失败 403 `auth.csrf_invalid`。

### 5.16 插件（第九批）

- `GET /{p}/plugins/installed`、`GET /{p}/plugin/{id}` 交付 budding 壳页；旧 SSR 列表与信息页已随 `/{p}/m/core/*` 删除（2026-11-18）；数据走 `/ui/v1/plugins`。
- 插件中心只有一个侧栏入口 `core/plugins/installed`；`/{p}/plugins/installed` 与 `/{p}/plugins/updates` 由 `SUBVIEWS` 输出三级菜单「已安装 / 可更新」。发现页已下线；旧 `?tab=` 仍只认 `installed` / `updates`（2026-12-05 调整）。
- **插件功能页原生化**：`api = "1.3"` 起视图可声明随包 schema（`ui/schema/<name>.json`，安装期静态校验）；`/{p}/plugins/{id}/{view}` 由壳页加载 `GET /{p}/plugins/{id}/schema/{view}` 后原生渲染，数据与写操作经 `skiffPluginRpc` 走既有 `POST /rpc`（CSRF + 权限 + 审计）。未声明 schema 的视图在页内展示明确错误，旧 SSR/iframe 工作台已删除。功能页、schema 与 RPC 权限统一为 `PluginManage`（§4.4）。
- 插件详情页把声明的功能页以纯文本列出，并说明原生 schema 渲染与旧 SSR 兼容关系。
- 启停 / 卸载分别复用 `plugins::apply_toggle`、`plugins::apply_remove`（停进程、审计、任务回收、菜单偏好清理语义不变）。
- 上传安装包（发现页）与 RPC 桥仍未原生渲染，也不从新页面跳旧页；商店安装已原生可用。
- 骨架：`GET /ui/v1/plugins?tab=&schema=true` 与 `/ui/v1/plugins/{id}?schema=true` 由 `handlers/ui/plugins_page.rs` 产出（三个页签的内容块 + 信息页卡片），壳脚本只 fetch；`pluginsSchema` / `pluginCard` / `pluginInfoSchema` 已删。启停 / 卸载 / RPC 仍是宿主动作。

**字段表（冻结，只增不改）**

`GET /ui/v1/plugins` → `{ "data": { plugins[], enabled_count, disabled_count, can_admin, allow_unsigned, reduced_allowed } }`

`plugins[]`：`{id, name, version, api, status:{code,label}, enabled, key_id, signed, reduced, running, requires, permissions, grants, takedown_note}`

`GET /ui/v1/plugins/{id}` → `{ "data": { plugin, grants[{kind,value}], interop_provides[], interop_consumes[], menus[{label,href,icon,children[{label,href,icon}]}], entry_href, can_admin, allow_unsigned, reduced_allowed } }`

`POST /ui/v1/plugins/{id}/toggle` → `{ "data": { id, enabled } }`

`POST /ui/v1/plugins/{id}/delete` body `{delete_data?}` → `{ "data": { id, redirect_to } }`

错误码：插件不存在 404 `lookup.not_found`；无 `PluginManage` 403 `auth.forbidden`；CSRF 失败 403 `auth.csrf_invalid`。

### 5.17 文件管理（第十一批）

- `GET /{p}/files` 交付 budding 原生页：**平铺目录 + 面包屑，不做目录树**（负责人定案：禁止树形；原 F3 缺口按降级口径关闭）。
- `GET /ui/v1/files?path=` 返回 `{path,parent,roots[],entries[],truncated,max_edit_bytes,upload_chunk_bytes}`；条目 `{name,path,dir,symlink,size,mtime,mode,owner,nlink,link_target}`，`mtime` 为 RFC3339 UTC 或 `null`（D9）。默认路径是 Web 根；授权沿用 `FILE_BROWSE`（仅 Admin），路径硬拒 / 配额 / 审计仍由 `AdminFs` + `skiff-fs` 单一来源决定。
- 写动作：`POST /ui/v1/files/mkdir`（`FILE_WRITE`）、`POST /ui/v1/files/rename`（`FILE_WRITE`）、`POST /ui/v1/files/remove`（`FILE_REMOVE`，进回收站并回传 `trash_id`）；均要求 `x-csrf-token`，失败按 `AppError` 信封返回。
- 目录内容用 `table`（表头 + 列对齐：名称 / 大小 / 修改时间 / 权限 / 属主，`height: 520` 虚拟滚动），
  行点击经 `skiffFileOpen` 进目录或打开文件；「操作」列只放高频三项（下载 / 重命名 / 删除），
  复制 / 权限 / 属主 / 压缩 / 解压收进行展开区（展开区首行显示完整路径）。导航入口（上级目录 /
  刷新 / 回收站 / 配额）收进「位置」卡。下载仍走既有 `GET /{p}/files/download`。
- 上传走宿主 `PlatformAdapter.upload`：前端按服务端下发的 `upload_chunk_bytes`（256 KiB）切片，逐片 POST 既有 `/{p}/files/upload?path=&offset=`（同一授权、同一审计），按字节上报进度，组件负责进度、取消与重试。**宿主必须同时注入 `platform.request`**：上游 `createPlatformAdapter` 只在提供 `request` 时保留 `upload`。
- 终端不在本批：仍待 WS 契约与 terminal Pack（待第 4 组）。
- 骨架：`GET /ui/v1/files?path=&schema=true`（目录）、`/ui/v1/files/read?path=`（查看）、`/ui/v1/files/trash`、`/ui/v1/files/quotas` 均由 `handlers/ui/files_page.rs` 产出；壳脚本只 fetch，`filesSchema` / `fileRowSchema` / `fileViewSchema` / `filesTrashSchema` / `filesQuotasSchema` 已删。
- 行操作模板落静态资产 `static/budding/pages/_file-row.json`（6 个 dialog，用 JSON 写比在 Rust 里拼更可读），
  由 `files_page.rs` 用 `include_str!` 内联后按按钮文案分流：`下载 / 重命名 / 删除` 进表格操作列，其余进展开区。
  模板使用表格的**扁平行字段**（`${path}` / `${name}` 等），不再有 virtual-list 的 `item.` 前缀。该文件不是页面，不经路由加载。
- 留在脚本的是**动作体**：`skiffFileOpen`（路径编码 + 目录/文件分流）、`skiffFileDownload`、分片上传、chmod / chown（`uid` / `gid` 必须发数字）、归档 / 解压。
- 旧 SSR（浏览 / 回收站 / 配额）已删除（2026-11-18）；三个 L3 均为壳页，数据走 `/files/*` 与 `/ui/v1/files*`。
- 回收站与配额已原生化（第二十一批）：`GET /{p}/files/trash`、`/{p}/files/quotas` 交付壳页，入口门禁仍是 `FILE_TRASH_READ` / `FILE_QUOTA_READ`；数据与写操作**直接复用**既有 `GET /files/trash/list`、`POST /files/trash/{restore,purge,clear}`、`GET /files/quotas/list`、`POST /files/quotas/{set,cancel,scan}`（`x-csrf-token`、审计不变），未新增 `/ui/v1` 写入口。（2026-11-26 追记：这些端点当时走的 `commands::file` 转发层已删，处理器直接调 `AdminFs`；见 `docs/impl/KERNEL_ARCH_AUDIT.md`。）
- 回收站表（路径 / 大小 / 删除时间 / 剩余天数）行内「恢复 / 彻底删除」，顶部「清空回收站 / 刷新」；恢复冲突（目标已存在）二次确认 `overwrite`。配额页顶部「设置配额」表单（路径 + 容量/文件数上限，至少一项），配额表（路径 / 已用 / 上限 / 统计）行内「重新统计 / 取消配额」。`GET /ui/v1/files` 只新增 `can_admin`（只增不改），`can_admin` 时才显示两个入口。

