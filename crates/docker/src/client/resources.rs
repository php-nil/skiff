//! 卷 / 网络 / 容器创建与删除。

use super::*;

impl DockerService {
    pub async fn list_volumes(&self) -> Result<Vec<VolumeRow>, DockerError> {
        let resp = self
            .client()?
            .list_volumes(None::<qp::ListVolumesOptions>)
            .await
            .map_err(api_err)?;
        Ok(resp
            .volumes
            .unwrap_or_default()
            .into_iter()
            .map(|v: Volume| {
                let host_binding = crate::policy::volume_has_host_binding(&v.driver, &v.options);
                VolumeRow {
                    name: v.name,
                    driver: v.driver,
                    mountpoint: v.mountpoint,
                    host_binding,
                }
            })
            .collect())
    }

    /// 只建默认 `local` 且 `driver_opts` 为空的卷（§6.4.3）。
    pub async fn create_volume(&self, name: &str) -> Result<(), DockerError> {
        self.client()?
            .create_volume(VolumeCreateRequest {
                name: Some(name.to_string()),
                driver: Some("local".to_string()),
                driver_opts: Some(HashMap::new()),
                labels: Some(HashMap::new()),
                ..Default::default()
            })
            .await
            .map(|_| ())
            .map_err(api_err)
    }

    pub async fn remove_volume(&self, name: &str) -> Result<(), DockerError> {
        self.client()?
            .remove_volume(name, None::<qp::RemoveVolumeOptions>)
            .await
            .map_err(api_err)
    }

    pub async fn list_networks(&self) -> Result<Vec<NetworkRow>, DockerError> {
        let items = self
            .client()?
            .list_networks(None::<qp::ListNetworksOptions>)
            .await
            .map_err(api_err)?;
        // `/networks` 列表接口不带容器挂载，单独取一次容器列表；取不到时保持 None（未知），
        // 页面必须显示「未知」而不是 0。
        let attachments = self.network_attachments().await.ok();
        Ok(items
            .into_iter()
            .map(|n| {
                let id = n.id.unwrap_or_default();
                let name = n.name.unwrap_or_default();
                let (ipam_driver, subnets, gateways) = match n.ipam.as_ref() {
                    Some(ipam) => {
                        let mut subnets = Vec::new();
                        let mut gateways = Vec::new();
                        if let Some(configs) = ipam.config.as_ref() {
                            for c in configs {
                                if let Some(s) = c.subnet.as_ref().filter(|s| !s.is_empty()) {
                                    subnets.push(s.clone());
                                }
                                if let Some(g) = c.gateway.as_ref().filter(|g| !g.is_empty()) {
                                    gateways.push(g.clone());
                                }
                            }
                        }
                        (ipam.driver.clone(), Some(subnets), Some(gateways))
                    }
                    None => (None, None, None),
                };
                let containers = attachments.as_ref().map(|map| {
                    map.get(&name)
                        .or_else(|| map.get(&id))
                        .cloned()
                        .unwrap_or_default()
                });
                NetworkRow {
                    id,
                    name,
                    driver: n.driver.unwrap_or_default(),
                    scope: n.scope.unwrap_or_default(),
                    ipam_driver,
                    subnets,
                    gateways,
                    internal: n.internal,
                    attachable: n.attachable,
                    containers,
                }
            })
            .collect())
    }

    async fn network_attachments(
        &self,
    ) -> Result<HashMap<String, Vec<NetworkAttachment>>, DockerError> {
        let items = self
            .client()?
            .list_containers(Some(qp::ListContainersOptions {
                all: true,
                ..Default::default()
            }))
            .await
            .map_err(api_err)?;
        let mut out: HashMap<String, Vec<NetworkAttachment>> = HashMap::new();
        for c in items {
            let cname = c
                .names
                .and_then(|names| names.into_iter().next())
                .map(|n| n.trim_start_matches('/').to_string())
                .unwrap_or_else(|| {
                    c.id.as_deref()
                        .map(skiff_model::short_id)
                        .unwrap_or_else(|| "unknown".into())
                });
            if let Some(networks) = c.network_settings.and_then(|s| s.networks) {
                for (net, ep) in networks {
                    out.entry(net).or_default().push(NetworkAttachment {
                        container: cname.clone(),
                        ipv4: ep.ip_address.filter(|s| !s.is_empty()),
                        ipv6: ep.global_ipv6_address.filter(|s| !s.is_empty()),
                        mac: ep.mac_address.filter(|s| !s.is_empty()),
                    });
                }
            }
        }
        for list in out.values_mut() {
            list.sort_by(|a, b| a.container.cmp(&b.container));
        }
        Ok(out)
    }

    /// MVP 只允许默认 `bridge` 网络（§6.4.3）。
    pub async fn create_network(&self, name: &str) -> Result<NetworkCreateResponse, DockerError> {
        self.create_network_with_ipam(name, None, None).await
    }

    /// 创建 bridge 网络，可指定子网与动态分配段。
    ///
    /// `ip_range` 用于把 Docker 的动态分配限制在一段内，给内核的静态地址
    /// 留出其余地址；`subnet` 为空时交给 Docker 自动选择。
    pub async fn create_network_with_ipam(
        &self,
        name: &str,
        subnet: Option<&str>,
        ip_range: Option<&str>,
    ) -> Result<NetworkCreateResponse, DockerError> {
        let ipam = if subnet.is_some() || ip_range.is_some() {
            Some(bollard::models::Ipam {
                driver: Some("default".to_string()),
                config: Some(vec![bollard::models::IpamConfig {
                    subnet: subnet.map(str::to_string),
                    ip_range: ip_range.map(str::to_string),
                    gateway: None,
                    auxiliary_addresses: None,
                }]),
                options: None,
            })
        } else {
            None
        };
        self.client()?
            .create_network(NetworkCreateRequest {
                name: name.to_string(),
                driver: Some("bridge".to_string()),
                ipam,
                ..Default::default()
            })
            .await
            .map_err(api_err)
    }

    pub async fn remove_network(&self, id: &str) -> Result<(), DockerError> {
        self.client()?.remove_network(id).await.map_err(api_err)
    }

    pub async fn create_container(&self, spec: &ContainerSpec) -> Result<String, DockerError> {
        let config = build_config(spec);
        let resp: ContainerCreateResponse = self
            .client()?
            .create_container(
                Some(qp::CreateContainerOptions {
                    name: spec.name.clone().filter(|n| !n.is_empty()),
                    platform: String::new(),
                }),
                config,
            )
            .await
            .map_err(api_err)?;
        Ok(resp.id)
    }

    pub async fn remove_container(&self, id: &str, force: bool) -> Result<(), DockerError> {
        self.client()?
            .remove_container(
                id,
                Some(qp::RemoveContainerOptions {
                    v: false,
                    force,
                    link: false,
                }),
            )
            .await
            .map_err(api_err)
    }
}
