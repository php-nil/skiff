use super::*;

// ---------------------------------------------------------------- HTTP

pub(super) fn agent() -> ureq::Agent {
    ureq::AgentBuilder::new()
        .timeout(PROBE_TIMEOUT)
        .timeout_connect(Duration::from_secs(4))
        .redirects(3)
        .build()
}

pub(super) fn transport_text(e: ureq::Error) -> String {
    match e {
        ureq::Error::Status(code, _) => format!("HTTP {code}"),
        ureq::Error::Transport(t) => friendly(&t.to_string()),
    }
}

/// ureq 会把「非阻塞 socket 在超时内没等到数据」原样抛成 `EAGAIN`，也就是
/// `Resource temporarily unavailable`。慢源握不上手就会这样，而这个字符串对用户
/// 毫无意义——它看起来像程序出错，实际是「这个源从这台机器太慢」。
pub(super) fn friendly(raw: &str) -> String {
    let low = raw.to_ascii_lowercase();
    if low.contains("resource temporarily unavailable") || low.contains("timed out") {
        return format!(
            "超时（{} 秒内没读完，该源从本机很慢或不可达）",
            PROBE_TIMEOUT.as_secs()
        );
    }
    raw.to_string()
}

/// 读满 [`SAMPLE_BYTES`] 或读尽；中途超时按已读字节结算——慢源也要给出数字。
pub(super) fn read_range(
    agent: &ureq::Agent,
    url: &str,
    token: Option<&str>,
) -> Result<(u64, Duration), String> {
    let mut req = agent
        .get(url)
        .set("Range", &format!("bytes=0-{}", SAMPLE_BYTES - 1))
        .timeout(PROBE_TIMEOUT);
    if let Some(t) = token {
        req = req.set("Authorization", &format!("Bearer {t}"));
    }
    let resp = match req.call() {
        Ok(r) => r,
        Err(ureq::Error::Status(code, _)) => return Err(format!("下载请求 HTTP {code}")),
        Err(ureq::Error::Transport(e)) => return Err(friendly(&e.to_string())),
    };
    let started = Instant::now();
    let mut reader = resp.into_reader().take(SAMPLE_BYTES);
    let mut buf = vec![0u8; 64 * 1024];
    let mut total = 0u64;
    let mut head = Vec::new();
    loop {
        match reader.read(&mut buf) {
            Ok(0) => break,
            Ok(n) => {
                if head.len() < 512 {
                    head.extend_from_slice(&buf[..n.min(512 - head.len())]);
                }
                total += n as u64;
            }
            Err(_) => break,
        }
    }
    let elapsed = started.elapsed();
    // 判「不是文件」要看**内容**，不能只看大小：慢源 8 秒只读到 53 KB 是有效观测
    // （约 6.6 KB/s），按大小判会把它说成故障；而镜像回 200 + HTML 错误页只有几 KB，
    // 按大小判又可能漏。所以直接看首字节是不是 HTML。
    if looks_like_html(&head) {
        return Err(format!(
            "该地址返回 HTML 而不是文件（{total} 字节），可能未代理该仓库"
        ));
    }
    if total < MIN_USABLE_BYTES {
        return Err(format!(
            "只读到 {total} 字节（需 ≥{MIN_USABLE_BYTES}），判为不可用"
        ));
    }
    Ok((total, elapsed))
}

pub(super) enum ProbeError {
    Auth(String),
    Other(String),
}

impl ProbeError {
    pub(super) fn text(self) -> String {
        match self {
            ProbeError::Auth(ch) => format!("需要认证但未能取得 token：{ch}"),
            ProbeError::Other(e) => e,
        }
    }
}

pub(super) fn get_json(
    agent: &ureq::Agent,
    url: &str,
    token: Option<&str>,
) -> Result<Value, ProbeError> {
    let mut req = agent.get(url).set("Accept", ACCEPT_MANIFEST);
    if let Some(t) = token {
        req = req.set("Authorization", &format!("Bearer {t}"));
    }
    let resp = match req.call() {
        Ok(r) => r,
        Err(ureq::Error::Status(401, resp)) => {
            return Err(ProbeError::Auth(
                resp.header("www-authenticate").unwrap_or("").to_string(),
            ))
        }
        Err(ureq::Error::Status(code, _)) => return Err(ProbeError::Other(format!("HTTP {code}"))),
        Err(ureq::Error::Transport(e)) => return Err(ProbeError::Other(friendly(&e.to_string()))),
    };
    let mut body = Vec::new();
    // manifest 正常几 KB；上限防 mirror 回 HTML 错误页把内存吃满。
    let _ = resp.into_reader().take(512 * 1024).read_to_end(&mut body);
    serde_json::from_slice(&body)
        .map_err(|e| ProbeError::Other(format!("响应不是 JSON（{e}），可能未代理该仓库")))
}

pub(super) fn fetch_token(
    agent: &ureq::Agent,
    challenge: &str,
    repo: &str,
) -> Result<String, String> {
    let realm = challenge_field(challenge, "realm")
        .ok_or_else(|| format!("认证挑战缺少 realm：{challenge}"))?;
    let mut url = format!("{realm}?scope=repository:{repo}:pull");
    if let Some(service) = challenge_field(challenge, "service") {
        url = format!("{realm}?service={service}&scope=repository:{repo}:pull");
    }
    let resp = agent
        .get(&url)
        .timeout(PROBE_TIMEOUT)
        .call()
        .map_err(transport_text)?;
    let mut body = Vec::new();
    let _ = resp.into_reader().take(64 * 1024).read_to_end(&mut body);
    let v: Value =
        serde_json::from_slice(&body).map_err(|e| format!("token 响应不是 JSON：{e}"))?;
    v["token"]
        .as_str()
        .or_else(|| v["access_token"].as_str())
        .map(str::to_string)
        .ok_or_else(|| "token 响应里没有 token 字段".to_string())
}

pub(super) fn challenge_field(challenge: &str, key: &str) -> Option<String> {
    let lower = challenge.to_ascii_lowercase();
    let at = lower.find(&format!("{key}="))? + key.len() + 1;
    let rest = challenge.get(at..)?.trim_start();
    if let Some(stripped) = rest.strip_prefix('"') {
        return stripped.find('"').map(|end| stripped[..end].to_string());
    }
    rest.split([',', ' '])
        .next()
        .filter(|s| !s.is_empty())
        .map(str::to_string)
}

pub(super) fn first_layer(manifest: &Value) -> Option<String> {
    manifest["layers"]
        .as_array()?
        .first()?
        .get("digest")?
        .as_str()
        .map(str::to_string)
}

pub(super) fn child_for_amd64(index: &Value) -> Option<String> {
    index["manifests"]
        .as_array()?
        .iter()
        .find(|m| {
            m["platform"]["os"].as_str() == Some("linux")
                && m["platform"]["architecture"].as_str() == Some("amd64")
        })?
        .get("digest")?
        .as_str()
        .map(str::to_string)
}
