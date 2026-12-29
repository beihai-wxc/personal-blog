/* cx的学习日常 — 交互脚本
   1. 滚动揭示动效  2. 贴纸拖拽  3. 贴纸托盘  4. 椭圆环形文字滚动
   全部功能在 prefers-reduced-motion 下自动降级。 */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    document.documentElement.classList.add("motion");
  }

  /* ---------- 1. 滚动揭示 ---------- */
  function observeReveals() {
    var targets = document.querySelectorAll(".reveal, .reveal-self");
    if (!targets.length) return;

    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("seen");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("seen");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.2 }
    );

    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 2. 贴纸拖拽 ---------- */
  function bindSticker(el) {
    if (el.dataset.bound === "1") return;
    el.dataset.bound = "1";

    var state = { x: 0, y: 0 };
    var drag = null;

    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      drag = { sx: e.clientX, sy: e.clientY, ox: state.x, oy: state.y };
      el.classList.add("held");
    });

    el.addEventListener("pointermove", function (e) {
      if (!drag) return;
      state.x = drag.ox + e.clientX - drag.sx;
      state.y = drag.oy + e.clientY - drag.sy;
      el.style.translate = state.x + "px " + state.y + "px";
    });

    var end = function () {
      drag = null;
      el.classList.remove("held");
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);

    el.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 40 : 12;
      var move = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step]
      }[e.key];
      if (!move) return;
      e.preventDefault();
      state.x += move[0];
      state.y += move[1];
      el.style.translate = state.x + "px " + state.y + "px";
    });
  }

  function bindStickers() {
    document.querySelectorAll(".sticker").forEach(bindSticker);
  }

  /* ---------- 3. 贴纸托盘 ---------- */
  function initTray() {
    var dialog = document.querySelector("[data-sticker-tray]");
    var opener = document.querySelector("[data-sticker-open]");
    var host = document.querySelector("[data-sticker-host]");
    if (!dialog || !opener || !host) return;

    opener.addEventListener("click", function () {
      if (dialog.showModal) {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    });

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog && dialog.close) dialog.close();
    });

    var closeBtn = dialog.querySelector("[data-sticker-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (dialog.close) dialog.close();
      });
    }

    dialog.addEventListener("close", function () {
      opener.focus();
    });

    dialog.querySelectorAll("[data-sticker-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-sticker-pick");
        var label = btn.getAttribute("aria-label") || "贴纸";
        var w = window.innerWidth;
        var h = window.innerHeight;
        var size = Math.min(180, w * 0.32);

        var el = document.createElement("div");
        el.className = "sticker";
        el.setAttribute("role", "img");
        el.setAttribute("aria-label", label + "贴纸，可拖动");
        el.setAttribute("tabindex", "0");
        el.style.cssText =
          "position:absolute;z-index:30;width:clamp(110px,16vw,180px);" +
          "left:" +
          (16 + Math.random() * Math.max(0, w - size - 32)) +
          "px;top:" +
          (window.scrollY + 96 + Math.random() * Math.max(0, h - size - 160)) +
          "px;--r:" +
          Math.round(Math.random() * 30 - 15) +
          "deg;--d:0ms";

        var pop = document.createElement("div");
        pop.className = "sticker-pop";
        pop.innerHTML = btn.innerHTML;
        el.appendChild(pop);
        host.appendChild(el);
        bindSticker(el);

        if (dialog.close) dialog.close();
      });
    });
  }

  /* ---------- 4. 椭圆环形文字滚动 ---------- */
  function initRing() {
    if (reduce) return;
    var paths = document.querySelectorAll(".oval-svg textPath");
    if (!paths.length) return;

    paths.forEach(function (tp) {
      var path = document.getElementById(tp.getAttribute("href").slice(1));
      if (!path || !path.getTotalLength) return;
      var total = path.getTotalLength();
      var start = performance.now();

      var tick = function (now) {
        var offset = ((now - start) / 1000) * 28;
        tp.setAttribute("startOffset", String(offset % total));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- 5. 文章页筛选（分类 / 标签 / 归档） ---------- */
  function initFilters() {
    var root = document.querySelector("[data-filter-root]");
    if (!root) return;

    var rows = Array.prototype.slice.call(document.querySelectorAll("[data-post]"));
    var groups = Array.prototype.slice.call(document.querySelectorAll("[data-month]"));
    var chips = Array.prototype.slice.call(root.querySelectorAll("[data-filter-type]"));
    var status = document.querySelector("[data-filter-status]");
    var reset = root.querySelector("[data-filter-reset]");
    var state = { cat: "", tag: "", month: "" };

    function apply() {
      var visible = 0;

      rows.forEach(function (row) {
        var cats = (row.getAttribute("data-cats") || "").split("|");
        var tags = (row.getAttribute("data-tags") || "").split("|");
        var group = row.closest("[data-month]");
        var month = group ? group.getAttribute("data-month") : "";
        var ok =
          (!state.cat || cats.indexOf(state.cat) !== -1) &&
          (!state.tag || tags.indexOf(state.tag) !== -1) &&
          (!state.month || month === state.month);
        row.hidden = !ok;
        if (ok) visible++;
      });

      groups.forEach(function (group) {
        group.hidden = !group.querySelector("[data-post]:not([hidden])");
      });

      if (status) status.textContent = "共 " + visible + " 篇";

      var empty = document.querySelector("[data-filter-empty]");
      if (empty) empty.hidden = visible > 0;

      chips.forEach(function (chip) {
        var type = chip.getAttribute("data-filter-type");
        var value = chip.getAttribute("data-filter-value");
        var active = state[type] === value;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (reset) reset.hidden = !(state.cat || state.tag || state.month);

      var params = new URLSearchParams();
      if (state.cat) params.set("cat", state.cat);
      if (state.tag) params.set("tag", state.tag);
      if (state.month) params.set("month", state.month);
      var hash = params.toString();
      if (hash) {
        history.replaceState(null, "", "#" + hash);
      } else {
        history.replaceState(null, "", location.pathname + location.search);
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function (e) {
        e.preventDefault();
        var type = chip.getAttribute("data-filter-type");
        var value = chip.getAttribute("data-filter-value");
        state[type] = state[type] === value ? "" : value;
        apply();
      });
    });

    if (reset) {
      reset.addEventListener("click", function (e) {
        e.preventDefault();
        state = { cat: "", tag: "", month: "" };
        apply();
      });
    }

    var init = new URLSearchParams(location.hash.replace(/^#/, ""));
    ["cat", "tag", "month"].forEach(function (key) {
      if (init.get(key)) state[key] = init.get(key);
    });
    apply();
  }

  /* ---------- 6. 结尾那句话的书法字体：滚到这一段才加载 ---------- */
  function initRetroFont() {
    var el = document.querySelector(".closing");
    if (!el) return;

    if (reduce || !("IntersectionObserver" in window)) {
      el.classList.add("font-on");
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          el.classList.add("font-on");
          io.disconnect();
        });
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
  }

  function init() {
    observeReveals();
    bindStickers();
    initTray();
    initRing();
    initFilters();
    initRetroFont();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
