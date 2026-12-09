//! 运行环境：容器编排、镜像、扩展安装与 PHP/Node 配置。
//!
//! 动词仍经 `DockerService::execute` 单点分发；这里只承载 `AppState` 上运行
//! 环境相关的方法，站点对象生命周期在 `sites::crud`。

#![allow(unused_imports)]

use std::path::{Path, PathBuf};
use std::sync::Arc;

use skiff_docker::{DockerParams, Verb};
use skiff_store::{NewRuntime, Runtime};

use super::*;
use crate::sites::runtime_catalog;
use crate::AppState;

/// Node.js 启停后等待应用可响应的上限。
///
/// 「启动/重启」在 UI 请求路径上同步执行，等待必须短于 web 层 30 秒请求超时，
/// 否则用户只会看到 504，而拿不到「未通过健康检查」这个真实结论。web 侧有单测
/// 锁定这个大小关系。
pub const NODE_HEALTH_BUDGET: std::time::Duration = std::time::Duration::from_secs(20);

pub mod jobs;
pub mod php;

mod edit;
mod view;
