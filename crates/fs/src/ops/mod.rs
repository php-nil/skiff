//! 内核文件原语操作面（契约 §3）：`list / stat / read / write / mkdir / rename /
//! copy / remove`，外加回收站 `restore / purge / prune`。
//!
//! 每笔操作都走同一条链路：`resolve`（授权 + 不跟随链接）→ 路径锁 → 实际 I/O
//! → 审计（成功逐条或聚合，失败逐条）。管理面与插件面的差异只在 `Principal`。

mod archive;
mod attr;
mod copy;
mod io;
mod mutate;

use std::path::PathBuf;
use std::sync::Arc;

use crate::audit::{AuditAction, AuditEvent, AuditResult, AuditSink};
use crate::config::{FsConfig, QuotaLimit, QuotaSnapshot, QuotaTracker, QuotaUsage};
use crate::error::{io_error, FsError};
use crate::lock::PathLocks;
use crate::path::{self, PathKind, PathMode, ResolvedPath};
use crate::subject::{Principal, Scope};
use crate::trash::{TrashEntry, TrashStore};

pub use archive::{ArchiveFormat, ArchiveOutcome, ArchiveRequest, ExtractOutcome, ExtractRequest};
pub use attr::{ChmodOutcome, ChownOutcome};
pub use copy::CopyLimits;

/// 一次调用的请求上下文：`request_id` 贯穿审计与错误返回；`now` 可注入便于测试。
#[derive(Debug, Clone)]
pub struct OpContext {
    pub request_id: String,
    pub now: i64,
}

impl OpContext {
    pub fn new(request_id: impl Into<String>) -> Self {
        Self {
            request_id: request_id.into(),
            now: now_secs(),
        }
    }

    pub fn at(request_id: impl Into<String>, now: i64) -> Self {
        Self {
            request_id: request_id.into(),
            now,
        }
    }
}

pub fn now_secs() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

#[derive(Debug, Clone)]
pub struct ListRequest {
    pub path: String,
    pub page: usize,
    pub page_size: usize,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EntryInfo {
    pub name: String,
    pub kind: PathKind,
    pub size: u64,
    pub mtime: Option<i64>,
    pub mode: Option<u32>,
    pub owner: Option<String>,
    pub link_target: Option<String>,
    pub nlink: u64,
}

#[derive(Debug, Clone)]
pub struct ListPage {
    pub entries: Vec<EntryInfo>,
    pub page: usize,
    pub page_size: usize,
    pub total: usize,
    pub has_more: bool,
    /// 名称非 UTF-8 而被跳过的条目数（契约要求拒绝策略，不返回不可操作名字）。
    pub skipped_non_utf8: usize,
}

#[derive(Debug, Clone)]
pub struct StatRequest {
    pub path: String,
    /// 是否计算 sha256（默认不算；仅普通文件）。
    pub with_hash: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StatInfo {
    pub path: String,
    pub kind: PathKind,
    pub size: u64,
    pub mode: Option<u32>,
    pub owner: Option<String>,
    pub mtime: Option<i64>,
    pub nlink: u64,
    pub link_target: Option<String>,
    pub sha256: Option<String>,
}

#[derive(Debug, Clone)]
pub struct ReadRequest {
    pub path: String,
    pub offset: u64,
    pub max_bytes: usize,
}

#[derive(Debug, Clone)]
pub struct ReadChunk {
    pub path: String,
    pub bytes: Vec<u8>,
    pub offset: u64,
    pub size: u64,
    pub eof: bool,
    /// 请求超过单次上限、被截断时为 `true`（不静默放大）。
    pub truncated: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WriteMode {
    /// 临时文件 + fsync + rename，原子替换。
    Replace,
    /// 原地截断 + 写入，显式非原子但保留 inode：仅用于单文件 bind mount 内的
    /// 热重载配置（rename 替换后容器仍盯着旧 inode，看不到新内容）。
    ReplaceInPlace,
    /// `O_APPEND`，显式非原子。
    Append,
    /// 定位写，显式非原子（契约未单列，见实现说明）。
    At(u64),
}

#[derive(Debug, Clone)]
pub struct WriteRequest {
    pub path: String,
    pub data: Vec<u8>,
    pub mode: WriteMode,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct WriteOutcome {
    pub path: String,
    pub bytes: u64,
    pub size: u64,
    pub sha256: String,
    pub atomic: bool,
    pub created: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MkdirOutcome {
    pub path: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoveOutcome {
    pub path: String,
    pub kind: PathKind,
    pub permanent: bool,
    pub trash_id: Option<String>,
    pub bytes: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct RenameOutcome {
    pub from: String,
    pub to: String,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct CopyOutcome {
    pub from: String,
    pub to: String,
    pub bytes: u64,
    pub entries: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct RestoreOutcome {
    pub trash_id: String,
    pub restored_to: String,
}

/// 清空回收站的结果：失败条目逐条保留，不静默吞掉。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ClearTrashOutcome {
    pub removed: u64,
    pub bytes: u64,
    pub failed: Vec<String>,
}

/// 文件原语服务。线程安全；内部状态只有路径锁表。
pub struct Fs {
    cfg: FsConfig,
    locks: PathLocks,
    audit: Arc<dyn AuditSink>,
    trash: Arc<dyn TrashStore>,
    quota: Arc<dyn QuotaTracker>,
}

mod audit_args;
mod core;

pub(crate) use audit_args::AuditArgs;
use audit_args::*;
