#!/bin/sh
# 官方插件打包（POSIX sh）：build → stamp → pack → verify → official/
#
# 用法:
#   sh plugins/pack.sh --key <发布私钥> [--target x86_64-unknown-linux-musl] [--out plugins/official]
#   sh plugins/pack.sh --key <发布私钥> --target x86_64-unknown-linux-musl \
#       --target aarch64-unknown-linux-musl --out plugins/official   # 多架构打进同一个包
#   sh plugins/pack.sh --key <发布私钥> --pubkey-only --out <目录>
#
# 产物去向（两条通道，不要混）：
# - `--out plugins/official`：本地打包工作区，用于刷新商店源
#   `deploy/skiff-server/catalog/assets/official/`（插件经商店分发）。
# - `--pubkey-only`：只由私钥派生公钥写 `<out>/public-key.txt`，不构建任何插件；
#   发布包 `official/` 只需要这一枚公钥（TOFU 种子），插件本体不再随包携带。
#
# 约定：
# - 源码里的 manifest.key_id 是 64 个 0 的占位；本脚本在**临时目录**里用发布私钥
#   回填指纹再打包。这样仓库里不含任何一把密钥的指纹，打包也不会弄脏工作树。
# - 多架构是发布者责任：--target 可重复给多个交叉目标，产物会同时带这些架构的
#   bin/<arch>/plugin；只给一个就只带该架构。装机侧内核按目标机架构找
#   `bin/<arch>/plugin`，缺就对不上。
# - 打包机上的 skiff-plugin 必须跑在**打包机**（host）上；插件载荷才是目标架构。
# - 私钥只从参数或 SKIFF_SIGNING_KEY 读，绝不落到产物里（.wbpkg 只含 bin/ui/
#   migrations + manifest + files.sha256 + sig）。
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"

KEY="${SKIFF_SIGNING_KEY:-}"
TARGETS=""
OUT="$ROOT/plugins/official"
PUBKEY_ONLY=0
HOST_CARGO=${HOST_CARGO:-cargo}

while [ $# -gt 0 ]; do
    case "$1" in
        --key) KEY="${2:?--key 需要参数}"; shift 2 ;;
        --target) TARGETS="$TARGETS ${2:?--target 需要参数}"; shift 2 ;;
        --out) OUT="${2:?--out 需要参数}"; shift 2 ;;
        --pubkey-only) PUBKEY_ONLY=1; shift ;;
        -h|--help) sed -n '2,24p' "$0"; exit 0 ;;
        *) echo "未知参数: $1" >&2; exit 2 ;;
    esac
done

die() { printf '[plugins] 错误: %s\n' "$*" >&2; exit 1; }
log() { printf '[plugins] %s\n' "$*"; }

[ -n "$KEY" ] || die "需要发布私钥：--key <文件> 或环境变量 SKIFF_SIGNING_KEY"
[ -f "$KEY" ] || die "私钥文件不存在: $KEY"

# 构建目标清单：空 = 宿主架构（沿用旧行为），否则逐项映射成载荷架构。
if [ -z "$TARGETS" ]; then
    BUILD_TARGETS="host"
else
    BUILD_TARGETS="$TARGETS"
fi
arch_of_target() {
    case "$1" in
        host) uname -m | sed 's/x86_64/amd64/; s/aarch64/arm64/' ;;
        *x86_64*|*amd64*) echo amd64 ;;
        *aarch64*|*arm64*) echo arm64 ;;
        *) echo "无法识别构建目标架构: $1" >&2; exit 2 ;;
    esac
}
ARCHS=""
for t in $BUILD_TARGETS; do
    a=$(arch_of_target "$t")
    case " $ARCHS " in
        *" $a "*) ;;
        *) ARCHS="$ARCHS $a" ;;
    esac
done
ARCHS=${ARCHS# }

# 插件构建走交叉工具链（CI 里 CARGO=cross）；打包工具本身必须能在打包机上跑。
PLUGIN_CARGO=${CARGO:-cargo}
TOOL_DIR="$ROOT/target/release"
TOOL="$TOOL_DIR/skiff-plugin"
if [ ! -f "$TOOL" ] && [ ! -f "$TOOL.exe" ]; then
    log "构建 skiff-plugin（打包工具，host 架构）"
    "$HOST_CARGO" build --release --locked -p skiff-sdk --bin skiff-plugin
fi
[ -f "$TOOL" ] || TOOL="$TOOL.exe"
[ -f "$TOOL" ] || die "未找到打包工具: $TOOL"

# 发布包只需要一枚公钥（插件本体走商店）：不构建、不打包，省掉 8 次交叉构建。
if [ "$PUBKEY_ONLY" -eq 1 ]; then
    mkdir -p "$OUT"
    pub=$("$TOOL" pubkey --key "$KEY" | sed -n 's/^公钥(hex): //p')
    [ -n "$pub" ] || die "pubkey 未输出公钥（私钥文件: $KEY）"
    printf '%s\n' "$pub" > "$OUT/public-key.txt"
    log "已写出公钥（未构建任何插件）：$OUT/public-key.txt"
    log "官方插件签名公钥(hex): $pub"
    exit 0
fi

mkdir -p "$OUT"
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT INT TERM

PLUGINS="guard monitor cron ftp firewall sources testkit realm"
BUILT=0
PUBKEY=""

for name in $PLUGINS; do
    dir="plugins/$name"
    [ -f "$dir/manifest.toml" ] || die "缺少 $dir/manifest.toml"

    # 只拷进包的三类载荷（bin/ui/migrations）+ manifest，避免把 target/ 或私钥带进去。
    work="$STAGE/$name"
    mkdir -p "$work"
    cp "$dir/manifest.toml" "$work/"
    cp -R "$dir/ui" "$work/"
    if [ -d "$dir/migrations" ]; then
        cp -R "$dir/migrations" "$work/"
    fi
done

# 先按构建目标把各插件载荷编出来，再统一打包：
# - 同一目标的宿主依赖（build script / proc-macro）只编一次；
# - 切换交叉目标前清掉 plugins/target/release（宿主共享产物），
#   否则前一个镜像编译出的 build-script 会被另一个镜像复用，glibc 版本对不上
#   （cross aarch64 镜像跑 x86_64 构建脚本时报 GLIBC_2.28 not found）。
BUILT_ANY=0
for t in $BUILD_TARGETS; do
    if [ "$t" != "host" ] && [ "$BUILT_ANY" = 1 ]; then
        rm -rf plugins/target/release
    fi
    BUILT_ANY=1
    for name in $PLUGINS; do
        dir="plugins/$name"
        work="$STAGE/$name"
        log "构建 skiff-plugin-$name（$t）"
        # 必须在**仓库根**用 --manifest-path 调，不能 `cd plugins` 再 build：
        # cross 按 cwd 判定要把哪个 cargo 项目挂进容器，cwd 进到 plugins 后它只挂子
        # workspace，`../../crates/{model,sdk}` 这些跨 workspace 的 path 依赖解析不到
        # 根 workspace，直接报 `failed to find a workspace root`（CI run 41309171057
        # 双架构同红）。产物仍在 plugins/target/<triple>/release/plugin（target 目录
        # 跟着被选中的 workspace 走，不随 cwd 变）。
        target_arg=""
        [ "$t" = "host" ] || target_arg="$t"
        # shellcheck disable=SC2086
        "$PLUGIN_CARGO" build --release --locked --manifest-path plugins/Cargo.toml \
            -p "skiff-plugin-$name" ${target_arg:+--target "$target_arg"}

        src="plugins/target${target_arg:+/$target_arg}/release/plugin"
        [ -f "$src" ] || src="$src.exe"
        [ -f "$src" ] || die "未找到构建产物: $src"

        arch=$(arch_of_target "$t")
        mkdir -p "$work/bin/$arch"
        cp "$src" "$work/bin/$arch/plugin"
        chmod 0755 "$work/bin/$arch/plugin"

        # 包内自带的第三方静态二进制：vendor/<arch>/（出处与许可见插件目录 vendor/README.md）。
        # realm 等壳会在运行时 exec 包内同目录的旁挂二进制，内核安装解包后 bin/ 全树 0755。
        if [ -d "$dir/vendor/$arch" ]; then
            for f in "$dir/vendor/$arch"/*; do
                [ -f "$f" ] || continue
                cp "$f" "$work/bin/$arch/$(basename "$f")"
                chmod 0755 "$work/bin/$arch/$(basename "$f")"
            done
        fi
    done
done

for name in $PLUGINS; do
    dir="plugins/$name"
    work="$STAGE/$name"
    version=$(sed -n 's/^version = "\(.*\)"/\1/p' "$dir/manifest.toml" | head -1)
    [ -n "$version" ] || die "$dir/manifest.toml 缺少 version"

    log "回填 key_id 并打包 $name $version ($ARCHS)"
    pub=$("$TOOL" stamp --dir "$work" --key "$KEY" | sed -n 's/^公钥(hex): //p')
    [ -n "$pub" ] || die "stamp 未输出公钥（$name）"

    pkg="$OUT/com.skiff.$name-$version.wbpkg"
    first_arch=${ARCHS%% *}
    "$TOOL" pack --dir "$work" --key "$KEY" --arch "$first_arch" --out "$pkg"
    # 交叉打包时打包机架构与载荷架构不同，必须显式 --arch，否则 verify 会按主机
    # 架构找 bin/<arch>/plugin 而误报「缺载荷」；多架构包逐个架构核验。
    for arch in $ARCHS; do
        "$TOOL" verify "$pkg" --pubkey "$pub" --arch "$arch" >/dev/null
    done
    log "已验签自检通过: $(basename "$pkg")"
    PUBKEY="$pub"
    BUILT=$((BUILT + 1))
done

[ "$BUILT" -gt 0 ] || die "一个插件都没打出来"
# 公钥落一份在 official/：装机侧必须把它导入面板「设置 → 信任公钥」才能装包
# （TOFU 首次信任）。公钥本来就是公开信息，放在发布包里不构成泄密。
printf '%s\n' "$PUBKEY" > "$OUT/public-key.txt"
log "完成：$BUILT 个官方插件 → $OUT"
# 日志里也给一次，省得再回打包机翻私钥
log "官方插件签名公钥(hex): $PUBKEY"
ls -1 "$OUT"/*.wbpkg
