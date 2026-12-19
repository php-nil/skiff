//! 站点对象生命周期：建站/删除、域名别名、vhost、TLS、日志与目录浏览。
//!
//! 运行环境与容器编排在 `sites::runtime`；目录布局在 `sites::layout`。
//!
//! **子模块划分**（纯移动，行为不变）：`nginx.rs` 激活与 worker 探测、`cert.rs`
//! 证书成对替换与配置回滚、`settings.rs` 站点设置、`install.rs` Web 环境安装作业、
//! `site.rs` 站点生命周期；`vhost.rs` / `tls.rs` 仍各自承载 vhost 与证书入口。
//!
//! `#![allow(unused_imports)]` 是子模块 prelude：`use super::*` 让各子文件直接拿到
//! `sites` 的公共件与 `use` 绑定，口径同 `handlers/ui/mod.rs`（见审计 §2 N31）。

#![allow(unused_imports)]

use std::path::{Path, PathBuf};
use std::sync::Arc;

use skiff_docker::ContainerRow;
use skiff_model::{is_absolute, normalize_dir, within, within_root};
use skiff_store::{Site, TYPE_PROXY, TYPE_RUNTIME, TYPE_STATIC};

use super::*;
use crate::admin_fs::AdminFs;
use crate::time_fmt::unix_now;
use crate::AppState;

mod cert;
mod install;
mod nginx;
mod settings;
mod site;
pub mod tls;
pub mod vhost;

use cert::{remove_quietly, restore_conf_snapshot};
pub(crate) use cert::{replace_cert_pair, CertPairError};
use nginx::DockerNginx;
pub(crate) use nginx::{activate_with, is_nginx_comm, parse_worker_probe, reload_nginx_locked};
pub(crate) use nginx::{NginxActivation, NginxControl};
