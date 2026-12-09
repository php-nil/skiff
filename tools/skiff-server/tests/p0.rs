//! P0 验收：schema 拒绝非法条目、摘要与引用校验、确定性生成、`seq` 回退被拒。

use std::fs;
use std::path::{Path, PathBuf};

use anyhow::Result;
use serde_json::{json, Value};
use skiff_server::build::{build, sha256_hex, write};
use skiff_server::check;
use skiff_server::release;
use skiff_server::schema::SchemaSet;
use skiff_server::sign::{manifest_signing_input, verify_detached, Signer};

fn repo_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn catalog() -> PathBuf {
    repo_root().join("deploy/skiff-server/catalog")
}

fn schema() -> PathBuf {
    repo_root().join("deploy/skiff-server/schema")
}

fn plugin_sample() -> Value {
    let text = fs::read_to_string(catalog().join("stable/plugins/com.skiff.cron.json"))
        .expect("读取插件样例失败");
    serde_json::from_str(&text).expect("插件样例不是合法 JSON")
}

/// 渠道里某一类运行环境条目数。断言用它而不是写死数字：真实条目会随
/// `skiff-server runtimes` 刷新增减，写死就得每刷一次改一次测试。
fn runtime_entry_count(kind: &str) -> usize {
    let dir = catalog().join("stable/runtimes");
    let Ok(entries) = fs::read_dir(dir) else {
        return 0;
    };
    entries
        .flatten()
        .filter(|entry| {
            entry
                .file_name()
                .to_string_lossy()
                .starts_with(&format!("{kind}-"))
        })
        .count()
}

/// 渠道时间戳：清单的 `generated_at` 必须取它（确定性产物的来源）。
fn channel_generated_at() -> String {
    let text = fs::read_to_string(catalog().join("stable/channel.json")).expect("读渠道文件失败");
    let value: Value = serde_json::from_str(&text).expect("渠道文件不是合法 JSON");
    value["generated_at"]
        .as_str()
        .unwrap_or_default()
        .to_string()
}

/// 版本数值键：`8.5.13` → (8, 5, 13)，段数不足补 0（与 build 的排序口径一致）。
fn version_key(version: &str) -> (u64, u64, u64) {
    let mut parts = version
        .split('.')
        .map(|part| part.parse::<u64>().unwrap_or(0));
    (
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
    )
}

#[test]
fn samples_pass_schema_and_semantics() -> Result<()> {
    check::run(&catalog(), &schema(), None, None, false)?;
    Ok(())
}

#[test]
fn schema_rejects_invalid_entries() -> Result<()> {
    let schemas = SchemaSet::new(schema());
    let base = plugin_sample();
    schemas.validate("plugin.schema.json", &base)?;

    let mut unknown = base.clone();
    unknown
        .as_object_mut()
        .unwrap()
        .insert("surprise".to_string(), json!(1));
    let error = schemas
        .validate("plugin.schema.json", &unknown)
        .expect_err("未知字段必须被拒绝");
    assert!(error.to_string().contains("surprise"), "{error}");

    let mut bad_channel = base.clone();
    bad_channel["channel"] = json!("beta");
    assert!(schemas
        .validate("plugin.schema.json", &bad_channel)
        .is_err());

    let mut missing = base.clone();
    missing.as_object_mut().unwrap().remove("summary");
    let error = schemas
        .validate("plugin.schema.json", &missing)
        .expect_err("缺必填字段必须被拒绝");
    assert!(error.to_string().contains("summary"), "{error}");

    let mut bad_type = base;
    bad_type["yanked"] = json!("no");
    assert!(schemas.validate("plugin.schema.json", &bad_type).is_err());
    Ok(())
}

#[test]
fn generated_index_contains_samples() -> Result<()> {
    let artifact = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let index: Value = serde_json::from_slice(artifact.get("channels/stable/index.json").unwrap())?;
    assert_eq!(index["schema"], json!("skiff.server.index/v1"));
    assert_eq!(index["plugins"].as_array().unwrap().len(), 8);
    assert_eq!(index["apps"].as_array().unwrap().len(), 5);
    assert_eq!(
        index["runtimes"].as_array().unwrap().len(),
        runtime_entry_count("php") + runtime_entry_count("node") + runtime_entry_count("rust"),
        "索引里的运行环境条数必须等于源条目数（不多不少）"
    );
    assert_eq!(index["upgrades"].as_array().unwrap().len(), 1);
    assert!(artifact.get("channels/stable/manifest.json.sig").is_some());
    let blobs = artifact
        .files
        .keys()
        .filter(|path| path.starts_with("blobs/sha256/"))
        .count();
    assert_eq!(blobs, 14);
    Ok(())
}

#[test]
fn build_generates_runtime_index_at_fixed_path() -> Result<()> {
    let artifact = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let raw = artifact
        .get("channels/stable/runtime-index/php.json")
        .expect("缺少固定路径的版本清单产物");
    let value: Value = serde_json::from_slice(raw)?;
    assert_eq!(value["schema"], json!("skiff.server.runtime-index/v1"));
    assert_eq!(value["kind"], json!("php"));
    assert_eq!(value["channel"], json!("stable"));
    // 时间戳取渠道的 generated_at，同输入必得同输出。
    assert_eq!(
        value["generated_at"],
        json!(channel_generated_at()),
        "生成的清单必须用渠道时间戳，不能用系统时间"
    );
    let versions = value["versions"].as_array().expect("versions 必须是数组");
    assert_eq!(
        versions.len(),
        runtime_entry_count("php"),
        "php 清单条目数必须等于该渠道 php 条目数"
    );
    let first = &versions[0];
    let first_version = first["version"].as_str().unwrap_or_default();
    assert!(
        versions
            .iter()
            .all(|item| version_key(item["version"].as_str().unwrap_or(""))
                <= version_key(first_version)),
        "清单必须按版本数值降序，首位却是 {first_version}"
    );
    assert_eq!(first["default"], json!(true), "最高版本应是默认版本");
    assert_eq!(
        versions
            .iter()
            .filter(|item| item["default"] == json!(true))
            .count(),
        1,
        "默认版本只能有一个"
    );
    assert!(
        first.get("image").is_none() && first.get("image_digest").is_none(),
        "v1 只放面板消费的字段，镜像引用与 digest 留到 v2：{first}"
    );

    // 与 index.json 同源：runtimes 条目怎么排序，清单就怎么排（版本数值降序）。
    let index: Value = serde_json::from_slice(artifact.get("channels/stable/index.json").unwrap())?;
    assert_eq!(
        index["runtimes"].as_array().unwrap().len(),
        runtime_entry_count("php") + runtime_entry_count("node") + runtime_entry_count("rust")
    );
    // 清单按类型拆分：某类型没有条目就不产出该文件（面板 404 → 回退目录大版本）。
    for kind in ["php", "node", "rust"] {
        let produced = artifact
            .get(&format!("channels/stable/runtime-index/{kind}.json"))
            .is_some();
        assert_eq!(
            produced,
            runtime_entry_count(kind) > 0,
            "{kind} 的清单产出与否必须与源条目一致"
        );
    }
    Ok(())
}

/// 夹具复制到临时目录：测试要在样例上增删条目，不能改动仓库里的源数据。
fn copy_dir(from: &Path, to: &Path) -> Result<()> {
    fs::create_dir_all(to)?;
    for entry in fs::read_dir(from)? {
        let entry = entry?;
        let target = to.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir(&entry.path(), &target)?;
        } else {
            fs::copy(entry.path(), &target)?;
        }
    }
    Ok(())
}

/// 清单按类型分文件：同一渠道里 php / node / rust 各出自己那份，互不串味。
#[test]
fn runtime_index_is_generated_per_kind() -> Result<()> {
    let dir = tempfile::tempdir()?;
    let source = dir.path().join("catalog");
    copy_dir(&catalog(), &source)?;
    // 真实渠道里三类都有条目，直接加一条测不出「没条目 → 不落盘」；
    // 所以先清空 runtimes/，从「一类都没发」开始。
    let runtimes = source.join("stable/runtimes");
    for entry in fs::read_dir(&runtimes)? {
        fs::remove_file(entry?.path())?;
    }

    let empty = build(&source, &schema(), &Signer::Unsigned)?;
    for kind in ["php", "node", "rust"] {
        assert!(
            empty
                .get(&format!("channels/stable/runtime-index/{kind}.json"))
                .is_none(),
            "{kind} 没有条目却产出了清单"
        );
    }

    let node_entry = json!({
        "kind": "node",
        "version": "24.4.0",
        "image": "node:24.4.0-alpine",
        "image_digest": format!("sha256:{}", "c".repeat(64)),
        "eol": null,
        "api_min": "1.0",
        "default": true
    });
    fs::write(
        source.join("stable/runtimes/node-24.4.0.json"),
        serde_json::to_vec_pretty(&node_entry)?,
    )?;

    let artifact = build(&source, &schema(), &Signer::Unsigned)?;
    let node: Value = serde_json::from_slice(
        artifact
            .get("channels/stable/runtime-index/node.json")
            .expect("缺 node 清单产物"),
    )?;
    assert_eq!(node["kind"], json!("node"));
    assert_eq!(node["channel"], json!("stable"));
    assert_eq!(node["versions"][0]["version"], json!("24.4.0"));
    assert_eq!(node["versions"][0]["default"], json!(true));

    // 只有 node 有条目：php / rust 仍不该落盘（不同类不互相牵连）。
    assert!(artifact
        .get("channels/stable/runtime-index/rust.json")
        .is_none());
    Ok(())
}

#[test]
fn runtime_index_is_deterministic() -> Result<()> {
    let first = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let second = build(&catalog(), &schema(), &Signer::Unsigned)?;
    assert_eq!(
        first.get("channels/stable/runtime-index/php.json"),
        second.get("channels/stable/runtime-index/php.json"),
        "版本清单必须确定性生成（不含系统时间）"
    );
    Ok(())
}

#[test]
fn tampered_or_missing_blob_is_rejected() -> Result<()> {
    let artifact = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let dir = tempfile::tempdir()?;
    write(&artifact, dir.path())?;
    check::run(&catalog(), &schema(), Some(dir.path()), None, false)?;

    let blob = artifact
        .files
        .keys()
        .find(|path| path.starts_with("blobs/sha256/"))
        .unwrap()
        .clone();
    let path = dir.path().join(&blob);

    let mut bytes = fs::read(&path)?;
    bytes.push(b'x');
    fs::write(&path, &bytes)?;
    let error = check::run(&catalog(), &schema(), Some(dir.path()), None, false)
        .expect_err("篡改 blob 必须被发现");
    assert!(
        error.to_string().contains("摘要") || error.to_string().contains("大小"),
        "{error}"
    );

    fs::remove_file(&path)?;
    let error = check::run(&catalog(), &schema(), Some(dir.path()), None, false)
        .expect_err("缺失 blob 必须被发现");
    assert!(error.to_string().contains("不存在"), "{error}");
    Ok(())
}

#[test]
fn generation_is_deterministic() -> Result<()> {
    let first = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let second = build(&catalog(), &schema(), &Signer::Unsigned)?;
    assert_eq!(first.files, second.files);

    // 固定测试种子，只用于验证签名接口的确定性，不是发布密钥。
    let seed = "11".repeat(32);
    let signer_a = Signer::from_seed_hex(Some(&seed))?;
    let signer_b = Signer::from_seed_hex(Some(&seed))?;
    let signed_a = build(&catalog(), &schema(), &signer_a)?;
    let signed_b = build(&catalog(), &schema(), &signer_b)?;
    assert_eq!(signed_a.files, signed_b.files);
    assert_ne!(first.files, signed_a.files);
    Ok(())
}

/// 临时源数据：只放一条插件样例，便于对比 `revoked.json` 的三种状态。
fn temp_catalog() -> Result<tempfile::TempDir> {
    let dir = tempfile::tempdir()?;
    let stable = dir.path().join("stable");
    for sub in ["plugins", "apps", "runtimes", "upgrades"] {
        fs::create_dir_all(stable.join(sub))?;
    }
    fs::create_dir_all(dir.path().join("assets/official"))?;
    fs::write(
        stable.join("channel.json"),
        br#"{
  "schema": "skiff.server.channel/v1",
  "channel": "stable",
  "seq": 1,
  "generated_at": "2026-11-09T12:00:00Z"
}
"#,
    )?;
    let plugin = plugin_sample();
    fs::write(
        stable.join("plugins/com.skiff.cron.json"),
        serde_json::to_vec_pretty(&plugin)?,
    )?;
    fs::copy(
        catalog().join("assets/official/com.skiff.cron-0.1.0.wbpkg"),
        dir.path()
            .join("assets/official/com.skiff.cron-0.1.0.wbpkg"),
    )?;
    Ok(dir)
}

#[test]
fn revoked_json_missing_and_empty_are_byte_identical() -> Result<()> {
    let dir = temp_catalog()?;
    let baseline = build(dir.path(), &schema(), &Signer::Unsigned)?;

    // 缺文件与空数组必须产出逐字节一致的结果（不打破缓存与「失败不污染 dist」）。
    fs::write(dir.path().join("stable/revoked.json"), b"[]\n")?;
    let empty = build(dir.path(), &schema(), &Signer::Unsigned)?;
    assert_eq!(baseline.files, empty.files);
    Ok(())
}

#[test]
fn yank_reason_flows_from_source_into_index() -> Result<()> {
    let dir = temp_catalog()?;
    let path = dir.path().join("stable/plugins/com.skiff.cron.json");
    let mut entry: Value = serde_json::from_slice(&fs::read(&path)?)?;
    entry["yanked"] = json!(true);
    entry["yank_reason"] = json!("policy violation");
    fs::write(&path, serde_json::to_vec_pretty(&entry)?)?;

    let artifact = build(dir.path(), &schema(), &Signer::Unsigned)?;
    let index: Value = serde_json::from_slice(
        artifact
            .get("channels/stable/index.json")
            .expect("索引必须生成"),
    )?;
    assert_eq!(index["plugins"][0]["yanked"], true);
    assert_eq!(index["plugins"][0]["yank_reason"], "policy violation");
    Ok(())
}

#[test]
fn revoked_json_is_validated_and_covers_index_digest() -> Result<()> {
    let dir = temp_catalog()?;
    fs::write(dir.path().join("stable/revoked.json"), b"{not-json")?;
    let error = build(dir.path(), &schema(), &Signer::Unsigned)
        .expect_err("非法 revoked.json 必须拒绝构建，不得静默丢弃");
    assert!(error.to_string().contains("revoked.json"), "{error}");

    fs::write(
        dir.path().join("stable/revoked.json"),
        br#"[
  {
    "id": "com.example.hello",
    "version": "0.1.0",
    "reason": "private key leaked",
    "at": "2026-11-11T00:00:00Z"
  }
]
"#,
    )?;
    let artifact = build(dir.path(), &schema(), &Signer::Unsigned)?;
    let index_bytes = artifact.get("channels/stable/index.json").unwrap();
    let index: Value = serde_json::from_slice(index_bytes)?;
    assert_eq!(index["revoked"][0]["id"], "com.example.hello");
    assert_eq!(index["revoked"][0]["reason"], "private key leaked");
    // 条目保留（只增不删）：撤包是打标，不是物理删除。
    assert_eq!(index["plugins"].as_array().unwrap().len(), 1);

    let manifest: Value =
        serde_json::from_slice(artifact.get("channels/stable/manifest.json").unwrap())?;
    assert_eq!(manifest["index"]["sha256"], sha256_hex(index_bytes));
    assert_eq!(manifest["index"]["size"], index_bytes.len());
    Ok(())
}

#[test]
fn seq_regression_is_rejected() -> Result<()> {
    let artifact = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let current = tempfile::tempdir()?;
    let previous = tempfile::tempdir()?;
    write(&artifact, current.path())?;
    write(&artifact, previous.path())?;

    let manifest_path = previous.path().join("channels/stable/manifest.json");
    let mut manifest: Value = serde_json::from_str(&fs::read_to_string(&manifest_path)?)?;
    let current_manifest: Value = serde_json::from_str(&fs::read_to_string(
        current.path().join("channels/stable/manifest.json"),
    )?)?;
    // 上一版与本轮同 seq：未递增必须被拒绝。不写死具体数字，渠道升版后不用改测试。
    manifest["seq"] = current_manifest["seq"].clone();
    fs::write(&manifest_path, serde_json::to_vec_pretty(&manifest)?)?;

    let error = check::run(
        &catalog(),
        &schema(),
        Some(current.path()),
        Some(previous.path()),
        false,
    )
    .expect_err("seq 回退必须被拒绝");
    assert!(error.to_string().contains("seq"), "{error}");
    Ok(())
}

#[test]
fn unsigned_artifact_fails_strict_mode() -> Result<()> {
    let artifact = build(&catalog(), &schema(), &Signer::Unsigned)?;
    let dir = tempfile::tempdir()?;
    write(&artifact, dir.path())?;
    let error = check::run(&catalog(), &schema(), Some(dir.path()), None, true)
        .expect_err("未签名产物在发布门禁下必须失败");
    assert!(error.to_string().contains("未签名"), "{error}");
    Ok(())
}

#[test]
fn signing_interface_produces_verifiable_signature() -> Result<()> {
    let seed = "22".repeat(32);
    let signer = Signer::from_seed_hex(Some(&seed))?;
    let artifact = build(&catalog(), &schema(), &signer)?;
    let manifest = artifact
        .get("channels/stable/manifest.json")
        .expect("缺少 manifest");
    let signature: Value =
        serde_json::from_slice(artifact.get("channels/stable/manifest.json.sig").unwrap())?;
    let signature_hex = signature["sig"].as_str().unwrap();
    assert_eq!(signature_hex.len(), 128);

    let public_key = signer.public_key_hex().unwrap();
    verify_detached(
        &public_key,
        &manifest_signing_input(manifest),
        &hex::decode(signature_hex)?,
    )?;

    let mut tampered = manifest.to_vec();
    tampered.push(b' ');
    assert!(verify_detached(
        &public_key,
        &manifest_signing_input(&tampered),
        &hex::decode(signature_hex)?,
    )
    .is_err());

    // 摘要派生自 asset，换字节必然换摘要。
    let blob = artifact
        .files
        .keys()
        .find(|path| path.starts_with("blobs/sha256/"))
        .unwrap();
    assert_eq!(
        sha256_hex(artifact.get(blob).unwrap()),
        blob.rsplit('/').next().unwrap()
    );
    Ok(())
}

#[test]
fn missing_signing_key_is_a_clear_error() {
    let error = Signer::from_env_value(None).expect_err("缺密钥必须报错");
    assert!(error.to_string().contains("SKIFF_SIGNING_KEY"), "{error}");

    let error = Signer::from_env_value(Some("   ".to_string())).expect_err("空白密钥必须报错");
    assert!(error.to_string().contains("SKIFF_SIGNING_KEY"), "{error}");

    let error = Signer::from_seed_hex(Some("not-hex")).expect_err("非法十六进制必须报错");
    assert!(error.to_string().contains("十六进制"), "{error}");

    let short = "11".repeat(16);
    let error = Signer::from_seed_hex(Some(&short)).expect_err("短种子必须报错");
    assert!(error.to_string().contains("32 字节"), "{error}");
}

#[test]
fn publish_rejects_key_mismatch_and_unsigned() -> Result<()> {
    let out = tempfile::tempdir()?;
    let signer = Signer::from_seed_hex(Some(&"22".repeat(32)))?;
    let other = Signer::from_seed_hex(Some(&"33".repeat(32)))?
        .public_key_hex()
        .unwrap();

    let error = release::publish(&catalog(), &schema(), out.path(), None, &signer, &other)
        .expect_err("公钥不一致必须拒绝发布");
    assert!(error.to_string().contains("不一致"), "{error}");

    let error = release::publish(
        &catalog(),
        &schema(),
        out.path(),
        None,
        &Signer::Unsigned,
        &other,
    )
    .expect_err("未签名占位不能发布");
    assert!(error.to_string().contains("未签名"), "{error}");
    Ok(())
}

#[test]
fn publish_rejects_seq_rollback_without_writing() -> Result<()> {
    let signer = Signer::from_seed_hex(Some(&"22".repeat(32)))?;
    let public_key = signer.public_key_hex().unwrap();
    let previous = tempfile::tempdir()?;
    let artifact = build(&catalog(), &schema(), &signer)?;
    write(&artifact, previous.path())?;
    let manifest_path = previous.path().join("channels/stable/manifest.json");
    let previous_manifest: Value = serde_json::from_slice(&fs::read(&manifest_path)?)?;
    // 上一版与本次构建取自同一份渠道文件，seq 相同（未递增），发布必须拒绝。
    // 不写死具体数字，渠道升版后不用改测试。
    assert!(previous_manifest["seq"].is_number());

    let out = tempfile::tempdir()?;
    let target = out.path().join("dist");
    let error = release::publish(
        &catalog(),
        &schema(),
        &target,
        Some(previous.path()),
        &signer,
        &public_key,
    )
    .expect_err("seq 未递增必须拒绝发布");
    assert!(error.to_string().contains("seq"), "{error}");
    assert!(!target.exists(), "自检失败不得写出产物目录");
    Ok(())
}

#[test]
fn publish_output_passes_strict_verification() -> Result<()> {
    let signer = Signer::from_seed_hex(Some(&"22".repeat(32)))?;
    let public_key = signer.public_key_hex().unwrap();
    let out = tempfile::tempdir()?;
    release::publish(
        &catalog(),
        &schema(),
        out.path(),
        None,
        &signer,
        &public_key,
    )?;
    check::run_with_public_key(
        &catalog(),
        &schema(),
        Some(out.path()),
        None,
        true,
        Some(&public_key),
    )?;

    // 篡改清单字节后必须验签失败，证明发布门禁真的在做密码学校验。
    let manifest_path = out.path().join("channels/stable/manifest.json");
    let mut manifest = fs::read(&manifest_path)?;
    manifest.push(b' ');
    fs::write(&manifest_path, &manifest)?;
    let error = check::run_with_public_key(
        &catalog(),
        &schema(),
        Some(out.path()),
        None,
        true,
        Some(&public_key),
    )
    .expect_err("篡改清单必须验签失败");
    assert!(
        error.to_string().contains("验签失败") || error.to_string().contains("摘要"),
        "{error}"
    );
    Ok(())
}
