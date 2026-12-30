/**
 * budding 壳页启动器（Skiff 侧静态资源，非上游产物）。
 *
 * 为什么单独一个 script：全局 CSP 是 `script-src 'self'`，不能内联；而 budding 的
 * CSS 目录靠 `document.currentScript` 推导，所以产物只能用普通 `<script src>` 加载
 * （不能内联、不能 import()）。
 *
 * 链路：GET /ui/v1/session → GET /ui/v1/routes → embed 壳页（admin + outlet），
 * 页面 schema 由服务端 UI 端点按路由下发；写操作通过事件动作回到宿主。
 * 失败显示错误而不是白屏。未认证由服务端 303 到登录页（页面请求既有行为）；
 * 运行期 401（会话过期）直接 `location.replace` 硬跳登录页，见 `showSessionExpired`。
 */
(function () {
  'use strict';

  var mount = document.getElementById('skiff-root');
  if (!mount) return;

  var prefix = mount.getAttribute('data-prefix') || '';
  var apiBase = mount.getAttribute('data-api-base') || '/ui/v1';
  // 版本化 CSS 必须显式传：budding 构建期写死的自动推导名是 `budding.css`，
  // 而入库的是带版本号的文件名。
  var cssHref = mount.getAttribute('data-budding-css') || '';
  var buddingVersion = mount.getAttribute('data-budding-version') || '';

  function showError(message) {
    mount.textContent = '';
    var box = document.createElement('main');
    box.setAttribute('data-skiff-placeholder', '');
    var title = document.createElement('h1');
    title.textContent = '页面加载失败';
    var detail = document.createElement('p');
    detail.textContent = message;
    box.appendChild(title);
    box.appendChild(detail);
    if (prefix) {
      var line = document.createElement('p');
      var link = document.createElement('a');
      link.href = prefix + '/login';
      link.textContent = '前往登录页';
      line.appendChild(link);
      box.appendChild(line);
    }
    mount.appendChild(box);
  }

  function readJson(resp) {
    return resp.json().then(
      function (body) {
        return body;
      },
      function () {
        return null;
      }
    );
  }

  // 服务端下发的 Schema 只补壳层需要的标记（弹窗内表单的提交 / 吸底行为），
  // 不再改写文本：1.9.0 起字符串里的裸 `/` 不会被当成正则字面量起始符。
  function prepareServerSchema(node) {
    if (!node || typeof node !== 'object') return node;
    if (Array.isArray(node)) {
      node.forEach(prepareServerSchema);
      return node;
    }
    if (node.type === 'button' && node.action && node.action.type === 'dialog') {
      markLayerSubmit(node);
    }
    Object.keys(node).forEach(function (key) {
      prepareServerSchema(node[key]);
    });
    return node;
  }


  // 弹窗里的表单提交要区分「弹窗」与「页面表单」：成功后前者关层、后者整页刷新。
  // 1.8.6 起提交失败不会关闭图层、字段值原样保留，壳层也不再需要保存弹窗正文副本
  // ——只给提交动作打一个 `inLayer` 标记，取代此前的弹窗注册表 + 克隆重开。
  //
  // 插槽位置：budding 1.8.3 起 dialog 的正文/底部在动作顶层 `content`
  // （写进 `props.body` 会整页 CompileError），故只认 `content`。
  function markLayerSubmit(button) {
    var slot = button.action.content || {};
    collectForms(slot.body).forEach(function (form) {
      // 弹窗内表单的主操作吸底：1.9.0 起 `actionsSticky` 是一等字段，
      // 不再用全局 CSS 命中 `.bud-layer-body .bud-form-actions`。
      form.props = form.props || {};
      if (form.props.actionsSticky === undefined) form.props.actionsSticky = true;
      var submit = form.onEvent && form.onEvent.submit && form.onEvent.submit[0];
      if (!submit) return;
      submit.props = submit.props || {};
      submit.props.inLayer = true;
    });
  }

  /// 递归收集节点树里的表单：弹窗正文可能被 card / flex 包着，只在顶层找会漏。
  function collectForms(node, out) {
    out = out || [];
    if (!node) return out;
    if (Array.isArray(node)) {
      node.forEach(function (item) {
        collectForms(item, out);
      });
      return out;
    }
    if (typeof node !== 'object') return out;
    if (node.type === 'form') out.push(node);
    Object.keys(node).forEach(function (key) {
      if (node[key] && typeof node[key] === 'object') collectForms(node[key], out);
    });
    return out;
  }


  function textLine(text) {
    return { type: 'text', props: { text: text } };
  }


  var sessionState = null;

  function errorMessage(res) {
    return res.body && res.body.error && res.body.error.message
      ? res.body.error.message
      : '服务返回状态 ' + res.status;
  }

  // ---- 宿主桥：运行时实例、确认框与轻提示 --------------------------------
  // 1.9.0 起 `embed()` resolve 出 `{ instance, unmount }`，实例本身就是宿主桥
  // （confirm / snackbar / openLayer / invokeComponent / refreshPage 都在这上面）。
  // 不再从 Vue app 的 provides 反查，也不需要 `platform.confirm` 注入。
  var runtimeRef = null;

  function buddingRuntime() {
    return runtimeRef;
  }

  /// 轻提示：运行时不可用（embed 尚未完成）时只写控制台，不阻塞页面。
  ///
  /// 写操作普遍是「提示后整页刷新」，刷新会立刻销毁提示节点，所以成功/失败
  /// 类提示同时写入 sessionStorage，由新页面消费一次（`consumeFlashToast`）。
  function toast(message, level) {
    var text = String(message === undefined || message === null ? '' : message);
    if (!text) return;
    var lv = level || 'info';
    var runtime = buddingRuntime();
    if (runtime && typeof runtime.snackbar === 'function') {
      runtime.snackbar(text, { color: lv });
    } else if (window.console && console.warn) {
      console.warn('[skiff] ' + text);
    }
    if (lv === 'success' || lv === 'warning' || lv === 'error') {
      try {
        sessionStorage.setItem('skiff.flash', JSON.stringify({ message: text, level: lv, t: Date.now() }));
      } catch (e) {
        /* 隐私模式禁用 storage 时只损失跨刷新的提示 */
      }
    }
  }

  /// 写操作成功后的内容刷新：只重取当前页面的骨架与数据，保留壳（侧栏、页签、
  /// 顶部操作区），不再整页 reload。
  ///
  /// SDK 的 `refreshPage` 递增页面版本，按当前地址重跑路由加载器（与内置
  /// `refreshPage` 动作同一条机制）；运行时不可用时才退回整页刷新。
  ///
  /// 同时清掉跨刷新提示缓存：toast 已经由运行时当场显示，缓存只服务真正的整页
  /// 加载，留着会让下一次手动刷新重播一条旧提示。
  function refreshContent() {
    var runtime = buddingRuntime();
    if (!runtime || typeof runtime.refreshPage !== 'function') {
      window.location.reload();
      return;
    }
    try {
      sessionStorage.removeItem('skiff.flash');
    } catch (e) {
      /* 隐私模式禁用 storage 时只损失提示去重 */
    }
    runtime.refreshPage();
  }

  /// 壳内跳转：优先走路由，避免整页刷新。
  ///
  /// 路由对「同 path、仅 query 不同」不会重载页面（文件目录、筛选、日志 tail），
  /// 这种地址先改写 history 再强制重取当前页；跨 path 交给运行时路由。
  function navigatePage(target) {
    var runtime = buddingRuntime();
    if (!runtime || typeof runtime.navigateTo !== 'function') {
      window.location.href = target;
      return;
    }
    var next = null;
    try {
      next = new URL(target, window.location.origin);
    } catch (e) {
      next = null;
    }
    if (next && next.pathname === window.location.pathname) {
      try {
        window.history.replaceState(null, '', target);
        refreshContent();
        return;
      } catch (e) {
        /* 地址改写失败时退回整页跳转 */
      }
    }
    runtime.navigateTo({ path: target });
  }

  /// 新页面消费一次跨刷新的提示；超过 10 秒视为过期，避免翻旧账。
  function consumeFlashToast() {
    var raw = null;
    try {
      raw = sessionStorage.getItem('skiff.flash');
      sessionStorage.removeItem('skiff.flash');
    } catch (e) {
      return;
    }
    if (!raw) return;
    try {
      var flash = JSON.parse(raw);
      if (!flash || !flash.message || Date.now() - Number(flash.t || 0) > 10000) return;
      var runtime = buddingRuntime();
      if (runtime && typeof runtime.snackbar === 'function') {
        runtime.snackbar(String(flash.message), { color: flash.level || 'info' });
      }
    } catch (e) {
      /* 损坏的缓存直接丢弃 */
    }
  }

  /// 命令式确认：直接复用 budding 运行时 `confirm`（内建图层，Esc 取消）。
  ///
  /// 自定义写操作在 JS 里需要 `Promise<boolean>`，而 Schema 动作链用内置
  /// `confirm` 动作；这里只做参数映射，不再自建图层与按钮动作。
  function hostConfirm(args) {
    var title = (args && args.title) || '确认操作';
    var content =
      args && args.content !== undefined && args.content !== null ? String(args.content) : '';
    var runtime = buddingRuntime();
    if (runtime && typeof runtime.confirm === 'function') {
      var payload = { title: title };
      if (content) payload.content = content;
      // budding 的确认层只认 color（info / warning / error），没有 level 别名。
      if (args && args.color) payload.color = args.color;
      else if (args && args.danger) payload.color = 'error';
      if (args && args.confirmText) payload.confirmText = args.confirmText;
      if (args && args.cancelText) payload.cancelText = args.cancelText;
      if (args && args.requireText) payload.requireText = args.requireText;
      return Promise.resolve(runtime.confirm(payload));
    }
    return Promise.resolve(window.confirm(content ? title + '\n\n' + content : title));
  }

  /// 配额写操作：设置 / 重新统计 / 取消，复用既有 files JSON 接口。
  function quotaWrite(args, ctx) {
    var op = args.op;
    var values = formValues(ctx);
    var path = op === 'set' ? formText(values.path).trim() : args.path;
    if (op === 'set') {
      var bytes = formText(values.max_bytes).trim();
      var files = formText(values.max_files).trim();
      if (!path || path.charAt(0) !== '/') {
        toast('请填写目录树的绝对路径。', 'warning');
        return Promise.resolve();
      }
      if (!bytes && !files) {
        toast('容量上限与文件数上限至少设置一项；如需取消请用行内「取消配额」。', 'warning');
        return Promise.resolve();
      }
      return writePost('/files/quotas/set', {
        path: path,
        max_bytes: bytes ? Number(bytes) : null,
        max_files: files ? Number(files) : null
      }, { fallbackMsg: '已保存配额：' + path });
    }
    if (op === 'scan') {
      return writePost('/files/quotas/scan', { path: path }, {
        fallbackMsg: '统计完成：' + path,
        guard: function () {
          return hostConfirm({
            title: '重新统计',
            content: '重新统计会递归扫描整棵目录树，可能耗时较久。\n\n' + path
          });
        }
      });
    }
    if (op === 'cancel') {
      return writePost('/files/quotas/cancel', { path: path }, {
        fallbackMsg: '已取消配额',
        guard: function () {
          return hostConfirm({
            title: '取消配额',
            content: '确认取消该目录的配额？\n\n' + path,
            danger: true
          });
        }
      });
    }
    toast('未知的配额操作：' + op, 'error');
    return Promise.resolve();
  }

  function formText(value) {
    return String(value === undefined || value === null ? '' : value);
  }

  function formLines(value) {
    return formText(value)
      .split(/[\n,]/)
      .map(function (s) {
        return s.trim();
      })
      .filter(function (s) {
        return s !== '';
      });
  }

  /// 容器写入口：新建与资源限制。
  ///
  /// 镜像 / 网络 / 卷的增删已改为页面 JSON 里的 `confirm` + `request` 声明，
  /// 不再经过这里——需要命令式拼 payload 的只剩容器这两个动作。
  function dockerWrite(args, ctx) {
    var values = formValues(ctx);
    var op = args.op;
    var path = '';
    var payload = {};
    if (op === 'create') {
      path = '/containers';
      payload = {
        image: formText(values.image),
        name: formText(values.name),
        ports: formText(values.ports),
        env: formText(values.env),
        binds: formText(values.binds),
        volumes: formText(values.volumes),
        restart: formText(values.restart),
        cpu_shares: formText(values.cpu_shares),
        cpu_period: formText(values.cpu_period),
        cpu_quota: formText(values.cpu_quota),
        memory_limit_mb: formText(values.memory_limit_mb),
        memory_swap_mb: formText(values.memory_swap_mb),
        pids_limit: formText(values.pids_limit),
        networks: formLines(values.networks)
      };
    } else if (op === 'limits') {
      path = '/containers/' + encodeURIComponent(args.id) + '/limits';
      payload = {
        cpu_shares: formText(values.cpu_shares),
        cpu_period: formText(values.cpu_period),
        cpu_quota: formText(values.cpu_quota),
        memory_limit_mb: formText(values.memory_limit_mb),
        memory_swap_mb: formText(values.memory_swap_mb),
        pids_limit: formText(values.pids_limit)
      };
    } else {
      toast('未知的容器操作：' + op, 'error');
      return Promise.resolve();
    }
    return submitJson(path, payload)
      .then(function (data) {
        if (op === 'create' && data.id) {
          navigatePage(prefix + '/docker/containers/' + encodeURIComponent(data.id));
          return;
        }
        closeTopLayer();
        toast('操作已完成', 'success');
        refreshContent();
      })
      .catch(function (error) {
        toast('操作失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }

  /// 站点写操作统一入口：建站、启停、默认、域名、配置、证书、备份、删除、批量。
  /// 权限、CSRF 与审计全部由 `/ui/v1` 复用既有站点命令。
  function siteWrite(args, ctx) {
    var values = formValues(ctx);
    var op = args.op;
    var id = args.id;
    var domain = args.domain || '';
    var path = '';
    var payload = {};
    if (op === 'create') {
      path = '/sites';
      payload = {
        site_type: formText(values.site_type),
        domain: formText(values.domain),
        root_dir: formText(values.root_dir),
        runtime_id: formText(values.runtime_id),
        proxy_target: formText(values.proxy_target),
        proxy_websocket: !!values.proxy_websocket,
        aliases: formLines(values.aliases),
        aliases_bulk: ''
      };
    } else if (op === 'power') {
      path = '/sites/' + encodeURIComponent(id) + '/' + args.action;
    } else if (op === 'domains') {
      path = '/sites/' + encodeURIComponent(id) + '/domains';
      payload = { action: args.action, alias: args.alias || formText(values.alias) };
    } else if (op === 'config') {
      path = '/sites/' + encodeURIComponent(id) + '/config';
      payload = { content: formText(values.content) };
    } else if (op === 'ssl') {
      path = '/sites/' + encodeURIComponent(id) + '/ssl';
      payload = {
        action: args.action,
        enabled: !!args.enabled,
        cert_pem: formText(values.cert_pem),
        key_pem: formText(values.key_pem)
      };
    } else if (op === 'policy') {
      path = '/sites/' + encodeURIComponent(id) + '/policy';
      payload = {
        rewrite: formText(values.rewrite),
        limit_rate_kbps: Number(formText(values.limit_rate_kbps) || 0)
      };
    } else if (op === 'backup') {
      path = '/sites/' + encodeURIComponent(id) + '/backups/schedule';
      payload = {
        enabled: args.enabled === undefined ? !!values.enabled : !!args.enabled,
        interval: formText(values.interval) || args.interval || 'daily',
        time: formText(values.time) || args.time || '03:00'
      };
    } else if (op === 'restore') {
      // 恢复是覆盖式动作：服务端会先预检归档、再打恢复前快照，最后解包。
      path = '/sites/' + encodeURIComponent(id) + '/backups/restore';
      payload = { archive: args.archive || '', confirm: domain };
    } else if (op === 'delete') {
      path = '/sites/' + encodeURIComponent(id) + '/delete';
      payload = { confirm: domain };
    } else if (op === 'batch') {
      path = '/sites/batch';
      payload = {
        action: args.action || formText(values.action),
        domains: formLines(values.domains)
      };
    } else {
      toast('未知的站点操作：' + op, 'error');
      return Promise.resolve();
    }
    function run() {
      return submitJson(path, payload)
        .then(function (data) {
          if (op === 'restore') {
            // 恢复是后台任务（预检 → 快照 → 解包），不等结果，也不立刻刷新列表
            // （此时新快照还没生成）；进度与结果在任务中心看。
            toast(
              (data && data.message) || '恢复已开始：进度与结果见任务中心',
              'success'
            );
            return;
          }
          if (op === 'delete') {
            toast('站点已删除', 'success');
            navigatePage(prefix + '/sites');
            return;
          }
          // 独立页 `/sites/new` 仍保留「创建后进入详情」；列表弹窗则关闭并刷新列表。
          if (op === 'create' && data.id && !args.inLayer) {
            navigatePage(prefix + '/sites/' + encodeURIComponent(data.id));
            return;
          }
          if (args.inLayer) closeTopLayer();
          var fallback = op === 'create' ? '站点已创建' : '操作已完成';
          toast((data && data.message) || fallback, 'success');
          refreshContent();
        })
        .catch(function (error) {
          formError(
            ctx,
            '操作失败：' + (error && error.message ? error.message : String(error))
          );
        });
    }
    // 破坏性动作统一二次确认；危险语义直接体现在确认框按钮上。
    var guard = Promise.resolve(true);
    if (op === 'power' && args.action === 'stop') {
      guard = hostConfirm({
        title: '停止站点',
        content: '停止后 ' + domain + ' 会立即不可访问，确认停止？',
        danger: true
      });
    } else if (op === 'ssl' && args.action === 'disable') {
      guard = hostConfirm({
        title: '关闭 HTTPS',
        content: '关闭后 ' + domain + ' 只保留 HTTP 访问，已签发的证书不会被删除。确认关闭？',
        danger: true
      });
    } else if (op === 'ssl' && args.action === 'delete_cert') {
      guard = hostConfirm({
        title: '删除站点证书',
        content: '删除后该站点的 HTTPS 将不可用，确认删除？',
        danger: true
      });
    } else if (op === 'ssl' && args.action === 'force' && args.enabled) {
      guard = hostConfirm({
        title: '开启强制 HTTPS',
        content: '开启后所有 HTTP 请求会跳转到 HTTPS，证书缺失时站点将无法访问。确认开启？'
      });
    } else if (op === 'domains' && args.action === 'remove') {
      guard = hostConfirm({
        title: '移除附加域名',
        content: '确认从 ' + domain + ' 移除附加域名 ' + (args.alias || '') + '？该域名将不再指向本站点。',
        danger: true
      });
    } else if (op === 'batch') {
      var batchAction = args.action || formText(values.action);
      if (batchAction === 'stop') {
        guard = hostConfirm({
          title: '批量停止站点',
          content: '列表中的站点将全部停止并立即不可访问，确认执行？',
          danger: true
        });
      }
    }
    return guard.then(function (ok) {
      if (!ok) return;
      return run();
    });
  }

  /// 列表行内启停：状态来自当前行，停止仍走 `siteWrite` 的危险确认。
  function siteToggle(args) {
    var running = String(args.status || '') === 'running';
    return siteWrite({
      op: 'power',
      action: running ? 'stop' : 'start',
      id: args.id,
      domain: args.domain
    });
  }

  /// 路由表由服务端 `GET /ui/v1/routes` 下发（菜单投影 + 详情/子视图隐藏路由）。
  ///
  /// 壳脚本不再维护「菜单键 → 路径 → 页面来源」的映射：那份表与内核菜单是同一份
  /// 事实，写两遍就得改两处，而且脚本这一份无法在 CI 里验证。图标字形、入口前缀、
  /// 隐藏标记、侧栏高亮落点都由服务端拼好，这里只做「取回来交给 SDK」。

  /// 壳页 Schema：后台骨架 + 路由出口。菜单与当前页都由内核路由表驱动。
  ///
  /// 主题仍由壳页内联 `<style>`（`spa.rs::theme_css`）下发：页面底色、卡片面与
  /// 深浅模式对比度都依赖 `--v-theme-*`，而 admin 的 `theme` 字段只覆盖主色与
  /// 导航 chrome；保留一处取色来源，避免两套主题算法漂移。
  /// 1.9.0 起 `className` / `brandLogo` 是根节点原生字段，不再手工补类或覆写
  /// `.bud-admin__mark` 的样式。
  function shellSchema() {
    return {
      type: 'admin',
      className: 'bud-admin--chrome',
      // `bar: false` 关掉顶部通栏；页内子视图切换由页面 schema 里的三级菜单承担，
      // 账号与退出登录已搬进「设置」页。
      props: {
        title: 'Skiff',
        brandTitle: 'Skiff',
        brandLogo: prefix + '/static/favicon.svg',
        bar: false,
        tabsMode: 'single',
        breadcrumbs: false
      },
      // 1.9.21 起 outlet 默认 keepAlive: true（切页保留实例与旧数据），后台页面需要
      // 切回即重新取数 / 重建 Schema，显式关闭以保持原有加载语义。
      content: { body: [{ type: 'outlet', props: { keepAlive: false } }] }
    };
  }

  // ---- 页面内三级菜单（L3） -------------------------------------------------
  // 菜单由 `/ui/v1/page` **直接输出成 budding 节点**（flex + link），壳脚本只做一次
  // 前插：不判断路径、不拼样式、不碰 DOM，也不覆写 history。路由变化后 SDK 重新取
  // 页面 schema，服务端按新地址给新的 subnav，菜单自然跟着走。
  function withSubnav(schema, nav) {
    if (!schema || !nav) return schema;
    schema.body = [nav].concat(Array.isArray(schema.body) ? schema.body : []);
    return schema;
  }

  /// 登出：复用 `/ui/v1/session/logout` 与页面写操作同一个 CSRF 头。
  function logout() {
    return fetch(apiBase + '/session/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      }
    }).then(function (resp) {
      if (!resp.ok) throw new Error('服务返回状态 ' + resp.status);
      window.location.href = prefix + '/login';
    });
  }

  function embed(schema, routes) {
    var options = {
      routerMode: 'history',
      routes: routes,
      documentTitle: 'Skiff · {title}',
      // 全局 context 合入每个页面根作用域，供 JSON 页面写 `${prefix}` / `${api}`：
      // 前缀只有壳页知道，Schema 里不能出现硬编码的入口段。
      context: { prefix: prefix, api: apiBase },
      platform: {
        loadJson: loadJson,
        request: apiRequest,
        upload: uploadFile
      },
      actions: {
        skiffDockerWrite: dockerWrite,
        skiffSiteWrite: siteWrite,
        skiffSiteToggle: siteToggle,
        skiffQuotaWrite: quotaWrite,
        skiffComposeAction: composeAction,
        skiffComposeEdit: composeEdit,
        skiffSettingsSave: settingsSave,
        skiffCatalogSave: catalogSave,
        skiffPluginUpload: pluginUpload,
        skiffMenuWrite: menuWrite,
        skiffUiThemeWrite: uiThemeWrite,
        skiffUiPreset: uiPresetApply,
        // 与资源动作 `skiffDockerWrite` 必须保持不同名字：同名会按对象字面量
        // 后者覆盖前者，镜像/卷/网络/容器写操作会被静默劫持到设置保存。
        skiffDockerSettingsWrite: dockerSettingsWrite,
        skiffRuntimeCreate: runtimeCreate,
        skiffRuntimeVersions: runtimeVersionsRefresh,
        skiffRuntimeImages: runtimeImagesWrite,
        skiffRuntimeAction: runtimeAction,
        skiffRuntimeProbe: runtimeProbe,
        skiffRuntimeConfig: runtimeConfigWrite,
        skiffRuntimeNode: runtimeNodeWrite,
        skiffRuntimePort: runtimePortWrite,
        skiffRuntimeFile: runtimeFileWrite,
        skiffRuntimeConfigEdit: runtimeConfigEdit,
        skiffRuntimeExt: runtimeExt,
        skiffRuntimePecl: runtimePecl,
        skiffRuntimeClone: runtimeClone,
        skiffRuntimeUnbind: runtimeUnbind,
        skiffWebEnv: webEnvAction,
        skiffWebParams: webParamsWrite,
        skiffWebLogs: webLogsLoad,
        skiffPasswordChange: passwordChange,
        skiffTotpSetup: totpSetup,
        skiffTotpEnable: totpEnable,
        skiffKeyImport: keyImport,
        skiffKeyRemove: keyRemove,
        skiffFileOpen: fileOpen,
        skiffFileDownload: fileDownload,
        skiffFileWrite: fileWrite,
        skiffFileMkdir: fileMkdir,
        skiffFileRename: fileRename,
        skiffFileRemove: fileRemove,
        skiffFileCopy: fileCopy,
        skiffFileChmod: fileChmod,
        skiffFileChown: fileChown,
        skiffFileArchive: fileArchive,
        skiffFileExtract: fileExtract,
        skiffLogSwitch: logSwitch,
        skiffLogFilter: logFilter,
        skiffReload: reloadPage,
        skiffSearch: search,
        skiffTerminalReconnect: function () {
          refreshContent();
        },
        skiffStoreInstall: storeInstall,
        skiffStoreUninstall: storeUninstall,
        skiffStoreConfirm: storeConfirm,
        skiffStoreCancel: storeCancel,
        skiffFormErrors: applyFormErrors,
        skiffPluginRpc: pluginRpcAction,
        skiffPluginView: pluginViewAction,
        skiffLogout: function () {
          return logout().catch(function (error) {
            toast('退出失败：' + (error && error.message ? error.message : String(error)), 'error');
          });
        }
      }
    };
    if (cssHref) options.css = cssHref;
    var packs = packOptions();
    if (packs) options.packs = packs;
    window.BuddingSDK.embed(mount, schema, options)
      .then(function (app) {
        runtimeRef = (app && app.instance) || null;
        consumeFlashToast();
      })
      .catch(function (error) {
        showError('初始化失败：' + (error && error.message ? error.message : String(error)));
      });
  }

  /// 登录态失效：立即硬跳独立登录页。
  ///
  /// 登录页不在 budding 路由表内，走前端路由会落到未知页；这里不做提示、不等待、
  /// 不重新 embed，直接 `location.replace`，并保留当前路径作为 `next`。
  var sessionExpiredShown = false;

  function loginUrl() {
    var next = window.location.pathname + window.location.search;
    return prefix + '/login?next=' + encodeURIComponent(next);
  }

  function showSessionExpired() {
    if (sessionExpiredShown) return;
    sessionExpiredShown = true;
    window.location.replace(loginUrl());
  }


  /// 独立 Pack：`code`（语法高亮）、`terminal`（xterm 终端）、`echarts`（图表）、
  /// `office`（docx/xlsx 预览）、`pdf`（PDF 预览）、`markdown`（GFM 译文）均由上游按需包提供。
  ///
  /// 1.9.1 修复了官方 Pack 的 `runtimeId` 导出与内联 Pack 类型路由，原先因
  /// 「检测到重复的 runtime/SDK 实例」被迫使用的 `registerPack(url)` 全量预加载
  /// 可以退回 `packs` 选项：按类型懒加载，未进入对应页面时不请求分包。
  function packUrl(name) {
    return (
      prefix +
      '/static/budding/budding-' +
      name +
      '-' +
      buddingVersion +
      '.min.js?v=' +
      buddingVersion
    );
  }

  /// 官方 Pack 的裸类型 → 渲染器类型映射；`namespace` 固定 `budding`。
  var PACK_TYPES = {
    code: 'code',
    terminal: 'terminal',
    echarts: 'chart',
    office: 'office',
    pdf: 'pdf',
    markdown: 'markdown'
  };

  function packOptions() {
    if (!buddingVersion || !window.BuddingSDK) return null;
    var packs = {};
    Object.keys(PACK_TYPES).forEach(function (name) {
      packs[name] = {
        url: packUrl(name),
        namespace: 'budding',
        types: [PACK_TYPES[name]]
      };
    });
    return packs;
  }

  /// 把当前地址拆成入口前缀之后的路径段（已解码）。
  function routeParts() {
    var path = location.pathname;
    if (path === prefix || path === prefix + '/') return [];
    if (path.indexOf(prefix + '/') !== 0) return ['__outside'];
    return path
      .slice(prefix.length + 1)
      .split('/')
      .filter(function (s) {
        return s !== '';
      })
      .map(function (s) {
        try {
          return decodeURIComponent(s);
        } catch (e) {
          return s;
        }
      });
  }


  function detailLines(title, lines) {
    return {
      type: 'card',
      props: { title: title },
      content: { body: lines.map(textLine) }
    };
  }


  // compose 项目级操作：启停/重启走逐容器分发，删除走 compose down。
  function composeAction(args) {
    var project = args.project;
    var action = args.action;
    var guard =
      action === 'down'
        ? hostConfirm({
            title: '清理 compose 项目',
            content: '确认清理项目 ' + project + '？内核托管的容器会被删除，卷默认保留。',
            danger: true
          })
        : Promise.resolve(true);
    return guard.then(function (ok) {
      if (!ok) return;
      var url =
        action === 'down'
          ? apiBase + '/compose/down'
          : apiBase + '/compose/' + encodeURIComponent(project) + '/' + action;
      var init = {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
        }
      };
      if (action === 'down') {
        init.headers['content-type'] = 'application/json';
        init.body = JSON.stringify({ project: project, remove_volumes: false });
      }
      return fetch(url, init)
        .then(function (resp) {
          return readJson(resp).then(function (body) {
            return { status: resp.status, body: body };
          });
        })
        .then(function (res) {
          if (res.status !== 200) {
            toast(errorMessage(res), 'error');
            return;
          }
          toast('项目 ' + project + ' 已' + (action === 'down' ? '清理' : '更新'), 'success');
          refreshContent();
        })
        .catch(function (error) {
          toast('操作失败：' + (error && error.message ? error.message : String(error)), 'error');
        });
    });
  }


  /// Compose 编辑/校验/部署：校验结果直接弹窗，部署后刷新项目列表。
  function composeEdit(args, ctx) {
    var values = formValues(ctx);
    var op = formText(values.action) === 'up' ? 'up' : 'validate';
    return writePost('/compose/' + op, {
      project: formText(values.project),
      compose: formText(values.compose)
    }, {
      ctx: ctx,
      onSuccess: function (data) {
        if (op === 'up') {
          var failed = data.failed || 0;
          toast(
            failed > 0
              ? '项目 ' + data.project + ' 部署完成，但有 ' + failed + ' 个服务失败。'
              : '项目 ' + data.project + ' 已部署。',
            failed > 0 ? 'warning' : 'success'
          );
          refreshContent();
          return;
        }
        toast(
          '校验通过 · 服务 ' +
            ((data.services || []).join(' → ') || '—') +
            ' · 网络 ' +
            ((data.networks || []).join('、') || '—'),
          'success'
        );
      },
      onCatch: function (error) {
        formError(ctx, (op === 'up' ? '部署失败：' : '校验失败：') + (error && error.message ? error.message : String(error)));
      }
    });
  }

  /// 搜索 / 翻页跳转：读表单 `q`（或显式 `args.q`），按 `URLSearchParams` 编码后
  /// 走 `navigatePage`（同 path 改 query 会重取当前页）。必须是宿主动作——budding 的
  /// `navigate` 读不到表单值，`link` 只改地址栏不重新取数，两者都替代不了
  /// 「换筛选条件要重新加载」。
  function search(args, ctx) {
    var q = args.q;
    if (q === undefined) q = formValues(ctx).q;
    // 分类筛选（审计 / 商店页）：未显式给 `category` 时读表单下拉，重置按钮可显式传空串清掉。
    var categoryArg = args.category;
    if (categoryArg === undefined && ctx) categoryArg = formValues(ctx).category;
    var params = new URLSearchParams();
    var text = String(q == null ? '' : q).trim();
    if (text) params.set('q', text);
    var category = String(categoryArg == null ? '' : categoryArg).trim();
    if (category) params.set('category', category);
    if (args.cursor) params.set('cursor', String(args.cursor));
    // 商店分页：只在显式给 `page` 时带上，普通查询/重置默认回到第 1 页。
    if (args.page !== undefined && args.page !== null && String(args.page) !== '') {
      params.set('page', String(args.page));
    }
    // 商店刷新：强制重拉目录快照，与关键字、分类、页码互不冲突。
    if (args.refresh) params.set('refresh', '1');
    var query = params.toString();
    navigatePage(String(args.base || location.pathname) + (query ? '?' + query : ''));
  }


  /// 菜单偏好写操作：复用 `/ui/v1/settings/menu`（同一校验与审计）。
  function menuWrite(args) {
    var action = args.action || '';
    var payload = {
      action: action,
      key: args.key || ''
    };
    return writePost('/settings/menu', payload, {
      fallbackMsg: '已保存菜单偏好',
      shellReload: true,
      guard: function () {
        if (action === 'reset') {
          return hostConfirm({
            title: '恢复默认菜单',
            content: '确认恢复默认菜单偏好？本账号的顺序、隐藏与固定将被清除。',
            danger: true
          });
        }
        return Promise.resolve(true);
      }
    });
  }

  /// Docker 设置写操作：复用 `/ui/v1/settings/docker`（同一落盘与审计）。
  function dockerSettingsWrite(args, ctx) {
    var values = formValues(ctx);
    return writePost('/settings/docker', {
      registry_mirror: formText(values.registry_mirror).trim(),
      image_prefix: formText(values.image_prefix).trim()
    }, { fallbackMsg: '已保存' });
  }

  /// 界面设置写操作：复用 `/ui/v1/settings/ui`（同一校验与审计）。
  function uiThemeWrite(args, ctx) {
    var values = formValues(ctx);
    var primary = formText(values.primary).trim();
    var menu = formText(values.menu).trim();
    var page = formText(values.page).trim();
    var menuCustom = !!values.menu_custom;
    var hex = /^#[0-9a-fA-F]{6}$/;
    var invalid = '';
    if (!hex.test(primary)) invalid = '主色';
    else if (!hex.test(page)) invalid = '页面底色';
    else if (menuCustom && !hex.test(menu)) invalid = '菜单底色';
    if (invalid) {
      formError(ctx, invalid + '必须是 #rrggbb 格式，例如 #17a98e');
      return Promise.resolve();
    }
    return writePost('/settings/ui', {
      primary: primary,
      // 关闭自定义时留空，服务端按页面底色自动推导，避免旧值在下次开启时意外复活。
      menu: menuCustom ? menu : '',
      page: page,
      menu_custom: menuCustom
    }, { ctx: ctx, fallbackMsg: '已保存配色', shellReload: true });
  }

  /// 预设方案：一次提交整套颜色；服务端仍做严格校验与对比度校正。
  function uiPresetApply(args) {
    return writePost('/settings/ui', {
      primary: formText(args.primary).trim(),
      menu: formText(args.menu).trim(),
      page: formText(args.page).trim(),
      menu_custom: !!args.menu_custom
    }, { fallbackMsg: '已应用预设配色', shellReload: true });
  }

  function runtimeNum(raw) {
    var text = formText(raw).trim();
    if (!text) return null;
    var n = parseInt(text, 10);
    return isNaN(n) ? null : n;
  }

  function runtimeCreate(args, ctx) {
    var v = formValues(ctx);
    var kind = formText(v.kind).trim();
    // 版本来源两条：清单外手填优先，其次取当前类型那一份下拉（字段名 `version_<kind>`）。
    // 每类各有一份下拉，只有当前类型那个是可见的，所以按 kind 取名即可。
    var version =
      formText(v.version_custom).trim() || formText(v['version_' + kind]).trim();
    return writePost('/runtimes', {
      kind: kind,
      version: version,
      name: formText(v.name).trim(),
      // 非 PHP 不发该字段（null = 不改动），否则会用一个与安装无关的选择
      // 去改写全局 apk 源。
      apk_mirror: kind === 'php' ? formText(v.apk_mirror).trim() : null
    }, { ctx: ctx, args: args, fallbackMsg: '安装任务已提交' });
  }

  /// 刷新镜像服务的版本清单：三类各拉一次，再刷新页面内容让新建弹窗拿到新选项。
  ///
  /// 串行而不并发：清单拉取是一条条内网请求，串行能保持提示信息与顺序可读。
  function runtimeVersionsRefresh() {
    var kinds = ['php', 'node', 'rust'];
    var ok = [];
    var missing = [];
    var failed = [];
    var chain = Promise.resolve();
    kinds.forEach(function (kind) {
      chain = chain.then(function () {
        return fetchRawJson(apiBase + '/runtimes/versions?refresh=true&kind=' + kind)
          .then(function (body) {
            var data = (body && body.data) || {};
            if (data.failed) {
              failed.push(kind + '：' + (data.error || '拉取失败'));
              return;
            }
            if (data.source === 'registry') {
              ok.push(kind + ' ' + (data.versions || []).length + ' 个版本');
              return;
            }
            // 服务端没发布该类型的清单（404）不是故障：其余类型照常刷新。
            missing.push(kind);
          })
          .catch(function (e) {
            failed.push(kind + '：' + ((e && e.message) || '刷新失败'));
          });
      });
    });
    return chain.then(function () {
      if (failed.length) {
        toast(failed[0], 'warning');
        return;
      }
      if (!ok.length) {
        toast(
          '镜像服务未发布版本清单（' + missing.join(' / ') + '），仍用内置副本 / 目录大版本',
          'warning'
        );
        return;
      }
      toast('版本清单已刷新：' + ok.join('，'), 'success');
      setTimeout(function () {
        refreshContent();
      }, 400);
    });
  }

  function runtimeImagesWrite(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/images', {
      nginx_image: formText(v.nginx_image).trim(),
      php_image: formText(v.php_image).trim()
    }, { fallbackMsg: '镜像参数已保存' });
  }

  function runtimeAction(args) {
    var op = args.op;
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/' + encodeURIComponent(op), {}, {
      fallbackMsg: '操作已完成',
      guard: function () {
        if (!args.confirm_text) return Promise.resolve(true);
        return hostConfirm({ title: '确认操作', content: String(args.confirm_text), danger: true });
      },
      onSuccess: function (data) {
        // 删除后详情页已无对应实体，留在原地只会渲染「运行环境不存在」。
        if (op === 'delete') {
          toast((data && data.message) || '运行环境已删除', 'success');
          navigatePage(prefix + '/sites/runtimes');
          return;
        }
        toast((data && data.message) || '操作已完成', 'success');
        refreshContent();
      }
    });
  }

  function runtimeProbe(args) {
    return submitJson('/runtimes/' + encodeURIComponent(args.id) + '/probe', {})
      .then(function (data) {
        toast(
          data.ok ? '实测版本：' + data.version : '探测失败：' + (data.error || '未知错误'),
          data.ok ? 'success' : 'warning'
        );
      })
      .catch(function (error) {
        toast('探测失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }

  function runtimeConfigWrite(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/config', {
      memory_limit: formText(v.memory_limit).trim(),
      upload_max_filesize: formText(v.upload_max_filesize).trim(),
      post_max_size: formText(v.post_max_size).trim(),
      max_execution_time: runtimeNum(v.max_execution_time),
      pm: formText(v.pm).trim(),
      max_children: runtimeNum(v.max_children),
      start_servers: runtimeNum(v.start_servers),
      min_spare_servers: runtimeNum(v.min_spare_servers),
      max_spare_servers: runtimeNum(v.max_spare_servers),
      max_requests: runtimeNum(v.max_requests)
    }, { ctx: ctx, fallbackMsg: 'PHP 配置已保存' });
  }

  function runtimeNodeWrite(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/node-config', {
      command: formText(v.command).trim(),
      health_path: formText(v.health_path).trim(),
      node_env: formText(v.node_env).trim(),
      env: formText(v.env)
    }, { fallbackMsg: 'Node.js 配置已保存' });
  }

  function runtimePortWrite(args, ctx) {
    var v = formValues(ctx);
    var port = runtimeNum(v.port);
    if (port === null || port < 1 || port > 65535) {
      toast('端口必须是 1–65535 之间的整数', 'warning');
      return Promise.resolve();
    }
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/port', {
      port: port,
      confirm: true
    }, {
      ctx: ctx,
      fallbackMsg: '端口已保存',
      guard: function () {
        return hostConfirm({
          title: '修改运行环境端口',
          content: '改端口会重写全部绑定站点反代并重建容器，确认继续？',
          danger: true
        });
      }
    });
  }

  function runtimeFileWrite(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/config-file', {
      key: args.key,
      content: formText(v.content)
    }, { fallbackMsg: '配置文件已保存' });
  }

  /// 打开配置文件编辑视图。`?file=` 只是查询参数，同 path 的地址变化由
  /// `navigatePage` 改写地址并重取 schema。
  function runtimeConfigEdit(args) {
    navigatePage(
      prefix +
        '/sites/runtimes/' +
        encodeURIComponent(args.id) +
        '/config?file=' +
        encodeURIComponent(args.key)
    );
  }

  function runtimeExt(args) {
    return writePost(
      '/runtimes/' +
        encodeURIComponent(args.id) +
        '/extensions/' +
        encodeURIComponent(args.key) +
        '/' +
        encodeURIComponent(args.op),
      {},
      {
        fallbackMsg: '扩展任务已提交',
        guard: function () {
          if (!args.confirm_text) return Promise.resolve(true);
          return hostConfirm({ title: '确认操作', content: String(args.confirm_text), danger: true });
        }
      }
    );
  }

  function runtimePecl(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/pecl', {
      name: formText(v.name).trim(),
      version: formText(v.version).trim()
    }, { fallbackMsg: 'PECL 安装任务已提交' });
  }

  function runtimeClone(args, ctx) {
    var v = formValues(ctx);
    return writePost('/runtimes/' + encodeURIComponent(args.id) + '/clone', {
      name: formText(v.name).trim()
    }, { fallbackMsg: '克隆任务已提交' });
  }

  function runtimeUnbind(args) {
    return writePost(
      '/runtimes/' +
        encodeURIComponent(args.id) +
        '/sites/' +
        encodeURIComponent(args.domain) +
        '/unbind',
      {},
      {
        fallbackMsg: '站点已解绑',
        guard: function () {
          return hostConfirm({
            title: '解绑站点',
            content: '解绑后站点会转为静态并停止，确认解绑 ' + args.domain + '？',
            danger: true
          });
        }
      }
    );
  }


  /// Web 服务容器动作：复用 `POST /ui/v1/runtimes/web/{op}`（同一命令层与审计）。
  function webEnvAction(args) {
    var op = args.op;
    return writePost('/runtimes/web/' + encodeURIComponent(op), { confirm: true }, {
      guard: function () {
        if (op === 'rebuild') {
          return hostConfirm({ title: '重新安装 Web 服务', content: '将重建 OpenResty 容器，期间所有站点不可访问。确认继续？', danger: true });
        }
        if (op === 'delete') {
          return hostConfirm({ title: '删除 Web 服务容器', content: '删除后所有站点立即不可访问，配置与站点目录会保留。确认删除？', danger: true });
        }
        return Promise.resolve(true);
      },
      onSuccess: function (data) {
        // 安装/重建：提交成功即刷新进入当前作业，不弹阻塞提示。
        if (op === 'install' || op === 'rebuild') { refreshContent(); return; }
        toast((data && data.message) || '操作已完成', 'success');
        refreshContent();
      }
    });
  }

  /// 性能参数保存：复用 `/ui/v1/web/params`。
  function webParamsWrite(args, ctx) {
    var values = formValues(ctx);
    var connections = runtimeNum(values.worker_connections);
    var keepalive = runtimeNum(values.keepalive_timeout);
    if (
      connections === null ||
      connections < 64 ||
      connections > 65535 ||
      keepalive === null ||
      keepalive < 0 ||
      keepalive > 3600
    ) {
      toast('worker_connections 需为 64–65535 的整数，keepalive_timeout 需为 0–3600 的整数', 'warning');
      return Promise.resolve();
    }
    var gzip = formText(values.gzip);
    return writePost('/web/params', {
      worker_processes: formText(values.worker_processes).trim(),
      worker_connections: connections,
      keepalive_timeout: keepalive,
      client_max_body_size: formText(values.client_max_body_size).trim(),
      gzip: gzip === 'true' || gzip === 'on' || values.gzip === true,
      gzip_types: formText(values.gzip_types).trim()
    }, { ctx: ctx, fallbackMsg: '性能参数已保存' });
  }

  /// 日志筛选：改写当前地址的 query 后内容刷新，不再整页跳转。
  /// 路由首屏只读一次 search，query 变化本身不会重渲染，必须配合 `refreshPage` 递增页面版本。
  function webLogsLoad(args, ctx) {
    var values = formValues(ctx);
    var qs = new URLSearchParams();
    qs.set('type', formText(values.type).trim() || 'access');
    qs.set('lines', formText(values.lines).trim() || '200');
    qs.set('level', formText(values.level).trim() || 'all');
    qs.set('auto', formText(values.auto).trim() || '0');
    if (formText(values.status).trim()) qs.set('status', formText(values.status).trim());
    if (formText(values.q).trim()) qs.set('q', formText(values.q).trim());
    var target = prefix + '/sites/web/logs?' + qs.toString();
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', target);
      refreshContent();
    } else {
      location.href = target;
    }
    return Promise.resolve();
  }

  // 面板设置保存：复用旧表单校验/落盘/审计，只把传输层换成 JSON。
  function settingsSave(args, ctx) {
    var values = null;
    try {
      values = ctx.scope.get('values');
    } catch (e) {
      values = null;
    }
    values = values || {};
    var payload = {
      listen_addr: String(values.listen_addr || ''),
      listen_port: String(values.listen_port || ''),
      entry_prefix: String(values.entry_prefix || ''),
      tls_mode: String(values.tls_mode || ''),
      tls_cert: String(values.tls_cert || ''),
      tls_key: String(values.tls_key || '')
    };
    return fetch(apiBase + '/settings/panel', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      },
      body: JSON.stringify(payload)
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status !== 200) {
          toast(errorMessage(res), 'error');
          return;
        }
        toast((res.body && res.body.data && res.body.data.message) || '已保存', 'success');
        // 监听地址 / 端口 / 入口前缀 / TLS 属于壳层参数：内容刷新拿不到新壳，
        // 必须整页重载才能让新入口生效。
        location.reload();
      })
      .catch(function (error) {
        toast('保存失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }


  /// 插件商店源：写 `[catalog]`（启用 / 渠道 / 镜像 / 公钥）。
  ///
  /// 生效需要重启（进程启动时把配置装配进目录客户端），所以保存后**不整页重载**——
  /// 重载会让人误以为「已经换源了」，这里只提示文案并留下当前表单值。
  function catalogSave(args, ctx) {
    var values = null;
    try {
      values = ctx.scope.get('values');
    } catch (e) {
      values = null;
    }
    values = values || {};
    var payload = {
      enabled: String(values.enabled) === 'true',
      channel: String(values.channel || 'stable'),
      mirrors: String(values.mirrors || ''),
      public_key: String(values.public_key || '')
    };
    return submitJson('/settings/catalog', payload)
      .then(function (data) {
        toast((data && data.message) || '已保存', 'success');
      })
      .catch(function (error) {
        toast('保存失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }

  /// 上传插件包：原生文件选择 → 一次性 POST 字节 → 验签通过后进权限确认页。
  ///
  /// 不用 budding 的 `file` 组件：它的上传通道固定指向文件管理的分片接口，
  /// 而插件包需要「选中即上传、验签后立刻给确认页」这一条更短的路径。
  /// 确认与落盘仍走 `/plugins/install/confirm` 与 `plugin.install` 作业，
  /// 上传本身不执行任何插件代码。
  function pluginUpload() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.wbpkg';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (input.parentNode) input.parentNode.removeChild(input);
      if (!file) return;
      toast('正在上传并验签 ' + file.name + '，请稍候…', 'info');
      fetch(apiBase + '/plugins/install/upload', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
          'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
        },
        body: file
      })
        .then(function (resp) {
          return readJson(resp).then(function (body) {
            return { status: resp.status, body: body };
          });
        })
        .then(function (res) {
          if (res.status !== 200 || !res.body || !res.body.data) {
            toast(errorMessage(res), 'error');
            return;
          }
          pendingInstall = res.body.data;
          pendingConfirm = pendingInstall;
          navigatePage(prefix + '/plugins/store/confirm');
        })
        .catch(function (error) {
          toast('上传失败：' + (error && error.message ? error.message : String(error)), 'error');
        });
    });
    input.click();
  }

  /// JSON 写请求的唯一通道：统一 CSRF 头、401 跳登录、错误信封解析。
  /// 两个出口只差「URL 前缀」与「响应取哪一层」，语义差异写在下面各自的包装里。
  function postJson(url, payload) {
    return fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      },
      body: JSON.stringify(payload || {})
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status === 401) {
          showSessionExpired();
          throw new Error('登录状态已失效，正在跳转到登录页。');
        }
        if (res.status !== 200) throw new Error(errorMessage(res));
        return res.body;
      });
  }

  /// `/ui/v1` 写请求：解包信封的 `data`（业务结果都在这层）。
  function submitJson(path, payload) {
    return postJson(apiBase + path, payload).then(function (body) {
      return (body && body.data) || {};
    });
  }

  /// 入口前缀内的写请求（如 exec 票据）：返回整个响应体，票根不在 `data` 里。
  function postPrefixJson(url, payload) {
    return postJson(url, payload).then(function (body) {
      return body || {};
    });
  }

  /// submitJson 通用收尾：guard → post → success handler → catch。
  /// 覆盖文件/运行环境/设置/站点等几乎所有写操作的共性模式：
  ///   - guard 提供二次确认（可选，不提供直接过）；
  ///   - 默认成功链路：closeTopLayer + toast(data.message || fallback, 'success') +
  ///     内容刷新（`refreshContent`，壳不动）；
  ///   - `opts.shellReload` 只给「改动落在壳层」的动作（菜单顺序、界面配色——
  ///     侧栏与文档级 CSS 都由壳页 HTML 下发），必须整页重载才能生效；
  ///   - 有 ctx 失败用 formError，没有 ctx 用 toast。
  /// 需要特殊处理（跳转、条件 toast、多 POST）时用 opts.onSuccess / opts.onCatch 覆盖。
  function writePost(path, payload, opts) {
    opts = opts || {};
    var ctx = opts.ctx;
    var args = opts.args;
    var guard = typeof opts.guard === 'function' ? opts.guard() : Promise.resolve(true);
    return guard.then(function (ok) {
      if (!ok) return;
      return submitJson(path, payload)
        .then(function (data) {
          if (typeof opts.onSuccess === 'function') {
            opts.onSuccess(data);
          } else {
            if (args && args.inLayer) closeTopLayer();
            toast(
              (data && data.message) || opts.fallbackMsg || '操作已完成',
              opts.successLevel || 'success'
            );
            if (opts.shellReload) {
              window.location.reload();
            } else {
              refreshContent();
            }
          }
        })
        .catch(function (error) {
          var text = (error && error.message ? error.message : String(error));
          var label = opts.failPrefix ? opts.failPrefix + text : text;
          if (typeof opts.onCatch === 'function') {
            opts.onCatch(error, label);
          } else if (ctx) {
            formError(ctx, '操作失败：' + text);
          } else {
            toast(label, 'error');
          }
        });
    });
  }

  /// 终端：每次打开/重连都走既有 `POST /{p}/containers/{id}/exec/ticket`
  /// （Admin + CSRF + `Verb::Exec` 策略），票据绑定会话与容器、单次使用。
  function loadTerminalUrl(containerId) {
    return postPrefixJson(
      prefix + '/containers/' + encodeURIComponent(containerId) + '/exec/ticket',
      {}
    ).then(function (body) {
      var ticket = body.ticket || '';
      if (!ticket) throw new Error('未拿到终端票据');
      var proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return {
        expiresIn: body.expires_in || 0,
        wsUrl:
          proto +
          '//' +
          window.location.host +
          prefix +
          '/containers/' +
          encodeURIComponent(containerId) +
          '/exec?ticket=' +
          encodeURIComponent(ticket)
      };
    });
  }

  /// 终端页：budding `terminal` 组件内联渲染（@budding/terminal Pack 自带 xterm 与样式）。
  /// `resizeFormat: 'none'`：内核 exec WS 只透传 stdin，不解析 resize JSON。
  function terminalSchema(containerId, info) {
    return {
      type: 'page',
      props: { title: '容器终端', subtitle: '复用单次票据 + 既有 exec WS 通道' },
      body: [
        {
          type: 'alert',
          props: {
            type: 'info',
            text:
              '终端在容器内启动 /bin/sh；票据绑定当前会话与容器、' +
              (info.expiresIn || 30) +
              ' 秒内有效且只用一次。断开或离开页面后请重新连接（会重新取票）。'
          }
        },
        {
          type: 'flex',
          props: { gap: 12, wrap: true, align: 'center' },
          content: {
            body: [
              {
                type: 'link',
                props: {
                  text: '返回容器详情',
                  href: prefix + '/docker/containers/' + encodeURIComponent(containerId)
                }
              },
              {
                type: 'button',
                props: { text: '重新连接（重新取票）', variant: 'tonal' },
                onEvent: {
                  click: { actions: [{ type: 'skiffTerminalReconnect' }] }
                }
              }
            ]
          }
        },
        {
          type: 'terminal',
          props: {
            wsUrl: info.wsUrl,
            height: 560,
            fontSize: 13,
            theme: 'auto',
            readOnly: false,
            reconnect: false,
            reconnectLimit: 0,
            resizeFormat: 'none',
            ariaLabel: '容器终端'
          }
        }
      ]
    };
  }

  function formValues(ctx) {
    try {
      return ctx.scope.get('values') || {};
    } catch (e) {
      return {};
    }
  }

  /// 改密：成功后轮换会话并回写新 CSRF，然后刷新页面内容让表单与状态归位。
  function passwordChange(args, ctx) {
    var values = formValues(ctx);
    return writePost('/account/password', {
      old_password: String(values.old_password || ''),
      new_password: String(values.new_password || ''),
      confirm_password: String(values.confirm_password || '')
    }, {
      onSuccess: function (data) {
        if (sessionState) sessionState.csrf_token = data.csrf_token || sessionState.csrf_token;
        toast(data.message || '口令已修改', 'success');
        refreshContent();
      },
      onCatch: function (error) {
        toast('修改失败：' + (error && error.message ? error.message : String(error)), 'error');
      }
    });
  }

  function totpSetup() {
    return writePost('/account/totp/setup', {});
  }

  function totpEnable(args, ctx) {
    var values = formValues(ctx);
    return writePost('/account/totp/enable', { code: String(values.code || '') }, {
      ctx: ctx,
      onSuccess: function (data) {
        // 备份码只显示一次：当场弹窗避免静默丢失。
        var codes = data.backup_codes || [];
        if (codes.length === 0) {
          toast(data.message || '两步验证已启用', 'success');
          refreshContent();
          return;
        }
        hostConfirm({
          title: '备份码（只显示一次，请立即保存）',
          content: codes.join('   ')
        }).then(function () {
          toast(data.message || '两步验证已启用', 'success');
          refreshContent();
        });
      }
    });
  }

  function keyImport(args, ctx) {
    var values = formValues(ctx);
    return writePost('/settings/keys', {
      public_key: String(values.public_key || ''),
      label: String(values.label || '')
    }, { fallbackMsg: '已导入公钥' });
  }

  function keyRemove(args) {
    return writePost('/settings/keys/' + encodeURIComponent(args.key_id) + '/delete', {}, {
      fallbackMsg: '已撤销该公钥',
      guard: function () {
        return hostConfirm({
          title: '撤销公钥',
          content: '撤销后该公钥签名的包将无法安装/升级，确认撤销？',
          danger: true
        });
      }
    });
  }

  // ---- 文件管理：分片上传适配器与目录动作 --------------------------------

  /// budding 的平台请求适配器：内核只在提供 `request` 时才保留 `upload`
  /// （见上游 `createPlatformAdapter`），因此这里给出与默认 fetch 同语义的最小实现：
  /// 同源 Cookie、JSON 解析、非 2xx 抛错（错误文案取信封 message）。
  // 最近一次 API 失败的信封（仅当页面显式声明 `skiffFormErrors` 时消费）。
  var lastApiError = null;

  function apiRequest(req) {
    var method = (req && req.method) || 'GET';
    var headers = {};
    var key;
    if (req && req.headers) {
      for (key in req.headers) headers[key] = req.headers[key];
    }
    if (!headers.Accept) headers.Accept = 'application/json';
    // 声明式写操作（页面 JSON 的 `request` 动作、表单 `api`）与命令式写共用一把 CSRF 头：
    // 内核所有写端点都校验 `x-csrf-token`，缺了直接 403。统一在这里补，Schema 不必
    // 自己拼 header——否则「用 budding 内置能力写页面」的第一步就得回退到手写动作。
    if (method !== 'GET' && method !== 'HEAD') {
      var hasCsrf = false;
      for (var name in headers) {
        if (name.toLowerCase() === 'x-csrf-token') hasCsrf = true;
      }
      if (!hasCsrf) headers['x-csrf-token'] = (sessionState && sessionState.csrf_token) || '';
    }
    var url = String((req && req.url) || '');
    if (req && req.params) {
      var qs = new URLSearchParams();
      Object.keys(req.params).forEach(function (k) {
        qs.append(k, String(req.params[k]));
      });
      var text = qs.toString();
      if (text) url += (url.indexOf('?') >= 0 ? '&' : '?') + text;
    }
    var opts = { method: method, credentials: 'same-origin', headers: headers };
    if (req && req.signal) opts.signal = req.signal;
    if (req && req.data !== undefined && req.data !== null) {
      if (typeof FormData !== 'undefined' && req.data instanceof FormData) {
        opts.body = req.data;
      } else {
        headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(req.data);
      }
    }
    return fetch(url, opts).then(function (resp) {
      return readJson(resp).then(function (body) {
        if (resp.status === 401) showSessionExpired();
        if (!resp.ok) {
          var message =
            body && body.error && body.error.message
              ? body.error.message
              : '服务返回状态 ' + resp.status;
          var error = new Error(message);
          error.status = resp.status;
          error.body = body;
          lastApiError = {
            field:
              body && body.error && typeof body.error.field === 'string'
                ? body.error.field
                : '',
            message: message,
            status: resp.status
          };
          throw error;
        }
        return body;
      });
    });
  }

  /// 可选的表单字段错误回填：页面在 `form.props.onError` 里声明
  /// `{"type":"skiffFormErrors","props":{"form":"<表单 id>"}}` 时才生效。
  /// 不声明则保持默认行为（表单自己用服务端文案提示）；没有 `field` 的失败也静默返回。
  function applyFormErrors(args) {
    var failure = lastApiError;
    lastApiError = null;
    if (!failure || !failure.field || !failure.message) return;
    var formId = args && args.form;
    if (!formId) return;
    var runtime = buddingRuntime();
    if (!runtime || typeof runtime.invokeComponent !== 'function') return;
    var errors = {};
    errors[failure.field] = failure.message;
    try {
      runtime.invokeComponent(formId, 'setErrors', {
        errors: errors,
        focus: !(args && args.focus === false)
      });
    } catch (e) {
      // 表单已卸载（例如弹窗已关）时忽略，避免动作链因回填失败而中断。
    }
  }

  /// 宿主上传适配器（budding `PlatformAdapter.upload`）：组件给 FormData，
  /// 这里按单片上限切片，逐片 POST 到 `/ui/v1/files/upload`（同授权、同审计），
  /// 并按字节回报进度；失败直接抛错，由组件展示重试。
  function uploadFile(req) {
    var form = req && req.body;
    var file = form && form.get ? form.get('file') : null;
    if (!file) return Promise.reject(new Error('未选择文件'));
    var dir = '';
    try {
      dir = new URL(String(req.url || ''), window.location.origin).searchParams.get('dir') || '';
    } catch (e) {
      dir = '';
    }
    if (!dir) return Promise.reject(new Error('缺少上传目标目录'));
    var target = dir.replace(/\/+$/, '') + '/' + file.name;
    var chunkBytes = 256 * 1024;
    var offset = 0;
    function nextChunk() {
      if (req.signal && req.signal.aborted) {
        return Promise.reject(new Error('上传已取消'));
      }
      var end = Math.min(offset + chunkBytes, file.size);
      var url =
        apiBase +
        '/files/upload?path=' +
        encodeURIComponent(target) +
        '&offset=' +
        offset;
      return fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
          'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
        },
        body: file.slice(offset, end),
        signal: req.signal
      })
        .then(function (resp) {
          return readJson(resp).then(function (body) {
            return { status: resp.status, body: body };
          });
        })
        .then(function (res) {
          if (res.status === 401) {
            showSessionExpired();
            throw new Error('登录状态已失效，正在跳转到登录页。');
          }
          if (res.status !== 200) throw new Error(errorMessage(res));
          offset = end;
          if (typeof req.onProgress === 'function') {
            req.onProgress({ loaded: offset, total: file.size });
          }
          if (offset < file.size) return nextChunk();
          return { data: { path: target, size: file.size, message: '已上传 ' + file.name } };
        });
    }
    return nextChunk().then(function (result) {
      toast(result.data.message, 'success');
      refreshContent();
      return result;
    });
  }

  function fileOpen(args) {
    var path = String(args.path || '');
    var isDir = args.dir === true || args.dir === 'true';
    navigatePage(
      isDir
        ? prefix + '/files?path=' + encodeURIComponent(path)
        : prefix + '/files/view?path=' + encodeURIComponent(path)
    );
  }

  function fileDownload(args) {
    if (args.dir === true || args.dir === 'true') {
      toast('目录不能下载，请先进入目录选择文件。', 'warning');
      return;
    }
    window.location.href =
      apiBase + '/files/download?path=' + encodeURIComponent(String(args.path || ''));
  }

  /// 关闭最上层弹层（确认框之外的业务弹窗用它收尾）。
  function closeTopLayer() {
    var runtime = buddingRuntime();
    if (runtime && typeof runtime.closeLayer === 'function') runtime.closeLayer();
  }

  /// 单段文件名校验：不允许分隔符，避免「名字」变成跨目录移动。
  function validEntryName(name) {
    return !!name && name !== '.' && name !== '..' && !/[\\/]/.test(name);
  }

  function fileMkdir(args, ctx) {
    var values = formValues(ctx);
    var name = String(values.name || '').trim();
    if (!validEntryName(name)) {
      formError(ctx, '目录名不能为空，也不能包含 / 或 \\', 'name');
      return Promise.resolve();
    }
    var base = String(args.dir || '').replace(/\/+$/, '');
    return writePost('/files/mkdir', { path: base + '/' + name }, {
      ctx: ctx,
      args: args,
      fallbackMsg: '目录已创建'
    });
  }

  /// `POST /ui/v1/files/write`：带 `path` 时覆盖保存，否则按 `dir` + 文件名新建。
  function fileWrite(args, ctx) {
    var values = formValues(ctx);
    var target = String(args.path || '').trim();
    if (!target) {
      var name = String(values.name || '').trim();
      if (!validEntryName(name)) {
        formError(ctx, '文件名不能为空，也不能包含 / 或 \\', 'name');
        return Promise.resolve();
      }
      var base = String(args.dir || '').replace(/\/+$/, '');
      target = base + '/' + name;
    }
    return writePost(
      '/files/write',
      { path: target, content: String(values.content || '') },
      {
        ctx: ctx,
        args: args,
        fallbackMsg: '已保存'
      }
    );
  }

  function fileRename(args, ctx) {
    var values = formValues(ctx);
    var current = String(args.path || '');
    var name = String(args.name || '');
    var next = String(values.name || '').trim();
    if (!validEntryName(next)) {
      formError(ctx, '新名称不能为空，也不能包含 / 或 \\', 'name');
      return Promise.resolve();
    }
    if (next === name) {
      closeTopLayer();
      return Promise.resolve();
    }
    var parent = current.replace(/[\\/][^\\/]*$/, '');
    return writePost('/files/rename', { from: current, to: parent + '/' + next }, {
      ctx: ctx,
      args: args,
      fallbackMsg: '已重命名'
    });
  }

  function fileCopy(args, ctx) {
    var values = formValues(ctx);
    var from = String(args.path || '').trim();
    var to = String(values.to || '').trim();
    if (!from || !to) {
      formError(ctx, '请填写目标路径', 'path');
      return Promise.resolve();
    }
    if (to.charAt(0) !== '/') {
      formError(ctx, '目标路径必须是绝对路径（以 / 开头）', 'path');
      return Promise.resolve();
    }
    return writePost('/files/copy', { from: from, to: to, overwrite: !!values.overwrite }, {
      ctx: ctx,
      args: args,
      onSuccess: function (data) {
        toast((data.message || '已复制') + '：' + (data.to || to), 'success');
        refreshContent();
      }
    });
  }

  function fileChmod(args, ctx) {
    var values = formValues(ctx);
    var path = String(args.path || '');
    var mode = String(values.mode || '').trim();
    if (!mode) {
      formError(ctx, '请填写八进制权限（如 755）', 'mode');
      return Promise.resolve();
    }
    if (!MODE_RULE.pattern || !new RegExp(MODE_RULE.pattern).test(mode)) {
      formError(ctx, '权限必须是八进制（如 755 或 0755）', 'mode');
      return Promise.resolve();
    }
    return writePost('/files/chmod', { path: path, mode: mode }, {
      ctx: ctx,
      args: args,
      onSuccess: function (data) {
        toast('权限已修改为 ' + (data.mode !== undefined ? data.mode.toString(8) : mode), 'success');
        refreshContent();
      }
    });
  }

  function fileChown(args, ctx) {
    var values = formValues(ctx);
    var path = String(args.path || '');
    var uidRaw = String(values.uid === undefined || values.uid === null ? '' : values.uid).trim();
    var gidRaw = String(values.gid === undefined || values.gid === null ? '' : values.gid).trim();
    if (!uidRaw || !gidRaw) {
      formError(ctx, '请同时填写 uid 与 gid', 'uid');
      return Promise.resolve();
    }
    if (!/^[0-9]+$/.test(uidRaw) || !/^[0-9]+$/.test(gidRaw)) {
      formError(ctx, 'uid 与 gid 必须是非负整数', 'uid');
      return Promise.resolve();
    }
    var uid = Number(uidRaw);
    var gid = Number(gidRaw);
    if (uid > 4294967295 || gid > 4294967295) {
      formError(ctx, 'uid 与 gid 不能超过 4294967295', 'uid');
      return Promise.resolve();
    }
    // 后端 DTO 是 u32；这里必须发数字，字符串会 422。
    return writePost('/files/chown', { path: path, uid: uid, gid: gid }, {
      ctx: ctx,
      args: args,
      onSuccess: function (data) {
        toast(data.message || '属主已修改', data.root_owned ? 'warning' : 'success');
        refreshContent();
      }
    });
  }

  function fileArchive(args, ctx) {
    var values = formValues(ctx);
    var source = String(args.path || '').trim();
    var dest = String(values.dest || '').trim();
    var format = String(values.format || 'tar.gz').trim();
    if (!dest) {
      formError(ctx, '请填写压缩包路径', 'path');
      return Promise.resolve();
    }
    if (dest.charAt(0) !== '/') {
      formError(ctx, '压缩包路径必须是绝对路径（以 / 开头）', 'path');
      return Promise.resolve();
    }
    return writePost(
      '/files/archive',
      { sources: [source], dest: dest, format: format, overwrite: !!values.overwrite },
      {
        ctx: ctx,
        args: args,
        onSuccess: function (data) {
          toast('已创建压缩包 ' + (data.path || dest), 'success');
          refreshContent();
        }
      }
    );
  }

  function fileExtract(args, ctx) {
    var values = formValues(ctx);
    var archive = String(args.path || '').trim();
    var dest = String(values.dest || '').trim();
    if (!dest) {
      formError(ctx, '请填写解压目标目录', 'to');
      return Promise.resolve();
    }
    if (dest.charAt(0) !== '/') {
      formError(ctx, '目标目录必须是绝对路径（以 / 开头）', 'to');
      return Promise.resolve();
    }
    return writePost(
      '/files/extract',
      { archive: archive, dest: dest, overwrite: !!values.overwrite },
      {
        ctx: ctx,
        args: args,
        onSuccess: function (data) {
          var skipped = (data.skipped_symlinks || 0) + (data.skipped_special || 0);
          toast(
            '已解压 ' + (data.files || 0) + ' 个文件' + (skipped > 0 ? '，跳过 ' + skipped + ' 个特殊条目' : ''),
            skipped > 0 ? 'warning' : 'success'
          );
          refreshContent();
        }
      }
    );
  }

  function fileRemove(args) {
    var name = String(args.name || '');
    var path = String(args.path || '');
    return writePost('/files/delete', { path: path }, {
      args: args,
      guard: function () {
        return hostConfirm({
          title: '删除文件',
          content: '确认删除 ' + name + '？删除后进入回收站，可在回收站恢复。',
          danger: true
        });
      },
      onSuccess: function (data) {
        toast(
          (data.message || '已移入回收站') +
            (data.trash_id ? '（回收站编号 ' + data.trash_id + '）' : ''),
          'success'
        );
        refreshContent();
      }
    });
  }

  function logPageUrl(id, part, tail, keyword) {
    return (
      prefix +
      '/sites/' +
      encodeURIComponent(id) +
      '/logs?stream=' +
      (part === 'error' ? 'error' : 'access') +
      '&tail=' +
      encodeURIComponent(String(tail || '200')) +
      (keyword ? '&q=' + encodeURIComponent(keyword) : '')
    );
  }

  function logSwitch(args) {
    navigatePage(
      logPageUrl(args.id, args.part, args.tail, String(args.q || ''))
    );
  }

  function logFilter(args, ctx) {
    var values = formValues(ctx);
    navigatePage(
      logPageUrl(args.id, args.part, args.tail, String(values.q || '').trim())
    );
  }

  /// 重取当前页内容（`skiffReload`）：骨架与数据都由服务端按当前地址重新产出，
  /// 壳（侧栏 / 页签）保持不动。
  function reloadPage() {
    refreshContent();
  }

  /// 提交失败就地回填：1.8.6 起失败不关图层、字段值原样保留，所以只需要把错误
  /// 写回表单——不再「关掉再重开一张带错误摘要的弹窗」（那会重建 DOM、丢滚动位置，
  /// 还得自己保存一份正文副本）。
  ///
  /// 表单实例按 budding 自己的目标解析规则取（契约 §8.3.2，与它的 `setErrors`
  /// 动作同一条），两档：
  /// 1. `ctx.extras.form`——表单族 provide 的「最近祖先表单」，动作在表单子树里时命中；
  /// 2. `ctx.extras['budding:layer-forms']`——所属图层的登记表。**弹窗页脚的提交按钮
  ///    不在表单祖先链上**（页脚与正文是两棵兄弟子树），只有登记表能找到它；
  ///    壳层的弹窗几乎都是「正文一张表单 + 页脚提交」，所以这一档才是主路径。
  /// 取不到（列表行按钮、非图层动作）就退回 toast：宁可只弹提示，也不要静默失败。
  /// `field` 给定时写成字段错误：本地校验类失败指到具体字段，比表单级摘要更好定位。
  var LAYER_FORMS_KEY = 'budding:layer-forms';

  function formOf(ctx) {
    var extras = (ctx && ctx.extras) || {};
    var direct = extras.form;
    if (direct && typeof direct.setErrors === 'function') return direct;
    var registry = extras[LAYER_FORMS_KEY];
    if (registry && typeof registry.list === 'function') {
      var forms = registry.list() || [];
      // 多张表单无法确定该回填哪一张：budding 自己会报「请用 props.form 点名」，
      // 壳层不猜，退回 toast。
      if (forms.length === 1) return forms[0];
    }
    return null;
  }

  function formError(ctx, message, field) {
    var text = String(message === undefined || message === null ? '' : message);
    var form = formOf(ctx);
    if (form && typeof form.setErrors === 'function') {
      var errors = {};
      errors[field || '__form__'] = text;
      form.setErrors(errors);
      if (typeof form.focusFirstError === 'function') form.focusFirstError();
      return;
    }
    toast(text, 'error');
  }

  var MODE_RULE = { pattern: '^0?[0-7]{3,4}$', messages: { pattern: '请输入八进制权限，如 755' } };




  // 商店：目录只读快照 + 插件安装（下载验签后二次确认）。
  var pendingInstall = null;
  /// 暂存的安装确认页数据；确认路由按它渲染，刷新后失效（需回商店重选）。
  var pendingConfirm = null;
  /// 当前进行中的安装（插件 id）：防止重复点击提交两个作业（第二个会被 409 拒绝）。
  var storeBusy = '';
  /// 安装代次：取消时递增，让仍在轮询的旧任务结果失效（不再跳确认页/上报成功）。
  var storeEpoch = 0;


  /// 卸载插件：确认后走既有 `POST /plugins/{id}/delete`（保留数据目录）。
  function storeUninstall(args) {
    var name = String((args && args.name) || '');
    if (!name) {
      toast('缺少插件标识，无法卸载。', 'error');
      return Promise.resolve();
    }
    return writePost(
      '/plugins/' + encodeURIComponent(name) + '/delete',
      { delete_data: false },
      {
        fallbackMsg: '插件已卸载',
        guard: function () {
          return hostConfirm({
            title: '卸载插件',
            content: '确认卸载 ' + name + '？数据目录会保留。',
            danger: true
          });
        }
      }
    );
  }

  /// 轮询插件安装作业（准备/安装两段共用）。
  /// 返回的 Promise 在 succeeded 时给出 `data.result`，失败/取消时 reject 可读原因。
  function pollPluginJob(jobId) {
    var url = apiBase + '/plugins/install/' + encodeURIComponent(jobId);
    var attempts = 0;
    return new Promise(function (resolve, reject) {
      function tick() {
        attempts += 1;
        fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { Accept: 'application/json' }
        })
          .then(function (resp) {
            return readJson(resp).then(function (body) {
              return { status: resp.status, body: body };
            });
          })
          .then(function (res) {
            if (res.status === 401) {
              showSessionExpired();
              reject(new Error('登录状态已失效，正在跳转到登录页。'));
              return;
            }
            if (res.status !== 200 || !res.body || !res.body.data) {
              reject(new Error(errorMessage(res)));
              return;
            }
            var data = res.body.data;
            if (data.status === 'succeeded') {
              resolve(data);
              return;
            }
            if (data.status === 'failed' || data.status === 'cancelled') {
              reject(new Error(data.error || (data.status === 'cancelled' ? '任务已取消' : '任务失败')));
              return;
            }
            if (attempts > 900) {
              reject(new Error('安装任务超时，请到任务中心查看进度。'));
              return;
            }
            setTimeout(tick, 800);
          })
          .catch(reject);
      }
      tick();
    });
  }

  function storeInstall(args, ctx) {
    // 行作用域在不同 budding 版本里可能给整行、也可能只给动作 props：
    // id 依次取 props / 行记录 / 行键，避免退化成 `undefined` 进 URL。
    var row = (args && (args.record || args.item || args.row)) || args || {};
    var name =
      (args && (args.name || args.id)) || row.name || row.id || '';
    var version = (args && args.version) || row.version || '';
    var installable = args && args.installable !== undefined ? args.installable : row.installable;
    if (!name || installable === false || installable === 'false') {
      toast((args && args.install_note) || row.install_note || '该条目当前不可安装', 'warning');
      return Promise.resolve();
    }
    if (storeBusy) {
      toast('已有安装任务在进行中（' + storeBusy + '），请等待完成后再试。', 'warning');
      return Promise.resolve();
    }
    storeBusy = name;
    var epoch = storeEpoch;
    toast(
      '已提交安装任务：下载并验签 ' + name + (version ? ' ' + version : '（最新版本）') + '，请稍候…',
      'info'
    );
    return fetch(apiBase + '/store/plugins/' + encodeURIComponent(name) + '/install', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      },
      body: JSON.stringify({ version: version })
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status !== 200 || !res.body || !res.body.data || !res.body.data.job_id) {
          storeBusy = '';
          toast(errorMessage(res), 'error');
          return;
        }
        return pollPluginJob(res.body.data.job_id).then(function (data) {
          storeBusy = '';
          // 等待期间用户已取消或发起了新一轮安装：丢弃这次结果，不再跳转。
          if (epoch !== storeEpoch) return;
          var confirmation = data.result && data.result.confirmation;
          if (!confirmation) {
            toast('安装准备完成但缺少确认数据，请返回插件市场重试。', 'error');
            return;
          }
          pendingInstall = confirmation;
          pendingConfirm = confirmation;
          // 运行时不可用时 `navigatePage` 自动退回整页跳转（不回商店页，避免丢掉确认数据）。
          navigatePage(prefix + '/plugins/store/confirm');
        });
      })
      .catch(function (error) {
        storeBusy = '';
        // 取消后旧任务的失败不再提示，避免打断用户的新操作。
        if (epoch !== storeEpoch) return;
        toast('安装准备失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }

  /// 取消安装确认：清掉内存里的暂存数据再回来源页。
  ///
  /// 只做路由跳转是不够的——`pendingInstall` 留着会让「返回」再次进入确认页，
  /// 提交早已过期的令牌只会得到 400。来源页按 `from` 区分：商店安装回市场，
  /// 本地上传回插件中心（上传本来就不在商店流程里）。
  function storeCancel() {
    var from = pendingInstall && pendingInstall.from;
    pendingInstall = null;
    pendingConfirm = null;
    storeBusy = '';
    storeEpoch += 1;
    navigatePage(prefix + (from === 'upload' ? '/plugins' : '/plugins/store'));
    return Promise.resolve();
  }

  function storeConfirmSchema(data) {
    // 字段缺省时按空数组处理：确认数据来自作业结果，旧版本/异常结果不应把整页打崩。
    var requires = data.requires || [];
    var egress = data.egress || [];
    var permissions = data.permissions || [];
    var resources = data.resources || [];
    var uploaded = data.from === 'upload';
    var body = [];
    body.push(
      detailLines('待安装插件', [
        '名称：' + data.name + '（' + data.id + '）',
        '版本：' + data.version + ' · API ' + data.api,
        '来源：' + (uploaded ? '本地上传' : data.channel + ' · ' + data.source),
        '签名：' + (data.signed ? '已验证' : '未验证') + ' · 公钥 ' + data.key_id,
        '宿主能力：' + (requires.length ? requires.join(', ') : '无'),
        '出网：' + (egress.length ? egress.join(', ') : '无（默认拒绝）')
      ])
    );
    body.push(
      detailLines('申请权限', permissions.length ? permissions : ['无额外动作权限'])
    );
    body.push(detailLines('对象授权', resources.length ? resources : ['无资源对象']));
    body.push({
      type: 'alert',
      props: {
        type: 'info',
        text: '确认即按上述权限安装；暂存包在安装完成或失败后都会清理。'
      }
    });
    body.push({
      type: 'flex',
      props: { gap: 8 },
      content: {
        body: [
          {
            type: 'button',
            props: { text: '确认安装', color: 'primary' },
            onEvent: { click: { actions: [{ type: 'skiffStoreConfirm' }] } }
          },
          {
            type: 'button',
            props: { text: '取消', variant: 'tonal' },
            onEvent: { click: { actions: [{ type: 'skiffStoreCancel' }] } }
          }
        ]
      }
    });
    return {
      type: 'page',
      props: {
        title: uploaded ? '确认安装 · 上传插件包' : '确认安装 · 插件市场',
        subtitle: data.name
      },
      body: body
    };
  }

  function storeConfirm() {
    if (!pendingInstall) {
      toast('待确认的安装已失效，请返回插件市场重新发起。', 'warning');
      return Promise.resolve();
    }
    if (storeBusy) {
      toast('安装任务已在进行中，请等待完成。', 'warning');
      return Promise.resolve();
    }
    var data = pendingInstall;
    storeBusy = data.name || data.id || '插件';
    var epoch = storeEpoch;
    toast('已提交安装任务，正在写入插件包…', 'info');
    return fetch(apiBase + '/plugins/install/confirm', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      },
      body: JSON.stringify({
        token: data.token,
        grant: data.permissions,
        resource: data.resources,
        extra_resource: ''
      })
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status !== 200 || !res.body || !res.body.data || !res.body.data.job_id) {
          storeBusy = '';
          var message = errorMessage(res);
          // 暂存包过期后重试没有意义：清掉内存态并回商店重新发起，避免反复 400。
          if (res.status === 400 && message.indexOf('过期') >= 0) {
            pendingInstall = null;
            pendingConfirm = null;
            toast(message, 'error');
            navigatePage(prefix + '/plugins/store');
            return;
          }
          toast(message, 'error');
          return;
        }
        return pollPluginJob(res.body.data.job_id).then(function (done) {
          storeBusy = '';
          pendingInstall = null;
          pendingConfirm = null;
          // 等待期间用户取消/离开了确认页：安装已提交无法撤回，但不强行改写地址。
          if (epoch !== storeEpoch) {
            toast('插件已在后台安装完成。', 'success');
            return;
          }
          toast('插件已安装', 'success');
          navigatePage(done.redirect_to || prefix + '/plugins');
        });
      })
      .catch(function (error) {
        storeBusy = '';
        if (epoch !== storeEpoch) return;
        toast('安装失败：' + (error && error.message ? error.message : String(error)), 'error');
      });
  }

  /// 统一的 `/ui/v1` 数据读取：401 / 非 200 / 缺 `data` 都转成可展示的错误。
  function fetchData(path) {
    return fetch(apiBase + path, {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status === 401) {
          showSessionExpired();
          throw new Error('登录状态已失效，正在跳转到登录页。');
        }
        if (res.status !== 200 || !res.body || !res.body.data) {
          throw new Error(
            res.body && res.body.error && res.body.error.message
              ? res.body.error.message
              : '服务返回状态 ' + res.status
          );
        }
        return res.body.data;
      });
  }

  /// 直接读非 `/ui/v1` 的既有 JSON 接口（如作业增量日志），不假设 `data` 信封。
  function fetchRawJson(url) {
    return fetch(url, {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    }).then(function (resp) {
      return readJson(resp).then(function (body) {
        if (resp.status === 401) {
          showSessionExpired();
          throw new Error('登录状态已失效，正在跳转到登录页。');
        }
        if (resp.status !== 200) {
          throw new Error(
            body && body.error && body.error.message
              ? body.error.message
              : '服务返回状态 ' + resp.status
          );
        }
        return body;
      });
    });
  }

  /// 未适配页面的统一占位（保留旧 SSR 入口，仅限非插件页）。
  ///
  /// `opts.headline` / `opts.subtitle` 供**真实错误**（端点 4xx/5xx、实例不存在）覆盖
  /// 默认的「该功能正在适配中」——把「运行环境不存在：none」说成「功能没做」会把
  /// 排查方向带偏。
  function notReadyPage(title, text, oldHref, oldText, opts) {
    var o = opts || {};
    var headline = o.headline || '该功能正在适配中';
    var subtitle = o.subtitle || headline;
    var body = [{ type: 'alert', props: { type: 'warning', title: headline, text: text } }];
    if (oldHref) {
      body.push({ type: 'link', props: { text: oldText || '打开旧版页面', href: prefix + oldHref } });
    }
    return { type: 'page', props: { title: title, subtitle: subtitle }, body: body };
  }

  /// 路由 Schema 加载：`skiff:page` 问服务端要取数地址，`skiff:<special>` 交壳体处理，
  /// 其它 URL 走普通 JSON 读取（静态布局资产）。
  function loadJson(url) {
    if (url === 'skiff:page') return fetchPageSchema();
    if (typeof url === 'string' && url.indexOf('skiff:') === 0) {
      return specialSchema(url.slice('skiff:'.length));
    }
    return fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(
      function (resp) {
        return readJson(resp);
      }
    );
  }

  // ---- 插件功能页：随包 Schema + RPC ----

  function pluginBase(id) {
    return prefix + '/plugins/' + encodeURIComponent(id);
  }

  /// 壳页唯一的插件动作通道：CSRF 头、权限矩阵、逐次审计都由内核裁决。
  function pluginRpcCall(id, method, params) {
    return fetch(pluginBase(id) + '/rpc', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'content-type': 'application/json',
        'x-csrf-token': (sessionState && sessionState.csrf_token) || ''
      },
      body: JSON.stringify({ method: method, params: params == null ? null : params })
    }).then(function (resp) {
      return readJson(resp).then(function (body) {
        return { status: resp.status, body: body };
      });
    })
      .then(function (res) {
        if (res.status === 401) showSessionExpired();
        if (res.status !== 200) {
          // 原始响应挂在错误上：`inspect` 结果图要显示 HTTP 状态与错误码，
          // 只有 message 的话「哪个分支被拒、拒在哪一层」看不出区别。
          var error = new Error(errorMessage(res));
          error.rpc = res;
          throw error;
        }
        return res.body ? res.body.result : null;
      });
  }

  /// 把一次 RPC 的请求与原始响应摊开给人看（插件探针工具用）。
  /// 失败分支同样渲染——「预期失败」是插件契约里的一等公民，不是异常弹窗。
  function showRpcResult(id, method, params, outcome) {
    // 请求写成两行小字而不是 code 块：这个图层的主角是响应体，请求只是「发去哪、
    // 带了什么」，用 code 会把弹窗撑高一屏，反而把 JSON 挤到折叠线以下。
    var request = [
      { type: 'text', props: { text: 'POST ' + pluginBase(id) + '/rpc', size: 'small' } },
      {
        type: 'text',
        props: {
          text: 'method = ' + method + ' · params = ' + JSON.stringify(params || {}),
          size: 'small'
        }
      }
    ];    var raw = outcome.raw || {};
    var status = outcome.ok ? 200 : raw.status || '—';
    var payload = outcome.ok
      ? outcome.result
      : raw.body || { error: { message: String(outcome.error || '') } };
    var text = '';
    try {
      text = JSON.stringify(payload, null, 2);
    } catch (e) {
      text = String(payload);
    }
    var layer = request.concat([
      {
        type: 'alert',
        props: {
          type: outcome.ok ? 'success' : 'error',
          title: 'HTTP ' + status + (outcome.ok ? ' · 成功分支' : ' · 失败分支'),
          text: outcome.ok
            ? '结果由插件原样返回，壳页未做任何改写。'
            : '错误由内核/插件原样透传；预期失败即通过。'
        }
      },
      { type: 'code', props: { modelValue: text, language: 'json' } }
    ]);
    var runtime = buddingRuntime();
    if (!runtime || typeof runtime.openLayer !== 'function') {
      toast('RPC ' + method + ' → ' + (outcome.ok ? '成功' : '失败：' + error2text(outcome.error)), outcome.ok ? 'success' : 'error');
      return;
    }
    runtime.openLayer(
      { title: 'RPC · ' + method, preset: 'sm', body: layer },
      { scope: runtime.deriveScope({}, null), node: { path: routePath(), type: 'plugin-rpc' } }
    );
  }

  function error2text(error) {
    return error && error.message ? error.message : String(error);
  }

  function pluginQuery() {
    var out = {};
    new URLSearchParams(location.search).forEach(function (value, key) {
      out[key] = value;
    });
    return out;
  }

  /// 绑定路径求值：`data.*` 取已取回的数据，`query.*` 取地址栏参数。
  function pluginGet(ctx, path) {
    var parts = String(path).split('.');
    var cur = parts[0] === 'data' ? ctx.data : parts[0] === 'query' ? ctx.query : null;
    for (var i = 1; i < parts.length && cur != null; i++) {
      cur = cur[parts[i]];
    }
    return cur;
  }

  var PLUGIN_BINDING = /^\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}$/;
  var PLUGIN_INLINE = /\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g;

  function pluginSubstitute(value, ctx) {
    var exact = PLUGIN_BINDING.exec(value);
    if (exact) {
      var bound = pluginGet(ctx, exact[1]);
      return bound == null ? null : bound;
    }
    return value.replace(PLUGIN_INLINE, function (_, path) {
      var v = pluginGet(ctx, path);
      return v == null ? '' : String(v);
    });
  }

  /// 递归解析：`when` 条件、`{{data.x}}` 绑定；不改动 budding 自己的
  /// `${row.field}` 行内插值（那是渲染期由组件处理的）。
  function pluginResolve(value, ctx) {
    if (Array.isArray(value)) {
      var arr = [];
      value.forEach(function (item) {
        var resolved = pluginResolve(item, ctx);
        if (resolved !== null && resolved !== undefined) arr.push(resolved);
      });
      return arr;
    }
    if (!value || typeof value !== 'object') return value;
    if (typeof value.when === 'string') {
      var raw = value.when.trim();
      var negate = raw.charAt(0) === '!';
      if (negate) raw = raw.slice(1).trim();
      var bound = PLUGIN_BINDING.exec(raw);
      var ok = bound ? !!pluginGet(ctx, bound[1]) : false;
      if (negate) ok = !ok;
      if (!ok) return null;
    }
    var out = {};
    Object.keys(value).forEach(function (key) {
      if (key === 'when') return;
      var v = value[key];
      if (typeof v === 'string') out[key] = pluginSubstitute(v, ctx);
      else if (v && typeof v === 'object') out[key] = pluginResolve(v, ctx);
      else out[key] = v;
    });
    return out;
  }

  /// 插件 id → 视图元数据（`/ui/v1/routes` 随路由表一起下发）。
  ///
  /// 三级菜单要按 id 找这个插件的视图清单，与路由表是同一份事实：服务端算一次
  /// （manifest 解析），前端只存起来按 id 取。
  var pluginMeta = {};

  function pluginMetaById(id) {
    return pluginMeta[id] || null;
  }

  function pluginErrorPage(id, view, error) {
    var detail = error && error.message ? error.message : String(error);
    return {
      type: 'page',
      props: { title: '插件功能页', subtitle: id + ' / ' + view },
      body: [
        {
          type: 'alert',
          props: { type: 'error', title: '插件功能页加载失败', text: detail }
        },
        { type: 'link', props: { text: '返回插件页', href: prefix + '/plugins' } }
      ]
    };
  }

  function pluginPage(id, view) {
    if (!id || !view) {
      return Promise.resolve(
        pluginErrorPage(id || '未知插件', view || '未知视图', '地址栏缺少插件 id 或视图名')
      );
    }
    return fetch(pluginBase(id) + '/schema/' + encodeURIComponent(view), {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status !== 200) {
          if (res.status === 403) throw new Error('当前角色无权访问该插件功能页');
          if (res.status === 404) {
            throw new Error('该视图没有随包 schema（插件需声明 ui/schema/<view>.json）');
          }
          throw new Error(errorMessage(res));
        }
        var doc = res.body;
        if (!doc || !doc.page) throw new Error('schema 格式不正确');
        var ctx = { data: {}, query: pluginQuery() };
        var names = Object.keys(doc.data || {});
        return Promise.all(
          names.map(function (name) {
            var decl = doc.data[name] || {};
            var params = pluginResolve(decl.params || {}, ctx);
            return pluginRpcCall(id, decl.method, params).then(function (value) {
              return [name, value];
            });
          })
        ).then(function (pairs) {
          pairs.forEach(function (pair) {
            ctx.data[pair[0]] = pair[1];
          });
          // 多视图切换由 `/ui/v1/page` 下发的三级菜单承担，页面本身不插按钮行。
          return pluginResolve(doc.page, ctx);
        });
      })
      .catch(function (error) {
        return pluginErrorPage(id, view, error);
      });
  }

  /// 页内视图切换（只允许跳到同一插件的视图）。
  /// 页内导航：`view` 之外的同级 props 与表单值都作为 query 参数。
  /// 用于「查看某 jail 的封禁」这类只读下钻；不写 URL、不跨插件。
  function pluginViewAction(args, ctx) {
    var parts = routeParts();
    var id = parts[0] === 'plugins' ? parts[1] : '';
    if (!id || !args || !args.view) return Promise.resolve();
    var params = {};
    var reserved = { view: 1, query: 1 };
    if (args.query && typeof args.query === 'object') {
      Object.keys(args.query).forEach(function (k) {
        if (!reserved[k]) params[k] = args.query[k];
      });
    }
    Object.keys(args).forEach(function (key) {
      if (!reserved[key]) params[key] = args[key];
    });
    var values = ctx ? formValues(ctx) : {};
    Object.keys(values).forEach(function (key) {
      var v = values[key];
      if (v !== null && v !== undefined && String(v).trim() !== '') params[key] = v;
    });
    var qs = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      var v = params[key];
      if (v !== null && v !== undefined && String(v).trim() !== '') qs.append(key, String(v));
    });
    var target = pluginBase(id) + '/' + encodeURIComponent(args.view);
    var text = qs.toString();
    if (text) target += '?' + text;
    navigatePage(target);
    return Promise.resolve();
  }

  /// schema 声明的写操作：表单值 + 静态 params 合并后走统一 RPC 通道。
  function pluginRpcAction(args, ctx) {
    var parts = routeParts();
    var id = parts[0] === 'plugins' ? parts[1] : '';
    if (!id) {
      toast('无法定位当前插件', 'error');
      return Promise.resolve();
    }
    var method = args && args.method;
    if (!method) {
      toast('动作缺少 method', 'error');
      return Promise.resolve();
    }
    var guard = args.confirm
      ? hostConfirm({ title: '确认操作', content: String(args.confirm), danger: true })
      : Promise.resolve(true);
    var params = {};
    if (args.params && typeof args.params === 'object') {
      Object.keys(args.params).forEach(function (k) {
        params[k] = args.params[k];
      });
    }
    // `inspect: true` 是给探针类插件（testkit）用的：只调用、不刷新、不弹 toast，
    // 把请求与原始响应摊在图层里。写操作仍走同一条 RPC 通道，只是呈现方式不同。
    var inspect = args.inspect === true || args.inspect === 'true';
    // `reload` / `view` / `label` / `inspect` 是壳层自己消费的开关，不能顺手
    // 混进 params 发给插件（插件会收到莫名其妙的多余参数）。
    var reserved = { method: 1, params: 1, confirm: 1, reload: 1, inspect: 1, view: 1, label: 1 };
    Object.keys(args).forEach(function (key) {
      if (!reserved[key]) params[key] = args[key];
    });
    // 表单字段优先于静态 params；空值等价于未填写，不随请求发送。
    var values = ctx ? formValues(ctx) : {};
    Object.keys(values).forEach(function (key) {
      var v = values[key];
      if (v !== null && v !== undefined && String(v).trim() !== '') params[key] = v;
    });
    return guard
      .then(function (ok) {
        if (!ok) return;
        if (inspect) {
          return pluginRpcCall(id, method, params).then(
            function (result) {
              showRpcResult(id, method, params, { ok: true, result: result });
            },
            function (error) {
              showRpcResult(id, method, params, { ok: false, error: error, raw: error.rpc });
            }
          );
        }
        return pluginRpcCall(id, method, params).then(function () {
          toast('操作已提交', 'success');
          refreshContent();
        });
      })
      .catch(function (error) {
        toast('操作失败：' + error2text(error), 'error');
      });
  }

  /// 当前地址相对入口前缀的路径（保留编码形式，与服务端 `/ui/v1/page` 的口径一致）。
  function routePath() {
    var path = location.pathname;
    if (prefix && path.indexOf(prefix) === 0) path = path.slice(prefix.length);
    return path || '/';
  }

  /// 页面结构去哪取，由服务端回答：壳脚本只报「当前路径 + 查询串」。
  ///
  /// 这样「哪个页面取哪个端点」「`?tab=` / `?path=` 怎么归一」不再散落在脚本里，
  /// 改取数口径只动 `handlers/ui/routes.rs`，并能用单测钉住。
  function fetchPageSchema() {
    return fetchRawJson(
      apiBase +
        '/page?path=' +
        encodeURIComponent(routePath()) +
        '&search=' +
        encodeURIComponent(location.search.replace(/^\?/, ''))
    ).then(function (body) {
      var source = (body && body.data) || {};
      // 三级菜单随页面取数一起下发（已是可渲染节点）。
      var nav = source.subnav;
      if (source.special) {
        return Promise.resolve(specialSchema(source.special)).then(function (schema) {
          return withSubnav(schema, nav);
        });
      }
      if (!source.schema_url) {
        return notReadyPage('页面不存在', '地址栏路径没有对应的前端路由，请从左侧菜单进入。');
      }
      // 端点失败（Docker 不可用 / 权限 / 实例不存在）给可读落地页，而不是空白页。
      return fetchRawJson(source.schema_url)
        .then(toPageSchema)
        .then(function (schema) {
          return withSubnav(schema, nav);
        })
        .catch(function (error) {
          return notReadyPage('页面加载失败', error2text(error), null, null, {
            headline: '数据加载失败',
            subtitle: '请检查地址是否正确，或从左侧菜单重新进入'
          });
        });
    });
  }

  /// 端点响应是 `{ data, schema }`；静态布局资产本身就是页面结构。
  function toPageSchema(body) {
    var schema = body && (body.schema || (body.type ? body : null));
    if (!schema) throw new Error('服务端未返回页面结构');
    return prepareServerSchema(schema);
  }

  /// 仍留在壳页的三种页面形态：它们的结构离不开浏览器或内存态。
  ///
  /// - `terminal`：ws 地址要按当前 origin 拼（反代后 scheme/host 只有浏览器知道）
  /// - `store-confirm`：确认内容来自上一次安装请求的内存暂存
  /// - `plugin-view`：结构随插件包 manifest 下发，壳页负责 RPC 绑定
  function specialSchema(kind) {
    var parts = routeParts();
    if (kind === 'terminal') {
      var containerId = parts[2] || '';
      return loadTerminalUrl(containerId).then(
        function (info) {
          return terminalSchema(containerId, info);
        },
        function (error) {
          return {
            type: 'page',
            props: { title: '容器终端', subtitle: '打开失败' },
            body: [
              {
                type: 'alert',
                props: { type: 'error', text: '无法打开终端：' + error2text(error) }
              },
              {
                type: 'link',
                props: {
                  text: '返回容器详情',
                  href: prefix + '/docker/containers/' + encodeURIComponent(containerId)
                }
              }
            ]
          };
        }
      );
    }
    if (kind === 'store-confirm') {
      if (!pendingConfirm) {
        return Promise.resolve({
          type: 'page',
          props: { title: '安装确认', subtitle: '安装确认已失效' },
          body: [
            {
              type: 'alert',
              props: {
                type: 'warning',
                title: '安装确认已失效',
                text: '页面刷新或超时后暂存的安装信息已清空，请回到插件市场重新选择版本。'
              }
            },
            { type: 'link', props: { text: '返回插件市场', href: prefix + '/plugins/store' } }
          ]
        });
      }
      return Promise.resolve(storeConfirmSchema(pendingConfirm));
    }
    if (kind === 'plugin-view') {
      return pluginPage(parts[1] || '', parts[2] || '');
    }
    if (kind === 'missing-path') {
      return Promise.resolve(
        notReadyPage('代码查看器', '缺少 path 参数。', '/files', '返回文件管理')
      );
    }
    return Promise.resolve(
      notReadyPage('页面不存在', '地址栏路径没有对应的前端路由，请从左侧菜单进入。')
    );
  }

  /// 浏览器前进/后退回到「同 path、仅 query 不同」的地址时，SDK 不会重载页面内容，
  /// 这里调用运行时 `refreshPage` 重建当前页（地址由浏览器管理，不再整页刷新）；
  /// 跨页前进/后退仍交给宿主路由，避免双次渲染与状态丢失。
  function watchQueryOnlyHistory() {
    var renderedPath = window.location.pathname;
    ['pushState', 'replaceState'].forEach(function (name) {
      var original = window.history[name];
      if (typeof original !== 'function') return;
      window.history[name] = function () {
        var out = original.apply(this, arguments);
        renderedPath = window.location.pathname;
        return out;
      };
    });
    window.addEventListener('popstate', function () {
      if (window.location.pathname === renderedPath) {
        refreshContent();
      } else {
        renderedPath = window.location.pathname;
      }
    });
  }

  function boot() {
    fetch(apiBase + '/session', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    })
      .then(function (resp) {
        return readJson(resp).then(function (body) {
          return { status: resp.status, body: body };
        });
      })
      .then(function (res) {
        if (res.status === 401) {
          showSessionExpired();
          return;
        }
        if (res.status !== 200 || !res.body || !res.body.data) {
          showError(
            res.body && res.body.error && res.body.error.message
              ? res.body.error.message
              : '服务返回状态 ' + res.status
          );
          return;
        }
        if (!window.BuddingSDK || typeof window.BuddingSDK.embed !== 'function') {
          showError('前端产物未加载（budding 脚本不可用）。');
          return;
        }
        sessionState = res.body.data;
        // 路由表由服务端下发：壳脚本不再从菜单自己拼路由。
        return fetchData('/routes').then(function (data) {
          (data.plugins || []).forEach(function (meta) {
            if (meta && meta.plugin_id) pluginMeta[meta.plugin_id] = meta;
          });
          embed(shellSchema(), data.routes || []);
        });
      })
      .catch(function (error) {
        showError('无法连接服务：' + (error && error.message ? error.message : String(error)));
      });
  }

  watchQueryOnlyHistory();
  boot();
})();

