/**
 * DocXRouter 首页交互：
 *  - 模型切换（Hero 控制台 / 代码示例 / 响应示例同步）
 *  - 代码示例语言切换与复制
 *  - 移动端导航抽屉
 *  - 滚动入场与导航高亮
 * 无第三方依赖。
 */
(function () {
  "use strict";

  var MODELS = {
    "paddleocr-vl-1.8": {
      size: "0.9B",
      ver: "1.8",
      note: {
        zh: "三线表 · 编号公式 · 双栏排版",
        en: "Three-line table · numbered formulas · two-column layout",
        ja: "3本線表 · 番号付き数式 · 2段組レイアウト",
        ko: "3선 표 · 번호가 붙은 수식 · 2단 레이아웃"
      }
    },
    "paddleocr-vl": {
      size: "0.9B",
      ver: "1.6",
      note: {
        zh: "古籍生僻字 · 印章 · 图表",
        en: "Classical rare characters · seals · charts",
        ja: "古典籍の希少文字 · 印章 · グラフ",
        ko: "고전 문헌 희소 문자 · 도장 · 차트"
      }
    },
    "minicpm-ocr": {
      size: "1.3B",
      ver: "1.0",
      note: {
        zh: "拍照畸变 · 表格 · Jev 判别",
        en: "Photo distortion · tables · Jev judging",
        ja: "写真の歪み · 表 · Jev 判定",
        ko: "사진 왜곡 · 표 · Jev 판별"
      }
    },
    "glm-ocr": {
      size: "0.9B",
      ver: "1.0",
      note: {
        zh: "手写体 · 印章票据 · 多语种",
        en: "Handwriting · stamped receipts · multilingual",
        ja: "手書き · 印章付き伝票 · 多言語",
        ko: "필기체 · 도장 영수증 · 다국어"
      }
    }
  };

  /* 页面语言：zh（中文页）/ en / ja / ko */
  var htmlLang = document.documentElement.lang || "";
  var LANG = /^ja/i.test(htmlLang)
    ? "ja"
    : /^ko/i.test(htmlLang)
      ? "ko"
      : /^en/i.test(htmlLang)
        ? "en"
        : "zh";

  var STRINGS = {
    zh: { copy: "复制", copied: "已复制", manual: "请手动选择" },
    en: { copy: "Copy", copied: "Copied", manual: "Select manually" },
    ja: { copy: "コピー", copied: "コピーしました", manual: "手動で選択してください" },
    ko: { copy: "복사", copied: "복사됨", manual: "수동으로 선택하세요" }
  };

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* ------------------------------------------------------------------ */
  /* 模型状态                                                           */
  /* ------------------------------------------------------------------ */
  var modelButtons = $$("[data-model]");
  var consoleModel = $("[data-console-model]");
  var consoleSize = $("[data-console-size]");
  var consoleVer = $("[data-console-ver]");
  var consoleNote = $("[data-console-note]");

  function setModel(id) {
    var info = MODELS[id];
    if (!info) return;

    modelButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.model === id));
    });

    if (consoleModel) consoleModel.textContent = id;
    if (consoleSize) consoleSize.textContent = info.size;
    if (consoleVer) consoleVer.textContent = info.ver;
    if (consoleNote) consoleNote.textContent = info.note[LANG];

    $$("[data-snippet-model]").forEach(function (el) {
      el.textContent = id;
    });
  }

  modelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setModel(btn.dataset.model);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 代码示例：语言切换                                                 */
  /* ------------------------------------------------------------------ */
  var tabs = $$("[data-lang]");
  var panes = $$("[data-pane]");

  function setLang(lang) {
    tabs.forEach(function (tab) {
      tab.setAttribute("aria-selected", String(tab.dataset.lang === lang));
    });
    panes.forEach(function (pane) {
      pane.hidden = pane.dataset.pane !== lang;
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setLang(tab.dataset.lang);
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var index = tabs.indexOf(tab);
      var next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      setLang(next.dataset.lang);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 复制                                                               */
  /* ------------------------------------------------------------------ */
  var copyBtn = $("[data-copy]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var pane = panes.filter(function (p) {
        return !p.hidden;
      })[0];
      if (!pane) return;
      var text = pane.textContent;
      var label = $("[data-copy-label]", copyBtn);
      var s = STRINGS[LANG];
      var done = function () {
        if (label) label.textContent = s.copied;
        copyBtn.dataset.copied = "true";
        setTimeout(function () {
          if (label) label.textContent = s.copy;
          delete copyBtn.dataset.copied;
        }, 1600);
      };
      var fail = function () {
        if (label) label.textContent = s.manual;
        setTimeout(function () {
          if (label) label.textContent = s.copy;
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fail);
      } else {
        fail();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 页头与抽屉                                                         */
  /* ------------------------------------------------------------------ */
  var header = $("[data-header]");
  var drawer = $("[data-drawer]");
  var openBtn = $("[data-drawer-open]");

  function onScroll() {
    if (!header) return;
    header.dataset.scrolled = String(window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setDrawer(open) {
    if (!drawer) return;
    drawer.dataset.open = String(open);
    document.body.style.overflow = open ? "hidden" : "";
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      var first = $("[data-drawer-close]", drawer);
      if (first) first.focus();
    } else if (openBtn) {
      openBtn.focus();
    }
  }

  if (openBtn) openBtn.addEventListener("click", function () { setDrawer(true); });
  $$("[data-drawer-close]").forEach(function (el) {
    el.addEventListener("click", function () { setDrawer(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && drawer && drawer.dataset.open === "true") setDrawer(false);
  });

  /* ------------------------------------------------------------------ */
  /* 滚动入场                                                           */
  /* ------------------------------------------------------------------ */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------------------------ */
  /* 导航高亮                                                           */
  /* ------------------------------------------------------------------ */
  var navLinks = $$(".nav a");
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.length > 1 ? document.getElementById(id.slice(1)) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.setAttribute("aria-current", link.getAttribute("href") === "#" + entry.target.id ? "true" : "false");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) { spy.observe(section); });
  }
})();
