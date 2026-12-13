//! 读模型（read model）：`/ui/v1` 页面取数的只读编排。
//!
//! 这里只做「取数 + 领域派生」，不含路由、模板与 JSON 形状；`handlers` 负责把
//! 结果映射成 DTO。读模型住在本 crate（而非 `skiff-app`）是 2026-12-11 的归位：
//! SSR 壳页迁到 budding 后它只剩表现层一个消费方，留在装配层等于让内核沉淀视图。

pub mod plugins;
pub mod resources;
pub mod runtimes;
pub mod settings;
pub mod sites;
pub mod store;
