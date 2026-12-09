//! 运行环境作业的状态机原语：推进、备注、结算、取消与日志输出。

use super::*;

impl AppState {
    pub async fn runtime_job(&self, id: &str) -> Option<RuntimeJob> {
        let job = self
            .jobs()
            .latest_for_target(app_jobs::TARGET_RUNTIME, id)?;
        Some(self.runtime_job_view(&job, 300))
    }

    pub async fn runtime_jobs_snapshot(&self) -> Vec<RuntimeJob> {
        self.jobs()
            .list_for_target_type(app_jobs::TARGET_RUNTIME, 200)
            .iter()
            .map(|j| self.runtime_job_view(j, 60))
            .collect()
    }

    pub(super) fn runtime_job_view(&self, job: &app_jobs::Job, log_limit: i64) -> RuntimeJob {
        let logs = self
            .db()
            .job_log_tail(&job.id, log_limit)
            .unwrap_or_default()
            .into_iter()
            .map(|e| format!("[{}] {}", fmt_log_time(e.at), e.line))
            .collect();
        RuntimeJob::from_job(job, logs, chrono::Local::now().timestamp())
    }

    pub async fn container_busy_reason(&self, container: &str) -> Option<String> {
        if container == NGINX_CONTAINER && self.web_install_progress().running {
            return Some("Web 服务正在安装或重建中，暂不能删除容器".into());
        }
        let runtimes = self.db().list_runtimes().unwrap_or_default();
        for rt in runtimes {
            if runtime_container_name(&rt.kind, &rt.name) != container {
                continue;
            }
            if self
                .runtime_job(&rt.id)
                .await
                .is_some_and(|job| job.active())
            {
                return Some(format!(
                    "运行环境 {} 有进行中的任务，暂不能删除容器",
                    rt.name
                ));
            }
        }
        None
    }

    pub(crate) async fn job_advance(&self, job_id: &str, step: &str, progress: u8, line: &str) {
        self.job_advance_with(job_id, step, progress, line, true)
            .await;
    }

    pub(super) async fn job_advance_blocking(
        &self,
        job_id: &str,
        step: &str,
        progress: u8,
        line: &str,
    ) {
        self.job_advance_with(job_id, step, progress, line, false)
            .await;
    }

    pub(super) async fn job_advance_with(
        &self,
        job_id: &str,
        step: &str,
        progress: u8,
        line: &str,
        cancellable: bool,
    ) {
        self.jobs()
            .set_phase(job_id, step, step, progress as i64, cancellable);
        self.jobs().note(job_id, line);
    }

    pub(crate) async fn job_note(&self, job_id: &str, line: &str) {
        self.jobs().note(job_id, line);
    }

    pub(super) async fn job_finish_ok(&self, job_id: &str, line: &str) {
        self.jobs().finish_ok(job_id, line, serde_json::json!({}));
    }

    pub(super) async fn job_finish_err(&self, job_id: &str, error: &str) {
        match error.strip_prefix(TIMEOUT_MARK) {
            Some(msg) => self.job_finish_err_class(job_id, "timeout", msg).await,
            None => self.job_finish_err_class(job_id, "failed", error).await,
        }
    }

    pub(super) async fn job_finish_err_class(&self, job_id: &str, class: &str, error: &str) {
        self.jobs().finish_err(job_id, class, error);
    }

    pub(super) async fn job_cancelled(&self, job_id: &str) -> bool {
        self.jobs().cancel_requested(job_id)
    }

    pub(super) async fn job_log_output(&self, job_id: &str, output: &str) {
        let mut lines: Vec<String> = output
            .lines()
            .filter(|l| !l.trim().is_empty())
            .map(|l| format!("  {l}"))
            .collect();
        let keep = 30;
        if lines.len() > keep {
            lines.drain(..lines.len() - keep);
        }
        self.jobs().log_lines(job_id, "out", &lines);
    }
}
