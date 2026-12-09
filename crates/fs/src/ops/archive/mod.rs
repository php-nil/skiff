//! 压缩/解压：`archive` / `extract`，先支持 `zip` 与 `tar.gz`。
//!
//! 不经过 read/write 逐文件拼装：打包由服务端直接流式写压缩包；解压**边解边
//! 判断**——每个条目在写入前校验相对路径、条目数、单条体积与累计字节，超限
//! 立即中止并按记录逆序清理已解出的半成品，绝不做「先解再扫描」。
//!
//! 安全口径：
//! - 拒绝绝对路径、`..` 穿越、反斜杠路径与非 UTF-8 名称；
//! - 符号链接/硬链接/特殊文件默认不解出，只计数（不会悄悄写出指向外部的链接）；
//! - 目标目录与压缩包落点同样走受保护路径与配额执行点；
//! - 打包侧同样限制条目数、源总字节与递归深度。

#![allow(unused_imports)]

use std::collections::HashSet;
use std::fs::{self, File, OpenOptions};
use std::io::{self, Read, Write};
use std::path::{Component, Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};

use crate::audit::AuditAction;
use crate::config::QuotaLimit;
use crate::error::{io_error, io_error_ctx, FsError};
use crate::path::{PathKind, PathMode};
use crate::subject::Principal;

use super::{io as fsio, ok_args, OpContext};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ArchiveFormat {
    Zip,
    TarGz,
}

impl ArchiveFormat {
    pub fn as_str(self) -> &'static str {
        match self {
            ArchiveFormat::Zip => "zip",
            ArchiveFormat::TarGz => "tar.gz",
        }
    }

    pub fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "zip" => Some(ArchiveFormat::Zip),
            "tar.gz" | "tgz" | "targz" => Some(ArchiveFormat::TarGz),
            _ => None,
        }
    }

    pub fn from_path(path: &str) -> Option<Self> {
        let lower = path.to_ascii_lowercase();
        if lower.ends_with(".zip") {
            Some(ArchiveFormat::Zip)
        } else if lower.ends_with(".tar.gz") || lower.ends_with(".tgz") {
            Some(ArchiveFormat::TarGz)
        } else {
            None
        }
    }
}

#[derive(Debug, Clone)]
pub struct ArchiveRequest {
    /// 要打包的绝对路径（文件/目录，可多选）。
    pub sources: Vec<String>,
    /// 压缩包绝对路径。
    pub dest: String,
    pub format: ArchiveFormat,
    /// 目标已存在时是否覆盖（默认拒绝）。
    pub overwrite: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct ArchiveOutcome {
    pub path: String,
    pub format: String,
    pub entries: u64,
    pub bytes: u64,
    pub skipped_symlinks: u64,
    pub skipped_special: u64,
}

#[derive(Debug, Clone)]
pub struct ExtractRequest {
    /// 压缩包绝对路径（扩展名决定格式）。
    pub archive: String,
    /// 解压目标目录（必须已存在的目录）。
    pub dest_dir: String,
    /// 同名文件已存在时是否覆盖（默认拒绝）。
    pub overwrite: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct ExtractOutcome {
    pub dest: String,
    pub entries: u64,
    pub files: u64,
    pub bytes: u64,
    pub skipped_symlinks: u64,
    pub skipped_special: u64,
}

#[derive(Debug, Clone, Copy)]
struct ArchiveLimits {
    max_entries: usize,
    max_total_bytes: u64,
    max_depth: usize,
}

struct PlanEntry {
    rel: String,
    src: PathBuf,
    dir: bool,
    size: u64,
    mode: u32,
    mtime: i64,
}

#[derive(Default)]
struct Plan {
    entries: Vec<PlanEntry>,
    total_bytes: u64,
    skipped_symlinks: u64,
    skipped_special: u64,
}

mod create;
mod helper;
#[cfg(test)]
mod tests;

use helper::*;
