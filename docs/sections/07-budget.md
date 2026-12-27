# 7. 资源预算

> 主文档：[DESIGN.md](../DESIGN.md) ｜ 本文件：§7 ｜ 上一章：[§6 安全](06-security.md) ｜ 下一章：[§8 工程结构](08-engineering.md)

| 项 | 目标 | 备注 |
|---|---|---|
| 二进制 | ≤ 22MB（未压缩 ELF）/ ≤ 11MB（发布 tar.gz） | 2026-12-19 实测：ELF 21,079,952 B（20.1 MiB）、amd64 tar.gz 10,197,542 B（9.7 MiB）；`lto=fat`, `codegen-units=1`, `strip`, `opt-level=z` |
| 镜像 | ≤ 25MB | 仅可选 Docker 形态（alpine + musl） |
| 空闲 RSS | ≤ 25MB | 2026-12-27 实测（测试机 10.10.15.4，8 插件、3 常驻进程，30 min 892 样本）：skiff 主进程 p50 17.07 / p95 17.08 MB；cgroup `memory.current`（含插件与页缓存）p50 25.95 / p95 26.19 MB |
| 单浏览会话 | ≤ 40MB | 未实测（浏览器环境阻塞） |
| 空闲 CPU | < 0.3% | 2026-12-27 实测：cgroup 30 min 均值 0.343%（skiff 主进程 0.333%、插件 0.010%），间隔 p95 0.738%；**略超目标 +14%**，未触发 >30% 复审阈值 |
| 冷启动 | < 200ms | 2026-12-27 实测（隔离实例 spawn → `/healthz` 200，3 次）：20.2 / 11.3 / 45.0 ms，中位 20.2 ms |
| 首屏 | ≤ 100KB gzip | 2026-12-27 实测登录页首屏 **481,332 B（470.1 KiB）gzip**：budding JS 380,625 + budding CSS 73,062 + skiff.css 19,809 + HTML 3,054 + 其余 4,782。**超目标 4.8 倍，口径待决策**（budding 全量包迁移后旧目标已不匹配） |
| 插件常驻 | 0 | 空闲 300s 回收（`resident` 插件单独计入）；2026-12-27 采样时 realm/guard/monitor 三个常驻进程合计 RSS 2.14 MB |

手法：静态资源预 gzip；日志流/终端走 SSE/WS 不轮询。默认 `panic="unwind"`：`tower-http` 的 `CatchPanicLayer` 挂在路由最外层，handler panic → 错误页 500 + `web.panic` 审计，进程不死；`panic="abort"` 可再省体积但失去该性质，不采纳。默认不引 mimalloc，实测有瓶颈再加。

**登录峰值口径（必须声明，否则 M5 回填会误判）**：argon2id m=64MiB ⇒ 单次登录瞬时内存约 70MB+，远超空闲 RSS 目标，属预期。登录并发上限默认 2（配置项）；§7 上表全部指标按**闲置态**采样，登录峰值单独记录，不并入 p95。

> 二进制体积已按 2026-12-19 实测基线修订口径（原 ≤14MB 未计入内嵌前端全量包与 musl 静态链接，不再作为目标）；其余指标为设计目标，M5 用 systemd cgroup 采样 30 分钟出 p50/p95 回填，偏差 > 30% 复审架构。**2026-12-27 已完成首轮闲置态 30 分钟采样与冷启动/首屏实测**（方法见 [05-PERF_FTP_PANEL.md](../test/TEST_MATRIX/05-PERF_FTP_PANEL.md) J 节末尾）；「单浏览会话」「镜像」仍未实测；首屏口径待决策。
