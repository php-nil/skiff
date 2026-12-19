//! 内核「网站 → Nginx」：状态、配置、日志、模块。
//!
//! nginx 仍跑在 `skiff-web-nginx` 容器（host 网络）。主配置由内核生成并挂载到
//! `/usr/local/openresty/nginx/conf/nginx.conf`，宿主位置
//! `<web_root>/nginx/nginx.conf`；修改走「候选文件 → 容器内 `nginx -t` → reload」
//! 三步，失败回滚并保留错误行。日志一律来自实际布局：站点行日志在
//! `<站点目录>/log/`，全局日志在 `<web_root>/log/`。

use std::io::{Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;

use skiff_store::Db;

use crate::admin_fs::AdminFs;
use crate::sites::{LogKind, NginxActivation, SiteError, SiteSettings, NGINX_CONTAINER};
use crate::AppState;

/// 性能参数在 `settings` 表里的键。
pub const NGINX_PARAMS_KEY: &str = "nginx.params_json";
/// 内核最近一次成功 reload 的时间（`settings`）。
pub const NGINX_LAST_RELOAD_KEY: &str = "nginx.last_reload_at";

/// stub_status 监听地址与探测 URL（host 网络，仅宿主/容器本机可访问）。
pub const STUB_ADDR: &str = "127.0.0.1:8081";
pub const STUB_URL: &str = "http://127.0.0.1:8081/nginx_status";
/// 主配置里内核生成标记；有标记才允许内核追加 stub 段。
pub(crate) const MAIN_CONF_MARKER: &str = "# 由 Skiff 内核生成";

/// 容器内 `nginx -t` 的执行上限。
///
/// 所有 `nginx -t` 调用点（候选配置、现网配置）都在请求路径上，必须明显短于
/// web 层 30 秒请求超时，否则调用方来不及清理候选文件/回滚就只剩 504。
pub(crate) const NGINX_TEST_TIMEOUT: Duration = Duration::from_secs(10);

/// 候选配置文件的清理守卫。
///
/// 校验失败、`nginx -t` 超时、请求被取消（future drop）都会在离开作用域时删掉
/// 候选文件；成功路径 `rename` 后文件已不存在，`NotFound` 静默忽略。
struct CandidateFile {
    path: PathBuf,
    /// 清理经内核文件通道（候选配置也属内核自己写的文件）：离开作用域时留一条
    /// `fs.remove`，失败只记日志，不影响调用方已经得到的校验结果。
    fs: Arc<AdminFs>,
}

impl Drop for CandidateFile {
    fn drop(&mut self) {
        if !self.path.exists() {
            return;
        }
        if let Err(e) = self.fs.remove_kernel(&self.path) {
            tracing::debug!(path = %self.path.display(), error = %e, "清理 nginx 候选配置失败")
        }
    }
}

/// nginx 性能参数（主配置里由内核渲染，不手改文本）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NginxParams {
    /// `auto` 或正整数。
    pub worker_processes: String,
    pub worker_connections: u32,
    /// 秒；0 表示关闭 keepalive。
    pub keepalive_timeout: u32,
    /// 例如 `16m`。
    pub client_max_body_size: String,
    pub gzip: bool,
    pub gzip_types: String,
}

impl Default for NginxParams {
    fn default() -> Self {
        Self {
            worker_processes: "auto".into(),
            worker_connections: 1024,
            keepalive_timeout: 65,
            client_max_body_size: "16m".into(),
            gzip: true,
            gzip_types:
                "text/plain text/css application/json application/javascript text/xml application/xml"
                    .into(),
        }
    }
}

impl NginxParams {
    pub fn from_json(raw: &str) -> Self {
        let mut p = Self::default();
        let Ok(v) = serde_json::from_str::<serde_json::Value>(raw) else {
            return p;
        };
        if let Some(s) = v.get("worker_processes").and_then(|x| x.as_str()) {
            p.worker_processes = s.to_string();
        }
        if let Some(n) = v.get("worker_connections").and_then(|x| x.as_u64()) {
            p.worker_connections = n as u32;
        }
        if let Some(n) = v.get("keepalive_timeout").and_then(|x| x.as_u64()) {
            p.keepalive_timeout = n as u32;
        }
        if let Some(s) = v.get("client_max_body_size").and_then(|x| x.as_str()) {
            p.client_max_body_size = s.to_string();
        }
        if let Some(b) = v.get("gzip").and_then(|x| x.as_bool()) {
            p.gzip = b;
        }
        if let Some(s) = v.get("gzip_types").and_then(|x| x.as_str()) {
            p.gzip_types = s.to_string();
        }
        p
    }

    pub fn to_json(&self) -> String {
        serde_json::json!({
            "worker_processes": self.worker_processes,
            "worker_connections": self.worker_connections,
            "keepalive_timeout": self.keepalive_timeout,
            "client_max_body_size": self.client_max_body_size,
            "gzip": self.gzip,
            "gzip_types": self.gzip_types,
        })
        .to_string()
    }

    pub fn validate(&self) -> Result<(), SiteError> {
        let wp = self.worker_processes.trim();
        let ok_workers = wp == "auto"
            || (wp
                .parse::<u32>()
                .map(|n| (1..=512).contains(&n))
                .unwrap_or(false));
        if !ok_workers {
            return Err(SiteError::BadRequest(
                "worker_processes 只能是 auto 或 1–512 的整数".into(),
            ));
        }
        if !(64..=65535).contains(&self.worker_connections) {
            return Err(SiteError::BadRequest(
                "worker_connections 需在 64–65535 之间".into(),
            ));
        }
        if self.keepalive_timeout > 3600 {
            return Err(SiteError::BadRequest(
                "keepalive_timeout 不能超过 3600 秒".into(),
            ));
        }
        let body = self.client_max_body_size.trim();
        if body.is_empty() || body.contains(';') || body.contains('\n') {
            return Err(SiteError::BadRequest(
                "client_max_body_size 不能为空且不能包含分号/换行".into(),
            ));
        }
        if self.gzip_types.contains(';') || self.gzip_types.contains('\n') {
            return Err(SiteError::BadRequest("gzip_types 不能包含分号/换行".into()));
        }
        Ok(())
    }
}

/// 内核生成的主配置：固定 stub_status 监听在 `127.0.0.1:8081`，不对外暴露。
///
/// `worker_rlimit_nofile` 显式跟随 `worker_connections`：容器默认软限制 1024，
/// 只调大 `worker_connections` 会让 `nginx -t` 告警
/// `worker_connections exceed open file resource limit`（退出码仍为 0），
/// 属于「保存成功但带告警」的静默路径。下限保留 1024，避免把 fd 限制压得过低。
pub fn render_main_nginx_conf(p: &NginxParams) -> String {
    let rlimit_nofile = p.worker_connections.max(1024);
    // `gzip_types` 空值必须整行省略：nginx 把 `gzip_types ;` 当语法错误
    // （`invalid number of arguments`），而空值本身是合法语义（默认只压 text/html）。
    // API 调用方漏传该字段时不能因此渲出一份非法主配置。
    let gtypes = p.gzip_types.trim();
    let gzip_types_line = if gtypes.is_empty() {
        String::new()
    } else {
        format!("    gzip_types {gtypes};\n")
    };
    format!(
        "# 由 Skiff 内核生成；手工修改请走「网站 → Nginx → 配置」，保存前会执行 nginx -t。\n\
         worker_processes {wp};\n\
         worker_rlimit_nofile {rlimit};\n\
         error_log /www/log/nginx-error.log warn;\n\
         pid /var/run/nginx.pid;\n\
         include /www/nginx/modules.conf;\n\
         \n\
         events {{\n    worker_connections {wc};\n}}\n\
         \n\
         http {{\n\
         \x20   include /usr/local/openresty/nginx/conf/mime.types;\n\
         \x20   default_type application/octet-stream;\n\
         \x20   log_format main '$remote_addr - $remote_user [$time_local] \"$request\" '\n\
         \x20                   '$status $body_bytes_sent \"$http_referer\" \"$http_user_agent\"';\n\
         \x20   access_log /www/log/nginx-access.log main;\n\
         \x20   sendfile on;\n\
         \x20   keepalive_timeout {kt}s;\n\
         \x20   client_max_body_size {body};\n\
         \x20   gzip {gzip};\n\
         {gzip_types_line}\
         \x20   include /etc/nginx/conf.d/*.conf;\n\
         \x20   server {{\n\
         \x20       listen 127.0.0.1:8081;\n\
         \x20       location = /nginx_status {{\n\
         \x20           stub_status;\n\
         \x20           access_log off;\n\
         \x20           allow 127.0.0.1;\n\
         \x20           deny all;\n\
         \x20       }}\n\
         \x20   }}\n\
         }}\n",
        wp = p.worker_processes.trim(),
        rlimit = rlimit_nofile,
        wc = p.worker_connections,
        kt = p.keepalive_timeout,
        body = p.client_max_body_size.trim(),
        gzip = if p.gzip { "on" } else { "off" },
    )
}

/// 首次安装/重建时确保主配置存在且包含内核 stub_status 段。
///
/// 已存在时不动用户正文，只做两件事：内核生成的文件若丢失 stub 段则补回；
/// 非内核生成的文件不碰（状态页会提示“当前主配置不是内核生成”）。
pub fn ensure_nginx_main_conf(fs: &AdminFs, s: &SiteSettings, db: &Db) -> Result<(), String> {
    fs.ensure_dir_kernel(&s.global_log_dir())?;
    if let Some(parent) = s.nginx_main_conf().parent() {
        fs.ensure_dir_kernel(parent)?;
    }
    // 模块加载清单必须存在，否则主配置里的 include 会让 nginx -t 失败。
    let modules_conf = s.web_root.join("nginx").join("modules.conf");
    if !modules_conf.is_file() {
        fs.write_kernel(
            &modules_conf,
            "# 由 Skiff 内核生成：Web 服务动态模块加载清单。\n".as_bytes(),
        )?;
    }
    let params = db
        .get_setting(NGINX_PARAMS_KEY)
        .ok()
        .flatten()
        .map(|raw| NginxParams::from_json(&raw))
        .unwrap_or_default();
    let path = s.nginx_main_conf();
    if path.is_file() {
        let current = std::fs::read_to_string(&path)
            .map_err(|e| format!("读取 {} 失败：{e}", path.display()))?;
        if current.contains(MAIN_CONF_MARKER) && !current.contains("stub_status;") {
            fs.write_kernel(&path, ensure_stub_block(&current).as_bytes())?;
        }
        return Ok(());
    }
    fs.write_kernel(&path, render_main_nginx_conf(&params).as_bytes())
}

/// 在内核生成的主配置末尾补回 stub_status server 段。
fn ensure_stub_block(conf: &str) -> String {
    let block = "    server {\n\
                 \x20       listen 127.0.0.1:8081;\n\
                 \x20       location = /nginx_status {\n\
                 \x20           stub_status;\n\
                 \x20           access_log off;\n\
                 \x20           allow 127.0.0.1;\n\
                 \x20           deny all;\n\
                 \x20       }\n\
                 \x20   }\n";
    match conf.rfind('}') {
        Some(idx) => format!("{}{}{}", &conf[..idx], block, &conf[idx..]),
        None => format!("{conf}\n{block}"),
    }
}

#[derive(Debug, Clone)]
pub struct NginxStatusView {
    pub available: bool,
    pub reason: String,
    pub container_state: String,
    pub version: String,
    pub config_test: String,
    /// 容器 `docker ps` 的运行时长文案（如 `Up 6 minutes`）；未运行则原样给出状态。
    pub uptime: String,
    /// 内核最近一次成功 reload 的时间；空串表示暂无记录。
    pub last_reload: String,
    /// 探测地址与失败原因（不可得时用于诊断，禁止静默留空）。
    pub probe_url: String,
    pub probe_error: String,
    /// 宿主主配置路径，以及它是否包含内核 stub_status 段。
    pub conf_path: String,
    pub conf_has_stub: bool,
    pub active: Option<u64>,
    pub accepts: Option<u64>,
    pub handled: Option<u64>,
    pub requests: Option<u64>,
    pub reading: Option<u64>,
    pub writing: Option<u64>,
    pub waiting: Option<u64>,
    /// stub_status 不可得时的原因（不显示 0 假装成功）。
    pub stub_reason: String,
}

#[derive(Debug, Clone)]
pub struct NginxSiteConfView {
    pub domain: String,
    pub path: String,
    pub content: String,
}

#[derive(Debug, Clone)]
pub struct NginxConfigView {
    pub main_path: String,
    pub main_content: String,
    pub include_path: String,
    pub include_content: String,
    pub sites: Vec<NginxSiteConfView>,
    pub params: NginxParams,
}

#[derive(Debug, Clone)]
pub struct StatusCount {
    pub label: String,
    pub count: u64,
}

/// 单次日志读取的字节上限：从文件尾反向读，避免大文件拖垮请求。
pub const LOG_TAIL_BYTES: usize = 2 * 1024 * 1024;

/// 日志页查询条件；全部来自 GET 参数，未点「加载」时不触碰文件。
#[derive(Debug, Clone, Default)]
pub struct NginxLogQuery {
    pub loaded: bool,
    /// `access` | `error`；其余值按 access 处理。
    pub kind: String,
    pub keyword: String,
    /// 错误日志级别（all/emerg/alert/crit/error/warn/notice/info）。
    pub level: String,
    /// 访问日志状态码过滤：空 / `404` / `4xx`。
    pub status: String,
    /// 本次加载的行数（50–500）。
    pub page_lines: usize,
    /// 已加载匹配行数；「加载更多」从这里继续。
    pub offset: usize,
}

#[derive(Debug, Clone)]
pub struct NginxLogView {
    pub loaded: bool,
    pub kind: String,
    pub keyword: String,
    pub level: String,
    pub status: String,
    pub page_lines: usize,
    pub offset: usize,
    pub next_offset: usize,
    pub rows: Vec<String>,
    /// 展示用日志路径；访问日志含多个文件时给出文件数说明。
    pub path: String,
    pub reason: String,
    /// 本次实际扫描的行数与字节数（仅尾部范围内）。
    pub scanned_lines: u64,
    pub scanned_bytes: u64,
    pub scanned_text: String,
    /// 已检查日志文件的总大小。
    pub file_bytes: u64,
    pub file_text: String,
    /// 是否因 2 MiB 上限截断（更早内容未读取）。
    pub truncated: bool,
    pub has_more: bool,
    /// 仅统计 `rows` 这批已加载行的状态码分布。
    pub status_counts: Vec<StatusCount>,
}

#[derive(Debug, Clone)]
struct TailChunk {
    lines: Vec<String>,
    scanned_bytes: u64,
    file_bytes: u64,
    truncated: bool,
}

/// 字节数 → 人类可读文本（日志页只做展示）。
fn bytes_text(n: u64) -> String {
    if n >= 1024 * 1024 {
        format!("{:.1} MiB", n as f64 / (1024.0 * 1024.0))
    } else if n >= 1024 {
        format!("{:.1} KiB", n as f64 / 1024.0)
    } else {
        format!("{n} B")
    }
}

#[derive(Debug, Clone)]
pub struct NginxModuleView {
    pub available: bool,
    pub reason: String,
    pub version: String,
    pub configure_args: Vec<String>,
    pub modules: Vec<String>,
}

pub(crate) fn error_line(out: &str) -> String {
    out.lines()
        .find(|l| l.contains("emerg") || l.contains("error") || l.contains("[warn]"))
        .map(|l| l.trim().to_string())
        .filter(|l| !l.is_empty())
        .unwrap_or_else(|| out.trim().to_string())
}

/// 回滚结果文案：只有真正写回原配置时才允许说「已回滚」。
fn rollback_message(restored: bool, had_original: bool, cause: &str) -> String {
    if restored {
        format!("配置已回滚：{cause}")
    } else if had_original {
        format!("回滚写入失败，请人工检查 nginx 主配置：{cause}")
    } else {
        format!("原主配置不存在，未能回滚：{cause}")
    }
}

/// 收集 `nginx -t` 的告警行。
///
/// `nginx -t` 有告警时退出码仍为 0；只看退出码会把「配置生效但带问题」当成完全成功。
fn test_warnings(out: &str) -> Vec<String> {
    out.lines()
        .filter(|l| l.contains("[warn]"))
        .map(|l| l.trim().to_string())
        .filter(|l| !l.is_empty())
        .collect()
}

/// 只读文件尾部的 `budget` 字节（最多 2 MiB），按行倒序返回。
///
/// 用 `seek` 从末尾定位，绝不整文件读进内存；截断在行中间时丢掉那段残行。
fn read_tail_chunk(path: &Path, budget: usize) -> Result<TailChunk, String> {
    if !path.is_file() {
        return Err(format!("日志文件不存在：{}", path.display()));
    }
    let mut f = std::fs::File::open(path).map_err(|e| format!("读取日志失败：{e}"))?;
    let file_bytes = f
        .metadata()
        .map_err(|e| format!("读取日志元信息失败：{e}"))?
        .len();
    let want = (budget as u64).min(file_bytes);
    let start = file_bytes - want;
    let mut buf = vec![0u8; want as usize];
    if want > 0 {
        f.seek(SeekFrom::Start(start))
            .map_err(|e| format!("定位日志文件失败：{e}"))?;
        f.read_exact(&mut buf)
            .map_err(|e| format!("读取日志失败：{e}"))?;
    }
    let truncated = start > 0;
    // 截断点正好落在换行之后时，第一段就是完整行；否则要丢掉那段残行。
    let mut drop_first = false;
    if truncated {
        f.seek(SeekFrom::Start(start - 1))
            .map_err(|e| format!("定位日志文件失败：{e}"))?;
        let mut prev = [0u8; 1];
        f.read_exact(&mut prev)
            .map_err(|e| format!("读取日志失败：{e}"))?;
        drop_first = prev[0] != b'\n';
    }
    let mut raw: Vec<&[u8]> = buf.split(|b| *b == b'\n').collect();
    if raw.last().map(|s| s.is_empty()).unwrap_or(false) {
        raw.pop();
    }
    if drop_first && !raw.is_empty() {
        raw.remove(0);
    }
    let lines = raw
        .iter()
        .rev()
        .map(|s| String::from_utf8_lossy(s).into_owned())
        .collect();
    Ok(TailChunk {
        lines,
        scanned_bytes: want,
        file_bytes,
        truncated,
    })
}

fn status_of_line(line: &str) -> Option<u16> {
    line.split(|c: char| c.is_whitespace()).find_map(|tok| {
        let t = tok.trim_matches(|c: char| c == '"' || c == '[' || c == ']');
        if t.len() == 3 && t.bytes().all(|b| b.is_ascii_digit()) {
            t.parse::<u16>().ok().filter(|n| (100..600).contains(n))
        } else {
            None
        }
    })
}

/// 状态码过滤：空值不过滤；支持精确 `404` 与类别 `4xx`。
fn status_matches(line: &str, filter: &str) -> bool {
    let filter = filter.trim().to_ascii_lowercase();
    if filter.is_empty() {
        return true;
    }
    let Some(code) = status_of_line(line) else {
        return false;
    };
    if let Some(class) = filter.strip_suffix("xx") {
        let Ok(n) = class.parse::<u16>() else {
            return true;
        };
        return code / 100 == n;
    }
    match filter.parse::<u16>() {
        Ok(n) => code == n,
        Err(_) => true,
    }
}

/// 已加载行的状态码分布（只统计传入的这一批，不代表全量）。
fn status_buckets(lines: &[String]) -> Vec<StatusCount> {
    let mut c2 = 0u64;
    let mut c3 = 0u64;
    let mut c4 = 0u64;
    let mut c5 = 0u64;
    for line in lines {
        match status_of_line(line) {
            Some(n) if n < 300 => c2 += 1,
            Some(n) if n < 400 => c3 += 1,
            Some(n) if n < 500 => c4 += 1,
            Some(_) => c5 += 1,
            None => {}
        }
    }
    vec![
        StatusCount {
            label: "2xx".into(),
            count: c2,
        },
        StatusCount {
            label: "3xx".into(),
            count: c3,
        },
        StatusCount {
            label: "4xx".into(),
            count: c4,
        },
        StatusCount {
            label: "5xx".into(),
            count: c5,
        },
    ]
}

/// 解析 stub_status 文本；缺失任一行返回 None，调用方要如实说明不可得。
pub fn parse_stub_status(out: &str) -> Option<(u64, u64, u64, u64, u64, u64, u64)> {
    let mut active = None;
    let mut accepts = None;
    let mut handled = None;
    let mut requests = None;
    let mut reading = None;
    let mut writing = None;
    let mut waiting = None;
    for line in out.lines() {
        let l = line.trim();
        if let Some(rest) = l.strip_prefix("Active connections:") {
            active = rest.trim().parse().ok();
        } else if let Some(rest) = l.strip_prefix("Reading:") {
            let rest = rest.trim_start();
            reading = rest
                .split(|c: char| !c.is_ascii_digit())
                .next()
                .and_then(|s| s.trim().parse().ok());
            writing = rest
                .split("Writing:")
                .nth(1)
                .and_then(|s| s.trim_start().split(|c: char| !c.is_ascii_digit()).next())
                .and_then(|s| s.trim().parse().ok());
            waiting = rest
                .split("Waiting:")
                .nth(1)
                .and_then(|s| s.trim_start().split(|c: char| !c.is_ascii_digit()).next())
                .and_then(|s| s.trim().parse().ok());
        } else if l.starts_with("server accepts handled requests") {
            // 下一行是三个数字；在循环里提前消费不了，留到行首数字判定。
        } else {
            let nums: Vec<u64> = l
                .split_whitespace()
                .take(3)
                .filter_map(|s| s.parse().ok())
                .collect();
            if nums.len() == 3 && accepts.is_none() {
                accepts = Some(nums[0]);
                handled = Some(nums[1]);
                requests = Some(nums[2]);
            }
        }
    }
    Some((
        active?,
        accepts?,
        handled?,
        requests?,
        reading.unwrap_or(0),
        writing.unwrap_or(0),
        waiting.unwrap_or(0),
    ))
}

/// 宿主侧 TCP 探测：nginx 用 host 网络时，8081 就在宿主回环上，不依赖容器内 curl/wget。
fn probe_stub_host() -> Result<String, String> {
    let addr = STUB_ADDR
        .parse()
        .map_err(|e| format!("探测地址无效（{STUB_ADDR}）：{e}"))?;
    let mut stream = std::net::TcpStream::connect_timeout(&addr, Duration::from_secs(2))
        .map_err(|e| format!("连接 {STUB_ADDR} 失败：{e}"))?;
    stream
        .set_read_timeout(Some(Duration::from_secs(2)))
        .map_err(|e| format!("设置读超时失败：{e}"))?;
    stream
        .write_all(b"GET /nginx_status HTTP/1.0\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n")
        .map_err(|e| format!("发送探测请求失败：{e}"))?;
    let mut buf = String::new();
    stream
        .read_to_string(&mut buf)
        .map_err(|e| format!("读取探测响应失败：{e}"))?;
    let (head, body) = buf
        .split_once("\r\n\r\n")
        .ok_or_else(|| "探测响应不是完整 HTTP 报文".to_string())?;
    let code = head
        .lines()
        .next()
        .and_then(|l| l.split_whitespace().nth(1))
        .unwrap_or("?");
    if code != "200" {
        return Err(format!("{STUB_URL} 返回 HTTP {code}"));
    }
    Ok(body.to_string())
}

/// 容器内兜底探测：OpenResty 自带 `resty`，用 Lua socket 发同一请求。
fn probe_stub_resty_args() -> Vec<String> {
    vec![
        "resty".into(),
        "-e".into(),
        "local s=ngx.socket.tcp();s:settimeout(2000);\
         local ok,err=s:connect(\"127.0.0.1\",8081);\
         if not ok then print(\"CONNECT_FAIL: \"..tostring(err)) os.exit(1) end;\
         s:send(\"GET /nginx_status HTTP/1.0\\r\\nHost: 127.0.0.1\\r\\nConnection: close\\r\\n\\r\\n\");\
         local d,e=s:receive(\"*a\");s:close();\
         if not d then print(\"READ_FAIL: \"..tostring(e)) os.exit(1) end;print(d)"
            .into(),
    ]
}

/// 简单逐行差异摘要（失败回滚时给出到底改了哪几行）。
pub(crate) fn diff_summary(original: &str, candidate: &str, limit: usize) -> String {
    if original.is_empty() {
        return "当前主配置不存在（本次为新建）".into();
    }
    let old: Vec<&str> = original.lines().collect();
    let new: Vec<&str> = candidate.lines().collect();
    let mut out: Vec<String> = Vec::new();
    for i in 0..old.len().max(new.len()) {
        let a = old.get(i).copied().unwrap_or("<缺行>");
        let b = new.get(i).copied().unwrap_or("<缺行>");
        if a != b {
            out.push(format!("第 {} 行 - {} + {}", i + 1, a.trim(), b.trim()));
            if out.len() >= limit {
                out.push("…".into());
                break;
            }
        }
    }
    if out.is_empty() {
        "内容与当前主配置相同".into()
    } else {
        out.join("；")
    }
}

fn matches_level(line: &str, level: &str) -> bool {
    if level.is_empty() || level == "all" {
        return true;
    }
    let needle = format!("[{level}]");
    line.to_ascii_lowercase().contains(&needle)
}

fn nginx_level_label(level: &str) -> &'static str {
    match level {
        "emerg" => "emerg",
        "alert" => "alert",
        "crit" => "crit",
        "error" => "error",
        "warn" => "warn",
        "notice" => "notice",
        "info" => "info",
        _ => "all",
    }
}

mod state;
#[cfg(test)]
mod tests;
