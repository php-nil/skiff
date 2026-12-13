//! 商店目录行读模型：领域行（`CatalogRow`）+ 本地已装记录 → 页面文案与按钮状态。
//!
//! `skiff_app::catalog` 只给事实（版本、撤包、可安装性、兼容性声明），中文文案与
//! 「安装 / 升级 / 重装」按钮口径在这里定；`handlers` 再把它摊成冻结的 JSON 形状。
//!
//! 已装版本的判定只读本地库（`db.plugin`），不触网：商店页在离线态也要能显示
//! 「已安装 · 已启用」与升级指向。

use skiff_app::catalog::{CatalogRow, Compat};
use skiff_app::AppState;
use skiff_store::PluginRecord;

use crate::labels;

/// 商店页一行（展示语义）：字段已是可直接上屏的文案/列表。
#[derive(Debug, Clone)]
pub struct StoreRow {
    pub name: String,
    pub display_name: String,
    pub categories: Vec<String>,
    pub version: String,
    pub source: String,
    pub updated_at: String,
    pub compatibility: String,
    pub note: String,
    /// 撤包/下架/EOL 的简短说明；空串 = 无。
    pub warn: String,
    pub installable: bool,
    /// 按钮文案：安装 / 升级 / 重装。
    pub action: String,
    /// 按钮旁说明（不可安装原因、降级拒绝等）。
    pub install_note: String,
    pub version_count: usize,
    pub versions: Vec<String>,
    pub installed: bool,
    pub installed_version: String,
    pub installed_enabled: bool,
    /// 已安装状态文案；未安装为「未安装」。
    pub status_label: String,
}

/// 行标题：升级通道是全局单行（`name = "kernel"`），其余用条目自带名称。
fn row_title(row: &CatalogRow) -> String {
    if matches!(row.compat, Compat::Upgrade { .. }) {
        return "内核升级".into();
    }
    if row.display_name.is_empty() {
        row.name.clone()
    } else {
        row.display_name.clone()
    }
}

fn base_row(row: &CatalogRow) -> StoreRow {
    StoreRow {
        name: row.name.clone(),
        display_name: row_title(row),
        categories: row.categories.clone(),
        version: row.version.clone(),
        source: row.source.clone(),
        updated_at: row.updated_at.clone(),
        compatibility: labels::compat(&row.compat),
        note: row.note.clone(),
        warn: row
            .takedown
            .as_ref()
            .map(labels::takedown_row)
            .unwrap_or_default(),
        // 不可安装时按钮旁必须有原因，否则禁用按钮看起来像故障。
        install_note: if row.installable {
            String::new()
        } else {
            row.takedown
                .as_ref()
                .map(labels::takedown_row)
                .unwrap_or_else(|| "目录中没有可安装的版本".into())
        },
        installable: row.installable,
        action: "安装".into(),
        version_count: row.version_count,
        versions: row.versions.clone(),
        installed: false,
        installed_version: String::new(),
        installed_enabled: false,
        status_label: "未安装".into(),
    }
}

fn installed_label(record: &PluginRecord) -> &'static str {
    if record.enabled {
        "已安装 · 已启用"
    } else {
        "已安装 · 已停用"
    }
}

/// 插件行：叠加本地已装状态，并把按钮从「安装」改成「升级 / 重装」。
pub fn plugin_rows(state: &AppState, rows: &[CatalogRow]) -> Vec<StoreRow> {
    rows.iter()
        .map(|row| {
            let mut out = base_row(row);
            let installed = state.db().plugin(&row.name).ok().flatten();
            out.installed = installed.is_some();
            out.installed_version = installed
                .as_ref()
                .map(|p| p.version.clone())
                .unwrap_or_default();
            out.installed_enabled = installed.as_ref().is_some_and(|p| p.enabled);
            out.status_label = installed
                .as_ref()
                .map(|p| installed_label(p).to_string())
                .unwrap_or_else(|| "未安装".into());
            if !out.installable {
                return out;
            }
            let Some(record) = installed else {
                return out;
            };
            if record.version == row.version {
                // 同版本重装：按钮文案不能还是「安装」，否则已装行看起来像没装。
                out.action = "重装".into();
            } else if skiff_plugin::install::version_gt(&row.version, &record.version) {
                out.action = "升级".into();
            } else {
                // 已装版本高于目录可安装版本：不提供降级入口（后端同样拒绝）。
                out.installable = false;
                out.install_note = format!(
                    "已安装 {} 高于目录可安装版本 {}，不接受降级",
                    record.version, row.version
                );
            }
            out
        })
        .collect()
}

/// 无本地已装概念的条目（Docker 应用模板）：只翻文案，不查库。
pub fn plain_rows(rows: &[CatalogRow]) -> Vec<StoreRow> {
    rows.iter().map(base_row).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(display_name: &str, compat: Compat) -> CatalogRow {
        CatalogRow {
            name: "kernel".into(),
            display_name: display_name.into(),
            categories: Vec::new(),
            version: "1.0.0".into(),
            source: String::new(),
            updated_at: String::new(),
            compat,
            note: String::new(),
            takedown: None,
            installable: true,
            version_count: 1,
            versions: vec!["1.0.0".into()],
        }
    }

    /// 升级通道在 `app` 侧只有稳定 id（`kernel`），中文标题必须由本层给出；
    /// 其余条目缺 `display_name` 时回落到 id，不能出现空标题行。
    #[test]
    fn row_title_fills_upgrade_channel_and_falls_back_to_id() {
        let upgrade = row(
            "",
            Compat::Upgrade {
                min_from: "1.0.0".into(),
                arch: "x86_64".into(),
            },
        );
        assert_eq!(row_title(&upgrade), "内核升级");

        let unnamed = row(
            "",
            Compat::App {
                min_kernel: "1.2.0".into(),
            },
        );
        assert_eq!(row_title(&unnamed), "kernel");

        let named = row(
            "演示插件",
            Compat::App {
                min_kernel: String::new(),
            },
        );
        assert_eq!(row_title(&named), "演示插件");
    }
}
