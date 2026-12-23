# 测试机坐标：机器、面板访问、账号与 SSH（§1–4）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md) ｜ 拆自 `docs/test/TEST_ENV.md` 原 §1–4，正文未改（2026-11-16 整理）。

---

## 1. 测试机

| 项 | 值 |
| --- | --- |
| 地址 | `10.10.15.4`（内网 VM，本机可直达） |
| 系统 | Debian GNU/Linux 13 (trixie)，内核 `6.12.113+deb13-amd64` |
| 规格 | 4 vCPU / 3.9 GB 内存（可用约 3.5 GB）/ 120 GB 根分区 |
| 用途 | 干净系统装机、升级、插件与能力面验收；**不在测试机上编译** |
| 并行约束 | 多会话共用；涉及改 admin 口令、TOTP、重启服务、卸载、重置库等操作时使用同机隔离实例，避免影响其他并行任务 |
| 回滚 | 人工全量回滚到 T0/T1，按 [ITERATION/01-ROUND.md](../ITERATION/01-ROUND.md) §4.1 执行 |

## 2. 面板访问

| 项 | 值 |
| --- | --- |
| URL | `http://10.10.15.4:18080/zxt7vf9v/login`（**形态三：直接明文 HTTP，仅限内网**） |
| 入口前缀 | 随机 8 位，**每次重装可能变化**；当前 `zxt7vf9v`（2026-12-23 还原后干净重装生成，修复包原地升级后保持） |
| 前缀读取 | 测试机执行 `journalctl -u skiff -n 50 --no-pager \| grep 安全入口`，或登录后查看设置页；不要沿用旧记录直接试 |
| 明文通道（形态三，当前） | `listen="0.0.0.0:18080"` + `tls_enabled=false` + `allow_insecure_http=true`（**安装后人工追加**：安装脚本只写 `listen` + `tls_enabled`，`allow_insecure_http` 与插件安装要用的 `allow_reduced_sandbox` 均需人工补，见 §6.2 裸奔防护）；**无转发层**，直连 18080。Cookie 名 `skiff_dev_session`（无 `Secure`）。**仅供内网验证，勿对外暴露**。安装**还需人工追加** `allow_reduced_sandbox = true`（必须在新建 `[catalog]` 段之前；若文件末尾已有 `[catalog]` 段则写在该段起始行之前，否则会被 TOML 解析成 `[catalog]` 的未知字段而启动失败）——本机 landlock 检测未通过，官方插件不放开就一律拒装。2026-12-23 起本机另追加 `[catalog].mirrors`（见 §2.2），`sh install.sh` 就地升级保留整份 `config.toml`（当前 `sha256=a7dcdfd1…5983`） |
| 证书 | 本轮全新安装未生成 TLS 证书（`tls_enabled=false`）；历史自签证书路径与 SAN 见 §2.1，需要 TLS 时按形态一/二重新生成或回切 |
| 健康检查 | `GET /healthz` 200；裸 `GET /` 404，根路径只做前缀跳转 |

### 2.1 三种 TLS 形态与回切路径（2026-11-08 已逐形态验证）

| 形态 | 生效配置 | 访问地址 | 备份与回切 |
| --- | --- | --- | --- |
| 一：TLS 直连（`install.sh --tls on`） | `listen="0.0.0.0:18080"`、`tls_enabled=true`、`tls_cert=/etc/skiff/tls/fullchain.pem`、`tls_key=/etc/skiff/tls/privkey.pem` | `https://10.10.15.4:18080` | 需先自签证书（当前未生成）。以 `/root/iter/config-dev-20261118-fresh.toml` 为基线改这三项 → `systemctl restart skiff` |
| 二：反代终止 TLS（`trusted_proxies`） | `listen="0.0.0.0:18080"`、`allow_insecure_http=true`、`trusted_proxies=["127.0.0.1/32"]`、`tls_enabled=false` | `https://10.10.15.4:18443`（需自备 `skiff-tls-proxy.service`，当前未部署） | 同上；停 `skiff-http-fwd`、起 TLS 代理、重启 `skiff` |
| 三：直接明文（当前） | `listen="0.0.0.0:18080"`、`allow_insecure_http=true`、`tls_enabled=false` | `http://10.10.15.4:18080`（直连，无转发层） | `/etc/skiff/config.toml`（当前生效；`allow_insecure_http` 为安装后人工追加） |

- **机器还原后，上一轮的配置备份、TLS 证书与 `skiff-tls-proxy` 均已不存在**；上表只描述切换方法，形态一/二需要先重新生成证书/代理。基线就是 `/etc/skiff/config.toml`（2026-12-23 干净重装生成 + 人工追加 `allow_insecure_http`、`allow_reduced_sandbox` 与测试机网络适配的 `[catalog].mirrors`，`sha256=a7dcdfd128723a05d981d8c53e89106bc33ab607ac74cad8463cd91a94d55983`；修复包就地升级后逐字节保留）。**机器于 2026-12-23 被还原为干净基线**，上一轮的前缀、官方插件、站点与容器数据均不在；本轮为干净首装。
- 三形态切换均只需覆盖配置 + 重启 `skiff`；历史三形态实测结论（3→1→3 恢复 `/healthz` 200、无残留监听）仍然有效。
- Cookie 断言：形态一/二为 `__Host-skiff_session`（`Secure; HttpOnly; SameSite=Lax`）；形态三为 `skiff_dev_session`（`HttpOnly; SameSite=Lax`，无 `Secure`）。
- 形态二下直连 `:18080` 明文端口：`GET /<prefix>/login` 仍 200 但不写会话，`POST /<prefix>/login` 返回 403「跨站登录请求被拒绝」；`curl -k https://<host>:18080/healthz` 返回 000（该端口无 TLS）。

### 2.2 商店目录镜像（仓库托管 v2，2026-12-04）

| 项 | 值 |
| --- | --- |
| 根地址 | 默认 `[catalog].mirrors` 为 `raw.githubusercontent.com` → `cdn.jsdelivr.net`；**测试机 2026-12-23 因 raw 慢流已显式改序为 jsDelivr → raw**（`config.toml` 末尾 `[catalog].mirrors`，两个基址同下） |
| 产物 | 仓库 `deploy/mirror/`：根文档 + `.sig` + 四组件（`plugins` / `docker-apps` / `runtime-images` / `kernel-upgrades`）+ `blobs/sha256/*`；`seq=6`、`channel=stable`、`generated_at=2026-12-23T00:00:00Z` |
| 条目 | 插件 9（8 官方 `0.1.2` + 1 示例占位）/ 应用 1 / 运行环境 23 / 升级 1；14 个 blob（8 个官方包均双架构 amd64+arm64） |
| 发布公钥 | `638ea221b2c29b8b470d36a64d977987d54eb882b26e6ce62b799e060fcd5cb4`（`key_id=aff5b80a…6243`） |
| 签名私钥 | 测试期临时 Ed25519，仅开发机仓库外 `%USERPROFILE%\.skiff-secrets\catalog-signing.pem`；仓库与文档不保存 |
| 再生成 | 改 `deploy/skiff-server/catalog/**` 后递增 `channel.json.seq` → `skiff-server mirror --catalog deploy/skiff-server/catalog --schema deploy/skiff-server/schema --out <dist>` → 复制到 `deploy/mirror/` → push |
| 客户端配置 | **出厂即启用官方源**（2026-12-10 起）：`/etc/skiff/config.toml` **不写** `[catalog]` 段也照样拉取——默认值在 `core::config::build_catalog_settings` 装配（`enabled=true` + raw → jsDelivr 双基址 + 内置公钥）。要换源/关源走面板「设置 → 插件商店源」，或手写 `[catalog]` 段（显式值优先）；就地升级（`sh install.sh`）不碰该段。**测试机当前**显式写 `[catalog].mirrors = [jsDelivr, raw]`（见下） |
| 本机网络实测（2026-12-23） | `raw.githubusercontent.com` 本轮降到约 **11 KB/s**，720 KB 包拉取触发 `timed out reading response`（cron/firewall 侥幸成功，ftp 两次超时）；`cdn.jsdelivr.net` 约 **78 KB/s**（720 KB 约 9 s）。抓取总预算按剩余源数均分且 raw 超时会先耗尽预算，jsDelivr 来不及回退——故测试机把 jsDelivr 置前完成安装；**默认镜像顺序仍保持 raw → jsDelivr 不变**（2026-12-10 记录见 01-ACCESS 历史/变更日志） |
| 用例归属 | 本册只记坐标；验收步骤与预期见 [TEST_MATRIX/08-SELFHOST_MIRROR.md](../TEST_MATRIX/08-SELFHOST_MIRROR.md) |

## 3. 账号与口令

| 项 | 值 / 读取方式 |
| --- | --- |
| 管理员账号 | `admin` |
| 当前口令 | 见测试机 `/root/iter/admin-pw.txt`（2026-12-23 干净重装取自 `/www/skiff/initial-admin.txt`，`accept.sh` B3 改密后又改回原值；口令明文不落文档） |
| 口令文件 | `/root/iter/admin-pw.txt`（`0600`）。**只存口令本身**（无换行）。首装时取自 `/www/skiff/initial-admin.txt` 第 3 行 `口令: …`；`accept.sh` 的 B3 改密会把口令换回原值，重装/重置后必须同步更新本文件 |
| 读取方式 | SSH 登录后 `cat /root/iter/admin-pw.txt`；重置/轮换口令后必须同步更新该文件 |
| 首登改密 | 测试期默认 `must_change_password=0`，初始口令可直接登录；强制改密流程见 [ITERATION/01-ROUND.md](../ITERATION/01-ROUND.md) §5.2.1 |

## 4. SSH

| 项 | 值 |
| --- | --- |
| 连接 | `ssh -i C:\Users\note3510\.ssh\skiff-iter root@10.10.15.4`（端口 22）；ssh 客户端在 `C:\pf\Git\usr\bin\ssh.exe`（不在 PATH，需写绝对路径） |
| 私钥 | 当前开发机 `C:\Users\note3510\.ssh\skiff-iter`（ed25519，2026-11-13 生成；指纹 `SHA256:a77iflFQPsuDrBvneyFo9MTOhlsowtCvxlE58azsGtA`） |
| 公钥 | `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIESI78egMhyPjNWCMhZUf4aQRAhhU6eXd3fVgADRfYaV skiff-iter@dev`（已加入测试机 `authorized_keys`） |
| root 口令 | `1`（**内网测试机专用，仅用于验收**；不属于通用凭据口径，禁止外扩）。注意：口令无法经脚本注入——工具层把「把口令写进环境变量/脚本」判为 critical 并拒绝执行，日常一律走密钥 |
| 前置顺序 | 公钥必须先加入 `authorized_keys`，再打基线快照；顺序反了回滚后即失联 |
