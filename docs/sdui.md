# SDUI / budding 索引

> 正文在 [`sdui/`](sdui/)。

## 现状口径（共性）

- **上游信息获取**：budding 官方站点 `http://10.10.10.8:4173/`（AI 入口 `/AGENTS.md`，机读目录 `/catalog.json`，静态交付包 `/download/budding-web-<ver>.zip`）。不再通过本地副本获取。
- **P0/P1 已落地，P2 未实施**：budding 壳页 + `/ui/v1` 数据面已接入（当前基线 `budding-1.9.21`，含 `redirect`、`query-table`、`dataExp`、`visibleOn/hiddenOn` 完整条件、`source.initialFetch` / `source.reloadOn`、内核动作 `refreshPage`、`code` 组件编辑保存、`code/terminal/echarts/office/pdf/markdown` 按需 Pack、`table.showLoadMoreEnd`、`code.status`、1.9.4 的 `status` / `badge`、1.9.5 的 `fragment`、1.9.6 的 `markdown`、1.9.8 的 `tree-view`、1.9.9 的 `bytes` / `ago` 过滤器与 `ARRAY_*` 助手、1.9.10 的 `assetVersion` 自动版本参数、1.9.17 的 `tree-select`、1.9.18–1.9.19 的 `repeater` 与 `minItems` / `maxItems`；**1.9.7 起本地列表与候选项由 `props.items` 迁入节点 `data.items` / `dataExp.items`，1.9.11 移除 `loop` 与 `service`，1.9.20 移除 `empty-state`（改用 `result`），1.9.21 起 `outlet` 默认 `keepAlive: true`（壳页显式关闭以保持切页重新加载）**）；除 [SDUI_HANDBOOK.md](sdui/SDUI_HANDBOOK.md) 外均为规则稿/台账，上线形态以 [PLUGIN_UI_CONTRACT.md](contract/PLUGIN_UI_CONTRACT.md) 与 URL 契约为准。
- **分工**：接入边界、DTO 字段与错误码见 [SDUI_BUDDING_INTEGRATION.md](sdui/SDUI_BUDDING_INTEGRATION.md)；组件/动作用法与宿主采用约定见 [BUDDING_INTERACTION_CAPABILITIES.md](sdui/BUDDING_INTERACTION_CAPABILITIES.md)；上游缺口台账**只记未关闭项**，见 [BUDDING_UPSTREAM_BACKLOG.md](sdui/BUDDING_UPSTREAM_BACKLOG.md)。
- 全局口径决策（文案 key、时间 RFC3339、分页、CSP 等，D8–D13）钉在集成稿 §8 决策记录，不散落。

## 子文档

| 子文档 | 管什么 |
| --- | --- |
| [SDUI_HANDBOOK.md](sdui/SDUI_HANDBOOK.md) | SDUI 资源 / 动作 / 迁移阶段（设计稿，P0/P1 已落地；分 3 册） |
| [SDUI_BUDDING_INTEGRATION.md](sdui/SDUI_BUDDING_INTEGRATION.md) | 接入边界、DTO 字段与错误码（分 9 册） |
| [BUDDING_INTERACTION_CAPABILITIES.md](sdui/BUDDING_INTERACTION_CAPABILITIES.md) | 组件 / 动作用法与宿主采用约定 |
| [BUDDING_UPSTREAM_BACKLOG.md](sdui/BUDDING_UPSTREAM_BACKLOG.md) | 向上游提能力缺口的台账（只记未关闭项） |
