//! 清单级校验：API 兼容、菜单声明与权限/资源授权。

use super::*;

fn api_minor(api: &str) -> u32 {
    api.split('.')
        .nth(1)
        .and_then(|m| m.parse::<u32>().ok())
        .unwrap_or(0)
}

/// 条目声明的 `api` 与内核支持的 API 是否兼容：主版本必须一致，次版本不高于内核。
///
/// 单一来源：安装兼容性（商店目录）与插件任务门（调度器）共用这一处判定，
/// 避免「能装不能用」或「能用不能装」的两套口径。
pub fn api_compatible(required: &str, kernel: &str) -> bool {
    fn parse(v: &str) -> Option<(u64, u64)> {
        let (major, minor) = v.split_once('.')?;
        if major.is_empty()
            || minor.is_empty()
            || !major.bytes().all(|b| b.is_ascii_digit())
            || !minor.bytes().all(|b| b.is_ascii_digit())
        {
            return None;
        }
        Some((major.parse().ok()?, minor.parse().ok()?))
    }
    match (parse(required), parse(kernel)) {
        (Some((rm, rn)), Some((km, kn))) => rm == km && rn <= kn,
        _ => false,
    }
}

/// `/{p}/plugins/{id}/<view>` 里被内核静态段占用的名字：视图名不能与之同名，
/// 否则 GET 与 POST/静态托管路由重叠，安装期就拒绝。
const RESERVED_VIEWS: &[&str] = &["ui", "rpc", "toggle", "delete", "remove"];

fn validate_view_name(view: &str) -> Result<()> {
    validate_menu_id(view, "MENU_VIEW_INVALID")?;
    if RESERVED_VIEWS.contains(&view) {
        return Err(PkgError::Manifest(format!(
            "MENU_VIEW_INVALID: 视图名 {view:?} 与内核静态路由冲突（保留 {:?}）",
            RESERVED_VIEWS
        )));
    }
    Ok(())
}

/// 菜单局部 id：小写字母/数字/中划线，1–32 字符；不能是保留的 `core`。
fn validate_menu_id(id: &str, code: &str) -> Result<()> {
    if id.is_empty() || id.len() > 32 {
        return Err(PkgError::Manifest(format!(
            "{code}: 菜单 id 长度必须 1–32: {id:?}"
        )));
    }
    if id == "core" {
        return Err(PkgError::Manifest(format!(
            "{code}: 插件不能注册内核命名空间 core"
        )));
    }
    let mut chars = id.chars();
    let first = chars.next().unwrap();
    if !first.is_ascii_lowercase() && !first.is_ascii_digit() {
        return Err(PkgError::Manifest(format!(
            "{code}: 菜单 id 必须以小写字母或数字开头: {id:?}"
        )));
    }
    if !chars.all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-') {
        return Err(PkgError::Manifest(format!(
            "{code}: 菜单 id 只允许 a-z 0-9 -: {id:?}"
        )));
    }
    if id.ends_with('-') {
        return Err(PkgError::Manifest(format!(
            "{code}: 菜单 id 不能以中划线结尾: {id:?}"
        )));
    }
    Ok(())
}

fn validate_menu_label(label: &str) -> Result<()> {
    let t = label.trim();
    if t.is_empty() || t.chars().count() > 32 {
        return Err(PkgError::Manifest(format!(
            "MENU_LABEL_TOO_LONG: label 长度必须 1–32: {label:?}"
        )));
    }
    if t.chars().any(|c| c.is_control()) {
        return Err(PkgError::Manifest(format!(
            "MENU_LABEL_TOO_LONG: label 不能含控制字符: {label:?}"
        )));
    }
    Ok(())
}

fn validate_menu_order(order: i32) -> Result<()> {
    if !(-10_000..=10_000).contains(&order) {
        return Err(PkgError::Manifest(format!(
            "MENU_ORDER_OUT_OF_RANGE: order 必须在 -10000..=10000，得到 {order}"
        )));
    }
    Ok(())
}

fn validate_roles(roles: Option<&[String]>, code: &str) -> Result<()> {
    if let Some(roles) = roles {
        for r in roles {
            if !MENU_ROLES.contains(&r.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "{code}: 未知角色 {r:?}（可选 {MENU_ROLES:?}）"
                )));
            }
        }
    }
    Ok(())
}

fn validate_menu_asset(path: &str) -> Result<()> {
    if path.is_empty()
        || skiff_model::is_posix_absolute(path)
        || skiff_model::has_parent_segment(path)
    {
        return Err(PkgError::Manifest(format!(
            "MENU_TARGET_INVALID: ui 必须是 ui/ 下的相对路径: {path:?}"
        )));
    }
    Ok(())
}

impl Manifest {
    pub fn parse(text: &str) -> Result<Manifest> {
        let m: Manifest = toml::from_str(text).map_err(|e| PkgError::Manifest(e.to_string()))?;
        m.validate()?;
        Ok(m)
    }

    pub fn validate(&self) -> Result<()> {
        validate_id(&self.id)?;
        if self.name.trim().is_empty() || self.name.len() > 64 {
            return Err(PkgError::Manifest("name 长度必须 1–64".into()));
        }
        validate_semver(&self.version)?;
        validate_api(&self.api)?;
        validate_hex64(&self.key_id, "key_id")?;

        if self.run == RunMode::Resident
            && self
                .resident_reason
                .as_deref()
                .unwrap_or("")
                .trim()
                .is_empty()
        {
            return Err(PkgError::Manifest(
                "run = \"resident\" 必须写 resident_reason（并计入资源预算）".into(),
            ));
        }

        // M2 exec 嵌套与特权端口绑定都强制常驻：前者没有 RPC 面（on-demand 只能由
        // RPC 拉起，永远轮不到它），后者是常驻转发/监听服务（设计 §3.2 校验规则）。
        if self.exec_replace && self.run != RunMode::Resident {
            return Err(PkgError::Manifest(
                "exec_replace = true 必须配合 run = \"resident\"（无 RPC 面的插件只能常驻）".into(),
            ));
        }
        if self.requires_cap_net_bind_service && self.run != RunMode::Resident {
            return Err(PkgError::Manifest(
                "requires_cap_net_bind_service = true 必须配合 run = \"resident\"".into(),
            ));
        }

        let requires: BTreeSet<Capability> = self.requires.iter().copied().collect();
        if requires.len() != self.requires.len() {
            return Err(PkgError::Manifest("requires 存在重复能力".into()));
        }
        for p in &self.permissions {
            if !requires.contains(&p.capability) {
                return Err(PkgError::Manifest(format!(
                    "permissions 声明了未在 requires 中的能力 {}（离了它不能用，就该在 requires 里）",
                    p.capability.as_str()
                )));
            }
            if p.verbs.is_empty() {
                return Err(PkgError::Manifest(format!(
                    "{} 的 verbs 不能为空",
                    p.capability.as_str()
                )));
            }
            for v in &p.verbs {
                validate_verb(v)?;
            }
        }

        for e in &self.network_egress {
            validate_egress(e)?;
        }

        for u in &self.ui {
            // ui.path 是包内相对路径：不是 POSIX 绝对路径、不含 .. 段
            // （组件级判定，`a..b` 这种普通文件名不算越界）。
            if skiff_model::is_posix_absolute(&u.path)
                || skiff_model::has_parent_segment(&u.path)
                || u.path.is_empty()
            {
                return Err(PkgError::Manifest(format!(
                    "ui.path 必须是 ui/ 下的相对路径: {}",
                    u.path
                )));
            }
        }

        self.validate_menu()?;
        self.validate_mount()?;
        self.validate_tasks()?;

        for c in &self.cron {
            validate_cron(c)?;
        }

        let hint_set: BTreeSet<&String> = self.resource_hints.iter().collect();
        for h in &self.resource_hints {
            validate_resource(h)?;
            let needs = if h.starts_with("path:") {
                Capability::Fs
            } else if h.starts_with("bin:") {
                Capability::Exec
            } else if h.starts_with("plugin:") {
                Capability::Interop
            } else {
                Capability::Docker
            };
            if !requires.contains(&needs) {
                return Err(PkgError::Manifest(format!(
                    "resource_hints 声明了 {h}，但 requires 里没有 {}",
                    needs.as_str()
                )));
            }
        }
        // required_resources 必须是 resource_hints 的子集——必需项不能声明成可选外的东西。
        for h in &self.required_resources {
            if !hint_set.contains(h) {
                return Err(PkgError::Manifest(format!(
                    "required_resources 里的 {h} 不在 resource_hints 声明中"
                )));
            }
            validate_resource(h)?;
        }

        self.validate_interop(&requires)?;

        for (k, f) in &self.config_schema {
            if k.is_empty()
                || !k
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '.')
            {
                return Err(PkgError::Manifest(format!("config_schema 键名非法: {k}")));
            }
            f.validate(k)?;
        }

        if self.idle_timeout_sec < 30 {
            return Err(PkgError::Manifest("idle_timeout_sec 不得小于 30".into()));
        }
        Ok(())
    }

    /// 菜单声明校验（`docs/contract/MENU_CONTRACT.md` §2.3）。
    fn validate_menu(&self) -> Result<()> {
        if self.menu.is_empty() {
            return Ok(());
        }
        if self.ui.is_empty() && !self.uses_schema() {
            return Err(PkgError::Manifest(
                "MENU_NO_UI_ENTRY: 声明 [[menu]] 的插件必须至少有一个 [[ui]] 入口或 schema".into(),
            ));
        }
        if api_minor(&self.api) < 2 {
            return Err(PkgError::Manifest(
                "MENU_API_VERSION: 菜单声明要求 api = \"1.2\"（旧包请继续用 [[ui]]）".into(),
            ));
        }
        if self.uses_schema() && api_minor(&self.api) < 3 {
            return Err(PkgError::Manifest(
                "MENU_SCHEMA_API_VERSION: 随包 schema 要求 api = \"1.3\"".into(),
            ));
        }
        let mut seen_l2 = BTreeSet::new();
        let mut seen_views = BTreeSet::new();
        for m in &self.menu {
            validate_menu_id(&m.id, "MENU_ID_INVALID")?;
            if !MENU_L1.contains(&m.parent.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "MENU_PARENT_UNKNOWN: parent 只能是固定一级 {:?}，得到 {:?}",
                    MENU_L1, m.parent
                )));
            }
            validate_menu_label(&m.label)?;
            validate_menu_order(m.order)?;
            // 图标名不在白名单不拒装：渲染层统一降级为 dot（未知即安全）。
            validate_roles(m.roles.as_deref(), "MENU_ROLE_INVALID")?;
            for g in &m.gates {
                if !MENU_GATES.contains(&g.as_str()) {
                    return Err(PkgError::Manifest(format!(
                        "MENU_GATE_INVALID: 未知 gate {g:?}（可选 {MENU_GATES:?}）"
                    )));
                }
            }
            validate_view_name(&m.view)?;
            if let Some(schema) = &m.schema {
                crate::schema::validate_file_name(schema)?;
                if !m.items.is_empty() {
                    return Err(PkgError::Manifest(format!(
                        "MENU_SCHEMA_CONFLICT: L2 {} 声明了 items，schema 必须逐项声明",
                        m.id
                    )));
                }
            }
            if m.items.is_empty() && !seen_views.insert(m.view.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "MENU_VIEW_CONFLICT: 重复的视图名 {:?}",
                    m.view
                )));
            }
            if !seen_l2.insert(m.id.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "MENU_ID_CONFLICT: 重复的菜单 id {:?}",
                    m.id
                )));
            }
            if m.items.len() > MENU_MAX_ITEMS {
                return Err(PkgError::Manifest(format!(
                    "MENU_TOO_MANY_ITEMS: 一个 L2 最多 {MENU_MAX_ITEMS} 个 L3，得到 {}",
                    m.items.len()
                )));
            }
            let mut seen_l3 = BTreeSet::new();
            for it in &m.items {
                validate_menu_id(&it.id, "MENU_ID_INVALID")?;
                validate_menu_label(&it.label)?;
                validate_menu_order(it.order)?;
                if !seen_l3.insert(it.id.as_str()) {
                    return Err(PkgError::Manifest(format!(
                        "MENU_ID_CONFLICT: L2 {} 内重复的 L3 id {:?}",
                        m.id, it.id
                    )));
                }
                let view = it.view.as_deref().unwrap_or(it.id.as_str());
                validate_view_name(view)?;
                if let Some(schema) = &it.schema {
                    crate::schema::validate_file_name(schema)?;
                }
                if !seen_views.insert(view) {
                    return Err(PkgError::Manifest(format!(
                        "MENU_VIEW_CONFLICT: 重复的视图名 {view:?}"
                    )));
                }
            }
        }
        Ok(())
    }

    /// 固定页槽位校验（§5.2）。
    fn validate_mount(&self) -> Result<()> {
        if self.mount.is_empty() {
            return Ok(());
        }
        if self.ui.is_empty() && !self.uses_schema() {
            return Err(PkgError::Manifest(
                "MOUNT_NO_UI_ENTRY: 声明 [[mount]] 的插件必须至少有一个 [[ui]] 入口或 schema"
                    .into(),
            ));
        }
        if api_minor(&self.api) < 1 {
            return Err(PkgError::Manifest(
                "MOUNT_API_VERSION: 槽位声明要求 api = \"1.1\"".into(),
            ));
        }
        if self.mount.iter().any(|m| m.schema.is_some()) && api_minor(&self.api) < 3 {
            return Err(PkgError::Manifest(
                "MOUNT_SCHEMA_API_VERSION: 槽位 schema 要求 api = \"1.3\"".into(),
            ));
        }
        let mut seen = BTreeSet::new();
        for m in &self.mount {
            if !MENU_SLOTS.contains(&m.slot.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "MOUNT_SLOT_INVALID: 未知槽位 {:?}（可选 {MENU_SLOTS:?}）",
                    m.slot
                )));
            }
            if !seen.insert(m.slot.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "MOUNT_SLOT_CONFLICT: 重复声明槽位 {:?}",
                    m.slot
                )));
            }
            match (m.ui.trim().is_empty(), &m.schema) {
                (true, None) => {
                    return Err(PkgError::Manifest(format!(
                        "MOUNT_TARGET_INVALID: 槽位 {} 必须声明 ui 或 schema",
                        m.slot
                    )))
                }
                (false, Some(_)) => {
                    return Err(PkgError::Manifest(format!(
                        "MOUNT_TARGET_CONFLICT: 槽位 {} 不能同时声明 ui 与 schema",
                        m.slot
                    )))
                }
                (false, None) => validate_menu_asset(&m.ui)?,
                (true, Some(schema)) => crate::schema::validate_file_name(schema)?,
            }
            if let Some(h) = &m.height {
                if !matches!(h.as_str(), "sm" | "md" | "lg") {
                    return Err(PkgError::Manifest(format!(
                        "MOUNT_HEIGHT_INVALID: height 只能是 sm/md/lg，得到 {h:?}"
                    )));
                }
            }
            if let Some(r) = m.refresh {
                if ![0, 30, 60, 300].contains(&r) {
                    return Err(PkgError::Manifest(
                        "MOUNT_REFRESH_INVALID: refresh 只能是 0/30/60/300".into(),
                    ));
                }
            }
            validate_roles(m.roles.as_deref(), "MOUNT_ROLE_INVALID")?;
        }
        Ok(())
    }

    /// 校验 `[[task]]`：形式与边界检查在这儿，调度器限额（缓冲/超时等）在种任务时再兜底。
    fn validate_tasks(&self) -> Result<()> {
        if self.task.len() > MAX_MANIFEST_TASKS {
            return Err(PkgError::Manifest(format!(
                "TASK_TOO_MANY: 一个插件最多声明 {MAX_MANIFEST_TASKS} 条任务，得到 {}",
                self.task.len()
            )));
        }
        let mut seen = BTreeSet::new();
        for t in &self.task {
            if !is_manifest_token(&t.key, 64) {
                return Err(PkgError::Manifest(format!(
                    "TASK_KEY_INVALID: key 只允许 [A-Za-z0-9._-]（1–64 位），得到 {:?}",
                    t.key
                )));
            }
            if !seen.insert(t.key.as_str()) {
                return Err(PkgError::Manifest(format!(
                    "TASK_KEY_CONFLICT: 重复的任务 key {:?}",
                    t.key
                )));
            }
            validate_task_method(&t.method, "method")?;
            match (&t.expr, t.interval_secs) {
                (Some(_), Some(_)) => {
                    return Err(PkgError::Manifest(
                        "TASK_SCHEDULE_CONFLICT: expr 与 interval_secs 只能二选一".into(),
                    ))
                }
                (None, None) => {
                    return Err(PkgError::Manifest(
                        "TASK_SCHEDULE_MISSING: 必须声明 expr 或 interval_secs".into(),
                    ))
                }
                (Some(expr), None) => validate_cron(expr)?,
                (None, Some(secs)) if secs < 5 => {
                    return Err(PkgError::Manifest(format!(
                        "TASK_INTERVAL_TOO_SMALL: interval_secs 不得小于 5，得到 {secs}"
                    )))
                }
                (None, Some(_)) => {}
            }
            match (&t.sample_method, t.sample_interval_secs) {
                (Some(method), secs) => {
                    validate_task_method(method, "sample_method")?;
                    if secs.is_some_and(|s| s == 0) {
                        return Err(PkgError::Manifest(
                            "TASK_SAMPLE_INTERVAL_INVALID: sample_interval_secs 必须大于 0".into(),
                        ));
                    }
                }
                (None, Some(_)) => {
                    return Err(PkgError::Manifest(
                        "TASK_SAMPLE_METHOD_MISSING: 声明 sample_interval_secs 时必须同时声明 sample_method".into(),
                    ))
                }
                (None, None) => {}
            }
            if let Some(secs) = t.timeout_secs {
                if !(1..=600).contains(&secs) {
                    return Err(PkgError::Manifest(format!(
                        "TASK_TIMEOUT_INVALID: timeout_secs 必须在 1–600，得到 {secs}"
                    )));
                }
            }
            if let Some(bytes) = t.capacity_bytes {
                if !(1..=16 * 1024 * 1024).contains(&bytes) {
                    return Err(PkgError::Manifest(format!(
                        "TASK_CAPACITY_INVALID: capacity_bytes 必须在 1–16MiB，得到 {bytes}"
                    )));
                }
            }
            if let Some(bytes) = t.max_batch_bytes {
                if bytes == 0 || bytes > 16 * 1024 * 1024 {
                    return Err(PkgError::Manifest(format!(
                        "TASK_BATCH_INVALID: max_batch_bytes 必须在 1–16MiB，得到 {bytes}"
                    )));
                }
            }
        }
        Ok(())
    }

    /// 校验菜单/槽位引用的 `ui/` 文件确实在包内。
    ///
    /// `Manifest::parse` 只做形式校验（不知道包内容）；安装验包时用这里的
    /// `exists` 回调把「声明了但没打进包」的菜单挡在安装前。声明了 schema 的
    /// 视图不再要求同名 HTML（旧模板可以继续留在包里，只是不再被新壳使用）。
    pub fn validate_menu_assets(&self, exists: impl Fn(&str) -> bool) -> Result<()> {
        for m in &self.menu {
            for view in m.effective_views() {
                let schema = m.schema_for_view(view);
                match schema {
                    Some(name) => {
                        if !exists(&format!("schema/{name}")) {
                            return Err(PkgError::Manifest(format!(
                                "MENU_SCHEMA_MISSING: 视图 {view} 的 schema 不存在于包内 ui/：schema/{name}"
                            )));
                        }
                    }
                    None => {
                        if !exists(&format!("{view}.html")) {
                            return Err(PkgError::Manifest(format!(
                                "MENU_VIEW_MISSING: 视图 {view} 的文件不存在于包内 ui/：{view}.html"
                            )));
                        }
                    }
                }
            }
        }
        for m in &self.mount {
            match &m.schema {
                Some(name) => {
                    if !exists(&format!("schema/{name}")) {
                        return Err(PkgError::Manifest(format!(
                            "MOUNT_SCHEMA_MISSING: 槽位 {} 的 schema 不存在于包内 ui/：schema/{name}",
                            m.slot
                        )));
                    }
                }
                None => {
                    if !exists(&m.ui) {
                        return Err(PkgError::Manifest(format!(
                            "MOUNT_TARGET_INVALID: 槽位 {} 的 ui 不存在于包内 ui/：{}",
                            m.slot, m.ui
                        )));
                    }
                }
            }
        }
        Ok(())
    }

    /// `[interop]` 的形式与联动校验。
    fn validate_interop(&self, requires: &BTreeSet<Capability>) -> Result<()> {
        if self.interop.is_empty() {
            return Ok(());
        }
        if !requires.contains(&Capability::Interop) {
            return Err(PkgError::Manifest(
                "声明了 [interop] 但 requires 里没有 interop".into(),
            ));
        }
        let mut seen = BTreeSet::new();
        for p in &self.interop.provides {
            validate_verb(&p.method)?;
            if !seen.insert(p.method.clone()) {
                return Err(PkgError::Manifest(format!(
                    "interop.provides 重复声明方法: {}",
                    p.method
                )));
            }
            if let Some(label) = &p.label {
                if label.trim().is_empty() || label.len() > 64 {
                    return Err(PkgError::Manifest(format!(
                        "interop.provides.{} 的 label 长度必须 1–64",
                        p.method
                    )));
                }
            }
        }
        for raw in &self.interop.consumes {
            let raw = raw.trim();
            // 全量白名单：`*` 单独成项，不写成 `<插件>:<方法>`。
            if raw == "*" {
                continue;
            }
            let Some((plugin, method)) = raw.split_once(':') else {
                return Err(PkgError::Manifest(format!(
                    "interop.consumes 必须是 <插件 id>:<方法>（或 * ）: {raw:?}"
                )));
            };
            if plugin.is_empty() || method.is_empty() {
                return Err(PkgError::Manifest(format!(
                    "interop.consumes 的插件 id/方法不能为空: {raw:?}"
                )));
            }
            if plugin != "*" {
                validate_id(plugin)
                    .map_err(|e| PkgError::Manifest(format!("interop.consumes {raw:?}: {e}")))?;
            }
            if method != "*" {
                validate_verb(method)
                    .map_err(|e| PkgError::Manifest(format!("interop.consumes {raw:?}: {e}")))?;
            }
        }
        if !self.interop.consumes.is_empty()
            && !self
                .permissions
                .iter()
                .any(|p| p.capability == Capability::Interop && p.verbs.iter().any(|v| v == "call"))
        {
            return Err(PkgError::Manifest(
                "声明了 interop.consumes，必须同时申请 permissions: interop:call".into(),
            ));
        }
        Ok(())
    }

    /// 由 `interop.consumes` 派生的对象授权建议（`plugin:<id>` / `plugin:*`）。
    ///
    /// 调用方必须拿到 `plugin:` 授权才能跨插件调用；这里把白名单翻译成安装
    /// 确认页的默认勾选项，避免「装完才发现少勾一条」。
    pub fn interop_resource_hints(&self) -> Vec<String> {
        let mut out: Vec<String> = self
            .interop
            .consumes
            .iter()
            .filter_map(|raw| {
                let raw = raw.trim();
                let plugin = raw.split_once(':').map(|(p, _)| p).unwrap_or(raw);
                if plugin.is_empty() {
                    None
                } else {
                    Some(format!("plugin:{plugin}"))
                }
            })
            .collect();
        out.sort();
        out.dedup();
        out
    }

    /// 某个 resource hint 是否是必需的（`required_resources` 显式声明过）。
    ///
    /// interop 派生的 `plugin:` hint 永远不是必需的——跨插件调用失败不会让
    /// 插件自身跑不起来，只会让调用方 API 403，由插件自己优雅降级。
    pub fn is_required_resource(&self, hint: &str) -> bool {
        self.required_resources.iter().any(|r| r == hint)
    }

    /// 已声明的权限串（`cap:verb`），安装时逐条向用户确认。
    pub fn permission_strings(&self) -> Vec<String> {
        let mut out = Vec::new();
        for p in &self.permissions {
            for v in &p.verbs {
                out.push(format!("{}:{}", p.capability.as_str(), v));
            }
        }
        out.sort();
        out.dedup();
        out
    }

    pub fn requires_str(&self) -> Vec<&'static str> {
        self.requires.iter().map(|c| c.as_str()).collect()
    }
}
