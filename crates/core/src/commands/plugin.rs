//! 插件管理：安装/卸载/授权/配置/RPC 与信任提示。

use super::*;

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
pub(crate) fn trust_hint(package: &Path, key_id: &str) -> String {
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
pub(crate) fn resolve_yes_selection(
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
