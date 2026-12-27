/* boot.js — a ~1.2 s "power-on" intro: counter 000→100, build log, then the curtain lifts and the page animates in. */
(function () {
  "use strict";
  var de = document.documentElement, boot = document.getElementById("boot");
  if (!boot || !de.classList.contains("booting")) return;
  var pct = document.getElementById("boot-pct"), bar = document.getElementById("boot-bar"), logEl = document.getElementById("boot-log");
  var name = (typeof DATA !== "undefined" && DATA.name) || "";
  document.getElementById("boot-name").textContent = name.toUpperCase();
  var LOG = ["> loading device models", "> placing standard cells", "> routing metal 1", "> writing GDSII", "> ready"];
  LOG.forEach(function (t) { var d = document.createElement("div"); d.textContent = t; logEl.appendChild(d); });
  var lines = logEl.children, done = false, T = document.documentElement.classList.contains("is-mobile") ? 750 : 1050, t0 = performance.now();
  function finish() {
    if (done) return; done = true;
    pct.textContent = "100"; bar.style.transform = "scaleX(1)";
    for (var i = 0; i < lines.length; i++) lines[i].classList.add("on");
    setTimeout(function () {
      de.classList.add("boot-out");
      setTimeout(function () { document.dispatchEvent(new Event("bootdone")); }, 260);
      setTimeout(function () { de.classList.remove("booting", "boot-out"); boot.remove(); }, 1100);
    }, 220);
  }
  (function tick(now) {
    if (done) return;
    var p = Math.min(1, (now - t0) / T), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    pct.textContent = String(Math.round(e * 100)).padStart(3, "0");
    bar.style.transform = "scaleX(" + e + ")";
    for (var i = 0; i < lines.length; i++) if (e >= i / lines.length * 0.95) lines[i].classList.add("on");
    if (p < 1) requestAnimationFrame(tick); else finish();
  })(t0);
  setTimeout(finish, 3500);   /* failsafe */
})();
