//! 登录限流：同 IP 5 次/5 分钟，超限封禁 5 分钟（§6.3）。
//!
//! 只做内存判定，不碰会话与存储；`now` 显式传入，便于单测覆盖窗口边界。
//! 表必须**有界**：失败来源可以是任意源 IP（可信代理下还可能是
//! `X-Forwarded-For` 的取值），一张只增不删的表本身就是内存 DoS 面。

use std::collections::HashMap;
use std::time::{Duration, Instant};

/// 统计窗口、阈值与封禁时长。
pub(crate) const LOGIN_WINDOW: Duration = Duration::from_secs(300);
pub(crate) const LOGIN_MAX_FAILURES: u32 = 5;
pub(crate) const LOGIN_BLOCK: Duration = Duration::from_secs(300);
/// 限流表条目上限。超限时先回收过期条目，仍超限再按最早失败时间淘汰最旧的。
pub(crate) const LOGIN_TRACK_MAX: usize = 4096;

#[derive(Debug, Clone)]
pub(crate) struct LoginAttempt {
    pub(crate) failures: u32,
    pub(crate) first_failure: Instant,
    pub(crate) blocked_until: Option<Instant>,
}

fn new_attempt(now: Instant) -> LoginAttempt {
    LoginAttempt {
        failures: 0,
        first_failure: now,
        blocked_until: None,
    }
}

/// 条目是否还值得保留：封禁未结束，或仍在统计窗口内。
fn attempt_live(e: &LoginAttempt, now: Instant) -> bool {
    if let Some(until) = e.blocked_until {
        return now < until;
    }
    now.saturating_duration_since(e.first_failure) <= LOGIN_WINDOW
}

fn prune_attempts(map: &mut HashMap<String, LoginAttempt>, now: Instant) {
    map.retain(|_, e| attempt_live(e, now));
    // 留 1/4 余量再清一次，避免「每来一个新 IP 就全表扫一遍」。
    let target = LOGIN_TRACK_MAX * 3 / 4;
    if map.len() <= target {
        return;
    }
    // 仍超限：最旧的先出局。只在越界时发生，O(n log n) 不在热路径上。
    let mut by_age: Vec<(Instant, String)> = map
        .iter()
        .map(|(k, e)| (e.first_failure, k.clone()))
        .collect();
    by_age.sort();
    for (_, key) in by_age.into_iter().take(map.len() - target) {
        map.remove(&key);
    }
}

/// 限流判定：封禁期内返回剩余秒数（至少 1），否则放行并处理窗口滚动。
pub(crate) fn login_gate(
    map: &mut HashMap<String, LoginAttempt>,
    ip: &str,
    now: Instant,
) -> Result<(), u64> {
    let e = map
        .entry(ip.to_string())
        .or_insert_with(|| new_attempt(now));
    if let Some(until) = e.blocked_until {
        if now < until {
            return Err(until.saturating_duration_since(now).as_secs().max(1));
        }
        *e = new_attempt(now);
    }
    if now.saturating_duration_since(e.first_failure) > LOGIN_WINDOW && e.failures > 0 {
        e.failures = 0;
        e.first_failure = now;
    }
    Ok(())
}

pub(crate) fn note_failure(map: &mut HashMap<String, LoginAttempt>, ip: &str, now: Instant) {
    if !map.contains_key(ip) && map.len() >= LOGIN_TRACK_MAX {
        prune_attempts(map, now);
    }
    let e = map
        .entry(ip.to_string())
        .or_insert_with(|| new_attempt(now));
    e.failures += 1;
    if e.failures >= LOGIN_MAX_FAILURES {
        e.blocked_until = Some(now + LOGIN_BLOCK);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn map() -> HashMap<String, LoginAttempt> {
        HashMap::new()
    }

    #[test]
    fn blocks_after_max_failures_and_reports_wait() {
        let mut m = map();
        let ip = "203.0.113.7";
        let t0 = Instant::now();
        for _ in 0..LOGIN_MAX_FAILURES {
            note_failure(&mut m, ip, t0);
        }
        let wait = login_gate(&mut m, ip, t0).unwrap_err();
        assert!(wait > 0, "封禁后应返回剩余秒数");

        // 封禁结束后放行，并清零计数
        let t1 = t0 + LOGIN_BLOCK + Duration::from_secs(1);
        assert!(login_gate(&mut m, ip, t1).is_ok());
        assert_eq!(m[ip].failures, 0);
    }

    #[test]
    fn failure_counter_resets_after_window() {
        let mut m = map();
        let ip = "203.0.113.8";
        let t0 = Instant::now();
        note_failure(&mut m, ip, t0);
        let later = t0 + LOGIN_WINDOW + Duration::from_secs(1);
        assert!(login_gate(&mut m, ip, later).is_ok());
        assert_eq!(m[ip].failures, 0);
    }

    /// 表必须有界：此前每个新 IP 都留一条永不回收的记录。
    #[test]
    fn tracking_table_stays_bounded() {
        let mut m = map();
        let t0 = Instant::now();
        for i in 0..(LOGIN_TRACK_MAX * 2) {
            note_failure(&mut m, &format!("198.51.100.{i}"), t0);
        }
        assert!(
            m.len() <= LOGIN_TRACK_MAX,
            "限流表越界: {} > {}",
            m.len(),
            LOGIN_TRACK_MAX
        );
    }

    /// 过期条目应被回收，而不是把仍在封禁期的 IP 挤掉。
    #[test]
    fn expired_entries_are_reclaimed_before_eviction() {
        let mut m = map();
        let t0 = Instant::now();
        for i in 0..LOGIN_TRACK_MAX {
            note_failure(&mut m, &format!("10.0.0.{i}"), t0);
        }
        // 让 10.0.0.0 在「窗口已过」之后再次失败，进入封禁状态
        let blocked = "10.0.0.0";
        let t_blocked = t0 + LOGIN_WINDOW + Duration::from_secs(1);
        for _ in 0..LOGIN_MAX_FAILURES {
            note_failure(&mut m, blocked, t_blocked);
        }
        assert!(m[blocked].blocked_until.is_some());

        // 封禁期内来一个新 IP：其余条目早已过期，应被回收，封禁中的必须留下
        let t_late = t_blocked + Duration::from_secs(1);
        note_failure(&mut m, "192.0.2.99", t_late);
        assert!(m.contains_key(blocked), "封禁中的条目不应被淘汰");
        assert!(m.contains_key("192.0.2.99"));
        assert!(m.len() <= 2, "过期条目未被回收，仍有 {} 条", m.len());
    }
}
