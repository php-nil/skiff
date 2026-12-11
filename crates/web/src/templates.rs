//! 唯一的 askama 模板上下文：错误页（`templates/error.html`）。
//!
//! 壳页与各业务页面已全部迁到 budding 运行时，SSR 时代的行视图类型
//! （容器行、作业行、站点备份区块等）一度沉淀在这里，实际消费方只有 `/ui/v1`
//! 的 DTO 映射——每个类型都被「生产函数 + 逐字段搬运」多绕了一层。2026-12-11
//! 起这些形状归 `handlers/ui/dto/*`，由生产函数直接产出，本文件只剩错误页。

use askama::Template;

#[derive(Template)]
#[template(path = "error.html")]
pub struct ErrorPage {
    pub code: u16,
    pub title: String,
    pub message: String,
    pub prefix: String,
}

/// 安全入口前缀的进程级副本。
///
/// 错误页要在拿不到 `AppState` 的场景下也能渲染（中间件提前拒绝、路由 404、
/// 会话过期），而 `IntoResponse` 没有状态入参；前缀在一次启动内是常量，
/// 由 `router()` 组装时写入一次即可。
static ENTRY_PREFIX: std::sync::OnceLock<String> = std::sync::OnceLock::new();

pub fn set_entry_prefix(p: &str) {
    let _ = ENTRY_PREFIX.set(p.to_string());
}

pub fn entry_prefix() -> &'static str {
    ENTRY_PREFIX.get().map(|s| s.as_str()).unwrap_or("")
}
