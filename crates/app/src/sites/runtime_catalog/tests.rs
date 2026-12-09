//! 运行环境目录的纯函数用例（脚本语法、镜像与版本匹配、扩展选择）。

use super::*;
use crate::sites::DEFAULT_PHP_IMAGE;

/// 前置脚本由 `format!` 拼装，转义写错（`${{…}}` 漏转义、`%{{speed_download}}`
/// 写成 `%{speed_download}`）编译期完全看不出来，只会在容器里炸成「apk 装不上」
/// 这类离奇故障。用 `sh -n` 做纯语法检查，把这类错误挡在 CI。
#[test]
#[cfg(unix)]
fn installer_prelude_is_shell_syntax_clean() {
    let script = installer_prelude();
    assert!(
        script.contains("'%{speed_download} %{size_download}'"),
        "curl 速率/字节占位符被 format! 吃掉"
    );
    assert!(
        script.contains(r#""${SKIFF_SPD%%.*}""#),
        "参数展开被 format! 吃掉"
    );
    assert!(script.contains("/var/cache/apk/.skiff-mirror"));
    assert!(!script.contains("{{"), "format! 转义有残留");

    let out = std::process::Command::new("sh")
        .arg("-n")
        .arg("-c")
        .arg(&script)
        .output()
        .expect("需要 sh 做语法检查");
    assert!(
        out.status.success(),
        "前置脚本语法错误：{}",
        String::from_utf8_lossy(&out.stderr)
    );
}

/// 新建 PHP 环境的软件源选择：候选 key 与完整仓库地址都归一到源根，
/// 固定态文件与读取侧往返一致（否则 UI 会把「固定」显示成「自动」）。
#[test]
fn apk_mirror_normalization_and_round_trip() {
    assert_eq!(normalize_apk_mirror("").unwrap(), "");
    assert_eq!(normalize_apk_mirror(" AUTO ").unwrap(), "");
    let tuna = apk_mirror_def("tuna").unwrap().base;
    assert_eq!(normalize_apk_mirror("TUNA").unwrap(), tuna);
    assert_eq!(
        normalize_apk_mirror("https://mirrors.tuna.tsinghua.edu.cn/alpine/v3.24/main/").unwrap(),
        tuna
    );
    assert_eq!(
        normalize_apk_mirror("https://mirror.corp/alpine/").unwrap(),
        "https://mirror.corp/alpine"
    );
    assert!(normalize_apk_mirror("ftp://mirror.corp/alpine").is_err());

    let body = apk_mirror_fixed_body(tuna).unwrap();
    assert_eq!(body, format!("# skiff-fixed\n{tuna}\n"));
    assert_eq!(parse_apk_mirror_file(&body), (true, tuna.to_string()));
    // 自动探测写入的是整行仓库地址：读取侧按「未固定 + 源根」返回。
    assert_eq!(
        parse_apk_mirror_file(&format!("{tuna}/v3.24/main\n")),
        (false, tuna.to_string())
    );
    assert!(apk_mirror_fixed_body("  ").is_none());
    assert_eq!(apk_mirror_label(tuna), "清华 TUNA");
    assert_eq!(
        apk_mirror_label("https://mirror.corp/alpine"),
        "https://mirror.corp/alpine"
    );
}

#[test]
fn version_catalog_is_dropdown_only() {
    assert!(version_supported(KIND_PHP, "8.5"));
    assert!(version_supported(KIND_PHP, "8.3"));
    assert!(version_supported(KIND_PHP, "8.2"), "8.2 仍在安全维护期");
    assert!(!version_supported(KIND_PHP, "8.1"), "8.1 已 EOL，不进目录");
    assert!(!version_supported(KIND_PHP, "8"));
    assert!(version_supported(KIND_NODE, "26"));
    assert!(version_supported(KIND_NODE, "24"));
    assert!(version_supported(KIND_NODE, "22"));
    assert!(!version_supported(KIND_NODE, "21"));
    // Node 的目录项是单段，补丁号要能归进去（清单里是 `24.22.3` 这种三段号）。
    assert!(version_supported(KIND_NODE, "24.22.3"));
    assert!(!version_supported(KIND_NODE, "21.1"), "大版本不在目录");
    assert!(!version_supported(KIND_NODE, "2"), "不能被 `24` 误收");
    assert!(kind_def("go").is_none(), "Go 未实现，不得进入目录");
    assert!(version_supported(KIND_RUST, "1.99"));
    assert!(version_supported(KIND_RUST, "1.98"));
    assert!(version_supported(KIND_RUST, "1.83"), "保留旧版本可选");
    assert!(version_supported(KIND_RUST, "1.100"), "当前稳定版");
    assert!(!version_supported(KIND_RUST, "1.200"), "大版本不在目录");
    // 补丁号（镜像服务清单给的）按大版本归入目录；畸形写法一律拒。
    assert!(version_supported(KIND_PHP, "8.5.13"));
    assert!(version_supported(KIND_PHP, "8.4.28"));
    assert!(version_supported(KIND_RUST, "1.99.1"));
    assert!(!version_supported(KIND_PHP, "9.0.1"), "大版本不在目录");
    assert!(!version_supported(KIND_PHP, "8.5.13-beta"), "非纯数字版本");
    assert!(!version_supported(KIND_PHP, "8.5.13.1"), "超过三段");
    assert!(kind_def("unknown").is_none());
}

#[test]
fn node_catalog_uses_lts_images() {
    let node = kind_def(KIND_NODE).expect("node 目录必须存在");
    assert_eq!(*node.versions.first().unwrap(), "26");
    assert!(node.versions.len() >= 2, "至少保留一个旧 LTS 可选");
    assert_eq!(
        image_for(KIND_NODE, "24", DEFAULT_PHP_IMAGE, ""),
        "node:24-alpine"
    );
    assert_eq!(default_name(KIND_NODE, "22"), "node-22");
    assert_eq!(version_env_key(KIND_NODE), Some("NODE_VERSION"));
}

#[test]
fn node_and_rust_ports_do_not_overlap() {
    assert_eq!(allocate_port(KIND_NODE, &[]), Some(9200));
    assert_eq!(allocate_port(KIND_NODE, &[9200, 9201]), Some(9202));
    let all: Vec<u16> = NODE_PORT_RANGE.collect();
    assert_eq!(allocate_port(KIND_NODE, &all), None);
    // 两族区间不相交：同一 used 列表不会把 Node 分到 Rust 端口。
    assert_eq!(allocate_port(KIND_RUST, &all), Some(9100));
    assert!(NODE_PORT_RANGE.start() > RUST_PORT_RANGE.end());
    assert_eq!(allocate_port(KIND_PHP, &[]), None, "PHP 走 socket 不占端口");
}

#[test]
fn rust_catalog_starts_with_latest_stable() {
    let rust = kind_def(KIND_RUST).expect("rust 目录必须存在");
    assert_eq!(*rust.versions.first().unwrap(), "1.100");
    assert!(rust.versions.len() >= 3, "至少保留一个旧版本可选");
}

#[test]
fn default_name_follows_version() {
    assert_eq!(default_name(KIND_PHP, "8.5"), "php-8.5");
    assert_eq!(default_name(KIND_RUST, "1.83"), "rust-1.83");
}

#[test]
fn image_names_are_derived() {
    assert_eq!(
        image_for(KIND_PHP, "8.5", DEFAULT_PHP_IMAGE, ""),
        DEFAULT_PHP_IMAGE
    );
    assert_eq!(
        image_for(KIND_PHP, "8.4", DEFAULT_PHP_IMAGE, ""),
        "php:8.4-fpm-alpine"
    );
    assert_eq!(
        image_for(KIND_RUST, "1.99", DEFAULT_PHP_IMAGE, ""),
        "rust:1.99-slim"
    );
    assert_eq!(
        image_for(KIND_RUST, "1.98", DEFAULT_PHP_IMAGE, ""),
        "rust:1.98-slim"
    );
    // 补丁号必须按 tag 拼出固定版本，且与默认版本一样受镜像前缀约束。
    assert_eq!(
        image_for(KIND_PHP, "8.5.13", DEFAULT_PHP_IMAGE, ""),
        "php:8.5.13-fpm-alpine"
    );
    assert_eq!(
        image_for(KIND_PHP, "8.5.13", DEFAULT_PHP_IMAGE, "mirror.example.com"),
        "mirror.example.com/php:8.5.13-fpm-alpine"
    );
    assert_eq!(
        image_for(KIND_PHP, "8.5", DEFAULT_PHP_IMAGE, "mirror.example.com"),
        DEFAULT_PHP_IMAGE,
        "默认版本的镜像名由设置给出（已含前缀），不得二次拼接"
    );
    assert_eq!(
        image_for(KIND_RUST, "1.99", DEFAULT_PHP_IMAGE, "mirror.example.com"),
        "mirror.example.com/rust:1.99-slim"
    );
}

#[test]
fn rust_ports_are_allocated_in_range() {
    assert_eq!(allocate_port(KIND_RUST, &[]), Some(9100));
    assert_eq!(allocate_port(KIND_RUST, &[9100, 9102]), Some(9101));
    let all: Vec<u16> = RUST_PORT_RANGE.collect();
    assert_eq!(allocate_port(KIND_RUST, &all), None);
}

#[test]
fn image_version_env_keys_cover_official_images() {
    assert_eq!(version_env_key(KIND_PHP), Some("PHP_VERSION"));
    // Rust 官方镜像没有稳定的版本 ENV：回退目标版本并标注「版本未读取」。
    assert_eq!(version_env_key(KIND_RUST), None);
}

#[test]
fn builtin_extensions_are_flagged() {
    // 内置扩展随 PHP 编入并默认启用，docker-php-ext-enable/disable 都会因找不到
    // .so 而失败（PHP 8.5 实测 exit 1），安装流程据此跳过脚本。
    for key in ["opcache", "curl", "openssl"] {
        assert!(
            php_extension(key).expect(key).builtin,
            "{key} 应标记为镜像内置"
        );
    }
    for key in ["pdo_mysql", "redis", "gd", "zip", "intl"] {
        assert!(
            !php_extension(key).expect(key).builtin,
            "{key} 需要单独编译，不应标记内置"
        );
    }
}

#[test]
fn catalog_covers_categories_and_is_grouped() {
    for c in [
        CATEGORY_DB,
        CATEGORY_IMAGE,
        CATEGORY_CRYPTO,
        CATEGORY_CACHE,
        CATEGORY_OTHER,
    ] {
        assert!(
            PHP_EXTENSIONS.iter().any(|e| e.category == c),
            "分类 {c} 没有条目"
        );
    }
    // 每个条目的安装脚本必须非空（内置项除外），且启用/停用链路完整。
    for e in PHP_EXTENSIONS {
        if e.builtin {
            assert!(e.install_script().is_empty());
        } else {
            assert!(
                !e.install_script().trim().is_empty(),
                "{} 缺安装脚本",
                e.key
            );
        }
        assert!(disable_script(e.key).is_some());
    }
    // 目录条目数（接近官方镜像可编译全集，且不写死在前端）。
    assert!(PHP_EXTENSIONS.len() >= 35, "扩展目录条目过少");
}

#[test]
fn pecl_scripts_feed_stdin_and_clean_deps() {
    // pecl 在 PTY 下会就编译选项逐个提问；不重定向 stdin 会一直阻塞（实测挂起）。
    for e in PHP_EXTENSIONS {
        let script = e.install_script();
        if script.contains("pecl install") {
            assert!(
                script.contains("yes '' | pecl install"),
                "{}：pecl 必须重定向 stdin，否则 PTY 下无人应答会挂起",
                e.key
            );
            if !e.deps.is_empty() {
                assert!(
                    script.contains("apk del .skiff-build"),
                    "{}：装完应清理依赖",
                    e.key
                );
            }
        }
    }
}

#[test]
fn runtime_libs_are_installed_explicitly_before_cleanup() {
    // 实测：gd 编译成功但 `.so` 启动时报 libpng16.so.16 缺失——`apk del .skiff-build`
    // 把作为虚拟包依赖装进来的运行库一起删了。运行库必须显式安装且排在编译依赖之前。
    for e in PHP_EXTENSIONS.iter().filter(|e| !e.runtime_deps.is_empty()) {
        let script = e.install_script();
        let head = format!("apk add --no-cache {}", e.runtime_deps.join(" "));
        assert!(script.contains(&head), "{}：运行库未显式安装", e.key);
        let head_at = script.find(&head).expect("head");
        let build_at = script
            .find("--virtual .skiff-build")
            .unwrap_or_else(|| panic!("{}：缺编译依赖段", e.key));
        assert!(
            head_at < build_at,
            "{}：运行库必须先于编译依赖显式安装，否则会被一并清理",
            e.key
        );
    }
    let gd = extension_install_script("gd").expect("gd");
    assert!(gd.contains("apk add --no-cache libpng libjpeg-turbo freetype"));
    assert!(gd.contains("apk del .skiff-build"));
}

/// 扩展安装必须在容器内按实际包管理器分支：Debian 镜像没有 `/etc/apk`，
/// 宿主侧按镜像标签猜会在自建镜像上再次踩坑。
#[test]
fn extension_scripts_branch_on_container_package_manager() {
    let gd = extension_install_script("gd").expect("gd");
    assert!(
        gd.contains("if command -v apk >/dev/null 2>&1; then"),
        "{gd}"
    );
    assert!(
        gd.contains("elif command -v apt-get >/dev/null 2>&1; then"),
        "{gd}"
    );
    // apk 包名映射成 Debian 的 -dev 包名；运行库不单独装（随依赖保留）。
    assert!(
        gd.contains(
            "apt-get install -y --no-install-recommends libpng-dev libjpeg62-turbo-dev libfreetype6-dev"
        ),
        "{gd}"
    );
    assert!(
        gd.contains("DEBIAN_FRONTEND=noninteractive apt-get install -y"),
        "{gd}"
    );
    // 清理只在 Alpine 生效：Debian 强删 -dev 会连带运行库。
    assert!(
        gd.contains("if [ \"$skiff_pm\" = apk ]; then apk del .skiff-build; fi"),
        "{gd}"
    );
    // 两家族都不可用时明确失败，而不是盲写 Alpine 路径。
    assert!(gd.contains("既没有 apk 也没有 apt-get"), "{gd}");

    // 自定义 PECL token 走同一分支，且 pkgconf → pkg-config。
    let custom = extension_install_script("pecl:swoole@5.1.2").expect("custom pecl");
    assert!(
        custom.contains(
            "apt-get install -y --no-install-recommends autoconf g++ make pkg-config re2c"
        ),
        "{custom}"
    );
    assert!(
        custom.contains("yes '' | pecl install swoole-5.1.2"),
        "{custom}"
    );
    assert!(custom.contains("--virtual .skiff-build"), "{custom}");
}

#[test]
fn pecl_tokens_roundtrip() {
    assert_eq!(pecl_token("swoole", ""), "pecl:swoole");
    assert_eq!(pecl_token("swoole", "5.1.2"), "pecl:swoole@5.1.2");
    assert_eq!(
        parse_pecl_token("pecl:swoole@5.1.2"),
        Some(("swoole".into(), "5.1.2".into()))
    );
    assert!(parse_pecl_token("pecl:../evil").is_none());
    assert!(parse_pecl_token("pecl:Swoole").is_none());
    let script = extension_install_script("pecl:swoole@5.1.2").expect("script");
    assert!(script.contains("pecl install swoole-5.1.2"));
    assert!(script.contains("docker-php-ext-enable swoole"));
    assert_eq!(extension_label("pecl:swoole@5.1.2"), "PECL swoole 5.1.2");
    assert!(disable_script("pecl:swoole@5.1.2")
        .expect("disable")
        .contains("docker-php-ext-swoole.ini"));
}

#[test]
fn disable_scripts_remove_ini_files() {
    // 官方镜像没有 docker-php-ext-disable（实测 exit 127）；停用只能删 ini。
    for key in ["pdo_mysql", "redis", "gd", "zip", "intl"] {
        let script = disable_script(key).expect(key);
        assert!(
            !script.contains("docker-php-ext-disable"),
            "{key}：官方镜像没有 docker-php-ext-disable"
        );
        assert!(
            script.contains(&format!("/conf.d/docker-php-ext-{key}.ini")),
            "{key}：停用脚本应删除对应 ini"
        );
        // 实测：只删 ini 会留下 pecl 注册表与 .so，重装报 already installed。
        assert!(
            script.contains(&format!("pecl uninstall {key}")),
            "{key}：停用脚本应清理 pecl 注册表"
        );
        assert!(
            script.contains(&format!("/{key}.so")),
            "{key}：停用脚本应清理扩展目录里的 .so"
        );
    }
}

#[test]
fn catalog_keys_are_required() {
    let keys: Vec<&str> = PHP_EXTENSIONS.iter().map(|e| e.key).collect();
    for expected in [
        "opcache",
        "redis",
        "mysqli",
        "pdo_mysql",
        "gd",
        "zip",
        "bcmath",
        "curl",
        "intl",
    ] {
        assert!(keys.contains(&expected), "缺少扩展 {expected}");
    }
}

#[test]
fn normalize_dedupes_and_orders_by_catalog() {
    let raw = vec![
        "gd".to_string(),
        "opcache".to_string(),
        "gd".to_string(),
        "bogus".to_string(),
        "pecl:swoole".to_string(),
        "pecl:swoole".to_string(),
    ];
    assert_eq!(
        normalize_extensions(&raw),
        vec!["gd", "opcache", "pecl:swoole"]
    );
    assert_eq!(split_extensions("gd, opcache,,"), vec!["gd", "opcache"]);
    assert_eq!(
        join_extensions(&["gd".into(), "opcache".into()]),
        "gd,opcache"
    );
    // 非法 PECL token 丢弃。
    assert_eq!(split_extensions("gd, pecl:../x"), vec!["gd"]);
}

#[test]
fn builtin_covers_image_compiled_set_without_extra_deps() {
    // 官方 php:*-fpm-alpine 已编译并启用这些扩展；重复编译/启用既浪费也可能报错。
    for key in [
        "opcache",
        "curl",
        "openssl",
        "mbstring",
        "sodium",
        "sqlite3",
        "pdo_sqlite",
    ] {
        let def = php_extension(key).expect(key);
        assert!(def.builtin, "{key} 应标记为镜像内置");
        assert!(def.deps.is_empty(), "{key} 内置项不应再列编译依赖");
        assert!(
            def.install_script().is_empty(),
            "{key} 内置项不应产生安装步骤"
        );
    }
    // mbstring 曾错误依赖 oniguruma-dev，会触发多余 apk 安装与编译。
    assert!(!php_extension("mbstring")
        .expect("mbstring")
        .deps
        .contains(&"oniguruma-dev"));
}

#[test]
fn extension_support_matrix_filters_by_version_and_base() {
    let find = |version: &str, base: &str, key: &str| {
        extensions_for(version, base)
            .into_iter()
            .find(|e| e.def.key == key)
            .expect(key)
            .support
    };
    let support = |version: &str, base: &str, key: &str| {
        let def = php_extension(key).expect(key);
        extension_support(def, version, base)
    };
    // 8.3 核心仍提供 imap；8.4 起移入 PECL：展示层直接不出现。
    assert_eq!(find("8.3", "alpine", "imap"), ExtSupport::Ok);
    for v in ["8.4", "8.5", "8.5.12"] {
        assert!(
            matches!(support(v, "alpine", "imap"), ExtSupport::Unsupported(_)),
            "PHP {v} 的 imap 应不可用"
        );
        assert!(
            extensions_for(v, "alpine")
                .iter()
                .all(|e| e.def.key != "imap"),
            "PHP {v} 的不可用 imap 不应出现在展示清单"
        );
    }
    // Oracle Instant Client 只有 glibc 版：alpine 不可用、展示层不出现；debian 可用。
    for key in ["oci8", "pdo_oci"] {
        assert!(matches!(
            support("8.5", "alpine", key),
            ExtSupport::Unsupported(_)
        ));
        assert!(
            extensions_for("8.5", "alpine")
                .iter()
                .all(|e| e.def.key != key),
            "alpine 的 {key} 不应出现在展示清单"
        );
        assert_eq!(find("8.5", "debian", key), ExtSupport::Ok);
    }
    // 依赖差异：alpine 提示临时依赖，debian 交给 mlocati 用 apt 解析。
    assert!(matches!(
        find("8.5", "alpine", "gd"),
        ExtSupport::NeedsDeps(_)
    ));
    assert_eq!(find("8.5", "debian", "gd"), ExtSupport::Ok);
    // 后端校验错误码：版本移除 → EXT_NOT_IN_VERSION；alpine OCI → 基座不支持。
    let imap = php_extension("imap").expect("imap");
    assert_eq!(
        extension_block_reason(imap, "8.5", "alpine")
            .expect("blocked")
            .0,
        "EXT_NOT_IN_VERSION"
    );
    let oci = php_extension("oci8").expect("oci8");
    assert_eq!(
        extension_block_reason(oci, "8.5", "alpine")
            .expect("blocked")
            .0,
        "EXT_BASE_IMAGE_UNSUPPORTED"
    );
    assert!(extension_block_reason(oci, "8.5", "debian").is_none());
    // 三版本 × 两基座：展示清单只含可用项（不含任何 Unsupported）。
    // 8.3/debian 恰好全部可用，因此不强制「少于完整目录」，只校验过滤正确性。
    for v in ["8.3", "8.4", "8.5"] {
        for b in ["alpine", "debian"] {
            let visible = extensions_for(v, b);
            println!(
                "visible {v}/{b}: {} / {}",
                visible.len(),
                PHP_EXTENSIONS.len()
            );
            assert!(!visible.is_empty(), "{v}/{b} 不应为空");
            assert!(
                visible
                    .iter()
                    .all(|e| !matches!(e.support, ExtSupport::Unsupported(_))),
                "{v}/{b} 展示清单不应包含不可用项"
            );
        }
    }
    // 8.4/8.5 有核心移除项（imap/pspell），两基座都应出现过滤。
    for v in ["8.4", "8.5"] {
        for b in ["alpine", "debian"] {
            assert!(
                extensions_for(v, b).len() < PHP_EXTENSIONS.len(),
                "{v}/{b} 应过滤掉不可用项"
            );
        }
    }
}

#[test]
fn extension_installer_is_vendored_and_local_first() {
    // 随包资产本体：固定版本脚本，来源/版本/sha256 都记录在常量里。
    assert!(
        PHP_EXTENSION_INSTALLER.starts_with("#!/bin/sh"),
        "随包脚本应以 shebang 开头"
    );
    assert!(PHP_EXTENSION_INSTALLER.contains("IPE_VERSION"));
    // 必须是正式 release：脚本头写死具体版本，而非 master（master 会 sleep 10）。
    assert!(
        PHP_EXTENSION_INSTALLER.contains(&format!("IPE_VERSION={PHP_EXTENSION_INSTALLER_VERSION}")),
        "随包脚本应为正式 release 的 IPE_VERSION"
    );
    assert!(!PHP_EXTENSION_INSTALLER.contains("IPE_VERSION=master"));
    assert_eq!(PHP_EXTENSION_INSTALLER_SHA256.len(), 64);
    assert!(PHP_EXTENSION_INSTALLER_URL.contains(PHP_EXTENSION_INSTALLER_VERSION));
    assert!(PHP_EXTENSION_INSTALLER_CONTAINER.starts_with("/www/skiff/tools/"));
    // 安装脚本默认走本地副本，本地缺失/版本不符才回退固定版本下载。
    let script = php_extension("redis").expect("redis").install_script();
    assert!(script.contains("SKIFF_LOCAL_IPE"), "{script}");
    assert!(script.contains("使用本地副本 $SKIFF_LOCAL_IPE"), "{script}");
    assert!(script.contains("本地扩展安装器缺失"), "{script}");
    assert!(script.contains("本地扩展安装器版本不符"), "{script}");
    assert!(script.contains(PHP_EXTENSION_INSTALLER_URL), "{script}");
    // 执行安装器时 CI=true，避免任何 master 脚本进入 sleep 分支。
    assert!(
        script.contains("CI=true install-php-extensions"),
        "{script}"
    );
    // 主路径执行失败也要回退（判据不是只有 command -v）。
    assert!(script.contains("主路径失败"), "{script}");
    assert!(script.contains("已回退手写依赖表"), "{script}");
    assert!(script.contains("回退路径也失败"), "{script}");
    // 不再出现「latest」随缘下载。
    assert!(!script.contains("/latest/"), "{script}");
    let pecl = extension_install_script("pecl:swoole").expect("pecl script");
    assert!(pecl.contains("使用本地副本"), "{pecl}");
    assert!(pecl.contains("MAKE=\"make -j$(nproc)\""), "{pecl}");
    assert!(!pecl.contains("/latest/"), "{pecl}");
}

#[test]
fn batch_scripts_single_exec_and_union_deps() {
    let keys = vec![
        "pdo_pgsql".to_string(),
        "gd".to_string(),
        "redis".to_string(),
    ];
    let batch = batch_install_script(&keys).expect("batch");
    // 一次把多个包名交给安装器。
    assert!(
        batch.contains("install-php-extensions pdo_pgsql gd redis"),
        "{batch}"
    );
    // 回退 union 依赖只装一次、末尾只清理一次。
    assert_eq!(batch.matches(".skiff-build").count(), 2, "{batch}");
    assert!(batch.contains("libpq"), "{batch}");
    assert!(batch.contains("回退安装"), "{batch}");
    assert!(batch.contains("MAKE=\"make -j$(nproc)\""), "{batch}");
    assert_eq!(batch.matches("主路径失败").count(), 1, "{batch}");
    // 内置项不进批量脚本。
    let builtin_keys = vec!["opcache".to_string()];
    assert!(batch_install_script(&builtin_keys).is_none());
    // 卸载合并为一次脚本，带分段标记。
    let rm = batch_disable_script(&["redis".to_string(), "gd".to_string()]).expect("rm");
    assert!(
        rm.contains("停用 Redis") || rm.contains("停用 redis"),
        "{rm}"
    );
    assert_eq!(
        rm.matches("rm -f /usr/local/etc/php/conf.d/").count(),
        2,
        "{rm}"
    );
}

#[test]
fn heavy_extensions_are_flagged_for_confirmation() {
    for key in ["intl", "imagick", "memcached", "ldap"] {
        assert!(extension_is_heavy(key), "{key} 应标记为重项");
        assert!(!extension_estimated_time(key).is_empty());
    }
    assert!(!extension_is_heavy("redis"));
    assert!(extension_estimated_time("redis").is_empty());
    assert!(extension_is_heavy("pecl:swoole"));
}

#[test]
fn selection_validation_rejects_unsupported_extensions() {
    // 建环境表单可被直接构造 POST 绕过 UI 灰显，后端必须按同一矩阵拒绝。
    let sel = |v: &str, keys: &[&str]| {
        let exts: Vec<String> = keys.iter().map(|s| s.to_string()).collect();
        validate_selection(v, &format!("php:{v}-fpm-alpine"), &exts)
            .err()
            .map(|(code, _)| code)
    };
    assert_eq!(sel("8.4", &["imap"]), Some("EXT_NOT_IN_VERSION"));
    assert_eq!(sel("8.4", &["pspell"]), Some("EXT_NOT_IN_VERSION"));
    assert_eq!(sel("8.5", &["imap"]), Some("EXT_NOT_IN_VERSION"));
    assert!(sel("8.3", &["imap", "pspell"]).is_none());
    assert!(sel("8.5", &["gd", "redis"]).is_none());
}

#[test]
fn legacy_dependency_names_are_package_names() {
    // 旧表里的 `ldap-dev` / `tidy` / `snmp` 都不是 apk 包名，会导致兜底路径失败。
    assert_eq!(php_extension("ldap").expect("ldap").deps, &["openldap-dev"]);
    assert_eq!(php_extension("tidy").expect("tidy").deps, &["tidyhtml-dev"]);
    assert_eq!(php_extension("snmp").expect("snmp").deps, &["net-snmp-dev"]);
}

#[test]
fn installer_prelude_enables_apk_package_cache() {
    // apk-tools 3 默认只缓存索引、不缓存 `.apk`；只挂载 `/var/cache/apk`
    // 会出现「目录有文件但二装不命中包」的假优化。必须显式打开 cache-packages。
    let script = php_extension("redis").expect("redis").install_script();
    assert!(script.contains("cache-packages yes"), "{script}");
    // 但这段只对 Alpine 成立：Debian 镜像没有 /etc/apk，必须在 apk 判家族的
    // 守卫内，否则 `set -e` 下会在写配置这一步直接失败。
    let guard = script
        .find("if command -v apk >/dev/null 2>&1; then")
        .expect("缺 apk 守卫生");
    let apk_cfg = script.find("/etc/apk/config").expect("缺 /etc/apk/config");
    let after_guard = script.find("SKIFF_LOCAL_IPE=").expect("缺安装器本地副本段");
    assert!(
        guard < apk_cfg,
        "写 /etc/apk/config 必须在 apk 守卫内（先判 command -v apk）"
    );
    assert!(
        script[guard..after_guard].contains("printf 'cache-packages yes"),
        "cache-packages 必须落在守卫内"
    );
    // 安装器收尾默认 `rm -rf /var/cache/apk/*`，保留缓存才能跨安装复用。
    assert!(script.contains("IPE_KEEP_SYSPKG_CACHE=1"), "{script}");
}

#[test]
fn install_scripts_prefer_mlocati_and_keep_real_stderr() {
    let script = php_extension("redis").expect("redis").install_script();
    assert!(script.contains("install-php-extensions"), "{script}");
    assert!(script.contains("install-php-extensions redis"), "{script}");
    // 失败要能回传真实报错：**安装器执行**那行不能把 stderr 丢掉。
    // 探测与缓存类命令的 `2>/dev/null` 是预期内的（失败即回落，不该污染日志），
    // 所以只钉安装器调用行，不做「全脚本禁止重定向」的一刀切。
    for line in script.lines() {
        assert!(
            !(line.contains("install-php-extensions") && line.contains("2>/dev/null")),
            "安装器执行不得丢弃 stderr：{line}"
        );
    }
}

#[test]
fn pecl_failures_are_classified_without_hiding_output() {
    assert_eq!(
        pecl_failure_code("ERROR: No releases available for package \"pecl/foo\""),
        Some("EXT_PECL_NOT_READY")
    );
    assert_eq!(
        pecl_failure_code("failed to download pecl/bar within preferred state"),
        Some("EXT_PECL_NOT_READY")
    );
    assert_eq!(pecl_failure_code("make: *** No targets specified"), None);
}
