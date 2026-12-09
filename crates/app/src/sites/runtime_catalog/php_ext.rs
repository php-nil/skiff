//! PHP 扩展模型：来源、定义、依赖推导与随包安装器。

use super::*;

/// 扩展来源：镜像内置 / PHP 源码内置（docker-php-ext-install）/ PECL。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ExtSource {
    Builtin,
    Build,
    Pecl,
}

/// PHP 扩展定义：勾选界面、安装脚本、卸载与分类都复用这一处。
#[derive(Debug, Clone, Copy)]
pub struct PhpExtensionDef {
    pub key: &'static str,
    pub label: &'static str,
    /// 分类：数据库 / 图片 / 加密 / 缓存 / 其他。前端只按这里的值分组。
    pub category: &'static str,
    pub source: ExtSource,
    /// 镜像自带并默认启用（opcache / curl 等），安装流程据此跳过脚本。
    pub builtin: bool,
    /// 新环境默认勾选。
    pub default_on: bool,
    pub description: &'static str,
    /// 编译前需要临时安装的 apk 包（装完 `apk del` 清理）。
    pub deps: &'static [&'static str],
    /// 编译依赖被清理后仍需保留的运行库：显式安装，避免 `.so` 加载时缺库。
    pub runtime_deps: &'static [&'static str],
    /// PECL 包名；源码内置扩展为 None。
    pub pecl_package: Option<&'static str>,
    /// `docker-php-ext-configure` 的参数（如 `gd --with-freetype --with-jpeg`）。
    pub configure: Option<&'static str>,
    /// 是否支持在运行中的容器内热装（安装后重启容器生效，无需重建）。
    pub hot: bool,
    /// 从该 PHP 版本起由核心提供（含 8.5 新增扩展）。
    pub since: Option<&'static str>,
    /// 该 PHP 版本起核心不再提供（不含）；配合 `pecl_only_since` 表达迁移。
    pub core_until: Option<&'static str>,
    /// 从该版本起只能通过 PECL 安装（目前 UI 灰显并提示原因）。
    pub pecl_only_since: Option<&'static str>,
}

impl PhpExtensionDef {
    /// 只编译并启用本扩展（不含 apk 依赖安装/清理），供单项与批量 legacy 路径复用。
    pub(crate) fn legacy_compile_command(&self) -> String {
        if let Some(pkg) = self.pecl_package {
            // pecl 在 PTY 下会逐项提问；不重定向 stdin 会阻塞（实测挂起）。
            // MAKE 交给并行 make，缩短 PECL 源码编译时间。
            format!(
                "export MAKE=\"make -j$(nproc)\"; yes '' | pecl install {pkg} && docker-php-ext-enable {}",
                self.key
            )
        } else {
            let mut out = String::new();
            if let Some(cfg) = self.configure {
                out.push_str("docker-php-ext-configure ");
                out.push_str(cfg);
                out.push_str(" && ");
            }
            out.push_str("docker-php-ext-install -j\"$(nproc)\" ");
            out.push_str(self.key);
            out.push_str(" && docker-php-ext-enable ");
            out.push_str(self.key);
            out
        }
    }
}

/// apk 包名 → Debian 构建依赖包名。
///
/// 只在容器内确认是 apt 系时才用到；未列出的名字按同名处理（`autoconf` / `g++` /
/// `make` / `re2c` 等构建工具两家族同名）。Debian 只装 `-dev` 包——运行库会作为
/// 依赖被带上并保留，因此不需要 apk 那套「运行库单独装、构建包后清理」的步骤。
fn debian_build_package(apk: &str) -> String {
    match apk {
        "postgresql-dev" => "libpq-dev",
        "unixodbc-dev" => "unixodbc-dev",
        "libpng-dev" => "libpng-dev",
        "libjpeg-turbo-dev" => "libjpeg62-turbo-dev",
        "freetype-dev" => "libfreetype6-dev",
        "imagemagick-dev" => "libmagickwand-dev",
        "gmp-dev" => "libgmp-dev",
        // Alpine 的 pkgconf 在 Debian 叫 pkg-config。
        "pkgconf" => "pkg-config",
        "libzip-dev" => "libzip-dev",
        "icu-dev" => "libicu-dev",
        "bzip2-dev" => "libbz2-dev",
        "libxslt-dev" => "libxslt1-dev",
        "openldap-dev" => "libldap2-dev",
        "net-snmp-dev" => "libsnmp-dev",
        "tidyhtml-dev" => "libtidy-dev",
        other => other,
    }
    .to_string()
}

/// 生成「在容器内按实际存在的包管理器安装编译依赖」的 shell 片段。
///
/// 判据只看容器里有没有 `apk` / `apt-get`，不看镜像标签：宿主侧无法可靠知道
/// 自建镜像或换了基础镜像的实例用哪套包管理器。Alpine 保持原策略（运行库单独
/// 装、构建包用 `.skiff-build` 虚拟包并在编译后清理）；Debian 只装映射后的
/// `-dev` 包，不碰任何 `/etc/apk/*` 路径。两者都没有时明确报错退出。
pub(crate) fn legacy_deps_branch(build: &[String], runtime: &[String]) -> String {
    let mut alpine: Vec<String> = Vec::new();
    if !runtime.is_empty() {
        alpine.push(format!("apk add --no-cache {}", runtime.join(" ")));
    }
    if !build.is_empty() {
        alpine.push(format!(
            "apk add --no-cache --virtual .skiff-build {}",
            build.join(" ")
        ));
    }
    let alpine = if alpine.is_empty() {
        "true".to_string()
    } else {
        alpine.join(" && ")
    };
    let debian_pkgs: Vec<String> = build.iter().map(|p| debian_build_package(p)).collect();
    let debian = if debian_pkgs.is_empty() {
        "true".to_string()
    } else {
        format!(
            "apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends {}",
            debian_pkgs.join(" ")
        )
    };
    format!(
        "skiff_pm=other\n\
         if command -v apk >/dev/null 2>&1; then\n\
         \tskiff_pm=apk\n\
         \t{alpine}\n\
         elif command -v apt-get >/dev/null 2>&1; then\n\
         \tskiff_pm=apt\n\
         \t{debian}\n\
         else\n\
         \techo \"[skiff] 容器内既没有 apk 也没有 apt-get，无法安装扩展编译依赖\" >&2\n\
         \texit 3\n\
         fi"
    )
}

/// `.skiff-build` 只有 Alpine 虚拟包语义：Debian 的 `-dev` 包保留即可，
/// 强删会连带运行库并让已编译的 `.so` 缺库。
pub(crate) fn legacy_cleanup_suffix() -> &'static str {
    "if [ \"$skiff_pm\" = apk ]; then apk del .skiff-build; fi"
}

impl PhpExtensionDef {
    /// 旧的手写依赖 + `docker-php-ext-install` 路径：仅在 mlocati 主路径失败时兜底。
    fn legacy_install_script(&self) -> String {
        let build: Vec<String> = self.deps.iter().map(|s| s.to_string()).collect();
        let runtime: Vec<String> = self.runtime_deps.iter().map(|s| s.to_string()).collect();
        let mut out = legacy_deps_branch(&build, &runtime);
        out.push_str(" && ");
        out.push_str(&self.legacy_compile_command());
        if !build.is_empty() {
            out.push_str(" && ");
            out.push_str(legacy_cleanup_suffix());
        }
        out
    }

    /// 安装并启用该扩展的 shell 脚本。
    ///
    /// 优先使用随包分发的 mlocati/docker-php-extension-installer（正式 release、
    /// 容器内本地副本 `/www/skiff/tools/install-php-extensions`）：它按 PHP 版本
    /// 与基础镜像解析系统依赖（alpine 用 apk、debian 用 apt），安装后自动清理，
    /// 失败保留真实 stderr。本地副本缺失/版本不符时打印明确错误并回退固定版本
    /// 下载；主路径**执行失败**也会回退到手写依赖表，两段输出都留在任务日志里。
    pub fn install_script(&self) -> String {
        if self.builtin {
            // 官方镜像已编译并默认启用，返回空脚本让调用方直接跳过：
            // 重复 `docker-php-ext-enable` 可能触发重复加载或找不到 .so。
            return String::new();
        }
        let pkg = self.pecl_package.unwrap_or(self.key);
        fallback_script(pkg, &self.legacy_install_script())
    }
}

pub const CATEGORY_DB: &str = "数据库";
pub const CATEGORY_IMAGE: &str = "图片";
pub const CATEGORY_CRYPTO: &str = "加密";
pub const CATEGORY_CACHE: &str = "缓存";
pub const CATEGORY_OTHER: &str = "其他";

// ---------------------------------------------------------------------------
// mlocati/docker-php-extension-installer：固定版本、随包分发
// ---------------------------------------------------------------------------
//
// 运行时不再从 GitHub 拉脚本：安装包携带 `deploy/vendor/install-php-extensions`，
// 内核启动/安装环境时写到 `<web_root>/skiff/tools/`，PHP 容器内固定可见
// `/www/skiff/tools/install-php-extensions`。下面的常量也编进二进制，保证
// Docker 形态（无 install.sh）同样能落盘。

/// 随包脚本的版本号（GitHub release tag）。
pub const PHP_EXTENSION_INSTALLER_VERSION: &str = "2.13.2";
/// 官方来源（记录用；默认路径不访问网络）。
pub const PHP_EXTENSION_INSTALLER_URL: &str =
    "https://github.com/mlocati/docker-php-extension-installer/releases/download/2.13.2/install-php-extensions";
/// 随包脚本的 SHA-256（`deploy/vendor/install-php-extensions`，官方 2.13.2 release 资产）。
pub const PHP_EXTENSION_INSTALLER_SHA256: &str =
    "27fa8d80bd4e22feb9ddcadff1ca40c8f3e8ea942eb2dd8f446ed1afd2f2f0ab";
/// 容器内固定路径（`web_root` 挂载到 `/www`）。
pub const PHP_EXTENSION_INSTALLER_CONTAINER: &str = "/www/skiff/tools/install-php-extensions";
/// 随二进制分发的脚本内容（与 `deploy/vendor/` 同一份资产）。
pub const PHP_EXTENSION_INSTALLER: &str =
    include_str!("../../../../../deploy/vendor/install-php-extensions");
