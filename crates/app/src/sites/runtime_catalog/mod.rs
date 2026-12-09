//! 运行环境目录数据：种类定义、镜像/版本规则、APK 源、端口段与 PHP 扩展目录。
//!
//! **子模块**：`apk.rs` APK 镜像、`php_ext.rs` 扩展模型与安装器、`php_ext_script.rs`
//! 批量脚本、`php_ext_table.rs` 扩展清单、`php_ext_support.rs` 版本支持与选择校验。
//! 各子模块的 `pub` 项统一 re-export，调用方仍按 `runtime_catalog::<name>` 使用。

//! 运行环境与 PHP 扩展清单的**单一来源**。
//!
//! 版本目录、默认实例名、镜像名与 PHP 扩展的安装脚本都只在这里定义：
//! Web 下拉框与勾选项由它渲染，安装/重建也按它执行，避免前后端各维护一份。

use skiff_store::{KIND_NODE, KIND_PHP, KIND_RUST};

use crate::sites::DEFAULT_PHP_VERSION;

/// 一个可创建运行环境类型及其可选的次版本号。
#[derive(Debug, Clone, Copy)]
pub struct RuntimeKindDef {
    pub kind: &'static str,
    pub label: &'static str,
    /// 大版本 → 小版本：只放完整版本号，前端不提供手填。
    pub versions: &'static [&'static str],
}

/// 可创建的类型目录。只列已实现机型（PHP / Node.js / Rust）；Go 未实现，
/// 不进入目录，新建弹窗与 API 校验都不会接受。
pub const RUNTIME_KINDS: &[RuntimeKindDef] = &[
    RuntimeKindDef {
        kind: KIND_PHP,
        label: "PHP",
        // 2026-11 对齐上游（`endoflife.date`，EOL 在册即收）：8.6（2026-11 GA，EOL 2030-12）、
        // 8.5、8.4、8.3、8.2（仅安全维护，EOL 2026-12-31）。补丁号由镜像清单给出。
        versions: &["8.6", "8.5", "8.4", "8.3", "8.2"],
    },
    RuntimeKindDef {
        kind: KIND_NODE,
        label: "Node.js",
        // Node 只保留 LTS 线：26（当前 LTS）、24（Krypton）、22（维护期 LTS）、
        // 20（2026-04 已 EOL，仅保留给旧应用）。
        versions: &["26", "24", "22", "20"],
    },
    RuntimeKindDef {
        kind: KIND_RUST,
        label: "Rust",
        // 2026-11：最新稳定 1.100（1.99 已于 2026-11-12 EOL）；1.99 及更早留给旧项目，
        // 清单里不会再出现，仅在镜像服务取不到清单时作为回退项。
        versions: &["1.100", "1.99", "1.98", "1.97", "1.83"],
    },
];

pub fn kind_def(kind: &str) -> Option<&'static RuntimeKindDef> {
    RUNTIME_KINDS.iter().find(|d| d.kind == kind)
}

pub fn kind_label(kind: &str) -> String {
    kind_def(kind)
        .map(|d| d.label.to_string())
        .unwrap_or_else(|| kind.to_string())
}

/// 只接受纯数字点分版本（1–3 段）。挡掉 `8.5-beta` / `8.5/../x` 这类会拼进镜像名的输入。
fn is_dotted_version(version: &str) -> bool {
    let mut segments = 0;
    for seg in version.split('.') {
        if seg.is_empty() || !seg.bytes().all(|b| b.is_ascii_digit()) {
            return false;
        }
        segments += 1;
    }
    (1..=3).contains(&segments)
}

/// 目录里登记的大版本即可创建，带补丁号也认：`8.5.13` 归到 `8.5`。
///
/// 补丁号由镜像服务的 tag 清单给出（见 [`crate::runtime_index`]），目录只维护
/// 「支持哪些大版本」这一层。比对按点号边界做，三种目录层级都能对上：
/// PHP `8.5.13` → `8.5`、Node `24.22.3` → `24`、Rust `1.99.1` → `1.99`；
/// 而 `8.55.0` 不会被 `8.5` 误收，`21.1` 也不会被 `24` 误收。
pub fn version_supported(kind: &str, version: &str) -> bool {
    let Some(def) = kind_def(kind) else {
        return false;
    };
    let version = version.trim();
    if !is_dotted_version(version) {
        return false;
    }
    def.versions.iter().any(|allowed| {
        version == *allowed
            || (version.starts_with(allowed)
                && version.as_bytes().get(allowed.len()) == Some(&b'.'))
    })
}

/// 名称默认跟随版本（`php-8.5` / `node-24` / `rust-1.99`）；唯一性仍由库里同类型校验。
pub fn default_name(kind: &str, version: &str) -> String {
    format!("{}-{}", kind, version.trim())
}

/// 镜像前缀拼接：与 `site_settings` 读取侧同一口径——前缀为空、或镜像名自带路径时原样。
///
/// 补丁号版镜像（`php:8.5.13-fpm-alpine`）同样要拼前缀，否则配了加速/私有仓库的环境
/// 只有默认版本走前缀，手选补丁号会直连 Docker Hub。
pub fn with_registry_prefix(prefix: &str, image: &str) -> String {
    let prefix = prefix.trim().trim_end_matches('/');
    if prefix.is_empty() || image.contains('/') {
        image.to_string()
    } else {
        format!("{prefix}/{image}")
    }
}

pub fn image_for(
    kind: &str,
    version: &str,
    configured_php_image: &str,
    image_prefix: &str,
) -> String {
    let version = version.trim();
    let bare = match kind {
        // 默认版本的镜像名由「Docker 设置」给出（已含前缀），不再二次拼接。
        KIND_PHP if version == DEFAULT_PHP_VERSION => return configured_php_image.to_string(),
        KIND_PHP => format!("php:{version}-fpm-alpine"),
        KIND_NODE => format!("node:{version}-alpine"),
        KIND_RUST => format!("rust:{version}-slim"),
        _ => format!("{kind}:{version}"),
    };
    with_registry_prefix(image_prefix, &bare)
}

/// 当前实现 PHP、Node.js 与 Rust；Go 未实现，也不在 `RUNTIME_KINDS` 目录中。
pub fn is_implemented(kind: &str) -> bool {
    matches!(kind, KIND_PHP | KIND_NODE | KIND_RUST)
}

/// 官方镜像在 `Config.Env` 里声明的真实版本变量。
/// Rust 官方镜像没有稳定变量，返回 `None`（列表回退目标版本并标注）。
pub fn version_env_key(kind: &str) -> Option<&'static str> {
    match kind {
        KIND_PHP => Some("PHP_VERSION"),
        KIND_NODE => Some("NODE_VERSION"),
        _ => None,
    }
}

// ---------------------------------------------------------------------------
// 软件源（apk）：安装 PHP 环境时可选
// ---------------------------------------------------------------------------
//
// 为什么要有这一层：首次安装 PHP 环境要拉约 90 MB 构建工具链，官方镜像默认指向
// `dl-cdn.alpinelinux.org`，国内链路实测只有 535 KB/s，而同一台机器到清华源是
// 29.5 MB/s——几十倍差距直接决定「几十秒」还是「三十分钟超时」。反过来海外链路上
// 国内源又比 `dl-cdn` 慢，所以**不能写死任何一个源**。
//
// 默认「自动」由容器内 prelude 实测吞吐后择快（见 `installer_prelude`）；用户在
// 新建环境时显式选源，则把选择写成固定态文件（`# skiff-fixed`），prelude 直接采用、
// 不再自动改写——否则「我选了 A 源」会在一天后悄悄被探测结果覆盖。
//
// 候选表是单一来源：UI 下拉、后端校验、详情页展示文案都从这里取。

/// Rust 运行环境固定端口的可分配区间（host 网络，避开 80/443/面板端口）。
pub const RUST_PORT_RANGE: std::ops::RangeInclusive<u16> = 9100..=9199;

/// Node.js 运行环境固定端口的可分配区间；与 Rust 分开，避免两族实例抢端口。
pub const NODE_PORT_RANGE: std::ops::RangeInclusive<u16> = 9200..=9299;

/// 进程型运行环境（Rust / Node.js）的端口区间。PHP 走 socket，不占宿主端口。
pub fn port_range(kind: &str) -> Option<std::ops::RangeInclusive<u16>> {
    match kind {
        KIND_RUST => Some(RUST_PORT_RANGE),
        KIND_NODE => Some(NODE_PORT_RANGE),
        _ => None,
    }
}

/// 为新的进程型环境分配端口：区间内最小的未占用端口；区间耗尽返回 None。
pub fn allocate_port(kind: &str, used: &[u16]) -> Option<u16> {
    port_range(kind)?.into_iter().find(|p| !used.contains(p))
}

mod apk;
mod php_ext;
mod php_ext_script;
mod php_ext_support;
mod php_ext_table;
#[cfg(test)]
mod tests;

pub use apk::*;
pub use php_ext::*;
pub(crate) use php_ext::{legacy_cleanup_suffix, legacy_deps_branch};
pub(crate) use php_ext_script::fallback_script;
pub use php_ext_script::*;
pub use php_ext_support::*;
pub use php_ext_table::*;
