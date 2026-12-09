//! PHP 扩展安装脚本：安装器前置、回退脚本与批量安装/禁用。

use super::*;

/// 生成安装脚本前缀：优先本地副本并校验版本；缺失/版本不符时打印明确错误并回退
/// 固定版本下载。正式 release 资产的 `IPE_VERSION` 是具体版本号，不会进入
/// `IPE_VERSION=master` 的 `sleep 10` 分支；执行安装器时仍显式 `CI=true` 兜底。
///
/// `IPE_KEEP_SYSPKG_CACHE=1`：安装器默认在收尾时删掉 `/var/cache/apk/*`。
/// 容器把该目录挂到宿主 `<runtime>/cache/apk`，保留缓存后，重建与同机多环境
/// 可复用已下载的依赖包，不再每次重下整套构建依赖。
///
/// apk-tools 3 只在 `/etc/apk/cache` 存在时才自动启用 `cache-packages`；容器里
/// 该目录不存在，apk 会静默回退到 `/var/cache/apk` 静态缓存目录，但**不把 `.apk`
/// 落盘**（只留索引）。安装器的 `IPE_APK_FLAGS` 在脚本内部被重置为 `''`，无法从
/// 环境注入，因此在 prelude 里写 `/etc/apk/config` 显式打开 `cache-packages`，
/// 让主路径的 `apk add` 把包副本落进挂载的 `/var/cache/apk`。
///
/// 这段只对 Alpine 成立：Debian 镜像没有 `/etc/apk`，无条件写会让脚本在 `set -e`
/// 下第 5 行就退出（`cannot create /etc/apk/config`）。因此先 `command -v apk`
/// 判家族，再决定是否写。
///
/// **apk 源按实测吞吐自适应。** 官方镜像默认指向 `dl-cdn.alpinelinux.org`，
/// 国内链路上实测只有 535 KB/s，而同一台机器到清华源是 29.5 MB/s；冷缓存首装
/// 要拉约 90 MB 构建工具链，几十倍差距直接决定「几十秒」还是「三十分钟超时」。
/// 但反过来，海外链路上国内源又比 `dl-cdn` 慢，阿里源实测只有 271 KB/s——
/// **写死任何一个源都会把另一半用户做坏**，所以这里探测后取最快。
///
/// 探测放在**容器内**而不是宿主：安装脚本本来就要 `curl` 下载安装器，能力现成；
/// 宿主侧没有 HTTP 客户端，硬加一条探测链路既多一处失败面，还要额外落盘与挂载。
/// **判据必须是「下载足量真实数据」的吞吐。** 最初用 `APKINDEX.tar.gz`（约 500 KB）
/// 测 `%{speed_download}`，实测会被首包延迟与镜像边缘缓存带偏到离谱：阿里源测得
/// 4.2 MB/s，而同一时刻它下一个 3 MB 文件只有 **1.5 KB/s**（虚高 2800 倍），按这个
/// 排序会把用户切到最慢的源——线上第一次生效时就选错了。改为对 ISO 做 3 MB range
/// 请求，测真实吞吐；拿不到 512 KB 说明该源没有这个文件（404 页面），按不可用排除，
/// 全部排除时保持镜像默认源，绝不靠小文件估值去猜。
///
/// 选中结果写 `/var/cache/apk/.skiff-mirror`（该目录挂宿主 `<runtime>/cache/apk`，
/// 跨容器复用），24 小时内直接复用，避免每次装扩展都重测 4 个源。**用户显式选源**
/// （`com.skiff.sources` 插件写入的文件带 `# skiff-fixed` 首行）不受这 24 小时限制，
/// 否则「我选了 A 源」会在一天后悄悄被自动探测改掉。全候选不可达（典型是纯内网）
/// 时不动 `/etc/apk/repositories`，保持镜像默认源，不阻断安装。
pub(crate) fn installer_prelude() -> String {
    format!(
        "set -e\n\
         IPE_KEEP_SYSPKG_CACHE=1\n\
         export IPE_KEEP_SYSPKG_CACHE\n\
         if command -v apk >/dev/null 2>&1; then\n\
         \tif [ ! -f /etc/apk/config ] || ! grep -q '^cache-packages' /etc/apk/config; then\n\
         \t\tprintf 'cache-packages yes\\n' >> /etc/apk/config\n\
         \tfi\n\
         \tSKIFF_MIRROR_CACHE=/var/cache/apk/.skiff-mirror\n\
         \tSKIFF_MIRROR_STALE=1\n\
         \tSKIFF_BASE_FIXED=''\n\
         \tif [ -s \"$SKIFF_MIRROR_CACHE\" ]; then\n\
         \t\tif grep -q '^# skiff-fixed' \"$SKIFF_MIRROR_CACHE\" 2>/dev/null; then\n\
         \t\t\tSKIFF_BASE_FIXED=\"$(grep -v '^[[:space:]]*#' \"$SKIFF_MIRROR_CACHE\" 2>/dev/null | grep -v '^[[:space:]]*$' | head -n 1)\"\n\
         \t\telif [ -z \"$(find \"$SKIFF_MIRROR_CACHE\" -mtime +1 2>/dev/null)\" ]; then\n\
         \t\t\tSKIFF_MIRROR_STALE=0\n\
         \t\tfi\n\
         \tfi\n\
         \tif [ -n \"$SKIFF_BASE_FIXED\" ]; then\n\
         \t\tSKIFF_FULL=\"$(cat /etc/alpine-release 2>/dev/null || true)\"\n\
         \t\tSKIFF_REL=\"v$(printf '%s' \"$SKIFF_FULL\" | cut -d. -f1,2)\"\n\
         \t\tSKIFF_BASE=\"$SKIFF_BASE_FIXED\"\n\
         \t\twhile [ \"${{SKIFF_BASE%/}}\" != \"$SKIFF_BASE\" ]; do SKIFF_BASE=\"${{SKIFF_BASE%/}}\"; done\n\
         \t\tSKIFF_TAIL=\"${{SKIFF_BASE##*/}}\"\n\
         \t\tcase \"$SKIFF_TAIL\" in\n\
         \t\t\tmain|community) SKIFF_BASE=\"${{SKIFF_BASE%/*}}\" ;;\n\
         \t\tesac\n\
         \t\tSKIFF_TAIL=\"${{SKIFF_BASE##*/}}\"\n\
         \t\tcase \"$SKIFF_TAIL\" in\n\
         \t\t\tv[0-9]*.[0-9]*) SKIFF_REL=\"$SKIFF_TAIL\"; SKIFF_BASE=\"${{SKIFF_BASE%/*}}\" ;;\n\
         \t\tesac\n\
         \t\tif [ -n \"$SKIFF_REL\" ] && [ \"$SKIFF_REL\" != 'v' ]; then\n\
         \t\t\tprintf '%s/%s/main\\n%s/%s/community\\n' \"$SKIFF_BASE\" \"$SKIFF_REL\" \"$SKIFF_BASE\" \"$SKIFF_REL\" > /etc/apk/repositories\n\
         \t\t\techo \"[skiff] apk 源：$SKIFF_BASE（用户固定，分支 $SKIFF_REL）\"\n\
         \t\telse\n\
         \t\t\techo \"[skiff] 读不到容器版本（/etc/alpine-release），保持镜像默认源\" >&2\n\
         \t\tfi\n\
         \telif [ \"$SKIFF_MIRROR_STALE\" = 0 ]; then\n\
         \t\tcat \"$SKIFF_MIRROR_CACHE\" > /etc/apk/repositories\n\
         \t\techo \"[skiff] apk 源：沿用 $SKIFF_MIRROR_CACHE 记录的自动探测结果\"\n\
         \telse\n\
         \t\t(\n\
         \t\tSKIFF_FULL=\"$(cat /etc/alpine-release 2>/dev/null)\"\n\
         \t\tSKIFF_REL=\"v$(printf '%s' \"$SKIFF_FULL\" | cut -d. -f1,2)\"\n\
         \t\tSKIFF_ARCH=\"$(apk --print-arch 2>/dev/null)\"\n\
         \t\tSKIFF_BASE_BEST=''\n\
         \t\tSKIFF_SPD_BEST=0\n\
         \t\tSKIFF_PROBED=0\n\
         \t\tif [ -n \"$SKIFF_FULL\" ] && [ -n \"$SKIFF_ARCH\" ] && command -v curl >/dev/null 2>&1; then\n\
         \t\t\tfor SKIFF_BASE in https://dl-cdn.alpinelinux.org/alpine https://mirrors.tuna.tsinghua.edu.cn/alpine https://mirrors.aliyun.com/alpine https://mirrors.ustc.edu.cn/alpine; do\n\
         \t\t\t\tSKIFF_PROBED=$((SKIFF_PROBED + 1))\n\
         \t\t\t\tSKIFF_M=\"$(curl -s -o /dev/null -m 5 -r 0-2999999 -w '%{{speed_download}} %{{size_download}}' \"$SKIFF_BASE/$SKIFF_REL/releases/$SKIFF_ARCH/alpine-virt-$SKIFF_FULL-$SKIFF_ARCH.iso\" 2>/dev/null)\"\n\
         \t\t\t\tSKIFF_SPD=\"${{SKIFF_M%% *}}\"\n\
         \t\t\t\tSKIFF_BYTES=\"${{SKIFF_M##* }}\"\n\
         \t\t\t\tSKIFF_SPD=\"${{SKIFF_SPD%%.*}}\"\n\
         \t\t\t\tSKIFF_BYTES=\"${{SKIFF_BYTES%%.*}}\"\n\
         \t\t\t\tif [ -z \"$SKIFF_SPD\" ]; then SKIFF_SPD=0; fi\n\
         \t\t\t\tif [ -z \"$SKIFF_BYTES\" ]; then SKIFF_BYTES=0; fi\n\
         \t\t\t\tif [ \"$SKIFF_BYTES\" -ge 512000 ] && [ \"$SKIFF_SPD\" -gt \"$((SKIFF_SPD_BEST * 3 / 2))\" ]; then\n\
         \t\t\t\t\tSKIFF_SPD_BEST=\"$SKIFF_SPD\"\n\
         \t\t\t\t\tSKIFF_BASE_BEST=\"$SKIFF_BASE\"\n\
         \t\t\t\tfi\n\
         \t\t\tdone\n\
         \t\tfi\n\
         \t\tif [ -n \"$SKIFF_BASE_BEST\" ] && [ \"$SKIFF_SPD_BEST\" -gt 0 ]; then\n\
         \t\t\tprintf '%s/%s/main\\n%s/%s/community\\n' \"$SKIFF_BASE_BEST\" \"$SKIFF_REL\" \"$SKIFF_BASE_BEST\" \"$SKIFF_REL\" > /etc/apk/repositories\n\
         \t\t\tcp /etc/apk/repositories \"$SKIFF_MIRROR_CACHE\" 2>/dev/null || true\n\
         \t\t\techo \"[skiff] apk 源：$SKIFF_BASE_BEST（实测 $((SKIFF_SPD_BEST / 1024)) KB/s，探测 $SKIFF_PROBED 个候选）\"\n\
         \t\telse\n\
         \t\t\techo \"[skiff] apk 源探测未选中（$SKIFF_PROBED 个候选），保持镜像默认源\" >&2\n\
         \t\tfi\n\
         \t\t) || true\n\
         \tfi\n\
         fi\n\
         SKIFF_LOCAL_IPE='{local}'\n\
         if [ -f \"$SKIFF_LOCAL_IPE\" ]; then\n\
         \tSKIFF_IPE_VER=$(sed -n 's/^IPE_VERSION=//p' \"$SKIFF_LOCAL_IPE\" | head -n 1)\n\
         \tif [ \"$SKIFF_IPE_VER\" = '{ver}' ]; then\n\
         \t\tcp \"$SKIFF_LOCAL_IPE\" /usr/local/bin/install-php-extensions\n\
         \t\tchmod 0755 /usr/local/bin/install-php-extensions\n\
         \t\techo \"[skiff] 扩展安装器：使用本地副本 $SKIFF_LOCAL_IPE（mlocati {ver}，sha256 {sha}；Alpine 下已启用 apk 包缓存 /var/cache/apk）\"\n\
         \telse\n\
         \t\techo \"[skiff] 本地扩展安装器版本不符：$SKIFF_IPE_VER（期望 {ver}）；回退下载固定版本\" >&2\n\
         \t\tcurl -fsSL {url} -o /usr/local/bin/install-php-extensions && chmod 0755 /usr/local/bin/install-php-extensions || true\n\
         \tfi\n\
         else\n\
         \techo \"[skiff] 本地扩展安装器缺失：$SKIFF_LOCAL_IPE；回退下载固定版本 {ver}\" >&2\n\
         \tcurl -fsSL {url} -o /usr/local/bin/install-php-extensions && chmod 0755 /usr/local/bin/install-php-extensions || true\n\
         fi\n",
        local = PHP_EXTENSION_INSTALLER_CONTAINER,
        ver = PHP_EXTENSION_INSTALLER_VERSION,
        sha = PHP_EXTENSION_INSTALLER_SHA256,
        url = PHP_EXTENSION_INSTALLER_URL,
    )
}

/// 主路径（本地/下载的 mlocati 安装器）与 legacy 手写依赖表的组合。
///
/// 关键点：判据不再只是 `command -v`。主路径**执行失败**也会进入 legacy，
/// 失败原因与主路径 stderr 都留在输出里；两者都失败时退出码取 legacy
/// （编译阶段的具体失败码），并打印两段均已保留的说明。
pub(crate) fn fallback_script(pkg: &str, legacy: &str) -> String {
    format!(
        "{pre}\
         if command -v install-php-extensions >/dev/null 2>&1; then\n\
         \tif CI=true install-php-extensions {pkg}; then\n\
         \t\texit 0\n\
         \telse\n\
         \t\tskiff_main_rc=$?\n\
         \t\techo \"[skiff] 主路径失败（exit $skiff_main_rc），已回退手写依赖表：{pkg}\" >&2\n\
         \tfi\n\
         fi\n\
         if {{ {legacy}; }}; then\n\
         \texit 0\n\
         else\n\
         \tskiff_legacy_rc=$?\n\
         \techo \"[skiff] 回退路径也失败（exit $skiff_legacy_rc）；主路径与回退两段输出均已保留\" >&2\n\
         \texit $skiff_legacy_rc\n\
         fi\n",
        pre = installer_prelude(),
        pkg = pkg,
        legacy = legacy,
    )
}

/// 批量安装脚本：**一次** `docker exec`、主路径一次传多个包名；
/// legacy 回退按「union 运行库 + union 编译依赖 → 逐项编译 → 末尾一次清理」，
/// 每项前打印分隔标记，失败时能定位到具体扩展。
pub fn batch_install_script(keys: &[String]) -> Option<String> {
    let mut items: Vec<(String, String, String)> = Vec::new();
    let mut runtime_deps: Vec<String> = Vec::new();
    let mut build_deps: Vec<String> = Vec::new();
    for key in keys {
        if let Some(def) = php_extension(key) {
            if def.builtin {
                continue;
            }
            let pkg = def.pecl_package.unwrap_or(def.key).to_string();
            for d in def.runtime_deps {
                if !runtime_deps.iter().any(|x| x == d) {
                    runtime_deps.push(d.to_string());
                }
            }
            for d in def.deps {
                if !build_deps.iter().any(|x| x == d) {
                    build_deps.push(d.to_string());
                }
            }
            items.push((pkg, def.legacy_compile_command(), extension_label(def.key)));
        } else if let Some((name, version)) = parse_pecl_token(key) {
            let pkg = if version.is_empty() {
                name.clone()
            } else {
                format!("{name}-{version}")
            };
            // 自定义 PECL 扩展没有登记依赖：沿用旧脚本的通用编译工具集。
            for d in ["autoconf", "g++", "make", "pkgconf", "re2c"] {
                if !build_deps.iter().any(|x| x == d) {
                    build_deps.push(d.to_string());
                }
            }
            items.push((
                pkg.clone(),
                format!(
                    "export MAKE=\"make -j$(nproc)\"; yes '' | pecl install {pkg} && docker-php-ext-enable {name}"
                ),
                extension_label(key),
            ));
        }
    }
    if items.is_empty() {
        return None;
    }
    let pkgs: Vec<String> = items.iter().map(|(p, _, _)| p.clone()).collect();
    let mut legacy = legacy_deps_branch(&build_deps, &runtime_deps);
    legacy.push_str(" && export MAKE=\"make -j$(nproc)\"");
    for (idx, (_, cmd, label)) in items.iter().enumerate() {
        legacy.push_str(&format!(
            "\necho \"[skiff] --- 回退安装 {label}（{}/{total}）---\"\n\
             if {cmd}; then\n\
             \techo \"[skiff] --- {label} 完成 ---\"\n\
             else\n\
             \tskiff_ext_rc=$?\n\
             \techo \"[skiff] --- {label} 失败（exit $skiff_ext_rc）---\" >&2\n\
             \texit $skiff_ext_rc\n\
             fi",
            idx + 1,
            total = items.len()
        ));
    }
    if !build_deps.is_empty() {
        legacy.push_str(" && ");
        legacy.push_str(legacy_cleanup_suffix());
    }
    Some(fallback_script(&pkgs.join(" "), &legacy))
}

/// 批量停用脚本：一次 `docker exec` 内逐项删除 ini，并打印分段标记。
pub fn batch_disable_script(keys: &[String]) -> Option<String> {
    let scripts: Vec<String> = keys
        .iter()
        .filter_map(|key| {
            let script = disable_script(key)?;
            Some(format!(
                "echo \"[skiff] --- 停用 {} ---\"\n{script}",
                extension_label(key)
            ))
        })
        .collect();
    if scripts.is_empty() {
        return None;
    }
    Some(format!("set -e\n{}", scripts.join("\n")))
}
