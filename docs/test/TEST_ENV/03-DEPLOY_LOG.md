# 部署流水台账（§5 历史 + §7）

> 上级索引：[TEST_ENV.md](../TEST_ENV.md)
> 一行一轮：**日期 / 场景 / 版本坐标 / 结论**。完整断言、逐条复验与根因见 `docs/changes/YYYY-MM-DD.md` 与 git log；验收断言见 [04-ACCEPTANCE.md](04-ACCEPTANCE.md)。
> **当前生效部署见 [02-DEPLOY_STATE.md](02-DEPLOY_STATE.md)**；2026-11-19 及更早的流水在 [03-DEPLOY_LOG/01-ARCHIVE.md](03-DEPLOY_LOG/01-ARCHIVE.md)。

| 日期 | 场景 | 版本 / 坐标 | 结论 |
| --- | --- | --- | --- |
| 2026-12-30 21:40 | **还原干净首装 + budding 1.9.21 同步（`outlet.keepAlive=false`）** | CI `52758925029` 绿 / Release `52759800678`（head `1e5e136`）amd64 `10,292,062 B` / `1125e6af…a3ce`，新前缀 `w493qsmh` | ✅ 首装 exit 0、`accept.sh` **50/0/2 SKIP**；8 官方插件全 `0.1.2`、静态资产全 1.9.21 且 `v=75`；headless Chromium 10 组流程 + SPA 切页重取数 + toast 专项通过；`changes/2026-12-30.md` |
| 2026-12-23 22:52 | **还原干净首装 + budding 1.9.11 + 插件 0.1.2 + RPC 图层修复** | `1e03c62` CI `51346562614` / Release `51346610355` → 补修 `e83189c` CI `51358295287` 绿 / Release `51358296941`，amd64 `10,235,149 B` / `23904c9b…f482`，新前缀 `zxt7vf9v` | ✅ 首装 exit 0、`accept.sh` **50/0/2 SKIP**；升级后 **49/0/3 SKIP**、8 官方插件全 `0.1.2`、27 宿主 + 17 插件 Schema 200 且无旧 `props.items`/`loop`/`service`；headless Chromium 9 组浏览器流程通过（testkit ping 修复复验）；`changes/2026-12-23.md` |
| 2026-12-20 14:53 | **PHP 配置热重载 + 统一原地写** | CI `50592296642` 绿 / Release `50592296642`（head `ddbfb39`）amd64 `b62eefb0…2c`，前缀 `664qh94g` | ✅ 就地升级 exit 0、`accept.sh` **34/0/3 SKIP**；www.conf 原地写 inode 不变、PHP `kill -USR2 1` 热重载生效；`changes/2026-12-20.md` |
| 2026-12-20 00:08 | **nginx 主配置 reload 优先 + 运行环境状态写回幂等** | CI `50506799671` 绿 / Release `50507709351`（head `c1b841e`）amd64 `3b7ad85d…d2a9`，前缀 `664qh94g` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；静态站点 3 次保存 reload 生效、`updated_at` 稳定；`changes/2026-12-19.md` |
| 2026-12-19 23:12 | **PHP 参数 SIGUSR2 热重载 + 单文件 bind mount 原地写修复** | 补修 `3f1469c`（`WriteMode::ReplaceInPlace`）/ CI `50501208452` 绿 / Release `50501819548`（head `3f1469c`）amd64 `f8b4a557…a998`，前缀 `664qh94g` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；PHP 站点保存 320M、worker 轮换、宿主与容器内容一致；`changes/2026-12-19.md` |
| 2026-12-19 21:50 | **插件熔断半开恢复 + 官方插件 0.1.1 刷新** | `23b40d5` 修复 testkit 断言 / CI `50491861242` 绿 / Release `50492699311`（head `23b40d5`）amd64 `362c25db…22ac`，前缀 `664qh94g` | ✅ 就地升级 exit 0；商店 refresh `seq=5/total=8` 全 0.1.1；熔断 13.6s→error、66.3s→半开恢复；`changes/2026-12-19.md` |
| 2026-12-18 23:45 | **Web 安装进度页修复 + 安装态 UX 优化** | `c06bc5a` 修复 `budding.rs` 断言 / CI `50327125732` 绿 / Release `50327125890`（head `c06bc5a`）amd64 `8429f8f4…28e0`，前缀 `664qh94g` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；状态页无 `/ui/v1/ui/v1` 与「接口不存在」；`changes/2026-12-18.md` |
| 2026-12-18 22:35 | **还原干净首装 + budding 1.9.6 同步（`service`→页面根 `source`）** | CI `50318865852` 绿 / Release `50318863494`（head `09d69d3`）amd64 `35f4d91a…83cc`，新前缀 `664qh94g` | ✅ 首装 + 两次就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；45 个 Schema 端点 200、8 个官方插件装好；`changes/2026-12-18.md` |
| 2026-12-14 07:43 | **包正文多源回退 + 升级下载作业化** | CI `49179189157` 绿 / Release `49179689732`（head `ab80dea`）amd64 `385f61a6…d3c3`，前缀 `g6ddu4yf` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；升级下载作业 1s 完成、双源 prepare 93s；`changes/2026-12-14.md` |
| 2026-12-10 17:15 | **出厂默认启用官方源 + 后台换源 + 自己上传插件包** | CI `48510021863` 绿 / Release `48510983123`（head `5fa366b`）amd64，前缀 `wq2kujhi` | ✅ 就地升级 exit 0；出厂 `fresh/total=8`、换源只改 `[catalog]`、上传非法包 400、上传合法包 confirm 后 succeeded；`changes/2026-12-10.md` |
| 2026-12-10 05:35 | **插件改商店单通道，发布包不再携带 `.wbpkg`** | `c564575` / Release `48407827096`（head `18e94d4`）amd64 `eca42534…17e02`，前缀 `wq2kujhi` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；`official/` 仅 `public-key.txt`、trust 校验一致、商店 prepare→confirm 两阶段装包成功；`changes/2026-12-10.md` |
| 2026-12-09 23:55 | **商店/文件/应用模板 UI 修复 + 目录换根与跨 scope 缓存** | CI `48352954816` 绿 / Release `48354198947`（head `c564575`）amd64 `39f5c4e9…ace9e`，前缀 `wq2kujhi` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；浏览器市场 7 列/8 行、应用模板 5 行、文件点击只换 query |
| 2026-12-09 08:10 | **realm 功能页随包 Schema 原生渲染** | CI `48190011457` / Release `48191935856`（head `a16040f`）amd64 `dd48ac74…3328`，前缀 `75ey899r` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；Realm 转发留在壳内原生渲染，0 console error |
| 2026-12-09 06:35 | **budding 1.9.4 table 数据域 + realm 空闲/熔断 + 深色主题** | CI `48173602861` / Release `48175137465`（head `4e6a6f3`）amd64 `b95a4e56…91ce`，前缀 `75ey899r` | ✅ 就地升级 exit 0、`accept.sh` **49/0/3 SKIP**；容器/镜像/网络/作业/审计远端表格均有行，realm running + SSH banner |
| 2026-12-08 23:10 | **还原干净首装 + budding 1.9.4 同步** | CI `48085605589` / Release `48086644923`（head `cb328f4`）amd64 `f1a16733…08c7`，新前缀 `75ey899r` | ✅ 首装 exit 0、`accept.sh` **45/0/5 SKIP**；28 菜单页与 schema 全 200，❌ 浏览器平台未就绪 |
| 2026-12-05 08:40 | **商店 UI 交互修正** | CI `47453840287` / Release `47454944103`（head `777d7f2`）amd64，前缀 `3h33qphq` | ✅ exit 0、商店刷新目录/空筛选/插件安装作业 succeeded |
| 2026-12-05 07:14 | **插件安装两段式任务化** | CI `47442269570` / Release `47443401550`（head `5689f25`）amd64，前缀 `3h33qphq` | ✅ exit 0；`/ui/v1/plugins/install/{job_id}` 路由已注册、CI 覆盖准备失败/确认成功 |
| 2026-12-05 01:40 | **修复商店安装下载抖动** | CI `47436763081` / Release `47437684105`（head `b8b8d72`）amd64，前缀 `3h33qphq` | ✅ 下载超时 10s→180s + 重试一次；连续调 cron/guard/monitor 安装均 200 |
| 2026-12-05 01:10 | **商店页拆分 + v2 客户端加固** | CI `47380801554` / Release `47382439933`（head `b791c4f`）amd64，前缀 `3h33qphq` | ✅ exit 0、插件页 `seq=3/total=8`、Docker 页 `scope=docker_apps/total=1` |
| 2026-12-04 23:40 | **镜像协议 v2 + 商店展示名/分类** | CI `47364801817`（`40c7960` 随后 `eb2e087` 修单测）/ Release `47364819114`（head `40c7960`）amd64，前缀 `3h33qphq` | ✅ exit 0、v2 `seq=2/fresh/total=34`、插件展示名/分类正确 |
| 2026-12-04 20:48 | **budding 1.9.0 壳层精简 + Pack 注册回退** | CI `47334015582`（`0693484`）/ Release `47334838979`（head `0693484`）amd64，前缀 `3h33qphq` | ✅ exit 0、`accept.sh` **34/0/3 SKIP**；code 编辑器恢复、壳脚本 immutable 缓存修复 |
| 2026-12-03 23:50 | **纵向标签左右布局 + 模块在线启停/构建/删除** | CI `47139250396`（`858f162`）/ Release `47140644200`（head `858f162`）amd64，前缀 `3h33qphq` | ✅ exit 0、配置页标签两列、geoip enable/disable、vts build→enable→delete 全过 |
| 2026-12-03 20:30 | **还原干净首装 + 修复包：budding 1.8.10，配置/日志/模块页** | CI `47101626446` / `47112538833` / Release `47114134180`（head `b47084c`）amd64，新前缀 `3h33qphq` | ✅ 首装 + 升级 exit 0、`accept.sh` **49/0/3 SKIP**；日志页首版空正文已修 |
| 2026-12-01 22:20 | **三级菜单回到 budding `btn-toggle`，删除 `.skiff-l3*`** | CI `46662748925` / Release `46663816279`（head `2426623`）amd64，前缀 `mauxi352` | ✅ exit 0、容器 class `bud-btn-toggle`、无 `skiff-l3` 自定义样式 |
| 2026-12-01 21:45 | **三级菜单改下划线页签，节点由 `/ui/v1/page` 输出** | CI `46655250692` / Release `46656173782`（head `e4eb8ca`）amd64，前缀 `mauxi352` | ✅ exit 0、四个页签文字链接、主色 + 2px 底轨高亮 |
| 2026-12-01 21:05 | **三级菜单 `subnav` + budding `btn-toggle` 渲染** | CI `46649266882` / Release `46650118872`（head `1e0d184`）amd64，前缀 `mauxi352` | ✅ exit 0；`/sites/web` 分段菜单 4 项、运行环境 6 项菜单 |
| 2026-12-01 19:35 | **三级菜单竞态 / 清单降噪 / 文件管理表格化** | CI `46635726079` / Release `46636644118`（head `c686830`）amd64，前缀 `mauxi352` | ✅ exit 0；浏览器 3 组全 PASS：三级菜单、弹窗无清单地址、文件表格化 |
| 2026-12-01 08:00 | **P5 ambient/exec_replace + realm 官方插件** | Release `46539250859`（head `ba3183a`）amd64，前缀 `hbpdks37` | ✅ exit 0、`accept.sh` **34/0/3 SKIP**；realm 看门狗 0.21s、漂移重启 5.08s、SSH banner |
| 2026-11-28 14:05 | **OpenResty + PHP runtime + 三站点验证** | OpenResty / PHP 8.5 / 三站点创建 | ✅ `matrix.local` 静态 200、`matrix-proxy.local` 反代 502（预期）、`php.local` PHP 8.5 200 |
| 2026-11-28 13:53 | **还原干净首装（明文 18080，插件沙箱降级）** | Release `46113152520`（head `d16bc26`）amd64，新前缀 `hbpdks37` | ✅ preflight 7/8、首装 exit 0、7 插件全装、accept 47 PASS + D0 组 4 PASS |
| 2026-11-27 12:57 | **就地升级：站点生命周期改 reload 不重启** | CI `45941201464` / Release `45942009500`（head `3fbf8e2`）amd64，前缀 `gu9uhtu3` | ✅ exit 0、插件/容器保留；`round.sh` 106 / round_ext 32 / round_ext2 20 全 0 FAIL |
| 2026-11-27 12:28 | **还原干净首装（明文 18080）** | Release `45939138922`（head `cda4553`）amd64，新前缀 `gu9uhtu3` | ✅ preflight 7 PASS / 1 SKIP、首装 exit 0、7 插件全装、php-8.5 running |
| 2026-11-26 06:02 | **就地升级三：文案与错误页修复** | CI `45687189385` / Release `45688148056`（head `a915b6e`）amd64，前缀 `5e3yz2yr` | ✅ exit 0、accept 47/0/5、浏览器 44 路由 PASS |
| 2026-11-26 03:28 | **就地升级二：回收站 CompileError 修复** | CI `45683167379` / Release `45683912296`（head `7810675`）amd64，前缀 `5e3yz2yr` | ✅ exit 0、配置零改动、`/files/trash` 0 CompileError |
| 2026-11-26 03:00 | **就地升级一：`gzip_types` 空值修复** | Release `45678981070`（head `070ff1d`）amd64，前缀 `5e3yz2yr` | ✅ exit 0、配置零改动、保存性能参数返回通过 `nginx -t` |
| 2026-11-26 02:28 | **还原干净首装（明文 18080）** | Release `45673872060`（head `92949ea`）amd64，新前缀 `5e3yz2yr` | ✅ preflight 8/8、首装 exit 0、accept **50/0/2 SKIP**、三站点 200 |
| 2026-11-25 20:55 | **就地升级两跳** | CI `45616188710` / Release `45616962452`（head `a0f27c8`）amd64，前缀 `8au3xewy` | ✅ 两跳 exit 0、配置零改动、MIRROR-01~09 全过；⚠ accept 全量未跑 |
| 2026-11-25 19:18 | **干净重装：开发机当服务端 + 测试机当客户端** | Release 同 `c841074`，前缀 `gk5y33tq` → `8au3xewy` | ✅ install exit 0、商店 seq=1 / 23 条运行环境 / 304 降级通过 |
| 2026-11-24 11:24 | **还原干净首装（budding 1.8.7 + 弹窗页脚提交）** | Release `45317927914`（head `c841074`）amd64，新前缀 `gk5y33tq` | ✅ accept **48/0/4 SKIP**、权限位全对、B 组完整 CSRF→登录→改密通过 |
| 2026-11-23 20:16 | **就地覆盖安装：弹窗提交失败静默修复** | CI `45169444034` / Release `45170361272`（head `9c1be6c`）amd64，前缀 `28bwmusa` | ✅ exit 0、accept **49/0/3 SKIP**、浏览器实路由 50/50 |
| 2026-11-23 19:39 | **就地覆盖安装：插件拒装删源包修复** | CI `45161514099` / Release `45162438597`（head `5a48b83`)）amd64，前缀 `28bwmusa` | ✅ exit 0、库保持 v22、8 插件全部 installed |
| 2026-11-23 18:58 | **还原干净首装（budding 1.8.6，插件沙箱降级）** | Release `45158992891`（head `9f43aee`）amd64，新前缀 `28bwmusa` | ✅ 空库 v22、integrity_check=ok、补配置后 accept **50/0/2 SKIP** |

> **更早流水（2026-11-22 及之前）见 [03-DEPLOY_LOG/01-ARCHIVE.md](03-DEPLOY_LOG/01-ARCHIVE.md)**。
