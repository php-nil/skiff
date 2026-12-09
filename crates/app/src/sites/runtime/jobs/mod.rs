//! 运行环境安装执行体、任务中心适配与扩展安装器。
//!
//! 属于 `sites::runtime` 子模块；与 `mod.rs` / `php.rs` 共同组成 `impl AppState`。
//!
//! **子模块**：`job.rs` 作业状态机原语（推进/结算/日志），`install.rs` 运行环境安装，
//! `extension.rs` 扩展（内置/PECL/批量）安装与重试。三者都是 `impl AppState` 的方法，
//! 拆开只为按关注点分文件，调用面完全不变。

#![allow(unused_imports)]

use std::sync::Arc;

use skiff_docker::Verb;
use skiff_store::{NewRuntime, Runtime};

use super::*;
use crate::jobs as app_jobs;
use crate::sites::runtime_catalog;
use crate::AppState;

mod extension;
mod install;
mod job;
