//! 扩展支持判定：镜像基线、版本比较、选择校验与 PECL 令牌。

use super::*;

pub fn php_extension(key: &str) -> Option<&'static PhpExtensionDef> {
    PHP_EXTENSIONS.iter().find(|e| e.key == key)
}

/// 某个 PHP 版本 + 基础镜像下，一个扩展的可用状态（只做 delta，不做全量清单）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ExtSupport {
    /// 可直接安装（内置项只做 enable）。
    Ok,
    /// 需要临时安装的系统依赖（UI 提示「将临时安装 X/Y」，mlocati 脚本自动处理并清理）。
    NeedsDeps(Vec<String>),
    /// 当前版本/基座不可用，附原因。
    Unsupported(String),
}

pub struct ExtensionEntry {
    pub def: &'static PhpExtensionDef,
    pub support: ExtSupport,
}

/// 版本归一为 `(major, minor)`；`8.5.12` 与 `8.5` 等价。
fn version_pair(version: &str) -> (u32, u32) {
    let mut parts = version.split('.');
    let major = parts.next().and_then(|v| v.parse().ok()).unwrap_or(0);
    let minor = parts.next().and_then(|v| v.parse().ok()).unwrap_or(0);
    (major, minor)
}

fn version_at_least(version: &str, threshold: &str) -> bool {
    version_pair(version) >= version_pair(threshold)
}

/// 从镜像引用判断基础镜像：含 `alpine` 即 musl/alpine，否则按 debian(glibc)。
pub fn base_image_of(image: &str) -> &'static str {
    if image.to_ascii_lowercase().contains("alpine") {
        "alpine"
    } else {
        "debian"
    }
}

/// 基础镜像不支持的扩展：Oracle Instant Client 只有 glibc 版，
/// 商业 loader（ionCube/sg16）同理；rdkafka 在 alpine 可用，不在此列。
fn base_unsupported(key: &str, base: &str) -> Option<&'static str> {
    if base != "alpine" {
        return None;
    }
    match key {
        "oci8" | "pdo_oci" => Some(
            "Oracle Instant Client 仅提供 glibc 版本，alpine(musl) 不可用；请改用 debian 基础镜像",
        ),
        "ioncube_loader" | "sg16" => Some("商业 loader 仅提供 glibc 版本，alpine(musl) 不可用"),
        _ => None,
    }
}

/// 按 `(version, base_image)` 计算扩展可用状态。UI 与后端校验共用这一处。
pub fn extension_support(
    def: &'static PhpExtensionDef,
    version: &str,
    base_image: &str,
) -> ExtSupport {
    if let Some(reason) = base_unsupported(def.key, base_image) {
        return ExtSupport::Unsupported(reason.to_string());
    }
    if let Some(since) = def.since {
        if !version_at_least(version, since) {
            return ExtSupport::Unsupported(format!(
                "PHP {version} 未提供 {}；自 PHP {since} 起可用",
                def.key
            ));
        }
    }
    if let Some(until) = def.core_until {
        if version_at_least(version, until) {
            let since = def.pecl_only_since.unwrap_or(until);
            return ExtSupport::Unsupported(format!(
                "PHP {since} 起 {} 已从核心移除并转入 PECL，暂未开放一键安装；如需使用请用 PECL 按名字安装",
                def.key
            ));
        }
    }
    if def.builtin {
        return ExtSupport::Ok;
    }
    if def.deps.is_empty() {
        return ExtSupport::Ok;
    }
    // alpine 需要 apk 依赖；debian 交给 mlocati 用 apt 处理，不在这里列包名。
    if base_image == "alpine" {
        return ExtSupport::NeedsDeps(def.deps.iter().map(|s| s.to_string()).collect());
    }
    ExtSupport::Ok
}

/// 后端二次校验用的错误分类：`EXT_NOT_IN_VERSION` / `EXT_BASE_IMAGE_UNSUPPORTED`。
pub fn extension_block_reason(
    def: &'static PhpExtensionDef,
    version: &str,
    base_image: &str,
) -> Option<(&'static str, String)> {
    if let Some(reason) = base_unsupported(def.key, base_image) {
        return Some(("EXT_BASE_IMAGE_UNSUPPORTED", reason.to_string()));
    }
    match extension_support(def, version, base_image) {
        ExtSupport::Unsupported(reason) => Some(("EXT_NOT_IN_VERSION", reason)),
        _ => None,
    }
}

/// 建环境时预选扩展的二次校验：与抽屉安装共用同一份版本/基座矩阵。
/// 返回 `Err((code, reason))` 时直接拒绝创建，避免绕过 UI 灰显塞入不可用扩展。
pub fn validate_selection(
    version: &str,
    image: &str,
    exts: &[String],
) -> Result<(), (&'static str, String)> {
    let base = base_image_of(image);
    for token in exts {
        if let Some(def) = php_extension(token) {
            if let Some((code, reason)) = extension_block_reason(def, version, base) {
                return Err((code, reason));
            }
        }
    }
    Ok(())
}

/// PECL/编译失败输出 → 错误码。只识别「包/版本不存在、下载失败、与 PHP 不兼容」，
/// 其余失败保留原始报错，不做过度归类。
pub fn pecl_failure_code(output: &str) -> Option<&'static str> {
    let o = output.to_ascii_lowercase();
    let not_ready = o.contains("no releases available")
        || o.contains("failed to download")
        || o.contains("could not find package")
        || o.contains("not compatible with php")
        || (o.contains("package") && o.contains("not found"));
    not_ready.then_some("EXT_PECL_NOT_READY")
}

/// 某个版本 + 基座**可用**的扩展清单。
///
/// 不可用项不再进入展示层（不灰显、不占位）；原因只通过
/// [`extension_block_reason`] / [`extension_support`] 在后端报错时给出。
pub fn extensions_for(version: &str, base_image: &str) -> Vec<ExtensionEntry> {
    PHP_EXTENSIONS
        .iter()
        .filter_map(|def| {
            let support = extension_support(def, version, base_image);
            match support {
                ExtSupport::Unsupported(_) => None,
                _ => Some(ExtensionEntry { def, support }),
            }
        })
        .collect()
}

/// 编译较重、耗时明显的扩展（确认弹窗据此提示预计耗时）。
pub fn extension_is_heavy(key: &str) -> bool {
    matches!(
        key,
        "memcached"
            | "imagick"
            | "intl"
            | "ldap"
            | "snmp"
            | "tidy"
            | "rdkafka"
            | "grpc"
            | "swoole"
            | "mongodb"
            | "amqp"
            | "oci8"
            | "pdo_oci"
    ) || key.starts_with("pecl:")
}

/// 重项预计耗时文案；轻量项返回空串。
pub fn extension_estimated_time(key: &str) -> &'static str {
    if extension_is_heavy(key) {
        "预计 2–5 分钟（需编译）"
    } else {
        ""
    }
}

pub fn default_extensions() -> Vec<String> {
    PHP_EXTENSIONS
        .iter()
        .filter(|e| e.default_on)
        .map(|e| e.key.to_string())
        .collect()
}

/// PECL 自定义扩展在库里存成 `pecl:<name>[@version]`，与目录 key 共存。
pub fn pecl_token(name: &str, version: &str) -> String {
    let name = name.trim();
    let version = version.trim();
    if version.is_empty() {
        format!("pecl:{name}")
    } else {
        format!("pecl:{name}@{version}")
    }
}

/// 解析 `pecl:<name>[@version]`；非法名称返回 None（只允许小写字母、数字、下划线）。
pub fn parse_pecl_token(token: &str) -> Option<(String, String)> {
    let rest = token.strip_prefix("pecl:")?;
    let (name, version) = match rest.split_once('@') {
        Some((n, v)) => (n, v),
        None => (rest, ""),
    };
    if name.is_empty()
        || name.len() > 64
        || !name
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
    {
        return None;
    }
    if !version.is_empty()
        && !version
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))
    {
        return None;
    }
    Some((name.to_string(), version.to_string()))
}

/// 任意扩展 token（目录 key 或 pecl token）→ 安装脚本。
pub fn extension_install_script(token: &str) -> Option<String> {
    if let Some(def) = php_extension(token) {
        return Some(def.install_script()).filter(|s| !s.is_empty());
    }
    let (name, version) = parse_pecl_token(token)?;
    let pkg = if version.is_empty() {
        name.clone()
    } else {
        format!("{name}-{version}")
    };
    // PECL 自定义扩展：同样优先本地 mlocati（依赖解析 + 清理），失败保留真实 stderr；
    // 本地副本缺失/不可用或主路径执行失败时回退 `pecl install`
    // （PTY 下用 `yes ''` 防提问挂起；MAKE 并行缩短编译）。回退路径的构建工具
    // 同样在容器内按 apk/apt-get 分支安装，不写死 Alpine 路径。
    let build_tools: Vec<String> = ["autoconf", "g++", "make", "pkgconf", "re2c"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    Some(fallback_script(
        &pkg,
        &format!(
            "{} && export MAKE=\"make -j$(nproc)\" && yes '' | pecl install {pkg} && docker-php-ext-enable {name} && {}",
            legacy_deps_branch(&build_tools, &[]),
            legacy_cleanup_suffix()
        ),
    ))
}

/// 展示名：目录 key 取 label，PECL token 取 `PECL <name>`。
pub fn extension_label(token: &str) -> String {
    if let Some(def) = php_extension(token) {
        return def.label.to_string();
    }
    match parse_pecl_token(token) {
        Some((name, version)) if !version.is_empty() => format!("PECL {name} {version}"),
        Some((name, _)) => format!("PECL {name}"),
        None => token.to_string(),
    }
}

/// 接受客户端提交的扩展 token：目录项按目录顺序，PECL token 去重后追加。
pub fn normalize_extensions(raw: &[String]) -> Vec<String> {
    let mut catalog = Vec::new();
    let mut pecl: Vec<String> = Vec::new();
    for token in raw {
        let token = token.trim();
        if let Some(def) = php_extension(token) {
            if !catalog.iter().any(|k: &String| k == def.key) {
                catalog.push(def.key.to_string());
            }
            continue;
        }
        if let Some((name, version)) = parse_pecl_token(token) {
            let token = pecl_token(&name, &version);
            if !pecl.iter().any(|k| k == &token) {
                pecl.push(token);
            }
        }
    }
    let mut out: Vec<String> = PHP_EXTENSIONS
        .iter()
        .filter(|e| catalog.iter().any(|k| k == e.key))
        .map(|e| e.key.to_string())
        .collect();
    out.extend(pecl);
    out
}

/// 逗号分隔串 → 规范化列表（兼容空串）。
pub fn split_extensions(raw: &str) -> Vec<String> {
    let items: Vec<String> = raw
        .split(',')
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(ToString::to_string)
        .collect();
    normalize_extensions(&items)
}

pub fn join_extensions(list: &[String]) -> String {
    normalize_extensions(list).join(",")
}

/// 卸载脚本：官方镜像只有 `docker-php-ext-enable`，**没有** `docker-php-ext-disable`
/// （实测 exit 127 `not found`）。启用时写入的 ini 在 `/usr/local/etc/php/conf.d/`，
/// 删掉 `docker-php-ext-<name>.ini` 即可让容器重启后不再加载该扩展。
///
/// 但只删 ini 会把 PECL 注册表项与 `.so` 留下：再次安装时 `install-php-extensions`
/// 会因 `pecl/<name> is already installed and is the same as the released version`
/// 直接失败（实测 redis 卸载后重装即如此）。因此还要：已被 pecl 登记则
/// `pecl uninstall`（它同时清注册表与文件），再兜底删扩展目录里的 `.so`
/// （`docker-php-ext-install` 编译的扩展不经 pecl）。
pub fn disable_script(key: &str) -> Option<String> {
    let name = if let Some(def) = php_extension(key) {
        def.key.to_string()
    } else {
        parse_pecl_token(key)?.0
    };
    Some(format!(
        "rm -f /usr/local/etc/php/conf.d/docker-php-ext-{name}.ini\n\
         if pecl list 2>/dev/null | awk 'NR>3 {{print $1}}' | grep -qx '{name}'; then\n\
         \tpecl uninstall {name} >/dev/null 2>&1 || true\n\
         fi\n\
         rm -f \"$(php-config --extension-dir)/{name}.so\"\n\
         echo '[skiff] 已停用扩展 {name}（ini/注册表/.so 均已清理）'"
    ))
}
