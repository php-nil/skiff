//! 清单验签：签名对象是 `manifest.json` 的**原始字节**，前缀域固定，
//! `key_id = sha256(公钥)` 小写十六进制。域前缀、key_id 与签名输入由
//! `skiff-sign` 唯一实现，发布工具与内核共用同一份协议。

use super::model::{Manifest, SignatureFile};

pub use skiff_sign::{key_id_of, parse_public_key, signing_input, SIGNING_DOMAIN};

/// 内置官方公钥：`deploy/mirror/skiff.json.sig` 的签名者
/// （`key_id = aff5b80a6f298a48c16195fa9ae9747617378855ef598c54342a6f023bac6243`）。
///
/// 只放**公钥**——私钥在发布机/CI secret，仓库与二进制里都没有。它的作用仅限
/// 「验官方根文档」：插件包本身还要过 `plugin::trust` 的信任库（TOFU / 手工导入）。
/// 用户换自建源时签名者不同，必须在配置里写 `catalog.public_key`，否则验签失败。
pub const BUILTIN_PUBLIC_KEY: Option<&str> =
    Some("638ea221b2c29b8b470d36a64d977987d54eb882b26e6ce62b799e060fcd5cb4");

/// 校验清单签名。任何一步不符都返回可读原因，调用方必须拒绝使用该清单。
///
/// Ed25519 验签本体在 `skiff-sign`（协议唯一来源），这里只做清单层的三项
/// 前置一致性检查：算法名、清单 key_id 与公钥的对应、签名与清单 key_id 的对应。
pub fn verify_manifest(
    public_key: &[u8; 32],
    manifest_bytes: &[u8],
    manifest: &Manifest,
    sig: &SignatureFile,
) -> Result<(), String> {
    if sig.alg != "ed25519" {
        return Err(format!("签名算法必须是 ed25519: {}", sig.alg));
    }
    let expected_key_id = key_id_of(public_key);
    if manifest.key_id != expected_key_id {
        return Err(format!(
            "清单 key_id 与固定公钥不匹配（清单 {}，公钥 {}）",
            manifest.key_id, expected_key_id
        ));
    }
    if sig.key_id != manifest.key_id {
        return Err("签名 key_id 与清单 key_id 不一致".into());
    }
    let raw = hex::decode(&sig.sig).map_err(|_| "签名必须是十六进制".to_string())?;
    skiff_sign::verify_manifest_signature(public_key, manifest_bytes, &raw)
}

/// v2 根文档验签：根文档本身不带 `key_id`，以签名文件里的 `key_id` 与固定公钥比对。
/// 签名输入复用 `skiff-sign` 的 manifest 域（发布侧与客户端同一实现）。
pub fn verify_root_signature(
    public_key: &[u8; 32],
    root_bytes: &[u8],
    sig: &SignatureFile,
) -> Result<(), String> {
    if sig.alg != "ed25519" {
        return Err(format!("签名算法必须是 ed25519: {}", sig.alg));
    }
    let expected_key_id = key_id_of(public_key);
    if sig.key_id != expected_key_id {
        return Err(format!(
            "签名 key_id 与固定公钥不匹配（签名 {}，公钥 {}）",
            sig.key_id, expected_key_id
        ));
    }
    let raw = hex::decode(&sig.sig).map_err(|_| "签名必须是十六进制".to_string())?;
    skiff_sign::verify_manifest_signature(public_key, root_bytes, &raw)
}

#[cfg(test)]
pub mod testing {
    use super::*;
    use ed25519_dalek::{Signer, SigningKey};

    pub struct TestKey {
        pub seed: [u8; 32],
        pub public_hex: String,
        key: SigningKey,
    }

    impl TestKey {
        pub fn key_id(&self) -> String {
            key_id_of(&self.key.verifying_key().to_bytes())
        }
    }

    /// 临时密钥对：只活在测试里，仓库不落任何真实私钥。
    pub fn test_key(seed: u8) -> TestKey {
        let seed = [seed; 32];
        let key = SigningKey::from_bytes(&seed);
        TestKey {
            seed,
            public_hex: hex::encode(key.verifying_key().to_bytes()),
            key,
        }
    }

    pub fn sign_hello(k: &TestKey, manifest_bytes: &[u8]) -> String {
        hex::encode(k.key.sign(&signing_input(manifest_bytes)).to_bytes())
    }
}
