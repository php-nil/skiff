# 内核自身架构体检（七维审计）

> 状态：只留**未处理**项——七维结论、非问题清单、未闭环、搁置项、未验证项。已处理条目随处理完即删，过程与判据见 `docs/changes/`。最近复核 2026-12-17（全面复扫模块/边界/依赖/复用/解耦：无新增分层违规与死依赖；收口 3 处内部重复——`/ui/v1` 的 `no-store` 改路由层统一注入、`skiff-server` 的目录 JSON 读取与提交落库、`core` 能力面的插件 id 与 method/params 解析；新增 D12，D11 仍未处理）。**编号不回收**：`C` 系列收口即删故有跳号，`N` 系列一旦登记永久占用（防重复讨论），`D` 系列为待决策项（决策后转 `N` 或 `C` 或删除）。  
> 范围：`crates/`（19 crate）、`xtask/`、`tools/skiff-server`；不含前端/模板/静态资源实现细节，不逐个点评官方插件，但插件**体系**（manifest、签名、Supervisor、能力面划分）在范围内。  
> 关系：[ARCH\_REVIEW.md](../archive/ARCH_REVIEW.md) 是历史六轮审查（只读存档）；[KERNEL\_UI\_BOUNDARY\_AUDIT.md](KERNEL_UI_BOUNDARY_AUDIT.md) 是内核↔UI 边界专项。  
> 方法：逐 crate 读 `Cargo.toml` 与模块树、按关键词定位并核对源码；本地只跑编译级门禁（`fmt` / `clippy` / `xtask check-channel`），行为用例以 CI 为准；行数与体量一律取 **HEAD**。

## 1. 七维结论

基线事实：无依赖环（`app`/`web`/`core` 单向，app 内部模块间亦无生产级循环）、全仓无 Cargo feature 开关、**无死依赖**（19 crate 的 `Cargo.toml` 逐条对 `src/` 实际 `use` 核对，2026-12-12）、生产路径 `unwrap/expect` 均在不变量之后、零 `TODO`/`FIXME`、`xtask check` 三项全绿（进程执行通道 0 处、内核文件写白名单 0 文件 0 处）。

**总判断：分层与防错纪律良好，「单一来源」类声明已全部兑现。** 五项单一来源（插件↔内核协议与 `KERNEL_API` `skiff-wire`、商店清单契约 `skiff-catalog-fmt`、TOFU `plugin::trust::resolve`、动词→Docker `Docker::execute`、角色→权限 `skiff_model::Permission`）与分层禁令在全量复扫中零违规；能力面 HTTP 形状全部归位 `core`，`plugin` 不依赖 HTTP 框架。2026-12-12 认定的三处未兑现（动作注册表不是唯一鉴权声明处、命令层不是唯一用例编排处、`app` 仍持展示形状）已按建议处置：动作注册表现在覆盖 `/ui/v1` 全部端点（13 处写入口 + 9 处读端点，`authz::authorize_for` 已删），命令层覆盖范围如实声明并搁置（C18），`app` 侧展示形状整体迁入 `web::views::store`（过程见 `docs/changes/2026-12-13.md`）。

| 维度        | 结论                    | 关键证据                                                                                                                                                                                                                                          |
| --------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 模块划分    | **无 1000+ 行生产文件**（`sdk/lib.rs` 1000 行贴线） | 2026-12-17 生产代码（剔除 `tests.rs` 与 `#[cfg(test)]` 之后的正文）：`sdk/lib.rs` 1000、`app/sites/spec.rs` 996、`app/sites/runtime/jobs/extension.rs` 909、`web/handlers/ui/web_page.rs` 859、`fs/ops/mutate.rs` 856、`web/handlers/ui/files.rs` 852、`app/sites/kinds.rs` 843、`sched/scheduler/engine.rs` 834、`web/handlers/ui/settings_page.rs` 832、`pkgfmt/package.rs` 828；含内联测试超 1000 的属用例随模块的正常产物。`sites/kinds.rs` 为杂项聚合，拆分与否见 D12 |
| 2 职责边界    | **主线清楚；两处声明已按事实收敛**   | `app` 不含读模型与主题（`web::views` / `web::theme`）；`web` 无 `state` 别名；`templates.rs` 只剩错误页。鉴权：`/ui/v1` 写入口走 `guard::write(.., act::X)`（需先落 deny 审计或分步校验的拆成 `guard::action` / `authz::authorize` + `guard::csrf`）、读端点走 `guard::action(.., act::X)`（SSE 日志流等直接 `authz::authorize`），都查同一张注册表，**无权限直判**（`authz::authorize_for` 已删）；Docker 16 条动作零生产引用、由 `Verb::permission` 交叉校验兜底。命令层覆盖 9/12 域，设置 / Web（nginx）/ 文件三域仍由 handler 编排 19 处审计——**已如实声明并搁置（C18）** |
| 3 依赖关系    | **无环、无 feature 分叉、无死依赖**   | 依赖表见 `docs/sections/08-engineering.md`；`app` 仅对 `tools/skiff-server` 有 dev-dependency；19 crate 声明依赖逐条核对全部有实际 `use`（`ed25519-dalek` 在 `app` 是 dev-dependency，文档已更正） |
| 4 复用性     | **主要重复已收口；余 C17 一项（搁置）**           | 宿主机执行→`skiff_host`；权限通配→`Grant::permits`；路径代数→`skiff_model::path`；签名协议→`skiff-sign`；清单契约→`skiff-catalog-fmt`；插件生命周期→`app/commands/plugin.rs`；列表分页→`ui::paginate`；UI 输出端六件→`ui/schema_kit.rs`；百分号编码→`web/util.rs::encode_uri_component`；容量/时长/RFC3339→`web/util.rs`；2026-12-17 收口：`/ui/v1` 的 `no-store` 由 `handlers::ui::no_store` 路由层统一注入（原 43 处手写响应头删除）、`skiff-server` 目录 JSON 扫描→`api::read_json_dir`、提交落库→`submit::commit_new_submission`、`core` 能力面插件 id/method/params→`plugin_of`/`method_and_params`。**剩**：`app/catalog/verify.rs` 两函数的三项前置检查（搁置，见 §3） |
| 5 过度设计    | **轻微；读模型层是「半层」**                | 14 个 trait 中 10 个有 ≥2 实现（含测试替身），4 个单实现（`RoleExt`/`CapabilityHost`/`FtpHost`/`Upstream`）都有依赖倒置或扩展理由；无空转发层、无参数带 `_` 前缀的生产函数。**但** `web::views` 只覆盖 6/15 个域（插件、站点、运行环境、资源、设置、商店），其余域由 handler 直接取数——层存在但覆盖不均，无行为收益的统一不立项 |
| 6 与 UI 解耦 | **彻底**                | 内核（`app`/`core`）零视图形状；读模型 `web::views`、主题 `web::theme`、DTO `handlers/ui/dto/*` 三层都在 `web`。商店目录行已拆成领域行（`app/catalog::CatalogRow`：版本/撤包事实/可安装性/结构化兼容声明）与展示行（`web::views::store::StoreRow`：按钮文案与中文说明），`app` 侧零中文展示串 |
| 7 健壮性     | **整体强**               | 审计同步写库 + 失败落盘兜底；`systemd-run` 超时清单元；`systemctl restart docker` 20s 总预算；`nginx -t` 10s 上限 + Drop 守卫；loopback 旁路不采信客户端身份头                                                                                                                       |

## 2. 非问题清单（下轮不要重复讨论）

| #   | 候选点                                                                                            | 判定                                                                          |
| --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| N1  | 单实现 trait（`CapabilityHost`/`Clock`/`TaskStore`/`Transport`/`FtpHost`/`RoleExt`/`NginxControl`） | 依赖倒置必要抽象或有测试替身，保留                                                           |
| N2  | `JobService::submit` 重复提交                                                                      | SQLite 部分唯一索引兜底，有用例                                                         |
| N3  | 生产代码大量 `unwrap`                                                                                | 排除 `#[cfg(test)]` 后全部在不变量之后                                                 |
| N4  | `cfg(unix)` / `cfg(target_os="linux")` 分叉                                                      | 只有非 unix 桩与 linux-only 宿主能力两类，双向 CI 覆盖                                      |
| N5  | 重启后状态一致性                                                                                       | 三条收尾链路都有，剩余业务半完成态契约已声明                                                      |
| N6  | 请求超时口径                                                                                         | 非流式 30s、SSE/WS 不挂；Docker 30s、探活 3s                                          |
| N7  | `open_dir_nofollow` 带 `#[allow(dead_code)]`                                                    | 技术储备，已实现未接入                                                                 |
| N8  | `views/runtimes.rs::list` 是一行包装                                                                | 承载降级口径，读模型入口                                                                |
| N9  | `skiff_store::NewSite` 与 `skiff_app::sites::NewSite` 同名                                        | 层次不同，转换在一处完成，不改名                                                            |
| N10 | `plugin::ipc::MAX_FRAME` 再导出 `skiff_wire::MAX_FRAME`                                           | 注释指明唯一来源是 wire                                                              |
| N11 | `web` 的 `tempfile` 在 `[dependencies]`                                                          | 上传暂存目录使用，非误放                                                                |
| N12 | `app/src/db_async.rs` 自制异步桥                                                                    | 有界并发 4 + 排队快败 + 嵌套自锁拒绝，全仓约 20 调用点                                           |
| N13 | `app` 38K 行装配层体量大                                                                              | 与 08-engineering 定位一致，域内拆分清晰                                                |
| N14 | `image_versions` 负缓存「无上限」                                                                      | 键是不可变 Docker image_id，镜像集很小；为删镜像加跨模块清键属过度接线                                 |
| N15 | `sha256_hex`/`Scope`/io 错误分类各两份                                                                | 两侧无依赖的支撑层，合并成本过高，保留观察                                                       |
| N16 | `LoginBody` 两份（api.rs 3 字段 / session.rs 5 字段）                                                  | 契约不同（CSRF/回跳），合并让一方接受多余字段                                                   |
| N17 | `web/src/util.rs` 只有 6 个纯函数                                                                    | 无状态转换，页面拼接类逻辑不进这里                                                           |
| N18 | `plugins/common` 仅 175 行，共享率偏低                                                                 | **有意识克制**：审计要看得见谁调了什么能力                                                     |
| N19 | `plugins/ftp` 依赖 `common` 却直接用 `skiff_model` 常量                                                | `common` 已 re-export，走它是为了不新增依赖边                                            |
| N20 | `model` 含 path.rs/exec.rs/verb.rs 非纯数据                                                         | 路径代数只在 model 是 AGENTS.md §4.1 有意设计；model 零内部依赖                              |
| N21 | `model/src/scope.rs` 与 `fs/src/subject.rs`/`plugin/src/fsops.rs` scope 同名                      | token scope vs 文件系统路径 scope，无语义歧义                                           |
| N22 | `store/src/db/` 子模块拆分依据不一致                                                                     | 每处不一致都有领域理由（按表/按业务域/按执行车道）                                                  |
| N23 | `core/src/commands/` 含站点属主对齐等业务                                                              | core 是可执行 crate（无 lib target），CLI 命令天然在此                                    |
| N24 | `sdk/src/bin/skiff-plugin.rs` pack/stamp 与 pkgfmt 重叠                                           | SDK CLI 面向插件作者，pkgfmt 是内核侧库；复用而非复制                                          |
| N25 | `skiff-server::HttpUpstream` 与 `app::UreqTransport` 各封装一份 ureq                                 | 需求形状不同（上游版本 vs 条件 GET），分属发布工具与内核装配层                                         |
| N26 | 展示文案分三处（`web::views` 预拼 / labels 纯枚举 / handler 状态文案）                                                  | **已决策口径**（AGENTS.md §4.1），统一无行为收益；仅当出现第二消费方或改漏时才立项                          |
| N27 | 13 处 `#[allow(dead_code)]`                                                                     | 全是平台分支或测试替身，逐处有注释                                                           |
| N28 | 能力面错误类型只带 u16 状态码                                                                              | 原因枚举本来就存在（FsError 6 变体 / FtpError·FirewallError 各 3 变体），status() 只是 HTTP 投影 |
| N29 | `plugin/firewall.rs`/`core/kernel/firewall.rs` 全方法返回 400                                       | **冻结决定兑现**：保留路由让旧调用方拿到可读的「已迁移」而非 404                                        |
| N30 | `commands/store.rs` 与 `commands/upgrade.rs` 各有一个 `cleanup_stale_incoming`                      | 目录与扩展名不同，两行适配 + 业务日志；合并加三参数更绕                                               |
| N31 | `handlers/ui/mod.rs` 的 `#![allow(unused_imports)]` + 子模块 `use super::*`                        | ui prelude 写法，40 子模块头部省十几行；若 ui 子模块降到 10 个以内再改                              |
| N32 | `routes.rs` 的 `fn enc` 是 `encode_uri_component` 一行包装                                           | 局分别名让调用侧读作 `enc(value)`，不是第二份实现                                             |
| N33 | 两套签名协议（商店清单 vs 插件包）各自保留签名输入与验签 | `key_id` 已于 2026-12-08 收成 `skiff-sign` 单一来源；验签语义不同（`verify` vs `verify_strict`、弱公钥拒绝、错误类型），不合并 |
| N34 | 插件侧 `relative_ago`（cron·guard）各一份 | 18 行纯展示格式化，零漂移、无第三份；规则稳定，等第二次变更或第三份再抽；`exec_ok`/`exec_any` 已于 2026-12-08 收进 `plugins/common` |
| N35 | `app/menu/workbench::plugin_primary_key` 仅测试用 | `workbench_tabs` 已于 2026-12-08 删除；`plugin_primary_key` 由菜单键用例消费，保留观察 |
| N36 | `web/handlers/*` 目录名与内容不符（多为 transport 适配 + 展示映射，只有 4 个文件含真 handler） | D3（删中间视图）已做完，打包改名的「顺风车」没有了；改名仍要让 20 个文件的 `handlers::x::y` 全变，收益仅是命名。重启条件：该目录再因功能原因整体调整 |
| N37 | 37 处 `#![allow(unused_imports)]` 子模块 prelude | N31 的延伸：`handlers/ui`（44 子模块）与 `sites/crud`（8 子模块）的 `use super::*` 口径，去掉要给每个子文件补十几行 `use` |
| N38 | `catalog` 依赖 `sites::runtime_catalog::kind_def`（域→域） | `kind_def` 是运行环境类型的单一来源，搬到 `model` 会把「kind 定义 + 扩展清单」拆两处；带宽只有两处调用，无环，保留观察 |
| N39 | 商店清单结构仍是两份（`app/catalog/{model,mirror}.rs` 与 `tools/skiff-server/src/{model,mirror}.rs`） | **有意保留**：客户端要宽松解析（忽略未知字段、缺省落默认），服务端要 `deny_unknown_fields` 严格校验，两种 derive 不能共用一份结构。常量与字段名已收进 `skiff-catalog-fmt`，两侧各有用例断言「产出字段 ⊆ 契约」（服务端 `model.rs` 用例 + `tests/mirror_drift.rs` 对 `deploy/mirror` 实测），改名即 CI 红 |
| N40 | `plugin/fsops.rs` 与 `skiff-fs` 两套文件 I/O | **决策为「不合并」**：`fsops` 的分帧与 `data/` 相对语义是插件侧独有的，能复用的只有四个原语；合并要给 `plugin` 加 `skiff-fs` 依赖而收益仅几十行。文档措辞已改为事实（`08-engineering.md` §8）。重启条件：这套原语第三次修改 |
| N41 | `commands/store.rs::StoreInstallError` 与 `commands/upgrade.rs::UpgradeDownloadError` 各自维护错误枚举与作业编排 | 两个命令的错误语义、状态码与日志话术独立，重复仅约 15 行样板；抽公共枚举反而模糊两域边界，保留观察（重启条件：出现第三份同类错误或需统一错误码表） |
| N42 | `web/handlers/ui/*_page.rs`（14 文件，含 `schema_kit` 约 6.5K 行）与同域 JSON handler 同目录 | 页面骨架属 web 展示层，未泄漏到内核；按域分文件、无跨域循环。改目录名要动 30+ 模块引用且无行为收益，保留（重启条件：出现第二消费方或页面骨架跨域复用） |
| N43 | `skiff-server/src/{sign,schema}.rs` 独立于 `skiff-sign`/`skiff-catalog-fmt` | `verify_detached` 直接校验已拼接签名输入（与 N33 两套协议一致），`schema.rs` 是商店网关专用投影；均不新增依赖边，保留 |

## 3. 搁置项（原因与重启条件）

**条件只认可判定的事实**：数字阈值，或已发生的事件（出现第二个消费方、接入第二种传输、实际事故）。满足任一条即做，不必等复审；既改不动条件也不打算做的，直接写「不做」并说清代价。行数取**工作区实测并标注日期**。

| 搁置项                                 | 当前实测（2026-12-12） | 触发线 | 重启条件                                          |
| ----------------------------------- | ---------------- | --- | --------------------------------------------- |
| **C16** 标识符词法 `[A-Za-z0-9._-]` 七份副本 | —                | —   | ① `sched` 因其它原因需要 `skiff_model`；② 该词法规则需第二次修改 |
| **C17** `app/catalog/verify.rs` 的 `verify_manifest` / `verify_root_signature` 重复三项前置检查（算法名、`key_id` 比对、hex 解码 + 验签） | 重复约 8 行 | — | 验签路径上消 8 行重复的收益不足以抵消改动风险；重启条件：任一函数因其它原因需要修改，或清单签名协议升版 |
| **C18** 命令层不覆盖设置 / Web（nginx）/ 文件三域：写路径仍在 handler 里编排，19 处 `audit_or_log` 由 handler 代写（D9 决策为「不迁」） | 19 处 `audit_or_log`（2026-12-13 实测） | — | **不做**。三域各走异质路径（设置是一次性配置写盘、文件经 `skiff-fs` 管理员客户端、nginx 走宿主通道），统一要各设计命令 DTO + 补用例，收益只是口径整齐。重启条件：其中任一域需要第二种传输端点（如 `/api/v1` 复用同一写路径），或该域写路径因其它原因整体重写 |

## 4. 未验证项

1. **审计写入的实际阻塞概率**：`Db` 的 50ms 等待告警在真实负载下是否触发未采集日志；已验证的是「写库失败必落 `audit-fallback.jsonl`」兜底。
2. **站点域行数占比**：只按文件归属统计过，未做函数级归属；`runtime_catalog` 已归位 `sites/runtime_catalog/`，现属站点域。
3. **`web` 之外是否还有死依赖**：本次已按 `Cargo.toml` ↔ `src/` 实际 `use` 逐 crate 核对（19 crate 全部有使用）；`audit.yml` 的 `cargo machete` 报告 job 仍作周期性机检。
4. **27 个零生产引用的 `pub` 符号**（D11）是否属「技术储备」：只做了调用点 grep，未逐个问作者意图；其中 `push_flash` 已确认是「写端死、读端活」的半死机制。

## 5. 待决策项（D 系列）

D1–D7 已于 2026-12-11 全部执行完毕，D8–D10 已于 2026-12-13 按建议执行完毕，逐项结论与验证见 `docs/changes/2026-12-11.md` 与 `docs/changes/2026-12-13.md`（条目随处理完即删，不在此留档）。
以下为仍待处理的决策项（D11 于 2026-12-12 复审新增，D12 于 2026-12-17 复核新增）：

| # | 问题 | 事实 | 建议 | 优劣对比 |
|---|---|---|---|---|
| **D11** | 27 个零生产引用的 `pub` 符号 | 1734 个 `pub fn` 定义中 27 个零生产引用（已扣 SDK 对外 API 7 个）。含：`app` 的 `site_delete_stats`（约 40 行）、`probe_site`、`push_flash`（读端 `take_flash` 仍活）、`CatalogState::is_failure`/`is_stale`、`php_effective_values`、`probe_runtime_health`、`list_dirs`、`ensure_ports_free`（仅测试）、`store` 的 `fs_quota_set`（仅测试）、`sched` 的 `in_memory`/`is_degraded` 等 | **分两类处理**：① 明确的（`site_delete_stats`/`probe_site`/`is_failure`/`is_stale`）直接删并同步用例；② 可能是技术储备或半死机制的（`push_flash` 一对、`fs_quota_set`、`ensure_ports_free`）先问意图再定 | 删：清掉约数百行死代码与「注释指向不存在调用方」的隐患，代价是逐个甄别 + 同步删测试，且要确认没有插件/外部消费方；不删：仓库继续背 27 个假接口，下次有人按 `pub` 推断「有调用方」会踩空 |
| **D12** | `app/sites/kinds.rs`（843 行）为站点域杂项聚合：`LogKind`/`StepState`/`RuntimeJob`、`NewSite`/`SiteError`、PHP/Node 运行时配置与解析器、镜像版本查找、vhost 检查、`RuntimeView`、`socket_mode` 混在一文件 | 模块名 `kinds` 未覆盖实际职责；类型与纯解析函数占比高，已有独立 `sites/model.rs` 与 `runtime_catalog/`，缺少清晰归类 | 建议拆成 `sites/kinds/` 子目录（按 `job`/`error`/`php`/`node`/`ops` 分文件，仅移动代码与导出，不改逻辑）；或维持现状 | 拆：职责导航清晰、单测可随子模块，但搬运 diff 大、review 噪声高且无行为收益；不拆：文件稳定、引用集中，仅名称偏窄。**建议在本域下次功能改动时顺风拆**，不为审计单独开批 |

