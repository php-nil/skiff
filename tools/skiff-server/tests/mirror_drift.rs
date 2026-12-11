//! 产物漂移门禁：`deploy/mirror` 必须与源数据重新生成的结果一致。
//!
//! CI 里只校验「源数据合法」不够：源改了、产物忘提交，商店就会一直发旧清单。
//! 本用例用固定测试种子重新生成 v2 产物，逐字节比对 `deploy/mirror` 的非签名文件
//! （`skiff.json` 与四个组件、`blobs/sha256/*`）。签名文件依赖发布私钥，不参与比对。

use std::fs;
use std::path::Path;

use skiff_server::build::build;
use skiff_server::mirror;
use skiff_server::sign::Signer;

const TEST_SEED: &str = "1111111111111111111111111111111111111111111111111111111111111111";

#[test]
fn deploy_mirror_matches_regenerated_artifact() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let catalog = root.join("deploy/skiff-server/catalog");
    let schema = root.join("deploy/skiff-server/schema");
    let deployed = root.join("deploy/mirror");

    let signer = Signer::from_seed_hex(Some(TEST_SEED)).expect("测试种子");
    let artifact = build(&catalog, &schema, &signer).expect("源数据生成");
    let mirror =
        mirror::build(&artifact, "stable", "skiff-official", &signer).expect("v2 镜像产物生成");

    for name in [
        "skiff.json",
        "plugins.json",
        "docker-apps.json",
        "runtime-images.json",
        "kernel-upgrades.json",
    ] {
        let want =
            fs::read(deployed.join(name)).unwrap_or_else(|e| panic!("读取 {name} 失败: {e}"));
        let got = mirror
            .get(name)
            .unwrap_or_else(|| panic!("重新生成缺少 {name}"));
        assert_eq!(
            got, &want,
            "{name} 与源数据不一致：请重新执行 skiff-server mirror 并提交 deploy/mirror"
        );
    }

    let blobs = deployed.join("blobs/sha256");
    for entry in fs::read_dir(&blobs).expect("读取 deploy/mirror/blobs/sha256") {
        let entry = entry.expect("blob 目录项");
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = format!("blobs/sha256/{name}");
        let want = fs::read(entry.path()).expect("读取已提交 blob");
        let got = mirror
            .get(&path)
            .unwrap_or_else(|| panic!("重新生成缺少 {path}"));
        assert_eq!(got, &want, "{path} 与源数据不一致");
    }
}

/// 镜像产物的每个对象键都必须登记在 `skiff-catalog-fmt::mirror` 的契约里。
///
/// `deploy_mirror_matches_regenerated_artifact` 只保证「产物 = 源数据重新生成」；
/// 源与产物一起改名时它是绿的。字段契约这条闸补上另一半：新增/改名一个键而
/// 契约没同步，客户端解析会静默落回默认值——这里直接红。
#[test]
fn mirrored_documents_match_field_contract() {
    use skiff_catalog_fmt::{index as ci, mirror as c};

    let dir = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .join("deploy/mirror");
    let load = |name: &str| -> serde_json::Value {
        let bytes = fs::read(dir.join(name)).unwrap_or_else(|e| panic!("读取 {name} 失败: {e}"));
        serde_json::from_slice(&bytes).unwrap_or_else(|e| panic!("解析 {name} 失败: {e}"))
    };
    fn assert_keys(v: &serde_json::Value, allow: &[&str], what: &str) {
        let obj = v.as_object().unwrap_or_else(|| panic!("{what} 不是对象"));
        for key in obj.keys() {
            assert!(
                allow.contains(&key.as_str()),
                "{what} 出现未登记字段 `{key}`：先改 crates/catalog-fmt 的字段清单"
            );
        }
    }
    fn each<'a>(v: &'a serde_json::Value, key: &str) -> &'a Vec<serde_json::Value> {
        v[key]
            .as_array()
            .unwrap_or_else(|| panic!("`{key}` 不是数组"))
    }

    let root = load("skiff.json");
    assert_keys(&root, c::MIRROR_ROOT_FIELDS, "skiff.json");
    let components = root["components"].as_object().expect("components 不是对象");
    assert_eq!(components.len(), c::COMPONENTS.len(), "组件数与契约不符");
    for (key, value) in components {
        assert!(
            c::COMPONENTS.contains(&key.as_str()),
            "skiff.json 出现未登记组件 `{key}`"
        );
        assert_keys(value, c::COMPONENT_REF_FIELDS, "skiff.json components.*");
    }

    let plugins = load("plugins.json");
    assert_keys(&plugins, c::PLUGINS_DOC_FIELDS, "plugins.json");
    for cat in each(&plugins, "categories") {
        assert_keys(cat, c::CATEGORY_FIELDS, "plugins.json categories[]");
    }
    for item in each(&plugins, "items") {
        assert_keys(item, c::PLUGIN_ITEM_FIELDS, "plugins.json items[]");
        for ver in each(item, "versions") {
            assert_keys(
                ver,
                c::PLUGIN_VERSION_FIELDS,
                "plugins.json items[].versions[]",
            );
        }
    }
    for rev in each(&plugins, "revoked") {
        assert_keys(rev, ci::REVOKED_ENTRY_FIELDS, "plugins.json revoked[]");
    }

    let apps = load("docker-apps.json");
    assert_keys(&apps, c::DOCKER_APPS_DOC_FIELDS, "docker-apps.json");
    for cat in each(&apps, "categories") {
        assert_keys(cat, c::CATEGORY_FIELDS, "docker-apps.json categories[]");
    }
    for item in each(&apps, "items") {
        assert_keys(item, c::DOCKER_APP_ITEM_FIELDS, "docker-apps.json items[]");
        for ver in each(item, "versions") {
            assert_keys(
                ver,
                c::DOCKER_APP_VERSION_FIELDS,
                "docker-apps.json items[].versions[]",
            );
        }
    }
    for rev in each(&apps, "revoked") {
        assert_keys(rev, ci::REVOKED_ENTRY_FIELDS, "docker-apps.json revoked[]");
    }

    let runtimes = load("runtime-images.json");
    assert_keys(
        &runtimes,
        c::RUNTIME_IMAGES_DOC_FIELDS,
        "runtime-images.json",
    );
    for (kind, doc) in runtimes["kinds"].as_object().expect("kinds 不是对象") {
        assert_keys(
            doc,
            c::RUNTIME_KIND_FIELDS,
            &format!("runtime-images.json kinds.{kind}"),
        );
        for ver in each(doc, "versions") {
            assert_keys(
                ver,
                c::RUNTIME_VERSION_FIELDS,
                "runtime-images.json kinds.*.versions[]",
            );
        }
    }
    for rev in each(&runtimes, "revoked") {
        assert_keys(
            rev,
            ci::REVOKED_ENTRY_FIELDS,
            "runtime-images.json revoked[]",
        );
    }

    let upgrades = load("kernel-upgrades.json");
    assert_keys(
        &upgrades,
        c::KERNEL_UPGRADES_DOC_FIELDS,
        "kernel-upgrades.json",
    );
    for item in each(&upgrades, "items") {
        assert_keys(item, c::UPGRADE_ITEM_FIELDS, "kernel-upgrades.json items[]");
    }
}
