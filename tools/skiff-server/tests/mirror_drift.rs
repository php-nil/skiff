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
