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

pub fn plugin_list(cfg: &Config) -> Result<()> {
    let db = open_db(cfg)?;
    let plugins = db.list_plugins()?;
    if plugins.is_empty() {
        println!("（没有已安装插件）");
        return Ok(());
    }
    println!(
        "{:<28} {:<10} {:<8} {:<10} {:<10} GRANTS",
        "ID", "VERSION", "API", "ENABLED", "STATUS"
    );
    for p in plugins {
        println!(
            "{:<28} {:<10} {:<8} {:<10} {:<10} {}",
            p.id,
            p.version,
            p.api,
            p.enabled,
            p.status,
            p.grants
                .iter()
                .map(|g| format!("{}:{}", g.kind, g.value))
                .collect::<Vec<_>>()
                .join(",")
        );
    }
    Ok(())
}

/// 把「公钥未信任」翻译成可直接执行的下一步。
///
/// 区分两种情况：
/// - 包目录自带 `public-key.txt`：给出真实路径 + `skiff trust import` 一步命令；
/// - 包里没带公钥：给出预期路径，提示先把公钥放到该处，再执行同一命令。
fn trust_hint(package: &Path, key_id: &str) -> String {
    let key_path = package
        .parent()
        .unwrap_or_else(|| Path::new("."))
        .join("public-key.txt");
    if key_path.is_file() {
        format!(
            "包自带公钥但尚未信任（fingerprint {key_id}）。执行以下命令后重试：\n  \
             skiff trust import {} --label official",
            key_path.display()
        )
    } else {
        format!(
            "未导入公钥（fingerprint {key_id}），且包目录未自带 public-key.txt（预期路径：{}）。\n\
             请从发布方取得公钥并放到该路径，然后执行：\n  \
             skiff trust import {} --label official\n\
             （也可在面板「设置 → 信任公钥」导入；开发环境可加 --allow-unsigned）",
            key_path.display(),
            key_path.display()
        )
    }
}

/// 非交互安装（`--yes`）的选择口径：未显式指定时采用 manifest 声明值，
/// 保证官方包「装完即可用」；显式 `--grant`/`--resource` 覆盖为最小授权。
fn resolve_yes_selection(
    declared: &[String],
    hints: &[String],
    explicit_grants: &[String],
    explicit_resources: &[String],
) -> Result<(Vec<String>, Vec<String>)> {
    let granted = if explicit_grants.is_empty() {
        declared.to_vec()
    } else {
        for g in explicit_grants {
            if !declared.contains(g) {
                bail!("--grant {g} 未在 manifest 中声明");
            }
        }
        explicit_grants.to_vec()
    };
    let object_grants = if explicit_resources.is_empty() {
        hints.to_vec()
    } else {
        explicit_resources.to_vec()
    };
    Ok((granted, object_grants))
}

pub fn plugin_install(
    cfg: &Config,
    package: &Path,
    yes: bool,
    grants: Vec<String>,
    resources: Vec<String>,
    allow_unsigned_flag: bool,
) -> Result<()> {
    let db = open_db(cfg)?;
    if !package.exists() {
        bail!("包不存在: {}", package.display());
    }

    // 信任判定只有一份：`skiff_plugin::trust::resolve`（TOFU 三段式）。
    // 这里只负责把「未导入公钥」翻成 CLI 语境下的提示。
    let allow_unsigned = allow_unsigned_flag || cfg.allow_unsigned;
    let trust = skiff_plugin::resolve_trust(package, &db, allow_unsigned).map_err(|e| match e {
        skiff_plugin::TrustError::UnverifiedKey { key_id } => {
            anyhow::anyhow!(trust_hint(package, &key_id))
        }
        other => anyhow::anyhow!(other.to_string()),
    })?;
    // 借用而非移出：`trust` 后面还要交给 `install_options` 组装安装选项。
    let meta = &trust.meta;

    println!("插件: {} ({})", meta.manifest.name, meta.manifest.id);
    println!(
        "版本: {}  API: {}",
        meta.manifest.version, meta.manifest.api
    );
    println!(
        "指纹: {}  签名: {}",
        meta.key_id,
        if meta.signature_verified {
            "已验签"
        } else {
            "未验签"
        }
    );
    println!("能力: {:?}", meta.manifest.requires_str());

    let declared = meta.manifest.permission_strings();
    let hints = meta.manifest.resource_hints.clone();
    let mut granted = Vec::new();
    let mut object_grants = Vec::new();
    // 重装/升级同一插件：既有授权必须保留，不再逐条确认，也不按 manifest
    // 默认值重置。`install_package` 会按插件 id 从库内取回并按新声明集过滤。
    let existing = db.plugin(&meta.manifest.id)?;
    if let Some(prev) = &existing {
        println!(
            "重装/升级: 沿用已授权 {} 项（不重新确认）；新 manifest 新增声明的权限由安装器按声明补齐，\
             新增敏感动词会写审计 plugin.grant_upgrade",
            prev.grants.len()
        );
        if !grants.is_empty() || !resources.is_empty() {
            println!(
                "警告: 重装/升级不改动既有授权，--grant/--resource 已忽略；\
                 如需缩减授权请 remove 后重装"
            );
        }
    } else if yes {
        // --yes：未显式指定时采用 manifest 声明值（官方包「装完即可用」）；
        // 给了 --grant/--resource 就按显式清单来，便于最小授权安装。
        let (g, r) = resolve_yes_selection(&declared, &hints, &grants, &resources)?;
        granted = g;
        object_grants = r;
    } else {
        if !is_tty() {
            bail!("非交互环境请使用 --yes（默认授予 manifest 声明权限与 resource_hints）");
        }
        for g in &declared {
            print!("授予 {g} ? [Y/n] ");
            use std::io::Write;
            std::io::stdout().flush().ok();
            let mut line = String::new();
            std::io::stdin().read_line(&mut line)?;
            if !matches!(line.trim(), "n" | "N" | "no") {
                granted.push(g.clone());
            }
        }
        for h in &hints {
            print!("按默认建议授权 {h} ? [Y/n] ");
            use std::io::Write;
            std::io::stdout().flush().ok();
            let mut line = String::new();
            std::io::stdin().read_line(&mut line)?;
            if !matches!(line.trim(), "n" | "N" | "no") {
                object_grants.push(h.clone());
            }
        }
    }

    let opts = skiff_plugin::install_options(
        &trust,
        granted,
        object_grants,
        allow_unsigned,
        cfg.form,
        cfg.allow_reduced_sandbox,
        "cli",
    );
    // CLI 没有 `AppState`：按 `bootstrap` 的同一口径临时构造一份内核通道，
    // 让暂存包清理与运行期走同一套审计（`fs.remove`，actor=system）。
    let kernel_fs = skiff_app::admin_fs::AdminFs::with_protected(
        cfg.data_dir.clone(),
        cfg.web_root.clone(),
        std::sync::Arc::clone(&db),
        cfg.trash_retention_days,
        skiff_app::admin_fs::kernel_protected_paths(
            &cfg.data_dir,
            &cfg.config_path,
            cfg.tls_cert.as_deref(),
            cfg.tls_key.as_deref(),
        ),
    );
    let info = match skiff_app::commands::plugin::install(
        &db,
        &cfg.data_dir,
        package,
        &opts,
        &kernel_fs,
    ) {
        Ok(info) => info,
        Err(e) => {
            if let Err(ae) = db.audit(
                "cli",
                "local",
                "plugin.install",
                &meta.manifest.id,
                "fail",
                &e.to_string(),
            ) {
                tracing::error!(error = %ae, "插件安装失败审计写入失败");
            }
            return Err(anyhow::anyhow!(e.to_string()));
        }
    };

    // 与 Web 装包同口径留痕：谁在什么时候装了哪个版本、授了哪些权限。
    if let Err(e) = db.audit(
        "cli",
        "local",
        "plugin.install",
        &info.id,
        "ok",
        &skiff_app::commands::plugin::install_detail(&info),
    ) {
        tracing::error!(error = %e, "插件安装审计写入失败");
    }

    println!(
        "已安装 {} {}（grants={}）",
        info.id,
        info.version,
        info.grants.len()
    );
    for w in info.warnings {
        println!("警告: {w}");
    }
    Ok(())
}

pub fn plugin_remove(cfg: &Config, id: &str, delete_data: bool) -> Result<()> {
    let db = open_db(cfg)?;
    // 卸载收尾（删包/回收任务/清菜单偏好）与 Web 同一份实现。
    let dropped = skiff_app::commands::plugin::remove(&db, &cfg.data_dir, id, delete_data)
        .map_err(|e| anyhow::anyhow!(e.to_string()))?;
    println!("已卸载 {id}（delete_data={delete_data}，回收任务 {dropped} 条）");
    Ok(())
}

pub fn plugin_set_enabled(cfg: &Config, id: &str, enabled: bool) -> Result<()> {
    let db = open_db(cfg)?;
    skiff_app::commands::plugin::set_enabled(&db, id, enabled)
        .map_err(|e| anyhow::anyhow!(e.to_string()))?;
    println!("{id} enabled={enabled}");
    Ok(())
}

/// `skiff plugin grant <id> <grant>`：为已装插件追加一条授权。
///
/// grant 格式：能力权限 `cap:verb`（自动补 `perm:` 前缀），或对象授权
/// `object:<path|container|project|plugin|bin>`（必须显式写 `object:`）。
/// 幂等：已存在则跳过，不存在则插入 + 落审计。
pub fn plugin_grant(cfg: &Config, id: &str, raw_grant: &str) -> Result<()> {
    let db = open_db(cfg)?;
    let rec = db
        .plugin(id)?
        .ok_or_else(|| anyhow::anyhow!("插件 {id} 未安装"))?;
    let (kind, value) = parse_grant_arg(raw_grant)?;
    // 对象 grant 做形式校验（能力权限不校验——capability/verb 是否匹配由内核每次调用判定）。
    if kind == "object" {
        skiff_pkgfmt::manifest::validate_resource(&value)
            .map_err(|e| anyhow::anyhow!("grant {raw_grant} 非法: {e}"))?;
    }
    // 幂等检查。
    if db
        .grants(id)?
        .iter()
        .any(|g| g.kind == kind && g.value == *value)
    {
        println!("{id} 已有 {kind}:{value}，跳过");
        return Ok(());
    }
    let grant = skiff_model::Grant {
        kind: kind.clone(),
        value: value.clone(),
    };
    db.add_grant(id, &grant)?;
    db.audit(
        "cli",
        "local",
        "plugin.grant",
        id,
        "ok",
        &format!(
            "追加 {kind}:{value} by skiff plugin grant（插件 {} {})",
            rec.name, rec.version
        ),
    )?;
    println!("已向 {id} 追加 {kind}:{value}（重启 skiff 或 disable/enable 插件生效）");
    Ok(())
}

/// `skiff plugin revoke <id> <grant>`：移除一条授权。幂等，不存在不报错。
pub fn plugin_revoke(cfg: &Config, id: &str, raw_grant: &str) -> Result<()> {
    let db = open_db(cfg)?;
    let _rec = db
        .plugin(id)?
        .ok_or_else(|| anyhow::anyhow!("插件 {id} 未安装"))?;
    let (kind, value) = parse_grant_arg(raw_grant)?;
    if !db
        .grants(id)?
        .iter()
        .any(|g| g.kind == kind && g.value == *value)
    {
        println!("{id} 没有 {kind}:{value}，跳过");
        return Ok(());
    }
    let grant = skiff_model::Grant {
        kind: kind.clone(),
        value: value.clone(),
    };
    db.remove_grant(id, &grant)?;
    db.audit(
        "cli",
        "local",
        "plugin.revoke",
        id,
        "ok",
        &format!("移除 {kind}:{value} by skiff plugin revoke"),
    )?;
    println!("已从 {id} 移除 {kind}:{value}");
    Ok(())
}

/// 解析 grant 参数：
/// - `object:path:/proc` → ("object", "path:/proc")
/// - `fs:read` / `docker:containers.list` → ("perm", "fs:read")  （自动补 perm 前缀）
fn parse_grant_arg(raw: &str) -> Result<(String, String)> {
    if raw.is_empty() {
        bail!("grant 不能为空");
    }
    match raw.split_once(':') {
        Some(("object", rest)) => Ok(("object".into(), rest.to_string())),
        // 显式写 perm: 前缀的也允许。
        Some(("perm", rest)) => Ok(("perm".into(), rest.to_string())),
        // 否则按能力权限处理：自动补 perm 前缀（唯一不补的就是 object:）。
        Some(_) => Ok(("perm".into(), raw.to_string())),
        None => bail!("grant 格式非法：需要 kind:value 或 cap:verb（缺冒号: {raw:?}）"),
    }
}

/// 列出插件 `config_schema` 声明项与当前值。secret 项打码，避免管理台日志/录屏泄露。
pub fn plugin_config_list(cfg: &Config, id: &str) -> Result<()> {
    let (_, schema, stored) = load_config_view(cfg, id)?;
    if schema.is_empty() {
        println!("（{id} 未声明 config_schema）");
        return Ok(());
    }
    println!("{:<24} {:<9} {:<7} VALUE", "KEY", "TYPE", "SECRET");
    for (key, field) in &schema {
        let (value, stored_secret) = match stored.iter().find(|(k, _, _)| k == key) {
            Some((_, v, s)) => (v.clone(), *s),
            None => (field.default.clone().unwrap_or_default(), false),
        };
        let shown = if (field.secret || stored_secret) && !value.is_empty() {
            "******".to_string()
        } else {
            value
        };
        println!(
            "{:<24} {:<9} {:<7} {}",
            key,
            field.kind,
            if field.secret { "yes" } else { "no" },
            shown
        );
    }
    Ok(())
}

/// 写入一项配置。键必须在 manifest 的 `config_schema` 里——否则插件永远读不到，
/// 写进去只会变成一行谁也不知道用途的死数据；`secret` 标记同样以 manifest 为准，
/// 不允许调用方自行指定（漏传就等于明文落库）。
pub fn plugin_config_set(cfg: &Config, id: &str, key: &str, value: &str) -> Result<()> {
    let (db, schema, _) = load_config_view(cfg, id)?;
    let Some(field) = schema.get(key) else {
        bail!("插件 {id} 未声明配置项 {key}（manifest 的 config_schema 里没有）");
    };
    field
        .check_value(key, value)
        .with_context(|| format!("配置项 {key} 取值非法"))?;
    db.set_plugin_config(id, key, value, field.secret)?;
    db.audit(
        "cli",
        "local",
        "plugin.config.set",
        id,
        "ok",
        &format!("{key}{}", if field.secret { "（secret）" } else { "" }),
    )?;
    println!(
        "已写入 {id}/{key}{}",
        if field.secret {
            "（secret，不回显）"
        } else {
            ""
        }
    );
    Ok(())
}

/// `skiff plugin rpc <id> <method> [params-json]`：走 HTTP POST 到正在运行的 daemon
/// （`/plugins/{id}/rpc`），daemon 的 supervisor 负责拉起插件、分配 token、走 UDS IPC。
/// CLI 自己不建 Supervisor——daemon 是所有能力调用的唯一真源，避免「CLI 和 daemon
/// 各自拉起一份同插件进程、各自发独立 token、kernel.sock 验不上」的分裂。
pub fn plugin_rpc(cfg: &Config, id: &str, method: &str, params: Option<&str>) -> Result<()> {
    let params_json: serde_json::Value = match params {
        Some(p) if !p.is_empty() => {
            serde_json::from_str(p).with_context(|| format!("params 不是合法 JSON: {p}"))?
        }
        _ => serde_json::json!({}),
    };
    let body = serde_json::json!({
        "method": method,
        "params": params_json,
    });
    let body_str = body.to_string();

    let entry = cfg.entry_prefix.as_deref().unwrap_or("");
    let path = format!("/{entry}/plugins/{}/rpc", id);
    let addr = cfg.listen.to_string(); // 127.0.0.1:18080
    let host_header = addr.clone();

    use std::io::{Read, Write};
    use std::net::TcpStream;
    let mut stream = TcpStream::connect_timeout(
        &addr
            .parse()
            .with_context(|| format!("监听地址非法: {addr}"))?,
        std::time::Duration::from_secs(5),
    )
    .with_context(|| {
        format!(
            "daemon 不在线（{addr}）：请先 `systemctl start skiff`，\
             CLI 走 daemon 的 supervisor 通道"
        )
    })?;

    let req = format!(
        "POST {path} HTTP/1.1\r\n\
         Host: {host_header}\r\n\
         Content-Type: application/json\r\n\
         Content-Length: {len}\r\n\
         Connection: close\r\n\
         \r\n\
         {body_str}",
        path = path,
        host_header = host_header,
        len = body_str.len(),
        body_str = body_str,
    );
    stream.write_all(req.as_bytes())?;

    let mut buf = Vec::with_capacity(8192);
    stream.read_to_end(&mut buf)?;
    let resp = String::from_utf8_lossy(&buf).to_string();

    let mut lines = resp.split("\r\n");
    let status_line = lines.next().unwrap_or("");
    let is_ok = status_line.contains("200");
    let body_start = resp.find("\r\n\r\n").map(|p| p + 4).unwrap_or(resp.len());
    let resp_body = &resp[body_start..];

    if !is_ok {
        bail!("RPC 失败 {status_line}: {resp_body}");
    }
    let envelope: serde_json::Value = serde_json::from_str(resp_body)
        .with_context(|| format!("daemon 返回格式异常: {resp_body}"))?;
    let result = envelope
        .get("result")
        .cloned()
        .unwrap_or(serde_json::Value::Null);
    println!("{}", serde_json::to_string_pretty(&result)?);
    Ok(())
}

/// `load_config_view` 的返回类型：连接句柄 + 声明 schema + 已存值。
type ConfigView = (
    Arc<Db>,
    std::collections::BTreeMap<String, skiff_pkgfmt::manifest::ConfigField>,
    Vec<(String, String, bool)>,
);

/// 取出「插件记录 + 声明的 schema + 已存值」三件套，列表与写入共用。
fn load_config_view(cfg: &Config, id: &str) -> Result<ConfigView> {
    let db = open_db(cfg)?;
    let rec = db
        .plugin(id)?
        .with_context(|| format!("插件不存在: {id}"))?;
    let schema = skiff_pkgfmt::Manifest::parse(&rec.manifest)
        .with_context(|| format!("插件 {id} 的 manifest 解析失败"))?
        .config_schema;
    let stored = db.plugin_config(id)?;
    Ok((db, schema, stored))
}

/// `token create`：scope 默认 `docker:read`（最小可用权限）。
///
/// 历史值 `api` 不是合法 scope，曾让 `scopes` 这一列变成只存不判的摆设；现在解析
/// 严格化，拼错会直接报错而不是静默生成一个什么都干不了的 token。
pub fn token_create(cfg: &Config, name: &str, scopes: &[String]) -> Result<()> {
    let db = open_db(cfg)?;
    let admin = db
        .user_by_name("admin")?
        .ok_or_else(|| anyhow::anyhow!("没有 admin 用户，请先启动一次面板"))?;
    let requested = if scopes.is_empty() {
        "docker:read".to_string()
    } else {
        scopes.join(",")
    };
    let set = skiff_model::ScopeSet::parse(&requested)
        .map_err(|e| anyhow::anyhow!("{e}（可用: docker:read, docker:write, plugins:read, *）"))?;
    let wire = set.to_wire();
    let token = skiff_identity::new_token();
    let hash = skiff_identity::sha256_hex(&token);
    let id = skiff_identity::new_token()[..16].to_string();
    db.create_api_token(&id, admin.id, name, &hash, &wire)?;
    db.audit("cli", "local", "token.create", name, "ok", &wire)?;
    println!("API Token（只显示这一次）: {token}");
    println!("scope: {wire}（仍受该用户角色约束）");
    println!("用法: curl -H 'Authorization: Bearer <token>' http://127.0.0.1:18080/api/v1/docker/containers");
    Ok(())
}

pub fn audit(cfg: &Config, limit: usize) -> Result<()> {
    let db = open_db(cfg)?;
    for a in db.recent_audit(limit)? {
        let ts = chrono::DateTime::from_timestamp(a.ts, 0)
            .map(|d| d.format("%Y-%m-%d %H:%M:%S").to_string())
            .unwrap_or_default();
        println!(
            "{ts}  {:<10} {:<16} {:<28} {:<20} {:<6} {}",
            a.actor, a.ip, a.action, a.target, a.result, a.detail
        );
    }
    Ok(())
}

pub fn backup(cfg: &Config, out: Option<PathBuf>) -> Result<()> {
    let db = open_db(cfg)?;
    let stamp = chrono::Utc::now().format("%Y%m%dT%H%M%SZ").to_string();
    let dir = cfg.data_dir.join("backup");
    std::fs::create_dir_all(&dir)?;
    let dest = out.unwrap_or_else(|| dir.join(format!("skiff-{stamp}.db")));
    if let Some(parent) = dest.parent() {
        std::fs::create_dir_all(parent)?;
    }
    db.backup_to(&dest)?;
    db.audit(
        "cli",
        "local",
        "backup",
        &dest.display().to_string(),
        "ok",
        "",
    )?;
    println!("数据库已备份: {}", dest.display());

    // 插件 data/（cache/run 不卷入）；活动库禁止 tar，这里只复制已落盘数据目录
    let plugins_root = cfg.data_dir.join("plugins");
    if plugins_root.is_dir() {
        let target = dest.with_extension("plugins");
        copy_plugin_data(&plugins_root, &target)?;
        println!("插件数据已备份: {}", target.display());
    }

    // 保留最近 3 份（§5.2）
    prune_backups(&dir, 3)?;
    Ok(())
}

/// 重置账号口令（`skiff admin reset-password`）。
///
/// 存在理由：Web 改密成功后 `initial-admin.txt` 按设计删除，机器上就再无已知口令
/// （2026-11-17 验收实测撞上，当时只能靠「停服 → 清 `users`/`sessions` → 启服」的
/// 运维技巧恢复）。产品必须有一条**不依赖会话**的恢复路径，否则忘口令等于重装。
///
/// 两个前提分工明确：root 决定「能不能改库」（数据根是 `root:root 0711`，库文件 0600），
/// `--yes` 决定「知不知道这是破坏性操作」。口令**不接受**命令行传入——那会进 shell
/// history 与进程列表；一律生成随机口令写入 0600 文件，只在终端打印一次。
pub fn admin_reset_password(cfg: &Config, username: &str, yes: bool) -> Result<()> {
    if effective_uid()? != 0 {
        bail!("必须以 root 运行：本命令直接改写 users 表与 initial-admin.txt");
    }
    if !yes {
        bail!(
            "重置口令属破坏性操作：{username} 的全部会话会立即失效，且下次登录强制改密。\n确认后重跑并加 --yes"
        );
    }
    let db = open_db(cfg)?;
    let user = db.user_by_name(username)?.ok_or_else(|| {
        anyhow::anyhow!("账号 {username} 不存在（实例尚未完成首启，或用户名拼错）")
    })?;
    if user.role != skiff_store::Role::Admin {
        // 非管理员账号也能重置（root 身份已确认），但把角色说出来，避免误以为提权。
        println!("注意: {username} 的角色是 {:?}，不是 admin", user.role);
    }

    let password = crate::bootstrap::random_password(16);
    let hash = skiff_identity::hash_password(&password)
        .map_err(|e| anyhow::anyhow!("生成口令哈希失败: {e}"))?;
    db.reset_password(user.id, &hash)?;
    // 旧会话必须一起作废：忘记口令的人手上可能还留着一个旧 cookie，不清理等于没重置。
    db.revoke_all_sessions(user.id)?;
    let path = crate::bootstrap::write_admin_password_file(
        &cfg.data_dir,
        &user.username,
        &password,
        true,
    )?;
    db.audit(
        "cli",
        "local",
        "admin.reset_password",
        &user.username,
        "ok",
        "全部会话已失效；下次登录强制改密",
    )?;

    println!("已重置账号 {} 的口令", user.username);
    println!("  新口令    : {password}（仅本次显示）");
    println!(
        "  口令文件  : {}（0600，改密成功后自动删除）",
        path.display()
    );
    println!("  会话      : 已全部失效，需重新登录");
    Ok(())
}

/// 取当前进程的有效 uid。
///
/// 只读 `/proc/self/status` 的 `Uid:` 行：比引入 `libc` 少一条依赖边，而 Linux 一定有该
/// 文件——本命令只对 Linux 部署形态有意义。非 Linux 直接拒绝，避免它变成「开发机上
/// 悄悄改库」的旁路。
#[cfg(target_os = "linux")]
fn effective_uid() -> Result<u32> {
    let status =
        std::fs::read_to_string("/proc/self/status").context("读取 /proc/self/status 失败")?;
    let uid = status
        .lines()
        .find_map(|l| l.strip_prefix("Uid:"))
        // `Uid:` 之后依次是 real / effective / saved / fs 四个值，取第二个。
        .and_then(|rest| rest.split_whitespace().nth(1))
        .and_then(|s| s.parse::<u32>().ok())
        .ok_or_else(|| anyhow::anyhow!("/proc/self/status 里没有可解析的 Uid 行"))?;
    Ok(uid)
}

#[cfg(not(target_os = "linux"))]
fn effective_uid() -> Result<u32> {
    bail!("admin reset-password 仅支持 Linux（部署形态）；当前平台没有 /proc/self/status")
}

/// `sites chown-index`：把每个站点 `index/` 子树的属主对齐到统一站点身份。
///
/// 迁移口径（无 schema 变更）：
/// - 幂等：只改属主与统一身份不一致的项，重复执行不会再动已对齐的文件；
/// - 跳过符号链接：不跟随链接目标，也不修改链接本身（避免把链接指到的宿主文件带偏）；
/// - 逐站审计：每站一条 `sites.chown-index`，ok/fail + 数量或失败原因；
/// - 单站失败不影响其它站：该站本次已改项尽量回滚，保持原状。
pub fn sites_chown_index(cfg: &Config, dry_run: bool) -> Result<()> {
    let db = open_db(cfg)?;
    let root = cfg.web_root.join("sites");
    if !root.is_dir() {
        println!("没有站点目录: {}（无需迁移）", root.display());
        return Ok(());
    }
    let mut domains: Vec<std::ffi::OsString> = std::fs::read_dir(&root)
        .with_context(|| format!("读取站点目录失败: {}", root.display()))?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.file_type()
                .map(|t| t.is_dir() && !t.is_symlink())
                .unwrap_or(false)
        })
        .map(|e| e.file_name())
        .collect();
    domains.sort();
    if domains.is_empty() {
        println!("没有站点目录: {}（无需迁移）", root.display());
        return Ok(());
    }

    let (mut ok, mut failed) = (0usize, 0usize);
    for domain in domains {
        let name = domain.to_string_lossy().to_string();
        match chown_site_index(&root.join(&domain), dry_run) {
            Ok(outcome) => {
                ok += 1;
                let detail = if !outcome.index_present {
                    "无 index 目录，跳过".to_string()
                } else if dry_run {
                    format!(
                        "dry-run：将调整 {} 项到 {}:{}",
                        outcome.changed,
                        skiff_model::SITE_UID,
                        skiff_model::SITE_GID
                    )
                } else {
                    format!(
                        "{} 项已对齐 {}:{}",
                        outcome.changed,
                        skiff_model::SITE_UID,
                        skiff_model::SITE_GID
                    )
                };
                println!("[ok] {name}: {detail}");
                if let Err(e) = db.audit("cli", "local", "sites.chown-index", &name, "ok", &detail)
                {
                    eprintln!("[!!] {name}: 审计写入失败（不影响属主结果）：{e}");
                }
            }
            Err(e) => {
                failed += 1;
                let detail = format!("{e:#}");
                println!("[!!] {name}: {detail}（失败站点保持原状）");
                if let Err(e) =
                    db.audit("cli", "local", "sites.chown-index", &name, "fail", &detail)
                {
                    eprintln!("[!!] {name}: 审计写入失败：{e}");
                }
            }
        }
    }
    println!(
        "完成：成功 {ok} 站，失败 {failed} 站{}",
        if dry_run {
            "（dry-run，未落盘）"
        } else {
            ""
        }
    );
    if failed > 0 {
        return Err(anyhow::anyhow!(
            "{failed} 个站点迁移失败，原因见上方输出与 sites.chown-index 审计"
        ));
    }
    Ok(())
}

struct SiteChown {
    changed: usize,
    index_present: bool,
}

/// 单站迁移：递归 `index/`，跳过符号链接，返回本次实际调整项数。
#[cfg(unix)]
fn chown_site_index(site_dir: &Path, dry_run: bool) -> Result<SiteChown> {
    use std::os::unix::fs::MetadataExt;

    let index = site_dir.join(skiff_model::SITE_INDEX_DIR);
    let meta = match std::fs::symlink_metadata(&index) {
        Ok(m) => m,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            return Ok(SiteChown {
                changed: 0,
                index_present: false,
            })
        }
        Err(e) => return Err(e).with_context(|| format!("读取 {} 失败", index.display())),
    };
    // index 本身是符号链接时整站跳过：跟随会把改动带到链接目标（可能在别的站点）。
    if meta.file_type().is_symlink() || !meta.is_dir() {
        return Ok(SiteChown {
            changed: 0,
            index_present: false,
        });
    }

    let mut entries = vec![index.clone()];
    collect_tree(&index, &mut entries)?;
    let target = (skiff_model::SITE_UID, skiff_model::SITE_GID);

    if dry_run {
        let mut count = 0usize;
        for path in &entries {
            let Ok(m) = std::fs::symlink_metadata(path) else {
                continue;
            };
            if m.file_type().is_symlink() {
                continue;
            }
            if (m.uid(), m.gid()) != target {
                println!(
                    "  [dry-run] {}（{}:{} → {}:{}）",
                    path.display(),
                    m.uid(),
                    m.gid(),
                    target.0,
                    target.1
                );
                count += 1;
            }
        }
        return Ok(SiteChown {
            changed: count,
            index_present: true,
        });
    }

    let mut changed: Vec<(PathBuf, u32, u32)> = Vec::new();
    for path in &entries {
        let m = match std::fs::symlink_metadata(path) {
            Ok(m) => m,
            Err(e) => {
                rollback(&changed);
                return Err(e).with_context(|| format!("读取 {} 失败", path.display()));
            }
        };
        if m.file_type().is_symlink() {
            continue;
        }
        let old = (m.uid(), m.gid());
        if old == target {
            continue;
        }
        if let Err(e) = lchown(path, target) {
            rollback(&changed);
            return Err(e).with_context(|| format!("调整 {} 属主失败", path.display()));
        }
        changed.push((path.clone(), old.0, old.1));
    }
    Ok(SiteChown {
        changed: changed.len(),
        index_present: true,
    })
}

#[cfg(not(unix))]
fn chown_site_index(_site_dir: &Path, _dry_run: bool) -> Result<SiteChown> {
    Ok(SiteChown {
        changed: 0,
        index_present: false,
    })
}

/// 递归收集目录项，跳过符号链接（不跟随、不收集链接本身）。
#[cfg_attr(not(unix), allow(dead_code))]
fn collect_tree(dir: &Path, out: &mut Vec<PathBuf>) -> Result<()> {
    for entry in
        std::fs::read_dir(dir).with_context(|| format!("读取目录失败: {}", dir.display()))?
    {
        let entry = entry?;
        let path = entry.path();
        let meta = std::fs::symlink_metadata(&path)?;
        if meta.file_type().is_symlink() {
            continue;
        }
        out.push(path.clone());
        if meta.is_dir() {
            collect_tree(&path, out)?;
        }
    }
    Ok(())
}

#[cfg(unix)]
fn lchown(path: &Path, (uid, gid): (u32, u32)) -> std::io::Result<()> {
    use std::os::unix::ffi::OsStrExt;
    let raw = std::ffi::CString::new(path.as_os_str().as_bytes())
        .map_err(|_| std::io::Error::new(std::io::ErrorKind::InvalidInput, "路径含 NUL"))?;
    // SAFETY: 合法 C 字符串；失败由 last_os_error 带出可读原因。
    if unsafe { libc::lchown(raw.as_ptr(), uid, gid) } == 0 {
        Ok(())
    } else {
        Err(std::io::Error::last_os_error())
    }
}

/// 回滚本次已改项，尽量让失败站点保持原状。
#[cfg(unix)]
fn rollback(changed: &[(PathBuf, u32, u32)]) {
    for (path, uid, gid) in changed.iter().rev() {
        let _ = lchown(path, (*uid, *gid));
    }
}

fn copy_plugin_data(src: &Path, dest: &Path) -> Result<()> {
    std::fs::create_dir_all(dest)?;
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let id = entry.file_name();
        if id.to_string_lossy().starts_with('.') {
            continue;
        }
        let data = entry.path().join("data");
        if data.is_dir() {
            copy_dir(&data, &dest.join(&id))?;
        }
    }
    Ok(())
}

fn copy_dir(src: &Path, dest: &Path) -> Result<()> {
    std::fs::create_dir_all(dest)?;
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let path = entry.path();
        let target = dest.join(entry.file_name());
        if path.is_dir() {
            copy_dir(&path, &target)?;
        } else if path.is_file() {
            std::fs::copy(&path, &target)?;
        }
    }
    Ok(())
}

fn prune_backups(dir: &Path, keep: usize) -> Result<()> {
    let mut dbs: Vec<PathBuf> = std::fs::read_dir(dir)?
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| p.extension().map(|e| e == "db").unwrap_or(false))
        .collect();
    dbs.sort();
    while dbs.len() > keep {
        let old = dbs.remove(0);
        let _ = std::fs::remove_file(&old);
        let _ = std::fs::remove_dir_all(old.with_extension("plugins"));
    }
    Ok(())
}

#[cfg(unix)]
fn is_tty() -> bool {
    // SAFETY: isatty 只读 fd 状态。
    unsafe { libc::isatty(0) == 1 }
}

#[cfg(not(unix))]
fn is_tty() -> bool {
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    /// `--yes` 未显式指定时必须采用 manifest 默认值，否则官方包装完即不可用
    /// （files 无 path: 授权 → 所有 RPC 400；cron 无 scheduler:* → 列表 400）。
    #[test]
    fn yes_install_defaults_to_manifest_declared_permissions_and_hints() {
        let declared = vec!["fs:read".to_string(), "scheduler:read".to_string()];
        let hints = vec!["path:/www".to_string()];

        let (g, r) = resolve_yes_selection(&declared, &hints, &[], &[]).unwrap();
        assert_eq!(g, declared, "未指定 --grant 时应全量授予 manifest 声明权限");
        assert_eq!(r, hints, "未指定 --resource 时应采用 resource_hints");

        // 显式清单覆盖默认值（最小授权安装仍可用）
        let (g, r) = resolve_yes_selection(
            &declared,
            &hints,
            &["fs:read".to_string()],
            &["path:/tmp".to_string()],
        )
        .unwrap();
        assert_eq!(g, vec!["fs:read".to_string()]);
        assert_eq!(r, vec!["path:/tmp".to_string()]);

        // 未声明的权限必须拒绝
        let e = resolve_yes_selection(&declared, &hints, &["docker:run".to_string()], &[])
            .unwrap_err()
            .to_string();
        assert!(e.contains("未在 manifest 中声明"), "{e}");
    }

    /// 安装报错必须把「包自带公钥」与「包里没带公钥」分开，并给出可复制命令。
    #[test]
    fn trust_hint_distinguishes_bundled_and_missing_key() {
        let tmp = tempfile::tempdir().unwrap();
        let official = tmp.path().join("official");
        std::fs::create_dir_all(&official).unwrap();
        let pkg = official.join("demo.wbpkg");
        std::fs::write(&pkg, b"pkg").unwrap();

        // 情况一：包目录自带 public-key.txt → 报错给出真实路径与一步命令
        std::fs::write(official.join("public-key.txt"), "aa").unwrap();
        let hint = trust_hint(&pkg, "key-123");
        assert!(hint.contains("包自带公钥但尚未信任"), "{hint}");
        assert!(hint.contains("key-123"));
        assert!(hint.contains("skiff trust import"));
        assert!(hint.contains(&official.join("public-key.txt").display().to_string()));

        // 情况二：包里没带公钥 → 报错说明缺失，并给出预期路径，不能谎称「包自带」
        std::fs::remove_file(official.join("public-key.txt")).unwrap();
        let hint = trust_hint(&pkg, "key-123");
        assert!(hint.contains("包目录未自带 public-key.txt"), "{hint}");
        assert!(hint.contains("skiff trust import"));
        assert!(hint.contains(&official.join("public-key.txt").display().to_string()));
        assert!(!hint.contains("包自带公钥但尚未信任"));
    }

    /// 迁移只处理普通目录与文件：符号链接既不跟随、也不收集。
    #[test]
    fn collect_tree_skips_symlinks() {
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path();
        std::fs::create_dir_all(root.join("a/b")).unwrap();
        std::fs::write(root.join("a/file.txt"), b"x").unwrap();
        std::fs::write(root.join("top.txt"), b"y").unwrap();
        #[cfg(unix)]
        {
            std::os::unix::fs::symlink(root.join("a"), root.join("link-dir")).unwrap();
            std::os::unix::fs::symlink(root.join("top.txt"), root.join("link-file")).unwrap();
        }

        let mut out = Vec::new();
        collect_tree(root, &mut out).unwrap();
        let names: Vec<String> = out
            .iter()
            .map(|p| {
                p.strip_prefix(root)
                    .unwrap()
                    .to_string_lossy()
                    .replace('\\', "/")
            })
            .collect();
        assert!(names.contains(&"a".to_string()));
        assert!(names.contains(&"a/b".to_string()));
        assert!(names.contains(&"a/file.txt".to_string()));
        assert!(names.contains(&"top.txt".to_string()));
        #[cfg(unix)]
        assert!(
            !names.iter().any(|n| n.starts_with("link-")),
            "符号链接应被跳过: {names:?}"
        );
    }
}
