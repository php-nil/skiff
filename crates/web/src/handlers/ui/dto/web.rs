//! Web 服务页：子视图与日志筛选、入口绑定与参数。

#[allow(unused_imports)]
use super::super::*;

/// Web 服务页：子视图、日志筛选值与页面骨架开关。
#[derive(Debug, Default, Deserialize)]
pub struct WebPageQuery {
    #[serde(default)]
    pub view: String,
    #[serde(default, rename = "schema")]
    pub with_schema: bool,
    #[serde(default)]
    pub kind: String,
    #[serde(default)]
    pub q: String,
    #[serde(default)]
    pub level: String,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub lines: Option<usize>,
    /// 日志自动刷新间隔（秒）：`0` / 空为关闭。
    #[serde(default)]
    pub auto: String,
}

#[derive(Debug, Deserialize, Default)]
pub struct WebLogsQuery {
    /// `1` / `true` 都表示读取；前端 URL 用 `load=1`。
    #[serde(default)]
    pub load: String,
    /// `access` | `error`；缺省按 access。
    #[serde(default)]
    pub kind: String,
    #[serde(default)]
    pub q: String,
    #[serde(default)]
    pub level: String,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub lines: Option<usize>,
    #[serde(default)]
    pub offset: Option<usize>,
}

#[derive(Debug, Deserialize)]
pub struct WebModuleToggleBody {
    pub id: String,
    #[serde(default)]
    pub enabled: bool,
}

#[derive(Debug, Deserialize)]
pub struct WebModuleBuildBody {
    pub id: String,
}

#[derive(Debug, Deserialize)]
pub struct WebModuleRemoveBody {
    pub id: String,
}

#[derive(Debug, Default, Deserialize)]
pub struct WebModuleBuildQuery {
    #[serde(default)]
    pub id: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct WebConfigBody {
    #[serde(default)]
    pub content: String,
    /// budding `code` 组件 `saveApi` 的固定请求体字段（`{ value, language }`）。
    #[serde(default)]
    pub value: String,
}

impl WebConfigBody {
    /// `content`（旧表单形状）与 `value`（code 编辑器）二选一，`value` 优先。
    pub fn text(self) -> String {
        if self.value.is_empty() {
            self.content
        } else {
            self.value
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct WebParamsBody {
    #[serde(default)]
    pub worker_processes: String,
    pub worker_connections: u32,
    pub keepalive_timeout: u32,
    #[serde(default)]
    pub client_max_body_size: String,
    #[serde(default)]
    pub gzip: bool,
    #[serde(default)]
    pub gzip_types: String,
}
