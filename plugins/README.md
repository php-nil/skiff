# Skiff 官方插件集

这里是官方插件的**第二 workspace**（与根 `crates/` 分开构建）。插件**单独打包、经商店分发**
（镜像根文档与组件托管在仓库 `deploy/mirror/`），主程序发布包不再携带 `.wbpkg`，只带一枚
`official/public-key.txt` 作 TOFU 种子。插件只做「能力面的组合」，不新增内核接口；两个历史例外是
`com.skiff.ftp` 与 `com.skiff.firewall`——它们需要宿主软件包与特权通道，分别新增了内核
`ftp` 与 `firewall` 能力面，契约见 [`docs/contract/KERNEL_FTP_CONTRACT.md`](../docs/contract/KERNEL_FTP_CONTRACT.md)
与 [`docs/contract/KERNEL_FIREWALL_CONTRACT.md`](../docs/contract/KERNEL_FIREWALL_CONTRACT.md)。
**这两条面已冻结**：新的宿主特权功能（装包、改配置、重启服务）一律走 `exec` 能力面
（授权 `exec:run` + `bin:<绝对路径>`，内核校验二进制身份），命令执行作为 `host.exec` 作业
进任务中心——过程日志、退出码、取消与环境安装同一套；请求阶段另记一条审计。不再新增专用面——
设计见 [`docs/plugin/HOST_EXEC_DESIGN.md`](../docs/plugin/HOST_EXEC_DESIGN.md)，契约见
[`docs/contract/KERNEL_EXEC_CONTRACT.md`](../docs/contract/KERNEL_EXEC_CONTRACT.md)。

| 插件 | id | 能力 | 用途 |
| --- | --- | --- | --- |
| `guard/` | `com.skiff.guard` | docker + fs + identity | 容器守护：每分钟巡检，`dead`/`restarting`/`unhealthy`（可选 `exited`）按冷却与小时预算重启 |
| `monitor/` | `com.skiff.monitor` | fs（`path:/proc`、可选 `path:/etc/passwd`） | 主机监控：CPU/内存/负载/网卡/运行时长，5 分钟采样进环形缓冲；进程视图（PID/用户/CPU/内存/启动时间/命令行，排序/筛选/分页）与网络视图（监听端口、连接状态、对端地址、套接字属主 uid），均为只读 `/proc` |
| `cron/` | `com.skiff.cron` | identity + interop + scheduler | 计划任务管理 UI：新建/编辑统一在弹窗内完成（基本信息 / 调度 / 高级分组），按调度预设（每 N 分钟/小时、每天/每周/每月/工作日）选择并预览，落库仍是标准 5 段表达式；亦支持自定义表达式。调度与执行全在内核，插件只经 `scheduler` 能力面增删改查（不执行宿主 shell）；内置任务只可启停，越界任务在插件 RPC 层硬拦截 |
| `firewall/` | `com.skiff.firewall` | **firewall（新增能力面）** + interop | 防火墙与 fail2ban：nftables（`inet skiff`）/iptables（`SKIFF` 链）规则查看、增删与端口放行；fail2ban 安装、jail 启停、封禁列表与解封。对外经 interop 提供 `com.skiff.firewall:fail2ban.*`，FTP 等插件按需调用；仅 Native 形态 |
| `ftp/` | `com.skiff.ftp` | **ftp（新增能力面）** + interop | FTP 管理：站点账号增删改与启停、服务安装/配置/回收/重启；服务配置面板可改监听端口、被动端口范围、连接上限、TLS 模式与证书/私钥路径（保存后立即重载或安装后沿用）；服务配置以内核 `/etc/skiff/ftp-service.json` 为唯一真相；宿主 pure-ftpd，账号 uid/gid 与站点 PHP 容器对齐；**不再安装或维护 fail2ban**，「启用 fail2ban 防护」是可选开关，经 interop 调 `com.skiff.firewall`；仅 Native 形态 |
| `sources/` | `com.skiff.sources` | fs + exec + `unrestricted` 出网 | 软件源：apk 源与容器镜像源**在同一台机器上当场测速**并由用户选择。判据是真实数据量吞吐（apk 下 3 MB ISO range，镜像走 token → manifest → 3 MB 层 blob），不是响应快；结果带采样字节数，只用于同页比较，不落库、不自动改配置。apk 源写安装器缓存 `<runtime>/cache/apk/.skiff-mirror`，镜像源合并 `/etc/docker/daemon.json` 后 `systemctl reload docker`（SIGHUP，不动容器），失败即回滚 |
| `realm/` | `com.skiff.realm` | 无能力面（`requires = []`）+ `unrestricted` 出网 | **M2 exec 嵌套**端口转发（设计见 [`docs/plugin/PLUGIN_SERVICE_DESIGN.md`](../docs/plugin/PLUGIN_SERVICE_DESIGN.md)）：内核拉起包内壳 → 壳读内核代管配置渲染 `realm.toml` → exec 包内 vendor 的 realm 静态二进制（`zhboner/realm` v2.9.6 musl，MIT，出处见 `realm/vendor/README.md`）。无插件 RPC：内核不做 `/healthz`，配置经 `skiff plugin config set com.skiff.realm endpoints '[...]'` 写入，看门狗 ≤5s 检测漂移自动重启生效；崩溃自愈同路径，连续失败进熔断 |
| `testkit/` | `com.skiff.testkit` | fs + identity + interop | 插件架构测试台：多视图/单视图、概览槽位、RPC 成功与失败、能力面授权与越界、主题与 CSP，不执行任何宿主写操作 |

## 约定

- crate 名 `skiff-plugin-<x>`；包内可执行名固定 `plugin`（`skiff-plugin pack` 按 `bin/<arch>/plugin` 收）。
- **包内自带第三方静态二进制**放插件目录 `vendor/<arch>/`（出处与许可记在 `vendor/README.md`），
  `pack.sh` 会拷进包的 `bin/<arch>/`；不要在别处散放二进制。
- id 用 `com.skiff.<x>`；`[[menu]]` 要求 `api = "1.2"`、槽位 `[[mount]]` 要求 `"1.1"`、随包 schema 要求 `"1.3"`（官方插件均已 `"1.3"`）。旧包不再有 `[[ui]]` 降级通路。版本独立 semver。
- 功能页只认随包 schema（`ui/schema/<name>.json`，manifest 用 `schema = "<name>"` 声明）；`view` 只是视图名/路由段，未声明 schema 的视图由壳页展示「该视图没有随包 schema」。旧 `ui/<view>.html` 不再托管（安装期仍校验该文件存在，新包应声明 schema）；同一插件内视图名唯一。路由分工见 `docs/contract/PLUGIN_UI_CONTRACT.md`。
- `manifest.toml` 的 `key_id` 在源码里是 **64 个 0 的占位**：发布私钥只在打包机/CI secret，
  打包时 `skiff-plugin stamp` 在临时目录回填指纹（仓库里不含任何密钥指纹）。
- 权限遵循最小化：guard 只要 `containers.list/inspect/restart`，
  monitor 只读 `/proc`，具体见各自 manifest。
- 插件 UI 由壳页加载随包 schema 原生渲染；取数与写操作只经 `POST /{p}/plugins/{id}/rpc`
  （壳页的 `skiffPluginRpc`，带 CSRF、权限矩阵与逐次审计），插件不持有面板凭据。
  菜单由 manifest 的 `[[menu]]` 声明、壳页渲染；`/{p}/plugin/{id}` 是内核信息与管理页，
  插件只负责 `ui/schema/<view>.json`。
- **插件间跳转**：直接使用规范 URL/菜单链接；旧 `skiff.open` postMessage 已删除。
- **跳转 ≠ 调用**：跳转只改浏览器地址、不授予能力；要**真的执行**对方能力（目标插件须在
  manifest 声明 `[interop].provides`），用 `manifest.toml` 的 `[interop]` 声明 + SDK
  `Plugin::interop_call(target, method, params)`，由内核四道闸判定后转发到目标插件 RPC。
  - `[interop].provides` = 本插件对外开放的方法（`method` + 可选 `label`/`description`）；
    `consumes` = 允许调用的目标，写作 `com.skiff.<x>:<method>` 或 `*`。
  - 声明 `consumes` 必须同时有 `interop:call` 权限；装包时内核按 `consumes` 预填
    `plugin:<id>` 对象授权（四道闸缺一即 403）。`resource_hints` 里也可写 `plugin:com.skiff.cron`。
  - 内核在转发时注入 `params._interop.caller`（覆盖调用方自带值），目标插件据此记录来源；
    同一任务用 `(source, key)` 幂等 upsert，重复点击不会堆出多条。
  - 调用方与目标都不能在同一调用链里重复进入（内核 busy 集合），单次转发上限 15s。
  - 目标选择器不要写死插件列表：`interop_catalog` 只返回**真正调得通**的接口，UI 按它渲染。

## 插件 UI 交互与主题

- **主题**：插件页面已改由壳页按随包 schema 原生渲染，主题由壳页统一控制；旧 iframe 主题协议已随工作台删除。

## 菜单与槽位声明（P2）

一级固定六项，插件只能挂到固定一级下；二级/三级都由内核渲染，插件只负责 `ui/schema/` 内容。
完整规则见 `docs/contract/MENU_CONTRACT.md`，**官方插件的菜单归属、L3 视图与槽位以
[`MENU_CONTRACT/03-SLOTS_SECURITY.md`](../docs/contract/MENU_CONTRACT/03-SLOTS_SECURITY.md) §7.3 为唯一来源**，本文不复述。

cron（单视图 L2，不声明 L3；`view` 对应 `ui/schema/<view>.json`）：

```toml
api = "1.3"

[[menu]]
id = "jobs"
parent = "tasks"          # 只能是固定一级 id
label = "任务编辑器"
order = 20
icon = "clock"
view = "list"             # 单视图 L2：ui/schema/list.json，不渲染 L3 标签栏
schema = "list.json"
```

> cron 只有一个功能页 `ui/schema/list.json`：右上角「新建任务」是按钮，点击在页内弹窗完成；
> 编辑已有任务复用同一弹窗，不跳页、不与抽屉混用。内置任务不渲染删除按钮，只提供启停。

> 原 `com.skiff.nginx` 已内核化，网站一级与「网站列表 / 运行环境 / 设置」由内核提供，
> 不再随官方插件发布。

### 防火墙与 fail2ban 生命周期（`com.skiff.firewall`）

- **fail2ban 不是内核内置**，也不是 FTP 插件的附属物，统一由 `com.skiff.firewall` 管理。
  防火墙插件首次 `fail2ban.install` 时经 `apt-get install fail2ban` 安装；机器上已有则只复用。
  安装、启动、停止、卸载都由防火墙页显式操作（`fail2ban.start` / `stop` / `uninstall`），
  不靠「启用防护」隐式触发。
- **防火墙规则只动自己的表/链**：nftables 用 `inet skiff` 表的 `input` 链，iptables 用
  `SKIFF` 链；按 `comment "skiff-<nanos>"`（nft handle）或 `-S` 序号删除，不触碰其它表/链，
  默认策略保持 accept。`port.allow` 是「放行某端口/协议」的便捷入口。
- **jail 文件**：写入 `/etc/fail2ban/jail.d/skiff-<jail>.conf`，由 `fail2ban.jail.ensure`
  生成、`fail2ban.jail.remove` 删除；`fail2ban.install` 新装时另写
  `/etc/fail2ban/jail.d/skiff-defaults.conf` 关闭 `sshd` jail，避免新装 fail2ban 封掉宿主 SSH；
  已有 fail2ban 的机器不改其既有 sshd jail。改动后 `systemctl restart fail2ban`。
- **封禁管理**：`fail2ban.banned` 读 `fail2ban-client status <jail>` 的封禁列表，
  `fail2ban.unban` 调 `fail2ban-client set <jail> unbanip`；不改系统级
  `/etc/fail2ban/jail.conf` 或其它插件写的 jail。显式卸载走 `fail2ban.uninstall`：
  停服务、`apt-get purge` 软件包、删除本能力面写的 `skiff-defaults.conf`；
  其它 `skiff-<jail>.conf` 保留，重装后可复用。状态三态（未安装/已安装未运行/运行中）
  与失败原因由 `fail2ban.status` 返回给页面。
- **对外接口**：`[interop].provides` 暴露 `fail2ban.status` / `fail2ban.install` /
  `fail2ban.jail.ensure` / `fail2ban.jail.remove` / `fail2ban.banned` / `fail2ban.ban` /
  `fail2ban.unban`（`start` / `stop` / `uninstall` 仅供本插件 UI，不对外），
  调用方写 `com.skiff.firewall:<method>` 并声明 `interop:call` 与 `plugin:com.skiff.firewall`。
- **权限与审计**：能力面动词即 `firewall:<method>`，内核按 manifest 授权逐次校验，
  成功/失败都记审计，`detail` 只含 `jail/port/protocol/source/action/ip/id`，不含命令行。

### FTP 的可选登录防护（`com.skiff.ftp`）

- FTP 插件**不再安装、配置或卸载 fail2ban**，也不再向内核传 `login_guard=true`；
  安装时显式 `login_guard=false`，避免旧内核路径继续代管 fail2ban。
- 「启用 fail2ban 防护」是**可选项**：运行状态页的防护卡片经 interop 调
  `com.skiff.firewall:fail2ban.install` 与 `fail2ban.jail.ensure`（jail `pure-ftpd`，
  filter `pure-ftpd`、port 取内核 `ftp.status.config.listen_port`、backend `systemd`），
  关闭时调 `fail2ban.jail.remove`。封禁列表与解封走 `fail2ban.banned` / `fail2ban.unban`。
- **未安装防火墙插件时功能不可用，但不影响 FTP 本身**：`protection` 返回
  `available=false` 与原因，UI 只展示提示；FTP 的安装、账号、配置与启停不依赖它。
- **卸载口径**：`uninstall` 只回收 pure-ftpd 自身（勾选 `remove_package` 时
  `apt-get remove pure-ftpd`，不做 `apt purge`）；fail2ban 与 jail 由防火墙插件管理，
  FTP 卸载不触碰。`/etc/skiff/ftp-service.json` 保留，重装/升级后沿用。
- **账号口径**：`account.set_enabled` 通过给 passwd 行加/去 `#` 前缀并 `mkdb` 实现；禁用后登录失败，
  账号与目录保留。最后登录不由 pure-ftpd 用户库记录，`accounts.list` 明确返回
  `last_login=null`、`last_login_source=unavailable`；配额与速率是后续项。

monitor（固定页槽位；内核负责外框/标题/失败降级）：

```toml
[[mount]]
slot = "overview.health"
ui = "health.html"       # 必须存在于包内 ui/
height = "sm"            # sm / md / lg
refresh = 30             # 0 / 30 / 60 / 300 秒
roles = ["admin", "operator", "viewer"]
```

插件视图由壳页加载 `ui/schema/<view>.json` 原生渲染；L3 由 `menu.items` 驱动，无 L3 的 L2 不渲染标签栏。
旧 iframe 工作台、`ui/<view>.html` 托管、`?tab=` 与 `skiff.height` / `skiff.theme` 协议均已删除。

## 构建与自检

```sh
# 插件 workspace 的常规门禁（命令与 CI 同源，勿在此另立口径）
cargo fmt    --manifest-path plugins/Cargo.toml --all --check
cargo clippy --manifest-path plugins/Cargo.toml --all-targets --locked -- -D warnings
cargo test   --manifest-path plugins/Cargo.toml --locked
```

> `plugins/` 是独立 workspace（根 `Cargo.toml` 已 `exclude`），根门禁不会覆盖这里；
> 闸门入口与串行约束见 [AGENTS.md](../AGENTS.md) §3、§4.1，CI job 与命令清单见 [CI.md](../docs/ops/CI.md) §2、§6。

## 打包（商店分发）

```sh
# 发布私钥：离线保存，0600；CI 用 secrets.PLUGIN_SIGNING_KEY 落到临时文件
sh plugins/pack.sh --key /path/to/skiff-signing.key \
    [--target x86_64-unknown-linux-musl] [--target aarch64-unknown-linux-musl] \
    [--out plugins/official]

# 只要公共参数里的公钥（发布包 official/public-key.txt），不构建任何插件
sh plugins/pack.sh --key /path/to/skiff-signing.key --pubkey-only --out <目录>
```

`--target` 可重复：给多个交叉目标时产物会把各架构的 `bin/<arch>/plugin` 打进同一个包；
dev 机没有正式私钥时，用 `.github/workflows/plugins-pack.yml`（`workflow_dispatch`）按
`secrets.PLUGIN_SIGNING_KEY` 双架构出包并上传 artifact。

产物在 `plugins/official/com.skiff.<x>-<ver>.wbpkg`，每个包都做过一次 `verify` 自检。
把新包与对应源条目放进 `deploy/skiff-server/catalog/assets/official/` 与
`catalog/<channel>/plugins/`，再递增 `channel.json` 的 `seq`、重跑 `skiff-server mirror`
刷新 `deploy/mirror/`——这就是「发一个新版本到商店」的全过程。
`deploy/pack-release.sh --plugin-key <文件>` **不再打包插件**，只用 `skiff-plugin pubkey`
派生一枚公钥写进发布包的 `official/public-key.txt`（无 `--plugin-key` 时产物不含该文件）。

## 装机后安装

**公钥由首启自动信任**：`install.sh` 只把 `official/public-key.txt` 复制到
`/www/skiff/official/`，内核首启写入信任库（TOFU，同 key_id 不覆盖）。发布包未带公钥时
（出包没给 `--plugin-key`），商店安装会提示指纹，需先手工导入：

- UI：`/{入口前缀}/settings` → 「信任公钥」→ 粘贴 `/www/skiff/official/public-key.txt` 全文 → 保存；
- 商店：`/{入口前缀}/plugins/store` → 选中官方插件 → 确认页逐条勾权限与对象授权 → 「确认并安装」；
- 非交互（测试机实际用法，包需先经商店下载或手工上传）：

```sh
skiff plugin install ~/com.skiff.monitor-0.1.0.wbpkg \
    --resource path:/proc   # 交互逐条确认；非交互用 --yes --grant ...
```

各插件的授权要点：

- `monitor`：必须勾 `path:/proc`（否则采样与进程/网络视图 403）；可选勾 `path:/etc/passwd`
  把 uid 映射成用户名，不勾则显示数字 uid。
- `firewall`：只需能力面授权 `firewall:*`（安装确认页按 manifest 动词逐条列出）；它不直接读写
  文件，规则与 jail 由内核能力面经特权通道执行。要供其它插件调用时，对方需 `interop:call`
  与 `plugin:com.skiff.firewall` 对象授权。
- `ftp`：可勾 `path:` 站点根用于账号目录校验；要启用可选登录防护，FTP 侧需 `interop:call`
  与 `plugin:com.skiff.firewall`，防火墙插件未安装时该选项显示不可用，不影响 FTP 其它功能。
- `cron`：每装一个「被调度」的插件，勾一次对应的 `plugin:<插件 id>`（或 `plugin:*`）；
  只勾了 `plugin:` 却不给目标插件 `interop:call` 权限的一侧，内核按四道闸拒绝，不影响其他调用。
  `cron` 本身不需要 `fs`/`docker`：它只经内核 `scheduler` 能力面管理任务，**不执行宿主 shell**。
- `guard`：逐个勾要守护的 `container:<name|id>` 或 `project:<p>`；未授权容器只展示不重启。
- `sources`：授权面比其他插件重，装前必须逐条看清——`path:/www/runtime/cache/apk`（写安装器源缓存）、`path:/etc/docker`（读写 `daemon.json`）、`bin:/usr/bin/systemctl`（reload）、`bin:/usr/bin/docker`（校验生效）、出网 `unrestricted`（测速要连用户自填的任意镜像域名，无法预列 IP）。不勾 `bin:` 时测速照常、应用会 403；不勾 `path:/etc/docker` 时镜像源只能看不能改。
- `realm`：**无任何能力面授权**（`requires = []`），安装确认页只有基础信息；转发进程由内核
  supervisor 托管（独立 UID 降权 + RLIMIT_NPROC/AS + NO_NEW_PRIVS）。配置写法见上表。
- `testkit`：勾 `path:/proc`（验证授权读与越界拒绝）；要验证 `interop:call` 时再勾
  `plugin:com.skiff.cron`。注意 cron 当前 `[interop].provides` 为空（调度已收归内核），
  `com.skiff.cron:jobs.list` 会被四道闸拒绝，只能验拒绝路径；成功路径需另装声明 provides 的插件。
  它只用只读能力，不执行任何写操作，适合在任何测试环境安装。

## 多架构

多架构是发布者责任：每个架构的发布包只带该架构的 `bin/<arch>/plugin`。交叉构建时
`pack.sh --target <triple>` 会用 `CARGO=cross`（CI 里传入），打包工具本身仍跑在打包机。
