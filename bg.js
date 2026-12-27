/* bg.js — layered falling binary rain (0/1). Modes: "binary" | "off". */
(function () {
  "use strict";
  var cv = document.getElementById("bg"), btn = document.getElementById("bg-toggle");
  if (!cv) return;
  var g = cv.getContext("2d"), MODES = ["binary", "off"], mode = "binary";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { var sv = localStorage.getItem("bg"); if (MODES.indexOf(sv) >= 0) mode = sv; } catch (e) {}
  var W = 0, H = 0, dpr = 1, raf = 0, last = 0, col = { ink: "#787670", acc: "#2F9E62" }, layers = [];
  var MOB = window.innerWidth < 820;
  var DEFS = [
    { fs: 11, cw: 13, v: [3, 6],   len: [8, 16],  a: 0.38, dens: 0.75, hot: 0 },
    { fs: 14, cw: 17, v: [5, 10],  len: [12, 22], a: 0.65, dens: 0.62, hot: 0.06 },
    { fs: 18, cw: 24, v: [9, 16],  len: [14, 28], a: 1.0,  dens: 0.5,  hot: 0.08 }
  ];

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(a, b, c) { var h = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791, 2654435761) >>> 0; return h ^ (h >>> 15); }
  function colors() {
    var s = getComputedStyle(document.documentElement);
    col.ink = s.getPropertyValue("--ink-2").trim() || col.ink;
    col.acc = s.getPropertyValue("--art-n").trim() || col.acc;
  }
  /* pre-rendered glyphs: far cheaper than fillText every frame */
  function sprite(ch, fs, color, glow) {
    var pad = glow ? 8 : 1, w = Math.ceil(fs * 0.75) + pad * 2, h = Math.ceil(fs * 1.3) + pad * 2;
    var c = document.createElement("canvas"); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    var x = c.getContext("2d"); x.scale(dpr, dpr);
    x.font = "500 " + fs + "px 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color;
    if (glow) { x.shadowColor = color; x.shadowBlur = 6; }
    x.fillText(ch, w / 2, h / 2);
    if (glow) x.fillText(ch, w / 2, h / 2);
    return { c: c, w: w, h: h, ox: w / 2, oy: h / 2 };
  }
  function build() {
    var r = rng(404);
    layers = DEFS.map(function (d, li) {
      var L = { d: d, rh: Math.round(d.fs * 1.25), cols: [] };
      L.sp = { ink: [sprite("0", d.fs, col.ink), sprite("1", d.fs, col.ink)], hot: [sprite("0", d.fs, col.acc), sprite("1", d.fs, col.acc)], head: [sprite("0", d.fs, col.acc, true), sprite("1", d.fs, col.acc, true)] };
      var n = Math.ceil(W / d.cw);
      for (var i = 0; i < n; i++) if (r() < d.dens * (MOB ? 0.72 : 1)) {
        L.cols.push({ x: i * d.cw + d.cw / 2, y: -r() * (H / L.rh), v: d.v[0] + r() * (d.v[1] - d.v[0]), len: d.len[0] + Math.floor(r() * (d.len[1] - d.len[0])), seed: i * 131 + li * 7919, hot: r() < d.hot });
      }
      return L;
    });
  }
  function frame(dt, t) {
    g.clearRect(0, 0, W, H);
    for (var li = 0; li < layers.length; li++) {
      var L = layers[li], d = L.d, rh = L.rh, rows = H / rh;
      for (var ci = 0; ci < L.cols.length; ci++) {
        var c = L.cols[ci];
        c.y += c.v * dt * (c.hot ? 1.35 : 1);
        if (c.y - c.len > rows) {
          c.y = -Math.random() * 12; c.v = d.v[0] + Math.random() * (d.v[1] - d.v[0]);
          c.len = d.len[0] + Math.floor(Math.random() * (d.len[1] - d.len[0])); c.hot = Math.random() < d.hot;
        }
        var head = Math.floor(c.y);
        for (var i = 0; i < c.len; i++) {
          var row = head - i, py = row * rh;
          if (py < -rh || py > H) continue;
          var hv = hash(c.seed, row, 1), key = Math.floor(t * 1.4 + (hv % 100) / 100 * 3);
          var b = hash(c.seed, row, key + 3) & 1, s, al;
          if (i === 0) { s = L.sp.head[(hash(c.seed, 0, Math.floor(t * 14)) & 1)]; al = 1; }
          else { s = (c.hot ? L.sp.hot : L.sp.ink)[b]; al = Math.pow(1 - i / c.len, 1.25) * (c.hot ? 0.95 : 0.8) * d.a; }
          g.globalAlpha = MOB ? Math.min(1, al * 1.3) : al;
          g.drawImage(s.c, c.x - s.ox, py + rh / 2 - s.oy, s.w, s.h);
        }
      }
    }
    g.globalAlpha = 1;
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function rebuild() {
    cancelAnimationFrame(raf); size(); colors();
    cv.hidden = mode === "off";
    if (mode === "off") { g.clearRect(0, 0, W, H); return; }
    build();
    if (reduce) { for (var i = 0; i < 60; i++) frame(0.2, i * 0.2); return; }
    last = performance.now();
    (function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = (now - last) / 1000; if (dt < 1 / (MOB ? 32 : 40)) return;
      last = now; frame(Math.min(dt, 0.1), now / 1000);
    })(last);
  }
  function label() {
    if (!btn) return;
    var n = mode === "binary" ? "binary rain on" : "off";
    btn.setAttribute("aria-label", "Background: " + n + ". Click to change"); btn.title = "Background: " + n;
    btn.style.opacity = mode === "off" ? 0.55 : 1;
  }
  if (btn) btn.addEventListener("click", function () {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    try { localStorage.setItem("bg", mode); } catch (e) {}
    label(); rebuild(); document.dispatchEvent(new CustomEvent("bgchange", { detail: mode === "binary" ? "binary rain" : "off" }));
  });
  var rz, lw = window.innerWidth;
  /* (MOB is fixed at load; a rotate/resize across the 820px line just rebuilds with the same settings) */
  window.addEventListener("resize", function () { if (window.innerWidth === lw && Math.abs(window.innerHeight - H) < 120) return; lw = window.innerWidth; clearTimeout(rz); rz = setTimeout(rebuild, 200); });
  new MutationObserver(rebuild).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  label(); rebuild();
})();
