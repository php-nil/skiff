//! 跨页面复用的中文文案映射：任务/作业状态、运行环境扩展来源、商店目录状态、审计分类、
//! 目录行的撤包与兼容性文案。
//!
//! App 只输出稳定枚举值（`as_str`），这六类的文案集中在这里，SDUI 与模板共用；
//! 只在一处出现、且与配色 class 或视图语义绑定的文案（站点/容器/插件状态）
//! 留在各自的 handler，避免为「统一」而制造跨模块耦合。

use skiff_app::catalog::{CatalogState, Compat, Takedown};
use skiff_app::jobs::JobStatus;
use skiff_app::sites::runtime_catalog::ExtSource;
use skiff_app::sites::RuntimeJobState;
use skiff_model::AuditCategory;

/// 审计分类的展示文案（`AuditCategory` 定义在 `skiff-model`，文案按 AGENTS.md §4.1 留在 web 层）。
pub fn audit_category(category: AuditCategory) -> &'static str {
    match category {
        AuditCategory::Auth => "认证与账号",
        AuditCategory::Site => "站点",
        AuditCategory::Docker => "容器与镜像",
        AuditCategory::Files => "文件",
        AuditCategory::Plugin => "插件",
        AuditCategory::Task => "任务",
        AuditCategory::System => "系统",
        AuditCategory::Other => "其他",
    }
}

pub fn job_status(status: JobStatus) -> &'static str {
    match status {
        JobStatus::Queued => "排队中",
        JobStatus::Running => "执行中",
        JobStatus::Succeeded => "已完成",
        JobStatus::Failed => "失败",
        JobStatus::Cancelled => "已取消",
    }
}

pub fn runtime_job_state(state: RuntimeJobState) -> &'static str {
    match state {
        RuntimeJobState::Queued => "排队中",
        RuntimeJobState::Running => "执行中",
        RuntimeJobState::Done => "已完成",
        RuntimeJobState::Failed => "失败",
    }
}

pub fn ext_source(source: ExtSource) -> &'static str {
    match source {
        ExtSource::Builtin => "镜像内置",
        ExtSource::Build => "源码内置",
        ExtSource::Pecl => "PECL",
    }
}

pub fn catalog_state(state: CatalogState) -> &'static str {
    match state {
        CatalogState::Disabled => "未启用",
        CatalogState::Fresh => "已更新",
        CatalogState::Cached => "目录未更新",
        CatalogState::Offline => "离线",
        CatalogState::Rejected => "校验失败",
    }
}

/// 目录行的一列：撤回 / 下架 / EOL 的简短说明（表格里要短）。
pub fn takedown_row(takedown: &Takedown) -> String {
    match takedown {
        Takedown::Revoked { reason } => format!("已撤回：{reason}"),
        Takedown::Yanked {
            reason: Some(reason),
        } => format!("已下架：{reason}"),
        Takedown::Yanked { reason: None } => "已下架".into(),
        Takedown::Eol { date } => format!("已 EOL（{date}）"),
    }
}

/// 已安装插件的警示条：说明服务端为什么撤掉这个版本（信息量比表格一列更多）。
pub fn takedown_notice(takedown: &Takedown) -> String {
    match takedown {
        Takedown::Revoked { reason } => format!("该版本已被服务端撤回：{reason}"),
        Takedown::Yanked {
            reason: Some(reason),
        } => format!("该版本已被服务端下架：{reason}"),
        Takedown::Yanked { reason: None } => {
            "该版本已被服务端下架（yanked），请升级到新版本".into()
        }
        Takedown::Eol { date } => format!("该版本已 EOL（{date}）"),
    }
}

/// 目录行的兼容性列：插件报 API 等级与能力依赖，其余报内核下限。
pub fn compat(compat: &Compat) -> String {
    match compat {
        Compat::Plugin { api, requires } if requires.is_empty() => format!("API {api}"),
        Compat::Plugin { api, requires } => format!("API {api} · {}", requires.join(", ")),
        Compat::App { min_kernel } => format!("内核 ≥ {min_kernel}"),
        Compat::Runtime {
            api_min,
            default: true,
        } => format!("内核 ≥ {api_min} · 默认"),
        Compat::Runtime {
            api_min,
            default: false,
        } => format!("内核 ≥ {api_min}"),
        Compat::Upgrade { min_from, arch } => format!("≥ {min_from} · {arch}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// 三类撤包事实都要有可读文案，且原因原样透出（撤回原因来自服务端）。
    #[test]
    fn takedown_copy_keeps_server_reason() {
        let revoked = Takedown::Revoked {
            reason: "private key leaked".into(),
        };
        assert!(takedown_row(&revoked).contains("private key leaked"));
        assert!(takedown_notice(&revoked).contains("private key leaked"));

        let yanked = Takedown::Yanked {
            reason: Some("policy violation".into()),
        };
        assert_eq!(takedown_row(&yanked), "已下架：policy violation");
        assert!(takedown_notice(&yanked).contains("policy violation"));
        assert_eq!(takedown_row(&Takedown::Yanked { reason: None }), "已下架");

        let eol = Takedown::Eol {
            date: "2030-12-31".into(),
        };
        assert_eq!(takedown_row(&eol), "已 EOL（2030-12-31）");
    }

    #[test]
    fn compat_copy_covers_each_kind() {
        assert_eq!(
            compat(&Compat::Plugin {
                api: "1.3".into(),
                requires: vec![],
            }),
            "API 1.3"
        );
        assert_eq!(
            compat(&Compat::Plugin {
                api: "1.3".into(),
                requires: vec!["docker".into(), "fs".into()],
            }),
            "API 1.3 · docker, fs"
        );
        assert_eq!(
            compat(&Compat::App {
                min_kernel: "1.2.0".into(),
            }),
            "内核 ≥ 1.2.0"
        );
        assert_eq!(
            compat(&Compat::Runtime {
                api_min: "1.0".into(),
                default: true,
            }),
            "内核 ≥ 1.0 · 默认"
        );
        assert_eq!(
            compat(&Compat::Upgrade {
                min_from: "1.0.0".into(),
                arch: "x86_64".into(),
            }),
            "≥ 1.0.0 · x86_64"
        );
    }
}
