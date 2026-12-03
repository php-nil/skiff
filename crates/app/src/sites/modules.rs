//! Web 服务动态模块管理：启用 / 停用随镜像附带的 `.so`，以及按需构建第三方动态模块。
//!
//! 设计约束：
//! - **不改镜像、不重建容器**。构建产物落在宿主 `<web_root>/nginx/modules`，该目录随
//!   `/www` 一起挂进 nginx 容器，`load_module` 用容器内路径加载；
//! - 启用状态只由内核托管的 `<web_root>/nginx/modules.conf` 表达，写入走
//!   `AdminFs::write_kernel`，每次改动先 `nginx -t`，失败回滚；
//! - 构建用一次性的同镜像容器（编译 ABI 与运行镜像一致），源站/仓库直接在容器内拉取，
//!   产物写回挂载目录；构建是独立作业，进度走作业中心。

use std::path::PathBuf;
use std::sync::Arc;
use std::time::Duration;

use serde_json::{json, Value};

use crate::jobs as app_jobs;
use crate::sites::spec::skiff_labels;
use crate::sites::{nginx_write_lock, NGINX_CONTAINER};
use crate::AppState;

/// 作业类型：Web 服务动态模块构建。
pub const KIND_WEB_MODULE_BUILD: &str = "web.module.build";
/// 作业目标类型：一个模块一条目标线。
pub const TARGET_WEB_MODULE: &str = "web_module";

const NGINX_TEST_TIMEOUT: Duration = Duration::from_secs(15);
const BUILD_TIMEOUT: Duration = Duration::from_secs(900);
const BUILDER_CONTAINER: &str = "skiff-web-module-build";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModuleKind {
    /// 镜像内已带 `.so`，只需 `load_module`。
    Builtin,
    /// 现场编译第三方模块。
    Buildable,
}

#[derive(Debug, Clone, Copy)]
pub enum BuildSource {
    None,
    /// `git clone --depth 1 [--branch tag] [--recursive] <url>`
    Git {
        url: &'static str,
        tag: Option<&'static str>,
        recursive: bool,
    },
}

#[derive(Debug, Clone, Copy)]
pub struct CatalogEntry {
    pub id: &'static str,
    pub title: &'static str,
    pub summary: &'static str,
    pub kind: ModuleKind,
    /// 需要加载的 `.so` 文件名（一个模块可能带多个）。
    pub so_files: &'static [&'static str],
    pub source: BuildSource,
}

/// 可管理清单。新增模块只需在这里登记：内置的写 `Builtin`，需编译的写 `Buildable` + 源。
pub const CATALOG: &[CatalogEntry] = &[
    CatalogEntry {
        id: "geoip",
        title: "GeoIP",
        summary: "按客户端 IP 国家/地区做变量与访问控制",
        kind: ModuleKind::Builtin,
        so_files: &["ngx_http_geoip_module.so"],
        source: BuildSource::None,
    },
    CatalogEntry {
        id: "image_filter",
        title: "Image Filter",
        summary: "图片缩放 / 裁剪 / 旋转（ngx_http_image_filter_module）",
        kind: ModuleKind::Builtin,
        so_files: &["ngx_http_image_filter_module.so"],
        source: BuildSource::None,
    },
    CatalogEntry {
        id: "xslt",
        title: "XSLT",
        summary: "XSLT 响应转换（ngx_http_xslt_filter_module）",
        kind: ModuleKind::Builtin,
        so_files: &["ngx_http_xslt_filter_module.so"],
        source: BuildSource::None,
    },
    CatalogEntry {
        id: "vts",
        title: "Traffic Status（vts）",
        summary: "虚拟主机流量统计与 `/status` 指标输出",
        kind: ModuleKind::Buildable,
        so_files: &["ngx_http_vhost_traffic_status_module.so"],
        source: BuildSource::Git {
            url: "https://github.com/vozlt/nginx-module-vts.git",
            tag: Some("v0.2.4"),
            recursive: false,
        },
    },
    CatalogEntry {
        id: "brotli",
        title: "Brotli",
        summary: "Brotli 压缩与预压缩文件静态服务",
        kind: ModuleKind::Buildable,
        so_files: &[
            "ngx_http_brotli_filter_module.so",
            "ngx_http_brotli_static_module.so",
        ],
        source: BuildSource::Git {
            url: "https://github.com/google/ngx_brotli.git",
            tag: Some("v1.0.0"),
            recursive: true,
        },
    },
];

pub fn entry(id: &str) -> Option<&'static CatalogEntry> {
    CATALOG.iter().find(|e| e.id == id)
}

fn modules_dir(s: &crate::sites::SiteSettings) -> PathBuf {
    s.web_root.join("nginx").join("modules")
}

fn modules_conf(s: &crate::sites::SiteSettings) -> PathBuf {
    s.web_root.join("nginx").join("modules.conf")
}

/// 单个 `.so` 在容器内的加载路径：内置模块随镜像落在 OpenResty 模块目录，
/// 现场构建的产物随 `/www` 挂载落在宿主模块目录。
fn so_container_path(s: &crate::sites::SiteSettings, e: &CatalogEntry, so: &str) -> String {
    match e.kind {
        ModuleKind::Builtin => format!("/usr/local/openresty/nginx/modules/{so}"),
        ModuleKind::Buildable => format!("{}/{}", s.container_path(&modules_dir(s)), so),
    }
}

/// 一组 `.so` 是否都在容器内探测到的文件名里；比较显式用 `&str`，不依赖
/// 引用层级的 `PartialEq` 推断。
fn all_so_present(detected: &[String], needed: &[&str]) -> bool {
    needed
        .iter()
        .all(|so| detected.iter().any(|name| name.as_str() == *so))
}

/// 页面展示用：取该模块首个 `.so` 的容器内路径。
fn conf_path(s: &crate::sites::SiteSettings, id: &str) -> Option<String> {
    let e = entry(id)?;
    Some(so_container_path(s, e, e.so_files.first()?))
}

impl AppState {
    /// 模块页数据：清单 + 启用/已构建状态 + 构建作业状态。
    pub async fn web_modules_view(&self) -> Value {
        let s = self.site_settings();
        let enabled = self.module_enabled_ids(&s);
        let builtins = self.builtin_so_names().await;
        let mut items = Vec::new();
        for e in CATALOG {
            let built = if e.kind == ModuleKind::Builtin {
                all_so_present(&builtins, e.so_files)
            } else {
                e.so_files
                    .iter()
                    .all(|so| modules_dir(&s).join(so).is_file())
            };
            items.push(json!({
                "id": e.id,
                "title": e.title,
                "summary": e.summary,
                "kind": if e.kind == ModuleKind::Builtin { "builtin" } else { "buildable" },
                "built": built,
                "enabled": enabled.iter().any(|id| id == e.id),
                "so_files": e.so_files,
                "load_path": conf_path(&s, e.id),
            }));
        }
        json!({
            "dir": modules_dir(&s).display().to_string(),
            "conf_path": modules_conf(&s).display().to_string(),
            "container_conf_path": s.container_path(&modules_conf(&s)),
            // 容器内实际探测到的内置 `.so`，便于排查「镜像是否附带」与路径漂移。
            "detected": builtins,
            "items": items,
        })
    }

    /// 切换模块启用状态：写托管 include → `nginx -t` → reload；失败回滚并返回原因。
    pub async fn web_module_toggle(
        &self,
        actor: &str,
        ip: &str,
        id: &str,
        enabled: bool,
    ) -> Result<String, String> {
        let e = entry(id).ok_or_else(|| format!("未知模块：{id}"))?;
        let s = self.site_settings();
        let _lock = nginx_write_lock().lock().await;
        let fs = self.admin_fs();

        let builtin = self.builtin_so_names().await;
        let available = if e.kind == ModuleKind::Builtin {
            all_so_present(&builtin, e.so_files)
        } else {
            e.so_files
                .iter()
                .all(|so| modules_dir(&s).join(so).is_file())
        };
        if enabled && !available {
            return Err(format!("「{}」尚未构建，先在模块页执行构建", e.title));
        }

        let conf = modules_conf(&s);
        let old = std::fs::read_to_string(&conf).unwrap_or_default();
        let mut enabled_ids = self.module_enabled_ids(&s);
        enabled_ids.retain(|x| x != id);
        if enabled {
            enabled_ids.push(id.to_string());
        }
        let content = render_modules_conf(&s, &enabled_ids);
        fs.ensure_dir_kernel(conf.parent().unwrap_or(&s.web_root))?;
        fs.write_kernel(&conf, content.as_bytes())?;

        if let Err(e) = self.ensure_main_include(&s).await {
            let _ = fs.write_kernel(&conf, old.as_bytes());
            return Err(e);
        }
        match self.nginx_test().await {
            Ok((0, _)) => {}
            Ok((code, out)) => {
                let _ = fs.write_kernel(&conf, old.as_bytes());
                return Err(format!("nginx -t 失败（退出码 {code}）：{out}"));
            }
            Err(e) => {
                let _ = fs.write_kernel(&conf, old.as_bytes());
                return Err(e);
            }
        }
        self.reload_nginx_with_audit(actor, ip).await?;
        Ok(format!(
            "模块「{}」已{}",
            e.title,
            if enabled { "启用" } else { "停用" }
        ))
    }

    /// 删除现场构建的模块产物；启用中的模块必须先停用。
    pub async fn web_module_remove(
        &self,
        actor: &str,
        ip: &str,
        id: &str,
    ) -> Result<String, String> {
        let e = entry(id).ok_or_else(|| format!("未知模块：{id}"))?;
        if e.kind != ModuleKind::Buildable {
            return Err(format!("「{}」是镜像内置模块，不能删除", e.title));
        }
        let s = self.site_settings();
        let _lock = nginx_write_lock().lock().await;
        if self.module_enabled_ids(&s).iter().any(|x| x == id) {
            return Err(format!("「{}」仍在启用中，请先停用再删除", e.title));
        }
        let fs = self.admin_fs();
        for so in e.so_files {
            let path = modules_dir(&s).join(so);
            if path.is_file() {
                fs.remove_kernel(&path)?;
            }
        }
        tracing::info!(actor = %actor, ip = %ip, module = id, "已删除动态模块产物");
        Ok(format!("模块「{}」产物已删除", e.title))
    }

    /// 触发构建作业，返回作业 ID。构建完成前不能启用该模块。
    pub fn start_web_module_build(
        self: &Arc<Self>,
        actor: &str,
        role: &str,
        ip: &str,
        id: &str,
    ) -> Result<String, String> {
        let e = entry(id).ok_or_else(|| format!("未知模块：{id}"))?;
        if e.kind != ModuleKind::Buildable {
            return Err(format!("「{}」是镜像内置模块，无需构建", e.title));
        }
        let job = self
            .jobs()
            .submit(app_jobs::JobSubmit {
                kind: KIND_WEB_MODULE_BUILD.to_string(),
                target_type: TARGET_WEB_MODULE.to_string(),
                target_id: id.to_string(),
                title: format!("构建模块 · {}", e.title),
                params: json!({ "module": id, "ext_keys": [] }),
                cancellable: false,
                created_by: actor.to_string(),
                created_by_role: role.to_string(),
                requester_ip: ip.to_string(),
            })
            .map_err(|e| e.to_string())?;
        let job_id = job.id.clone();
        let spawn_job_id = job_id.clone();
        let module_id = id.to_string();
        let st = self.clone();
        tokio::spawn(async move {
            st.run_module_build(spawn_job_id, &module_id).await;
        });
        Ok(job_id)
    }

    /// 最近一次构建状态（可选按模块过滤），供页面轮询。
    pub fn web_module_build_progress(&self, id: Option<&str>) -> Value {
        let job = match id {
            Some(id) => self.jobs().latest_for_target(TARGET_WEB_MODULE, id),
            None => CATALOG
                .iter()
                .filter_map(|e| self.jobs().latest_for_target(TARGET_WEB_MODULE, e.id))
                .max_by_key(|j| j.created_at),
        };
        match job {
            Some(j) => {
                // 先算出借用结果再搬字段：`json!` 会逐个移动 String，之后再调
                // `j.active()` 就是对部分移动值取借用。
                let status = j.status.as_str();
                let active = j.active();
                json!({
                    "id": j.id,
                    "module": j.target_id,
                    "status": status,
                    "phase": j.phase,
                    "phase_label": j.phase_label,
                    "progress": j.progress,
                    "error": j.error_detail,
                    "active": active,
                    "finished_at": j.finished_at,
                })
            }
            None => Value::Null,
        }
    }

    fn module_enabled_ids(&self, s: &crate::sites::SiteSettings) -> Vec<String> {
        let raw = std::fs::read_to_string(modules_conf(s)).unwrap_or_default();
        CATALOG
            .iter()
            .filter(|e| e.so_files.iter().all(|so| raw.contains(&format!("/{so};"))))
            .map(|e| e.id.to_string())
            .collect()
    }

    async fn builtin_so_names(&self) -> Vec<String> {
        // 直接 exec `ls`：不走 shell，避免登录/非登录 shell 的 PATH 与 glob 差异；
        // `.so` 过滤放在 Rust 侧。
        let Ok((code, out)) = self
            .docker()
            .exec_capture(
                NGINX_CONTAINER,
                vec![
                    "ls".into(),
                    "-1".into(),
                    "/usr/local/openresty/nginx/modules".into(),
                ],
            )
            .await
        else {
            return Vec::new();
        };
        if code != 0 {
            return Vec::new();
        }
        out.lines()
            .filter_map(|line| line.rsplit('/').next())
            .filter(|name| name.ends_with(".so"))
            .map(str::to_string)
            .collect()
    }

    /// 主配置必须包含托管 include；非内核生成的主配置不强行改。
    async fn ensure_main_include(&self, s: &crate::sites::SiteSettings) -> Result<(), String> {
        let path = s.nginx_main_conf();
        let current = std::fs::read_to_string(&path)
            .map_err(|e| format!("读取 {} 失败：{e}", path.display()))?;
        let include = format!("include {};", s.container_path(&modules_conf(s)));
        if current.contains(&include) {
            return Ok(());
        }
        if !current.contains(crate::nginx::MAIN_CONF_MARKER) {
            return Err(
                "当前主配置不是内核生成，无法接入模块 include；请恢复内核主配置后重试".into(),
            );
        }
        let mut out = String::new();
        for (i, line) in current.lines().enumerate() {
            out.push_str(line);
            out.push('\n');
            if i == 0 {
                out.push_str(&include);
                out.push('\n');
            }
        }
        self.admin_fs()
            .write_kernel(&path, out.as_bytes())
            .map_err(|e| format!("写主配置失败：{e}"))
    }

    async fn nginx_test(&self) -> Result<(i64, String), String> {
        let (code, out, timed_out) = self
            .docker()
            .exec_capture_timeout(
                NGINX_CONTAINER,
                vec!["nginx".into(), "-t".into()],
                NGINX_TEST_TIMEOUT,
            )
            .await
            .map_err(|e| format!("执行 nginx -t 失败：{e}"))?;
        if timed_out {
            return Err(format!(
                "nginx -t 超过 {} 秒未返回",
                NGINX_TEST_TIMEOUT.as_secs()
            ));
        }
        Ok((code, out))
    }

    async fn reload_nginx_with_audit(&self, actor: &str, ip: &str) -> Result<(), String> {
        crate::sites::crud::reload_nginx_locked(self)
            .await
            .map_err(|e| format!("重载 nginx 失败：{e}"))?;
        tracing::info!(actor = %actor, ip = %ip, "nginx 模块变更已重载");
        Ok(())
    }

    async fn run_module_build(self: Arc<Self>, job_id: String, id: &str) {
        let jobs = self.jobs();
        jobs.set_phase(&job_id, "prepare", "准备构建环境", 5, false);
        let Some(e) = entry(id) else {
            jobs.finish_err(&job_id, "invalid", "模块不在清单中");
            return;
        };
        let s = self.site_settings();
        let out_dir = modules_dir(&s);
        if let Err(err) = self.admin_fs().ensure_dir_kernel(&out_dir) {
            jobs.finish_err(&job_id, "io", &err.to_string());
            return;
        }
        let Some(version) = self.openresty_version().await else {
            jobs.finish_err(
                &job_id,
                "unavailable",
                "读不到 OpenResty 版本（容器未运行）",
            );
            return;
        };

        jobs.set_phase(&job_id, "container", "创建构建容器", 15, false);
        if let Err(err) = self.ensure_builder(&s).await {
            jobs.finish_err(&job_id, "docker", &err);
            return;
        }

        let script = build_script(e, &version);
        jobs.set_phase(&job_id, "compile", "编译动态模块", 30, false);
        let result = self
            .docker()
            .exec_capture_timeout(
                BUILDER_CONTAINER,
                vec!["sh".into(), "-lc".into(), script],
                BUILD_TIMEOUT,
            )
            .await;

        let cleanup = self.remove_builder().await;
        let _ = cleanup;
        match result {
            Ok((0, out, false)) => {
                let mut missing = Vec::new();
                for so in e.so_files {
                    if !out_dir.join(so).is_file() {
                        missing.push(*so);
                    }
                }
                if missing.is_empty() {
                    jobs.finish_ok(
                        &job_id,
                        "构建完成",
                        json!({ "module": id, "files": e.so_files }),
                    );
                } else {
                    let tail: String = out.chars().take(2000).collect();
                    jobs.finish_err(
                        &job_id,
                        "build",
                        &format!("产物缺失：{}；日志：{tail}", missing.join(", ")),
                    );
                }
            }
            Ok((code, out, timed_out)) => {
                let tail: String = out
                    .chars()
                    .rev()
                    .take(2000)
                    .collect::<String>()
                    .chars()
                    .rev()
                    .collect();
                jobs.finish_err(
                    &job_id,
                    if timed_out { "timeout" } else { "build" },
                    &format!("构建失败（退出码 {code}）：{tail}"),
                );
            }
            Err(err) => jobs.finish_err(&job_id, "docker", &err.to_string()),
        }
    }

    async fn openresty_version(&self) -> Option<String> {
        // 直接 exec 走镜像 ENV 的 PATH（含 `/usr/local/openresty/bin`）；
        // `sh -lc` 会改用登录 shell 的 PATH，找不到 `nginx`。
        let (code, out) = self
            .docker()
            .exec_capture(NGINX_CONTAINER, vec!["nginx".into(), "-v".into()])
            .await
            .ok()?;
        if code != 0 {
            return None;
        }
        out.split("openresty/")
            .nth(1)?
            .split_whitespace()
            .next()
            .map(|v| v.trim_end_matches(')').to_string())
    }

    async fn ensure_builder(&self, s: &crate::sites::SiteSettings) -> Result<(), String> {
        let _ = self
            .docker()
            .remove_container(BUILDER_CONTAINER, true)
            .await;
        let spec = skiff_docker::ContainerSpec {
            image: s.nginx_image.clone(),
            name: Some(BUILDER_CONTAINER.to_string()),
            command: Some(vec!["sh".into(), "-c".into(), "sleep 1800".into()]),
            entrypoint: None,
            env: Default::default(),
            labels: skiff_labels("web-module-build"),
            ports: Vec::new(),
            restart: Some("no".into()),
            healthcheck: None,
            networks: Vec::new(),
            network_ip: None,
            network_mode: None,
            mounts: vec![skiff_docker::Mount::Bind {
                source: modules_dir(s).display().to_string(),
                target: "/out".into(),
                read_only: false,
            }],
            log_driver: None,
            log_max_size: None,
            memory_limit_mb: None,
            nano_cpus: None,
            pids_limit: None,
            cpu_shares: None,
            cpu_period: None,
            cpu_quota: None,
            memory_swap_mb: None,
        };
        self.ensure_container(&spec)
            .await
            .map_err(|e| format!("创建构建容器失败：{e}"))
    }

    async fn remove_builder(&self) -> Result<(), String> {
        let _ = self
            .docker()
            .remove_container(BUILDER_CONTAINER, true)
            .await;
        Ok(())
    }
}

fn render_modules_conf(s: &crate::sites::SiteSettings, enabled: &[String]) -> String {
    let mut out = String::from(
        "# 由 Skiff 内核生成：Web 服务动态模块加载清单。\n\
         # 页面「Web 服务 → 模块」启用/停用会改写本文件并执行 nginx -t。\n",
    );
    for id in enabled {
        // 一个模块可能带多个 `.so`（如 brotli 的 filter + static），逐个加载。
        if let Some(e) = entry(id) {
            for &so in e.so_files {
                out.push_str(&format!("load_module {};\n", so_container_path(s, e, so)));
            }
        }
    }
    out
}

fn build_script(e: &CatalogEntry, version: &str) -> String {
    let fetch = match e.source {
        BuildSource::Git {
            url,
            tag,
            recursive,
        } => {
            let branch = tag.map(|t| format!("--branch {t} ")).unwrap_or_default();
            let rec = if recursive { "--recursive " } else { "" };
            format!("git clone --depth 1 {branch}{rec}{url} /tmp/build/mod")
        }
        BuildSource::None => "true".to_string(),
    };
    let copy = e
        .so_files
        .iter()
        .map(|so| format!("cp objs/{so} /out/"))
        .collect::<Vec<_>>()
        .join(" && ");
    format!(
        r#"set -eu
export OR_VER={version}
# 产物必须与运行镜像 ABI 一致：用同版本 OpenResty 源码、同前缀、--with-compat。

apk add --no-cache gcc g++ make perl musl-dev linux-headers pcre2-dev zlib-dev openssl-dev ca-certificates curl tar git >/dev/null
rm -rf /tmp/build && mkdir -p /tmp/build && cd /tmp/build
curl -fsSL -o openresty.tar.gz "https://openresty.org/download/openresty-${{OR_VER}}.tar.gz" \
  || curl -fsSL -o openresty.tar.gz "https://github.com/openresty/openresty/releases/download/v${{OR_VER}}/openresty-${{OR_VER}}.tar.gz"
tar -xzf openresty.tar.gz
{fetch}
NGX=$(ls -d openresty-*/bundle/nginx-* | head -1)
cd "$NGX"
./configure --with-compat --prefix=/usr/local/openresty/nginx --add-dynamic-module=/tmp/build/mod >/tmp/build/configure.log 2>&1
make modules -j"$(nproc)" >/tmp/build/make.log 2>&1
{copy}
ls -l /out/*.so
"#
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    fn settings() -> crate::sites::SiteSettings {
        crate::sites::SiteSettings {
            web_root: PathBuf::from("/www"),
            sites_dir: PathBuf::from("/www/sites"),
            conf_dir: PathBuf::from("/www/nginx/conf.d"),
            runtime_dir: PathBuf::from("/www/runtime"),
            data_dir: PathBuf::from("/var/lib/skiff"),
            nginx_image: "openresty/openresty:alpine".into(),
            php_image: "php:8.5-fpm-alpine".into(),
            image_prefix: String::new(),
            port: 80,
            registry_mirror: String::new(),
        }
    }

    #[test]
    fn catalog_ids_are_unique() {
        let mut ids: Vec<&str> = CATALOG.iter().map(|e| e.id).collect();
        ids.sort_unstable();
        let before = ids.len();
        ids.dedup();
        assert_eq!(ids.len(), before, "模块清单 id 必须唯一");
    }

    /// 内置模块走镜像内路径，现场构建的模块走宿主挂载目录。
    #[test]
    fn modules_conf_uses_kind_specific_paths() {
        let s = settings();
        let conf = render_modules_conf(&s, &["geoip".into(), "brotli".into()]);
        assert!(conf
            .contains("load_module /usr/local/openresty/nginx/modules/ngx_http_geoip_module.so;"));
        assert!(conf.contains("load_module /www/nginx/modules/ngx_http_brotli_filter_module.so;"));
        assert!(conf.contains("load_module /www/nginx/modules/ngx_http_brotli_static_module.so;"));
    }

    #[test]
    fn builtin_presence_requires_every_so() {
        let detected = vec![
            "ngx_http_geoip_module.so".to_string(),
            "ngx_http_image_filter_module.so".to_string(),
        ];
        assert!(all_so_present(&detected, &["ngx_http_geoip_module.so"]));
        assert!(all_so_present(
            &detected,
            &[
                "ngx_http_geoip_module.so",
                "ngx_http_image_filter_module.so"
            ]
        ));
        assert!(!all_so_present(
            &detected,
            &["ngx_http_xslt_filter_module.so"]
        ));
    }

    #[test]
    fn empty_enabled_list_renders_header_only() {
        let s = settings();
        let conf = render_modules_conf(&s, &[]);
        assert!(!conf.contains("load_module"));
        assert!(conf.contains("Skiff 内核生成"));
    }

    #[test]
    fn build_script_uses_runtime_version_and_copies_declared_outputs() {
        let e = entry("vts").expect("vts 必须在清单中");
        let script = build_script(e, "1.27.1.2");
        assert!(script.contains("OR_VER=1.27.1.2"));
        assert!(script.contains("openresty-${OR_VER}.tar.gz"));
        assert!(script.contains("--with-compat"));
        assert!(script.contains("cp objs/ngx_http_vhost_traffic_status_module.so /out/"));
    }
}
