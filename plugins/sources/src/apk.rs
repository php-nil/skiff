use super::*;

// ---------------------------------------------------------------- apk 源
/// 展示用：从缓存文件里取出首条生效的 `repositories` 行（跳过 `#` 注释行）。
///
/// 固定态里这行是源根（`https://.../alpine`），自动态里是完整路径
/// （`https://.../alpine/v3.22/main`）。界面按前缀和候选地址匹配。
pub(super) fn apk_base_of(text: &str) -> String {
    text.lines()
        .map(str::trim)
        .find(|l| !l.is_empty() && !l.starts_with('#'))
        .unwrap_or_default()
        .to_string()
}

/// 固定态缓存体的唯一写法：标记行 + 源根。
///
/// **不写分支、不写 arch**：分支由容器按自己的 `/etc/alpine-release` 拼，
/// 写死分支会在镜像同步滞后时把用户钉在一个 404 路径上。
pub(super) fn fixed_cache_body(base: &str) -> String {
    format!("{APK_FIXED_MARKER}\n{}\n", base.trim_end_matches('/'))
}

/// 取一个「足够大」的真实文件来测吞吐：`latest-stable/releases/<arch>/` 下的
/// virt ISO（3 MB range）。
///
/// **不能用 `/last-release` 找版本**：该文件在真实源上已经不存在（实测 dl-cdn /
/// 阿里 / 腾讯 / 中科大全部 404），据此实现会得到「所有源都不可用」。也不能把版本
/// 写死：镜像同步滞后时路径直接 404。因此版本从镜像自己的清单里读：
///
/// 1. `<base>/latest-stable/releases/<arch>/latest-releases.yaml` —— 官方与各大镜像
///    都提供的固定入口，内容随分支滚动；
/// 2. 只同步了某个分支的内网镜像没有 `latest-stable`：退化为扫 `<base>/` 的目录索引
///    取最高分支，再用该分支的 `latest-releases.yaml`。
///
/// 两处都失败才判不可用——但**「应用」不受此影响**（见 [`apply_apk`]）：写源不依赖
/// 版本发现，否则内网镜像会因为「测不出速」而连选都不能选。
pub(super) fn iso_url(agent: &ureq::Agent, base: &str, arch: &str) -> Result<String, String> {
    let base = base.trim_end_matches('/');
    let mut dirs = vec![format!("{base}/latest-stable/releases/{arch}")];
    if let Some(branch) = latest_branch(agent, base) {
        dirs.push(format!("{base}/{branch}/releases/{arch}"));
    }
    let mut last_err = String::from("找不到可测速的 ISO");
    for dir in dirs {
        // **先看目录里真实存在哪个文件**：镜像的 `latest-releases.yaml` 会先于文件更新
        // （阿里实测：清单写 3.24.4，目录里只有 3.24.0），照清单拼地址就是 404 / 拒连。
        match iso_from_index(agent, &dir, arch) {
            Ok(url) => return Ok(url),
            Err(e) => last_err = e,
        }
        match virt_iso_in(agent, &dir, arch) {
            Ok(url) => return Ok(url),
            Err(e) => last_err = format!("{last_err}；清单：{e}"),
        }
    }
    Err(last_err)
}

/// 目录索引里版本最高的 `alpine-virt*-<arch>.iso`。
pub(super) fn iso_from_index(agent: &ureq::Agent, dir: &str, arch: &str) -> Result<String, String> {
    let resp = agent
        .get(&format!("{dir}/"))
        .timeout(PROBE_TIMEOUT)
        .call()
        .map_err(|e| format!("目录不可读（{}）", transport_text(e)))?;
    let mut body = String::new();
    let _ = resp
        .into_reader()
        .take(256 * 1024)
        .read_to_string(&mut body);
    let suffix = format!("-{arch}.iso");
    let mut best: Option<(Vec<u32>, String)> = None;
    for quoted in body.split("href=\"").skip(1) {
        let name = match quoted.split('"').next() {
            Some(n) => n,
            None => continue,
        };
        if !name.starts_with("alpine-virt") || !name.ends_with(&suffix) {
            continue;
        }
        let ver: Vec<u32> = name
            .trim_start_matches("alpine-virt-")
            .trim_end_matches(&suffix)
            .split('.')
            .filter_map(|p| p.parse().ok())
            .collect();
        if ver.is_empty() {
            continue;
        }
        if best.as_ref().is_none_or(|(b, _)| ver > *b) {
            best = Some((ver, name.to_string()));
        }
    }
    best.map(|(_, name)| format!("{dir}/{name}"))
        .ok_or_else(|| format!("{dir} 目录里没有 alpine-virt ISO"))
}

/// 从 `latest-releases.yaml` 里取 virt ISO 的文件名。只认 `alpine-virt*.iso` 且
/// 结尾匹配本机架构，避免把 minirootfs 之类的小文件当成测速样本。
pub(super) fn virt_iso_in(agent: &ureq::Agent, dir: &str, arch: &str) -> Result<String, String> {
    let url = format!("{dir}/latest-releases.yaml");
    let resp = agent
        .get(&url)
        .timeout(PROBE_TIMEOUT)
        .call()
        .map_err(|e| format!("清单不可读（{}）", transport_text(e)))?;
    let mut body = String::new();
    let _ = resp.into_reader().take(64 * 1024).read_to_string(&mut body);
    let suffix = format!("-{arch}.iso");
    for line in body.lines() {
        let line = line.trim();
        let Some(name) = line.strip_prefix("file:") else {
            continue;
        };
        let name = name.trim();
        if name.starts_with("alpine-virt") && name.ends_with(&suffix) {
            return Ok(format!("{dir}/{name}"));
        }
    }
    Err("清单里没有 alpine-virt ISO".to_string())
}

/// 目录索引里最高的 `vX.Y` 分支。只用于「镜像没同步 latest-stable」的兜底。
pub(super) fn latest_branch(agent: &ureq::Agent, base: &str) -> Option<String> {
    let resp = agent
        .get(&format!("{base}/"))
        .timeout(PROBE_TIMEOUT)
        .call()
        .ok()?;
    let mut body = String::new();
    let _ = resp
        .into_reader()
        .take(256 * 1024)
        .read_to_string(&mut body);
    let mut best: Option<(u32, u32, String)> = None;
    for token in body.split("v") {
        let digits: String = token
            .chars()
            .take_while(|c| c.is_ascii_digit() || *c == '.')
            .collect();
        let mut parts = digits.split('.');
        let (Some(major), Some(minor)) = (parts.next(), parts.next()) else {
            continue;
        };
        let (Ok(major), Ok(minor)) = (major.parse::<u32>(), minor.parse::<u32>()) else {
            continue;
        };
        let name = format!("v{major}.{minor}");
        if best
            .as_ref()
            .is_none_or(|(a, b, _)| (major, minor) > (*a, *b))
        {
            best = Some((major, minor, name));
        }
    }
    best.map(|(_, _, name)| name)
}

pub(super) fn probe_apk(base: &str) -> Value {
    let base = base.trim().trim_end_matches('/').to_string();
    match apk_sample(&base) {
        Ok(sample) => sample_done(&base, &sample),
        Err(e) => probe_error(&base, &e),
    }
}

pub(super) fn apk_sample(base: &str) -> Result<Sample, String> {
    let agent = agent();
    let arch = std::env::consts::ARCH;
    let iso_err = match iso_url(&agent, base, arch) {
        Ok(url) => match read_range(&agent, &url, None) {
            Ok((bytes, elapsed)) => {
                return Ok(Sample {
                    kind: "iso",
                    bytes,
                    elapsed,
                    via_token: false,
                })
            }
            Err(e) => e,
        },
        Err(e) => e,
    };
    // ISO 不是每个镜像都真能下：阿里的 ISO 会 302 到 `iso-osm.mirrors.aliyuncs.com`，
    // 那个主机在普通网络里不可达。此时退到 `APKINDEX.tar.gz`——apk 装包时**第一个**
    // 要拉的就是它，任何可用镜像都必然有。样本约 0.5 MB，界面上会标明「索引」。
    index_sample(&agent, base, arch)
        .map_err(|e| format!("ISO 不可用（{iso_err}）；包索引也不可用（{e}）"))
}

/// 分支的包索引：`<base>/vX.Y/main/<arch>/APKINDEX.tar.gz`。实测约 0.5 MB。
pub(super) fn index_sample(agent: &ureq::Agent, base: &str, arch: &str) -> Result<Sample, String> {
    let mut urls = Vec::new();
    if let Some(branch) = latest_branch(agent, base) {
        urls.push(format!("{base}/{branch}/main/{arch}/APKINDEX.tar.gz"));
    }
    urls.push(format!("{base}/latest-stable/main/{arch}/APKINDEX.tar.gz"));
    let mut last = String::from("没有可读的包索引");
    for url in urls {
        match read_range(agent, &url, None) {
            Ok((bytes, elapsed)) => {
                return Ok(Sample {
                    kind: "apkindex",
                    bytes,
                    elapsed,
                    via_token: false,
                })
            }
            Err(e) => last = e,
        }
    }
    Err(last)
}

/// 解析 `apply.apk` 的 `base`：`None` = 清掉固定标记、恢复自动探测。
///
/// 空串/`auto` 必须走「清空缓存文件」而不是写入 `auto` 字符串——安装器按
/// `# skiff-fixed` 标记判断是否固定，写任意非空内容都会被当成源根。
pub(super) fn apk_apply_target(raw: &str) -> Result<Option<String>, RpcError> {
    let base = raw.trim().trim_end_matches('/').to_string();
    if base.is_empty() || base.eq_ignore_ascii_case("auto") {
        return Ok(None);
    }
    if !(base.starts_with("http://") || base.starts_with("https://")) {
        return Err(RpcError::invalid_params(
            "源地址必须以 http:// 或 https:// 开头（或填 auto 恢复自动探测）",
        ));
    }
    if base.contains(char::is_whitespace) {
        return Err(RpcError::invalid_params("源地址不能含空白字符"));
    }
    Ok(Some(base))
}

/// 「应用」只写源根（不写分支、不联网）：分支由容器用**自己的** `/etc/alpine-release`
/// 拼接，镜像同步滞后或内网只有一个分支时也不会拼错。详见 `installer_prelude()`。
pub(super) fn apply_apk(plugin: &Plugin, params: &Value) -> Result<Value, RpcError> {
    let Some(base) = apk_apply_target(&common::param_str(params, "base"))? else {
        // 空文件：安装器 `-s` 判空即视为无固定源，下次安装会重新实测。
        plugin
            .fs_host_write_text(APK_CACHE, "")
            .map_err(common::rpc_err)?;
        return Ok(json!({
            "ok": true,
            "written": APK_CACHE,
            "base": "",
            "note": "已恢复自动探测：新建运行环境时在容器内实测择快",
        }));
    };
    let body = fixed_cache_body(&base);
    plugin
        .fs_host_write_text(APK_CACHE, &body)
        .map_err(common::rpc_err)?;
    Ok(json!({
        "ok": true,
        "written": APK_CACHE,
        "base": base,
        "note": "已固定为该源（不再被自动探测覆盖）；新建运行环境时生效，已存在的环境需重建",
    }))
}
