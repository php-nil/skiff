//! 管理员侧文件服务：把 `skiff-fs` 接线到内核 Web 层。
//!
//! 设计口径（已批准）：内核持有的是 **fs 能力面的管理员客户端**，不是把宿主
//! 文件业务塞回内核业务层——授权、原子写、路径锁、审计全部由 `skiff-fs` 完成，
//! 本模块只负责三件事：
//!
//! 1. 用管理员主体（`Subject::Admin`）调用原语；
//! 2. 在 IO 前对内核数据根（`data/`、`data/plugins`、`data/official`）做硬拒，
//!    即使管理员不受 `path:` 授权根限制；
//! 3. 把审计事件落到现有 `audit` 表（actor=管理员，来源列写 `web`）。
//!
//! 回收站与配额：`FsConfig` 已带 `trash` 与 `QuotaTracker`，第一步页面删除走
//! `permanent = true`（无回收站 UI）；第二步接入 SQLite 回收站时把这里换成
//! `permanent = false` 即可，调用方不需要改。

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;

use serde::Serialize;
use skiff_fs::{
    ArchiveFormat, ArchiveRequest, AuditEvent, AuditSink, ClearTrashOutcome, ExtractRequest, Fs,
    FsConfig, FsError, ListRequest, OpContext, Principal, QuotaLimit, QuotaSnapshot, QuotaTracker,
    QuotaUsage, ReadRequest, RestoreOutcome, TrashConfig, TrashEntry, TrashKind, TrashStore,
    WriteMode, WriteRequest, MAX_FILE_BYTES, MAX_REQUEST_BYTES,
};
use skiff_store::{Db, QuotaRow, TrashRow};

use crate::WebConfig;

/// 文件原语错误在本模块公开：Web 层把 `code()/message()` 直接映射成 JSON。
pub use skiff_fs::FsError as FsErr;
/// Web 层只借用路径类型做下载分流，不直接依赖 `skiff-fs`。
pub use skiff_fs::PathKind as FsPathKind;

/// 页面可编辑文件上限：与单次读写上限一致（256 KiB）。
pub const MAX_EDIT_BYTES: usize = MAX_REQUEST_BYTES;

#[derive(Debug, Serialize)]
pub struct Listing {
    /// 归一后的目录绝对路径。
    pub path: String,
    pub parent: Option<String>,
    pub entries: Vec<DirEntry>,
    /// 条目数超过一页，页面只展示第一页。
    pub truncated: bool,
}

#[derive(Debug, Serialize)]
pub struct DirEntry {
    pub name: String,
    pub dir: bool,
    pub symlink: bool,
    pub size: u64,
    pub mtime: Option<i64>,
    /// Unix 权限位（`0o7777` 以内）；非 Unix 平台为 `None`。
    pub mode: Option<u32>,
    /// `<uid>:<gid>`；非 Unix 平台为 `None`。
    pub owner: Option<String>,
    pub nlink: u64,
    pub link_target: Option<String>,
}

/// 「文件管理」左栏目录树的根入口（服务端只提供根，子节点按需展开）。
#[derive(Debug, Clone, Serialize)]
pub struct RootEntry {
    pub label: String,
    pub path: String,
}

#[derive(Debug, Serialize)]
pub struct FileText {
    pub path: String,
    pub text: String,
    /// 磁盘上的真实大小。
    pub size: u64,
    /// 超过编辑上限、只返回了第一段；页面必须只读。
    pub truncated: bool,
}

#[derive(Debug, Serialize)]
pub struct WriteResult {
    pub path: String,
    pub size: u64,
    pub sha256: String,
}

/// 删除结果：`trash_id` 非空表示已移入回收站，页面据此提示可恢复。
#[derive(Debug, Serialize)]
pub struct RemoveResult {
    pub path: String,
    pub trash_id: Option<String>,
}

/// 复制/移动结果（移动复用 `rename`）。
#[derive(Debug, Serialize)]
pub struct CopyResult {
    pub from: String,
    pub to: String,
    pub bytes: u64,
    pub entries: u64,
}

/// 权限修改结果（`previous` 为改前权限位，供页面提示）。
#[derive(Debug, Serialize)]
pub struct ChmodResult {
    pub path: String,
    pub mode: u32,
    pub previous: Option<u32>,
}

/// 属主修改结果；`root_owned` 为真时页面必须显式提示「属主改为 root」。
#[derive(Debug, Serialize)]
pub struct ChownResult {
    pub path: String,
    pub owner: String,
    pub root_owned: bool,
}

/// 压缩结果（`skipped_*` 为未进入压缩包的符号链接/特殊文件数）。
#[derive(Debug, Serialize)]
pub struct ArchiveResult {
    pub path: String,
    pub bytes: u64,
    pub entries: u64,
    pub skipped_symlinks: u64,
    pub skipped_special: u64,
}

/// 解压结果；跳过的链接/特殊文件单独回报，页面不静默。
#[derive(Debug, Serialize)]
pub struct ExtractResult {
    pub dest: String,
    pub files: u64,
    pub bytes: u64,
    pub skipped_symlinks: u64,
    pub skipped_special: u64,
}

/// 回收站条目视图（不暴露内部落点 `trash_path`）。
#[derive(Debug, Serialize)]
pub struct TrashItem {
    pub id: String,
    pub original_path: String,
    pub kind: String,
    pub size: u64,
    pub files: u64,
    pub deleted_at: i64,
    pub expires_at: i64,
    pub actor_type: String,
    pub actor_id: String,
    pub site: Option<String>,
}

impl From<TrashEntry> for TrashItem {
    fn from(e: TrashEntry) -> Self {
        Self {
            id: e.id,
            original_path: e.original_path,
            kind: e.kind.as_str().to_string(),
            size: e.size,
            files: e.files,
            deleted_at: e.deleted_at,
            expires_at: e.expires_at,
            actor_type: e.actor_type,
            actor_id: e.actor_id,
            site: e.site,
        }
    }
}

fn entry_from_row(row: TrashRow) -> TrashEntry {
    let kind = match row.kind.as_str() {
        "dir" => TrashKind::Dir,
        "symlink" => TrashKind::Symlink,
        _ => TrashKind::File,
    };
    TrashEntry {
        id: row.id,
        actor_type: row.actor_type,
        actor_id: row.actor_id,
        original_path: row.original_path,
        trash_path: row.trash_path,
        kind,
        size: row.size,
        files: row.files,
        mode: row.mode,
        owner: row.owner,
        sha256: row.sha256,
        site: row.site,
        protected: row.protected,
        deleted_at: row.deleted_at,
        expires_at: row.expires_at,
        nlink: row.nlink,
        restored_at: row.restored_at,
        purged_at: row.purged_at,
        quota_root: row.quota_root,
    }
}

fn row_from_entry(e: TrashEntry) -> TrashRow {
    TrashRow {
        id: e.id,
        actor_type: e.actor_type,
        actor_id: e.actor_id,
        original_path: e.original_path,
        trash_path: e.trash_path,
        kind: e.kind.as_str().to_string(),
        size: e.size,
        files: e.files,
        mode: e.mode,
        owner: e.owner,
        sha256: e.sha256,
        site: e.site,
        protected: e.protected,
        deleted_at: e.deleted_at,
        expires_at: e.expires_at,
        nlink: e.nlink,
        restored_at: e.restored_at,
        purged_at: e.purged_at,
        quota_root: e.quota_root,
    }
}

/// 回收站落点：SQLite `trash_entries`。写入失败不阻断文件操作，但下次列表
/// 会缺失该条目——调用方仍应先落盘成功再报告删除成功。
struct DbTrashStore {
    db: Arc<Db>,
}

impl TrashStore for DbTrashStore {
    fn insert(&self, entry: TrashEntry) {
        if let Err(e) = self.db.trash_insert(&row_from_entry(entry)) {
            tracing::warn!(error = %e, "回收站条目写入失败");
        }
    }

    fn get(&self, id: &str) -> Option<TrashEntry> {
        self.db.trash_get(id).ok().flatten().map(entry_from_row)
    }

    fn remove(&self, id: &str) -> Option<TrashEntry> {
        self.db.trash_remove(id).ok().flatten().map(entry_from_row)
    }

    fn mark_restored(&self, id: &str, ts: i64) -> Option<TrashEntry> {
        self.db
            .trash_mark_restored(id, ts)
            .ok()
            .flatten()
            .map(entry_from_row)
    }

    fn mark_purged(&self, id: &str, ts: i64) -> Option<TrashEntry> {
        self.db
            .trash_mark_purged(id, ts)
            .ok()
            .flatten()
            .map(entry_from_row)
    }

    fn list(&self) -> Vec<TrashEntry> {
        self.db
            .trash_live()
            .map(|rows| rows.into_iter().map(entry_from_row).collect())
            .unwrap_or_default()
    }
}

/// 配额缓存：SQLite `fs_quotas`。读路径每次查库（配额行数量很小）；
/// 写路径每次成功操作后增量修正，另有显式全量重扫。
struct DbQuotaTracker {
    db: Arc<Db>,
}

impl DbQuotaTracker {
    fn row_to_snapshot(row: QuotaRow) -> QuotaSnapshot {
        QuotaSnapshot {
            root: row.root_path,
            max_bytes: row.max_bytes,
            max_files: row.max_files,
            used_bytes: row.used_bytes,
            used_files: row.used_files,
            truncated: row.truncated,
            updated_at: row.scanned_at,
        }
    }
}

impl QuotaTracker for DbQuotaTracker {
    fn usage(&self, root: &Path) -> u64 {
        self.usage_stats(root).used_bytes
    }

    fn adjust(&self, root: &Path, delta: i64) {
        self.adjust_stats(root, delta, 0);
    }

    fn usage_stats(&self, root: &Path) -> QuotaUsage {
        self.db
            .fs_quota_get(&root.display().to_string())
            .ok()
            .flatten()
            .map(|row| QuotaUsage {
                used_bytes: row.used_bytes,
                used_files: row.used_files,
                truncated: row.truncated,
            })
            .unwrap_or_default()
    }

    fn adjust_stats(&self, root: &Path, delta_bytes: i64, delta_files: i64) {
        if let Err(e) =
            self.db
                .fs_quota_adjust(&root.display().to_string(), delta_bytes, delta_files)
        {
            tracing::warn!(root = %root.display(), error = %e, "配额增量修正失败");
        }
    }

    fn limit_for(&self, path: &Path) -> Option<QuotaLimit> {
        let rows = self.db.fs_quota_list().ok()?;
        rows.into_iter()
            .filter(|row| row.max_bytes.is_some() || row.max_files.is_some())
            .filter(|row| path.starts_with(Path::new(&row.root_path)))
            .max_by_key(|row| row.root_path.len())
            .map(|row| QuotaLimit {
                root: PathBuf::from(row.root_path),
                max_bytes: row.max_bytes,
                max_files: row.max_files,
            })
    }

    fn set_usage(&self, root: &Path, usage: QuotaUsage) {
        if let Err(e) = self.db.fs_quota_set_usage(
            &root.display().to_string(),
            usage.used_bytes,
            usage.used_files,
            usage.truncated,
            skiff_fs::now_secs(),
        ) {
            tracing::warn!(root = %root.display(), error = %e, "配额用量写入失败");
        }
    }

    fn set_limits(&self, root: &Path, max_bytes: Option<u64>, max_files: Option<u64>) {
        if let Err(e) =
            self.db
                .fs_quota_set_limits(&root.display().to_string(), max_bytes, max_files)
        {
            tracing::warn!(root = %root.display(), error = %e, "配额上限写入失败");
        }
    }

    fn clear_limits(&self, root: &Path) {
        if let Err(e) = self.db.fs_quota_clear_limits(&root.display().to_string()) {
            tracing::warn!(root = %root.display(), error = %e, "配额上限清除失败");
        }
    }

    fn snapshot(&self) -> Vec<QuotaSnapshot> {
        self.db
            .fs_quota_list()
            .map(|rows| rows.into_iter().map(Self::row_to_snapshot).collect())
            .unwrap_or_default()
    }
}

/// `skiff-fs` 审计落点：写现有 `audit` 表，`ip` 列记来源 `web`。
struct DbAuditSink {
    db: Arc<Db>,
}

impl AuditSink for DbAuditSink {
    fn record(&self, ev: AuditEvent) {
        let target = ev
            .dst_path
            .clone()
            .or_else(|| ev.src_path.clone())
            .unwrap_or_default();
        let detail = serde_json::json!({
            "channel": "web",
            "actor_type": ev.actor_type,
            "code": ev.code,
            "src": ev.src_path,
            "dst": ev.dst_path,
            "bytes": ev.bytes,
            "sha256": ev.sha256,
            "site": ev.site,
            "protected": ev.protected,
            "request_id": ev.request_id,
            "count": ev.count,
            "detail": ev.detail,
            "ts": ev.ts,
        })
        .to_string();
        // 审计写入失败不阻断文件操作（best-effort，与能力面一致），但必须留痕。
        if let Err(e) = self.db.audit(
            &ev.actor_id,
            "web",
            &ev.action,
            &target,
            &ev.result,
            &detail,
        ) {
            tracing::error!(error = %e, action = %ev.action, "文件操作审计写入失败");
        }
    }
}

/// 内核自身操作的审计主体。
///
/// 与登录用户、插件区分开：审计页一眼能看出「这是内核自己做的」，不是谁点的
/// 按钮。内核不需要授权根（它是授出方），但**每次写都要留一条记录**——这正是
/// 「用记录代替复杂权限配置」的落点。
pub const KERNEL_ACTOR: &str = "system";

pub struct AdminFs {
    pub(super) fs: Fs,
    pub(super) db: Arc<Db>,
    /// 内核受保护前缀（数据根 + 运行配置 + TLS 材料），与 `skiff-fs` 共用同一判定代数。
    pub(super) protected: Vec<PathBuf>,
    /// 左栏目录树的候选根（调用时再按存在性/保护规则过滤）。
    pub(super) root_candidates: Vec<RootEntry>,
    pub(super) seq: AtomicU64,
}

/// 手写 `Debug`：`Fs` 内部持有锁与审计汇，整体打印没有信息量，也容易把路径
/// 以外的内部状态带进日志；只暴露受保护前缀，够定位「为什么这个路径被拒」。
impl std::fmt::Debug for AdminFs {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("AdminFs")
            .field("protected", &self.protected)
            .finish_non_exhaustive()
    }
}

/// 计算内核受保护前缀：数据根、`plugins/`、`official/`、运行配置与 TLS 材料。
///
/// 只保护「碰了会让内核起不来」的路径；`config_path` 的父目录仅在其专用目录名为
/// `skiff` 时整体保护，避免把 `/etc` 这类宽目录顺手锁死。
pub fn kernel_protected_paths(
    data_dir: &Path,
    config_path: &Path,
    tls_cert: Option<&Path>,
    tls_key: Option<&Path>,
) -> Vec<PathBuf> {
    let mut out = Vec::new();
    for p in [
        data_dir.to_path_buf(),
        data_dir.join("plugins"),
        data_dir.join("official"),
        config_path.to_path_buf(),
    ] {
        push_protected(&mut out, &p);
    }
    if let Some(dir) = config_path.parent() {
        if dir.file_name().and_then(|s| s.to_str()) == Some("skiff") {
            push_protected(&mut out, dir);
        }
    }
    // 默认安装的专用配置目录（FTP/服务配置也在此），即使 config 被自定义也保护。
    push_protected(&mut out, Path::new("/etc/skiff"));
    for p in [tls_cert, tls_key].into_iter().flatten() {
        push_protected(&mut out, p);
    }
    out
}

fn push_protected(out: &mut Vec<PathBuf>, p: &Path) {
    if let Ok(canon) = std::fs::canonicalize(p) {
        if !out.contains(&canon) {
            out.push(canon);
        }
    }
    let lexical = p.to_path_buf();
    if !out.contains(&lexical) {
        out.push(lexical);
    }
}

fn data_protected_paths(data_dir: &Path) -> Vec<PathBuf> {
    let mut out = Vec::new();
    for p in [
        data_dir.to_path_buf(),
        data_dir.join("plugins"),
        data_dir.join("official"),
    ] {
        push_protected(&mut out, &p);
    }
    out
}

/// 左栏目录树的根入口：站点/运行环境/日志/Web 根 + 两个常用系统目录。
fn tree_roots(web_root: &Path) -> Vec<RootEntry> {
    let candidates = [
        (web_root.join("sites"), "站点目录"),
        (web_root.join("runtime"), "运行环境"),
        (web_root.join("log"), "Web 日志"),
        (web_root.to_path_buf(), "Web 根"),
        (PathBuf::from("/etc"), "系统 /etc"),
        (PathBuf::from("/opt"), "系统 /opt"),
    ];
    candidates
        .into_iter()
        .map(|(path, label)| RootEntry {
            label: label.to_string(),
            path: path.display().to_string(),
        })
        .collect()
}

mod kernel_ops;
#[cfg(test)]
mod tests;
mod user_ops;

pub(super) fn is_root(p: &Path) -> bool {
    p.parent().is_none() || p.components().count() <= 1
}
