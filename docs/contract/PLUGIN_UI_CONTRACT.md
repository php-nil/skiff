# 插件 UI 路由与视图契约

> 本文回答一个问题：**插件的「信息 / 管理」与「功能界面」分别由谁渲染、放在哪个 URL、manifest 怎么声明。**
> 菜单树、深链键格式、用户偏好与布局不在本文重复定义，统一见 [`docs/contract/MENU_CONTRACT.md`](MENU_CONTRACT.md)。
>
> 一句话结论：`/{p}/plugins/{id}` 是内核渲染的插件信息与管理页；插件只负责 `/{p}/plugins/{id}/<view>` 里的功能内容。
>
> **原生化**：插件功能页由**随包 Schema 原生渲染**（`api = "1.3"` 起，`ui/schema/<name>.json`，
> 安装期静态校验）。没有 schema 的旧视图回落到内核 iframe 工作台，入口是显式 `?legacy=1`；
> iframe 沙箱、CSP、nonce 与 postMessage 桥接只对这条兼容路径有效，新壳的安全边界见 §4.0。

## 1. 路由分工

所有路由都在入口前缀 `/{p}`（默认 `p`，见 `config.toml`）之下。根路径 `/static`、`/plugins/...` 一律 404，插件资源不得绕过入口前缀。

| 路由 | 方法 | 渲染方 | 说明 |
|---|---|---|---|
| `/{p}/plugins/{installed,discover,updates}`、`/{p}/plugins/store` | GET | 内核 | 插件中心（已安装 / 发现 / 可更新 / 商店） |
| `/{p}/plugins/{id}` | GET | 壳页 | **插件信息与管理页**：数据来自 `GET /ui/v1/plugins/{id}` |
| `/{p}/plugins/{id}/{view}` | GET | 壳页 / 内核 | **插件功能页**：默认交壳页（有 schema 原生渲染）；`?legacy=1` 才是内核 iframe 工作台 |
| `/{p}/plugins/{id}/schema/{view}` | GET | 内核 | 返回该视图的随包 schema JSON（`application/json`，`no-store`）；要求 `PluginManage`，与 RPC 同权限；运行期解析失败返回 400（`shape.plugin_schema`） |
| `/{p}/plugins/{id}/ui/{path}` | GET | 插件 | 托管静态资源（HTML/CSS/JS/图片），带 CSP，不允许目录穿越；legacy iframe 使用；要求 `PluginManage`（与 schema/RPC 同口径） |
| `/{p}/plugins/{id}/rpc` | POST | 内核代发 | 父页面代发插件 RPC，需要 CSRF 头与管理员权限，逐次审计；成功 `{ result }`，失败统一 JSON 错误信封 |

约定：

- `/{p}/plugins/{id}` **不再承载 iframe**，也不再接受 `?menu=` 选择视图。
- 功能页的唯一入口是 `/{p}/plugins/{id}/{view}`：默认壳页，`?legacy=1` 是 iframe 工作台。
- **权限口径**：功能页、schema 端点、`ui/{path}` 静态资源与 `POST /rpc` 一致，均要求 `PluginManage`；不允许「页面只要登录、取数才 403」。
- 静态段 `ui` / `rpc` / `schema` 优先于 `{view}`；`toggle` / `delete` / `remove` 已改由 `/ui/v1` 承担，仍作为保留字禁止用作视图名（安装期校验）。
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
| `[[ui]]` | `path` | string | — | 旧包入口 / 插件中心元数据，不参与视图解析（见 §5） |
| `[[mount]]` | `ui` | string | — | 旧 HTML 槽位文件，直接相对 `ui/`，不经视图映射 |
| `[[mount]]` | `schema` | string | — | 槽位 schema 文件名；与 `ui` 二选一 |

视图 → 内容映射（schema 优先；未声明 schema 时才要求 HTML）：

```text
{view} + schema = "x.json" → ui/schema/x.json（壳页原生渲染）
{view}                     → ui/{view}.html（旧 SSR / iframe）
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

### 2.3 未知视图与不可见视图

- 请求的 `{view}` 不在有效视图集合内 → **404**，不回退到 `main`。
- 视图所属 L2 对当前角色不可见（`roles` / `gates`）→ **404**，不渲染后再做 403。
- 插件未启用 / 不存在 → 404。
- 有效视图存在但包内文件缺失（正常情况下安装期已拦）→ 404，不返回目录列表。

### 2.4 示例

```toml
api = "1.2"

[[ui]]
label = "示例面板"
path = "main.html"

[[menu]]
id = "panel"
parent = "tools"
label = "示例面板"
view = "main"          # 单视图 L2：ui/main.html，不渲染标签栏

[[menu]]
id = "jobs"
parent = "tools"
label = "任务"
view = "list"          # L2 默认视图（无 L3 时的唯一视图）

  [[menu.items]]
  id = "list"
  label = "任务列表"
  view = "list"        # ui/list.html

  [[menu.items]]
  id = "new"
  label = "新建任务"
  view = "new"         # ui/new.html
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
        "props": {
          "items": "{{data.status.rows}}",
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

- 绑定：`{{data.<path>}}` 取 `data.<name>` 的 RPC 结果，`{{query.<key>}}` 取地址栏参数；`when` 支持 `{{data.x}}` / `!{{data.x}}`。budding 的 `${row.field}` 行内插值保持原样（包括 `params` / `query` 里的嵌套值）。弹窗表单推荐把保存 / 重置放 `content.footer`，表单本身只保留字段（见 §4.0「弹窗与页脚提交」）。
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

- **托管静态资源要求登录**：`GET /{p}/plugins/{id}/ui/{path}` 与 schema / RPC 同口径要 `PluginManage`；插件 UI 只由已登录面板页以 iframe 加载，同源子资源请求自带会话 Cookie，插件 SDK 无匿名加载依赖。

### 4.1 iframe 工作台沙箱与 CSP（legacy，仅 `?legacy=1`）

内核仍为该工作台渲染外框（`plugin_view.html`），插件内容在 iframe 中：

```html
<iframe sandbox="allow-scripts allow-modals allow-forms"
        src="/{p}/plugins/{id}/ui/{view}.html?nonce=...&menu=<l2-key>&tab=<view>">
```

- **不授予** `allow-same-origin`：iframe 为 opaque origin，拿不到面板 Cookie，也不能读写父页面 DOM。
- `allow-forms` 允许插件内表单提交（仍受 `form-action 'none'` 限制，不会跳出沙箱发请求）。
- `allow-scripts` 允许插件运行自身脚本；脚本只能从包内加载。
- 每次打开生成一次性 `nonce`，父页面只代发携带该 nonce 的 `skiff.rpc`。

托管响应头（`PLUGIN_UI_CSP`）：

```text
default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none';
object-src 'none'; frame-ancestors 'self'
```

- 禁止内联 `<script>`、外部脚本、外链样式、`fetch/XHR/WebSocket`。
- 主题只能通过 `postMessage` 跟随父面板（`skiff.theme` / `skiff.theme.request`），不读 `localStorage` 作为唯一来源。
- 高度：插件主动上报 `{ type: "skiff.height", nonce, height }`；父页面只接受带 `data-workbench-frame` 的工作台 iframe（固定槽位不受影响），把高度裁剪到 320–20000px 后写入 iframe。旧包不发消息时维持 CSS 默认 `70vh` / 最小 360px，由外层滚动。
- 加载占位：工作台 iframe 与面板使用 `--plugin-frame` 主题底色，加载阶段不出现白屏/黑屏闪烁；插件自身仍以缺省深色渲染，收到 `skiff.theme` 后切换。
- 切换 L3 或 `ui` 文件时父页面清空上报高度，等新页面重新上报。
- 跨插件跳转使用 `skiff.open`，目标必须在父页面 `data-plugins` 白名单（已启用且有 UI 入口）内。

### 4.2 页面级标题

**页面级标题（插件名 + 视图名）由内核单一提供，插件不得渲染。** 父页面已经画好标题与 L3 标签栏，插件页内再写 `<h1>插件名 · 视图名</h1>` 只会重复。

- 插件只保留**区块小标题**（`<h2>` / `<h3>`、卡片标题、表头）与功能说明文字。
- 第三方插件如确需保留自己的页面标题，必须标记 `data-plugin-title`；内核托管 HTML 时会在 `</head>` 前注入规则 `[data-plugin-title]{display:none!important}`，在 iframe 内统一隐藏。
- 内核只认显式标记，**不做**「隐藏第一个 h1」这类启发式，避免误伤区块小标题。
- 该抑制由内核在 `plugin_ui` 托管层注入，覆盖所有 `.html` 资源；CSS / JS / 图片等非 HTML 资源不注入。

## 5. 旧包兼容

| 旧包形态 | 新语义 |
|---|---|
| 只有 `[[ui]]`，无 `[[menu]]` | 合成 L2 `legacy`；默认视图 `main` 指向第一条 `[[ui]].path`（老包通常是 `ui/index.html`） |
| 多条 `[[ui]]` | 第一条 → `main`；其余 → `legacy-2`、`legacy-3`… 作为 L3，各自 `path` |
| 旧深链视图名 `legacy`（`/{p}/plugins/{id}/legacy?legacy=1`） | 升级为声明式后落到首个可见 L2，不 404 |
| 新包声明 `[[menu]]` | `[[ui]]` 不再参与视图解析；`[[ui]].path` 仅用于插件中心元数据 |
| `api = "1.3"` 且视图声明 `schema` | 壳页原生渲染 schema；同名 HTML 仍可经 `?legacy=1` 打开，但不是面板入口 |
| `api <= "1.2"` | 继续 HTML + iframe：功能页只能在显式 `?legacy=1` 下打开（壳页 schema 404 时自动回跳） |

**何时废弃 `ui/index.html`**

1. 当前阶段（`api <= 1.1` 的包）继续支持 `ui/index.html`，内核按 `main` 回落。
2. 官方 6 插件 + testkit（7 个包）已全部迁移到 `ui/schema/<view>.json`（`api = "1.3"`）；同名 `ui/<view>.html` 仅保留给 legacy SSR（`?legacy=1`）继续验证 iframe 沙箱与 postMessage 桥，不再作为面板内入口。新包不得再以 `index.html` 作为默认视图。
3. 当内核声明不再兼容 API 1.x（`SUPPORTED_API_MAJOR` 移除 1）时，同步删除 legacy `[[ui]]` 合成与 `main → index.html` 回落；届时安装期直接拒绝旧包。

## 6. 与菜单契约的衔接

本文件**不定义**：

- L1/L2/L3 的键格式、icon 枚举、`roles` / `gates` / `order` / `pinnable`；
- 用户偏好（顺序、隐藏、固定、布局）与菜单设置页；
- 深链键 `plugin/<id>/<l2>[/<l3>]` 的拼接与清理。

上述内容一律以 [`docs/contract/MENU_CONTRACT.md`](MENU_CONTRACT.md) 为准。本文只增加两项约束：

1. L3 的 `tab` 参数值是**视图名**，不再是任意字符串。
2. 插件功能页存在规范的 `/{p}/plugins/{id}/{view}` 路由，与 `/{p}/m/...` 深链等价。

## 7. 测试矩阵

| # | 场景 | 断言 | 层级 |
|---|---|---|---|
| U1 | 信息页字段 | 含标识、版本/API、运行状态、指纹、签名、沙箱、能力、权限、授权、互操作、关联菜单、日志入口 | 集成 |
| U2 | 信息页动作 | 含 `toggle` / `remove` 表单与 `next` 回跳；停用后无「打开功能界面」 | 集成 |
| U3 | 信息页不嵌 iframe | 无 `data-workbench-frame` | 集成 |
| U4 | 规范功能页（schema） | `/{p}/plugins/{id}/main` 200；壳页加载 `schema` 并渲染，无 iframe | 集成 |
| U15 | 旧 HTML 功能页（legacy） | 未声明 schema 的视图 `?legacy=1` 200，iframe 为 `ui/main.html` | 集成 |
| U16 | schema 安全 | 外链 / `api` / 未知节点 / 未允许动作 / 超限在安装期失败；`GET /schema/{view}` 无权限 403、未知视图 404 | 单测/集成 |
| U17 | 权限一致 | 功能页、schema、旧 SSR 深链与 RPC 对同一角色结论一致 | 集成 |
| U5 | 多视图 | `/{p}/plugins/{id}/check` 200，标签栏含 `main/check/group`，`tab=check` | 集成 |
| U6 | 单视图 | 无 L3 时 200 且不渲染标签栏；深链 `/<l2>/<l2-view>` 可用 | 集成 |
| U7 | 未知视图 | 404，不回退 `main` | 集成 |
| U8 | 角色不可见视图 | 404 | 集成 |
| U9 | 旧包回落 | 只有 `[[ui]].path=index.html` 时 `/main` 加载 `ui/index.html`，无标签栏 | 集成 |
| U10 | `view` 声明校验 | 非法/重复/文件缺失在安装期失败 | 单测 |
| U11 | 槽位 | 旧 SSR 概览的 `overview.actions` 渲染，`data-slot` / nonce 正确；新壳目前只原生渲染 `overview.health`（走插件 RPC），`actions` / `side` 未接 | 集成 |
| U18 | 测试台 schema | testkit 三个视图 `/main` `/check` `/group` 由壳页原生渲染（无 iframe），三级菜单来自 `menu.items`；`/single` 无三级菜单；`inspect` 动作能把成功与失败分支的原始响应摊开 | 集成/人工 |
| U12 | 主题与 CSP | 插件 HTML/JS 含主题监听；CSP 无 `connect-src` 放行、无外链、无内联 script | 静态扫描 |
| U13 | 停用/卸载同步 | 菜单、槽位、功能入口消失；信息页仍可访问以恢复/卸载 | 集成 |
| U14 | 页面级标题 | 官方/测试插件 `ui/*.html` 无 `<h1>`；托管 HTML 注入 `data-kernel-title-guard`，区块小标题不受影响 | 集成/静态 |
