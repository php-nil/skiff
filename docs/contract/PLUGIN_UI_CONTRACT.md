# 插件 UI 路由与视图契约

> 本文回答一个问题：**插件的「信息 / 管理」与「功能界面」分别由谁渲染、放在哪个 URL、manifest 怎么声明。**
> 菜单树、深链键格式、用户偏好与布局不在本文重复定义，统一见 [`docs/contract/MENU_CONTRACT.md`](MENU_CONTRACT.md)。
>
> 一句话结论：`/{p}/plugin/{id}` 是内核渲染的插件信息与管理页；插件只负责 `/{p}/plugins/{id}/<view>` 里的功能内容。
>
> **原生化**：插件功能页由**随包 Schema 原生渲染**（`api = "1.3"` 起，`ui/schema/<name>.json`，
> 安装期静态校验）。旧 iframe 工作台与 `[[ui]]` 旧包入口已彻底删除：未声明 schema 的视图
> 由壳页展示明确错误，不再回落到 SSR / iframe。新壳的安全边界见 §4.0。

## 1. 路由分工

所有路由都在入口前缀 `/{p}`（默认 `p`，见 `config.toml`）之下。根路径 `/static`、`/plugins/...` 一律 404，插件资源不得绕过入口前缀。

| 路由 | 方法 | 渲染方 | 说明 |
|---|---|---|---|
| `/{p}/plugins/{installed,discover,updates}`、`/{p}/plugins/store` | GET | 内核 | 插件中心（已安装 / 发现 / 可更新 / 商店） |
| `/{p}/plugin/{id}` | GET | 壳页 | **插件信息与管理页**：数据来自 `GET /ui/v1/plugins/{id}` |
| `/{p}/plugins/{id}/{view}` | GET | 壳页 | **插件功能页**：交壳页读取随包 schema 原生渲染；未声明 schema 的视图展示明确错误 |
| `/{p}/plugins/{id}/schema/{view}` | GET | 内核 | 返回该视图的随包 schema JSON（`application/json`，`no-store`）；要求 `PluginManage`，与 RPC 同权限；运行期解析失败返回 400（`shape.plugin_schema`） |
| `/{p}/plugins/{id}/rpc` | POST | 内核代发 | 父页面代发插件 RPC，需要 CSRF 头与管理员权限，逐次审计；成功 `{ result }`，失败统一 JSON 错误信封 |

约定：

- `/{p}/plugin/{id}` **不承载 iframe**，也不接受 `?menu=` 选择视图。
- 功能页的唯一入口是 `/{p}/plugins/{id}/{view}`，一律由壳页按 schema 渲染。
- **权限口径**：功能页、schema 端点与 `POST /rpc` 一致，均要求 `PluginManage`；不允许「页面只要登录、取数才 403」。
- 插件包内 `ui/` 只再读取 `ui/schema/`；`ui/<view>.html`、`ui/app.js` 等旧 HTML 资源不再托管，`/{p}/plugins/{id}/ui/{path}` 路由已删除。
- 静态段 `rpc` / `schema` 优先于 `{view}`；`toggle` / `delete` / `remove` 已改由 `/ui/v1` 承担，仍作为保留字禁止用作视图名（安装期校验）。
- `{view}` 只允许 `[a-z0-9][a-z0-9-]{0,31}`。

## 2. manifest 声明模型

### 2.1 字段

菜单声明要求 `api = "1.2"`；声明随包 schema 要求 `api = "1.3"`。字段只在 `skiff-pkgfmt::Manifest` 定义一处：

| 位置 | 字段 | 类型 | 默认 | 语义 |
|---|---|---|---|---|
| `[[menu]]` | `view` | string | `main` | 该 L2 的默认视图；无 L3 时是唯一视图 |
| `[[menu]]` | `schema` | string | — | 单视图 L2 的 schema 文件名（相对 `ui/schema/`），与 `items` 互斥 |
| `[[menu.items]]` | `id` | string | — | L3 稳定局部 id |
| `[[menu.items]]` | `view` | string | 等于 `id` | 该 L3 的视图名 |
| `[[menu.items]]` | `schema` | string | — | 该视图的 schema 文件名（相对 `ui/schema/`） |
| `[[ui]]` | `path` | string | — | **已废弃**：不再参与视图解析，也不再有静态托管；仅保留 manifest 形式兼容 |
| `[[mount]]` | `ui` | string | — | 旧 HTML 槽位文件（随包保留；当前壳没有通用槽位渲染 API，见 §5） |
| `[[mount]]` | `schema` | string | — | 槽位 schema 文件名；与 `ui` 二选一 |

视图 → 内容映射（只认 schema）：

```text
{view} + schema = "x.json" → ui/schema/x.json（壳页原生渲染）
{view} 未声明 schema       → 壳页展示「该视图没有随包 schema」
```

### 2.2 校验与错误码

安装验包（`pkgfmt`）阶段拒绝以下情况，错误发生在安装期而不是运行时：

| 场景 | 错误码 |
|---|---|
| 视图名非法（含大写、下划线、`..`、保留字） | `MENU_VIEW_INVALID` |
| 视图名在同一插件内重复（L2 与 L3 合并计算） | `MENU_VIEW_CONFLICT` |
| `ui/<view>.html` 不存在（且未声明 schema） | `MENU_VIEW_MISSING` |
| `[[menu]]` 但 `api < 1.2` | `MENU_API_VERSION` |
| 声明 schema 但 `api < 1.3` | `MENU_SCHEMA_API_VERSION` |
| schema 文件名非法 / 与 HTML 声明冲突 / 包内缺失 | `MENU_SCHEMA_INVALID` / `MENU_SCHEMA_CONFLICT` / `MENU_SCHEMA_MISSING` |
| schema 含未知节点、外链、`api`/`url`/`html`、未允许动作或超限 | `MENU_SCHEMA_INVALID` |
| 旧包无 `[[ui]]` 且无 schema 却声明菜单/槽位 | `MENU_NO_UI_ENTRY` / `MOUNT_NO_UI_ENTRY` |

### 2.3 未知视图与权限

- 功能页 `/{p}/plugins/{id}/{view}` 恒为壳页 200；`{view}` 是否可用由 `GET /schema/{view}` 判定。
- 请求的 `{view}` 不在有效视图集合内 → schema **404**，壳页展示「该视图没有随包 schema」，不回退到 `main`。
- 插件未启用 / 不存在 → 功能页仍是壳页，schema **404**。
- 视图对当前角色不可见：功能页、schema 与 RPC 同权限，非管理者 **403**（不会先渲染再处处 403）。
- 有效视图存在但包内 schema 缺失（正常情况下安装期已拦）→ schema **404**，不返回目录列表。

### 2.4 示例

```toml
api = "1.3"

[[menu]]
id = "panel"
parent = "tools"
label = "示例面板"
view = "main"          # 单视图 L2：ui/schema/main.json
schema = "main.json"

[[menu]]
id = "jobs"
parent = "tools"
label = "任务"
view = "list"          # L2 默认视图（无 L3 时的唯一视图）
schema = "list.json"

  [[menu.items]]
  id = "list"
  label = "任务列表"
  view = "list"
  schema = "list.json"

  [[menu.items]]
  id = "detail"
  label = "任务详情"
  view = "detail"
  schema = "detail.json"
```

### 2.5 Schema 视图

`ui/schema/<name>.json` 是壳页的**页面结构**，数据仍由插件 RPC 提供：

```json
{
  "version": 1,
  "data": { "status": { "method": "status", "params": {} } },
  "page": {
    "type": "page",
    "props": { "title": "示例面板" },
    "body": [
      {
        "type": "table",
        "data": { "items": "{{data.status.rows}}" },
        "props": {
          "rowKey": "name",
          "columns": [{ "key": "name", "label": "名称" }]
        }
      },
      {
        "type": "button",
        "props": { "text": "清理" },
        "onEvent": {
          "click": {
            "actions": [
              { "type": "skiffPluginRpc", "props": { "method": "purge", "confirm": "确认清理？" } }
            ]
          }
        }
      }
    ]
  }
}
```

- 绑定：`{{data.<path>}}` 取 `data.<name>` 的 RPC 结果，`{{query.<key>}}` 取地址栏参数；`when` 支持 `{{data.x}}` / `!{{data.x}}`。budding 的 `${row.field}` 行内插值保持原样（包括 `params` / `query` 里的嵌套值）。`table` / `select` / `checkbox` 的本地行与候选项写节点数据域 `data.items`（1.9.7 起旧 `props.items` 已移除）。弹窗表单推荐把保存 / 重置放 `content.footer`，表单本身只保留字段（见 §4.0「弹窗与页脚提交」）。
- 数据源只声明 `method` 与 `params`；壳页统一调 `POST /{p}/plugins/{id}/rpc`（CSRF + 权限 + 审计）。`skiffPluginView` 可用 `query`（仅标量键值）做同插件只读下钻，例如 `query: { jail: "${name}" }`，壳页只把它拼到当前插件页的 query，不接受 URL。
- 页面/槽位的 schema 文件名在 manifest 中显式声明；`api < 1.3` 的包行为不变。

## 3. 内核信息页

### 3.1 字段清单

| 区块 | 字段 | 来源 |
|---|---|---|
| 标题 | 插件名称 + 版本 | `plugin.name` / `plugin.version` |
| 基本信息 | 标识、版本 / API、运行状态（进程 + 启用态） | DB 记录 + Supervisor |
| 身份 | 发布者 / 密钥指纹（完整 hex） | `key_id` |
| 信任 | 签名状态（已验签 / 未验签） | `trusted_key(key_id)` |
| 沙箱 | 完整沙箱 / 受限沙箱；opaque origin、无面板凭据、出网默认拒绝 | manifest `requires_full_sandbox` |
| 能力 | 声明能力面（`fs, identity, ...`） | manifest `requires` |
| 权限 | 声明权限（`fs:read` 等） | manifest `permissions` |
| 授权 | 已授权资源（`path:/proc`、`plugin:<id>`、`container:<id>` 等） | 安装时落库的 grants |
| 互操作 | 对外开放方法、允许调用的 `插件:方法` | manifest `[interop]` |
| 关联菜单 | L2/L3 标签与深链 `/{p}/plugins/<id>/<view>` | 实际可见菜单（已按角色过滤） |
| 运行 | 运行中 / 未运行 | Supervisor |
| 日志与事件 | 审计日志入口（`plugin.*`）、异常容器与日志入口 | 内核固定链接 |
| 功能入口 | 「打开功能界面」→ 默认视图 | 第一个可见 L2 的首个视图；旧包为 `main` |

### 3.2 操作清单

| 操作 | 权限 | 行为 |
|---|---|---|
| 打开功能界面 | 当前角色可见菜单 | GET 默认视图，不额外授权 |
| 启用 / 停用 | `PluginManage` | POST `toggle`，停用时先 `supervisor.stop` |
| 卸载 | `PluginManage` | POST `remove`，清理菜单/槽位与用户偏好残留，可选删除数据目录 |
| 查看日志/事件 | 对应页面权限 | 仅链接，不在信息页内嵌日志内容 |

信息页**不提供**：插件自定义 HTML、导航替代、能力临时提权、未经安装确认的授权变更。

### 3.3 权限与审计

- 信息页读取：`AuthUser` 即可；关联菜单按当前角色过滤，不可见视图不出现在列表。
- 启停 / 卸载：`PluginManage`（`PluginManagerUser` 提取器）+ CSRF。
- RPC：`PluginManage` + CSRF 头；插件停用时直接拒绝。
- 审计事件命名（已有实现，不新增未落地事件）：

| 事件 | 时机 | 结果 |
|---|---|---|
| `plugin.install` | 安装成功/失败 | `ok` / `fail` |
| `plugin.toggle` | 启停 | `ok`，detail `enabled=<bool>` |
| `plugin.uninstall` | 卸载 | `ok`，detail `delete_data=<bool>` |
| `plugin.rpc` | 每次 UI 代发 RPC | `ok` / `fail`，detail `method=<name>` |

- 商店安装分两段任务：`plugin.prepare`（下载 + 验签，审计 `store.install`）与
  `plugin.install`（权限确认后安装，审计 `plugin.install`）。两段均可在任务中心查看
  进度与失败原因；安装入口只做同步前置拒绝，不再阻塞等待下载/安装完成。

## 4. 安全边界

### 4.0 Schema 渲染（新壳）

- **信任等级**：schema 与内核页面不同级。安装验包期由 `skiff-pkgfmt` 静态校验，运行期 `GET /schema/{view}` 再校验一次；未通过不进入渲染。
- **节点白名单**：`page`/`card`/`alert`/`text`/`flex`/`grid`/`table`/`form`/`input-text`/`select`/`textarea`/`checkbox`/`button`；未知类型拒装。
- **禁外链**：任何字符串命中 `http(s)://`、协议相对 `//`、`data:`、`javascript:`、`vbscript:`、`file:`、`mailto:` 即拒；禁止 `api`/`url`/`href`/`src`/`html`/`raw`/`target` 字段。
- **动作白名单**：只允许 `skiffPluginRpc`（写操作走统一 RPC 通道）、`skiffPluginView`（同一插件内视图切换，可带标量 `query`）、`submit` / `reset`（表单提交事件，或图层页脚对「本层唯一表单」）、`dialog`（呈现类，`props` 仅限上游图层参数，`content` 只允许 `body` / `footer`）与 `close`（关闭最近一层）。schema 不能直接写 URL、不能发 `fetch`、不能绕过 CSRF。`skiffPluginRpc` 另接受 `inspect: true`：只调用、不刷新、不弹 toast，壳页把请求与原始响应（含 HTTP 状态与错误信封）摊在图层里——只改呈现，不放宽任何权限，探针类插件靠它验证失败分支。表单内按钮的 `skiffPluginRpc` 会合并当前表单值（空值视为未填写）；插件侧负责把数值字段从字符串归一化，内核参数校验不放宽。
- **弹窗与页脚提交**：`dialog` 的正文/页脚走同一套节点白名单；页脚按钮的 `submit` / `reset` 由渲染器解析为本层唯一表单，不需要插件自带脚本。插件 schema **不能声明 `api`**，所以带 `onEvent.submit` 的 `form` 必须声明 `props.submitMode: "event"`——只做本地校验并触发动作链，不请求 `api`、不弹成功提示；缺这个声明时安装校验直接拒装（缺省 `api` 模式会让提交静默空转，只弹一条「表单未配置 api」）。内核不再为表单注入任何 no-op `api`。
- **限额**：单文件 128 KiB、节点 512、嵌套 16 层、字符串 8 KiB、数据源 8 个。
- 组件缺失时不自造渲染，记入上游清单并给占位。

- **托管静态资源已删除**：`GET /{p}/plugins/{id}/ui/{path}` 与 `plugin_view.html` 随旧工作台一并移除；插件包内只再读取 `ui/schema/`。

### 4.1 页面级标题

**页面级标题（插件名 + 视图名）由内核壳页单一提供，插件不得渲染。** 旧 HTML 页面与标题抑制注入已随 iframe 工作台删除；schema 视图只渲染壳页给出的标题与内容区块。

## 5. 旧包兼容

旧 iframe 工作台与 `[[ui]]` 合成已**彻底删除**：

| 旧包形态 | 当前行为 |
|---|---|
| 只有 `[[ui]]`，无 `[[menu]]` | 不进入导航；没有可声明的 schema，功能页无法打开 |
| 旧深链视图名 `legacy` | 404 |
| `api <= "1.2"` | 不再提供 HTML + iframe 兜底；官方包均已升级到 `api = "1.3"` + 随包 schema |
| 声明 `[[menu]]` 但视图没有 schema | 壳页展示「该视图没有随包 schema」，不回跳 |

`ui/<view>.html` 仅作为历史包内容保留说明，不再被内核托管或路由；新包只应交付 `ui/schema/<view>.json`。

## 6. 与菜单契约的衔接

本文件**不定义**：

- L1/L2/L3 的键格式、icon 枚举、`roles` / `gates` / `order` / `pinnable`；
- 用户偏好（顺序、隐藏、固定、布局）与菜单设置页；
- 深链键 `plugin/<id>/<l2>[/<l3>]` 的拼接与清理。

上述内容一律以 [`docs/contract/MENU_CONTRACT.md`](MENU_CONTRACT.md) 为准。本文只增加两项约束：

1. L3 视图由 URL 路径里的**视图名**直接定位，不再有 `tab=` 参数。
2. 插件功能页存在规范的 `/{p}/plugins/{id}/{view}` 路由，与 `/{p}/m/...` 深链等价。

## 7. 测试矩阵

| # | 场景 | 断言 | 层级 |
|---|---|---|---|
| U1 | 信息页字段 | 含标识、版本/API、运行状态、指纹、签名、沙箱、能力、权限、授权、互操作、关联菜单、日志入口 | 集成 |
| U2 | 信息页动作 | 含 `toggle` / `remove` 表单与 `next` 回跳；停用后无「打开功能界面」 | 集成 |
| U3 | 信息页不嵌 iframe | 无 `data-workbench-frame`、无 `iframe` | 集成 |
| U4 | 规范功能页（schema） | `/{p}/plugins/{id}/main` 200；壳页加载 `schema` 并渲染，无 iframe | 集成 |
| U16 | schema 安全 | 外链 / `api` / 未知节点 / 未允许动作 / 超限在安装期失败；`GET /schema/{view}` 无权限 403、未知视图 404 | 单测/集成 |
| U17 | 权限一致 | 功能页、schema 与 RPC 对同一角色结论一致 | 集成 |
| U5 | 多视图 | `/{p}/plugins/{id}/check` 200；壳页按 `menu.items` 渲染三级菜单并选中 `check` | 集成 |
| U6 | 单视图 | 无 L3 时 200 且不渲染标签栏；深链 `/<l2>/<l2-view>` 可用 | 集成 |
| U7 | 未知视图 | 壳页 200，但 schema 请求 404 后展示「该视图没有随包 schema」，不回退 `main` | 集成 |
| U8 | 角色不可见视图 | viewer 访问功能页 403 | 集成 |
| U10 | `view` 声明校验 | 非法/重复/文件缺失在安装期失败 | 单测 |
| U11 | 槽位 | 当前壳没有通用槽位渲染 API；旧 `[[mount]]` 只保留 manifest 形式 | 说明 |
| U18 | 测试台 schema | testkit 三个视图 `/main` `/check` `/group` 由壳页原生渲染（无 iframe），三级菜单来自 `menu.items`；`/single` 无三级菜单；`inspect` 动作能把成功与失败分支的原始响应摊开 | 集成/人工 |
| U13 | 停用/卸载同步 | 菜单、功能入口消失；信息页仍可访问以恢复/卸载 | 集成 |
| U14 | 页面级标题 | 壳页统一渲染标题；schema 视图不重复渲染页面级标题 | 集成 |
