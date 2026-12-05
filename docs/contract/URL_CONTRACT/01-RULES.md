# 路径与动作规则：前缀、命名、同构、方法与副作用、兼容、查询参数（§1–8）

> 上级索引：[URL_CONTRACT.md](../URL_CONTRACT.md) ｜ 拆自 `docs/contract/URL_CONTRACT.md` 原 §1–8（2026-11-16 整理，正文未改）。

---

> 本文是**新增与修改路由的唯一依据**。菜单身份（稳定键、深链）见 [`docs/contract/MENU_CONTRACT.md`](../MENU_CONTRACT.md)，
> 插件页面与 iframe 分工见 [`docs/contract/PLUGIN_UI_CONTRACT.md`](../PLUGIN_UI_CONTRACT.md)；
> 三者的关系：**菜单键稳定、URL 规范、菜单键 ≠ URL**。改 URL 不改菜单键，改菜单键不改本文。

## 1. 总原则

1. **一个资源一套路径**：壳页深链、页面内 JSON 与长连接按资源归位，不额外插 `api` 中缀（文件分组的页面与接口共用 `/{p}/files`，其余资源的 JSON 统一在 `/ui/v1/{资源}`）。
2. **层级只表达归属**：`/{前缀}/{资源}/{标识}/{子资源}`，最多四段（不含前缀与动作）。
3. **动作只出现在末段**：写操作末段必须是动词或明确的动作名，不用 `?do=`、不把动作放中间。
4. **GET 只读，POST 写入**：GET 不产生副作用；所有写入都是 POST 且带 CSRF；下载类 GET 例外见 §6。
5. **规范路径唯一**：旧路径只做兼容（§7），不并行维护两套语义；新增路由不得再产生别名。

## 2. 前缀与例外

| 范围 | 形状 | 说明 |
| --- | --- | --- |
| 页面（壳页回落） | `/{p}/...` | `p` 为安全入口前缀（`config.toml` 的 `entry_prefix`），默认 `p`，运行时可变；只命中白名单前缀（§2.1） |
| 前端 JSON 接口 | `/ui/v1/...` | 无入口前缀；会话 Cookie + CSRF；未认证返回 401；仅 `handlers::ui`（按资源拆分）；只返 JSON |
| 机器 API | `/api/v1/...` | 无入口前缀、Token/会话鉴权，版本号固定；仅 `handlers::api` |
| 探针 | `/healthz` | 无前缀、无鉴权，只回健康状态 |
| 图标 | `/favicon.ico` | 无前缀、无鉴权，返回品牌矢量图标（`image/svg+xml`，`public, max-age=86400`）；页面另用 `<link rel="icon">` 指向 `/{p}/static/favicon.svg?v=<版本>` |

- 代码中一律用 `state.cfg.entry_prefix` 或模板 `ctx.prefix` 拼接，禁止硬编码 `/p`。
- 根路径 `/static`、`/plugins/...`、`/files/...` 一律 404，不能绕过入口前缀。
- `/ui/v1`、`/api/v1`（含根路径）与 `/ui/v1/*`、`/api/v1/*` 均为 JSON 命名空间：未知路径返回 `lookup.not_found`（404），方法不匹配返回 `shape.method_not_allowed`（405），提取器拒绝保持框架状态码（400/415/422 等）并统一为错误信封；`/ui/`、`/api/` 下其它形态仍为 404 页面。

### 2.1 SPA 壳页回落白名单

仅当 `GET` 且路径命中下表前缀（按**路径段边界**匹配，`/{p}/sitesfoo` 不算命中 `/{p}/sites`）时进入页面分支：未认证请求一律 303 到 `/{p}/login?next=...`（与 `/{p}/files` 等注册路由一致，**不先看 `Accept`**）；已认证请求仍需 `Accept: text/html` 才返回壳页，否则 404。

| 前缀 | 说明 |
| --- | --- |
| `/{p}` | 概览根（仅精确匹配） |
| `/{p}/sites` | 网站（列表与新建、运行环境 `runtimes`、Web 服务 `web`、站点详情） |
| `/{p}/docker` | Docker（`containers`、`images`、`networks`、`volumes`、`compose`、`apps`、`settings`） |
| `/{p}/files` | 文件管理（含 `trash`、`quotas`） |
| `/{p}/plugins` | 插件管理（已安装列表、`updates`、`store`；功能页 `/{p}/plugins/{id}/{view}`） |
| `/{p}/plugin` | 单个插件的信息与管理页 `/{p}/plugin/{id}`（单数静态段，避免与 `store/updates` 冲突） |
| `/{p}/settings` | 设置（`security`、`menu`、`ui`） |
| `/{p}/tasks` | 任务与审计（计划任务 `schedules`、任务中心 `jobs`、审计日志 `audit`） |

- 白名单之外仍返回 404（HTML 或 JSON 由 `Accept` 决定），不得回落壳页。
- `POST` 等写请求**永不回落**，即使 `Accept: text/html`。
- `/{p}/static/*`、`/ui/v1/*`、`/api/v1/*`、`/healthz`、`/favicon.ico` 不在白名单内。
- 命中白名单但前端路由不认识时，由前端渲染 404 视图；内核不回退到 `error.html`。
- 白名单变更必须同步本表、`docs/sdui/SDUI_BUDDING_INTEGRATION.md` 与 `main_flow` 测试。

## 3. 资源命名

- 资源段用**复数、小写、中划线**：`containers`、`runtimes`、`settings`、`store`、`tasks`、`jobs`。
- 页面按一级菜单分组落位：网站 `/{p}/sites/*`、Docker `/{p}/docker/*`、插件 `/{p}/plugins/*`、设置 `/{p}/settings/*`、任务审计 `/{p}/tasks/*`；分组段只用于页面，不改变 `/ui/v1` 接口的资源路径。
- 标识段用资源的天然主键：容器/镜像 id、站点数字主键（旧域名/slug 深链仅作兼容跳转）、运行环境 id（`php-8.5`）、任务/作业 id、插件 id（含 `.`）。
- 子资源用**单数**名词：`/{p}/sites/{id}/ssl`、`/{p}/sites/runtimes/{id}/config`、`/{p}/files/trash`。
- 子资源下的集合仍用复数：`/{p}/sites/runtimes/{id}/extensions`。
- 标识含 `/`、空格等字符时由路由层编码，不把多段拼进一个参数；插件 id 的 `.` 不二次编码。
- **唯一单数例外**：插件信息与管理页用 `/{p}/plugin/{id}`，与 `/{p}/plugins/*` 的插件管理页面区分；插件功能页仍是 `/{p}/plugins/{id}/{view}`。

## 4. 页面与页面内 JSON 的归属

页面只有**一个**入口：`GET /{p}[/{白名单前缀}[/{rest}]]` 交同一个 budding 壳页（§2.1），
**没有逐资源的页面路由**（`/{p}/sites/new`、`/{p}/docker/containers/{id}/terminal` 之类都不是独立路由，
只是壳页回落的深链，前端路由自己认）。页面内的数据与动作统一走 `/ui/v1/{资源}`：

| 页面（壳页回落） | 页面内 JSON（`/ui/v1`） |
| --- | --- |
| `/{p}/docker/containers` | `GET /ui/v1/containers`、`POST /ui/v1/containers` |
| `/{p}/sites` | `GET /ui/v1/sites`、`POST /ui/v1/sites` |
| `/{p}/settings/security` | `GET /ui/v1/settings/security`、`POST /ui/v1/settings/panel`、`/ui/v1/account/password` |

文件分组现已与其它资源一致：页面 `/{p}/files`（含 `/{p}/files/trash`、`/{p}/files/quotas`）走
壳页回落，全部 JSON 接口收口到 `/ui/v1/files/*`（列表/读写/上传/下载/回收站/配额）。形态门禁
`fs_capability` 挂在 `/ui/v1/files` 子路由上：`SKIFF_FORM=docker` 受限形态下文件管理一律 403。

长连接与轮询落在资源段下，不带 `/ui/v1`（它们要走会话 Cookie 与入口前缀）：

| 形态 | 形状 | 示例 |
| --- | --- | --- |
| 列表 / 详情 | `GET /ui/v1/{资源}[/{id}]` | `/ui/v1/containers`、`/ui/v1/jobs/{id}` |
| 日志尾随（SSE） | `GET /{p}/{资源}/{id}/logs/stream` | `/{p}/tasks/jobs/{id}/logs/stream` |
| 终端（WS） | `POST /{p}/containers/{id}/exec/ticket` 换一次性票据，再 `GET /{p}/containers/{id}/exec?ticket=` | §6.2 |

## 5. 动作命名

### 5.1 规则

- 资源**集合**：`GET /ui/v1/{资源}` 列表；`POST /ui/v1/{资源}` 创建（**不写** `/create`，集合 POST 即创建）。
- 资源**单体**：`GET /ui/v1/{资源}/{id}` 查看；`POST /ui/v1/{资源}/{id}` 更新（路径不加 `update`；
  子资源字段各自的写入口优先，如 `POST /ui/v1/sites/{id}/config`）。
- **动作型操作**：末段显式动词，参数放 JSON body 或查询串，不放进路径（通配动作见 §5.3）。
- `delete` 与 `remove` 分工（**按资源归属**，不按语义强弱）：
  - `delete`：面板管理资源的删除动作（站点、计划任务、插件、镜像、网络、卷、文件入回收站）。
    文件 `delete` 是面板资源语义；底层仍可映射到 `skiff-fs` 的 `remove` 动词，不要求 URL 与内部函数同名。
  - `remove`：仅保留在容器引擎动作 `POST /containers/{id}/remove`，表示 Docker 容器生命周期操作。

### 5.2 动词表（新路由只许用这些）

| 动词 | 语义 | 示例 |
| --- | --- | --- |
| `（集合 POST）` | 新建资源 | `POST /ui/v1/sites`、`/ui/v1/runtimes`、`/ui/v1/containers`、`/ui/v1/networks`、`/ui/v1/volumes` |
| `config` / `params` | 保存配置（资源已存在） | `POST /ui/v1/sites/{id}/config`、`/ui/v1/web/params`、`/ui/v1/settings/panel` |
| `delete` | 删除面板管理资源 / 文件入回收站 | `POST /ui/v1/sites/{id}/delete`、`/ui/v1/tasks/{id}/delete`、`/ui/v1/plugins/{id}/delete`、`/ui/v1/images/{id}/delete`、`/ui/v1/files/delete` |
| `remove` | Docker 容器引擎动作（仅限容器通配动作） | `POST /ui/v1/containers/{id}/remove` |
| `toggle` | 启用/停用、开关 | `POST /ui/v1/plugins/{id}/toggle`、`/ui/v1/tasks/{id}/toggle` |
| `run` | 立即执行一次 | `POST /ui/v1/tasks/{id}/run` |
| `cancel` | 取消进行中的作业/配额 | `POST /ui/v1/jobs/{id}/cancel`、`/ui/v1/files/quotas/cancel` |
| `retry` | 重试失败作业 | `POST /ui/v1/jobs/{id}/retry` |
| `install` | 安装扩展、组件或包 | `POST /ui/v1/store/plugins/{id}/install`（提交 `plugin.prepare` 作业）、`/ui/v1/web/install`、`/ui/v1/runtimes/{id}/extensions` |
| `confirm` | 落实上一步的暂存结果 | `POST /ui/v1/plugins/install/confirm`（凭 24 位令牌提交 `plugin.install` 作业） |
| `restore` / `purge` / `clear` | 回收站恢复/彻底删除/清空 | `POST /ui/v1/files/trash/restore\|purge\|clear` |
| `pull` | 拉取镜像 | `POST /ui/v1/images/pull` |
| `validate` / `up` / `down` | Compose 校验/启动/停止 | `POST /ui/v1/compose/validate\|up\|down` |
| `probe` / `clone` / `publish` / `unbind` | 探测/克隆/发布端口/解绑站点 | `POST /ui/v1/runtimes/{id}/probe\|clone\|publish`、`/ui/v1/runtimes/{id}/sites/{domain}/unbind` |
| `batch` | 批量操作（参数在 body） | `POST /ui/v1/sites/batch` |
| `scan` / `set` | 用量扫描/设置上限（fs 配额专用） | `POST /ui/v1/files/quotas/scan\|set` |
| `download` | 下载产物到暂存 | 只读下载走 GET：`GET /ui/v1/files/download?path=`；升级包落暂存并记审计，故为 `POST /ui/v1/store/upgrades/{version}/download` |

### 5.3 通配动作（仅允许已有白名单）

以下四段通配由 handler 内白名单校验，新增动作必须同时改白名单与本文：

- `POST /ui/v1/containers/{id}/{action}`（start/stop/restart/kill/…）
- `POST /ui/v1/sites/{id}/{action}`（start/stop/restart/rebuild/…）
- `POST /ui/v1/runtimes/{id}/{action}`（静态子资源与 `/new` 等优先匹配，action 仅在末段）
- `POST /ui/v1/compose/{project}/{action}`

通配段必须注册在静态动作之后（如 `backup` 早于 `{action}`），避免被吞。

## 6. 方法与副作用

| 方法 | 用途 | 约束 |
| --- | --- | --- |
| GET | 页面、列表、详情、下载、SSE/WS 握手 | 不产生业务副作用；`download` 只落暂存并校验摘要 |
| POST | 全部写入、动作、登出 | `/ui/v1/*` 的写操作必须带 `x-csrf-token` 头；权限按资源判定 |
| DELETE / PUT / PATCH | **不使用** | 统一 POST + 末段动词，避免代理与表单兼容问题 |

- 写操作一律 POST 到 `/ui/v1/*` 的动词端点（如 `POST /ui/v1/sites/{id}/delete`），没有页面级表单提交。
- 长连接：`GET /{p}/containers/{id}/logs/stream`（SSE）、`GET /{p}/tasks/jobs/{id}/logs/stream`（SSE）、`GET /{p}/containers/{id}/exec`（WS，需先 `POST /{p}/containers/{id}/exec/ticket` 换一次性票据）。
- 失败回执：`/ui/v1/*` 一律 JSON 信封（`{"error":{code,status,message,field,retryable}}`），不在 URL 里表达成败，也不做 PRG 跳转。
- `/ui/v1/*` 的写操作一律 POST + CSRF；未认证引导与登录为 `GET /ui/v1/auth/login` 与 `POST /ui/v1/auth/login`（登录用签名 CSRF token + 来源判定，CSRF 放 JSON 体 `csrf` 字段）；`POST /ui/v1/session/logout`、`account/password`、`account/totp/setup`、`account/totp/enable` 为认证类入口（登录态自服务，仍校验 `x-csrf-token` 与本人会话）。
- `/ui/v1/*` 未认证返回 401 JSON，不做 303；已认证但权限不足返回 403 JSON。
- **强制改密会话**（用户标志 `must_change_password=true`，Cookie 与 Bearer 会话同口径）只允许：静态资源、`GET /{p}/settings/security`、`GET /ui/v1/session|routes|page|settings/security`、`POST /ui/v1/account/password`、`POST /ui/v1/session/logout`。其中 `/page` 的 `path` 解码后必须恰为 `settings/security`，`/routes` 固定下发设置 → 安全设置最小分支，`GET /settings/security` 裁剪面板路径/证书路径/信任公钥/待启用 TOTP 秘密。其他页面 303 到 `?force=1`，其他 `/ui/v1`、`/api/v1` 请求 403 `auth.forbidden`；独立 API Token（有 scope，非用户会话）不受此限制。
- 写入口的守卫顺序固定为**先权限、后 CSRF**：无权限主体得到 `auth.forbidden`（403 JSON），不会先看到 `auth.csrf_invalid`。Docker 对象级授权（`protected` 对象）需要先解析容器，保留在 CSRF 之后，但角色门（`policy.check(actor, verb, None)`）仍在 CSRF 前。Compose 组同此顺序：Basic 档不提供 `ComposeUp/Down`，管理员在该档得到档位拒绝（`auth.forbidden`），CSRF 语义由 Lifecycle 档用例单独覆盖。

## 7. 兼容与下线

旧路径只保留**可验证的兼容**，不复制业务实现。当前唯一活跃的前缀兼容是入口前缀变更后 24 小时内：
`GET /{prev}[/{*rest}]` 302 到 `/{p}[/{rest}]`，原始查询串逐字节保留；不转发 POST，也不复制业务实现。
`/{p}/files/api/*` → `/{p}/files/*` 的 308 已于 2026-11-23 随文件接口收口到 `/ui/v1/files/*`
一并下线（见 `docs/changes/2026-11-23.md`）。

- 跳转状态码按语义选择：未登录/改密引导用 303；短期旧入口迁移用 302；永久且不会改变归属的路径规范化可用 301。站点 slug → 数字 ID 兼容跳转保留 303：旧域名可能重新绑定到其他站点，不做永久缓存。不得让写请求依赖 301/302/303 改写方法。
- 兼容清单只减不增。删除某条兼容前，先在 `docs/changes/` 记一次「已下线」并确认仓库内无引用。
- 新增兼容时必须在 `crates/web/tests/main_flow/` 补跳转目标用例。
- **不在上表的一律 404**：页面与页面内表单已全部由 budding 壳页 + `/ui/v1/*` 承载，旧 SSR 路由删掉即删，
  不做 301/308。销毁清单（每次下线追加一行，便于回溯）：
  - 2026-11-18：`/{p}/sites/env[/{*rest}]`（运行环境旧路径 20+ 条）、`/{p}/m/core/{*rest}`。
  - 2026-11-19：`GET /{p}/containers/rows`（htmx 局部片段）。
  - 2026-11-19：`/{p}/m/{*rest}` 全量删除；页面级写路由（containers / sites / runtimes / images / networks / volumes /
    compose / tasks / jobs / store / plugins / settings / audit / docker-settings）、`/{p}/logout`、`/{p}/password`、
    `/{p}/totp*`、`POST /{p}/plugins/install`（multipart 上传）一并删除。
  - 2026-11-23：`/{p}/files/*` 遗留文件处理器（22 路由，含 `page`/`trash_shell`/`quotas_shell` 壳页与 `tree`）、
    `/{p}/files/api/*` 308 兼容；JSON 全收口到 `/ui/v1/files/*`，页面改壳页回落。
  - 2026-12-05：UI 内部地址规范化，旧地址直接下线、不设别名：`/sites/list`→`/sites`、
    `/plugins/installed`→`/plugins`、`/tasks/scheduled[/{id}]`→`/tasks/schedules[/{id}]`、
    `/docker/store`→`/docker/apps`；`/ui/v1/pages/{sites,containers}-new`→`/{sites,containers}/new`；
    `/files/{trash,quotas}/list`→`/files/{trash,quotas}`；`/files/remove`、镜像/网络/卷 `/{id}/remove`
    →`/delete`；`/sites/{id}/backup`→`/sites/{id}/backups/schedule`；
    `/runtimes/{id}/action/{action}`→`/runtimes/{id}/{action}`；
    `/web/modules/action/{toggle,build,remove}`→`/web/modules/{toggle,build,delete}`；
    `/settings`（安全快照）→`/settings/security`；`/settings/password|totp/*`→`/account/*`；
    `/settings/keys/{id}` 撤销→`/settings/keys/{id}/delete`；`/plugins/confirm`→`/plugins/install/confirm`。
    查询参数同步收口：`with_schema=true`→`schema=true`、`cat=`→`category=`（审计 / 商店）、
    站点日志 `part=`→`stream=`。
  - 2026-11-24：`/{p}/tasks`、`/{p}/tasks/{id}`、`/{p}/jobs`、`/{p}/jobs/{id}`、`/{p}/jobs/{id}/logs`、
    `/{p}/settings/audit`（收编为 `/{p}/tasks/scheduled`、`/{p}/tasks/jobs`、`/{p}/tasks/audit`；SSE 同步迁到
    `/{p}/tasks/jobs/{id}/logs/stream`）。


## 8. 查询参数

- 一律**小写、单数、无下划线**；只用于只读筛选、分页、页内标签与轮询游标。
- 服务端实际读取集合（按端点使用，不代表每个端点都接受）：
  - 列表/分页：`q`、`limit`、`cursor`、`page`、`category`、`scope`、`filter=error`、`project`、`tab`；
  - 站点/运行环境/日志：`stream`、`tail`、`type`、`kind`、`view`、`status`、`level`、`lines`、`offset`、`auto`、`load`、`file`、`id`、`after`；
  - 文件：`path`（列表/读取/下载/上传）、`offset`（分片上传字节偏移）；
  - 页面装配：`schema=true`（要页面骨架）、`path`（相对入口的壳页路径）、`search`（原始查询串，仅 `/ui/v1/page`）；
  - 商店：`refresh=1`；插件工作台：`legacy=1`、`open`、`menu`、`tab`、`nonce`；静态资源：`v`。
- `force=1` 只用于强改密页面地址与前端状态，不是通用“强制刷新”参数。`sort` / `order` / `hidden` / `ini` / `port` 当前无服务端读取方，不得在新前端中当作已支持能力；需要时先实现并回到本节登记。
- 认证类例外：`next`（登录后跳转，只接受当前或兼容旧入口前缀下的站内路径）、`u`（用户名预填，兼容 `username`）。
- 写操作的参数放**请求体**：`/ui/v1/*` 用 JSON body；文件上传用原始字节 body，`path/offset` 仅作传输定位。例外：分片上传的 `path/offset` 与 SSE/日志游标 `after` 位于查询串；它们是传输定位参数，不是业务动作参数。
- 新增参数必须先在本节登记；同义参数合并为一个，不新增别名。未知查询参数当前由 serde/手工解析忽略，不构成能力声明。
