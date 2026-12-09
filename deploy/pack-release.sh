#!/bin/sh
# Skiff 发布打包（POSIX sh）
#
# 产出（与 §5.1 交付物一致；交付路径 = 从 Release 下载 → 解压 → 跑 install.sh）：
#   dist/skiff-<ver>-<target>.tar.gz
#   dist/skiff-<ver>-<target>.tar.gz.sha256     # 单包摘要，装机前先校验
#   （<target> 未指定时退化为 linux-<arch>）
#
# 安装包内至少含：skiff、skiff-plugin、install.sh、uninstall.sh、skiff.service、
# config.toml.example、official/public-key.txt、vendor/install-php-extensions、
# checksums.txt、README.txt。
# checksums.txt 覆盖包内除自身外的所有文件。
#
# 发布物**不做 detached 签名**（§11 决策 12）：只用 SHA-256 摘要防传输损坏，
# 签名链路（--key / .sig / verify-file）已于 2026-11-01 整体移除。
#
# **插件不随包携带**（2026-12-10 起）：插件单独打包、经商店分发（根文档与组件托管
# 在仓库 `deploy/mirror/`），安装包只带一枚 `official/public-key.txt` 作为 TOFU
# 信任种子。给了 --plugin-key 就派生公钥写进去；没给则**不带公钥**（装机后需在
# 「设置 → 信任公钥」手工导入，商店安装会提示指纹）——绝不用临时身份占位，
# 否则首次信任被钉死在错误的 key_id 上，之后所有官方包都会被判「未信任」。
#
# 安装顺序固定：先校验 checksums.txt，再解包执行 install.sh。
# 包内脚本不校验包含自己的压缩包（自校验悖论）。
#
# 用法:
#   deploy/pack-release.sh [--version 0.1.0] [--target x86_64-unknown-linux-musl] \
#                          [--plugin-key <私钥文件>] [--skip-plugin-key] [--out dist]
set -eu

VERSION=0.1.0
TARGET=""
OUT=dist
PLUGIN_KEY=""
SKIP_PLUGIN_KEY=0

while [ $# -gt 0 ]; do
    case "$1" in
        --version) VERSION="$2"; shift 2 ;;
        --target) TARGET="$2"; shift 2 ;;
        --plugin-key) PLUGIN_KEY="${2:?--plugin-key 需要参数}"; shift 2 ;;
        --plugin-key=*) PLUGIN_KEY="${1#*=}"; shift ;;
        --skip-plugin-key|--skip-plugins) SKIP_PLUGIN_KEY=1; shift ;;
        --out) OUT="$2"; shift 2 ;;
        -h|--help) sed -n '2,/^set -eu$/p' "$0" | sed '$d'; exit 0 ;;
        *) echo "未知参数: $1" >&2; exit 2 ;;
    esac
done

ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"

# 交叉编译时用 `CARGO=cross` 覆写（CI 里 aarch64 / musl 都走这条）。
CARGO_BIN=${CARGO:-cargo}

case "${TARGET:-host}" in
    *x86_64*|*amd64*) ARCH=amd64 ;;
    *aarch64*|*arm64*) ARCH=arm64 ;;
    *) ARCH=$(uname -m | sed 's/x86_64/amd64/; s/aarch64/arm64/') ;;
esac

BUILD_ARGS="--release --locked -p skiff --bin skiff"
if [ -n "$TARGET" ]; then
    BUILD_ARGS="$BUILD_ARGS --target $TARGET"
fi

echo "== 构建 skiff $VERSION (${TARGET:-host}) =="
# shellcheck disable=SC2086
"$CARGO_BIN" build $BUILD_ARGS

# 插件工具也进包：安装/打包/验签 .wbpkg 都靠它，缺了它 E 组用例在目标机上跑不起来。
TOOL_ARGS="--release --locked -p skiff-sdk --bin skiff-plugin"
if [ -n "$TARGET" ]; then
    TOOL_ARGS="$TOOL_ARGS --target $TARGET"
fi
# shellcheck disable=SC2086
"$CARGO_BIN" build $TOOL_ARGS

BIN="$ROOT/target/${TARGET:+$TARGET/}release/skiff"
if [ ! -f "$BIN" ] && [ -f "$BIN.exe" ]; then
    # 开发机（Windows/MSYS）上产物带 .exe：允许跑通打包流程做冒烟，
    # 但这样打出来的包**不是 Linux 发行物**，只能用于校验脚本本身。
    BIN="$BIN.exe"
    echo "注意：当前是 $(uname -s) 主机，用 $(basename "$BIN") 做打包冒烟；正式发布请在 Linux 上执行。" >&2
fi
[ -f "$BIN" ] || { echo "未找到产物: $BIN" >&2; exit 1; }

# 命名带 target（与 CI 产物一致）：skiff-<ver>-x86_64-unknown-linux-musl.tar.gz
NAME="skiff-$VERSION-${TARGET:-linux-$ARCH}"
STAGE="$OUT/$NAME"
rm -rf "$STAGE"
mkdir -p "$STAGE"

TOOL="$ROOT/target/${TARGET:+$TARGET/}release/skiff-plugin"
[ -f "$TOOL" ] || TOOL="$TOOL.exe"

# 派生公钥必须跑在**构建机宿主**上：`$TOOL` 是目标架构产物，交叉编译时在构建机上
# 执行会 Exec format error（run 48405566124：arm64 的 skiff-plugin 在 x86 runner 上）。
# CI 传 SKIFF_PUBKEY_TOOL 指向宿主版工具；本地同为宿主架构时默认就是 $TOOL。
PUBKEY_TOOL="${SKIFF_PUBKEY_TOOL:-$TOOL}"

# 插件签名公钥：发布包只带这一枚（TOFU 种子）。插件本体走商店分发，
# 因此这里**不构建任何插件**——只调 `skiff-plugin pubkey` 由私钥派生。
if [ "$SKIP_PLUGIN_KEY" -eq 0 ]; then
    if [ -n "$PLUGIN_KEY" ]; then
        [ -f "$PUBKEY_TOOL" ] || { echo "错误: 缺少公钥派生工具 $PUBKEY_TOOL（交叉编译时请设 SKIFF_PUBKEY_TOOL=<宿主 skiff-plugin>）" >&2; exit 2; }
        [ -f "$PLUGIN_KEY" ] || { echo "错误: 插件私钥不存在: $PLUGIN_KEY" >&2; exit 2; }
        mkdir -p "$STAGE/official"
        echo "== 派生插件签名公钥（$PUBKEY_TOOL）=="
        "$PUBKEY_TOOL" pubkey --key "$PLUGIN_KEY" \
            | sed -n 's/^公钥(hex): //p' > "$STAGE/official/public-key.txt"
        [ -s "$STAGE/official/public-key.txt" ] \
            || { echo "错误: 未能从私钥派生公钥（$PUBKEY_TOOL pubkey --key <文件>；若为 Exec format error 说明工具架构不对）" >&2; exit 2; }
        chmod 0644 "$STAGE/official/public-key.txt"
        echo "已放入 official/public-key.txt（TOFU 种子；插件本身经商店安装）"
    else
        # 不阻塞出包，但**绝不**用临时身份占位：首次信任是 TOFU，钉错的 key_id
        # 会让之后所有官方包永久判「未信任」，只能人工清理信任库。
        echo "警告: 未提供 --plugin-key：本次产物不带插件签名公钥；" >&2
        echo "      装机后需在「设置 → 信任公钥」手工导入，商店安装会提示指纹。" >&2
    fi
fi

cp "$BIN" "$STAGE/skiff"
if [ -f "$TOOL" ]; then
    cp "$TOOL" "$STAGE/skiff-plugin"
fi
cp deploy/install.sh deploy/uninstall.sh deploy/docker-bootstrap.sh \
   deploy/systemd/skiff.service deploy/config.toml.example "$STAGE/"
chmod 0755 "$STAGE/skiff" "$STAGE/install.sh" "$STAGE/uninstall.sh" "$STAGE/docker-bootstrap.sh"
if [ -f "$STAGE/skiff-plugin" ]; then
    chmod 0755 "$STAGE/skiff-plugin"
fi

# 固定版本 PHP 扩展安装器（mlocati）：随包分发，install.sh 复制到
# /www/skiff/tools/，运行时不再从 GitHub 拉取。
[ -f deploy/vendor/install-php-extensions ] \
    || { echo "错误: 缺少 deploy/vendor/install-php-extensions（固定版本扩展安装器）" >&2; exit 2; }
grep -q "IPE_VERSION=2.13.2" deploy/vendor/install-php-extensions \
    || { echo "错误: 随包扩展安装器不是正式 release 2.13.2（禁止 master 副本）" >&2; exit 2; }
mkdir -p "$STAGE/vendor"
cp deploy/vendor/install-php-extensions "$STAGE/vendor/install-php-extensions"
chmod 0755 "$STAGE/vendor/install-php-extensions"

cat > "$STAGE/README.txt" <<EOF
Skiff（轻舟）$VERSION — ${TARGET:-linux-$ARCH}

安装（交付路径固定：下载 → 校验 → 解压 → 安装）：
  sha256sum -c $NAME.tar.gz.sha256          # 也可用 Release 的 checksums.txt 一起校
  tar xzf $NAME.tar.gz
  cd $NAME && sh install.sh                 # 在解压目录内直接执行，不依赖仓库结构

包内文件：
  skiff                 面板主程序（/usr/local/bin/skiff）
  skiff-plugin          插件打包/验签工具（可选，install.sh 会一并装上）
  official/public-key.txt
                        官方插件签名公钥（TOFU 种子，install.sh 复制到
                        /www/skiff/official/，首启自动信任）
                        **插件本体不随包携带**：在面板「插件商店」里安装
                        （安装步骤见下）；本次出包未给私钥时本文件不存在
  install.sh            安装器（支持 --datadir / --listen / SKIFF_LISTEN / 幂等重装）
  docker-bootstrap.sh   Docker 前置引导（install.sh 会调用；也可单独补跑）
  vendor/install-php-extensions
                       固定版本 PHP 扩展安装器（install.sh 复制到 /www/skiff/tools/）
  uninstall.sh / skiff.service / config.toml.example
  checksums.txt         本包内所有文件的 SHA-256（解压后 sha256sum -c 可复核）

Docker：装机时默认检测并补装（缺才装，已有 docker 绝不重装）。
  sh install.sh --registry-mirror <加速器地址>   # 配镜像加速（无默认值，按需给）
  sh install.sh --no-docker                      # 完全不碰 Docker
  sh docker-bootstrap.sh --check-only            # 只检测，不改动

升级：从 Release 取同架构新包 → 解压 → sh install.sh（数据与配置不动）。
卸载：sh uninstall.sh（默认保留 /www/skiff，--purge 才删除）。

官方插件（经商店安装，权限逐条确认）：
  1) 在 /etc/skiff/config.toml 的 [catalog] 段启用官方源（enabled/mirrors/channel/public_key）
     —— 出厂默认关闭，启商用商店入口；
  2) 打开面板「插件 → 商店」，官方插件（guard/monitor/cron/ftp/firewall/sources/realm/
     testkit）直接列出，点安装时逐条勾选授权对象。
  公钥：official/public-key.txt 会在首启自动写入信任库（TOFU）；
        本包未带该文件时，在「设置 → 信任公钥」粘贴公钥 hex（商店安装会提示指纹）。
EOF

# 包内摘要：覆盖包内除 checksums.txt 自身以外的所有文件（自校验悖论）
echo "== 包内摘要 =="
( cd "$STAGE" && find . -type f ! -name checksums.txt -print | sed 's|^\./||' | sort \
    | xargs sha256sum > checksums.txt )
cat "$STAGE/checksums.txt"

TARBALL="$OUT/$NAME.tar.gz"
echo "== 打包 =="
# 固定 mtime/属主，保证同输入产出同摘要
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime='UTC 2026-01-01' \
    -czf "$TARBALL" -C "$OUT" "$NAME"
# 暂存目录不能留在 OUT：CI 会把 dist/* 当 Release 资产上传，目录会被 gh 当成
# "is a directory" 直接失败（run 41843228601 就是这个原因）。
rm -rf "$STAGE"

echo "== 摘要 =="
( cd "$OUT" && sha256sum "$NAME.tar.gz" > "$NAME.tar.gz.sha256" )
cat "$OUT/$NAME.tar.gz.sha256"

echo
echo "完成: $TARBALL"
