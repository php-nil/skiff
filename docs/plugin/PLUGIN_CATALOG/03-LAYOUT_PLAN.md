# 目录落地、实施顺序与风险（§5–7）

> 上级索引：[PLUGIN_CATALOG.md](../PLUGIN_CATALOG.md) ｜ 拆自 `docs/plugin/PLUGIN_CATALOG.md` 原 §5–7（2026-11-16 整理，正文未改）。

---

## 5. 目录落地：放在哪里

### 5.1 方案对比

| 方案 | 优点 | 缺点 | 结论 |
|---|---|---|---|
| 顶层 `plugins/`（独立 workspace） | 插件是独立发布物；与内核边界清晰；CI 可单独跑；第三方可整目录对照 | 需要第二 workspace、独立 CI job 与独立 lock/target | **已采用（2026-11-01）** |
| `crates/plugins/*`（根 workspace 成员） | 复用现有三关 | 破坏「`crates/` = 内核 crate」的边界；插件测试/构建被内核发布节奏绑定 | 不推荐 |
| 独立仓库 `skiff-plugins` | 发版与 CI 最干净，社区贡献隔离 | SDK 未发布到 crates.io，跨仓库同步 SDK 变更成本高 | 中期 |
| `deploy/plugins/` | 无额外结构 | `deploy/` 只放部署物料，不含源码 | 不可 |

### 5.2 实际结构

```
plugins/
├── Cargo.toml              # 第二 workspace：members = common/guard/monitor/cron/firewall/ftp/sources/testkit/realm
├── Cargo.lock              # 必须入库（CI 与 pack.sh 都用 --locked）
├── pack.sh                 # 官方插件打包：build → stamp → pack → verify；`--pubkey-only` 只派生公钥
├── README.md               # 官方插件集约定（id、构建自检、打包、装机授权、多架构）
├── common/                 # skiff-plugin-common：共享小工具（unwrap_result / path / 状态读写 / base64）
├── guard/                  # com.skiff.guard
│   ├── Cargo.toml          # name = skiff-plugin-guard，[[bin]] name = "plugin"
│   ├── manifest.toml       # key_id = 64 个 0 的占位（打包时回填）
│   ├── src/main.rs
│   └── ui/                 # 随包 schema（壳页原生渲染）
├── monitor/                # com.skiff.monitor
├── cron/                   # com.skiff.cron（调度收归内核：consumes / provides 均为空）
├── firewall/               # com.skiff.firewall（firewall 能力面 + provides fail2ban.*）
├── ftp/                    # com.skiff.ftp（consumes com.skiff.firewall:fail2ban.*，可选登录防护）
├── sources/                # com.skiff.sources（fs + exec + 出网测速：apk 源与镜像源）
└── testkit/                # com.skiff.testkit（架构验收：多视图/单视图/槽位/RPC/能力面）
```

约定：

- crate 名 `skiff-plugin-<x>`；包内可执行名固定 `plugin`（`skiff-plugin pack` 按 `bin/{arch}/plugin` 收）。
- id 用 `com.skiff.<x>`；版本独立 semver；`api` 按所用特性取最低值（`[[mount]]` 1.1 / `[[menu]]` 1.2 / 随包 schema 1.3，官方插件均已 1.3），内核并行兼容 N-1 主版本。
- 插件 UI 由壳页加载随包 schema 原生渲染，数据与写操作只经 `POST /{p}/plugins/{id}/rpc`（CSRF + 权限 + 审计），不携带面板凭据、不发同源请求；菜单入口取 `[[menu]]` 声明，旧 `[[ui]]` 顶栏菜单与 `skiff.open` / `skiff.rpc` postMessage 桥已删除。
- **第三方前端库必须 vendor 进 `ui/`**：插件 UI 的 CSP 是 `script-src 'self'; connect-src 'none'`，CDN 与内联脚本都加载不了。
- **仓库里不含任何密钥的指纹**：manifest `key_id` 是 64 个 0 的占位，打包时才用 `skiff-plugin stamp --key` 在**临时目录**回填；私钥只在 CI secret 或离线发布机。

### 5.3 构建、签名与发布（已实现）

- 根 `Cargo.toml` 增加 `exclude = ["plugins"]`，显式声明第二 workspace（已完成）。
- 每个插件 crate 直接 `skiff-sdk = { path = "../../crates/sdk" }`；不设 `workspace.dependencies`（各有依赖，收敛收益不大）。
- `plugins/pack.sh`：`build`（`CARGO`/`--target` 交叉）→ 复制 `manifest.toml` + `ui/` + `migrations/` + `bin/<arch>/plugin` 到临时目录 → `stamp` 回填指纹 → `pack --arch` → `verify --arch` 自检 → 输出 `com.skiff.<name>-<version>.wbpkg` 与 `public-key.txt`。
- CI 只加**一个** job `plugins`（fmt / clippy `-D warnings` / test，只跑插件 workspace）；真打包冒烟放在 `pkg-chain`（临时密钥按 `pack.sh` 的 `PLUGINS` 清单打全量包并逐个验签）。
- 发布（2026-12-10 起）：`deploy/pack-release.sh --plugin-key <私钥>` **不再打插件包**，只用
  `skiff-plugin pubkey` 派生一枚 `official/public-key.txt`（TOFU 种子）；无公钥时产物不含该文件
  （装机后手工导入）。插件本体走商店分发，包正文源是 `deploy/skiff-server/catalog/assets/official/`
  （由 `plugins/pack.sh` 产出后入库）（详见 [`docs/ops/CI.md`](../../ops/CI.md) §4）。
- 交叉打包需要 `skiff-plugin pack/verify --arch`（否则按打包机架构找载荷，arm64 包在 amd64 机上会被误判缺载荷）。
- 多架构是发布者责任：缺哪个架构，该架构上就拒装（§4.4）。

### 5.4 开箱即用的交付线（现状）

1. **公钥随包 + 首启自动信任（已落地）**：发布包带 `official/public-key.txt`，`install.sh` 复制到
   `/www/skiff/official/`，内核首启写入信任库（TOFU，同 key_id 不覆盖）。无公钥时商店安装会提示指纹，
   由管理员在「设置 → 信任公钥」导入。内置官方公钥（`[catalog].public_key` 留空即生效，用于验官方根文档）已落地。
2. **随包携带 `.wbpkg`（2026-12-10 取消）**：插件改为商店单通道分发，发布包不再带包本体——
   同一批包此前要打两次（发布私钥进安装包、本地另打进商店源），字节与版本都对不齐。
3. **面板商店安装（已落地）**：`/{p}/plugins/store` 读根文档 → 组件，按需下载 blob 并验签，
   权限仍走确认对话框。出厂默认启用官方源（基址形态，内置官方公钥），用户可在
   「设置 → 插件商店源」换镜像 / 换渠道 / 关闭（保存后重启生效）。
4. **自己上传安装（已落地）**：插件中心「上传插件包」选中 `.wbpkg` → `/ui/v1/plugins/install/upload`
   落暂存并验签 → 与商店共用确认页（权限 / 对象授权逐条）→ `plugin.install` 作业落盘。
   未信任公钥的包直接拒绝并清掉暂存，不给「静默执行」的旁路。

> 只把 `.wbpkg` 放 GitHub Release、让用户手动上传，不算「开箱即用」——面板商店是当前主路径。

## 6. 实施顺序（含进度）

| 阶段 | 内容 | 状态 |
|---|---|---|
| 0 决策与目录 | 建 `plugins/` 第二 workspace + 三关门禁 | ✅ 2026-11-01（`exclude`、CI `plugins` job、`plugins/Cargo.lock`） |
| 1 能力补齐 | fs 宿主授权（`path:` grant、`resolve_data`/`resolve` 双分支、manifests 的 `resource_hints`、Broker 复验）；cron 运行时；interop 契约（manifest `[interop]`、`plugin:` 对象授权、`capability/interop/{call,catalog}`、审计） | ✅ fs / cron / interop 就绪；✅ 内置官方公钥；❌ docker exec |
| 2 首批插件 | guard → monitor → files → cron → ftp → firewall（nginx 已内核化） | ✅ 代码 + UI，已编译验证（2026-11-10）；单测：guard 3 / monitor 13 / files 2 / cron 8 / ftp 3 / firewall 5 / common 7 |
| 3 分发 | 商店单通道（镜像根文档 + 组件 + blob） | ✅ 2026-12-04 v2 镜像落地；✅ 2026-12-10 取消随包携带（发布包只留公钥）；✅ 内置官方公钥 |
| 4 第二批 | 备份与恢复、应用模板、数据库 | 未开始 |

> 官方插件（清单见 `plugins/pack.sh` 的 `PLUGINS`，含 testkit）的**真机验收**（安装、权限确认、启用、UI、RPC、越权、插件间调用、卸载）见 [TEST_LEDGER.md](../../test/TEST_LEDGER.md) 未闭环项；FTP 主链路已上机通过，卸载回收仍待复验；防火墙与 monitor 进程/网络本轮未上机。

> 能力补齐与插件开发并行时，先冻结 manifest 字段与协议契约再写插件，否则三份插件要返工。

## 7. 风险与未决

| 风险 | 说明 | 处理 |
|---|---|---|
| exec 授权粒度粗 | 授 `bin:<绝对路径>` 等于把该二进制的全部能力交出去（授 `apt-get` 即等价 root） | 已做：三道判定（授权命中 / 文件本体可信 / 非包装器）+ 请求阶段审计 argv 全文 + 执行落 `host.exec` 运行记录；**不做**命令模板 DSL（决策 13，2026-11-16 否决方案 A） |
| fs 授权越权 | 路径穿越、符号链接、TOCTOU | 已做：授权根目录粒度（`path:` grant）+ 插件侧预检 + 内核侧复验 + 目标存在时按 `canonicalize` 重判 + 越权 403 并审计；未做：全程 `O_NOFOLLOW` 持有句柄（判定与具体 IO 之间仍有窗口） |
| 大文件传输 | 插件 UI 单帧 1MiB 且 `connect-src 'none'` | 现状：256KiB 分页够文本编辑，**没有**二进制上传/下载；需要新增受限流式传输契约（未排期） |
| 资源预算 | 每个插件是独立进程 | 采集频率与保留点数设下限；数字待实测，不写承诺 |
| 信任与分发 | 分发已收敛为商店单通道 | 发布包只带 `official/public-key.txt`（首启 TOFU 自动信任）；插件经商店安装；`public_key` 留空用内置官方公钥，自建源须在 `[catalog]` 显式配公钥 |
| 插件间调用 | 一个插件拉着另一个插件跑，失败会顺链传播 | 四道闸 + 禁止自调 + busy 集合单层防环 + 15s 超时 + 逐次审计 `interop.call`；目标被停用时 409 |
| 插件 UI 静态资源 | opaque origin 下相对 `fetch` 会失败（§12） | UI 只经 postMessage，数据文件随包自包含 |

未决：商店/分发渠道（§1.4）；监控是否改 `resident`；文件管理器默认写权限还是默认只读；计划任务是否支持「按秒」触发（当前 5 段表达式最小粒度 1 分钟）。
