//! 商店清单契约：schema 标识、内容寻址前缀、已知渠道/能力面，以及**文档字段清单**。
//!
//! 存在的理由只有一条：客户端（`crates/app/catalog`）解析与服务端
//! （`tools/skiff-server`）生成的是同一批 JSON 文档，此前常量与字段名各写一份，
//! 两边没有编译期联系——服务端改名一个字段，客户端只会静默落回 `default`。
//!
//! 本 crate **只装常量**（零依赖、零 I/O、零 serde）：文档结构仍各自拥有
//! （客户端要宽松解析、服务端要 `deny_unknown_fields` 严格校验，两种 derive
//! 不能共用一份结构），但两侧各有一条用例断言「实际产出/读取的字段 ⊆ 这里登记的
//! 字段」，改名即 CI 红。新增字段的顺序：先改这里，再改两侧结构与用例。
//!
//! 两个模块分别对应两套文档：`index`（渠道索引 + 签名清单）与 `mirror`（v2 镜像）。

pub mod index {
    //! 渠道索引（`index.json`）、签名清单（`manifest.json`）与 `channel.json`。

    /// 渠道清单（`channel.json`）的 schema 标识。
    pub const CHANNEL_SCHEMA: &str = "skiff.server.channel/v1";
    /// 渠道索引（`index.json`）的 schema 标识。
    pub const INDEX_SCHEMA: &str = "skiff.server.index/v1";
    /// 签名清单（`manifest.json`）的 schema 标识。
    pub const MANIFEST_SCHEMA: &str = "skiff.server.manifest/v1";
    /// 内容寻址目录前缀：`blobs/sha256/<sha256>`，两侧拼 URL 与校验都按这一个值。
    pub const BLOB_PREFIX: &str = "blobs/sha256/";

    /// 正式渠道白名单。客户端据此拒绝未知渠道，服务端据此校验源数据。
    pub const KNOWN_CHANNELS: &[&str] = &["stable", "night"];

    /// 插件可声明的原子能力面（与 `skiff_pkgfmt::manifest::Capability` 同名）。
    pub const KNOWN_CAPABILITIES: &[&str] = &[
        "docker",
        "identity",
        "fs",
        "net",
        "exec",
        "scheduler",
        "interop",
        "ftp",
        "firewall",
    ];
    /// `channel.json` 的字段。
    pub const CHANNEL_FIELDS: &[&str] = &["schema", "channel", "seq", "generated_at"];

    /// `manifest.json` 的字段。
    pub const MANIFEST_FIELDS: &[&str] = &[
        "schema",
        "channel",
        "seq",
        "generated_at",
        "key_id",
        "index",
    ];

    /// `manifest.index` 的字段。
    pub const INDEX_REF_FIELDS: &[&str] = &["path", "sha256", "size"];

    /// `manifest.json.sig` 的字段。
    pub const SIGNATURE_FIELDS: &[&str] = &["alg", "key_id", "sig"];

    /// `index.json` 的字段。
    ///
    /// `revoked` 只表示插件；`revoked_apps` / `revoked_runtimes` 是 R2e 引入的独立
    /// 吊销命名空间，旧索引没有这两个键（客户端按空处理）。
    pub const INDEX_FIELDS: &[&str] = &[
        "schema",
        "channel",
        "seq",
        "generated_at",
        "plugins",
        "apps",
        "runtimes",
        "upgrades",
        "revoked",
        "revoked_apps",
        "revoked_runtimes",
    ];

    /// 索引里插件条目的**全部**字段（服务端形态；客户端是它的子集投影，
    /// 少 `channel` / `key_id` / `asset`——这三个只对发布侧有意义）。
    pub const PLUGIN_ENTRY_FIELDS: &[&str] = &[
        "id",
        "name",
        "categories",
        "tags",
        "keywords",
        "version",
        "api",
        "channel",
        "key_id",
        "requires",
        "summary",
        "published_at",
        "yanked",
        "yank_reason",
        "pkg_sha256",
        "pkg_url",
        "size",
        "asset",
    ];

    /// 索引里应用模板条目的全部字段（客户端投影见 [`PLUGIN_ENTRY_FIELDS`] 的同一说明）。
    pub const APP_ENTRY_FIELDS: &[&str] = &[
        "id",
        "name",
        "categories",
        "tags",
        "keywords",
        "icon",
        "homepage",
        "featured",
        "version",
        "summary",
        "min_kernel",
        "images",
        "env",
        "ports",
        "volumes",
        "compose_sha256",
        "compose_url",
        "size",
        "asset",
        "yanked",
        "yank_reason",
    ];

    /// 索引里运行环境条目的字段。
    pub const RUNTIME_ENTRY_FIELDS: &[&str] = &[
        "kind",
        "version",
        "image",
        "image_digest",
        "eol",
        "api_min",
        "default",
        "yanked",
        "yank_reason",
    ];

    /// 索引里内核升级条目的字段。
    pub const UPGRADE_ENTRY_FIELDS: &[&str] = &[
        "version",
        "arch",
        "channel",
        "min_from",
        "changelog_url",
        "pkg_sha256",
        "pkg_url",
        "size",
        "asset",
    ];

    /// 吊销条目（插件 / 应用 / 运行环境三个命名空间同一形状）。
    pub const REVOKED_ENTRY_FIELDS: &[&str] = &["id", "version", "sha256", "reason", "at"];
}

pub mod mirror {
    //! v2 镜像协议（`skiff.json` + 四个组件清单）。

    /// v2 镜像根文档（`skiff.json`）的 schema 标识。
    pub const ROOT_SCHEMA: &str = "skiff.mirror/v1";
    pub const PLUGINS_SCHEMA: &str = "skiff.mirror.plugins/v1";
    pub const DOCKER_APPS_SCHEMA: &str = "skiff.mirror.docker-apps/v1";
    pub const RUNTIME_IMAGES_SCHEMA: &str = "skiff.mirror.runtime-images/v1";
    pub const KERNEL_UPGRADES_SCHEMA: &str = "skiff.mirror.kernel-upgrades/v1";

    /// 组件键（根文档 `components` 的键名，也是 `<key>.json` 的基名）。
    pub const COMP_PLUGINS: &str = "plugins";
    pub const COMP_DOCKER_APPS: &str = "docker_apps";
    pub const COMP_RUNTIME_IMAGES: &str = "runtime_images";
    pub const COMP_KERNEL_UPGRADES: &str = "kernel_upgrades";

    /// 固定组件顺序：拉取与缓存都不依赖 `BTreeMap` 的字典序。
    pub const COMPONENTS: &[&str] = &[
        COMP_PLUGINS,
        COMP_DOCKER_APPS,
        COMP_RUNTIME_IMAGES,
        COMP_KERNEL_UPGRADES,
    ];

    /// v2 镜像根文档的字段。
    pub const MIRROR_ROOT_FIELDS: &[&str] = &[
        "schema",
        "id",
        "channel",
        "generated_at",
        "seq",
        "components",
    ];

    /// 根文档 `components.<key>` 的字段。
    pub const COMPONENT_REF_FIELDS: &[&str] = &["url", "sha256", "size"];

    /// 组件文档共有的头部字段（四个组件都带）。
    pub const COMPONENT_DOC_HEAD_FIELDS: &[&str] = &["schema", "generated_at"];

    /// `plugins.json` 的字段。
    pub const PLUGINS_DOC_FIELDS: &[&str] =
        &["schema", "generated_at", "categories", "items", "revoked"];

    /// `plugins.json` 的条目字段。
    pub const PLUGIN_ITEM_FIELDS: &[&str] = &[
        "id",
        "name",
        "summary",
        "categories",
        "tags",
        "keywords",
        "versions",
    ];

    /// `plugins.json` 单版本的字段。
    pub const PLUGIN_VERSION_FIELDS: &[&str] = &[
        "version",
        "api",
        "requires",
        "published_at",
        "yanked",
        "yank_reason",
        "pkg_sha256",
        "pkg_url",
        "size",
    ];

    /// `docker-apps.json` 的字段。
    pub const DOCKER_APPS_DOC_FIELDS: &[&str] =
        &["schema", "generated_at", "categories", "items", "revoked"];

    /// `docker-apps.json` 的条目字段。
    pub const DOCKER_APP_ITEM_FIELDS: &[&str] = &[
        "id",
        "name",
        "summary",
        "categories",
        "tags",
        "keywords",
        "icon",
        "homepage",
        "featured",
        "versions",
    ];

    /// `docker-apps.json` 单版本的字段。
    pub const DOCKER_APP_VERSION_FIELDS: &[&str] = &[
        "version",
        "min_kernel",
        "compose_sha256",
        "compose_url",
        "size",
        "published_at",
        "yanked",
        "yank_reason",
    ];

    /// `runtime-images.json` 的字段。
    pub const RUNTIME_IMAGES_DOC_FIELDS: &[&str] = &["schema", "generated_at", "kinds", "revoked"];

    /// `runtime-images.json` 每类运行环境的字段。
    pub const RUNTIME_KIND_FIELDS: &[&str] = &["default", "versions"];

    /// `runtime-images.json` 单版本的字段。
    pub const RUNTIME_VERSION_FIELDS: &[&str] = &[
        "version",
        "image",
        "image_digest",
        "eol",
        "api_min",
        "yanked",
        "yank_reason",
    ];

    /// `kernel-upgrades.json` 的字段。
    pub const KERNEL_UPGRADES_DOC_FIELDS: &[&str] = &["schema", "generated_at", "items"];

    /// `kernel-upgrades.json` 的条目字段。
    pub const UPGRADE_ITEM_FIELDS: &[&str] = &[
        "version",
        "arch",
        "channel",
        "min_from",
        "changelog_url",
        "pkg_sha256",
        "pkg_url",
        "size",
    ];

    /// 分类条目的字段（四个组件共用 `categories`）。
    pub const CATEGORY_FIELDS: &[&str] = &["id", "name"];
}
