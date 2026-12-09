//! 审计字段草稿：避免每个调用点写 10 个参数。

use super::*;

pub(crate) struct AuditArgs {
    pub action: AuditAction,
    pub result: AuditResult,
    pub src: Option<String>,
    pub dst: Option<String>,
    pub site: Option<String>,
    pub protected: bool,
    pub bytes: u64,
    pub code: Option<String>,
    pub hash: Option<String>,
    pub detail: Option<String>,
}

impl AuditArgs {
    pub(crate) fn new(action: AuditAction, result: AuditResult) -> Self {
        Self {
            action,
            result,
            src: None,
            dst: None,
            site: None,
            protected: false,
            bytes: 0,
            code: None,
            hash: None,
            detail: None,
        }
    }

    pub(crate) fn set_from_resolved(&mut self, r: &ResolvedPath) {
        self.src = Some(r.path.display().to_string());
        self.site = r.site.clone();
        self.protected = r.protected;
    }

    pub(crate) fn destination(&mut self, r: &ResolvedPath) {
        self.dst = Some(r.path.display().to_string());
        if self.site.is_none() {
            self.site = r.site.clone();
        }
        self.protected |= r.protected;
    }
}

pub(crate) fn ok_args(action: AuditAction) -> AuditArgs {
    AuditArgs {
        action,
        result: AuditResult::Ok,
        src: None,
        dst: None,
        site: None,
        protected: false,
        bytes: 0,
        code: None,
        hash: None,
        detail: None,
    }
}

pub(crate) fn err_args(action: AuditAction, e: &FsError) -> AuditArgs {
    AuditArgs {
        action,
        result: if e.audit_result() == "deny" {
            AuditResult::Deny
        } else {
            AuditResult::Fail
        },
        src: None,
        dst: None,
        site: None,
        protected: false,
        bytes: 0,
        code: Some(e.code().to_string()),
        hash: None,
        detail: None,
    }
}

/// 管理员可操作全部条目；其他主体只能操作自己创建且未恢复/未清除的条目。
pub(crate) fn can_touch_entry(p: &Principal, entry: &TrashEntry) -> bool {
    p.subject().is_admin()
        || (p.subject().actor_type() == entry.actor_type
            && p.subject().actor_id() == entry.actor_id)
}
