# 镜像协议 v2：根文档 + 组件清单（`skiff.mirror/v1`）

> 上级索引：[SKIFF_SERVER.md](../SKIFF_SERVER.md) ｜ 新增于 2026-12-04。
> 本文是 v2 镜像协议的唯一契约：根文档与四个组件的字段、校验、签名与缓存语义。
> 旧的 `channels/<channel>/{manifest,index}.json` 形态保留为过渡期兼容入口，见 §7。
> **落地状态**：根文档/组件消费、运行环境读取、`skiff-server mirror` 发布与官方插件源数据
> 已实现；仓库内 `deploy/mirror/` 是可直连的静态镜像目录，商店页的本地搜索/分页/分类接入
> 为下一批，旧流程退役在 MIRROR 用例改写后执行。

## 1. 定位

- 用户只填**一个根文档地址**（例如 `https://raw.githubusercontent.com/<org>/<repo>/<tag>/skiff.json`），
  根文档把四类数据指向各自的组件清单；组件可以放在任意域名、任意路径。
- 官方不需要为镜像单独部署服务：根文档与组件清单都可以放在 GitHub 仓库（raw / Pages / Release 资产），
  包正文按其 `sha256` 校验后即可使用。
- 根文档与组件清单都是普通 JSON；客户端下载后在本地缓存，商店页在本地完成搜索、分类与分页。

## 2. 根文档

```json
{
  "schema": "skiff.mirror/v1",
  "id": "skiff-official",
  "channel": "stable",
  "generated_at": "2026-12-04T00:00:00Z",
  "seq": 12,
  "components": {
    "plugins":         { "url": "https://a.example/skiff/plugins.json",        "sha256": "…", "size": 51234 },
    "docker_apps":     { "url": "https://b.example/skiff/docker-apps.json",     "sha256": "…", "size": 812345 },
    "runtime_images":  { "url": "https://a.example/skiff/runtime-images.json",  "sha256": "…", "size": 4321 },
    "kernel_upgrades": { "url": "https://c.example/skiff/kernel-upgrades.json", "sha256": "…", "size": 1024 }
  }
}
```

| 字段 | 规则 |
|---|---|
| `schema` | 固定 `skiff.mirror/v1`；未知主版本整份拒绝，不猜测解析 |
| `id` | 1–128 字符，镜像标识；仅用于页面「来源」展示与日志 |
| `channel` | `stable` / `night`，必须与 `[catalog].channel` 一致 |
| `generated_at` | UTC RFC3339（`YYYY-MM-DDTHH:MM:SSZ`） |
| `seq` | 从 1 开始单调递增；同一根地址见过更大值后，小值直接拒绝 |
| `components` | 至少一项；键固定为 `plugins` / `docker_apps` / `runtime_images` / `kernel_upgrades` |

- 组件键名固定，未知键忽略并记日志；固定键拼错不会被静默当成「没有这类数据」以外的语义。
- 组件可缺省（例如只发布插件），缺省即该分区为空，不影响其它分区。
- `sha256` 是组件文档**原始字节**的摘要，`size` 是字节数；二者都必须匹配才解析。
- 组件 `url` 支持相对路径（相对根文档地址解析），但必须是 `http://` 或 `https://`。

## 3. 通用条目结构

所有组件文档共享同一层语义：

- 组级元数据（`name` / `summary` / `categories` / `tags` / `keywords`）只出现一次，版本放 `versions[]`。
- 每个版本必须带 `sha256` + `url` + `size` 三件套，缺一即拒绝该条目。
- `url` 支持相对路径，相对**组件文档自身地址**解析；绝对 `https://` 地址同样接受。
- 分类体系由组件文档自己的 `categories` 定义，根文档不出现任何分类字段。
  条目用 `categories: []` 引用分类 id；未知 id 归入「其他」并告警。
- `keywords` 用于中文/别名检索；客户端把 `id + name + summary + tags + keywords` 拼成检索串。

## 4. 组件文档

### 4.1 `plugins`：`skiff.mirror.plugins/v1`

```json
{
  "schema": "skiff.mirror.plugins/v1",
  "generated_at": "2026-12-04T00:00:00Z",
  "categories": [{ "id": "ops", "name": "运维" }],
  "items": [
    {
      "id": "com.example.demo",
      "name": "示例插件",
      "summary": "演示插件",
      "categories": ["ops"],
      "tags": ["demo"],
      "keywords": ["示例"],
      "versions": [
        {
          "version": "1.0.0",
          "api": "1.0",
          "requires": ["docker"],
          "published_at": "2026-12-01T00:00:00Z",
          "yanked": false,
          "pkg_sha256": "…",
          "pkg_url": "https://a.example/skiff/demo-1.0.0.wbpkg",
          "size": 20480
        }
      ]
    }
  ],
  "revoked": [
    { "id": "com.example.demo", "version": "0.9.0", "sha256": "…", "reason": "存在安全问题", "at": "2026-11-30T00:00:00Z" }
  ]
}
```

字段与旧索引的 `plugins[]` 一一对应；`api` / `requires` 仍参与安装兼容性判定。

### 4.2 `docker_apps`：`skiff.mirror.docker-apps/v1`

```json
{
  "schema": "skiff.mirror.docker-apps/v1",
  "generated_at": "2026-12-04T00:00:00Z",
  "categories": [
    { "id": "web", "name": "Web 应用" },
    { "id": "db", "name": "数据库" }
  ],
  "items": [
    {
      "id": "com.example.blog",
      "name": "博客",
      "summary": "轻量博客系统",
      "categories": ["web"],
      "tags": ["php", "blog"],
      "keywords": ["博客", "建站"],
      "icon": "https://b.example/skiff/icons/blog.png",
      "homepage": "https://example.com",
      "featured": false,
      "versions": [
        {
          "version": "2.1.0",
          "min_kernel": "0.1.0",
          "compose_sha256": "…",
          "compose_url": "https://b.example/skiff/blog-2.1.0.compose.yml",
          "size": 2048,
          "published_at": "2026-12-02T00:00:00Z",
          "yanked": false
        }
      ]
    }
  ],
  "revoked": []
}
```

- 这是商店里的 Docker 应用模板清单（原 `index.apps`），不是运行环境镜像列表。
- 数据量会增长；客户端下载整份元数据后在本地完成搜索、分类与分页（§6）。
- 当单文档超过约 4 MiB 或条目超过 5000 时，可改用分片形态（契约预留，当前不启用）：
  根文档的 `docker_apps` 组件可写成 `{ "shards": [ { "url", "sha256", "size", "categories": ["web"] } ] }`。

### 4.3 `runtime_images`：`skiff.mirror.runtime-images/v1`

```json
{
  "schema": "skiff.mirror.runtime-images/v1",
  "generated_at": "2026-12-04T00:00:00Z",
  "kinds": {
    "php": {
      "default": "8.5.13",
      "versions": [
        { "version": "8.5.13", "image": "skiff/php:8.5.13-fpm-alpine", "image_digest": "sha256:…", "eol": null, "api_min": "1.0" }
      ]
    },
    "node": { "default": "24.22.3", "versions": [] },
    "rust": { "default": "1.100.0", "versions": [] }
  },
  "revoked": []
}
```

- `kind` 只允许目录已实现的类型（`php` / `node` / `rust`）。
- 同一 `kind` 至多一个 `default`，且 `default` 必须出现在 `versions` 中。
- `eol` 是日期字符串（`YYYY-MM-DD`），过期才算 EOL；空值表示未声明。
- 运行环境页面按 `kind` 读这里的数据；不再拼固定路径。

### 4.4 `kernel_upgrades`：`skiff.mirror.kernel-upgrades/v1`

```json
{
  "schema": "skiff.mirror.kernel-upgrades/v1",
  "generated_at": "2026-12-04T00:00:00Z",
  "items": [
    {
      "version": "0.2.0",
      "arch": "x86_64",
      "min_from": "0.1.0",
      "changelog_url": "https://example.com/changelog",
      "pkg_sha256": "…",
      "pkg_url": "https://c.example/skiff/skiff-0.2.0-x86_64.tar.gz",
      "size": 12538527
    }
  ]
}
```

- `channel` 可缺省，缺省取根文档的 `channel`。
- `changelog_url` 仍要求 `https://`。

## 5. 签名、防回滚与缓存

- **签名只覆盖根文档**：`<根地址>.sig` 是与旧 `manifest.json.sig` 同结构的 detached 签名
  （`alg` / `key_id` / `sig`），签名输入复用 `skiff-sign` 的 manifest 域。
- 组件不需要单独签名：根文档里的组件 `sha256` 已被根签名覆盖，篡改组件会在摘要校验处失败。
- **验签策略**：配置了固定公钥时，根文档必须签名；未配置公钥时只允许未签名根，
  且需显式开启 `allow_unsigned`（生产形态由启动校验拒绝）。
- **防回滚**：缓存记录「根地址 → 已接受的最大 `seq` + 公钥指纹 + 组件摘要」。
  `seq` 更小直接拒绝；换公钥后旧缓存整体失效。
- **组件缓存**：组件按内容寻址落在 `<data_dir>/catalog/mirrors/<根地址摘要>/components/`，
  根地址与 `seq` 不变、摘要匹配时不再联网。
- **失败语义**：根文档验签失败、`seq` 回退、组件摘要不符一律拒绝该镜像，保留上次成功快照；
  网络/HTTP 失败按「镜像不可用」处理并回退缓存。

## 6. 客户端行为（商店页）

- 面板后端拉取并缓存根文档与组件；浏览器只访问面板 JSON API，不直连镜像。
- `docker_apps` 的分类栏来自组件文档的 `categories`；「全部」为客户端固定项。
- 搜索在本地完成：对 `id / name / summary / tags / keywords` 做小写包含匹配。
- 分页默认 20 条/页；排序默认 `featured` → `published_at` 倒序，可切换名称。
- 根文档常驻缓存（TTL 一天，手动刷新绕过）；`docker_apps` 只在进入商店时拉取，
  `runtime_images` 只在版本选择时拉取。
- **当前状态**：后端已保留组级 `name / summary / categories / tags / keywords` 元数据；
  budding 商店页的本地过滤、分页与分类栏为下一批接入项，接入前仍按现有列表展示。

## 7. 与旧形态的关系

- 配置项 `[catalog].mirrors` 的每一项要么是根文档地址（以 `.json` 结尾），
  要么是旧镜像基址（`<base>/channels/<channel>/manifest.json`）。
- 客户端按地址形态分派：`.json` 走本文协议，其余走旧流程；旧流程在过渡期结束后删除。
- 两种形态不混用：一个镜像地址只按一种协议解析，不在同一地址上回退尝试另一套路径。

## 8. 安全边界

- 根地址由管理员配置，视为可信；组件的包正文仍必须通过 `sha256 + size` 校验。
- **跨源限制**：根文档在公网时，组件地址解析出的主机不得是回环、私网或链路本地地址；
  根本身在内网/回环时允许其组件指向内网地址（自建镜像场景）。
- 只允许 `http://` / `https://`；其它协议直接拒绝。
- 包下载后仍按条目摘要复核，失败不留半包；这条与旧链路一致，不复用未验签内容。

## 9. 代码落点

| 路径 | 内容 |
|---|---|
| `crates/app/src/catalog/mirror.rs` | 根/组件模型、字段校验、URL 解析、转换为内部 `Index` |
| `crates/app/src/catalog/mod.rs` | 按地址形态分派、根文档拉取/验签/防回滚、组件拉取 |
| `crates/app/src/catalog/cache.rs` | `mirrors/<key>/` 缓存布局与原子写入 |
| `crates/app/src/catalog/verify.rs` | 根文档 detached 验签 |
| `crates/app/src/runtime_index.rs` | 从 `runtime_images` 组件读取版本清单 |
| `crates/core/src/config.rs` | `[catalog].mirrors` 同时接受根文档地址 |

发布侧 `tools/skiff-server` 生成根文档与组件清单的能力见 §10（后续实现）。

## 10. 发布侧

`skiff-server mirror` 把现有源目录转成 v2 产物（与 `gen` / `publish` 共用同一构建与签名链路）：

```bash
tools/bin/cargo.cmd run -p skiff-server -- mirror \
  --catalog deploy/skiff-server/catalog \
  --schema  deploy/skiff-server/schema \
  --out     target/skiff-server/dist \
  --channel stable
```

1. 复用现有 `catalog/<channel>/` 源条目与 `asset` 摘要；
2. 按 `id` 分组，产出 `plugins.json` / `docker-apps.json` / `runtime-images.json` / `kernel-upgrades.json`；
3. 计算每个组件的 `sha256 + size`，写根文档 `skiff.json`（组件 URL 使用同目录相对文件名）；
4. 用发布密钥签 `skiff.json.sig`。

产出目录可直接作为 GitHub 仓库内容发布；包正文留在 `blobs/sha256/`。仓库内的
`deploy/mirror/` 就是这样一份产物：根文档 `skiff.json`、`skiff.json.sig`、四个组件清单与
`blobs/sha256/`，可通过 `https://raw.githubusercontent.com/<org>/<repo>/<ref>/deploy/mirror/skiff.json`
直接作为 `[catalog].mirrors` 的一项。
组件的 `categories` / `tags` / `keywords` / `icon` / `homepage` 由源条目透传；
未提供时为空，不影响协议与客户端解析。商店页用 `name` 作展示名、`categories` 作分类列，
安装仍以 `id` 为准。
