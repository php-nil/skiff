//! 站点设置读写：运行环境镜像、APK/镜像源、PHP 镜像校验与目录属主。

use super::*;
use crate::AppState;

impl AppState {
    pub fn save_runtime_images(
        &self,
        nginx: Option<&str>,
        php: Option<&str>,
    ) -> Result<(), String> {
        if let Some(v) = nginx {
            self.db()
                .set_setting(KEY_NGINX_IMAGE, v.trim())
                .map_err(|e| e.to_string())?;
        }
        if let Some(v) = php {
            self.db()
                .set_setting(KEY_PHP_IMAGE, v.trim())
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    pub fn apk_mirror_current(&self) -> (bool, String) {
        let path = self
            .site_settings()
            .system_pkg_cache_dir()
            .join(".skiff-mirror");
        let text = std::fs::read_to_string(path).unwrap_or_default();
        crate::sites::runtime_catalog::parse_apk_mirror_file(&text)
    }

    pub fn save_apk_mirror(&self, raw: &str, actor: &str) -> Result<String, String> {
        let base = crate::sites::runtime_catalog::normalize_apk_mirror(raw)?;
        let dir = self.site_settings().system_pkg_cache_dir();
        // 目录与标记文件都是系统缓存资产（prelude/插件共用），走内核文件通道留痕：
        // 建目录/删标记是辅助动作，正文写入仍按用户主体进审计。
        self.admin_fs().ensure_dir_kernel(&dir)?;
        let path = dir.join(".skiff-mirror");
        match crate::sites::runtime_catalog::apk_mirror_fixed_body(&base) {
            Some(body) => {
                self.admin_fs()
                    .write(actor, &path.display().to_string(), &body)
                    .map_err(|e| format!("写入软件源配置失败：{e}"))?;
            }
            None => {
                if path.exists() {
                    self.admin_fs()
                        .remove_kernel(&path)
                        .map_err(|e| format!("清除软件源配置失败：{e}"))?;
                }
            }
        }
        Ok(base)
    }

    pub fn save_image_prefix(&self, raw: &str) -> Result<String, String> {
        let value = raw.trim().trim_end_matches('/').to_string();
        self.db()
            .set_setting(KEY_PREFIX, &value)
            .map_err(|e| e.to_string())?;
        Ok(value)
    }

    pub fn save_registry_mirror(&self, raw: &str) -> Result<(), String> {
        self.db()
            .set_setting(KEY_MIRROR, raw)
            .map_err(|e| e.to_string())
    }

    pub async fn apply_registry_mirror(
        &self,
        raw: &str,
    ) -> Result<crate::docker_daemon::MirrorApply, String> {
        crate::docker_daemon::apply_registry_mirror(
            self.docker(),
            std::path::Path::new(crate::docker_daemon::DAEMON_JSON),
            raw,
            &self.admin_fs_arc(),
        )
        .await
    }

    pub fn site_settings(&self) -> SiteSettings {
        let db = self.db();
        let prefix = db
            .get_setting(KEY_PREFIX)
            .ok()
            .flatten()
            .unwrap_or_default();
        let pick = |key: &str, default: &str| -> String {
            let v = db
                .get_setting(key)
                .ok()
                .flatten()
                .filter(|v| !v.trim().is_empty())
                .unwrap_or_else(|| default.to_string());
            if prefix.trim().is_empty() || v.contains('/') {
                v
            } else {
                format!("{}/{}", prefix.trim_end_matches('/'), v)
            }
        };
        let port = DEFAULT_PORT;
        let web_root = self.cfg.web_root.clone();
        SiteSettings {
            sites_dir: web_root.join("sites"),
            conf_dir: web_root.join("nginx").join("conf.d"),
            runtime_dir: web_root.join("runtime"),
            data_dir: self.cfg.data_dir.clone(),
            nginx_image: pick(KEY_NGINX_IMAGE, DEFAULT_NGINX_IMAGE),
            php_image: pick(KEY_PHP_IMAGE, DEFAULT_PHP_IMAGE),
            image_prefix: prefix.trim().trim_end_matches('/').to_string(),
            port,
            registry_mirror: db
                .get_setting(KEY_MIRROR)
                .ok()
                .flatten()
                .unwrap_or_default(),
            web_root,
        }
    }

    pub(crate) async fn verify_php_image_identity(&self, image: &str) -> Result<(), String> {
        let info = self
            .docker()
            .inspect_image(image)
            .await
            .map_err(|e| format!("读取 PHP 镜像元数据失败：{e}"))?;
        let user = info.user.as_deref().unwrap_or("").trim();
        if !user.is_empty() {
            return Err(format!(
                "PHP 镜像 {image} 的 Config.User 为 {user}（要求为空），容器内无法建立统一站点账号"
            ));
        }
        if !info
            .entrypoint
            .iter()
            .any(|e| e.contains("docker-php-entrypoint"))
        {
            return Err(format!(
                "PHP 镜像 {image} 缺少 docker-php-entrypoint，未按官方入口约定，拒绝使用"
            ));
        }
        Ok(())
    }

    pub fn restore_site_index_owner(&self, path: &str) {
        let p = Path::new(path);
        if is_site_index_path(p) {
            lchown_site(p);
        }
    }

    pub fn restore_site_index_owner_tree(&self, path: &str) {
        let p = Path::new(path);
        if is_site_index_path(p) {
            align_site_index_owner(p);
        }
    }

    pub async fn site_env_status(&self) -> SiteEnvStatus {
        let s = self.site_settings();
        // 默认 unknown：Docker 不可达时不能声称「未安装」。
        let mut nginx_state = "unknown".to_string();
        let mut nginx_image_id = String::new();
        let mut docker_known = false;
        if self.docker().available() {
            if let Ok(rows) = self.docker().list_containers().await {
                docker_known = true;
                nginx_state = "missing".into();
                for c in rows {
                    if c.name == NGINX_CONTAINER {
                        nginx_state = if c.state.is_empty() {
                            "unknown".into()
                        } else {
                            c.state.clone()
                        };
                        nginx_image_id = c.image_id.clone();
                    }
                }
            }
        }
        // 只有「Web 服务」容器的存在性：PHP 等语言运行环境是独立行，不再参与该判断。
        let installed = docker_known && nginx_state != "missing";
        let port_message = if nginx_state == "running" {
            format!("宿主 {} 端口由 {NGINX_CONTAINER}（host 网络）监听", s.port)
        } else {
            // 未运行时要如实探测：端口可能正被别的进程占用，别给「已在监听」的假象。
            match check_port_free(s.port) {
                Ok(()) => format!("宿主端口 {} 可用（nginx 状态：{nginx_state}）", s.port),
                Err(e) => format!("nginx 状态：{nginx_state}；{e}"),
            }
        };
        SiteEnvStatus {
            docker_available: self.docker().available(),
            docker_reason: self.docker().unavailable_reason().to_string(),
            nginx_state,
            nginx_image_id,
            installed,
            port: s.port,
            port_message,
            nginx_image: s.nginx_image,
            php_image: s.php_image,
        }
    }
}
