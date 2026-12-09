//! bollard 封装：只用强类型方法，不提供任意 Engine HTTP 路径转发（§6.4）。
//!
//! 连接失败不阻塞面板启动：Docker 不可用时返回 `DockerError::Unavailable`，
//! Web 层据此渲染「Docker 不可用」而不是 500。
//!
//! bollard 0.21 把查询参数挪到了 `bollard::query_parameters`，请求体是
//! `bollard::models::*`（例如 `ContainerCreateBody`）。这里一律用 Builder 之外
//! 的显式结构体字面量，字段一目了然，也方便对照 §6.4.3 的参数白名单。

use std::collections::HashMap;

use bollard::exec::{CreateExecOptions, StartExecOptions, StartExecResults};
use bollard::models::{
    ContainerCreateBody, ContainerCreateResponse, ContainerInspectResponse, ContainerSummary,
    ContainerSummaryStateEnum, HealthConfig, HostConfig, HostConfigLogConfig, Mount as DockerMount,
    MountType, NetworkCreateRequest, NetworkCreateResponse, NetworkingConfig, PortBinding,
    RestartPolicy, RestartPolicyNameEnum, Volume, VolumeCreateRequest,
};
use bollard::query_parameters as qp;
use bollard::Docker;
use futures_util::{Stream, StreamExt};
use serde::Serialize;

use crate::compose::ComposeProject;
use crate::policy::{ContainerSpec, ObjectRef, Verb};
use bollard::models::ContainerUpdateBody;
use skiff_model::ResourceLimits;

/// `exec_capture` 的输出去重上限。命令由插件/管理员指定，此前无界累积，
/// 一条 `cat` 大文件就能把内核进程内存打满；超限后继续把流读空但不入内存。
const EXEC_OUTPUT_MAX_BYTES: usize = 1024 * 1024;

#[derive(Debug, Clone)]
pub enum DockerError {
    /// 未连接上 Engine（socket 不存在 / 权限不足 / 非 Linux 开发机）
    Unavailable(String),
    /// Engine 返回错误
    Api(String),
    /// 参数或形态不支持
    Unsupported(String),
    /// Engine 返回 304：对象已处于目标状态（例如停止一个已停止的容器）。
    ///
    /// 单独一个变体是为了让调用方做结构化判定，而不是在 Display 文案里
    /// `contains("304")` / `contains("not running")`——那种判定随 Docker 文案变化即失效。
    NotModified,
    /// Engine 返回 409：对象已存在或被占用（重名网络/卷/容器、删除在用网络等）。
    ///
    /// 与 [`DockerError::NotModified`] 同理，结构化保留是为了让上层把它映射成
    /// `409 domain.conflict` 而不是 `400 shape.invalid`——「请求形状不对」与
    /// 「状态已冲突」是两种处置，前端据此决定是改输入还是刷新重试。
    Conflict(String),
}

impl std::fmt::Display for DockerError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            DockerError::Unavailable(m) => write!(f, "Docker 不可用: {m}"),
            DockerError::Api(m) => write!(f, "Docker API 错误: {m}"),
            DockerError::Unsupported(m) => write!(f, "不支持的 Docker 操作: {m}"),
            DockerError::NotModified => write!(f, "Docker 对象已处于目标状态"),
            DockerError::Conflict(m) => write!(f, "Docker 对象冲突: {m}"),
        }
    }
}

impl std::error::Error for DockerError {}

impl From<bollard::errors::Error> for DockerError {
    fn from(e: bollard::errors::Error) -> Self {
        api_err(e)
    }
}

fn api_err(e: bollard::errors::Error) -> DockerError {
    // 304 / 409 是「状态类」结果，结构化保留；其余错误仍按原文文案透出。
    // 409 不结构化的后果是上层只能一律按 400 报，语义从「已冲突」变成「形状不对」。
    match e {
        bollard::errors::Error::DockerResponseServerError {
            status_code: 304, ..
        } => DockerError::NotModified,
        bollard::errors::Error::DockerResponseServerError {
            status_code: 409,
            message,
        } => DockerError::Conflict(message),
        other => DockerError::Api(other.to_string()),
    }
}

/// 镜像引用拆成 Docker `fromImage` + `tag`。
///
/// 带 `@sha256:` 的引用整体交给 `fromImage`（Docker 的 `fromImage` 允许包含
/// digest），不能按最后的冒号拆——否则会把 `sha256:...` 当成 tag，Docker 直接
/// 返回 `invalid reference format`。
fn image_pull_ref(image: &str) -> (String, Option<String>) {
    if image.contains('@') {
        return (image.to_string(), None);
    }
    match image.rsplit_once(':') {
        // 只有形如 repo:tag 才拆；带 registry 端口的 host:5000/img 交给 Docker 自己判
        Some((n, t)) if !t.contains('/') => (n.to_string(), Some(t.to_string())),
        _ => (image.to_string(), Some("latest".to_string())),
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct ContainerRow {
    pub id: String,
    pub name: String,
    /// 容器创建时使用的镜像引用（tag）。
    pub image: String,
    /// 实际镜像 id（`sha256:...`），用于按镜像缓存版本元数据。
    pub image_id: String,
    pub state: String,
    pub status: String,
    pub labels: std::collections::BTreeMap<String, String>,
    pub project: Option<String>,
    pub owner: Option<String>,
    pub protected: bool,
    /// 内核托管（`io.skiff.project=sites`）但缺少 `io.skiff.protected` 的存量容器。
    /// Docker 不允许后加标签，只能在页面提示「重建后生效」。
    pub unprotected_kernel: bool,
}

impl ContainerRow {
    /// 短 id（Docker 惯例前 12 位）。展示与审计详情统一用它。
    pub fn short_id(&self) -> String {
        skiff_model::short_id(&self.id)
    }
}

/// 镜像 inspect 的精简结果（镜像元数据，不启动容器）。
#[derive(Debug, Clone, Default, Serialize)]
pub struct ImageInfo {
    pub id: String,
    /// `Config.Env`，官方镜像会带 `PHP_VERSION` / `NODE_VERSION` / `GOLANG_VERSION`。
    pub env: Vec<String>,
    pub repo_digests: Vec<String>,
    pub tags: Vec<String>,
    /// `Config.User`：非空表示镜像默认以非 root 运行，Skiff 的容器内建号会失败。
    pub user: Option<String>,
    /// `Config.Entrypoint`：PHP 官方镜像为 `["docker-php-entrypoint"]`。
    pub entrypoint: Vec<String>,
}

impl ImageInfo {
    /// 从 `KEY=value` 形式的环境变量里取值。
    pub fn env_value(&self, key: &str) -> Option<String> {
        self.env
            .iter()
            .find_map(|kv| kv.strip_prefix(&format!("{key}=")))
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty())
    }

    /// 本地镜像的首选 digest（兜底：调用方没有镜像引用时用）。
    ///
    /// Docker 的 `RepoDigests` 条目形如 `<repo>@sha256:…`，**不含 tag**，所以只能按仓库名
    /// 匹配，不能按 tag 匹配。有镜像引用时请用 [`Self::primary_digest_for`]，避免同一镜像
    /// 存在多个仓库条目（同一本地镜像同时打了 `php` 与 `myorg/php`）时取错仓库的 digest。
    pub fn primary_digest(&self) -> Option<String> {
        self.repo_digests
            .iter()
            .find(|d| d.contains("@sha256:"))
            .or_else(|| self.repo_digests.first())
            .cloned()
    }

    /// 按镜像引用（`repo[:tag]` 或 `repo@sha256:…`）匹配仓库名后的 digest。
    ///
    /// 匹配时归一化 registry 别名与 Docker Hub `library/` 前缀，命中不到才退回
    /// [`Self::primary_digest`] 的首个条目。
    pub fn primary_digest_for(&self, image: &str) -> Option<String> {
        let want = normalize_repo(image);
        self.repo_digests
            .iter()
            .find(|entry| {
                entry.split_once('@').is_some_and(|(repo, digest)| {
                    !digest.is_empty() && normalize_repo(repo) == want
                })
            })
            .cloned()
            .or_else(|| self.primary_digest())
    }
}

/// 仓库名归一化：去掉 tag / digest 与 registry 别名，补全 Docker Hub 官方镜像前缀，
/// 让 `php:8.5-fpm`、`docker.io/library/php@sha256:…` 与 `library/php` 互相命中。
fn normalize_repo(image: &str) -> String {
    let base = image.split('@').next().unwrap_or(image);
    let (name, _tag) = image_pull_ref(base);
    let name = name
        .strip_prefix("docker.io/")
        .or_else(|| name.strip_prefix("index.docker.io/"))
        .or_else(|| name.strip_prefix("registry-1.docker.io/"))
        .unwrap_or(&name);
    if name.contains('/') {
        name.to_string()
    } else {
        format!("library/{name}")
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct ImageRow {
    pub id: String,
    pub tags: Vec<String>,
    pub size: i64,
}

impl ImageRow {
    /// 短 id（Docker 惯例前 12 位）。
    pub fn short_id(&self) -> String {
        skiff_model::short_id(&self.id)
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct VolumeRow {
    pub name: String,
    pub driver: String,
    pub mountpoint: String,
    /// 该卷是否带宿主绑定语义（`o=bind` / `type=none` / `device=<host-path>` 等）
    pub host_binding: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct NetworkRow {
    pub id: String,
    pub name: String,
    pub driver: String,
    pub scope: String,
    /// IPAM 驱动；`None` = Docker 未返回该字段（页面显示「未知」）。
    pub ipam_driver: Option<String>,
    /// 子网 CIDR 列表；`None` = Docker 未返回 IPAM 配置（未知），`Some([])` = 明确无子网。
    pub subnets: Option<Vec<String>>,
    pub gateways: Option<Vec<String>>,
    /// 是否为内部网络（不可外部路由）。
    pub internal: Option<bool>,
    pub attachable: Option<bool>,
    /// 容器挂载情况；`None` = 容器列表查询失败（未知），不是「0 个容器」。
    pub containers: Option<Vec<NetworkAttachment>>,
}

impl NetworkRow {
    /// Docker 预定义网络（bridge/host/none）不可删除。
    pub fn builtin_name(name: &str) -> bool {
        matches!(name, "bridge" | "host" | "none")
    }

    pub fn builtin(&self) -> bool {
        Self::builtin_name(&self.name)
    }

    pub fn can_remove(&self) -> bool {
        !self.builtin()
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct NetworkAttachment {
    pub container: String,
    pub ipv4: Option<String>,
    pub ipv6: Option<String>,
    pub mac: Option<String>,
}

#[derive(Debug, Clone, Default)]
pub enum DockerParams {
    /// 只靠动词 + 目标 id 就能执行的操作。
    #[default]
    None,
    /// `images.pull` 的镜像引用（`nginx:alpine`）。
    ImagePull(String),
    /// `containers.create` 的强类型规格（字段白名单在 `ContainerSpec`）。
    ContainerCreate(Box<ContainerSpec>),
    /// `containers.update` 的资源限制热更新参数。
    ContainerUpdate(Box<ResourceLimits>),
    /// `containers.remove` 是否强制删除。
    ContainerRemove { force: bool },
    /// `containers.logs` 的尾行数；未指定时沿用 200。
    ContainerLogs { tail: usize },
    /// `containers.exec`：容器内命令与硬超时（`None` 表示一直等到进程结束）。
    ///
    /// 放在强类型枚举里，`exec` 就不再需要绕开 `Docker::execute` 的专用入口，
    /// 动词 → 分发仍然只有一处。
    Exec {
        cmd: Vec<String>,
        timeout: Option<std::time::Duration>,
    },
    /// `compose.up`：已解析、已校验的项目计划。
    ComposeUp(Box<ComposeProject>),
    /// `compose.down`：按项目标签清理；卷删除必须显式勾选。
    ComposeDown {
        project: String,
        remove_volumes: bool,
    },
}

pub struct DockerService {
    docker: Option<Docker>,
    /// 运行期可达性：守护进程停掉后 socket 文件仍在，只靠 `docker.is_some()` 会一直
    /// 认为「可用」；由后台探活任务持续刷新，页面 gate 才能真实反映当前状态。
    health: std::sync::RwLock<Health>,
}

struct Health {
    reachable: bool,
    reason: String,
}

impl DockerService {
    /// 尝试连接；失败时保留原因，不 panic、不阻塞启动。
    pub fn connect(socket: &str) -> Self {
        match Self::try_connect(socket) {
            Ok(d) => Self {
                docker: Some(d),
                health: std::sync::RwLock::new(Health {
                    reachable: true,
                    reason: String::new(),
                }),
            },
            Err(e) => Self {
                docker: None,
                health: std::sync::RwLock::new(Health {
                    reachable: false,
                    reason: e.to_string(),
                }),
            },
        }
    }

    #[cfg(unix)]
    fn try_connect(socket: &str) -> Result<Docker, DockerError> {
        if !std::path::Path::new(socket).exists() {
            return Err(DockerError::Unavailable(format!("socket 不存在: {socket}")));
        }
        Docker::connect_with_unix(socket, 30, bollard::API_DEFAULT_VERSION)
            .map_err(|e| DockerError::Unavailable(e.to_string()))
    }

    /// Windows/macOS 开发机：MVP 只支持 Linux 主机上的 Unix socket。
    ///
    /// 显式报「不可用」而不是去试 named pipe —— 后者在 Windows 上会「连接成功」，
    /// 让面板误以为能管容器，随后每个请求都失败，比一开始就诚实降级更糟。
    #[cfg(not(unix))]
    fn try_connect(socket: &str) -> Result<Docker, DockerError> {
        Err(DockerError::Unavailable(format!(
            "非 Linux 形态：无法使用 {socket}（MVP 仅支持 Linux 主机上的 docker.sock）"
        )))
    }

    pub fn available(&self) -> bool {
        self.health.read().map(|h| h.reachable).unwrap_or(false)
    }

    pub fn unavailable_reason(&self) -> String {
        self.health
            .read()
            .map(|h| h.reason.clone())
            .unwrap_or_else(|_| "Docker 状态锁被毒化".to_string())
    }

    /// 后台探活：守护进程停掉/恢复后刷新可达性。3 秒无响应按不可达处理，
    /// 不阻塞调用方；页面 gate 文案随之出现或消失。
    pub async fn probe(&self) -> bool {
        let Some(client) = self.docker.as_ref() else {
            return false;
        };
        let result = tokio::time::timeout(std::time::Duration::from_secs(3), client.ping()).await;
        let (reachable, reason) = match result {
            Ok(Ok(_)) => (true, String::new()),
            Ok(Err(e)) => (false, format!("Docker 守护进程不可达：{e}")),
            Err(_) => (
                false,
                "Docker 守护进程 3 秒未响应（可能已停止或 socket 不可达）".to_string(),
            ),
        };
        if let Ok(mut h) = self.health.write() {
            h.reachable = reachable;
            h.reason = reason;
        }
        reachable
    }

    pub(crate) fn client(&self) -> Result<&Docker, DockerError> {
        if !self.available() {
            return Err(DockerError::Unavailable(self.unavailable_reason()));
        }
        self.docker
            .as_ref()
            .ok_or_else(|| DockerError::Unavailable("Docker 客户端未初始化".to_string()))
    }

    pub async fn ping(&self) -> Result<(), DockerError> {
        self.client()?.ping().await.map(|_| ()).map_err(api_err)
    }

    pub async fn version(&self) -> Result<serde_json::Value, DockerError> {
        let v = self.client()?.version().await.map_err(api_err)?;
        serde_json::to_value(v).map_err(|e| DockerError::Api(e.to_string()))
    }

    pub async fn info(&self) -> Result<serde_json::Value, DockerError> {
        let i = self.client()?.info().await.map_err(api_err)?;
        serde_json::to_value(i).map_err(|e| DockerError::Api(e.to_string()))
    }
}

mod containers;
mod exec;
mod helpers;
mod images;
mod resources;

use helpers::*;
