# 插件与分发索引

> 正文在 [`plugin/`](plugin/)；插件工程（第二 workspace、开发/签名/打包）在 [`../plugins/README.md`](../plugins/README.md)。

## 体系概览（共性）

- **官方插件集**：7 个官方插件（guard / monitor / cron / firewall / ftp / sources / realm）+ testkit（共 8 个签名包），**只经商店分发**（仓库 `deploy/mirror/` 托管根文档与组件），发布包仅带一枚 `official/public-key.txt` 作 TOFU 种子；id、构建与打包约定见 `plugins/README.md`。出厂默认启用官方源（内置官方公钥），用户可在「设置 → 插件商店源」换源/关源；商店之外的包用「插件中心 → 上传插件包」安装，确认页与商店同一套权限清单。
- **信任链**：`.wbpkg` = manifest + 载荷 + Ed25519 签名；首次导入公钥走 TOFU 并展示指纹，权限逐条确认（设计正文见 [DESIGN.md](DESIGN.md) §4）。
- **分发**：商店清单（`index.json` + blobs）由 `skiff-server` 生成、签名、发布；`check`（清单合规）与 `serve`（静态分发）是唯一实现，文档只解释字段含义与发布流程。
- 插件 UI 一律由壳页按随包 Schema 原生渲染（见 [SDUI_BUDDING_INTEGRATION.md](sdui/SDUI_BUDDING_INTEGRATION.md)）；旧 iframe 工作台已删除。

## 子文档

| 子文档 | 管什么 |
| --- | --- |
| [PLUGIN_CATALOG.md](plugin/PLUGIN_CATALOG.md) | 官方插件 7 个 + testkit、开箱即用交付线（分 3 册） |
| [SKIFF_SERVER.md](plugin/SKIFF_SERVER.md) | 商店清单模型、Ed25519 签名与 `seq` 防回滚、`serve` / `api` 发布面（分 9 册） |
| [HOST_EXEC_DESIGN.md](plugin/HOST_EXEC_DESIGN.md) | `exec` 能力面（粗授权 + 全审计 + 运行记录）——宿主命令怎么授权、怎么判、审计与运行记录各记什么；新增宿主特权功能先读（分 2 册） |
| [IPC_OPTIMIZATION.md](plugin/IPC_OPTIMIZATION.md) | 插件 ↔ 内核 IPC 优化方案（UDS + HTTP/1.1 子集）——二次审查结论、鉴权快照、在途 RPC 保护、长轮询、连接复用与暂缓项 |
| [PLUGIN_SERVICE_DESIGN.md](plugin/PLUGIN_SERVICE_DESIGN.md) | 内核给插件作为服务本体的**最小原语集**：P1 拉起回收 / P2 setuid+隔离 / P3 data/cache/run 三目录 / P4 config 持久化 / P5 ambient CAP_NET_BIND_SERVICE + `exec_replace`（纯 exec 插件跳过 /healthz）+ resident 看门狗。**已落地**，`plugins/realm/`（vendor realm v2.9.6）作为完整示例 |
| [PLUGIN_SANDBOX_DESIGN.md](plugin/PLUGIN_SANDBOX_DESIGN.md) | 插件沙箱支持矩阵与降级表：机制基线、L2/L1/L0 等级、降级策略、运行期授权语义与出网模型（landlock 已实现，cgroups/nftables 未实现） |
