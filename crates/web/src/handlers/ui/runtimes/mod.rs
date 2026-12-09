//! 运行环境管理端点：列表/详情/日志、目录与版本、安装与配置动作。
//!
//! 子模块按端点族拆开，路由表留在本文件。

use std::sync::Arc;

use axum::routing::{get, post};
use axum::Router;

#[allow(unused_imports)]
use super::*;

mod actions;
mod catalog;
mod views;

pub(super) use actions::*;
pub(super) use catalog::*;
pub(super) use views::*;

pub(super) fn router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/ui/v1/runtimes", get(runtimes).post(runtime_create))
        .route("/ui/v1/runtimes/catalog", get(runtime_catalog))
        .route("/ui/v1/runtimes/versions", get(runtime_versions))
        .route(
            "/ui/v1/runtimes/images",
            get(runtime_images).post(runtime_images_save),
        )
        .route("/ui/v1/runtimes/{id}", get(runtime_detail))
        .route("/ui/v1/runtimes/{id}/logs", get(runtime_logs))
        .route("/ui/v1/runtimes/{id}/{action}", post(runtime_action))
        .route("/ui/v1/runtimes/{id}/config", post(runtime_config_save))
        .route(
            "/ui/v1/runtimes/{id}/node-config",
            post(runtime_node_config_save),
        )
        .route("/ui/v1/runtimes/{id}/port", post(runtime_port_save))
        .route("/ui/v1/runtimes/{id}/publish", post(runtime_publish_save))
        .route("/ui/v1/runtimes/{id}/clone", post(runtime_clone))
        .route(
            "/ui/v1/runtimes/{id}/extensions",
            post(runtime_extensions_save),
        )
        .route(
            "/ui/v1/runtimes/{id}/extensions/change",
            post(runtime_extension_change),
        )
        .route(
            "/ui/v1/runtimes/{id}/extensions/batch",
            post(runtime_extensions_batch),
        )
        .route(
            "/ui/v1/runtimes/{id}/extensions/pecl",
            post(runtime_pecl_install),
        )
        .route(
            "/ui/v1/runtimes/{id}/config-file",
            post(runtime_config_file_save),
        )
        .route("/ui/v1/runtimes/{id}/probe", post(runtime_probe))
        .route(
            "/ui/v1/runtimes/{id}/unbind-site",
            post(runtime_unbind_site),
        )
}
