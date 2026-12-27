/* card.js — a thin black "business card" at the very end of the page that turns freely in every direction, like a trackball.
   Real 3D (CSS): two faces plus a smooth white rim built from many small segments. JS keeps one rotation matrix, so there is no
   up/down limit and no gimbal flip. White 0/1 digits shimmer on both faces; the back shows your GitHub contribution heatmap. */
(function () {
  "use strict";
  var D = window.DATA, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var foot = $(".footer"); if (!foot || !D) return;
  var card = D.card || {}, users = ["AmmarM2005"];
  var role = card.role || "B.Tech ECE · VLSI & Device Simulation";
  var intro = card.intro || "Final-year ECE student working from device physics to GDSII: TCAD, RTL and physical design.";
  var initials = D.name.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();

  var sec = document.createElement("section"); sec.className = "card3d"; sec.setAttribute("aria-label", "Business card");
  sec.innerHTML =
    '<div class="card3d__stage" id="bc-stage" tabindex="0" aria-label="Business card. Drag to rotate in any direction."><div class="card3d__shadow"></div><div class="bc" id="bc">' +
      '<div class="bc__f bc__front"><canvas class="bc__bits" aria-hidden="true"></canvas><div class="bc__content">' +
        '<div class="bc__top"><div class="bc__photo">' + (card.photo ? '<img src="' + esc(card.photo) + '" alt="' + esc(D.name) + '" draggable="false">' : "") + "<b>" + esc(initials) + "</b></div>" +
        '<div><h3>' + esc(D.name) + '</h3><p class="bc__role">' + esc(role) + "</p></div></div>" +
        '<p class="bc__intro">' + esc(intro) + '</p><p class="bc__tag">' + esc(D.location || "") + "</p></div></div>" +
      '<div class="bc__f bc__back"><canvas class="bc__bits" aria-hidden="true"></canvas><div class="bc__content bc__content--back">' +
        '<div class="bc__hd"><span>GitHub activity</span><span id="bc-total"></span></div>' +
        '<canvas class="bc__heat" id="bc-heat" role="img" aria-label="GitHub contribution heatmap for the last year"></canvas>' +
        '<div class="bc__ft"><span>' + users.map(function (u) { return "@" + esc(u); }).join(" · ") + '</span><span class="bc__scale"><i></i><i></i><i></i><i></i><i></i></span></div></div></div>' +
    "</div></div>" +
    '<p class="card3d__hint">drag to spin in any direction · double-click to straighten</p>';
  foot.parentNode.insertBefore(sec, foot.nextSibling);
  var stage = $("#bc-stage"), bc = $("#bc"), front = $(".bc__front", bc), back = $(".bc__back", bc);
  var ph = $(".bc__photo", front), pimg = $("img", ph);
  if (pimg) { pimg.addEventListener("load", function () { ph.classList.add("has"); }); pimg.addEventListener("error", function () { pimg.remove(); }); }

  /* ---------- geometry: smooth white rim ---------- */
  var W = 360, H = 212, T = 6, RAD = 18, ARC = 9, segs = [];
  function dims() { var cs = getComputedStyle(sec); W = parseFloat(cs.getPropertyValue("--w")) || 360; H = parseFloat(cs.getPropertyValue("--h")) || 212; T = parseFloat(cs.getPropertyValue("--t")) || 6; RAD = parseFloat(cs.getPropertyValue("--r")) || 18; }
  function buildRim() {
    dims(); segs.forEach(function (s) { s.el.remove(); }); segs = [];
    var pts = [], cx = [[W / 2 - RAD, -H / 2 + RAD, -90], [W / 2 - RAD, H / 2 - RAD, 0], [-W / 2 + RAD, H / 2 - RAD, 90], [-W / 2 + RAD, -H / 2 + RAD, 180]];
    cx.forEach(function (c) { for (var i = 0; i <= ARC; i++) { var a = (c[2] + 90 * i / ARC) * Math.PI / 180; pts.push([c[0] + RAD * Math.cos(a), c[1] + RAD * Math.sin(a)]); } });
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) + .6, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      var nx = dy, ny = -dx; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; } var nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      var el = document.createElement("i"); el.className = "bc__rim";
      el.style.cssText = "width:" + len + "px;height:" + T + "px;margin:" + (-T / 2) + "px 0 0 " + (-len / 2) + "px;transform:translate(" + mx + "px," + my + "px) rotateZ(" + Math.atan2(dy, dx) + "rad) rotateX(90deg)";
      bc.appendChild(el); segs.push({ el: el, n: [nx, ny, 0] });
    }
  }

  /* ---------- rotation (3x3 matrix, trackball style) ---------- */
  function I() { return [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
  function mul(A, B) { var C = new Array(9); for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return C; }
  function rod(x, y, z, a) {                          // rotation of angle a about unit axis (x,y,z)
    var c = Math.cos(a), s = Math.sin(a), t = 1 - c;
    return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  }
  function norm(R) {                                  // keep it a true rotation despite float drift
    var a = [R[0], R[1], R[2]], b = [R[3], R[4], R[5]], l = Math.hypot(a[0], a[1], a[2]); a = a.map(function (v) { return v / l; });
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; b = [b[0] - d * a[0], b[1] - d * a[1], b[2] - d * a[2]]; l = Math.hypot(b[0], b[1], b[2]); b = b.map(function (v) { return v / l; });
    return [a[0], a[1], a[2], b[0], b[1], b[2], a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function axisAngle(R) {
    var tr = R[0] + R[4] + R[8], th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))), s = Math.sin(th);
    if (th < 1e-5) return [0, 1, 0, 0];
    if (s > 1e-4) return [(R[7] - R[5]) / (2 * s), (R[2] - R[6]) / (2 * s), (R[3] - R[1]) / (2 * s), th];
    var x = Math.sqrt(Math.max(0, (R[0] + 1) / 2)), y = Math.sqrt(Math.max(0, (R[4] + 1) / 2)), z = Math.sqrt(Math.max(0, (R[8] + 1) / 2)), l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l, th];
  }
  var HOME = mul(rod(1, 0, 0, -0.22), rod(0, 1, 0, 0.42)), R = HOME.slice();
  var av = [0, 0, 0], drag = false, lx = 0, ly = 0, idle = performance.now(), anim = null, tPrev = performance.now(), visible = true;
  function css() { return "matrix3d(" + [R[0], R[3], R[6], 0, R[1], R[4], R[7], 0, R[2], R[5], R[8], 0, 0, 0, 0, 1].map(function (v) { return v.toFixed(5); }).join(",") + ")"; }

  /* ---------- lighting ---------- */
  var Lx = -0.35, Ly = -0.6, Lz = 0.72, ll = Math.hypot(Lx, Ly, Lz); Lx /= ll; Ly /= ll; Lz /= ll;
  var Hx = Lx, Hy = Ly, Hz = Lz + 1, hl = Math.hypot(Hx, Hy, Hz); Hx /= hl; Hy /= hl; Hz /= hl;
  var sFront = 0, sBack = 0;
  function shade(n) {
    var x = R[0] * n[0] + R[1] * n[1] + R[2] * n[2], y = R[3] * n[0] + R[4] * n[1] + R[5] * n[2], z = R[6] * n[0] + R[7] * n[1] + R[8] * n[2];
    return [Math.max(0, x * Lx + y * Ly + z * Lz), Math.pow(Math.max(0, x * Hx + y * Hy + z * Hz), 22), z];
  }
  function light() {
    var f = shade([0, 0, 1]), b = shade([0, 0, -1]); sFront = f[1]; sBack = b[1];
    front.style.setProperty("--d", f[0].toFixed(3)); front.style.setProperty("--s", f[1].toFixed(3));
    back.style.setProperty("--d", b[0].toFixed(3)); back.style.setProperty("--s", b[1].toFixed(3));
    for (var i = 0; i < segs.length; i++) { var q = shade(segs[i].n), v = Math.round(112 + 110 * q[0] + 70 * q[1]); segs[i].el.style.backgroundColor = "rgb(" + Math.min(255, v) + "," + Math.min(255, v) + "," + Math.min(255, v + 2) + ")"; }
    return [f[2], b[2]];
  }

  /* ---------- shimmering 0 / 1 digits on both faces ---------- */
  function Bits(cv) { this.cv = cv; this.cells = []; this.cols = 0; this.rows = 0; this.size(); }
  Bits.prototype.size = function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = W, h = H; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.dpr = dpr;
    this.cw = 9; this.ch = 11; this.cols = Math.ceil(w / this.cw); this.rows = Math.ceil(h / this.ch); this.cells = [];
    for (var i = 0; i < this.cols * this.rows; i++) this.cells.push({ g: Math.random() < .5 ? "0" : "1", a: 0 });
  };
  Bits.prototype.step = function (boost) {
    var c = this.cells, n = c.length, i, k = reduce ? 0 : 9;
    for (i = 0; i < k; i++) { var e = c[(Math.random() * n) | 0]; e.a = .55 + Math.random() * .45; if (Math.random() < .5) e.g = e.g === "0" ? "1" : "0"; }
    var ctx = this.cv.getContext("2d"); ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.font = "7px 'JetBrains Mono', ui-monospace, monospace"; ctx.textBaseline = "top";
    for (i = 0; i < n; i++) {
      var e2 = c[i], x = (i % this.cols) * this.cw + 1.5, y = ((i / this.cols) | 0) * this.ch + 1.5, a = .07 + e2.a * .85 + boost * .22 * (1 - (x / W) * .5);
      e2.a *= .93; if (e2.a < .01) e2.a = 0;
      ctx.fillStyle = "rgba(255,255,255," + Math.min(1, a).toFixed(3) + ")"; ctx.fillText(e2.g, x, y);
    }
  };
  var bitsF = new Bits($(".bc__bits", front)), bitsB = new Bits($(".bc__bits", back));

  /* ---------- GitHub heatmap (back face) ---------- */
  var heat = null, heatCv = $("#bc-heat"), heatTotal = $("#bc-total"), LV = ["#1b1e22", "#14532d", "#1f8a52", "#35b676", "#7ef0b0"];
  function drawHeat() {
    var cols = 53, gap = 1.4, cw = Math.max(2.5, (heatCv.clientWidth - gap * (cols - 1)) / cols), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!heatCv.clientWidth) return;
    heatCv.width = Math.round(heatCv.clientWidth * dpr); heatCv.height = Math.round((cw * 7 + gap * 6) * dpr); heatCv.style.height = (cw * 7 + gap * 6) + "px";
    var ctx = heatCv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var days = heat ? heat.days : null, startDow = days ? new Date(days[0].date + "T00:00:00").getDay() : 0, n = days ? days.length : cols * 7;
    for (var i = 0; i < n; i++) {
      var idx = i + startDow, col = Math.floor(idx / 7), row = idx % 7, lv = days ? days[i].level : 0;
      ctx.fillStyle = LV[lv]; var x = col * (cw + gap), y = row * (cw + gap); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, cw, cw, 1.2); else ctx.rect(x, y, cw, cw); ctx.fill();
    }
  }
  function merge(lists) {
    var m = {}, order = []; lists.forEach(function (l) { l.forEach(function (d) { if (!(d.date in m)) { m[d.date] = 0; order.push(d.date); } m[d.date] += d.count; }); });
    order.sort(); var max = 0, total = 0; order.forEach(function (k) { total += m[k]; if (m[k] > max) max = m[k]; });
    var days = order.map(function (k) { var c = m[k], lv = c === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil(c / (max || 1) * 4))); return { date: k, count: c, level: lv }; });
    return { days: days.slice(-371), total: total };
  }
  function fromSnapshot() {                      // same-site file written by the heatmap workflow
    return fetch("data/heatmap.json?_=" + Math.floor(Date.now() / 600000), { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (!j.days || j.days.length < 100) throw 0; var t = 0; j.days.forEach(function (d) { t += d.count || 0; }); return { days: j.days.slice(-371), total: t }; });
  }
  function loadHeat() {
    var cached = null; try { cached = JSON.parse(sessionStorage.getItem("bc-heat") || "null"); } catch (e) {}
    if (cached && Date.now() - cached.t < 10 * 60e3) { heat = cached.v; finishHeat(); return; }
    if (!window.fetch) { finishHeat(true); return; }
    var live = Promise.all(users.map(function (u) {
      return fetch("https://github-contributions-api.jogruber.de/v4/" + encodeURIComponent(u) + "?y=last&_=" + Math.floor(Date.now() / 60000)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return j.contributions || []; });
    })).then(merge);
    live.catch(fromSnapshot).then(function (h) { heat = h; try { sessionStorage.setItem("bc-heat", JSON.stringify({ t: Date.now(), v: heat })); } catch (e) {} finishHeat(); }, function () { finishHeat(true); });
  }
  function finishHeat(failed) {
    heatTotal.textContent = heat ? heat.total.toLocaleString() + " in the last year" : (failed ? "live data unavailable here" : "");
    heatCv.setAttribute("aria-label", heat ? "GitHub contributions in the last year: " + heat.total : "GitHub contribution heatmap"); drawHeat();
  }

  /* ---------- input ---------- */
  stage.addEventListener("pointerdown", function (e) {
    drag = true; lx = e.clientX; ly = e.clientY; av = [0, 0, 0]; anim = null; idle = performance.now();
    try { stage.setPointerCapture(e.pointerId); } catch (x) {} stage.classList.add("grab");
  });
  stage.addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; var d = Math.hypot(dx, dy); if (!d) return;
    var a = d * 0.0105, ax = -dy / d, ay = dx / d; R = norm(mul(rod(ax, ay, 0, a), R)); av = [ax * a, ay * a, 0]; idle = performance.now();
  });
  function up() { drag = false; stage.classList.remove("grab"); idle = performance.now(); }
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("dblclick", function () {
    var Rt = mul(HOME, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]), aa = axisAngle(Rt); anim = { t: performance.now(), a: aa, last: 0 }; av = [0, 0, 0];
  });
  stage.addEventListener("keydown", function (e) {
    var k = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!k) return;
    R = norm(mul(rod(-k[0], k[1], 0, 0.2), R)); idle = performance.now(); e.preventDefault();
  });

  /* ---------- main loop ---------- */
  var bitsT = 0;
  function frame(now) {
    var dt = Math.min(48, now - tPrev) / 16.67; tPrev = now;
    var r = sec.getBoundingClientRect(); visible = r.bottom > -100 && r.top < window.innerHeight + 100;
    if (visible) {
      if (anim) {
        var p = Math.min(1, (now - anim.t) / 1000), e = 1 - Math.pow(1 - p, 3), dE = e - anim.last; anim.last = e;
        R = norm(mul(rod(anim.a[0], anim.a[1], anim.a[2], anim.a[3] * dE), R)); if (p >= 1) anim = null; idle = now;
      } else if (!drag) {
        var m = Math.hypot(av[0], av[1], av[2]);
        if (m > 1e-4) { R = norm(mul(rod(av[0] / m, av[1] / m, av[2] / m, m * dt), R)); var f = Math.pow(0.95, dt); av = [av[0] * f, av[1] * f, av[2] * f]; }
        if (!reduce && now - idle > 1800) {                                    // slow, wandering auto-spin: every side comes round
          var k = Math.min(1, (now - idle - 1800) / 1400), t = now / 1000, ax = Math.sin(t * .31) * .55 + .25, ay = 1, az = Math.cos(t * .23) * .5, l = Math.hypot(ax, ay, az);
          R = norm(mul(rod(ax / l, ay / l, az / l, .0048 * k * dt), R));
        }
      }
      bc.style.transform = css(); var z = light();
      if (now - bitsT > 40) { bitsT = now; if (z[0] > -0.05) bitsF.step(sFront); if (z[1] > -0.05) bitsB.step(sBack); }
    }
    requestAnimationFrame(frame);
  }
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { buildRim(); bitsF.size(); bitsB.size(); drawHeat(); }, 160); });
  buildRim(); bitsF.size(); bitsB.size(); bc.style.transform = css(); loadHeat(); setInterval(function () { if (!document.hidden) { try { sessionStorage.removeItem("bc-heat"); } catch (e) {} loadHeat(); } }, 10 * 60e3); requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawHeat);
  if (window.revealScan) window.revealScan();
})();
