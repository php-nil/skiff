# budding 接入规则（SDUI 前端渲染层 · 索引）

> 状态：**接入规则稿（P0 定案 2026-11-12）；前端已按本规则切换**——2026-11-13 壳页原生化（不再用 iframe 承载插件功能页），当前产物 `budding-1.9.21`（2026-12-30 同步上游升版：1.9.12 图层 / snackbar 呈现壳改由 basic 组装配；1.9.13–1.9.15 新增 `transfer` 树模式与 `tree-view` / `transfer` 的 `loadChildren`；1.9.16 升级 vue 3.5.48 / vuetify 4.4.2；1.9.17 新增 `tree-select`；1.9.18–1.9.19 新增 `repeater` 与 `minItems` / `maxItems`；1.9.20 移除 `empty-state`（改用 `result`）并改 `time` 字段；1.9.21 起 `outlet` 默认 `keepAlive: true`，壳页显式关闭以保持切页重新加载；沿用 1.9.11 移除 `loop` / `service`、1.9.7 本地列表 / 候选项迁入 `data.items` / `dataExp.items` 与 `transfer` / `menu` / `ARRAY_PLUCK` / 表格空错态 / `exportCsv`、1.9.8 `tree-view`、1.9.9 `bytes` / `ago` 与 `ARRAY_*` 助手、1.9.10 `assetVersion`、1.9.6 的 `markdown` 组件与 `@budding/markdown` 按需包、1.9.5 的 `fragment`、1.9.4 的 `status` / `badge` 与 `redirect.to.replace`、1.9.1 的官方 Pack 身份导出与内联 `packs` 类型路由、`table.showLoadMoreEnd`、`code.status`、`source.reloadOn` 与 `admin.theme` 完整令牌；1.9.0 起 `embed().instance`、根节点 `className` / `brandLogo`、原生纵向 `tabs`、`form.actionsSticky`；1.8.10 起含 `source.initialFetch`、内核动作 `refreshPage` 与 `code` 组件编辑保存；1.8.9 起含 `echarts` / `office` / `pdf` 三个可选 Pack；此前 1.8.7 轮次：`page` 新增 `content.actions` 页头主操作区、`query-table` 替代 `crud` 并新增表头快速筛选 / 自定义筛选、表单 `submitMode: "event"` 事件提交、`setErrors` 升为一等动作、`confirm` 统一 `color`、`testId` / `data-bud-role` 稳定锚点与 `inspectLayers()` 图层快照、`@budding/schema-lint` 校验器）。
> 上游事实来源：budding 仓库只读盘点（2026-11-12）；内核现状来源：`crates/web`、`crates/plugin` 与本仓库现有契约文档。
> 相关文档：[SDUI_HANDBOOK.md](SDUI_HANDBOOK.md)（框架无关的适配手册）、[URL_CONTRACT.md](../contract/URL_CONTRACT.md)、[MENU_CONTRACT.md](../contract/MENU_CONTRACT.md)、[PLUGIN_UI_CONTRACT.md](../contract/PLUGIN_UI_CONTRACT.md)。
> 分工：本文只维护 budding 相关的具体事实、契约形状与缺口；框架无关的分层与迁移阶段只在 SDUI_HANDBOOK 维护，本文引用不复述。
> **本文件是索引**：正文按 §编号拆在 [`SDUI_BUDDING_INTEGRATION/`](SDUI_BUDDING_INTEGRATION/)，编号沿用拆分前原文。

## 一页结论（摘要）

- **budding 只做渲染层**：路由、鉴权、审计、CSRF 仍在内核；壳页只负责把 schema 渲染成页面并回调宿主动作。
- **产物是版本化静态件**：`/assets/budding-<ver>.min.{js,css}` 走 `immutable` 长缓存，稳定别名 `budding.min.js` / `budding.css` 走 `no-cache`。
- **信封与动作是契约**：`{data, meta}` JSON 信封 + 动作元数据（`confirm` / `danger` / `refresh`）由内核下发，前端不自由拼 URL。
- **缺口收口在台账**：向上游提的能力缺口记 [`BUDDING_UPSTREAM_BACKLOG.md`](BUDDING_UPSTREAM_BACKLOG.md)，本文只列「还差什么」。

## 文档地图

| 章节 | 文件 | 内容要点 |
| --- | --- | --- |
| §0–2 | [01-SCOPE.md](SDUI_BUDDING_INTEGRATION/01-SCOPE.md) | 一页结论、定位与边界、产物与接入形态（离线分发、版本化资产） |
| §3 | [02-JSON_CONTRACT.md](SDUI_BUDDING_INTEGRATION/02-JSON_CONTRACT.md) | JSON 信封、DTO 字段与错误码 |
| §4 | [03-CONTRACT_RELATION.md](SDUI_BUDDING_INTEGRATION/03-CONTRACT_RELATION.md) | 与 URL / UI / 菜单 / 插件页契约的关系与补条款 |
| §5.1–5.6 | [04-BRIDGE-AUTH.md](SDUI_BUDDING_INTEGRATION/04-BRIDGE-AUTH.md) | 登录与 CSRF、401/403、ACL 快照与重新 embed、审计、表单回填、长任务与终端 |
| §5.7–5.11 | [05-BRIDGE-PAGES-A.md](SDUI_BUDDING_INTEGRATION/05-BRIDGE-PAGES-A.md) | 概览、站点与运行环境、容器、镜像/网络/卷、Compose |
| §5.12–5.20 | [06-BRIDGE-PAGES-B.md](SDUI_BUDDING_INTEGRATION/06-BRIDGE-PAGES-B.md) | 分册索引（两册）：任务与作业、审计、设置、商店、插件、文件（§5.12–5.17）；代码/日志查看器、容器终端、日志入口（§5.18–5.20） |
| §6–7 | [07-GAPS_RISKS.md](SDUI_BUDDING_INTEGRATION/07-GAPS_RISKS.md) | 能力缺口与建议、未决项与风险 |
| §8 | [08-DECISIONS.md](SDUI_BUDDING_INTEGRATION/08-DECISIONS.md) | 决策记录（D1–Dn） |
| §9 | [09-JSON_PAGES.md](SDUI_BUDDING_INTEGRATION/09-JSON_PAGES.md) | 页面 Schema 的 JSON 资产口径：布局归表现层、取数与交互声明化、壳脚本保留范围、迁移台账 |
