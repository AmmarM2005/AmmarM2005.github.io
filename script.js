(function () {
  "use strict";
  var D = DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ARROW = '<span class="arrow" aria-hidden="true">↗</span>';
  var repos = [];

  document.addEventListener("bgchange", function (e) { toast("Background: " + e.detail); });

  /* ---------- Toast ---------- */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1800);
  }
  function copy(text, msg) {
    function done() { toast(msg || "Copied!"); }
    function legacy() {
      var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Press Ctrl+C to copy"); }
      t.remove();
    }
    try { navigator.clipboard.writeText(text).then(done, legacy); } catch (e) { legacy(); }
  }

  /* ---------- Theme ---------- */
  var themeBtn = $("#theme-toggle");
  function syncThemeBtn() {
    var dark = document.documentElement.dataset.theme === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var m = $('meta[name="theme-color"]'); if (m) m.content = dark ? "#0D0E11" : "#FAF9F6";
  }
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    syncThemeBtn();
  });
  syncThemeBtn();

  /* ---------- Render content ---------- */
  $("#hero-title").innerHTML = esc(D.headline).replace(/(Device Physics)/, "<em>$1</em>");
  $("#hero-bio").innerHTML = D.bio.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  $("#hero-bio").insertAdjacentHTML("afterend",
    '<div class="hero__meta"><span>' + esc(D.status) + "</span><span>" + esc(D.location) + "</span></div>");

  var cta = ['Say hello via <button class="text-btn" type="button" data-open="composer">email</button>'];
  cta.push('browse my <a href="' + esc(D.links.github) + '">GitHub</a>');
  if (D.links.linkedin) cta.push('connect on <a href="' + esc(D.links.linkedin) + '">LinkedIn</a>');
  $("#hero-cta").innerHTML = cta.slice(0, -1).join(", ") + (cta.length > 1 ? ", or " : "") + cta[cta.length - 1] + ".";

  /* ---------- Images + files attached to an item (experience, education, projects) ---------- */
  var GALS = [];
  function mediaHTML(it) {
    var im = it.images || [], fl = it.files || [];
    if (!im.length && !fl.length) return "";
    var name = it.title || it.org || "", g = GALS.push({ title: name, imgs: im }) - 1;
    var th = im.slice(0, 4).map(function (m, i) {
      var more = i === 3 && im.length > 4 ? '<span class="media__more">+' + (im.length - 3) + "</span>" : "";
      return '<button type="button" class="media__thumb" data-gal="' + g + '" data-i="' + i + '" aria-label="View image ' + (i + 1) + " of " + im.length + '"><img src="' + esc(m.src) +
        '" alt="' + esc(m.caption || name + " image " + (i + 1)) + '" loading="lazy" decoding="async">' + more + "</button>";
    }).join("");
    var fs = fl.map(function (f) {
      var ext = (f.file.split(".").pop() || "file").split("?")[0].toUpperCase().slice(0, 4);
      return /\.pdf($|\?)/i.test(f.file)
        ? '<button type="button" class="filechip" data-pdf="' + esc(f.file) + '" data-t="' + esc(f.label) + '"><i>PDF</i>' + esc(f.label) + "</button>"
        : '<a class="filechip" href="' + esc(f.file) + '" target="_blank" rel="noopener"><i>' + esc(ext) + "</i>" + esc(f.label) + "</a>";
    }).join("");
    return '<div class="media">' + (th ? '<div class="media__thumbs">' + th + "</div>" : "") + (fs ? '<div class="media__files">' + fs + "</div>" : "") + "</div>";
  }
  function extraLinks(it) {
    return (it.links || []).map(function (l) { return '<a class="repo-link" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ARROW + "</a>"; }).join("");
  }
  function pdfHTML(path) {
    return '<div class="pdfbar"><a href="' + esc(path) + '" target="_blank" rel="noopener">Open in new tab' + ARROW + '</a><a href="' + esc(path) + '" download>Download PDF</a></div>' +
      '<object class="pdfview" data="' + esc(path) + '#view=FitH" type="application/pdf"><p>This browser can\u2019t show the PDF here. <a href="' + esc(path) + '" target="_blank" rel="noopener">Open it in a new tab</a>.</p></object>';
  }
  var lb = null, lbG = null, lbI = 0;
  function showLb() {
    var m = lbG.imgs[lbI]; $("#lb-img").src = m.src; $("#lb-img").alt = m.caption || lbG.title;
    $("#lb-cap").textContent = [lbG.title, m.caption].filter(Boolean).join(" \u2014 ") + (lbG.imgs.length > 1 ? "   (" + (lbI + 1) + "/" + lbG.imgs.length + ")" : "");
    $("#lightbox").classList.toggle("single", lbG.imgs.length < 2);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest(".media__thumb");
    if (t) { lbG = GALS[+t.dataset.gal]; lbI = +t.dataset.i; showLb(); openDlg($("#lightbox")); return; }
    var p = e.target.closest(".filechip[data-pdf]");
    if (p) { $("#reader-title").textContent = p.dataset.t; $("#reader-meta").textContent = "PDF"; $("#reader-body").innerHTML = pdfHTML(p.dataset.pdf); openDlg($("#reader")); $("#reader").scrollTop = 0; return; }
    if (e.target.closest(".lightbox__prev")) { lbI = (lbI + lbG.imgs.length - 1) % lbG.imgs.length; showLb(); }
    if (e.target.closest(".lightbox__next")) { lbI = (lbI + 1) % lbG.imgs.length; showLb(); }
  });
  document.addEventListener("keydown", function (e) {
    var d = $("#lightbox"); if (!d || !d.open || !lbG || lbG.imgs.length < 2) return;
    if (e.key === "ArrowLeft") { lbI = (lbI + lbG.imgs.length - 1) % lbG.imgs.length; showLb(); }
    if (e.key === "ArrowRight") { lbI = (lbI + 1) % lbG.imgs.length; showLb(); }
  });
  document.addEventListener("error", function (e) {            // a missing image just disappears instead of showing a broken icon
    var im = e.target; if (im && im.tagName === "IMG" && im.closest(".media__thumb")) im.closest(".media__thumb").remove();
  }, true);

  function rowHTML(e, withDetail) {
    return '<li class="row"><div class="row__top"><div><span class="row__title">' + esc(e.org) +
      '</span><br><span class="row__role">' + esc(e.role) + '</span></div><span class="row__date">' + esc(e.date) +
      "</span></div>" + (e.detail ? '<p class="row__detail">' + esc(e.detail) + "</p>" : "") + mediaHTML(e) + (e.links && e.links.length ? '<div class="project__foot">' + extraLinks(e) + "</div>" : "") + "</li>";
  }
  $("#exp-list").innerHTML = D.experience.map(function (e) { return rowHTML(e, true); }).join("");
  $("#edu-list").innerHTML = D.education.map(function (e) { return rowHTML(e, false); }).join("");

  /* Research papers */
  var C = window.CONTENT || { papers: [], articles: [] };
  $("#paper-list").innerHTML = C.papers.map(function (p) {
    var links = [];
    if (p.pdf) links.push('<a href="' + esc(p.pdf) + '">PDF' + ARROW + "</a>");
    if (p.url) links.push('<a href="' + esc(p.url) + '">' + (/doi\.org/.test(p.url) ? "DOI" : "Link") + ARROW + "</a>");
    var sub = [p.authors, p.venue, p.year].filter(Boolean).map(esc).join(" · ");
    return '<li class="paper"><div class="paper__top"><span class="paper__title">' + esc(p.title) + "</span>" +
      (p.status ? '<span class="project__status">' + esc(p.status) + "</span>" : "") + "</div>" +
      (sub ? '<p class="paper__sub">' + sub + "</p>" : "") +
      (p.abstract ? '<details class="paper__abs"><summary>Abstract</summary><p>' + esc(p.abstract) + "</p></details>" : "") +
      (links.length ? '<div class="paper__links">' + links.join("") + "</div>" : "") + "</li>";
  }).join("");
  if (!C.papers.length) $("#research").hidden = true;

  /* Articles & blog */
  function inline(t) {
    return esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*]+)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|#|\.)[^)\s]*)\)/g, '<a href="$2">$1</a>');
  }
  function renderMd(src) {
    var out = [], lines = src.replace(/\r/g, "").split("\n"), i = 0;
    while (i < lines.length) {
      var l = lines[i], m;
      if (/^```/.test(l)) { var code = []; i++; while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>"); continue; }
      if ((m = l.match(/^(#{1,3})\s+(.*)/))) { var n = m[1].length + 1; out.push("<h" + n + ">" + inline(m[2]) + "</h" + n + ">"); i++; continue; }
      if (/^\s*[-*]\s+/.test(l)) { var li = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) li.push("<li>" + inline(lines[i++].replace(/^\s*[-*]\s+/, "")) + "</li>"); out.push("<ul>" + li.join("") + "</ul>"); continue; }
      if (/^>\s?/.test(l)) { out.push("<blockquote>" + inline(l.replace(/^>\s?/, "")) + "</blockquote>"); i++; continue; }
      if (!l.trim()) { i++; continue; }
      var para = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|\s*[-*]\s|>)/.test(lines[i])) para.push(lines[i++]);
      out.push("<p>" + inline(para.join(" ")) + "</p>");
    }
    return out.join("");
  }
  var arts = C.articles.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  $("#article-list").innerHTML = arts.map(function (a, i) {
    var inPage = a.body || a.pdf;
    var tag = inPage ? '<button class="article__title" type="button" data-post="' + i + '">' : '<a class="article__title" href="' + esc(a.url) + '">';
    var end = inPage ? (a.pdf ? '<span class="badge">PDF</span>' : "") + "</button>" : ARROW + "</a>";
    return '<li class="article"><div class="row__top"><div>' + tag + esc(a.title) + end + '</div><span class="row__date">' + esc(a.date) + "</span></div>" +
      (a.summary ? '<p class="row__detail">' + esc(a.summary) + "</p>" : "") +
      ((a.tags || []).length ? '<ul class="tags article__tags">' + a.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + "</li>";
  }).join("");
  if (!arts.length) $("#writing").hidden = true;
  $("#article-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-post]"); if (!b) return;
    var a = arts[+b.dataset.post];
    $("#reader-title").textContent = a.title;
    $("#reader-meta").textContent = [a.date, (a.tags || []).join(" · ")].filter(Boolean).join("  ·  ");
    $("#reader-body").innerHTML = a.pdf ? pdfHTML(a.pdf) + (a.body ? renderMd(a.body) : "") : renderMd(a.body);
    openDlg($("#reader")); $("#reader").scrollTop = 0;
  });

  /* Projects + filter */
  var catKeys = Object.keys(D.categories), curCat = "all";
  function chip(label, key, n, pressed) {
    return '<button class="chip" type="button" data-key="' + key + '" aria-pressed="' + pressed + '">' + esc(label) +
      (n != null ? '<span class="chip__n">' + n + "</span>" : "") + "</button>";
  }
  $("#proj-filter").innerHTML = chip("All", "all", D.projects.length, true) +
    catKeys.map(function (k) { return chip(D.categories[k], k, D.projects.filter(function (p) { return p.cat === k; }).length, false); }).join("");
  $("#proj-list").innerHTML = D.projects.map(function (p) {
    return '<li class="project" data-cat="' + p.cat + '"><span class="project__title">' + esc(p.title) +
      (p.status ? '<span class="project__status">' + esc(p.status) + "</span>" : "") + '</span><span class="project__year">' + esc(p.year) +
      '</span><p class="project__summary">' + esc(p.summary) + '</p><div class="project__foot"><ul class="tags">' +
      p.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      (p.repo ? '<a class="repo-link" href="https://github.com/' + esc(p.repo) + '">repo' + ARROW + "</a>" : "") + extraLinks(p) + "</div>" + mediaHTML(p) + "</li>";
  }).join("");
  $("#proj-filter").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    curCat = b.dataset.key;
    this.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
    document.querySelectorAll(".project").forEach(function (li) { li.hidden = curCat !== "all" && li.dataset.cat !== curCat; });
  });

  /* Setup card */
  $("#setup-intro").textContent = D.setup.intro;
  var chipArt = [
    "   ┌─┬─┬─┬─┬─┐   ",
    "   │ ╷ ╷ ╷ ╷ │   ",
    " ──┤ ┌─────┐ ├── ",
    " ──┤ │ ▒▒▒ │ ├── ",
    " ──┤ │ ▒█▒ │ ├── ",
    " ──┤ │ ▒▒▒ │ ├── ",
    " ──┤ └─────┘ ├── ",
    "   │ ╵ ╵ ╵ ╵ │   ",
    "   └─┴─┴─┴─┴─┘   "
  ].join("\n");
  var parts = D.setup.host.split("@");
  var sw = ["#1E3A8A", "#4C6FD1", "#9DB4FF", "#2F9E62", "#C9A227", "#C2543C", "#787670", "#E6E4DD"];
  $("#setup-card").setAttribute("aria-label", "System readout for " + D.setup.host);
  $("#setup-card").innerHTML = '<pre class="fetch__art" aria-hidden="true">' + esc(chipArt) + '</pre><div class="fetch__info" aria-hidden="true">' +
    '<div class="fetch__host"><b>' + esc(parts[0]) + "</b>@<b>" + esc(parts[1] || "") + '</b></div><div class="fetch__rule">' +
    "─".repeat(Math.max(8, D.setup.host.length)) + "</div>" +
    D.setup.readout.map(function (r) { return '<div class="fetch__line"><span class="fetch__k">' + esc(r[0]) + "</span> " + esc(r[1]) + "</div>"; }).join("") +
    '<div class="fetch__swatch">' + sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</div></div>";
  $("#setup-grid").innerHTML = D.setup.groups.map(function (g) {
    return '<div class="spec"><div class="spec__label">' + esc(g.label) + '</div><ul class="spec__list">' +
      g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
  }).join("");
  $("#setup-focus").innerHTML = D.setup.focus.map(function (f, i) { return "<li><b>#" + (i + 1) + "</b>" + esc(f) + "</li>"; }).join("");

  /* Links */
  var L = D.links, kv = [];
  kv.push(["Email", '<button type="button" data-open="composer">' + esc(D.email) + ARROW + "</button>"]);
  function ext(label, url, text) { if (url) kv.push([label, '<a href="' + esc(url) + '">' + esc(text || url.replace(/^https?:\/\/(www\.)?/, "")) + ARROW + "</a>"]); }
  ext("GitHub", L.github); ext("GitHub (practice)", L.githubPractice); ext("LinkedIn", L.linkedin);
  ext("Scholar", L.scholar); ext("CV", L.cv, "Download PDF");
  kv.push(["Location", esc(D.location)]);
  $("#link-list").innerHTML = kv.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");

  /* ---------- GitHub repos (live) ---------- */
  var LANG = { Verilog: "#b2b7f8", SystemVerilog: "#DAE1C2", Python: "#3572A5", "C++": "#f34b7d", C: "#888", Julia: "#a270ba", Tcl: "#e4cc98",
    Shell: "#89e051", MATLAB: "#e16737", "Jupyter Notebook": "#DA5B0B", HTML: "#e34c26", JavaScript: "#f1e05a", TeX: "#3D6117", VHDL: "#adb2cb" };
  var repoFilter = "all", showAll = false, LIMIT = 8;
  function ago(iso) {
    var d = (Date.now() - new Date(iso)) / 864e5;
    return d < 1 ? "today" : d < 31 ? Math.floor(d) + "d ago" : d < 365 ? Math.floor(d / 30) + "mo ago" : Math.floor(d / 365) + "y ago";
  }
  function renderRepos() {
    var list = repos.filter(function (r) { return repoFilter === "all" || r.owner === repoFilter; });
    var shown = showAll ? list : list.slice(0, LIMIT);
    $("#repo-list").innerHTML = shown.map(function (r) {
      var meta = [];
      if (r.lang) meta.push('<span class="lang-dot" style="background:' + (LANG[r.lang] || "var(--ink-3)") + '"></span>' + esc(r.lang));
      if (r.stars) meta.push("★ " + r.stars);
      if (r.pushed) meta.push(ago(r.pushed));
      return '<li class="repo"><a class="repo__name" href="' + esc(r.url) + '"><span class="repo__owner">' + esc(r.owner) + "/</span>" + esc(r.name) + ARROW +
        '</a><span class="repo__meta">' + meta.join(" · ") + "</span>" + (r.desc ? '<p class="repo__desc">' + esc(r.desc) + "</p>" : "") + "</li>";
    }).join("");
    if (window.revealRefresh) window.revealRefresh($("#repo-list"));
    var more = $("#repo-more");
    more.hidden = list.length <= LIMIT;
    more.textContent = showAll ? "Show fewer" : "Show all " + list.length + " repositories";
  }
  function buildRepoFilter() {
    var owners = D.github.accounts.map(function (a) { return a.user; });
    $("#repo-filter").innerHTML = chip("All", "all", repos.length, true) + owners.map(function (o) {
      return chip(o, o, repos.filter(function (r) { return r.owner === o; }).length, false);
    }).join("");
  }
  $("#repo-filter").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    repoFilter = b.dataset.key; showAll = false;
    this.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
    renderRepos();
  });
  $("#repo-more").addEventListener("click", function () { showAll = !showAll; renderRepos(); });

  function useRepos(list, live) {
    repos = list; buildRepoFilter(); renderRepos();
    window.__repoCount = list.length; document.dispatchEvent(new CustomEvent("reposloaded", { detail: list.length }));
    $("#repo-status").textContent = live
      ? "Pulled live from GitHub — public repositories across both accounts, most recently updated first."
      : "Showing a saved list (GitHub's API couldn't be reached just now).";
  }
  function loadRepos() {
    var key = "repos-v1", cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
    if (cached && Date.now() - cached.t < 6e5) return useRepos(cached.d, true);
    Promise.all(D.github.accounts.map(function (a) {
      return fetch("https://api.github.com/users/" + a.user + "/repos?per_page=100&sort=pushed")
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    })).then(function (res) {
      var all = [].concat.apply([], res).filter(function (r) { return !r.fork && !r.archived && (D.github.hide || []).indexOf(r.name) < 0 && r.name !== r.owner.login; }).map(function (r) {
        return { owner: r.owner.login, name: r.name, url: r.html_url, desc: r.description, lang: r.language, stars: r.stargazers_count, pushed: r.pushed_at };
      }).sort(function (a, b) { return new Date(b.pushed) - new Date(a.pushed); });
      if (!all.length) throw new Error("empty");
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: all })); } catch (e) {}
      useRepos(all, true);
    }).catch(function () {
      useRepos(D.github.fallback.map(function (r) { return { owner: r.owner, name: r.name, url: "https://github.com/" + r.owner + "/" + r.name }; }), false);
    });
  }
  loadRepos();

  /* ---------- Agent view ---------- */
  var agentBtn = $("#agent-toggle"), human = $("#human-view"), agent = $("#agent-view"), pre = $("#agent-pre"), md = "";
  function setAgent(on) {
    if (on) {
      md = toMarkdown(D, repos, C);
      pre.innerHTML = esc(md).split("\n").map(function (l) {
        return /^#{1,3} /.test(l) ? '<span class="md-h">' + l + "</span>" : /^&gt; /.test(l) ? '<span class="md-q">' + l + "</span>" : l;
      }).join("\n");
    }
    human.hidden = on; agent.hidden = !on;
    agentBtn.setAttribute("aria-pressed", on);
    window.scrollTo({ top: 0 });
  }
  agentBtn.addEventListener("click", function () { setAgent(agent.hidden); });
  $("#agent-back").addEventListener("click", function () { setAgent(false); });
  $("#agent-copy").addEventListener("click", function () { copy(md, "Markdown copied"); });
  $("#name-link").addEventListener("click", function (e) { e.preventDefault(); if (!agent.hidden) setAgent(false); window.scrollTo({ top: 0 }); });

  /* ---------- Dialogs ---------- */
  var composer = $("#composer"), colophon = $("#colophon");
  function openDlg(d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) { e.preventDefault(); var d = o.dataset.open === "composer" ? composer : colophon; openDlg(d); var f = $("input,textarea", d); if (f && d === composer) f.focus(); return; }
    if (e.target.closest("[data-close]")) { e.target.closest("dialog").close(); return; }
    if (e.target.tagName === "DIALOG") e.target.close(); // click on backdrop
  });

  $("#composer-to").textContent = D.email;
  $("#composer-social").innerHTML = [["GitHub", L.github], ["LinkedIn", L.linkedin]].filter(function (x) { return x[1]; })
    .map(function (x) { return '<a href="' + esc(x[1]) + '">' + x[0] + "</a>"; }).join("");
  function body() {
    var n = $("#c-name").value.trim(), b = $("#c-body").value.trim();
    return b + (n ? "\n\n— " + n : "");
  }
  function sync() {
    $("#mailto-link").href = "mailto:" + D.email + "?subject=" + encodeURIComponent($("#c-subject").value) + "&body=" + encodeURIComponent(body());
  }
  ["#c-name", "#c-subject", "#c-body"].forEach(function (s) { $(s).addEventListener("input", sync); });
  sync();
  $("#copy-email").addEventListener("click", function () { copy(D.email, "Copied!"); });
  $("#copy-message").addEventListener("click", function () {
    copy("To: " + D.email + "\nSubject: " + $("#c-subject").value + "\n\n" + body(), "Message copied");
  });
  $("#mailto-link").addEventListener("click", function () { toast("Opening your mail app…"); });

})();
