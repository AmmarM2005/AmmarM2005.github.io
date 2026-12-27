/* fx.js — the "catchy" layer: scroll progress, numbered section index, scramble-decode headings, toolchain index
  , count-up stats, custom cursor + magnetic buttons, hover spotlight on rows, header parallax. */
(function () {
  "use strict";
  var D = (typeof DATA !== "undefined") ? DATA : window.DATA, C = (typeof CONTENT !== "undefined") ? CONTENT : { papers: [], articles: [] };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var human = $("#human-view"), topArt = $("#art-top");

  /* ---- scroll progress bar ---- */
  var prog = document.createElement("div"); prog.className = "progress"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);

  /* ---- scramble-decode text (used by reveal.js on section labels) ---- */
  window.fxScramble = function (el) {
    if (reduce) return;
    var orig = el.dataset.orig || (el.dataset.orig = el.textContent), G = "01#/<>_+=*", t0 = performance.now(), dur = 700, id = (el._scr = (el._scr || 0) + 1);
    (function f(now) {
      if (el._scr !== id) return;
      var p = Math.min(1, (now - t0) / dur), out = "";
      for (var i = 0; i < orig.length; i++) out += (orig[i] === " " || p > (i / orig.length) * 0.8 + 0.2) ? orig[i] : G[Math.floor(Math.random() * G.length)];
      el.textContent = p < 1 ? out : orig;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  };

  /* ---- section index: floating dock (current section + menu + top) and a full-screen menu ---- */
  var tocItems = [{ id: "", label: "Intro", el: null }].concat($$("#human-view .section").filter(function (s) { return !s.hidden && s.id; }).map(function (s) {
    var l = $(".section__label", s); return { id: s.id, label: l ? (l.dataset.orig || l.textContent) : s.id, el: s };
  }));
  var pad2 = function (n) { return String(n).padStart(2, "0"); };
  var LINES = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var dock = document.createElement("div"); dock.className = "dock";
  dock.innerHTML = '<button type="button" class="dock__btn" data-menu aria-label="Open menu">' + LINES + '</button><span class="dock__sec" aria-live="polite"><b>00</b><span>Intro</span></span><button type="button" class="dock__btn dock__top" aria-label="Back to top"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  document.body.appendChild(dock);
  var dockNum = $("b", dock), dockLbl = $(".dock__sec span", dock);
  var mb = document.createElement("button"); mb.type = "button"; mb.className = "icon-btn"; mb.id = "menu-btn"; mb.setAttribute("data-menu", ""); mb.setAttribute("aria-label", "Open menu"); mb.innerHTML = LINES;
  $(".topbar__actions").appendChild(mb);

  var menu = document.createElement("div"); menu.className = "menu"; menu.id = "menu"; menu.hidden = true; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-modal", "true"); menu.setAttribute("aria-label", "Sections");
  menu.innerHTML = '<div class="menu__top"><span>' + (D.name || "") + '</span><button type="button" class="menu__close">Close <i>esc</i></button></div>' +
    '<ol class="menu__list">' + tocItems.map(function (t, i) {
      return '<li><a href="#' + t.id + '" data-i="' + i + '" style="--i:' + i + '"><i>' + pad2(i) + '</i><span>' + t.label.replace(/&/g, "&amp;") + '</span><em>↘</em></a></li>';
    }).join("") + '</ol>' +
    '<div class="menu__foot"><a href="mailto:' + (D.email || "") + '">' + (D.email || "") + '</a><a href="' + ((D.links && D.links.github) || "#") + '" target="_blank" rel="noopener">GitHub ↗</a><button type="button" class="menu__rain" id="menu-agent">Agent view</button><button type="button" class="menu__rain" id="menu-rain">Rain: <b>on</b></button><span>' + (D.location || "") + '</span></div>';
  document.body.appendChild(menu);
  var menuLinks = $$(".menu__list a", menu), lastFocus = null;
  document.addEventListener("bgchange", function (e) { var r = $("#menu-rain b"); if (r) r.textContent = e.detail === "off" ? "off" : "on"; });
  try { if (localStorage.getItem("bg") === "off") $("#menu-rain b").textContent = "off"; } catch (e) {}
  function openMenu() { lastFocus = document.activeElement; menu.hidden = false; document.body.classList.add("menu-open"); requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add("open"); }); }); setTimeout(function () { var c = $(".menu__close", menu); c && c.focus(); }, 60); }
  function closeMenu(cb) { menu.classList.remove("open"); document.body.classList.remove("menu-open"); setTimeout(function () { menu.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); if (cb) cb(); }, 520); }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-menu]")) { openMenu(); return; }
    if (e.target.closest(".menu__close")) { closeMenu(); return; }
    if (e.target.closest(".dock__top")) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (e.target.closest("#menu-agent")) { closeMenu(function () { var ag = $("#agent-toggle"); ag && ag.click(); window.scrollTo({ top: 0 }); }); return; }
    if (e.target.closest("#menu-rain")) { var rb = $("#bg-toggle"); rb && rb.click(); return; }
    var a = e.target.closest(".menu__list a");
    if (a) { e.preventDefault(); var t = tocItems[+a.dataset.i]; closeMenu(function () { window.scrollTo({ top: t.el ? t.el.getBoundingClientRect().top + window.scrollY - 24 : 0, behavior: "smooth" }); }); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) closeMenu(); });
  var tocActive = -1;
  function tocUpdate(sy) {
    var vh = window.innerHeight, idx = 0;
    for (var i = 1; i < tocItems.length; i++) if (tocItems[i].el.getBoundingClientRect().top < vh * 0.4) idx = i;
    if (idx !== tocActive) {
      tocActive = idx; dockNum.textContent = pad2(idx); dockLbl.textContent = tocItems[idx].label;
      menuLinks.forEach(function (a, i) { a.classList.toggle("on", i === idx); });
    }
    dock.classList.toggle("show", sy > 420 && !human.hidden);
  }


  /* ---- side margins: scrolling ruler (left) + live "spec" card with an NMOS I-V curve driven by scroll (right) ---- */
  var margin = { on: false };
  (function () {
    var ruler = document.createElement("div"); ruler.className = "ruler"; ruler.setAttribute("aria-hidden", "true");
    var labs = "", k;
    for (k = 0; k < 14; k++) labs += "<i></i>";
    ruler.innerHTML = '<div class="ruler__labels">' + labs + '</div><div class="ruler__mark"><b>Y 0000</b></div><div class="ruler__txt"><span>' + String(D.name || "").toUpperCase() + ' \u00b7 PORTFOLIO \u00b7 ' + new Date().getFullYear() + '</span><span>ELECTRONICS &amp; COMMUNICATION ENGINEERING</span></div>';
    document.body.appendChild(ruler);
    var rl = $$(".ruler__labels i", ruler), rm = $(".ruler__mark b", ruler);

    var VT = 0.45, VDD = 1.2, N2 = 2 * 1.3 * 0.0259;
    function fI(v) { var x = Math.log(1 + Math.exp((v - VT) / N2)); return x * x; }
    var fmax = fI(VDD), W = 200, H = 84, pts = [], i;
    for (i = 0; i <= 60; i++) { var v = VDD * i / 60; pts.push((v / VDD * W).toFixed(1) + "," + (H - fI(v) / fmax * (H - 6) - 2).toFixed(1)); }
    var spec = document.createElement("aside"); spec.className = "spec"; spec.setAttribute("aria-label", "Page status");
    var segs = tocItems.map(function (t, i) { return '<button type="button" data-i="' + i + '" aria-label="' + t.label.replace(/"/g, "") + '"></button>'; }).join("");
    spec.innerHTML =
      '<div class="spec__h"><span class="spec__live"></span><span>Indore \u00b7 IST</span><time id="spec-time">--:--:--</time></div>' +
      '<div class="spec__t">NMOS I<sub>D</sub>\u2013V<sub>GS</sub> <em>(scroll = gate voltage)</em></div>' +
      '<svg viewBox="0 0 ' + W + " " + H + '" class="spec__iv" aria-hidden="true"><path class="iv-grid" d="M0 ' + (H - 1) + "H" + W + "M" + (VT / VDD * W) + " 0V" + H + '"/><polyline class="iv-curve" points="' + pts.join(" ") + '"/><line class="iv-x" id="iv-x" x1="0" y1="0" x2="0" y2="' + H + '"/><circle class="iv-dot" id="iv-dot" r="4" cx="0" cy="' + H + '"/></svg>' +
      '<dl class="spec__kv"><div><dt>V<sub>GS</sub></dt><dd id="kv-v">0.00 V</dd></div><div><dt>I<sub>D</sub></dt><dd id="kv-i">0 nA</dd></div><div><dt>Region</dt><dd id="kv-r">cutoff</dd></div></dl>' +
      '<div class="spec__idx"><div class="spec__segs">' + segs + '</div><p id="spec-sec"><b>00</b> Intro</p></div>' +
      '<div class="spec__links"><a href="' + ((D.links && D.links.github) || "#") + '" target="_blank" rel="noopener">GitHub \u2197</a><button type="button" data-open="composer">Email</button><button type="button" id="spec-agent">Agent View</button></div>';
    document.body.appendChild(spec);
    var mini = document.createElement("span"); mini.className = "dock__iv"; mini.setAttribute("aria-hidden", "true");
    mini.innerHTML = '<svg viewBox="-8 -8 216 100"><polyline class="iv-curve" points="' + pts.join(" ") + '"/><circle class="iv-dot" id="dock-dot" r="7" cx="0" cy="' + H + '"/></svg>';
    dock.insertBefore(mini, $(".dock__top", dock)); var miniDot = $("#dock-dot", mini);
    var segB = $$(".spec__segs button", spec), tEl = $("#spec-time", spec), xEl = $("#iv-x", spec), dEl = $("#iv-dot", spec), kvV = $("#kv-v", spec), kvI = $("#kv-i", spec), kvR = $("#kv-r", spec), secEl = $("#spec-sec", spec);
    spec.addEventListener("click", function (e) {
      var b = e.target.closest(".spec__segs button");
      if (b) { var t = tocItems[+b.dataset.i]; window.scrollTo({ top: t.el ? t.el.getBoundingClientRect().top + window.scrollY - 24 : 0, behavior: "smooth" }); return; }
      if (e.target.closest("#spec-agent")) { var a = $("#agent-toggle"); a && a.click(); }
    });
    function clock() { try { tEl.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false }); } catch (e) { tEl.textContent = new Date().toLocaleTimeString(); } }
    clock(); setInterval(clock, 1000);
    var lastRY = -1, lastIdx = -2;
    margin.update = function (sy, max, idx) {
      margin.on = window.innerWidth >= 1100;
      if (sy !== lastRY) {
        lastRY = sy; ruler.style.setProperty("--ry", -sy + "px");
        var base = Math.floor(sy / 100), off = sy % 100;
        if (margin.on) for (var j = 0; j < rl.length; j++) { rl[j].style.transform = "translateY(" + (j * 100 - off) + "px)"; rl[j].textContent = String((base + j) * 100).padStart(4, "0"); }
        if (margin.on) rm.textContent = "Y " + String(Math.round(sy + window.innerHeight / 2)).padStart(4, "0");
        var p = max > 0 ? Math.min(1, Math.max(0, sy / max)) : 0, v = p * VDD, id = 500 * fI(v) / fmax;
        xEl.setAttribute("x1", p * W); xEl.setAttribute("x2", p * W);
        miniDot.setAttribute("cx", p * W); miniDot.setAttribute("cy", H - fI(v) / fmax * (H - 6) - 2);
        dEl.setAttribute("cx", p * W); dEl.setAttribute("cy", H - fI(v) / fmax * (H - 6) - 2);
        kvV.textContent = v.toFixed(2) + " V";
        kvI.textContent = id < 1 ? (id * 1000).toFixed(id < 0.01 ? 2 : 0) + " nA" : id.toFixed(id < 10 ? 1 : 0) + " \u00b5A";
        kvR.textContent = v < VT - 0.05 ? "cutoff" : v < VT + 0.08 ? "weak inversion" : "saturation";
      }
      if (idx !== lastIdx) {
        lastIdx = idx; segB.forEach(function (b, i) { b.classList.toggle("on", i <= idx); b.classList.toggle("cur", i === idx); });
        secEl.innerHTML = "<b>" + pad2(idx) + "</b> " + tocItems[idx].label.replace(/&/g, "&amp;");
      }
    };
  })();

  /* ---- closing call-to-action ---- */
  var foot = $(".footer");
  if (foot) {
    var outro = document.createElement("section"); outro.className = "outro";
    outro.innerHTML = '<p class="outro__k">' + (D.status || "") + '</p><button type="button" class="outro__big" data-open="composer">Let\u2019s talk<span aria-hidden="true">\u2197</span></button><p class="outro__sub">or write to <a href="mailto:' + (D.email || "") + '">' + (D.email || "") + '</a></p>';
    foot.parentNode.insertBefore(outro, foot);
  }

  /* ---- die map: a floorplan whose blocks are your topics. Hover to light up matching projects, click to filter + jump. ---- */
  var BLURB = { silicon: "RTL \u00b7 FPGA \u00b7 RISC-V", devices: "TCAD \u00b7 NCFET \u00b7 FinFET", ml: "Vision \u00b7 Ensembles", tools: "EDA \u00b7 Julia \u00b7 flows" };
  var blocks = Object.keys(D.categories).map(function (k) {
    return { key: k, name: D.categories[k], blurb: BLURB[k] || "", n: D.projects.filter(function (p) { return p.cat === k; }).length, unit: "project", go: "#projects" };
  }).filter(function (b) { return b.n; });
  if (C.papers.length) blocks.push({ key: "research", name: "Research", blurb: "Papers \u00b7 preprints", n: C.papers.length, unit: "paper", go: "#research" });
  if (C.articles.length) blocks.push({ key: "writing", name: "Writing", blurb: "Articles \u00b7 notes \u00b7 PDFs", n: C.articles.length, unit: "post", go: "#writing" });
  var die = document.createElement("div"); die.className = "die"; die.setAttribute("role", "group"); die.setAttribute("aria-label", "Browse by topic");
  die.innerHTML = '<div class="die__pads die__pads--t"></div><div class="die__pads die__pads--b"></div><div class="die__grid">' +
    blocks.map(function (b, i) {
      return '<button type="button" class="die__b die__b--' + b.key + '" data-k="' + b.key + '" data-go="' + b.go + '" style="--bi:' + i + '"><span class="die__id">' + String(i + 1).padStart(2, "0") +
        '</span><span class="die__name">' + b.name.replace(/&/g, "&amp;") + '</span><span class="die__blurb">' + b.blurb + '</span><span class="die__go">' + b.n + " " + b.unit + (b.n > 1 ? "s" : "") + " \u2192</span></button>";
    }).join("") + '</div><p class="die__cap">die map \u00b7 tap or click a block</p>';
  var heroEl = $(".hero"); if (heroEl) heroEl.parentNode.insertBefore(die, heroEl.nextSibling);
  var projWrap = $("#projects");
  function lightProjects(k) {
    $$(".project", projWrap || document).forEach(function (el) {
      var has = !k || k === "all" || el.getAttribute("data-cat") === k;
      el.classList.toggle("dim", !has); el.classList.toggle("lit", !!k && has);
    });
  }
  var isCat = function (k) { return !!D.categories[k]; };
  die.addEventListener("mouseover", function (e) { var b = e.target.closest(".die__b"); if (b && isCat(b.dataset.k)) lightProjects(b.dataset.k); });
  die.addEventListener("mouseout", function (e) { if (e.target.closest(".die__b")) lightProjects(""); });
  die.addEventListener("click", function (e) {
    var b = e.target.closest(".die__b"); if (!b) return; var k = b.dataset.k, tgt = $(b.dataset.go);
    if (isCat(k)) { var chip = $('#proj-filter .chip[data-key="' + k + '"]'); chip && chip.click(); }
    lightProjects("");
    if (tgt) window.scrollTo({ top: tgt.getBoundingClientRect().top + window.scrollY - 24, behavior: "smooth" });
  });

  /* ---- hover spotlight on rows + magnetic buttons + cursor ---- */
  human.addEventListener("mousemove", function (e) {
    var r = e.target.closest && e.target.closest(".project, .repo, .paper, .article"); if (!r) return;
    var b = r.getBoundingClientRect(); r.style.setProperty("--mx", e.clientX - b.left + "px"); r.style.setProperty("--my", e.clientY - b.top + "px");
  });
  var mx = -200, my = -200, cx = -200, cy = -200, ring, dot, mags = [];
  if (fine && !reduce) {
    ring = document.createElement("div"); ring.className = "cur-ring"; dot = document.createElement("div"); dot.className = "cur-dot";
    ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true"); document.body.appendChild(ring); document.body.appendChild(dot);
    document.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; if (cx < -100) { cx = mx; cy = my; } ring.classList.add("vis"); dot.classList.add("vis"); });
    document.addEventListener("mouseleave", function () { ring.classList.remove("vis"); dot.classList.remove("vis"); });
    document.addEventListener("mouseover", function (e) { ring.classList.toggle("on", !!(e.target.closest && e.target.closest("a, button, summary, .project, .paper, .article, .repo, .chip"))); });
    document.addEventListener("mousedown", function () { ring.classList.add("down"); });
    document.addEventListener("mouseup", function () { ring.classList.remove("down"); });
    mags = $$(".pill, .icon-btn, .topbar__name").map(function (el) { el.classList.add("mag"); return { el: el, x: 0, y: 0 }; });
  }

  /* ---- one animation loop for everything that follows the scroll or the pointer ---- */
  var lastPar = -1;
  function loop() {
    var sy = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = "scaleX(" + (max > 0 ? Math.min(1, sy / max) : 0) + ")";
    tocUpdate(sy); if (margin.update) margin.update(sy, max, tocActive < 0 ? 0 : tocActive);
    if (!reduce) {
      if (sy !== lastPar && sy < 900 && topArt && !document.documentElement.classList.contains("is-mobile")) { topArt.style.transform = "translate3d(0," + Math.round(sy * 0.35) + "px,0)"; lastPar = sy; }
    }
    if (ring) {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      ring.style.transform = "translate3d(" + (cx - 18) + "px," + (cy - 18) + "px,0)"; dot.style.transform = "translate3d(" + (mx - 3) + "px," + (my - 3) + "px,0)";
      for (var k = 0; k < mags.length; k++) {
        var m = mags[k], b = m.el.getBoundingClientRect(), ox = b.left + b.width / 2 - m.x, oy = b.top + b.height / 2 - m.y;
        var d = Math.hypot(mx - ox, my - oy), tx = d < 90 ? (mx - ox) * 0.3 : 0, ty = d < 90 ? (my - oy) * 0.3 : 0;
        m.x += (tx - m.x) * 0.2; m.y += (ty - m.y) * 0.2;
        if (Math.abs(m.x) > 0.05 || Math.abs(m.y) > 0.05 || m.el.style.transform) m.el.style.transform = Math.abs(m.x) + Math.abs(m.y) < 0.05 ? "" : "translate3d(" + m.x.toFixed(2) + "px," + m.y.toFixed(2) + "px,0)";
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  if (window.revealScan) window.revealScan();
})();
