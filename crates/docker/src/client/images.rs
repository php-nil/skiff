//! 镜像：列表、拉取与删除。

use super::*;

impl DockerService {
    pub async fn list_images(&self) -> Result<Vec<ImageRow>, DockerError> {
        let items = self
            .client()?
            .list_images(Some(qp::ListImagesOptions {
                all: true,
                ..Default::default()
            }))
            .await
            .map_err(api_err)?;
        Ok(items
            .into_iter()
            .map(|i| ImageRow {
                id: i.id,
                tags: i.repo_tags,
                size: i.size,
            })
            .collect())
    }

    /// 只允许 `fromImage` 拉取，不走 `/build`（§6.5）。
    pub async fn pull_image(&self, image: &str) -> Result<(), DockerError> {
        let (name, tag) = image_pull_ref(image);
        let mut stream = self.client()?.create_image(
            Some(qp::CreateImageOptions {
                from_image: Some(name),
                tag,
                ..Default::default()
            }),
            None,
            None,
        );
        while let Some(chunk) = stream.next().await {
            if let Err(e) = chunk {
                return Err(api_err(e));
            }
        }
        Ok(())
    }

    pub async fn remove_image(&self, id: &str, force: bool) -> Result<(), DockerError> {
        self.client()?
            .remove_image(
                id,
                Some(qp::RemoveImageOptions {
                    force,
                    noprune: false,
                    platforms: None,
                }),
                None,
            )
            .await
            .map(|_| ())
            .map_err(api_err)
    }
}
