//! `/ui/v1` 写入口的统一门禁：动作权限与 CSRF。
//!
//! 顺序固定为「先权限、后 CSRF」：无权限的主体立即得到 `auth.forbidden`，
//! 不会因为令牌缺失/失效先看到 `auth.csrf_invalid`。需要读取对象才能判定的
//! 对象级授权（Docker protected 对象）仍放在 CSRF 之后，先用
//! `policy.check(actor, verb, None)` 做角色门，再解析对象做完整判定。

use axum::http::request::Parts;
use skiff_app::actions::Action;

use crate::error::ApiError;
use skiff_app::{AppState, CurrentUser};

/// 写请求先过 `x-csrf-token`。
pub(super) fn csrf(state: &AppState, user: &CurrentUser, parts: &Parts) -> Result<(), ApiError> {
    crate::handlers::check_csrf_header(state, user, parts).map_err(ApiError)
}

/// 按动作注册表判定权限（错误映射为 JSON 信封）。
pub(super) fn action(user: &CurrentUser, action: Action) -> Result<(), ApiError> {
    crate::authz::authorize(user, action)
        .map(|_| ())
        .map_err(ApiError)
}

/// 常见写入口：动作权限 → CSRF。
///
/// 写路径的默认选择；读端点用 [`action`]。需要分别处理拒绝审计或分步校验的写入口
/// 改用 [`action`] + [`csrf`] 显式串行（顺序仍是先权限后 CSRF）。两者都查动作注册表，
/// `/ui/v1` 因而没有任何按权限直判的旁路——读端点缺动作就补一条读动作
/// （`RUNTIME_READ` / `WEB_READ`），不要重新引入 `authorize_for` 这类封装。
pub(super) fn write(
    state: &AppState,
    user: &CurrentUser,
    parts: &Parts,
    action: Action,
) -> Result<(), ApiError> {
    self::action(user, action)?;
    csrf(state, user, parts)
}
