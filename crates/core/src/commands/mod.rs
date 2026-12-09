//! 非服务型命令：健康探测、插件管理、令牌、审计、备份。

use std::path::{Path, PathBuf};
use std::sync::Arc;

use anyhow::{bail, Context, Result};
use skiff_store::Db;

use crate::config::Config;

pub fn health(cfg: &Config) -> Result<()> {
    let addr = cfg.probe_addr();
    let raw = crate::server::probe(addr)?;
    let status_line = raw.lines().next().unwrap_or_default();
    let body = raw.split("\r\n\r\n").nth(1).unwrap_or("").trim();
    if status_line.contains("200") {
        println!("{status_line}");
        println!("{body}");
        Ok(())
    } else {
        bail!("健康检查失败: {status_line} {body}");
    }
}

pub fn doctor(cfg: &Config) {
    for (ok, line) in crate::bootstrap::doctor(cfg) {
        println!("{} {}", if ok { "[ok]" } else { "[!!]" }, line);
    }
}

pub fn open_db(cfg: &Config) -> Result<Arc<Db>> {
    let path = cfg.data_dir.join("skiff.db");
    if !path.exists() {
        bail!(
            "数据库不存在: {}（请先执行 skiff serve 完成首启初始化）",
            path.display()
        );
    }
    Ok(Arc::new(Db::open(&path).with_context(|| {
        format!("打开数据库失败: {}", path.display())
    })?))
}

/// 把公钥文件写入信任库（`skiff trust import`）。
///
/// 这是插件安装报错里给出的一步命令；发布包自带的
/// `official/public-key.txt` 已由首启自动信任，通常不需要手动执行。
pub fn trust_import(cfg: &Config, key_file: &Path, label: &str) -> Result<()> {
    let db = open_db(cfg)?;
    let raw = std::fs::read_to_string(key_file)
        .with_context(|| format!("读取公钥文件失败: {}", key_file.display()))?;
    let hex = raw.trim();
    if hex.is_empty() {
        bail!("公钥文件为空: {}", key_file.display());
    }
    let key =
        skiff_pkgfmt::decode_public_key(hex).map_err(|e| anyhow::anyhow!("公钥格式无效: {e}"))?;
    let key_id = skiff_pkgfmt::key_id_of(&key.to_bytes());
    let existed = db.trusted_key(&key_id)?.is_some();
    db.trust_key(&key_id, hex, label)?;
    if existed {
        println!("公钥已存在（key_id {key_id}），未覆盖");
    } else {
        println!(
            "已导入公钥 key_id={key_id} label={label} 文件={}",
            key_file.display()
        );
    }
    Ok(())
}

mod admin;
mod plugin;
mod sites;
#[cfg(test)]
mod tests;

pub use admin::*;
pub use plugin::*;
#[cfg(test)]
pub(crate) use plugin::{resolve_yes_selection, trust_hint};
#[cfg(test)]
pub(crate) use sites::collect_tree;
pub use sites::*;
pub(crate) use sites::{copy_plugin_data, is_tty, prune_backups};
