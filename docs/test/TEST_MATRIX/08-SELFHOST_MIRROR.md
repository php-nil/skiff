# 自建镜像 v2：仓库托管 → 测试机对接（MIRROR-xx）

> 上级索引：[TEST_MATRIX.md](../TEST_MATRIX.md) ｜ v2 契约：`docs/plugin/SKIFF_SERVER/10-MIRROR-V2.md`。
> 本册覆盖「仓库内静态根文档 + 四个组件 + 内容寻址 blob」的发布与消费全链路；
> 坐标（地址、前缀、口令文件）只在 [TEST_ENV/01-ACCESS.md](../TEST_ENV/01-ACCESS.md)。
> v1（`serve` + `channels/<ch>/manifest.json`）已于 2026-12-04 退役，回归只跑 v2。

## 0. 拓扑与触发

- **发布侧**：`deploy/skiff-server/catalog/`（渠道源、8 个官方插件包）→ `skiff-server mirror`
  → `deploy/mirror/`（`skiff.json`、`skiff.json.sig`、四个组件、`blobs/sha256/`）→ push 到
  `php-nil/skiff` 的 `main`。
- **消费侧**：测试机 `[catalog].mirrors` 指向
  `https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror/skiff.json`（以 `.json` 结尾即走 v2）。
- **重跑触发**：改 `tools/skiff-server/src/{mirror,build,check,model}.rs`、改
  `crates/app/src/{catalog,runtime_index}.rs`、改 `deploy/skiff-server/catalog/**` 或
  `deploy/skiff-server/schema/**`、换安装包、改 `[catalog]` 配置——任一命中整册重跑。
- 组件内容变化必须**递增** `catalog/<ch>/channel.json` 的 `seq` 并重新签名，否则已缓存的
  客户端不会切换到新根。

## 1. 用例

| 编号 | 用例 | 档位 | 步骤 | 预期 |
| --- | --- | --- | --- | --- |
| MIRROR-01 | 发布产物生成与签名 | `[本机]` | 设 `SKIFF_SIGNING_KEY` / `SKIFF_SERVER_PUBLIC_KEY` → `skiff-server mirror --catalog deploy/skiff-server/catalog --schema deploy/skiff-server/schema --out <dist> --channel stable --id skiff-official` → 校验 `skiff.json.sig` | 退出 0；根文档 `schema=skiff.mirror/v1`、`seq` 等于 `channel.json`、`components` 四个键齐全；`skiff.json.sig` 为 128 位十六进制；组件内每个包有 `sha256+size`；`deploy/mirror` 与重新生成结果逐字节一致（`tools/skiff-server/tests/mirror_drift.rs`） |
| MIRROR-02 | 仓库静态托管可达 | `[本机]/[上机]` | 对 `https://raw.githubusercontent.com/php-nil/skiff/main/deploy/mirror/{skiff.json,skiff.json.sig,plugins.json,blobs/sha256/<sha>}` 逐项 `curl -m 10 -o /dev/null -w '%{http_code} %{size_download}'` | 均 200；下载字节数与 `deploy/mirror/` 同名文件一致；测试机可直连 raw（不依赖开发机在线） |
| MIRROR-03 | 商店读到 v2 快照 | `[上机]` | 配置 `[catalog] enabled=true`、`channel="stable"`、`mirrors=["…/deploy/mirror/skiff.json"]`、`public_key=<发布公钥>` → 重启 → 登录 → 分别打开 `/{p}/plugins/store` 与 `/{p}/docker/apps` | 插件页 `state.code=fresh`（根未变时为 `cached`/「目录未更新（304）」）、`seq` 与根文档一致、`source` 为根地址、`key_configured=true`、`allow_unsigned=false`；`total` = 8 个插件行；Docker 页 `scope=docker_apps`、`total` = 1 应用模板；两页搜索/分类/分页可用 |
| MIRROR-04 | 商店展示名与分类 | `[上机]` | 同上，检查插件分区条目 | `display_name` 为中文名（如 `com.skiff.guard` → `容器守护`）、`categories` 为 `系统 / 安全` 这类连接串；多版本插件只出一行，`version_count/versions` 给出全部版本；`name` 仍是稳定 id，安装/升级 POST 用 `name` |
| MIRROR-05 | 篡改、伪造与回滚被拒 | `[本机]/CI` | `cargo test -p skiff-app catalog::tests`（CI `test` job）；再手工改根文档/组件一字、或用旧 `seq` 起本地静态服务指过去 | 根验签失败 → `Rejected`（fail-closed）；组件摘要/大小不符或 `seq` 回退 → 跳过该镜像并审计，全部失败时 `offline` 回退上次快照；均不采用新内容 |
| MIRROR-06 | 离线降级与缓存 | `[上机]` | 断网/停掉 raw 可达性后 `GET /ui/v1/store?refresh=1` | `state.code=offline`，`message` 含根地址与失败原因；条目仍来自 `catalog/mirrors/<根摘要>/` 缓存；`fetched_at` 保持上次成功值；恢复后回到 fresh/304 |
| MIRROR-07 | 运行环境来自 v2 组件 | `[上机]` | `GET /ui/v1/runtimes/versions?kind=php\|node\|rust&refresh=true` | `source=registry`、`failed=false`；三类的 `generated_at` 等于 `runtime-images.json` 的 `generated_at`；条目数与组件一致；弹窗提示根地址下的 `runtime_images` 组件 |
| MIRROR-08 | 就地升级保留目录配置 | `[上机]` | 下载当日 musl 包 → `sha256sum -c` → `sh install.sh` | 退出 0、`skiff.service` active、`/healthz` 200；`[catalog]` 段与原配置逐字节一致；前缀、插件、容器保留 |

## 2. 本轮实测（2026-12-04，seq=3；包 `a53997b` 起）

| 用例 | 实测输出 |
| --- | --- |
| MIRROR-01 | `mirror` 出 31 个文件（含 `channels/` 与 `schema/` 副本），根 `seq=3`；仓库只提交 v2 六个文件 + 10 个 blob；组件分类由条目去重收集；公钥 `638ea221…5cb4`，`key_id=aff5b80a6f298a48c16195fa9ae9747617378855ef598c54342a6f023bac6243` |
| MIRROR-02 | 测试机取 `skiff.json` 200；v2 根、组件与 blob 均按相对路径解析；仓库产物与 `deploy/mirror/` 字节一致 |
| MIRROR-03 | 插件页 `cached`/「目录未更新（304）」、`seq=3`、`total=8`（8 个插件，插件行聚合）；Docker 页 `scope=docker_apps`、`total=1`；`q=guard&category=系统` 命中 1 条；两页壳页 `Accept: text/html` 200 |
| MIRROR-04 | 插件分区 `display_name` 为中文名（`com.skiff.guard` → `容器守护`、`com.skiff.cron` → `计划任务`），`categories` 为 `系统 / 安全`、`系统 / 运维` 等；`version_count/versions` 有值，一行聚合多个版本 |
| MIRROR-05 | `selector_skips_yanked_and_revoked_versions` 与 v2 失败语义用例覆盖：验签失败 `Rejected`，摘要/`seq` 失败跳过镜像并审计 |
| MIRROR-08 | 当日 musl 包 `sha256sum -c` OK，`sh install.sh` 退出 0、`skiff.service=active`、启动约 3 s 后 `/healthz=200`；`[catalog]` 段与升级前一致 |
| MIRROR-06 | 本轮未单独制造断网；离线缓存与拒绝分支由 `catalog::tests` 覆盖，结果以 CI `test` job 为准 |
| MIRROR-07 | `runtimes/versions?kind=php` 返回 `source=registry`、`failed=false`、`generated_at=2026-12-04T12:00:00Z`、13 条，来源为 `runtime_images` 组件 |

## 3. 与其他册的边界

- 安装包结构归 DEPLOY-01；本册只验「这个包装完能起来并连上 v2 根」。
- TLS / 反代 / `ca_bundle` 归 STORE 册；本册走 GitHub HTTPS + 测试机明文面板。
- 运行环境新建页的交互归 SITE-23；本册只验版本清单来源与计数。
