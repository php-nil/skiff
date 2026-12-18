# exec：宿主机命令执行能力面（粗授权 + 全审计 + 运行记录）

> 状态：**作业化通道已落地（2026-11-16）；轻量通道 `exec/run_light` 已落地（2026-11-19）；RuntimeMaxSec 兜底、确认页风险标注、升级强制复核已补（2026-11-19）**。
> 试点与上机验收未落地（§6.3）
> 一句话：命令执行照 `fs` 那套做——内核只提供两条执行接口（作业化 + 轻量），授权粒度都是「哪个二进制」（`bin:` 对象授权）；**文件读写进审计、任务执行进运行记录、只读探测进精简审计**；执行通道 `skiff_host` 是唯一实现，插件与内核自身的动作共用，区别只在要不要授权、要不要作业。**没有命令模板 DSL。**
> 相关：[DESIGN.md](../DESIGN.md) §11 决策 #10 / #13 ｜ [KERNEL_EXEC_CONTRACT.md](../contract/KERNEL_EXEC_CONTRACT.md) ｜ [KERNEL_FIREWALL_CONTRACT.md](../contract/KERNEL_FIREWALL_CONTRACT.md) / [KERNEL_FTP_CONTRACT.md](../contract/KERNEL_FTP_CONTRACT.md)（legacy，冻结） ｜ [plugins/README.md](../../plugins/README.md)

## 子文档

| 子文档 | 覆盖 | 内容 |
| --- | --- | --- |
| [HOST_EXEC_DESIGN/01-PROBLEM_MODEL.md](HOST_EXEC_DESIGN/01-PROBLEM_MODEL.md) | §一、§二 | 要解决的问题与取舍（命令模板否决留档）、与 fs 同构的模型、提交/查询/取消协议与轻量通道 |
| [HOST_EXEC_DESIGN/02-AUTHZ_SEMANTICS_STATUS.md](HOST_EXEC_DESIGN/02-AUTHZ_SEMANTICS_STATUS.md) | §三–§七 | 判定三道闸与防护栏、执行期语义、边界与冻结决定、实施状态、词汇表终态 |
