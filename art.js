/* art.js — header: MOSFET cross-section (device physics). footer: standard-cell layout (GDSII). Pure SVG, themed via CSS variables. */
(function () {
  "use strict";
  var top = document.getElementById("art-top"), bot = document.getElementById("art-bottom");
  if (!top || !bot) return;

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* One NMOS, centred on x = 0, wafer surface at y = 130 */
  function fet(full) {
    var s = "";
    s += '<path class="a-dash" d="M-182 130V166Q-182 190-160 190H160Q182 190 182 166V130"/>';
    s += '<path class="a-n" d="M-170 130V150Q-170 160-160 160H-90Q-80 160-80 150V130Z"/>';
    s += '<path class="a-n" d="M170 130V150Q170 160 160 160H90Q80 160 80 150V130Z"/>';
    s += '<rect class="a-inv" x="-80" y="130" width="160" height="6"/>';
    s += '<rect class="a-ox" x="-80" y="124" width="160" height="6"/>';
    s += '<rect class="a-ox" x="-90" y="96" width="10" height="34"/><rect class="a-ox" x="80" y="96" width="10" height="34"/>';
    s += '<rect class="a-poly" x="-80" y="92" width="160" height="32"/>';
    s += '<rect class="a-w" x="-135" y="66" width="20" height="64"/><rect class="a-w" x="115" y="66" width="20" height="64"/><rect class="a-w" x="-9" y="66" width="18" height="26"/>';
    s += '<rect class="a-m1" x="-160" y="54" width="70" height="12"/><rect class="a-m1" x="90" y="54" width="70" height="12"/><rect class="a-m1" x="-40" y="54" width="80" height="12"/>';
    if (full) {
      for (var x = -70; x <= 70; x += 20) s += '<circle class="a-e" cx="' + x + '" cy="133" r="2.4"/>';
      s += '<path class="a-arrow" d="M-60 146H56"/><path class="a-arrowh" d="M60 146l-7-3.5v7z"/>';
      s += '<text class="a-t" x="-125" y="46" text-anchor="middle">Source</text><text class="a-t" x="0" y="46" text-anchor="middle">Gate</text><text class="a-t" x="125" y="46" text-anchor="middle">Drain</text>';
      s += '<text class="a-t a-ti" x="0" y="112" text-anchor="middle">poly-Si</text>';
      s += '<text class="a-t a-ti" x="-125" y="150" text-anchor="middle">n⁺</text><text class="a-t a-ti" x="125" y="150" text-anchor="middle">n⁺</text>';
      s += '<text class="a-t" x="0" y="164" text-anchor="middle">inversion channel · I<tspan dy="3" font-size="8">D</tspan></text>';
      s += '<text class="a-t" x="0" y="181" text-anchor="middle">p-substrate</text>';
      s += '<path class="a-dim" d="M-80 26H80M-80 20V32M80 20V32M-80 32V92M80 32V92" stroke-dasharray="0"/>';
      s += '<path class="a-dimh" d="M-80 26l8-3.5v7zM80 26l-8-3.5v7z"/>';
      s += '<text class="a-t a-ti" x="0" y="20" text-anchor="middle">L</text>';
    }
    return s;
  }

  function header(W) {
    var s = Math.min(W >= 1100 ? 1.15 : 1, (W - 20) / 340), H = 260, y0 = 130 * s, cx = W / 2, step = 520 * s;
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">';
    o += '<defs>' +
      '<pattern id="h-sub" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="a-hatch" x1="0" y1="0" x2="0" y2="9"/></pattern>' +
      '<pattern id="h-ox" width="8" height="8" patternUnits="userSpaceOnUse"><circle class="a-dot" cx="2" cy="2" r=".8"/><circle class="a-dot" cx="6" cy="6" r=".8"/></pattern>' +
      '<pattern id="h-sti" width="9" height="9" patternUnits="userSpaceOnUse"><path class="a-hatch" d="M0 0L9 9M9 0L0 9"/></pattern>' +
      '</defs>';
    o += '<rect x="0" y="' + y0 + '" width="' + W + '" height="' + (H - y0) + '" fill="url(#h-sub)"/>';
    o += '<rect x="0" y="' + 66 * s + '" width="' + W + '" height="' + 64 * s + '" fill="url(#h-ox)"/>';
    o += '<path class="a-line" d="M0 ' + 66 * s + 'H' + W + 'M0 ' + y0 + 'H' + W + '"/>';
    var n = Math.ceil(W / step) + 1;
    for (var k = -n; k <= n; k++) {
      var x = cx + k * step; if (x < -260 * s || x > W + 260 * s) continue;
      var a = k === 0 ? 1 : Math.abs(k) === 1 ? 0.42 : Math.abs(k) === 2 ? 0.22 : 0.12;
      o += '<g opacity="' + a + '" transform="translate(' + x + ' 0) scale(' + s + ')">';
      if (k !== 0 || true) o += '<rect x="-260" y="130" width="70" height="48" fill="url(#h-sti)"/><rect x="190" y="130" width="70" height="48" fill="url(#h-sti)"/>';
      o += fet(k === 0) + "</g>";
    }
    return o + "</svg>";
  }

  function footer(W) {
    var H = W < 640 ? 220 : 250, dy = H - 250, r = rng(2026), o;
    o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><g transform="translate(0 ' + dy + ')">';
    o += '<rect class="a-nwell" x="-5" y="98" width="' + (W + 10) + '" height="64"/>';
    var x0 = -20, cells = "", polys = "", conts = "", mets = "", acts = "", bounds = "";
    while (x0 < W + 20) {
      var rv = r(), n = rv < 0.45 ? 1 : rv < 0.85 ? 2 : 3, cw = 24 + n * 30, j, cxj;
      bounds += '<path class="a-bound" d="M' + x0 + " 96V228" + '"/>';
      acts += '<rect class="a-act" x="' + (x0 + 3) + '" y="118" width="' + (cw - 6) + '" height="28"/><rect class="a-act" x="' + (x0 + 3) + '" y="170" width="' + (cw - 6) + '" height="28"/>';
      for (j = 0; j <= n; j++) {
        cxj = x0 + 12 + j * 30;
        if (j % 2 === 0) {
          mets += '<rect class="a-m1" x="' + (cxj - 4) + '" y="108" width="8" height="30"/><rect class="a-m1" x="' + (cxj - 4) + '" y="178" width="8" height="38"/>';
        } else {
          mets += '<rect class="a-m1" x="' + (cxj - 4) + '" y="126" width="8" height="64"/>';
        }
        conts += '<rect class="a-c" x="' + (cxj - 3) + '" y="129" width="6" height="6"/><rect class="a-c" x="' + (cxj - 3) + '" y="181" width="6" height="6"/>';
      }
      for (j = 0; j < n; j++) {
        var px = x0 + 23 + j * 30;
        polys += '<rect class="a-pl" x="' + px + '" y="106" width="8" height="102"/><rect class="a-pl" x="' + (px - 5) + '" y="152" width="18" height="12"/>';
        conts += '<rect class="a-c" x="' + (px + 1) + '" y="155" width="6" height="6"/>';
      }
      x0 += cw;
    }
    o += bounds + acts + polys + mets + conts;
    o += '<rect class="a-m1 a-rail" x="-5" y="98" width="' + (W + 10) + '" height="12"/><rect class="a-m1 a-rail" x="-5" y="214" width="' + (W + 10) + '" height="12"/>';
    o += '<text class="a-t" x="' + Math.max(16, W / 2 - 340) + '" y="242">';
    o += "</text>";
    var lx = Math.max(16, W / 2 - 340), items = [["a-nwell", "n-well"], ["a-act", "active"], ["a-pl", "poly"], ["a-c", "contact"], ["a-m1", "metal 1"]], cur = lx;
    items.forEach(function (it) {
      o += '<rect class="' + it[0] + '" x="' + cur + '" y="234" width="9" height="9"/><text class="a-t" x="' + (cur + 14) + '" y="242">' + it[1] + "</text>";
      cur += 22 + it[1].length * 6.6;
    });
    o += '<text class="a-t a-ti" x="' + Math.min(W - 16, W / 2 + 340) + '" y="242" text-anchor="end">GDSII</text>';
    return o + "</g></svg>";
  }

  function draw() {
    var W = document.documentElement.clientWidth || window.innerWidth;
    top.style.height = "260px"; top.innerHTML = header(W);
    bot.style.height = (W < 640 ? 220 : 250) + "px"; bot.innerHTML = footer(W);
  }
  var rz, lw = 0;
  window.addEventListener("resize", function () {
    var w = document.documentElement.clientWidth; if (w === lw) return; lw = w;
    clearTimeout(rz); rz = setTimeout(draw, 120);
  });
  lw = document.documentElement.clientWidth;
  draw();
})();
