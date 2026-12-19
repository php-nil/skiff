//! 内核自带「网站」：运行环境（OpenResty + PHP-FPM）与站点闭环。
//!
//! 分层：这里只依赖下层的 `skiff_store` / `skiff_docker`，不含路由与模板；
//! 所有动词都经 `DockerService::execute` 单点分发，不自己拼 Engine HTTP。
//!
//! 宿主目录约定（`web_root` 默认 `/www`，**一个站点一个目录**）：
//!
//! ```text
//! /www/sites/<域名>/
//!   index/  网站根目录（文档根）
//!   log/    access.log / error.log
//!   ssl/    cert.pem / key.pem
//!   conf/   <域名>.conf（停止时改名 .conf.disabled）
//! ```
//!
//! 备份 `/www/sites/<域名>/` 即备份整站。内核公共配置（默认站、兜底站、站点
//! include 入口）仍在 `/www/nginx/conf.d`（挂到容器 `/etc/nginx/conf.d`）；
//! 每个 PHP 实例一个独立 socket：`/www/runtime/php/<name>/php-fpm.sock`。
//!
//! nginx 容器整目录挂载 `/www`，PHP 容器同样挂载 `/www`（每版本一个容器、
//! 一个池配置与一个 socket）。nginx 使用 host 网络直接监听宿主 80；PHP-FPM
//! 只走 unix socket，不暴露 9000。
//!
//! Node.js / Rust 容器接入专用 bridge [`SITE_NETWORK`] 并持有内核静态分配的
//! 地址（`site_runtimes.container_ip`），**不使用 host 网络、不发布宿主端口**；
//! 站点 vhost 只反代 `http://<container_ip>:<port>`。对外发布是显式可选项
//! （`publish_port`）。容器内路径一律由 [`SiteSettings::container_path`] 从
//! 宿主路径换算，禁止手拼；vhost 中也禁止出现 `127.0.0.1:<端口>` 形态的上游。

#![allow(unused_imports)]

use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use skiff_docker::{ContainerSpec, DockerParams, Mount, Verb};
use skiff_store::{NewSite as StoreNewSite, Runtime};

use crate::jobs as app_jobs;
use crate::AppState;

mod backup;
mod crud;
mod guard;
mod health;
mod install;
mod layout;
mod logs;
mod modules;
mod network;
mod runtime;
pub mod runtime_catalog;
mod spec;
mod vhost;
pub use backup::*;
pub(crate) use crud::NginxActivation;
pub use guard::*;
pub use health::*;
pub use install::{InstallLock, InstallLocks, InstallProgress, InstallStep, SiteEnvStatus};
pub use layout::*;
pub use logs::*;
pub use network::*;
pub use runtime::NODE_HEALTH_BUDGET;
pub use spec::*;
pub use vhost::*;

/// nginx 配置/证书写入与重载的进程内串行锁。
///
/// 证书与私钥是两个文件，各自 `rename` 之间存在一个极短窗口。任何在这期间
/// 重新读取配置的 nginx（保存 vhost、TLS 变更、证书上传、巡检）都可能读到
/// 「新证书 + 旧私钥」并报 `key values mismatch`。因此：
/// - 写对的一方持锁完成两次 `rename` 与随后的 reload；
/// - 所有会让 nginx 重新加载配置的动作（含定时巡检）都先取同一把锁。
pub fn nginx_write_lock() -> &'static tokio::sync::Mutex<()> {
    static LOCK: std::sync::OnceLock<tokio::sync::Mutex<()>> = std::sync::OnceLock::new();
    LOCK.get_or_init(|| tokio::sync::Mutex::new(()))
}

pub const NGINX_CONTAINER: &str = "skiff-web-nginx";
/// 每个 PHP 实例一个独立容器：`skiff-php-<name>`。
pub const PHP_CONTAINER_PREFIX: &str = "skiff-php";

// 扩展 exec 的硬超时默认值在 `WebConfig`（单扩展 30 分钟、批量 60 分钟），
// 可用 `ext_exec_timeout_secs` / `ext_batch_timeout_secs` 或环境变量覆盖。
// 超时只停止等待（Docker 无 kill exec 接口），按失败结算并保留已采集输出尾巴。
/// 超时错误标记：`job_finish_err` 依据它把 `error_class` 记为 `timeout`。
const TIMEOUT_MARK: &str = "timeout: ";

/// 超时展示：秒级配置（测试用）不能显示成「0 分钟」。
fn fmt_timeout(d: std::time::Duration) -> String {
    let secs = d.as_secs();
    if secs >= 60 && secs.is_multiple_of(60) {
        format!("{} 分钟", secs / 60)
    } else {
        format!("{secs} 秒")
    }
}

/// 任务日志时间戳（本地时区，仅展示用）。
fn fmt_log_time(at: i64) -> String {
    use chrono::TimeZone;
    chrono::Local
        .timestamp_opt(at, 0)
        .single()
        .map(|t| t.format("%H:%M:%S").to_string())
        .unwrap_or_default()
}

/// 任务中心错误 → 站点错误：忙碌时给出可行动提示。
fn site_error_from_job(e: app_jobs::JobError) -> SiteError {
    match e {
        app_jobs::JobError::Busy(m) => SiteError::Conflict(format!(
            "该对象已有任务在执行（{m}），请等待完成或取消后再试"
        )),
        app_jobs::JobError::NotFound(m) | app_jobs::JobError::BadRequest(m) => {
            SiteError::BadRequest(m)
        }
        app_jobs::JobError::Store(m) => SiteError::Internal(m),
    }
}
/// 单文件日志轮转阈值（内核自己轮转，不依赖宿主 logrotate）。
pub const LOG_ROTATE_BYTES: u64 = 10 * 1024 * 1024;

/// 站点文档根目录名（`index`）；其余固定子目录见 `sites::layout`。
pub use skiff_model::SITE_INDEX_DIR;

/// 公共配置目录里的站点 include 入口：主配置 `include /etc/nginx/conf.d/*.conf`
/// 先加载本文件，再由它把各站点自己的 `conf/*.conf` 拉进来。
/// 文件名保持 `10-` 前缀，排在 `00-skiff-default.conf` / `00-skiff-fallback.conf` 之后。
pub const SITES_INCLUDE_CONF: &str = "10-skiff-sites.conf";

const KEY_PREFIX: &str = "sites.image_prefix";
const KEY_NGINX_IMAGE: &str = "sites.nginx_image";
const KEY_PHP_IMAGE: &str = "sites.php_image";
const KEY_MIRROR: &str = "sites.registry_mirror";

/// 默认站点 vhost：有默认站点时由代码生成，无默认站点时该文件不存在。
const DEFAULT_CONF: &str = "00-skiff-default.conf";
/// 兜底 vhost：始终存在。**无默认站点**时它是 80 端口的默认 server，未命中任何
/// 站点域名的裸访问返回 404；**有默认站点**时 `default_server` 由默认站接管，
/// 未知 Host 落到默认站（1Panel 行为），不再经过本文件。
const FALLBACK_CONF: &str = "00-skiff-fallback.conf";
// `server_name` 不能用 `_`：默认站 vhost 也用 `_`，nginx 会报
// "conflicting server name \"_\" on 0.0.0.0:80"。本文件只负责「没有默认站时的
// 裸访问 404」，用一个不会与站点域名冲突的保留名即可。
const FALLBACK_VHOST: &str =
    "# Skiff 兜底站点：无默认站点时，未命中任何站点域名的裸访问返回 404。\n\
     server {\n    listen 80;\n    server_name skiff-fallback;\n    return 404;\n}\n";

mod kinds;
mod model;

pub use kinds::*;
pub(crate) use kinds::{
    ensure_runtime_ready_for_start, parse_ini_assignments, parse_php_i, parse_size_mb,
    partial_delete_error, php_output_has_syntax_error, php_validation_warnings, socket_mode,
    vhost_check_main, RetryPlan,
};
pub use model::*;
pub(crate) use model::{
    cached_cert_text, file_stamp, parse_cert_text, tls_info_cache, verify_cert_pair,
};
