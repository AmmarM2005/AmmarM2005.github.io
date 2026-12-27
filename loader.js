/* loader.js — reads content/*.json (what the online editor changes), builds DATA / CONTENT, then starts the page scripts.
   If the JSON can't be fetched (e.g. you double-clicked index.html from disk) it falls back to content/bundle.js. */
(function () {
  var NAMES = ["site", "experience", "projects", "writing", "categories"];
  var SCRIPTS = ["md.js", "art.js", "script.js", "boot.js", "reveal.js", "fx.js", "card.js", "bg.js"];
  function start(B) {
    var r = Normalize.build(B); window.DATA = r.DATA; window.CONTENT = r.CONTENT; window.RAW_CONTENT = B;
    SCRIPTS.forEach(function (src) { var s = document.createElement("script"); s.src = src; s.async = false; document.body.appendChild(s); });
  }
  function fail() {
    var m = document.getElementById("main") || document.body;
    m.insertAdjacentHTML("afterbegin", '<p style="padding:40px 20px;font:15px/1.5 system-ui">Couldn’t load the site content. If you opened this file directly from your computer, run <code>node tools/build.js</code> once, or view the live website instead.</p>');
    document.documentElement.classList.remove("booting");
  }
  function viaBundle() {
    var s = document.createElement("script"); s.src = "content/bundle.js";
    s.onload = function () { window.__BUNDLE ? start(window.__BUNDLE) : fail(); }; s.onerror = fail; document.head.appendChild(s);
  }
  if (!window.fetch || location.protocol === "file:") { viaBundle(); return; }
  Promise.all(NAMES.map(function (n) {
    return fetch("content/" + n + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(n); return r.json(); });
  })).then(function (a) { var B = {}; NAMES.forEach(function (n, i) { B[n] = a[i]; }); start(B); }, viaBundle);
})();
