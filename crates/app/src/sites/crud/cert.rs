//! 证书成对替换与配置文件回滚快照。

use super::*;
use crate::admin_fs::AdminFs;
use crate::AppState;

/// 成对替换证书的失败落点。
///
/// 失败时**不允许**留下「vhost/库引用一个已不存在的 cert.pem」的悬空状态：
/// 原来有成对文件就恢复旧内容，原来没有就清理成「无证书」并由调用方同步
/// vhost 与库里的 HTTPS 标记。
#[derive(Debug)]
pub(crate) enum CertPairError {
    /// 替换前有成对文件：两个文件已恢复为替换前内容。
    Restored(SiteError),
    /// 替换前没有成对文件：已清理为「无证书」。
    Cleared(SiteError),
}

impl CertPairError {
    /// `true` 表示失败后处于「无证书」，调用方需要把 vhost/库同步成 HTTPS 关闭。
    pub(crate) fn was_cleared(&self) -> bool {
        matches!(self, Self::Cleared(_))
    }

    pub(crate) fn into_site_error(self) -> SiteError {
        match self {
            Self::Restored(e) | Self::Cleared(e) => e,
        }
    }
}

fn read_backup(path: &Path) -> Result<Option<Vec<u8>>, SiteError> {
    match std::fs::read(path) {
        Ok(bytes) => Ok(Some(bytes)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(SiteError::Internal(format!(
            "备份 {} 失败：{e}",
            path.display()
        ))),
    }
}

/// 恢复成备份内容；原本不存在则删除当前文件。
///
/// 备份内容是从磁盘读回来的（`read_backup`），恢复也要经内核文件通道：
/// 证书属于内核受保护前缀里的 TLS 材料，回滚同样是「内核改写了自己的文件」。
fn restore_backup(fs: &AdminFs, path: &Path, old: Option<&[u8]>, mode: u32) {
    match old {
        Some(bytes) => {
            if let Err(e) = fs.write_kernel_mode(path, bytes, mode) {
                tracing::error!(path = %path.display(), error = %e, "恢复证书文件失败");
            }
        }
        None => remove_quietly(fs, path),
    }
}

/// 清理一个「可能不存在」的内核文件：证书临时件、回滚用的 vhost 等。
pub(super) fn remove_quietly(fs: &AdminFs, path: &Path) {
    if !path.exists() {
        return;
    }
    if let Err(e) = fs.remove_kernel(path) {
        tracing::debug!(path = %path.display(), error = %e, "清理文件失败");
    }
}

/// 回滚 vhost / 默认站配置快照：原本存在的写回原内容，原本不存在则删除。
///
/// 「先落库、再写文件、任一步失败回滚文件」是三处调用共同的模式（站点策略、
/// TLS 开关），回滚口径必须与写入口径同源，所以两处共用这一份实现。
pub(super) fn restore_conf_snapshot(fs: &AdminFs, snapshot: &[(PathBuf, Option<Vec<u8>>)]) {
    for (p, old) in snapshot {
        match old {
            Some(bytes) => {
                if let Err(e) = fs.write_kernel_mode(p, bytes, 0o644) {
                    tracing::error!(path = %p.display(), error = %e, "回滚站点配置失败");
                }
            }
            None => remove_quietly(fs, p),
        }
    }
}

/// 成对替换 cert/key。**调用方必须持有 [`super::nginx_write_lock`]**：
/// 两次发布之间不允许任何 nginx reload 插入，否则会读到
/// 「新证书 + 旧私钥」这种不配对组合（`key values mismatch`）。
///
/// 替换前先把现有文件读进内存备份；任一步失败时两个文件都回到替换前
/// 的内容（而不是只删掉新证书，留下 vhost 指向不存在的文件）。
///
/// 发布方式：把已校验的临时文件内容经内核文件通道写到正式路径（通道内部是
/// 同目录临时文件 + 原子替换），再清掉临时件。不用通道的改名原语
/// 是因为它对待已存在目标要先删后移（两段式），证书这种「读不到就握手
/// 失败」的文件必须保持一次性替换。
pub(crate) fn replace_cert_pair(
    fs: &AdminFs,
    tmp_cert: &Path,
    tmp_key: &Path,
    cert: &Path,
    key: &Path,
) -> Result<(), CertPairError> {
    let cert_old = match read_backup(cert) {
        Ok(v) => v,
        Err(e) => {
            remove_quietly(fs, tmp_cert);
            remove_quietly(fs, tmp_key);
            return Err(CertPairError::Restored(e));
        }
    };
    let key_old = match read_backup(key) {
        Ok(v) => v,
        Err(e) => {
            remove_quietly(fs, tmp_cert);
            remove_quietly(fs, tmp_key);
            return Err(CertPairError::Restored(e));
        }
    };
    let had_pair = cert_old.is_some() && key_old.is_some();

    let fail = |e: String, what: &str| -> CertPairError {
        restore_backup(fs, cert, cert_old.as_deref(), 0o644);
        restore_backup(fs, key, key_old.as_deref(), 0o600);
        remove_quietly(fs, tmp_cert);
        remove_quietly(fs, tmp_key);
        let err = SiteError::Internal(format!("{what}失败：{e}"));
        if had_pair {
            CertPairError::Restored(err)
        } else {
            CertPairError::Cleared(err)
        }
    };

    if let Err(e) = publish_cert_file(fs, tmp_cert, cert, 0o644) {
        return Err(fail(e, "保存证书"));
    }
    if let Err(e) = publish_cert_file(fs, tmp_key, key, 0o600) {
        return Err(fail(e, "保存私钥"));
    }
    Ok(())
}

/// 把一个已校验的临时证书文件发布到正式路径并清理临时件。
fn publish_cert_file(fs: &AdminFs, tmp: &Path, dst: &Path, mode: u32) -> Result<(), String> {
    let bytes = std::fs::read(tmp).map_err(|e| format!("读取 {} 失败：{e}", tmp.display()))?;
    fs.write_kernel_mode(dst, &bytes, mode)?;
    remove_quietly(fs, tmp);
    Ok(())
}
