# vendor：包内自带的第三方静态二进制

| 目录 | 内容 | 来源 | 许可 |
|---|---|---|---|
| `amd64/realm` | `realm-x86_64-unknown-linux-musl`（静态链接） | [zhboner/realm v2.9.6](https://github.com/zhboner/realm/releases/tag/v2.9.6) | MIT |
| `arm64/realm` | `realm-aarch64-unknown-linux-musl`（静态链接） | 同上 | MIT |

`plugins/pack.sh` 按 `vendor/<arch>/` 把这些文件拷进包的 `bin/<arch>/`，
安装侧解包后 `bin/` 全树 0755。升级 vendor 二进制 = 替换文件 + 同步更新本表版本号；
不要在别处散放二进制，历史出处只记录在这里。
