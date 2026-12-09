//! `com.skiff.sources`：软件源测速与选择。
//!
//! 三件事，按重要性排列：
//!
//! 1. **测速**：判据是「下得动多少」，不是「响应多快」。apk 源下 3 MB 的 ISO
//!    range，镜像源下 3 MB 的真实层 blob（先吃 401 挑战换匿名 token，再从
//!    manifest 解析首层 digest）。小文件测速会被首包延迟与边缘缓存主导——阿里源
//!    在 `APKINDEX` 上测出 4.2 MB/s、同刻真实下载 1.5 KB/s，按那个排序会把用户
//!    送到最慢的源。
//! 2. **可解释**：结果带采样字节数与耗时，UI 必须一起显示，否则「3 MB / 4 ms」
//!    这种缓存命中会被当成带宽。
//! 3. **用户决定**：数字只用于同一页横向比较，不落库、不自动改配置。apk 源写
//!    `<runtime>/cache/apk/.skiff-mirror`（安装器已读此文件），镜像源写
//!    `/etc/docker/daemon.json` 后 `systemctl reload docker`（SIGHUP，不动容器）。

use std::io::Read;
use std::time::{Duration, Instant};

use serde_json::{json, Value};
use skiff_plugin_common as common;
use skiff_sdk::{Plugin, RpcError};

mod apk;
mod http;
mod mirror;
mod probe;
mod registry;
mod status;

use apk::*;
use http::*;
use mirror::*;
use probe::*;
use registry::*;
use status::*;

const DAEMON_JSON: &str = "/etc/docker/daemon.json";
/// 安装器的源缓存：内容就是两行 `repositories`，24 小时内直接采用。
const APK_CACHE: &str = "/www/runtime/cache/apk/.skiff-mirror";
/// 首行标记 = 用户显式选择，安装器据此**跳过 24 小时过期重测**（见 prelude）。
const APK_FIXED_MARKER: &str = "# skiff-fixed";
const SYSTEMCTL: &str = "/usr/bin/systemctl";
const DOCKER: &str = "/usr/bin/docker";

const SAMPLE_BYTES: u64 = 3 * 1024 * 1024;
/// 兜底下限：低于这个量级连「读到了点什么」都算不上（空响应、被对端截断）。
///
/// 判「不是文件」的首选判据是 [`looks_like_html`]，不是大小——慢源 8 秒读到 53 KB
/// 同样有效。这里只挡真正的空壳。
const MIN_USABLE_BYTES: u64 = 16 * 1024;

/// 首字节像 HTML 就判「这不是文件」。镜像对不存在的仓库回 200 + HTML 错误页，
/// 或者回一个跳转提示页，字节数不大不小，只有看内容分得清。
fn looks_like_html(head: &[u8]) -> bool {
    head.iter()
        .find(|b| !b.is_ascii_whitespace())
        .map(|b| *b == b'<')
        .unwrap_or(false)
}
const PROBE_TIMEOUT: Duration = Duration::from_secs(8);

const PROBE_REPO: &str = "library/alpine";
const PROBE_TAG: &str = "latest";
const ACCEPT_MANIFEST: &str = "application/vnd.oci.image.index.v1+json, \
     application/vnd.docker.distribution.manifest.list.v2+json, \
     application/vnd.oci.image.manifest.v1+json, \
     application/vnd.docker.distribution.manifest.v2+json";

fn main() {
    // 调试口：`plugin --probe apk|registry <base>` 不经内核直接测一个源并打印 JSON。
    // 现场排查「这台机器为什么测出这个数」时用；内核拉起插件不带参数，不影响正常运行。
    if std::env::args().nth(1).as_deref() == Some("--probe") {
        let kind = std::env::args().nth(2).unwrap_or_default();
        let base = std::env::args().nth(3).unwrap_or_default();
        let out = if kind == "registry" {
            probe_registry(&base)
        } else {
            probe_apk(&base)
        };
        println!("{out}");
        return;
    }
    let plugin = match Plugin::from_env() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("启动失败: {e}");
            std::process::exit(1);
        }
    };
    let p = plugin.clone();
    if let Err(e) = plugin.serve(move |method, params| match method {
        "status" => Ok(status(&p)),
        "probe" => Ok(probe(&params)),
        "probe.all" => Ok(probe_all(&params)),
        "apply.apk" => apply_apk(&p, &params),
        "apply.registry" => apply_registry(&p, &params),
        other => Err(RpcError::method_not_found(other)),
    }) {
        eprintln!("服务异常退出: {e}");
        std::process::exit(1);
    }
}

// ---------------------------------------------------------------- 候选与状态

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn html_pages_are_not_samples() {
        assert!(looks_like_html(b"  \n<!DOCTYPE html>"));
        assert!(looks_like_html(b"<html><body>404</body></html>"));
        // gzip（APKINDEX 与镜像层）、ISO 9660 都不是 HTML
        assert!(!looks_like_html(&[0x1f, 0x8b, 0x08, 0x00]));
        assert!(!looks_like_html(b"\x00\x00CD001"));
        assert!(!looks_like_html(b""));
    }

    #[test]
    fn fixed_cache_body_has_marker_and_bare_base() {
        let body = fixed_cache_body("https://mirror.example/alpine/");
        assert_eq!(
            body, "# skiff-fixed\nhttps://mirror.example/alpine\n",
            "固定态只写源根：分支由容器自己拼"
        );
        // 写 arch 会被 apk 再拼一次，变成 .../main/x86_64/x86_64 直接全盘失败。
        assert!(!body.contains("x86_64"));
        assert!(!body.contains("/v3."));
    }

    #[test]
    fn fixed_marker_is_not_mistaken_for_a_source() {
        let body = fixed_cache_body("https://mirror.example/alpine");
        // 首行是注释标记，读「当前源」时必须跳过它，否则界面会显示 `# skiff-fixed`。
        assert_eq!(apk_base_of(&body), "https://mirror.example/alpine");
        assert!(body.contains(APK_FIXED_MARKER));
        assert_eq!(apk_base_of(""), "");
    }

    #[test]
    fn apply_apk_auto_clears_instead_of_writing_auto() {
        // 空串 / auto / AUTO 都表示「恢复自动」，必须写空文件而不是 `auto` 字符串。
        assert_eq!(apk_apply_target("").unwrap(), None);
        assert_eq!(apk_apply_target("auto").unwrap(), None);
        assert_eq!(apk_apply_target(" AUTO ").unwrap(), None);
        assert_eq!(apk_apply_target("  ").unwrap(), None);
        // 自定义源：去尾斜杠后原样固定。
        assert_eq!(
            apk_apply_target("https://mirror.example/alpine/").unwrap(),
            Some("https://mirror.example/alpine".to_string())
        );
        // 非 http(s) 与含空白必须拒绝，不能默默写成固定源。
        assert!(apk_apply_target("ftp://mirror.example/alpine").is_err());
        assert!(apk_apply_target("https://mirror.example/al pine").is_err());
        assert_eq!(apk_base_of(""), "", "空文件 = 未固定，读取侧回到自动");
    }

    #[test]
    fn merge_keeps_other_keys() {
        let existing = r#"{"log-driver":"local","registry-mirrors":["https://old.example"]}"#;
        let out = merge_daemon_json(existing, &["https://new.example".into()]).unwrap();
        let v: Value = serde_json::from_str(&out).unwrap();
        assert_eq!(v["log-driver"], "local");
        assert_eq!(v["registry-mirrors"][0], "https://new.example");
    }

    #[test]
    fn invalid_daemon_json_is_rejected_not_overwritten() {
        assert!(merge_daemon_json("{oops", &["https://a.example".into()]).is_err());
    }

    #[test]
    fn mirror_comparison_ignores_trailing_slash_and_case() {
        let want = vec!["https://A.example".to_string()];
        assert!(same_mirrors(&["https://a.example/".to_string()], &want));
        assert!(!same_mirrors(&[], &want));
    }

    #[test]
    fn challenge_and_layer_parsing() {
        let ch = r#"Bearer realm="https://auth.docker.io/token",service="registry.docker.io""#;
        assert_eq!(
            challenge_field(ch, "realm").as_deref(),
            Some("https://auth.docker.io/token")
        );
        let index = json!({ "manifests": [
            { "digest": "sha256:arm", "platform": { "os": "linux", "architecture": "arm64" } },
            { "digest": "sha256:amd", "platform": { "os": "linux", "architecture": "amd64" } }
        ]});
        assert_eq!(child_for_amd64(&index).as_deref(), Some("sha256:amd"));
    }
}
