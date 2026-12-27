/* reveal.js — scroll-triggered entrances. Each kind of content gets its own motion:
   hero rises · experience slides from the left · projects drop in from above · papers expand from the centre ·
   articles slide from the right · repos scan in · setup card boots like a terminal · link rows meet in the middle. */
(function () {
  "use strict";
  var de = document.documentElement;
  if (!de.classList.contains("js-rv")) return;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var STEP = { type: 55, scan: 35, pop: 70, drop: 90 };

  var RULES = [
    [".topbar", "rise"],
    [".hero__title", "split"],
    [".hero__bio p, .hero__meta, .hero__cta", "rise"], [".die", "expand"], [".die__b", "pop"],
    [".section__label", "label"],
    ["#experience .row", "left"], ["#experience .section__sublabel", "label"],
    ["#projects .chips", "rise"], ["#projects .project", "drop"],
    ["#research .paper", "expand"],
    ["#writing .article", "right"],
    ["#repos .section__caption", "rise"], ["#repos .repo", "scan"], ["#repo-more", "rise"],
    ["#setup .section__caption", "rise"], ["#setup .fetch", "expand"], ["#setup .fetch__line", "type"],
    ["#setup .spec", "pop"], ["#setup .focus", "rise"], ["#setup .focus__list li", "pop"],
    ["#links dt", "left"], ["#links dd", "right"],
    [".card3d__stage", "pop"], [".card3d__hint", "rise"], [".outro__k", "label"], [".outro__big", "split"], [".outro__sub", "rise"],
    [".footer", "rise"], [".art--bottom", "artup"]
  ];

  /* Scroll-position based (not IntersectionObserver, which lags ~400 ms inside embedded frames).
     Replays: an element that has fully left the screen is reset, so it animates again when it comes back —
     whether you scroll down to it or back up to it. */
  var items = [], raf = 0, hold = de.classList.contains("booting");
  document.addEventListener("bootdone", function () { hold = false; queue(); });
  setTimeout(function () { hold = false; }, 5600);
  function reset(el) {
    el.style.transition = "none"; el.style.setProperty("--d", "0ms");
    el.classList.remove("in");
    void el.offsetWidth;                       /* commit the hidden state without animating */
    el.style.transition = "";
  }
  function check() {
    raf = 0; if (hold) return;
    var vh = window.innerHeight || document.documentElement.clientHeight, show = [], i, el, r, sec, top, bottom, line;
    items = items.filter(function (e) { return e.isConnected; });
    for (i = 0; i < items.length; i++) {
      el = items[i];
      if (!el.getClientRects().length) continue;
      r = el.getBoundingClientRect(); sec = el.classList.contains("section");
      top = r.top; bottom = sec ? r.top + 40 : r.bottom;     /* a section counts by its top rule only */
      line = sec ? 0.9 : 0.96;
      if (el.classList.contains("in")) {
        if (bottom < -50 || top > vh + 50) reset(el);          /* fully off-screen: re-arm */
      } else if (top < vh * line && bottom > 0) {
        show.push([el, top, r.left]);
      }
    }
    if (!show.length) return;
    show.sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; });
    show.forEach(function (s, k) {
      var t = s[0], step = STEP[t.dataset.fx] || 80;
      if (!t.classList.contains("section")) t.style.setProperty("--d", Math.min(k, 9) * step + "ms");
      t.classList.add("in");
      if (window.fxScramble && t.matches(".section__label")) window.fxScramble(t);
    });
  }
  function queue() { if (!raf) raf = requestAnimationFrame(check); }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  setInterval(queue, 400);  /* safety net: layout shifts, async content, filters */

  function split(el) {
    var n = 0, label = el.textContent; el.setAttribute("aria-label", label);
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(" ")); return; }
            var ws = document.createElement("span"); ws.className = "w"; ws.setAttribute("aria-hidden", "true");
            Array.from(w).forEach(function (ch) { var s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--c", n++); s.textContent = ch; ws.appendChild(s); });
            frag.appendChild(ws);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
  }
  function prep(el, fx) {
    if (el.dataset.rv) return;
    if (fx === "split") split(el); el.dataset.rv = "1"; el.dataset.fx = fx; el.classList.add("rv"); items.push(el); queue();
  }
  function scan(root) {
    RULES.forEach(function (r) {
      (root ? Array.prototype.slice.call(root.querySelectorAll(r[0])).concat(root.matches && root.matches(r[0]) ? [root] : []) : $$(r[0]))
        .forEach(function (el) { prep(el, r[1]); });
    });
  }
  $$(".section").forEach(function (s) { s.dataset.rv = "1"; items.push(s); });
  scan();
  window.revealScan = scan;
  /* called by script.js when the GitHub list is (re)rendered */
  window.revealRefresh = function (root) { if (root) { Array.prototype.slice.call(root.children).forEach(function (c) { prep(c, "scan"); }); } };
})();
