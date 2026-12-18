//! 授权唯一入口：**动作注册表 → 权限 → 判定**。
//!
//! 全仓库只有 [`authorize`] 一个判定入口：读端点经 `guard::action`（SSE 日志流等
//! handler 直接调本函数），写路径经 `guard::write`（或需要分步/审计时拆开的
//! `guard::action` / `authorize` + `guard::csrf`），最终都落到这里查表。`/ui/v1` 已零权限
//! 直判（2026-12-13 那批迁入 13 处写入口 + 9 处读端点，其余入口此前已走注册表）；
//! `user.can` 只用于模板与菜单的按钮显隐（展示），不承担拦截。
//!
//! 判定本体是 [`handlers::require_permission`]，它读 `skiff_model::Permission` 这张
//! 唯一矩阵；这里只把「哪个动作需要什么权限」交给注册表。
//!
//! 新增端点先登记动作（读端点同样要登记，见 `RUNTIME_READ` / `WEB_READ`），再接 `guard`。
//! 不要再加「按权限直判」的本地封装：`require_admin` 一类已在 2026-11-16 收口时清零。

use skiff_app::actions::{self, Action, ActionSpec};

use crate::error::AppError;
use crate::handlers;
use skiff_app::CurrentUser;

/// 校验当前主体能否执行动作；成功返回动作声明，便于审计与后续分发。
pub fn authorize(user: &CurrentUser, action: Action) -> Result<&'static ActionSpec, AppError> {
    let spec = actions::spec(action);
    if let Some(permission) = spec.permission {
        handlers::require_permission(user, permission)?;
    }
    Ok(spec)
}
#[cfg(test)]
mod tests {
    use super::*;
    use skiff_app::actions::*;
    use skiff_model::{Permission, Role};
    use skiff_store::User;

    fn user(role: Role) -> CurrentUser {
        CurrentUser {
            user: User {
                id: 1,
                username: format!("{role:?}"),
                password_hash: String::new(),
                role,
                totp_secret: None,
                totp_enabled: false,
                must_change_password: false,
                created_at: 0,
            },
            session_id: "test-session".into(),
            session_token: "test-token".into(),
            scopes: None,
        }
    }

    fn is_forbidden<T>(result: Result<T, AppError>) -> bool {
        matches!(result, Err(AppError::Forbidden(_)))
    }

    #[test]
    fn viewer_cannot_execute_admin_or_operator_actions() {
        let viewer = user(Role::Viewer);
        assert!(is_forbidden(authorize(&viewer, SITE_DELETE)));
        assert!(is_forbidden(authorize(&viewer, FILE_WRITE)));
        assert!(is_forbidden(authorize(&viewer, CONTAINER_START)));
        assert!(is_forbidden(authorize(&viewer, PLUGIN_INSTALL)));
    }

    #[test]
    fn operator_can_operate_but_not_destroy_or_exec() {
        let operator = user(Role::Operator);
        assert!(authorize(&operator, CONTAINER_START).is_ok());
        assert!(authorize(&operator, CONTAINER_STOP).is_ok());
        assert!(is_forbidden(authorize(&operator, CONTAINER_REMOVE)));
        assert!(is_forbidden(authorize(&operator, CONTAINER_EXEC)));
        assert!(is_forbidden(authorize(&operator, SITE_CREATE)));
        assert!(is_forbidden(authorize(&operator, PLUGIN_INSTALL)));
    }

    #[test]
    fn admin_can_execute_registered_privileged_actions() {
        let admin = user(Role::Admin);
        for spec in ACTIONS {
            assert!(
                authorize(&admin, spec.action).is_ok(),
                "Admin 被拒绝了已登记动作 {}",
                spec.id
            );
        }
    }

    #[test]
    fn extractor_protected_actions_match_extractors() {
        // 插件页/RPC 用 `PluginManagerUser` 提取器守门（不走 `guard`）：
        // 注册表必须是 PluginManage，否则提取器与动作端点会给出两种结论。
        for action in [
            PLUGIN_INSTALL,
            PLUGIN_CONFIRM,
            PLUGIN_TOGGLE,
            PLUGIN_REMOVE,
            PLUGIN_RPC,
        ] {
            assert_eq!(
                actions::spec(action).permission,
                Some(Permission::PluginManage),
                "{} 与 PluginManagerUser 提取器口径不一致",
                action
            );
        }
        // 容器 exec 票据由 `AdminUser` 提取器 + `Verb::Exec` 双重守门，
        // 注册表这一档只能是 `DockerExec`（Admin 也满足它）。
        assert_eq!(
            actions::spec(CONTAINER_EXEC).permission,
            Some(Permission::DockerExec)
        );
    }

    /// 2026-12-13 从 `guard::permission` / `require_permission` / `authorize_for` 迁到
    /// 注册表的入口：权限结论必须与迁移前完全一致（本项只搬判定入口，不改可达性）。
    ///
    /// `RUNTIME_READ` / `WEB_READ` 是读端点那一批：列表、详情、目录、版本清单、镜像标签、
    /// nginx 状态/日志/安装进度/模块构建进度，迁移前都是 `authorize_for(Admin)`。
    #[test]
    fn migrated_guards_keep_previous_permissions() {
        let cases = [
            (AUDIT_READ, Permission::AuditRead),
            (RUNTIME_LOGS, Permission::Admin),
            (RUNTIME_READ, Permission::Admin),
            (WEB_READ, Permission::Admin),
            (SETTINGS_PANEL_UPDATE, Permission::Admin),
            (SETTINGS_CATALOG_SAVE, Permission::Admin),
            (SETTINGS_THEME_SAVE, Permission::Admin),
            (SETTINGS_DOCKER_DAEMON_SAVE, Permission::Admin),
            (SETTINGS_UPGRADE_DOWNLOAD, Permission::Admin),
            (PLUGIN_INSTALL, Permission::PluginManage),
            (PLUGIN_CONFIRM, Permission::PluginManage),
            (PLUGIN_TOGGLE, Permission::PluginManage),
            (PLUGIN_REMOVE, Permission::PluginManage),
            (FILE_MKDIR, Permission::Admin),
            (FILE_RENAME, Permission::Admin),
        ];
        for (action, permission) in cases {
            assert_eq!(
                actions::spec(action).permission,
                Some(permission),
                "{} 的注册表权限与迁移前的直判口径不一致",
                action
            );
        }
    }

    #[test]
    fn converted_handler_groups_match_old_admin_helper() {
        // 站点/运行时/文件/任务/网站配置/作业原先统一走 `require_admin`，
        // 收口后必须仍是 Admin。
        for action in [
            SITE_CREATE,
            RUNTIME_CREATE,
            FILE_BROWSE,
            TASK_TOGGLE,
            WEB_CONFIG_MAIN_SAVE,
            JOB_CANCEL,
        ] {
            assert_eq!(
                actions::spec(action).permission,
                Some(Permission::Admin),
                "{} 与旧 require_admin 口径不一致",
                action
            );
        }
    }
}
