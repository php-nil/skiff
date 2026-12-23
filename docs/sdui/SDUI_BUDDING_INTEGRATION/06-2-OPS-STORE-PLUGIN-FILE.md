# 商店、插件、文件（§5.15–5.17）

> 上级：[06-BRIDGE-PAGES-B.md](06-BRIDGE-PAGES-B.md) ｜ 主题入口：[SDUI_BUDDING_INTEGRATION.md](../SDUI_BUDDING_INTEGRATION.md)

---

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

`POST /ui/v1/store/upgrades/{version}/download` → `{ "data": { job_id, version, status } }`（作业类型 `upgrade.download`，见 [SKIFF_SERVER §13](../../../../plugin/SKIFF_SERVER/06-RELEASE_MIRROR.md)；`data.upgrade` 已于 2026-12-09 从商店页撤下，本端点暂无页面入口）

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
