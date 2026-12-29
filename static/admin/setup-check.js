/* 线上后台还没配置登录中转时，直接在页面上说明原因和解决办法。
   判定依据：config.yml 里的 base_url 还是占位地址，且本地后端（localhost:8081）不可用。 */
(function () {
  'use strict';

  function showBanner() {
    if (document.getElementById('cx-setup-banner')) return;

    var el = document.createElement('div');
    el.id = 'cx-setup-banner';
    el.style.cssText =
      'position:fixed;left:0;right:0;top:0;z-index:99999;padding:14px 20px;' +
      'background:#f2efe8;color:#161513;border-bottom:1.5px solid #161513;' +
      'font:14px/1.6 system-ui,-apple-system,"Microsoft YaHei",sans-serif';

    var text = document.createElement('span');
    text.innerHTML =
      '<b>线上后台还没配置登录中转</b>：config.yml 里的 base_url 还是占位地址 ' +
      '<code>your-oauth-worker.workers.dev</code>，所以点「登录」会跳到一个不存在的网址。' +
      '部署 OAuth 中转后把 base_url 改成实际地址即可，步骤见 README「线上登录」。';

    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '知道了';
    close.style.cssText =
      'margin-left:16px;padding:4px 10px;border:1.5px solid #161513;background:none;' +
      'color:inherit;cursor:pointer;font:inherit';
    close.addEventListener('click', function () {
      el.remove();
    });

    el.appendChild(text);
    el.appendChild(close);
    document.body.appendChild(el);
  }

  function localBackendAlive() {
    return fetch('http://localhost:8081/api/v1', { method: 'GET' })
      .then(function () {
        return true;
      })
      .catch(function () {
        return false;
      });
  }

  fetch('config.yml', { cache: 'no-store' })
    .then(function (r) {
      return r.text();
    })
    .then(function (text) {
      if (!/base_url:\s*\S*your-oauth-worker/.test(text)) return;
      return localBackendAlive().then(function (local) {
        if (!local) showBanner();
      });
    })
    .catch(function () {});
})();
