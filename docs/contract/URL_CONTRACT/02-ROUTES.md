# 现有路由清单与变更流程（§9–10）

> 上级索引：[URL_CONTRACT.md](../URL_CONTRACT.md) ｜ 拆自 `docs/contract/URL_CONTRACT.md` 原 §9–10（2026-11-16 整理）。

---

## 9. 现有路由清单（按资源）

> 只列规范路径；别名见 §7。`{p}` 为入口前缀。
> 「页面」列的路径**不是独立路由**——它们全部由壳页回落（§2.1）交付同一个 budding 壳页，
> 深链由前端路由自己解析；真正注册在 axum 上的只有「接口 / 长连接」列。

| 资源 | 页面（壳页回落深链） | 接口 / 长连接 |
| --- | --- | --- |
| 壳页引导 | — | `GET /ui/v1/routes`（菜单投影 + 隐藏详情 + 插件视图，完整 path 去重）、`GET /ui/v1/page?path=&search=`（返回当前页 schema/取数 URL/tabs；`search` 为原始查询串）、`GET /ui/v1/menu` |
| 概览 | `/{p}`、`/{p}/`（302 到根） | `GET /ui/v1/overview` |
| 会话 | `/{p}/login`（公开，交付登录壳） | `GET`/`POST` `/ui/v1/auth/login`（未认证，签名 CSRF + 来源判定）、`GET /ui/v1/session`、`POST /ui/v1/session/logout` |
| 容器 | `/{p}/docker/containers`、`/{p}/docker/containers/new`、`/{p}/docker/containers/{id}`、`/{p}/docker/containers/{id}/terminal`、`/{p}/docker/containers/{id}/logs` | `GET /ui/v1/containers?filter=error&schema=true`、`GET /ui/v1/containers/new`（新建页 schema）、`GET /ui/v1/containers/{id}?schema=true`、`GET /ui/v1/containers/{id}/logs?tail=&after=`、`POST /ui/v1/containers`、`POST /ui/v1/containers/{id}/limits`、`POST /ui/v1/containers/{id}/{action}`；票据 `POST /{p}/containers/{id}/exec/ticket`；`GET /{p}/containers/{id}/exec?ticket=`（WS）、`GET /{p}/containers/{id}/logs/stream?after=`（SSE） |
| 镜像 | `/{p}/docker/images` | `GET /ui/v1/images`、`POST /ui/v1/images/pull`、`POST /ui/v1/images/{id}/delete` |
| 网络 | `/{p}/docker/networks` | `GET /ui/v1/networks`、`POST /ui/v1/networks`、`POST /ui/v1/networks/{id}/delete` |
| 卷 | `/{p}/docker/volumes` | `GET /ui/v1/volumes`、`POST /ui/v1/volumes`、`POST /ui/v1/volumes/{name}/delete` |
| Compose | `/{p}/docker/compose` | `GET /ui/v1/compose`、`POST /ui/v1/compose/validate`、`POST /ui/v1/compose/up`、`POST /ui/v1/compose/down`、`POST /ui/v1/compose/{project}/{action}` |
| Docker 应用 | `/{p}/docker/apps` | `GET /ui/v1/store?scope=docker_apps&q=&category=&page=&schema=true`（只读应用模板清单；`store` 是目录数据源，不随页面分组改名） |
| 站点 | `/{p}/sites`、`/{p}/sites/new`、`/{p}/sites/{id}`、`/{p}/sites/web`、`/{p}/sites/web/logs` | `GET /ui/v1/sites?q=&limit=&cursor=&schema=true`、`GET /ui/v1/sites/new?type=`（新建页 schema）、`GET /ui/v1/sites/{id}?tab=&schema=true`、`GET /ui/v1/sites/{id}/logs?stream=access\|error&tail=&q=&after=`；`POST /ui/v1/sites`、`/sites/batch`、`/sites/{id}/default`、`/domains`、`/config`、`/policy`、`/ssl`、`/backups/schedule`、`/backups/restore`、`/delete`、`/sites/{id}/{action}`（统一数字主键；旧 slug 深链 303 并保留 query） |
| Web 服务 | `/{p}/sites/web`（状态 / 配置 / 日志 / 模块） | `GET /ui/v1/web?view=status\|config\|logs\|modules&schema=true`、`GET /ui/v1/web/install`、`GET /ui/v1/web/logs?load=1&kind=&q=&level=&status=&lines=&offset=`、`POST /ui/v1/web/config`、`/web/params`、`/web/modules/toggle\|build`、`/web/modules/delete`、`GET /ui/v1/web/modules/build?id=`（构建进度）；生命周期复用 `POST /ui/v1/runtimes/web/{op}` |
| 运行环境 | `/{p}/sites/runtimes`、`/{p}/sites/runtimes/{id}`、`/{p}/sites/runtimes/{id}/logs` | 读：`GET /ui/v1/runtimes`、`/runtimes/catalog`、`/runtimes/versions?kind=php[&refresh=true]`（kind 另支持 `node` / `rust`）、`/runtimes/images`、`/runtimes/{id}`、`/runtimes/{id}/logs?tail=`；写：`POST /ui/v1/runtimes`、`/runtimes/images`、`/runtimes/{id}/config`、`/config-file`、`/node-config`、`/port`、`/publish`、`/clone`、`/pecl`、`/probe`、`/extensions`、`/extensions/batch`、`/extensions/{key}/{op}`、`/{action}`、`/sites/{domain}/unbind`（运行环境视角的关联子资源，保留） |
| 文件 | `/{p}/files`（壳页回落；形态门禁 `fs_capability` 挂在 `/ui/v1/files` 子路由） | JSON 全在 `/ui/v1/files/*`：`GET ?path=&schema=true`、`/read?path=`、`/download?path=`；`POST /{write,mkdir,rename,delete,copy,chmod,chown,archive,extract}`；`POST /upload?path=&offset=`（原始字节分片，`offset` 为已写字节数）；`tree` 已下线（无消费方） |
| 回收站 | `/{p}/files/trash`（壳页回落；`FILE_TRASH_READ` 在数据端点判定） | `GET /ui/v1/files/trash?schema=true`、`POST /ui/v1/files/trash/{restore,purge,clear}` |
| 配额 | `/{p}/files/quotas`（壳页回落；`FILE_QUOTA_READ` 在数据端点判定） | `GET /ui/v1/files/quotas?schema=true`、`POST /ui/v1/files/quotas/{set,cancel,scan}` |
| 插件 | `/{p}/plugins`、`/{p}/plugins/updates`、`/{p}/plugins/store`、`/{p}/plugin/{id}`、`/{p}/plugins/{id}/{view}` | `GET /{p}/plugins/{id}/schema/{view}`（视图 schema JSON，`PluginManage` 权限）、`GET /{p}/plugins/{id}/ui/{path}`（包内资源）、`POST /{p}/plugins/{id}/rpc`；`{view}` 默认交壳页原生渲染，显式 `?legacy=1` 才是内核 iframe 工作台；JSON `GET /ui/v1/plugins`、`GET /ui/v1/plugins/{id}`、`POST /ui/v1/plugins/{id}/toggle`、`POST /ui/v1/plugins/{id}/delete`、`POST /ui/v1/plugins/install/confirm` |
| 插件市场 | `/{p}/plugins/store`、`/{p}/plugins/store/confirm` | `GET /ui/v1/store?scope=plugins&q=&category=&page=[&refresh=1]&schema=true`（`refresh=1` 强制重拉目录快照）、`POST /ui/v1/store/plugins/{id}/install`（提交 `plugin.prepare` 作业，返回 `job_id`）、`GET /ui/v1/plugins/install/{job_id}`（准备/安装作业状态与结果）、`POST /ui/v1/store/upgrades/{version}/download`（落暂存）、`POST /ui/v1/plugins/install/confirm`（提交 `plugin.install` 作业，返回 `job_id`） |
| 账户与设置 | `/{p}/settings/security`、`/{p}/settings/menu`、`/{p}/settings/ui` | 读 `GET /ui/v1/settings/security`、`/settings/menu`、`/settings/docker`、`/settings/ui`；写 `POST /ui/v1/settings/menu`、`/settings/docker`、`/settings/ui`、`/settings/panel`、`/settings/keys`、`/settings/keys/{id}/delete`；本人凭据 `POST /ui/v1/account/password`、`/account/totp/setup`、`/account/totp/enable` |
| Docker 设置 | `/{p}/docker/settings` | 复用 `GET /ui/v1/settings/docker`、`POST /ui/v1/settings/docker` |
| 审计 | `/{p}/tasks/audit`（任务审计一级；budding 原生只读列表） | `GET /ui/v1/audit?q=&category=&limit=&cursor=`（`category` 为动作分类，见 `skiff_model::AuditCategory`；签名 keyset 游标绑定关键字 + 分类）；`AuditRead` 权限不变，viewer 403 且菜单不可见 |
| 定时任务 | `/{p}/tasks/schedules`、`/{p}/tasks/schedules/{id}` | `GET /ui/v1/tasks`、`GET /ui/v1/tasks/{id}`、`POST /ui/v1/tasks/{id}/toggle`、`/run`、`/delete` |
| 任务中心 | `/{p}/tasks/jobs`、`/{p}/tasks/jobs/{id}`、`/{p}/tasks/jobs/{id}/logs` | `GET /ui/v1/jobs?limit=&cursor=&schema=true`、`GET /ui/v1/jobs/{id}?schema=true`（含 `logs`）、`GET /ui/v1/jobs/{id}/logs?after=&schema=true`、`POST /ui/v1/jobs/{id}/cancel`、`/retry`；`GET /{p}/tasks/jobs/{id}/logs/stream?after=`（SSE 尾随） |
| 壳页回落 | `GET /{p}` 与 `GET /{p}/{白名单前缀}[/{rest}]`（仅 `Accept: text/html`；白名单见 §2.1） | — |
| 静态资源 | — | `GET /{p}/static/{path}` |
| 图标 / 探针 | — | `GET /favicon.ico`（无前缀、无鉴权；复用 `static/favicon.svg`，`image/svg+xml` + `public, max-age=86400`）、`GET /healthz`（无前缀、无鉴权） |
| API v1 | — | `POST /api/v1/session`；`GET /api/v1/docker/containers`、`/docker/containers/{id}`、`/plugins`、`/plugins/ui`；`POST /api/v1/docker/containers/{id}/restart`（执行与审计统一走 `commands::docker::container_action`：成功 target=`name (short_id)`、detail=动词 `http_path`；失败 target=`name`、detail=错误串） |

## 10. 变更流程

1. 新路由先在本表登记资源、方法与动作，再写代码；不允许「先实现后补文档」。
2. 改已有路径必须同时提供兼容（§7）或明确下线记录，并更新前端路由表、静态资源与测试。
3. 代码侧守门：`crates/web/src/lib.rs` 负责页面/长连接/旧前缀挂载，`handlers/ui/mod.rs` 汇总各资源
   `/ui/v1` 子路由；两处与本表同步评审。`assets.rs` 校验静态资源 API 基址；
   `main_flow/` 校验旧路径跳转、JSON 错误边界与壳页回落。
4. 文档侧引用：`MENU_CONTRACT` 只描述**菜单键 → URL**，URL 形状以本文为准。
