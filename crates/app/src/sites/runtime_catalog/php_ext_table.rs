//! PHP 扩展清单：表构造辅助与内置条目。

use super::*;

const fn builtin(
    key: &'static str,
    label: &'static str,
    category: &'static str,
    default_on: bool,
    description: &'static str,
) -> PhpExtensionDef {
    PhpExtensionDef {
        key,
        label,
        category,
        source: ExtSource::Builtin,
        builtin: true,
        default_on,
        description,
        deps: &[],
        runtime_deps: &[],
        pecl_package: None,
        configure: None,
        hot: false,
        since: None,
        core_until: None,
        pecl_only_since: None,
    }
}

const fn build(
    key: &'static str,
    label: &'static str,
    category: &'static str,
    default_on: bool,
    description: &'static str,
) -> PhpExtensionDef {
    PhpExtensionDef {
        key,
        label,
        category,
        source: ExtSource::Build,
        builtin: false,
        default_on,
        description,
        deps: &[],
        runtime_deps: &[],
        pecl_package: None,
        configure: None,
        hot: true,
        since: None,
        core_until: None,
        pecl_only_since: None,
    }
}

/// PHP 扩展目录（单一来源）。覆盖官方镜像 `docker-php-ext-install` 的常用全集，
/// 并为每个需要本地库的扩展标注编译依赖；PECL 项按包名热装。
pub const PHP_EXTENSIONS: &[PhpExtensionDef] = &[
    // ---- 数据库 ----
    PhpExtensionDef {
        deps: &[],
        ..build(
            "pdo_mysql",
            "PDO MySQL",
            CATEGORY_DB,
            true,
            "PDO 的 MySQL 驱动",
        )
    },
    build("mysqli", "MySQLi", CATEGORY_DB, false, "MySQL 原生扩展"),
    PhpExtensionDef {
        deps: &["postgresql-dev"],
        runtime_deps: &["libpq"],
        ..build(
            "pdo_pgsql",
            "PDO PostgreSQL",
            CATEGORY_DB,
            false,
            "PDO 的 PostgreSQL 驱动",
        )
    },
    PhpExtensionDef {
        deps: &["postgresql-dev"],
        runtime_deps: &["libpq"],
        ..build(
            "pgsql",
            "PostgreSQL",
            CATEGORY_DB,
            false,
            "PostgreSQL 原生扩展",
        )
    },
    // 官方 php 镜像默认编译并启用 sqlite3 / pdo_sqlite（无需再编译）。
    PhpExtensionDef {
        builtin: true,
        source: ExtSource::Builtin,
        ..build(
            "pdo_sqlite",
            "PDO SQLite",
            CATEGORY_DB,
            false,
            "PDO 的 SQLite 驱动，镜像内置",
        )
    },
    PhpExtensionDef {
        builtin: true,
        source: ExtSource::Builtin,
        ..build(
            "sqlite3",
            "SQLite3",
            CATEGORY_DB,
            false,
            "SQLite3 原生扩展，镜像内置",
        )
    },
    PhpExtensionDef {
        deps: &["unixodbc-dev"],
        runtime_deps: &["unixodbc"],
        ..build(
            "pdo_odbc",
            "PDO ODBC",
            CATEGORY_DB,
            false,
            "PDO 的 ODBC 驱动",
        )
    },
    PhpExtensionDef {
        pecl_package: Some("oci8"),
        ..build(
            "oci8",
            "OCI8",
            CATEGORY_DB,
            false,
            "Oracle 数据库驱动（PECL）",
        )
    },
    PhpExtensionDef {
        pecl_package: Some("pdo_oci"),
        ..build(
            "pdo_oci",
            "PDO OCI",
            CATEGORY_DB,
            false,
            "PDO 的 Oracle 驱动（PECL）",
        )
    },
    // ---- 图片 ----
    PhpExtensionDef {
        deps: &["libpng-dev", "libjpeg-turbo-dev", "freetype-dev"],
        runtime_deps: &["libpng", "libjpeg-turbo", "freetype"],
        configure: Some("gd --with-freetype --with-jpeg"),
        ..build(
            "gd",
            "GD",
            CATEGORY_IMAGE,
            false,
            "图像处理（libpng / freetype / jpeg）",
        )
    },
    build(
        "exif",
        "EXIF",
        CATEGORY_IMAGE,
        false,
        "读取图片 EXIF 元数据",
    ),
    PhpExtensionDef {
        deps: &[
            "imagemagick-dev",
            "autoconf",
            "g++",
            "make",
            "pkgconf",
            "re2c",
        ],
        runtime_deps: &["imagemagick-libs"],
        pecl_package: Some("imagick"),
        ..build(
            "imagick",
            "ImageMagick",
            CATEGORY_IMAGE,
            false,
            "PECL ImageMagick 图像处理",
        )
    },
    // ---- 加密 ----
    builtin(
        "openssl",
        "OpenSSL",
        CATEGORY_CRYPTO,
        true,
        "TLS/加密，镜像内置",
    ),
    PhpExtensionDef {
        builtin: true,
        source: ExtSource::Builtin,
        ..build(
            "sodium",
            "Sodium",
            CATEGORY_CRYPTO,
            false,
            "现代加密库 libsodium，镜像内置",
        )
    },
    PhpExtensionDef {
        deps: &["gmp-dev"],
        runtime_deps: &["gmp"],
        ..build("gmp", "GMP", CATEGORY_CRYPTO, false, "任意精度整数（GMP）")
    },
    build(
        "hash",
        "Hash",
        CATEGORY_CRYPTO,
        false,
        "哈希框架，镜像通常已内置",
    ),
    // ---- 缓存 ----
    builtin(
        "opcache",
        "OPcache",
        CATEGORY_CACHE,
        true,
        "脚本字节码缓存，镜像内置",
    ),
    PhpExtensionDef {
        deps: &["autoconf", "g++", "make", "pkgconf", "re2c"],
        pecl_package: Some("apcu"),
        ..build(
            "apcu",
            "APCu",
            CATEGORY_CACHE,
            false,
            "PECL 用户态共享内存缓存",
        )
    },
    PhpExtensionDef {
        deps: &["autoconf", "g++", "make", "pkgconf", "re2c"],
        pecl_package: Some("redis"),
        ..build("redis", "Redis", CATEGORY_CACHE, false, "PECL Redis 客户端")
    },
    PhpExtensionDef {
        deps: &[
            "libmemcached-dev",
            "zlib-dev",
            "autoconf",
            "g++",
            "make",
            "pkgconf",
            "re2c",
        ],
        pecl_package: Some("memcached"),
        ..build(
            "memcached",
            "Memcached",
            CATEGORY_CACHE,
            false,
            "PECL Memcached 客户端",
        )
    },
    PhpExtensionDef {
        deps: &["autoconf", "g++", "make", "pkgconf", "re2c"],
        pecl_package: Some("xdebug"),
        ..build(
            "xdebug",
            "Xdebug",
            CATEGORY_CACHE,
            false,
            "PECL 调试与性能分析（仅开发环境）",
        )
    },
    // ---- 其他 ----
    build("bcmath", "BCMath", CATEGORY_OTHER, false, "任意精度数学"),
    PhpExtensionDef {
        deps: &["libzip-dev"],
        runtime_deps: &["libzip"],
        ..build("zip", "Zip", CATEGORY_OTHER, false, "压缩包读写（libzip）")
    },
    PhpExtensionDef {
        deps: &["icu-dev"],
        runtime_deps: &["icu-libs"],
        ..build("intl", "Intl", CATEGORY_OTHER, false, "国际化（ICU）")
    },
    PhpExtensionDef {
        builtin: true,
        source: ExtSource::Builtin,
        ..build(
            "mbstring",
            "Mbstring",
            CATEGORY_OTHER,
            true,
            "多字节字符串，镜像内置",
        )
    },
    builtin(
        "curl",
        "cURL",
        CATEGORY_OTHER,
        true,
        "HTTP 客户端，镜像内置",
    ),
    build(
        "sockets",
        "Sockets",
        CATEGORY_OTHER,
        false,
        "低层 socket 接口",
    ),
    build("soap", "SOAP", CATEGORY_OTHER, false, "SOAP 客户端/服务端"),
    build("ftp", "FTP", CATEGORY_OTHER, false, "FTP 客户端"),
    build("gettext", "Gettext", CATEGORY_OTHER, false, "本地化翻译"),
    PhpExtensionDef {
        deps: &["bzip2-dev"],
        runtime_deps: &["libbz2"],
        ..build("bz2", "Bzip2", CATEGORY_OTHER, false, "bzip2 压缩")
    },
    build("calendar", "Calendar", CATEGORY_OTHER, false, "日历换算"),
    build(
        "pcntl",
        "PCNTL",
        CATEGORY_OTHER,
        false,
        "进程控制（CLI 场景）",
    ),
    build("posix", "POSIX", CATEGORY_OTHER, false, "POSIX 接口"),
    build("shmop", "Shmop", CATEGORY_OTHER, false, "共享内存操作"),
    build(
        "sysvmsg",
        "SysV Msg",
        CATEGORY_OTHER,
        false,
        "SysV 消息队列",
    ),
    build("sysvsem", "SysV Sem", CATEGORY_OTHER, false, "SysV 信号量"),
    build(
        "sysvshm",
        "SysV Shm",
        CATEGORY_OTHER,
        false,
        "SysV 共享内存",
    ),
    build(
        "tokenizer",
        "Tokenizer",
        CATEGORY_OTHER,
        false,
        "PHP 词法分析，通常已内置",
    ),
    build("xml", "XML", CATEGORY_OTHER, false, "XML 解析"),
    build("dom", "DOM", CATEGORY_OTHER, false, "DOM 文档模型"),
    build("simplexml", "SimpleXML", CATEGORY_OTHER, false, "SimpleXML"),
    build("xmlreader", "XMLReader", CATEGORY_OTHER, false, "XMLReader"),
    build("xmlwriter", "XMLWriter", CATEGORY_OTHER, false, "XMLWriter"),
    PhpExtensionDef {
        deps: &["libxslt-dev"],
        runtime_deps: &["libxslt"],
        ..build("xsl", "XSL", CATEGORY_OTHER, false, "XSLT 转换（libxslt）")
    },
    PhpExtensionDef {
        deps: &["openldap-dev"],
        runtime_deps: &["libldap"],
        ..build("ldap", "LDAP", CATEGORY_OTHER, false, "LDAP 目录服务")
    },
    PhpExtensionDef {
        deps: &["net-snmp-dev"],
        runtime_deps: &["net-snmp-libs"],
        ..build("snmp", "SNMP", CATEGORY_OTHER, false, "SNMP 监控")
    },
    PhpExtensionDef {
        deps: &["tidyhtml-dev"],
        runtime_deps: &["tidyhtml-libs"],
        ..build("tidy", "Tidy", CATEGORY_OTHER, false, "HTML 清理与修复")
    },
    PhpExtensionDef {
        core_until: Some("8.4"),
        pecl_only_since: Some("8.4"),
        ..build("imap", "IMAP", CATEGORY_OTHER, false, "IMAP/POP3 邮件")
    },
    PhpExtensionDef {
        core_until: Some("8.4"),
        pecl_only_since: Some("8.4"),
        pecl_package: Some("pspell"),
        ..build("pspell", "Pspell", CATEGORY_OTHER, false, "拼写检查")
    },
];
