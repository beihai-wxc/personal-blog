/* 公告 / 祝福弹窗
   - 数据来自 data/announcements.yaml（由页面里的 JSON 脚本块传入）
   - 只显示「已启用 + 在生效期内 + 符合显示范围」里优先级最高的一条
   - 生效期内每次打开页面都会弹出；点「下次不再弹出」之后只保留首页顶部的公告条
   - 关闭方式：按钮、点遮罩、ESC（都只是本次关闭，下次还会弹）；
     公告条点一下可以重新打开弹窗，点 × 之后不再显示 */
(function () {
  'use strict';

  var dataEl = document.getElementById('cx-announcements');
  var dialog = document.getElementById('cx-notice');
  var bar = document.getElementById('cx-notice-bar');
  if (!dataEl || !dialog || !bar) return;

  var items;
  try {
    items = JSON.parse(dataEl.textContent || '[]');
  } catch (e) {
    return;
  }
  if (!Array.isArray(items) || !items.length) return;

  var isHome = document.body.getAttribute('data-home') === '1';

  /* ---------- 公告记录页：重新开启弹窗提示 ---------- */
  var resetBtn = document.querySelector('[data-notice-reset]');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      items.forEach(function (it) {
        if (!it || !it.id) return;
        try {
          localStorage.removeItem('cx-notice-' + it.id);
          localStorage.removeItem('cx-notice-' + it.id + '-mute');
          localStorage.removeItem('cx-notice-' + it.id + '-bar');
        } catch (e) {
          /* 忽略 */
        }
      });
      resetBtn.textContent = '已重新开启，回首页即可看到弹窗';
      resetBtn.disabled = true;
    });
  }

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* ---------- 本地记录 ---------- */
  function storageKey(id, suffix) {
    return 'cx-notice-' + id + suffix;
  }

  function hasFlag(id, suffix) {
    try {
      return localStorage.getItem(storageKey(id, suffix)) === '1';
    } catch (e) {
      return false;
    }
  }

  function setFlag(id, suffix) {
    try {
      localStorage.setItem(storageKey(id, suffix), '1');
    } catch (e) {
      /* 隐私模式下可能写不进去，忽略 */
    }
  }

  /* ---------- 选出当前这条 ---------- */
  function pickActive() {
    var t = today();
    return items
      .filter(function (it) {
        if (!it || !it.enabled) return false;
        if (it.showOn === 'home' && !isHome) return false;
        var s = String(it.startAt || '').slice(0, 10);
        var e = String(it.endAt || '').slice(0, 10);
        if (s && t < s) return false;
        if (e && t > e) return false;
        return true;
      })
      .sort(function (a, b) {
        return (b.priority || 0) - (a.priority || 0);
      });
  }

  var list = pickActive();
  if (!list.length) return;
  var current = list[0];
  var dismissible = current.dismissible !== false;

  // 清掉旧版本留下的「已看过」标记（现在改成每次都弹）
  try {
    localStorage.removeItem('cx-notice-' + current.id);
  } catch (e) {
    /* 忽略 */
  }

  /* ---------- 填充内容 ---------- */
  var typeEl = dialog.querySelector('[data-notice-type]');
  var titleEl = dialog.querySelector('[data-notice-title]');
  var bodyEl = dialog.querySelector('[data-notice-body]');
  var barTypeEl = bar.querySelector('[data-notice-bar-type]');
  var barTextEl = bar.querySelector('[data-notice-bar-text]');
  var closeBtn = dialog.querySelector('[data-notice-close]');
  var muteBtn = dialog.querySelector('[data-notice-mute]');

  typeEl.textContent = current.type || '公告';
  titleEl.textContent = current.title || '';
  bodyEl.textContent = current.body || '';
  barTypeEl.textContent = current.type || '公告';
  barTextEl.textContent =
    (current.title ? current.title + '：' : '') + String(current.body || '').replace(/\s+/g, ' ');

  if (!dismissible) {
    closeBtn.hidden = true;
    muteBtn.hidden = true;
  }

  /* ---------- 顶部滑动条 ---------- */
  function showBar() {
    if (!isHome || !dismissible) return;
    bar.hidden = false;
    requestAnimationFrame(function () {
      bar.classList.add('is-on');
    });

    // 文字比容器宽时，复制一份做无缝滚动
    var track = bar.querySelector('.notice-bar-track');
    var run = bar.querySelector('.notice-bar-run');
    if (barTextEl.scrollWidth > track.clientWidth && !run.querySelector('[data-clone]')) {
      var clone = barTextEl.cloneNode(true);
      clone.setAttribute('data-clone', '1');
      clone.setAttribute('aria-hidden', 'true');
      run.appendChild(clone);
      bar.classList.add('is-marquee');
    }
  }

  function hideBar() {
    bar.classList.remove('is-on');
    setTimeout(function () {
      bar.hidden = true;
    }, 320);
  }

  /* ---------- 弹窗 ---------- */
  function open() {
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  // 展示字体：页面一加载就开始下载，弹窗打开时通常已经就绪
  var fontPromise = null;
  function preloadFont() {
    if (fontPromise || !document.fonts || !document.fonts.load) return;
    fontPromise = document.fonts.load('18px "ZCOOL QingKe HuangYou"', '新年快乐');
  }

  // 等字体就绪再开，避免先显示系统字体再跳一下（最多等 2.5 秒）
  function openWhenFontReady() {
    if (!fontPromise) return open();
    var done = false;
    var go = function () {
      if (done) return;
      done = true;
      open();
    };
    setTimeout(go, 2500);
    fontPromise.then(go, go);
  }

  function close() {
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
  }

  dialog.addEventListener('click', function (e) {
    if (e.target === dialog && dismissible) close();
  });

  // 关闭只是本次关闭，不写任何记录，下次还会弹
  dialog.addEventListener('close', function () {
    if (!barDismissed) showBar();
    if (window.CX_NOTICE) window.CX_NOTICE.done = true;
  });

  closeBtn.addEventListener('click', close);

  // 「下次不再弹出」：记下来，之后只保留首页公告条
  muteBtn.addEventListener('click', function () {
    setFlag(current.id, '-mute');
    close();
  });

  bar.querySelector('[data-notice-bar-open]').addEventListener('click', open);
  bar.querySelector('[data-notice-bar-close]').addEventListener('click', function () {
    setFlag(current.id, '-bar');
    hideBar();
  });

  /* ---------- 出现时机 ---------- */
  // 公告条被 × 关过：之后不再显示公告条，但不影响弹窗
  var barDismissed = hasFlag(current.id, '-bar');
  // 点过「下次不再弹出」：之后不再弹窗，只保留公告条
  var muted = hasFlag(current.id, '-mute');

  // 给彩蛋脚本用：有弹窗要弹时先别播，等关闭后再放
  window.CX_NOTICE = { pending: false, done: true };

  if (muted) {
    if (!barDismissed) showBar();
  } else {
    // 生效期内每次都弹
    window.CX_NOTICE = { pending: true, done: false };
    preloadFont();
    setTimeout(openWhenFontReady, Math.max(0, (current.delay || 0) * 1000));
  }

})();
