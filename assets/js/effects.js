/* 节日彩蛋
   - 数据来自 data/effects.yaml（由页面里的 JSON 脚本块传入）
   - 只在 date 当天（浏览器本地日期）、只在首页触发
   - 从 styles 里随机挑一种风格播放，播完自动停止，也可以手动关闭
   - once 为 true 时每年只播一次；系统开启「减少动态效果」时不播
   - 纯色粒子，不引入任何第三方库 */
(function () {
  'use strict';

  var dataEl = document.getElementById('cx-effects');
  var root = document.getElementById('cx-fx');
  if (!dataEl || !root) return;
  if (document.body.getAttribute('data-home') !== '1') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var items;
  try {
    items = JSON.parse(dataEl.textContent || '[]');
  } catch (e) {
    return;
  }
  if (!Array.isArray(items) || !items.length) return;

  var canvas = root.querySelector('[data-fx-canvas]');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var COLORS = ['#e2493b', '#f0cd2e', '#4aa63e', '#ec93a8', '#4f8fd8', '#ed6122', '#161513'];

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* ---------- 1. 判断今天有没有彩蛋 ---------- */
  var t = today();
  var hit = null;
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (!it || !it.enabled || String(it.date || '').slice(0, 10) !== t) continue;
    hit = it;
    break;
  }
  if (!hit) return;

  // 网址带 ?fx=1 时强制播放（调试、演示用）
  var force = /[?&]fx=1\b/.test(location.search);
  var key = 'cx-fx-' + hit.id + '-' + new Date().getFullYear();
  if (!force && hit.once !== false) {
    try {
      if (localStorage.getItem(key) === '1') return;
      localStorage.setItem(key, '1');
    } catch (e) {
      /* 写不进去就每次都播 */
    }
  }

  /* ---------- 2. 随机挑一种风格 ---------- */
  var names = Array.isArray(hit.styles) && hit.styles.length
    ? hit.styles
    : ['fireworks', 'confetti', 'snow', 'bubbles'];
  var name = names[Math.floor(Math.random() * names.length)];
  var duration = (hit.duration || 7) * 1000;
  var mobile = window.innerWidth < 760;

  var W = 0;
  var H = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }

  function pick() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  var particles = [];

  /* ---------- 3. 四种风格 ---------- */
  var STYLES = {
    // 烟花：隔一会儿在随机位置炸开一团
    fireworks: {
      init: function () {
        this.timer = 9999;
      },
      update: function (dt) {
        this.timer += dt;
        if (this.timer < 620) return;
        this.timer = 0;
        var cx = rnd(W * 0.15, W * 0.85);
        var cy = rnd(H * 0.12, H * 0.5);
        var n = mobile ? 40 : 80;
        for (var i = 0; i < n; i++) {
          var a = (Math.PI * 2 * i) / n + rnd(-0.12, 0.12);
          var v = rnd(2.5, 8);
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            g: 0.055,
            life: 1,
            decay: rnd(0.008, 0.017),
            size: rnd(6, 13),
            color: pick(),
            shape: 'dot'
          });
        }
      }
    },

    // 彩带：方块从上方飘落并翻转
    confetti: {
      init: function () {
        var n = mobile ? 110 : 240;
        for (var i = 0; i < n; i++) {
          particles.push({
            x: rnd(0, W),
            y: rnd(-H, H * 0.2),
            vx: rnd(-0.6, 0.6),
            vy: rnd(1.6, 3.6),
            g: 0.015,
            life: 1,
            decay: 0,
            size: rnd(10, 20),
            color: pick(),
            shape: 'rect',
            rot: rnd(0, 6.28),
            vr: rnd(-0.09, 0.09),
            sway: rnd(0, 6.28),
            sr: rnd(0.01, 0.03)
          });
        }
      },
      update: function () {}
    },

    // 雪花：小圆点缓缓飘落并左右摆动
    snow: {
      init: function () {
        var n = mobile ? 90 : 200;
        for (var i = 0; i < n; i++) {
          particles.push({
            x: rnd(0, W),
            y: rnd(-H * 0.2, H),
            vx: 0,
            vy: rnd(0.6, 1.5),
            g: 0,
            life: 1,
            decay: 0,
            size: rnd(6, 13),
            color: i % 3 === 0 ? '#4f8fd8' : i % 3 === 1 ? '#ec93a8' : '#161513',
            shape: 'dot',
            sway: rnd(0, 6.28),
            sr: rnd(0.006, 0.014)
          });
        }
      },
      update: function () {}
    },

    // 气泡：空心圆从下往上飘
    bubbles: {
      init: function () {
        var n = mobile ? 36 : 80;
        for (var i = 0; i < n; i++) {
          particles.push({
            x: rnd(0, W),
            y: rnd(H * 0.15, H * 1.25),
            vx: 0,
            vy: rnd(-2.3, -0.9),
            g: 0,
            life: 1,
            decay: 0,
            size: rnd(20, 60),
            color: pick(),
            shape: 'ring',
            sway: rnd(0, 6.28),
            sr: rnd(0.008, 0.018)
          });
        }
      },
      update: function () {}
    }
  };

  var style = STYLES[name] || STYLES.fireworks;

  var greetingEl = root.querySelector('[data-fx-greeting]');
  if (greetingEl) greetingEl.textContent = hit.greeting || hit.name || '';

  /* ---------- 4. 播放 ---------- */
  var raf = 0;
  var elapsed = 0;
  var last = 0;
  var stopped = false;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.g) p.vy += p.g;
      if (p.sway !== undefined) {
        p.sway += p.sr || 0;
        p.x += Math.sin(p.sway) * 0.7;
      }
      if (p.rot !== undefined) p.rot += p.vr || 0;
      if (p.decay) {
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
      }

      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, 6.2832);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, 6.2832);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (stopped) return;
    var dt = Math.min(now - last, 50);
    last = now;
    elapsed += dt;

    style.update(dt);
    draw();

    if (elapsed >= duration) {
      stop(true);
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (stopped) return;
    resize();
    style.init();
    root.hidden = false;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // 中间的大字用展示字体，等它就绪再开始（最多等 1.5 秒）
  function startWhenFontReady() {
    if (stopped) return;
    if (!document.fonts || !document.fonts.load) return start();
    var done = false;
    var go = function () {
      if (done || stopped) return;
      done = true;
      start();
    };
    setTimeout(go, 1500);
    document.fonts.load('64px "ZCOOL QingKe HuangYou"', hit.greeting || hit.name || '新年快乐').then(go, go);
  }

  function stop(fade) {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    if (fade) {
      root.classList.add('is-fading');
      setTimeout(destroy, 950);
    } else {
      destroy();
    }
  }

  function destroy() {
    root.hidden = true;
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    particles = [];
  }

  function onVisibility() {
    if (stopped) return;
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  root.querySelector('[data-fx-close]').addEventListener('click', function () {
    stop(false);
  });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);

  /* ---------- 5. 等公告弹窗关掉再放 ---------- */
  function whenNoticeDone(done) {
    var n = window.CX_NOTICE;
    if (!n || !n.pending || n.done) return done();

    var began = Date.now();
    (function check() {
      if (stopped) return;
      var modalOpen = !!document.querySelector('#cx-notice[open]');
      // 弹窗关掉了 → 放彩蛋；弹窗迟迟没出现（异常兜底）→ 也放
      if (n.done || (!modalOpen && Date.now() - began > 6000)) return done();
      // 弹窗还开着 → 一直等，不放
      setTimeout(check, 250);
    })();
  }

  setTimeout(function () {
    whenNoticeDone(startWhenFontReady);
  }, 1200);
})();
