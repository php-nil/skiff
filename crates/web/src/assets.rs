use axum::extract::Path;
use axum::http::header::{
    ACCEPT_ENCODING, CACHE_CONTROL, CONTENT_ENCODING, CONTENT_TYPE, ETAG, IF_NONE_MATCH, VARY,
};
use axum::http::{HeaderMap, HeaderValue, StatusCode, Uri};
use axum::response::Response;
use rust_embed::RustEmbed;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;

use crate::error::AppError;

#[derive(RustEmbed)]
#[folder = "static"]
struct Assets;

/// 版本化产物（文件名带版本，或请求带 `?v=`）的缓存策略：一年 + 不可变。
/// 升级后 URL 必变，浏览器不必回源校验。
const CACHE_IMMUTABLE: &str = "public, max-age=31536000, immutable";
/// 稳定别名（`budding.min.js` / `budding.css`）必须每次回源校验，避免升级后继续加载旧 bundle。
const CACHE_NO_CACHE: &str = "no-cache";

/// 入库的 budding 产物版本：文件名与 `crates/web/static/budding/budding-<ver>.min.*` 一致，
/// 壳页引用与别名映射共用这一个来源（升级时只改这里）。
///
/// 上游 2026-12-30 发布 1.9.21：主包 1,284,607 B、CSS 639,714 B，图标子集 4,867 B /
/// woff2 4,108 B。1.9.12 图层 / snackbar 呈现壳改由 basic 组装配；1.9.13 起 `transfer`
/// 树模式与 `tree-view` / `transfer` 的 `loadChildren`；1.9.16 升级 vue 3.5.48 /
/// vuetify 4.4.2；1.9.17 新增 `tree-select`；1.9.18–1.9.19 新增 `repeater` 与
/// `minItems` / `maxItems`；1.9.20 移除已废弃的 `empty-state`（改用 `result`）并改
/// `time` 字段；1.9.21 起 `outlet` 默认 `keepAlive: true`（切页保留挂载与状态），
/// 需要旧的「切回页面必重新加载」行为须显式写 `props.keepAlive: false`。
/// 分包从 `packs/*.mjs` 复制并改名为 `.min.js`（ESM，含 markdown）。
pub const BUDDING_VERSION: &str = "1.9.21";

/// 入库的包内图标字体版本（`budding-icons-<ver>.min.css` / `.woff2`）。
pub const BUDDING_ICONS_VERSION: &str = "1.9.21";

/// 壳页自有资产（`skiff-shell.css` / `budding-boot.js` / `form-enter-submit.js`）的缓存版本。
///
/// 这几个文件由本仓库维护、文件名不带版本，但同样按 `?v=` 命中 `immutable`：
/// 不升版本就改内容，浏览器会拿着一年的旧包继续跑（旧壳 + 新服务端 = 最难查的
/// 一类缺陷）。**改任一个文件都必须同时升这里**，壳页测试会钉住字面量。
/// v5：`budding-boot.js` 补表单回车提交（budding 的 `form` 按钮没有原生 submit 语义）。
/// v6：回车补丁移出 `budding-boot.js`，独立为壳页与登录页共用的
/// `form-enter-submit.js`——登录页不加载启动脚本，v5 的补丁覆盖不到登录表单。
/// v7：`budding-boot.js` 内核文件管理页 schema 重写——新建目录 / 上传 / 新建文件
/// 三个内联表单改为按钮触发 dialog 弹窗，避免列表被表单挤爆首屏。
/// v8：运行环境页「镜像参数」card 挪到 Docker 设置页（镜像前缀 + 镜像 tag 同页维护）。
/// v9：页面 URL 分组（sites/docker/plugins/settings），前端路由表与页面内链接同步。
/// v13：站点详情 Schema 改由服务端 UI 端点产出，前端只 fetch + embed。
/// v14：站点列表 Schema 同样改由服务端产出（`with_schema=true`），弹窗注册表由前端补录。
/// v15：UI 审计修复——登录页主题切换按钮 fixed 定位（不再被 body overflow:hidden 裁掉）；
///   budding 组件内 label 不受全局 flex 容器规则干扰，隐藏上游渲染的空 for 重复 label；
///   侧栏菜单启用纵向滚动；表格最小列宽防止过度压缩；tooltip z-index 提到顶层。
/// v16：登录页布局收紧——body 改 100dvh + overflow-y:auto（允许垂直滚动），flex 居中改
///   margin:auto 溢出时自动滚；表单列 400→380、padding 收紧；品牌区间距同步收紧；
///   正常视口（≥1080px）下无滚动条。
/// v31：站点备份页新增「归档与恢复」——`skiffSiteWrite` 增加 `op=restore`，
///   调 `POST /ui/v1/sites/{id}/backups/restore`。
/// v32：上游 budding 升 1.8.4（`content.breadcrumbs` 移除、shared 组件基线、表单属性补全），
///   破 `?v=` 缓存使壳页与新包同批生效。
/// v33：镜像 / 网络 / 卷三页 Schema 迁出脚本，改为 `static/budding/pages/*.json`
///   （页面 `source` 自取数、`confirm`+`request`+`invoke` 声明写操作）；壳脚本同时给页面根
///   作用域注入 `prefix` / `api`，并让平台请求适配器统一补 CSRF 头。
/// v34：任务 / 作业 / 审计三页 Schema 改由服务端 UI 端点产出（`?with_schema=true`），
///   壳脚本删掉对应构建器，搜索跳转收敛为单一宿主动作 `skiffSearch`。
/// v35：其余按页面归属的布局构建器全部迁出——容器 / compose / 运行环境 / 站点新建与日志 /
///   设置四页 / 插件 / 概览 / Web 服务 / 文件管理 / 商店；壳脚本只剩运行时
///   （路由表、平台桥、会话出口、少数需浏览器状态的写动作）。文件行模板落为
///   `static/budding/pages/_file-row.json`，由 `files_page.rs` 用 `include_str!` 内联。
///   作业日志的游标聚合移到 `GET /ui/v1/jobs/{id}/logs`，同时修掉该页此前
///   把壳 HTML 当 JSON 解析（`loadJobLogs` 打错端点）导致的必然报错。
/// v36：清掉迁出后遗留的死代码（表格 / 卡片 / 图标 / 语言映射等 14 处构建器与常量，
///   零引用且已被服务端构件取代），`submitJson` / `postPrefixJson` 合并为单一
///   `postJson` 通道；顺带修掉站点日志「过滤」的参数错位（id 位传了 part）。
///   壳主题改为服务端在壳页内联 `<style>` 下发（`spa.rs::theme_css`），前端那份
///   亮度/黑白取色算法删除——颜色计算只保留 `crate::theme` 一处。
/// v37：路由表与页面取数地址整体移到服务端——`GET /ui/v1/routes` 下发菜单投影与
///   详情/子视图隐藏路由，`GET /ui/v1/page` 回答「当前地址的页面结构去哪取」。
///   壳脚本删掉 `buildRoutes` / `BUILTIN_PAGES` / 图标映射与 `pageSchema` 的端点
///   映射，`loadJson` 只剩两行分派（`skiff:page` 与服务端给出的特殊形态）。
/// v38：写请求动作名随上游 `1120d2` 更正（`ajax` → `request`，旧名无别名）；仅注释
///   同步，运行时行为不变，页面 JSON 资产的更正不走壳版本（静态 no-cache）。
/// v41：上游升 1.8.5（图层页脚可提交本层唯一表单、confirm 支持 warning/alertdialog、
///   移除 `mount()` 旧入口与 `snackbar` 关闭参数）；壳侧弹窗注册表改读 `content.footer`
///   的 `submit`，提交失败重开弹窗复用原始 `content`，不再依赖表单 `content.actions`。
/// v42：新建目录与编排失败改走 `formError`，错误留在弹窗内并保留输入，不再只弹 toast。
/// v43：默认主题换为「深潜」（青绿主色 + 深墨绿导航），登录页品牌面板与 `skiff.css`
///   的 accent / 登录底色同步改色；`budding-boot.js` 的颜色示例改指新主色。
/// v44：上游升 1.8.6（`submitMode: "event"` 事件提交、`setErrors` 一等动作、
///   `confirm` 统一 `color`、`inspectLayers()`、`@budding/schema-lint`）；壳侧删掉
///   弹窗注册表与「失败重开弹窗」，失败改为 `setErrors` 原地回填，`args.dialog`
///   收敛为一个 `inLayer` 标记，`hostConfirm` 的 `level` 改为 `color`。
/// v45：`formError` 的表单实例改按 budding 的目标解析规则取——弹窗页脚的提交按钮
///   不在表单祖先链上，`ctx.extras.form` 恒为空，必须再查所属图层的登记表
///   （`budding:layer-forms`），否则弹窗提交失败既不关层也不显示原因（静默失败）。
/// v46：上游升 1.8.7（`page` 新增 `content.actions` 页头主操作区、表格新增 query-table
///   与表头筛选）；壳侧三级菜单插入点优先认 `.bud-page-header`，避免页头容器存在时
///   把菜单插进标题与主操作之间。
/// v47：壳侧三级子视图表从 JS 硬编码迁到 Rust（`SUBVIEWS` 加 `blocked` 字段，随
///   `/ui/v1/routes` 一起下发），前端改纯消费；改路径只动 `routes.rs`，JS 零成本同步。
/// v48：`skiffSearch` 增加 `cat` 透传（审计页分类筛选）；不升版本会继续命中旧壳缓存。
/// v49：侧栏品牌标记换成产品图标（`skiff-shell.css` 用 `favicon.svg` 覆盖上游的
///   首字母色块，相对样式表解析、自动带入口前缀）。
/// v50：新建运行环境改为「镜像服务版本清单」下拉 + 自定义版本；`runtimeCreate`
///   按 `version_custom > version_php > version_other` 取值，新增「刷新版本清单」动作。
/// v51：清单地址改为固定路径（`channels/<channel>/runtime-index/php.json`，由镜像基址
///   推导），Docker 设置页不再提交 `runtime_index_url`；不升版本旧壳会继续 POST 该字段。
/// v52：版本下拉按类型各一份（`version_php` / `version_node` / `version_rust`，取各自
///   `runtime-index/<kind>.json`），`runtimeCreate` 改按 `version_<kind>` 取值；
///   「刷新版本清单」一次刷三类。不升版本旧壳会继续取 `version_other`，Node/Rust 装空版本。
/// v53：`notReadyPage` 支持 `headline` / `subtitle` 覆盖；端点失败落地页不再标「该功能
///   正在适配中」（真实 4xx/5xx 与「功能没做」是两码事）。不升版本旧壳继续用旧文案。
/// v54：上游 budding 升 1.8.9（新增 echarts / office / pdf 三个可选 Pack）；壳侧
///   `registerPacks()` 补注册这三个 Pack，旧壳只认 code / terminal 会拿不到按需加载地址。
/// v55：三级子菜单挂载改为「锚点归一化到宿主直接子节点 + append 兜底 + try/catch」，
///   并把 `pushState` / `replaceState` 触发的重绘推到下一帧（rAF 去抖）——此前在
///   宿主 patch 前同步插入，参考节点可能已不是宿主子节点，会抛 `insertBefore`
///   `NotFoundError` 整页渲染失败，且三级菜单在 SPA 跳转后偶发消失。
/// v56：三级菜单不再由壳脚本插 DOM。`/ui/v1/page` 随页面取数下发
///   `subnav = { tabs, active }`，壳脚本只把它转成 budding `btn-toggle` 节点拼进
///   页面 schema（`change` → 内置 `navigate`）。DOM 注入、`history` 覆写、
///   MutationObserver 补挂与吸顶判定全部删除，路由变化后由 SDK 重新取 schema 自然更新。
/// v57：菜单节点改由服务端直接输出（flex + `link`，当前项带 `skiff-l3__item--on`），
///   插件多视图也在 `/ui/v1/page` 里算好；壳脚本只剩 `withSubnav` 一次前插。
///   外观改回下划线页签（主色 + 2px 底轨），不再使用按钮组的圆角高亮块。
/// v58：删除 `.skiff-l3*` 全部自定义样式，菜单节点回到 budding 原生 `btn-toggle`
///   （variant/color/rounded/density 全走 props），壳脚本与样式表都只保留放置逻辑。
/// v59：写操作成功后改为内容刷新（SDK `refreshPage`，壳与侧栏不动），不再整页
///   `location.reload()`；菜单偏好与界面配色等落在壳页 HTML 的改动仍显式整页重载。
/// v60：站点概览的启停/默认/删除改为页面声明式 `request`（v60 接 `invoke reload`，
///   1.8.9-r3 起改接 `refreshPage`），壳脚本删除 `siteWrite` 的 `default` 分支。
/// v61：Web 服务日志筛选改为「改写当前地址 query + 内容刷新」，不再整页跳转。
/// v62：纵向标签页改左右两列；三级子导航加 `flex-shrink-0`，避免内容过长时压成 0 高。
/// v63：上游升 1.9.0，壳侧改用原生能力：`packs` 选项、`embed().instance`、
///   根节点 `className`、`brandLogo`、原生 vertical tabs 与 `actionsSticky`；
///   删除 `buddySafeString`（1.9.0 不再把字符串里的裸 `/` 当正则起始符）。
/// v64：内联 `packs` 对 bundled Pack 报 runtimeId 重复实例（上游缺陷），Pack 注册回退
///   `registerPack(url)`；不升版本浏览器会继续命中旧壳，code 渲染器组仍加载失败。
/// v65：`skiff.css` 的原生表单规则跳过 budding 字段（`.v-field__input` / `.v-label`），
///   修登录页「框内套框」与浮动标签落回框内压住输入值；不升版本旧 CSS 继续缓存一年。
/// v66：插件安装改任务化后，行操作显式下传 `${name}` 等字段并兼容多种行作用域；
///   确认页对缺失数组做兜底，旧脚本缓存不再复用。
/// v68：插件中心三级菜单改为「已安装 / 可更新」，商店更名插件市场。
/// v69：插件信息与管理页改用单数段 `/{p}/plugin/{id}`。
/// v70：UI 路由地址与查询参数规范化（页面深链、`/ui/v1` 动作、`schema` / `category` / `stream`）。
/// v71：上游升 1.9.1——Pack 改回内联 `packs` 按类型懒加载；列表用原生 `showLoadMoreEnd`、
///   `code` 用原生 `status`；页内 query 跳转改内置 `navigate` + `refreshPage`，
///   删除壳侧 `skiffQueryNav` 自定义动作。
/// v72：设置页新增「插件商店源」表单（`skiffCatalogSave`）；插件中心新增「上传插件包」
///   入口（`skiffPluginUpload`），确认页按 `from` 区分商店安装与本地上传。
/// v73：上游 budding 升 1.9.6（新增 markdown Pack 与 `markdown` 组件）；
///   壳侧 `PACK_TYPES` 补注册 `markdown`（`types: ['markdown']`），按类型懒加载。
/// v74：上游 budding 升 1.9.11（本地行/候选项迁 `data.items`，1.9.11 移除 `loop`/`service`）；
///   `showRpcResult` 的 `openLayer` 补全 `{ scope, node }` 上下文（缺失 `node.path` 会抛异常）。
/// v75：上游 budding 升 1.9.21（`outlet` 默认 `keepAlive: true` 会保留切走的页面实例与数据，
///   后台管理页需要切回即重新取数，壳页 outlet 显式写 `props: { keepAlive: false }`）。
pub const SHELL_VERSION: &str = "75";

/// 稳定别名 → 版本化真实文件名：别名不复制第二份字节，只做映射（SDUI D11）。
fn resolve_alias(rel: &str) -> String {
    match rel {
        "budding/budding.min.js" => format!("budding/budding-{BUDDING_VERSION}.min.js"),
        "budding/budding.css" => format!("budding/budding-{BUDDING_VERSION}.min.css"),
        _ => rel.to_string(),
    }
}

/// `/favicon.ico`：浏览器默认探测路径（不带安全入口前缀）。
///
/// 内容复用入库的 `favicon.svg`（矢量，16/32 均清晰），页面同时用
/// `<link rel="icon" type="image/svg+xml">` 指向带版本查询的静态路径。
pub async fn favicon() -> Result<Response, AppError> {
    let file = Assets::get("favicon.svg").ok_or_else(|| AppError::NotFound("图标不存在".into()))?;
    let mut resp = Response::new(axum::body::Body::from(file.data.into_owned()));
    let h = resp.headers_mut();
    h.insert(CONTENT_TYPE, HeaderValue::from_static("image/svg+xml"));
    h.insert(
        CACHE_CONTROL,
        HeaderValue::from_static("public, max-age=86400"),
    );
    Ok(resp)
}

/// 静态资源（打进二进制，§2.2）。文件名带内容版本前缀由模板控制。
///
/// 预压缩变体（`.gz`，`build.rs` 生成）按 `Accept-Encoding` 协商返回，
/// `Content-Type` 始终按原始文件名判定；`.gz` 路径本身不对外提供（避免双重编码）。
pub async fn static_file(
    Path(path): Path<String>,
    uri: Uri,
    headers: HeaderMap,
) -> Result<Response, AppError> {
    let rel = path.trim_start_matches('/');
    if rel.contains("..") || rel.is_empty() {
        return Err(AppError::NotFound("静态资源不存在".into()));
    }
    if rel.ends_with(".gz") {
        return Err(AppError::NotFound("静态资源不存在".into()));
    }
    // 稳定别名映射到同名的版本化产物：字节只有一份，缓存策略仍按别名本身判定。
    let asset = resolve_alias(rel);

    // 磁盘覆盖路径：测试/快速迭代时，设置 SKIFF_EXTRA_STATIC_DIR 可让指定目录下的文件
    // 覆盖 rust-embed 编译入库的同名静态资源——改完 JS/CSS SCP 上去即可生效，无需重编二进制。
    // 命中磁盘分支时跳过 gzip 协商（简化复杂度），ETag 用文件内容 sha256 与入库版保持一致。
    if let Some(extra_dir) = std::env::var_os("SKIFF_EXTRA_STATIC_DIR") {
        let disk_path = PathBuf::from(&extra_dir).join(&asset);
        if let Ok(data) = fs::read(&disk_path) {
            let mime = mime_guess::from_path(&asset).first_or_octet_stream();
            let hash = sha256_bytes(&data);
            let etag = format!("\"{}\"", hex::encode(hash));
            let mut resp = if if_none_match_matches(headers.get(IF_NONE_MATCH), &etag) {
                let mut r = Response::new(axum::body::Body::empty());
                *r.status_mut() = StatusCode::NOT_MODIFIED;
                r
            } else {
                Response::new(axum::body::Body::from(data))
            };
            let h = resp.headers_mut();
            h.insert(
                CONTENT_TYPE,
                HeaderValue::from_str(mime.as_ref())
                    .unwrap_or_else(|_| HeaderValue::from_static("application/octet-stream")),
            );
            h.insert(
                CACHE_CONTROL,
                HeaderValue::from_static(cache_control_for(rel, has_version_query(uri.query()))),
            );
            h.insert(
                ETAG,
                HeaderValue::from_str(&etag).unwrap_or_else(|_| HeaderValue::from_static("\"\"")),
            );
            return Ok(resp);
        }
    }

    let file = Assets::get(&asset).ok_or_else(|| AppError::NotFound("静态资源不存在".into()))?;
    let mime = mime_guess::from_path(&asset).first_or_octet_stream();

    let accepts_gzip = headers
        .get(ACCEPT_ENCODING)
        .and_then(|v| v.to_str().ok())
        .map(accepts_gzip_header)
        .unwrap_or(false);
    let (data, encoding, hash) = if accepts_gzip {
        match Assets::get(&format!("{asset}.gz")) {
            Some(gz) => {
                // ETag 必须对应**实际返回的字节**：gzip 变体与原始文件是两个表示，
                // 同一个 URL 下各自的 ETag 不同，配合 `Vary: Accept-Encoding` 才正确。
                let hash = gz.metadata.sha256_hash();
                (gz.data.into_owned(), Some("gzip"), hash)
            }
            None => {
                let hash = file.metadata.sha256_hash();
                (file.data.into_owned(), None, hash)
            }
        }
    } else {
        let hash = file.metadata.sha256_hash();
        (file.data.into_owned(), None, hash)
    };

    // 强 ETag：rust_embed 的内容 sha256，不加 `W/`。
    let etag = format!("\"{}\"", hex::encode(hash));
    let mut resp = if if_none_match_matches(headers.get(IF_NONE_MATCH), &etag) {
        let mut r = Response::new(axum::body::Body::empty());
        *r.status_mut() = StatusCode::NOT_MODIFIED;
        r
    } else {
        Response::new(axum::body::Body::from(data))
    };
    let h = resp.headers_mut();
    // `HeaderValue` 解析走显式兜底：静态资源在请求路径上，任何解析失败都不该 panic。
    h.insert(
        CONTENT_TYPE,
        HeaderValue::from_str(mime.as_ref())
            .unwrap_or_else(|_| HeaderValue::from_static("application/octet-stream")),
    );
    h.insert(
        CACHE_CONTROL,
        HeaderValue::from_static(cache_control_for(rel, has_version_query(uri.query()))),
    );
    h.insert(
        ETAG,
        HeaderValue::from_str(&etag).unwrap_or_else(|_| HeaderValue::from_static("\"\"")),
    );
    h.insert(VARY, HeaderValue::from_static("Accept-Encoding"));
    if let Some(enc) = encoding {
        h.insert(
            CONTENT_ENCODING,
            HeaderValue::from_str(enc).unwrap_or_else(|_| HeaderValue::from_static("identity")),
        );
    }
    Ok(resp)
}

/// `If-None-Match` 弱比较（RFC 9110 §13.1.2）：忽略 `W/` 前缀，按不透明标签比对；
/// `*` 匹配任意当前表示。强 ETag 与弱验证器在这里是等价的。
fn if_none_match_matches(header: Option<&HeaderValue>, etag: &str) -> bool {
    let Some(raw) = header.and_then(|v| v.to_str().ok()) else {
        return false;
    };
    raw.split(',').any(|item| {
        let item = item.trim();
        item == "*" || item.strip_prefix("W/").unwrap_or(item) == etag
    })
}

/// 静态资源的缓存策略（SDUI D11）。
///
/// budding 产物没有内容 hash，因此分两类处理：
/// - 版本化文件名（`budding-<ver>.min.js` / `budding-<ver>.css`）或带 `?v=` 的请求：
///   URL 随升级变化，可长期强缓存；
/// - 稳定别名（`budding.min.js` / `budding.css`）：URL 不变，必须回源校验。
///
/// 其余资源维持原策略：`.min.` 资源缓存一天，其余 `no-cache`。
fn cache_control_for(rel: &str, versioned_query: bool) -> &'static str {
    if budding_versioned(rel) || versioned_query {
        CACHE_IMMUTABLE
    } else if budding_stable_alias(rel) {
        CACHE_NO_CACHE
    } else if rel.contains(".min.") {
        "public, max-age=86400"
    } else {
        CACHE_NO_CACHE
    }
}

/// 文件名是否形如 `budding-<ver>.min.js` / `budding-<ver>.css`（版本段非空）。
fn budding_versioned(rel: &str) -> bool {
    let name = rel.rsplit('/').next().unwrap_or(rel);
    let Some(rest) = name.strip_prefix("budding-") else {
        return false;
    };
    let version = rest
        .strip_suffix(".min.js")
        .or_else(|| rest.strip_suffix(".css"))
        .or_else(|| rest.strip_suffix(".woff2"));
    version.map(|v| !v.is_empty()).unwrap_or(false)
}

/// 是否为 budding 的稳定别名（升级后 URL 不变，必须 `no-cache`）。
fn budding_stable_alias(rel: &str) -> bool {
    matches!(
        rel.rsplit('/').next().unwrap_or(rel),
        "budding.min.js" | "budding.css"
    )
}

/// 请求是否带非空 `v` 查询参数（`?v=<版本>`）：不同版本即不同缓存键。
fn has_version_query(query: Option<&str>) -> bool {
    query
        .map(|q| {
            q.split('&').any(|pair| {
                let (name, value) = pair.split_once('=').unwrap_or((pair, ""));
                name == "v" && !value.is_empty()
            })
        })
        .unwrap_or(false)
}

/// 运行时对任意字节切片计算 SHA-256（磁盘覆盖路径的 ETag 与 rust-embed 编译时 hash 对齐）。
fn sha256_bytes(data: &[u8]) -> [u8; 32] {
    Sha256::digest(data).into()
}

/// `Accept-Encoding` 是否接受 gzip（`q=0` 视为明确拒绝）。
fn accepts_gzip_header(v: &str) -> bool {
    v.split(',').any(|item| {
        let mut parts = item.trim().split(';');
        let Some(name) = parts.next() else {
            return false;
        };
        if !name.trim().eq_ignore_ascii_case("gzip") {
            return false;
        }
        !parts.any(|p| {
            let p = p.trim();
            let Some(qv) = p.strip_prefix("q=").or_else(|| p.strip_prefix("Q=")) else {
                return false;
            };
            qv.trim().parse::<f32>().map(|q| q <= 0.0).unwrap_or(false)
        })
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gzip_negotiation() {
        assert!(accepts_gzip_header("gzip, deflate, br"));
        assert!(accepts_gzip_header("gzip;q=1.0"));
        assert!(accepts_gzip_header("br;q=0.9, gzip;q=0.8"));
        assert!(!accepts_gzip_header("deflate"));
        assert!(!accepts_gzip_header("gzip;q=0"));
        assert!(!accepts_gzip_header("gzip;q=0.0"));
        assert!(accepts_gzip_header("gzip;q=0.5"));
    }

    /// 图标必须随二进制入库；否则 `/favicon.ico` 会静默 404。
    #[test]
    fn favicon_asset_is_embedded() {
        let asset = Assets::get("favicon.svg").expect("static/favicon.svg 必须入库");
        assert!(String::from_utf8_lossy(&asset.data).contains("<svg"));
    }

    /// 侧栏品牌区必须用产品图标，不是上游默认的「首字母色块」。
    ///
    /// 1.9.0 起走 `admin.brandLogo`：图形取 `favicon.svg`，URL 由壳脚本按入口前缀拼出；
    /// 不再用 CSS 覆写 `.bud-admin__mark`。外壳 chrome 也改由根节点 `className` 声明。
    #[test]
    fn shell_schema_brands_the_sidebar_with_product_icon() {
        let js = include_str!("../static/budding/budding-boot.js");
        assert!(
            js.contains("brandLogo: prefix + '/static/favicon.svg'"),
            "品牌图标必须走原生 brandLogo，并按入口前缀拼绝对路径"
        );
        assert!(
            js.contains("className: 'bud-admin--chrome'"),
            "外壳 chrome 必须由根节点 className 声明"
        );
        assert!(
            !js.contains("markShellChrome"),
            "不应再保留挂载后补类的 DOM 观察器"
        );
    }

    /// D11：版本化产物可长缓存，稳定别名必须回源校验，其余资源策略不变。
    #[test]
    fn cache_control_follows_versioning() {
        assert_eq!(
            cache_control_for("budding/budding-0.1.0.min.js", false),
            CACHE_IMMUTABLE
        );
        assert_eq!(
            cache_control_for("budding/budding-0.1.0.css", false),
            CACHE_IMMUTABLE
        );
        assert_eq!(
            cache_control_for("budding/budding-icons-1.8.0-r7.woff2", false),
            CACHE_IMMUTABLE
        );
        assert_eq!(
            cache_control_for("budding/budding-icons-1.8.0-r7.min.css", false),
            CACHE_IMMUTABLE
        );
        assert_eq!(
            cache_control_for("budding/budding.min.js", false),
            CACHE_NO_CACHE
        );
        assert_eq!(
            cache_control_for("budding/budding.css", false),
            CACHE_NO_CACHE
        );
        // `?v=` 让任意资源变成版本化 URL
        assert_eq!(cache_control_for("skiff.css", true), CACHE_IMMUTABLE);
        assert_eq!(
            cache_control_for("budding/budding.min.js", true),
            CACHE_IMMUTABLE
        );
        // 既有资源策略不变
        assert_eq!(cache_control_for("skiff.css", false), CACHE_NO_CACHE);
        // 非 `.min.` 的壳引导脚本同属无版本化静态，不缓存
        assert_eq!(cache_control_for("theme-init.js", false), CACHE_NO_CACHE);
        // 只有 `budding-<非空版本>` 才算版本化；名字不匹配时回落到原有规则
        assert_eq!(
            cache_control_for("budding-.min.js", false),
            "public, max-age=86400"
        );
        assert_eq!(
            cache_control_for("budding-extra.txt", false),
            CACHE_NO_CACHE
        );
    }

    /// 稳定别名只做映射，不复制字节：解析结果必须是同上架版本化文件名。
    #[test]
    fn stable_aliases_map_to_versioned_artifacts() {
        assert_eq!(
            resolve_alias("budding/budding.min.js"),
            format!("budding/budding-{BUDDING_VERSION}.min.js")
        );
        assert_eq!(
            resolve_alias("budding/budding.css"),
            format!("budding/budding-{BUDDING_VERSION}.min.css")
        );
        assert_eq!(resolve_alias("skiff.css"), "skiff.css");
    }

    #[test]
    fn version_query_detection() {
        assert!(has_version_query(Some("v=0.1.0")));
        assert!(has_version_query(Some("a=1&v=0.1.0")));
        assert!(has_version_query(Some("v=1&x=%2F")));
        assert!(!has_version_query(Some("v=")));
        assert!(!has_version_query(Some("v")));
        assert!(!has_version_query(Some("version=1")));
        assert!(!has_version_query(None));
    }

    // ---- ETag / 304（强 ETag 取 rust_embed 的内容 sha256，且与实际返回字节一致）----

    const CSS: &str = "skiff.css";

    async fn fetch(path: &str, headers: HeaderMap) -> Response {
        static_file(
            Path(path.to_string()),
            Uri::from_static("/p/static/x"),
            headers,
        )
        .await
        .expect("静态资源应存在")
    }

    async fn body_of(resp: Response) -> Vec<u8> {
        axum::body::to_bytes(resp.into_body(), usize::MAX)
            .await
            .expect("读取响应体")
            .to_vec()
    }

    fn etag_of(resp: &Response) -> String {
        resp.headers()
            .get(ETAG)
            .expect("静态资源必须带 ETag")
            .to_str()
            .expect("ETag 必须是可见 ASCII")
            .to_string()
    }

    fn with_if_none_match(value: &str) -> HeaderMap {
        let mut h = HeaderMap::new();
        h.insert(IF_NONE_MATCH, HeaderValue::from_str(value).unwrap());
        h
    }

    fn with_gzip() -> HeaderMap {
        let mut h = HeaderMap::new();
        h.insert(ACCEPT_ENCODING, HeaderValue::from_static("gzip"));
        h
    }

    /// 强 ETag 形如 `"<64 位十六进制>"`，同一内容多次请求必须相同。
    #[tokio::test]
    async fn etag_is_strong_and_stable() {
        let first = etag_of(&fetch(CSS, HeaderMap::new()).await);
        let second = etag_of(&fetch(CSS, HeaderMap::new()).await);
        assert_eq!(first, second);
        assert!(first.starts_with('"') && first.ends_with('"'), "{first}");
        assert_eq!(first.len(), 66, "64 位 sha256 十六进制 + 两个引号: {first}");
        assert!(first[1..65].chars().all(|c| c.is_ascii_hexdigit()));
        let body = body_of(fetch(CSS, HeaderMap::new()).await).await;
        assert!(!body.is_empty());
    }

    /// 命中 `If-None-Match`：304、空体、ETag 与 Cache-Control 原样保留。
    #[tokio::test]
    async fn if_none_match_hits_304() {
        let first = fetch(CSS, HeaderMap::new()).await;
        let etag = etag_of(&first);
        let cache = first
            .headers()
            .get(CACHE_CONTROL)
            .unwrap()
            .to_str()
            .unwrap()
            .to_string();

        let resp = fetch(CSS, with_if_none_match(&etag)).await;
        assert_eq!(resp.status(), StatusCode::NOT_MODIFIED);
        assert_eq!(etag_of(&resp), etag);
        assert_eq!(
            resp.headers().get(CACHE_CONTROL).unwrap().to_str().unwrap(),
            cache,
            "304 的缓存分层必须与 200 一致"
        );
        assert!(body_of(resp).await.is_empty());
    }

    /// 弱验证器、列表与 `*` 都按弱比较命中。
    #[tokio::test]
    async fn weak_and_listed_validators_hit_304() {
        let etag = etag_of(&fetch(CSS, HeaderMap::new()).await);
        for value in [
            format!("W/{etag}"),
            format!("\"other\", {etag}"),
            "*".to_string(),
        ] {
            let resp = fetch(CSS, with_if_none_match(&value)).await;
            assert_eq!(resp.status(), StatusCode::NOT_MODIFIED, "{value}");
        }
    }

    #[tokio::test]
    async fn if_none_match_miss_returns_200() {
        let resp = fetch(CSS, with_if_none_match("\"deadbeef\"")).await;
        assert_eq!(resp.status(), StatusCode::OK);
        assert!(!body_of(resp).await.is_empty());
    }

    /// gzip 变体与原始文件是两个表示：ETag 必须不同，且各自的验证器只匹配自己。
    #[tokio::test]
    async fn gzip_variant_has_its_own_etag() {
        let identity = fetch(CSS, HeaderMap::new()).await;
        let identity_etag = etag_of(&identity);
        let gz = fetch(CSS, with_gzip()).await;
        assert_eq!(
            gz.headers()
                .get(CONTENT_ENCODING)
                .and_then(|v| v.to_str().ok()),
            Some("gzip"),
            "Accept-Encoding: gzip 时应返回预压缩变体"
        );
        let gz_etag = etag_of(&gz);
        assert_ne!(identity_etag, gz_etag, "两个表示的 ETag 不能相同");

        // 拿 identity 的 ETag 请求 gzip 表示：不命中，返回 200。
        let mut headers = with_gzip();
        headers.insert(
            IF_NONE_MATCH,
            HeaderValue::from_str(&identity_etag).unwrap(),
        );
        assert_eq!(fetch(CSS, headers).await.status(), StatusCode::OK);

        // gzip 自己的 ETag 命中 304。
        let mut headers = with_gzip();
        headers.insert(IF_NONE_MATCH, HeaderValue::from_str(&gz_etag).unwrap());
        let resp = fetch(CSS, headers).await;
        assert_eq!(resp.status(), StatusCode::NOT_MODIFIED);
        assert!(body_of(resp).await.is_empty());
    }

    #[test]
    fn every_static_asset_has_gzip_variant() {
        // 与 build.rs 共用同一份跳过列表：已压缩格式不再生成 `.gz`（再压只会增加字节）。
        for name in Assets::iter() {
            if name.ends_with(".gz") {
                continue;
            }
            let ext = name.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
            if crate::asset_rules::ALREADY_COMPRESSED.contains(&ext.as_str()) {
                continue;
            }
            assert!(
                Assets::get(&format!("{name}.gz")).is_some(),
                "缺少预压缩变体: {name}"
            );
        }
    }

    /// 版本常量与入库产物必须同批：主包、分包、图标任一漏带，浏览器只会拿到 404。
    /// 分包名由 `budding-boot.js` 按 `data-budding-version` 拼接，主包与图标由 `assets.rs` 拼。
    #[test]
    fn budding_artifacts_match_declared_version() {
        let names = [
            format!("budding/budding-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-{BUDDING_VERSION}.min.css"),
            format!("budding/budding-code-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-terminal-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-echarts-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-office-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-pdf-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-markdown-{BUDDING_VERSION}.min.js"),
            format!("budding/budding-icons-{BUDDING_ICONS_VERSION}.min.css"),
            format!("budding/budding-icons-{BUDDING_ICONS_VERSION}.woff2"),
        ];
        for name in names {
            assert!(
                Assets::get(&name).is_some(),
                "缺少 budding 版本化产物: {name}（检查 static/budding 与 BUDDING_VERSION / BUDDING_ICONS_VERSION）"
            );
        }
    }

    #[test]
    fn gzip_variant_is_valid_gzip_of_original() {
        use std::io::Read;
        let orig = Assets::get("skiff.css").expect("skiff.css 应已嵌入");
        let gz = Assets::get("skiff.css.gz").expect("skiff.css.gz 应由 build.rs 生成");
        let mut dec = flate2::read::GzDecoder::new(&gz.data[..]);
        let mut out = Vec::new();
        dec.read_to_end(&mut out).unwrap();
        assert_eq!(out.as_slice(), orig.data.as_ref());
    }
}
