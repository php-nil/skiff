use super::*;

#[derive(Copy, Clone, Debug)]
pub(super) enum Backend {
    Nft,
    Iptables,
}

/// 进程级缓存：防火墙后端探测结果。
///
/// on-demand 模式下插件进程长驻，这些值在单次进程生命周期内不会变
/// （装/卸 nftables、fail2ban 都是管理员显式操作，且装好后插件需要重启才生效），
/// 所以用 `OnceLock` 缓存，首次探测后直接复用。
///
/// 前端每次打开页面会并发调 `status` + `rules.list`，不缓存的话单次刷新 ≈ 10+ 条
/// exec 进作业中心，而 `exec` 能力面对同一插件只允许一条活跃作业（target_id 唯一），
/// 并发的会被 409 拒——这正是「作业中心一堆失败」和「页面慢」的共同根因。
#[derive(Copy, Clone)]
pub(super) struct BackendProbe {
    pub(super) nftables: bool,
    pub(super) iptables: bool,
    pub(super) selected: Option<Backend>,
}
pub(super) fn backend_probe(p: &Plugin) -> BackendProbe {
    static CACHE: OnceLock<BackendProbe> = OnceLock::new();
    *CACHE.get_or_init(|| {
        let nft = command_works(p, NFT, &["--version"]);
        let ipt = command_works(p, IPTABLES, &["--version"]);
        let selected = if nft {
            Some(Backend::Nft)
        } else if ipt {
            Some(Backend::Iptables)
        } else {
            None
        };
        BackendProbe {
            nftables: nft,
            iptables: ipt,
            selected,
        }
    })
}
#[derive(Clone, Copy)]
pub(super) struct F2bProbe {
    pub(super) installed: bool,
}

/// fail2ban 安装探测缓存。
///
/// **与后端探测不同，这份缓存必须可失效**：装/卸 fail2ban 正是本插件自己的动作，
/// 而 on-demand 插件进程长驻（`idle_timeout_sec = 300`），若像后端那样只缓存一次，
/// 面板在装完之后会继续显示「未安装」，直到进程重启。2026-11-26 上机实测到该现象
/// （安装前后同一进程内 `installed` 恒为 false，`dpkg -l` 已是 ii）。
pub(super) static F2B_PROBE_CACHE: Mutex<Option<F2bProbe>> = Mutex::new(None);

pub(super) fn f2b_probe(p: &Plugin) -> F2bProbe {
    let mut guard = F2B_PROBE_CACHE.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(v) = *guard {
        return v;
    }
    let probe = F2bProbe {
        installed: command_works(p, DPKG_QUERY, &["-s", "fail2ban"])
            || command_works(p, FAIL2BAN_CLIENT, &["--version"]),
    };
    *guard = Some(probe);
    probe
}

/// 安装/卸载 fail2ban 后调用，让下一次探测重新落盘。
pub(super) fn f2b_probe_invalidate() {
    *F2B_PROBE_CACHE.lock().unwrap_or_else(|e| e.into_inner()) = None;
}
