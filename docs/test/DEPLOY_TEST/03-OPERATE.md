# 升级、回滚、卸载、运维命令与权限自检（§2.5–2.10）

> 上级索引：[DEPLOY_TEST.md](../DEPLOY_TEST.md) ｜ 拆自 `docs/test/DEPLOY_TEST.md` 原 §2.5–2.10（2026-11-16 整理，正文未改）。

---

### 2.5 升级

```sh
systemctl stop skiff     # 停机备份最稳；不停也能备，但插件 data/ 可能被写一半（§6.6 F1）
skiff backup
sh install.sh --no-systemd      # 只换二进制
systemctl start skiff
systemctl status skiff --no-pager
```

数据目录不动；SQLite 迁移幂等、向前，启动自动执行并写 `PRAGMA user_version`。若库的 schema 版本高于二进制支持版本，启动会拒绝并报 `SchemaTooNew`——这是防降级写坏数据，不是 bug。

**官方插件不再随内核升级同步**（2026-12-10 起）：发布包只带签名公钥，插件经商店安装与升级。
升级内核后插件保持原版本；要升级插件走「插件 → 商店」（或 `skiff plugin install <包>`），
版本与内容比对完全由商店通道负责。出厂默认启用官方源（`catalog::OFFICIAL_MIRRORS` +
内置官方公钥），要换源或关闭时在面板「设置 → 插件商店源」改（写 `[catalog]` 段，重启生效）；
商店不可用时，也可用「插件中心 → 上传插件包」或 `skiff plugin install <包>` 手工装。

### 2.6 回滚

```sh
systemctl stop skiff
# 1) 换回旧二进制
install -m 0755 skiff-<旧版本>/skiff /usr/local/bin/skiff
# 2) 数据库若已被新版本迁移过，需要回滚备份（备份里带版本与校验和）
ls /www/skiff/backup/
# 3) 用备份替换（停机状态下操作，禁止对活动库直接覆盖）
cp /www/skiff/backup/skiff-<ts>.db /www/skiff/skiff.db
rm -f /www/skiff/skiff.db-wal /www/skiff/skiff.db-shm
systemctl start skiff
```

**注意**：SQLite 迁移只向前，不提供降级脚本。跨 schema 版本回滚必须走备份；备份恢复演练属 M5，**尚未实测**（§8）。

### 2.7 卸载

```sh
sh uninstall.sh            # 保留 /www/skiff 与 /etc/skiff
sh uninstall.sh --purge    # 删程序 + 数据 + 配置（需手输 YES 确认）
```

插件 UID 不是系统用户，`--purge` 时按 200000–200999 扫描 passwd 清理（一般扫不到，属正常）。
**复测建议**：`sh uninstall.sh --purge` 后再从 §2.2 装一次，能验证「干净机器首启」这条路。

### 2.8 常用运维命令

| 命令 | 用途 | 退出码 |
|---|---|---|
| `skiff health` | 探本机 `/healthz` | 0 健康 / 非 0 异常 |
| `skiff doctor` | 只读检查数据目录/配置/TLS/socket | 0 |
| `skiff version` | 版本与架构 | 0 |
| `skiff audit 50` | 最近 50 条审计 | 0 |
| `skiff backup [--out <path>]` | `VACUUM INTO` + 复制插件 data，保留 3 份 | 0 |
| `skiff admin reset-password [--user <名>] --yes` | 重置账号口令（默认 `admin`）：生成随机口令写入 `initial-admin.txt`（0600，只打印一次），该账号全部会话立即失效，下次登录强制改密。需 root；忘口令时唯一的恢复入口 | 0 / 非 0（非 root、缺 `--yes`、账号不存在） |
| `skiff token create ci` | 建 API Token（仅创建时打印一次） | 0 |
| `skiff plugin list` | 列出已装插件 | 0 |
| `skiff plugin install <pkg> --yes [--grant <perm>] [--resource <obj>]` | 非交互安装；默认采用 manifest 声明的权限与 `resource_hints`（官方包「装完即可用」），显式 `--grant`/`--resource` 覆盖为最小授权 | 0 |
| `skiff plugin remove <id> [--delete-data]` | 卸载，默认保留数据 | 0 |
| `skiff plugin config <id>` | 列出该插件 `config_schema` 声明项与当前值（secret 打码） | 0 |
| `skiff plugin config <id> <key> <value>` | 写入一项配置；是否 secret 由 manifest 决定，键必须在 `config_schema` 内 | 0 |
| `skiff-plugin keygen/new/build/pack/verify` | 插件打包与验签 | 0 |

### 2.9 插件测试物准备（E 组前置）

E 组要装真包，得先造一把测试密钥和一个 demo 插件。**都在目标机跑**（或在构建机跑完把 `.wbpkg` 拷过来）：

```sh
# 1) 生成插件骨架。`new` 会自己生成 <dir>/skiff-signing.key，manifest.key_id 就是它的指纹
skiff-plugin new demo --id com.example.demo --name Demo --sdk-path /root/skiff/crates/sdk

# 2) 编译（产物落到 demo/bin/<arch>/plugin）
skiff-plugin build --dir demo

# 3) 打包。--key 必须与 manifest.key_id 配对，用别的私钥会直接报「指纹不一致」
skiff-plugin pack --dir demo --key demo/skiff-signing.key --out /root/demo-0.1.0.wbpkg

# 4) 装前自查（与内核安装时同一套校验）
skiff-plugin verify /root/demo-0.1.0.wbpkg --pubkey <公钥hex>
```

几个必须知道的点：

| 点 | 说明 |
|---|---|
| SDK 未发布 | `new` 默认找当前目录下的 `crates/sdk`；不在仓库里跑就必须传 `--sdk-path`，否则 Cargo.toml 里的 `skiff-sdk = "0.1"` 解析不到 |
| 公钥从哪来 | `new` 和 `pack` 都会打印`公钥(hex)`与指纹；装包前要在面板「设置 → 信任公钥」导入，未导入=拒装 |
| 包内有什么 | 只有 `bin/ ui/ migrations/` 与 `manifest.toml`；`target/`、`Cargo.toml`、私钥**不进包**（实测 28.9MB → 461KB） |
| 架构 | `build` 按宿主架构产出 `bin/<arch>/plugin`；目标机是 arm64 就在 arm64 机器上 build |
| 目标机没 Rust | 在构建机跑完 `pack`，把 `.wbpkg` 拷到目标机，只做第 4 步验签 |

导入公钥后装包：

```sh
skiff plugin install /root/demo-0.1.0.wbpkg --yes \
  --grant docker:containers.list \
  --grant docker:containers.inspect \
  --grant docker:containers.logs
skiff plugin list
```

**官方插件（经商店安装，E 组推荐先用它们冒烟）**——发布包不带插件本体：出厂默认启用
官方源，直接到面板「插件 → 商店」装 guard/monitor/cron/ftp/firewall/sources/realm 与
`com.skiff.testkit`（架构测试台；原 nginx 插件已于 2026-11-04 内核化为「网站」一级功能）；
内网/离线机若不改 `[catalog]`，用「插件中心 → 上传插件包」从商店源码目录取包手工装。
商店安装同样逐条确认权限，下面的 CLI 形式适合批量/无人值守场景（包从商店下载缓存后再装）：

```sh
# 公钥不需要手动导入：发布包的 official/public-key.txt 由首启自动信任（见 §2.11 注）
# 仅在公钥缺失/指纹不符时，才需显式执行：
#   skiff trust import /www/skiff/official/public-key.txt --label official

# 主机监控：只读 /proc
skiff plugin install ~/com.skiff.monitor-0.1.0.wbpkg --yes

# 容器守护：manifest 已声明权限；容器对象按需显式追加
skiff plugin install ~/com.skiff.guard-0.1.0.wbpkg --yes \
  --resource container:nginx

# 计划任务：manifest 已声明 scheduler:read/manage/run/admin 与 interop:call；
# 要调度别的插件再追加 --resource plugin:<id>
skiff plugin install ~/com.skiff.cron-0.1.0.wbpkg --yes \
  --resource plugin:*

# 架构测试台（多视图 / 槽位 / RPC 成功失败 / 越界 / 互操作）
skiff plugin install ~/com.skiff.testkit-0.1.0.wbpkg --yes
```

> `--yes` 不再「权限默认全拒」，而是采用 manifest 声明 + `resource_hints`；显式 `--grant`/`--resource` 会把该维度收窄到只给列出的项（少一项即运行时 403，插件会把「该去勾哪个授权」写进错误文案）。确认页同样默认勾选这些声明值，取消勾选即按最小授权安装。**重装/升级按同一插件 id 沿用既有授权**（不重置为 manifest 默认值、manifest 新增声明不自动授予）；**只有显式卸载才清空授权**，重装后无需重新授权。

### 2.10 权限链自检（装完必查）

装完不查权限，插件测试会以「EACCES」「连不上」的形式随机失败，且报错发生在插件侧，很难反推。逐条跑：

```sh
# 目录与 socket
ls -ld /www/skiff /www/skiff/plugins /run/skiff
stat -c '%a %U:%G %n' /run/skiff/kernel.sock
# 期望：drwx--x--x root root …；660 root skiff-plugins

# 插件装好后，逐段看路径可达性
namei -l /www/skiff/plugins/com.example.demo/data
# 代码目录与二进制必须可穿越/可执行（缺这一条 = 降权进程 Permission denied）
ls -ld /www/skiff/plugins/com.example.demo/versions/*/
ls -l /www/skiff/plugins/com.example.demo/versions/*/bin/*/plugin
# 期望：目录 755 root:root；二进制至少 owner 有 x 位（修后为 755）

# 插件跑起来后看它的真实身份（不是 passwd 用户，是哈希 UID）
pid=$(pgrep -f 'plugins/com.example.demo/versions' | head -1)
grep -E '^(Uid|Gid|Groups)' /proc/$pid/status
# 期望：Uid/Gid 都是 200xxx；Groups 里含 skiff-plugins 的 gid
getent group skiff-plugins | cut -d: -f3

# 主进程仍是 root（它要能 setuid）
ps -o user,group,args -p $(systemctl show -p MainPID --value skiff)
```

### 2.11 备份与恢复

**站点备份**（面板计划任务，不是 CLI）

- 产物：`<data_dir>/backups/sites/<域名>/<YYYYMMDD-HHMMSS>.tar`，由 `tar` 作业打包整个站点目录（`index/ log/ ssl/ conf/`）。
- 开关与时间：站点详情 → 备份页签；默认每日 03:00。
- 恢复：同一页签的「归档与恢复」列出最近 20 份，逐个可恢复。服务端按三步执行，**每一步失败都不会继续**：
  1. `tar -tf` 预检 —— 归档损坏就停在这里，站点目录不动；
  2. 打 `<YYYYMMDD-HHMMSS>-pre-restore.tar` 快照 —— 没退路就不恢复；
  3. `tar -xf` 解包到站点根 —— 同名文件被替换，**归档里没有的文件保留**。
- 三步都是任务中心的 `host.exec` 作业，与调度器打包共用目标 id（`builtin:site-backup:<域名>`），因此不会和你正在跑的备份撞车。
- 归档含 `conf/` 与 `ssl/`，所以恢复成功后内核会**自动让 nginx 按磁盘配置生效一次**（reload 优先，必要时重启）；重载失败会写进审计 detail，此时手动保存一次站点配置或重启 nginx 容器即可。
- 恢复后检查：站点访问是否正常；`sites.restore` 审计一条（含是否重载成功）；同目录出现 `-pre-restore.tar`；PHP 站点若有 opcache，等待 revalidate 周期（默认 2 秒）即会读到新文件。

**数据库备份**（`skiff backup`）**没有自动恢复**，这是有意为之：运行中替换 `skiff.db` 会和活动连接、WAL 文件打架。备份会同时复制各插件 `data/` 到 `<备份名>.plugins/<插件 id>/`（cache/run 不卷入；备份库 0600、目录 0700，插件数据按插件 UID 归属落盘）。需要回到某次备份时：

```sh
systemctl stop skiff
cp /www/skiff/skiff.db /root/skiff.db.before-restore-$(date +%s)   # 先留现库
cp <备份文件> /www/skiff/skiff.db
rm -f /www/skiff/skiff.db-wal /www/skiff/skiff.db-shm        # 旧 WAL 必须清掉
chown root:root /www/skiff/skiff.db && chmod 600 /www/skiff/skiff.db
# 插件 data/ 恢复：<备份名>.plugins/<插件 id>/ → /www/skiff/plugins/<插件 id>/data/
# （新环境需先装好同版本或更新的二进制与插件，再停服替换）
for d in <备份名>.plugins/*; do
  id=$(basename "$d")
  mkdir -p "/www/skiff/plugins/$id/data"
  cp -a "$d/." "/www/skiff/plugins/$id/data/"
done
systemctl start skiff && skiff health
```

> 插件数据属主必须是该插件的独立 UID（与现有 `plugins/<id>/data` 属主一致，`chown -R <uid>:<uid>`），否则插件进程无权写入。2026-12-27 之前的备份未保留插件属主，恢复后需手动 chown。插件 `data/` 是运行中直拷，写入中的文件可能不一致。
>
> schema 迁移只向前：恢复旧库后启动会跑一次迁移，恢复新库到旧二进制则直接 `SchemaTooNew` 退出——先换回同版本或更新的二进制。
