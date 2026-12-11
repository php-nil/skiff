//! 容器终端单连票据（§6.2）。
//!
//! WS 握手只靠 Cookie 时，一张被其它页面骗开的连接与「本人点击」不可区分。票据把
//! 「谁、对哪个容器、什么权限」在 HTTP 侧先固化成一次性凭据，WS 侧只认票据：
//! - 30 秒 TTL：来得及升级，来不及被复制到别处；
//! - 一次性：消费即删，重放无效；
//! - 绑定 session_id + 容器 id：跨会话或换容器都不认。
//!
//! 内存里只存票据的 sha256，明文只在响应体里出现一次（与会话/Token 同一原则）。

use std::collections::HashMap;
use std::time::{Duration, Instant};

pub(crate) const EXEC_TICKET_TTL: Duration = Duration::from_secs(30);
/// 票据表上限：管理员误连/重复点击不会撑爆内存；越界先回收过期再按最早到期淘汰。
pub(crate) const EXEC_TICKET_MAX: usize = 512;

#[derive(Debug, Clone)]
pub(crate) struct ExecTicket {
    pub(crate) session_id: String,
    pub(crate) container_id: String,
    pub(crate) expires_at: Instant,
}

fn ticket_live(t: &ExecTicket, now: Instant) -> bool {
    now < t.expires_at
}

pub(crate) fn prune_tickets(map: &mut HashMap<String, ExecTicket>, now: Instant) {
    map.retain(|_, t| ticket_live(t, now));
    let target = EXEC_TICKET_MAX * 3 / 4;
    if map.len() <= target {
        return;
    }
    let mut by_expiry: Vec<(Instant, String)> =
        map.iter().map(|(k, t)| (t.expires_at, k.clone())).collect();
    by_expiry.sort();
    for (_, key) in by_expiry.into_iter().take(map.len() - target) {
        map.remove(&key);
    }
}

/// 核销票据。**无论校验是否通过都先删除**：一张被错误会话出示的票据应视为已泄露，
/// 留着只会让同一张票被反复试探。
pub(crate) fn consume_ticket(
    map: &mut HashMap<String, ExecTicket>,
    ticket: &str,
    session_id: &str,
    container_id: &str,
    now: Instant,
) -> Result<(), &'static str> {
    let key = skiff_identity::sha256_hex(ticket);
    let Some(t) = map.get(&key).cloned() else {
        return Err("票据无效或已使用");
    };
    map.remove(&key);
    if !ticket_live(&t, now) {
        return Err("票据已过期");
    }
    if t.session_id != session_id {
        return Err("票据与当前会话不匹配");
    }
    if t.container_id != container_id {
        return Err("票据与容器不匹配");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ticket_map() -> HashMap<String, ExecTicket> {
        HashMap::new()
    }

    fn put(map: &mut HashMap<String, ExecTicket>, ticket: &str, exp: Instant) {
        map.insert(
            skiff_identity::sha256_hex(ticket),
            ExecTicket {
                session_id: "sess-1".into(),
                container_id: "cid-1".into(),
                expires_at: exp,
            },
        );
    }

    #[test]
    fn ticket_is_single_use() {
        let t0 = Instant::now();
        let mut m = ticket_map();
        put(&mut m, "tkt", t0 + EXEC_TICKET_TTL);
        assert!(consume_ticket(&mut m, "tkt", "sess-1", "cid-1", t0).is_ok());
        assert_eq!(
            consume_ticket(&mut m, "tkt", "sess-1", "cid-1", t0),
            Err("票据无效或已使用"),
            "同一张票据第二次必须失败"
        );
        assert!(m.is_empty(), "核销后不应留下条目");
    }

    #[test]
    fn expired_ticket_is_rejected() {
        let t0 = Instant::now();
        let mut m = ticket_map();
        put(&mut m, "tkt", t0 + EXEC_TICKET_TTL);
        let late = t0 + EXEC_TICKET_TTL + Duration::from_secs(1);
        assert_eq!(
            consume_ticket(&mut m, "tkt", "sess-1", "cid-1", late),
            Err("票据已过期")
        );
    }

    /// 票据绑定会话与容器：换一个会话或换一个容器都必须拒绝。
    #[test]
    fn ticket_is_bound_to_session_and_container() {
        let t0 = Instant::now();
        let mut m = ticket_map();
        put(&mut m, "tkt-a", t0 + EXEC_TICKET_TTL);
        assert_eq!(
            consume_ticket(&mut m, "tkt-a", "sess-2", "cid-1", t0),
            Err("票据与当前会话不匹配")
        );
        // 出示失败后票据作废，合法会话也不能再用
        assert!(consume_ticket(&mut m, "tkt-a", "sess-1", "cid-1", t0).is_err());

        put(&mut m, "tkt-b", t0 + EXEC_TICKET_TTL);
        assert_eq!(
            consume_ticket(&mut m, "tkt-b", "sess-1", "cid-2", t0),
            Err("票据与容器不匹配")
        );
    }

    #[test]
    fn unknown_ticket_is_rejected() {
        let mut m = ticket_map();
        assert_eq!(
            consume_ticket(&mut m, "nope", "sess-1", "cid-1", Instant::now()),
            Err("票据无效或已使用")
        );
    }

    /// 票据表必须有界（与登录限流表同样的理由）。
    #[test]
    fn ticket_table_stays_bounded() {
        let t0 = Instant::now();
        let mut m = ticket_map();
        for i in 0..(EXEC_TICKET_MAX * 2) {
            if m.len() >= EXEC_TICKET_MAX {
                prune_tickets(&mut m, t0);
            }
            put(&mut m, &format!("tkt-{i}"), t0 + EXEC_TICKET_TTL);
        }
        assert!(
            m.len() <= EXEC_TICKET_MAX,
            "票据表越界: {} > {}",
            m.len(),
            EXEC_TICKET_MAX
        );
    }
}
