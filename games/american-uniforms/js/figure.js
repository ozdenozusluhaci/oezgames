/* American Battle Uniforms — 2.5D izometrik sahne + asker figürü motoru
   Tüm çizimler özgün, parametrik SVG'dir. Dış kaynak yok. */
(function (global) {
  'use strict';

  // ---------- küçük yardımcılar ----------
  function poly(pts) { return 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') + ' Z'; }
  function mir(pts) { return pts.map(function (p) { return [400 - p[0], p[1]]; }).reverse(); }
  function pair(pts) { return poly(pts) + ' ' + poly(mir(pts)); }
  function rect(x1, y1, x2, y2) { return poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]]); }
  function ell(cx, cy, rx, ry) {
    return 'M' + (cx - rx) + ',' + cy + ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx + rx) + ',' + cy +
      ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx - rx) + ',' + cy + ' Z';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var LINE = '#2b2b33';
  var SCENE_N = 0;

  // ---------- izometrik zemin ----------
  var CX = 200, CY = 372, HW = 150, HH = 75;
  function iso(u, v, z) { return [CX + (u - v) * HW / 2, CY + (u + v) * HH / 2 - (z || 0)]; }
  function ip(pts) { return 'M' + pts.map(function (p) { var q = iso(p[0], p[1], p[2]); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L') + ' Z'; }
  function isoBox(u, v, su, sv, h, cT, cL, cR, extra) {
    var o = '';
    o += '<path d="' + ip([[u, v + sv, 0], [u + su, v + sv, 0], [u + su, v + sv, h], [u, v + sv, h]]) + '" fill="' + cL + '" ' + (extra || '') + '/>';
    o += '<path d="' + ip([[u + su, v, 0], [u + su, v + sv, 0], [u + su, v + sv, h], [u + su, v, h]]) + '" fill="' + cR + '" ' + (extra || '') + '/>';
    o += '<path d="' + ip([[u, v, h], [u + su, v, h], [u + su, v + sv, h], [u, v + sv, h]]) + '" fill="' + cT + '" ' + (extra || '') + '/>';
    return o;
  }

  var GROUNDS = {
    grass: ['#a6cf7f', '#86613f', '#6b4c31'],
    dirt: ['#b8a07a', '#86613f', '#6b4c31'],
    mud: ['#a58f70', '#7a5c40', '#5f4631'],
    snow: ['#f1f5f8', '#86613f', '#6b4c31'],
    jungle: ['#7fb160', '#6b5236', '#553f29'],
    sand: ['#ecd7a4', '#c9a86b', '#ad8d54'],
    tropic: ['#b9d68a', '#c9a86b', '#ad8d54'],
    concrete: ['#cfccc5', '#a19d95', '#88847d'],
    deck: ['#c99a62', '#8a5a32', '#6b4424'],
    rock: ['#b7ad94', '#86613f', '#6b4c31']
  };

  function tile(ground) {
    var g = GROUNDS[ground] || GROUNDS.grass;
    var t = 20;
    var o = '';
    o += '<path d="' + ip([[-1, 1, 0], [1, 1, 0], [1, 1, -t], [-1, 1, -t]]) + '" fill="' + g[1] + '"/>';
    o += '<path d="' + ip([[1, -1, 0], [1, 1, 0], [1, 1, -t], [1, -1, -t]]) + '" fill="' + g[2] + '"/>';
    o += '<path d="' + ip([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]) + '" fill="' + g[0] + '"/>';
    // kenar çizgisi + hafif doku
    o += '<path d="' + ip([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]) + '" fill="url(#tileShine)"/>';
    if (ground === 'deck') { // güverte tahtaları
      var pl = [];
      for (var k = -0.75; k < 0.8; k += 0.25) { var q1 = iso(k, -1, 0), q2 = iso(k, 1, 0); pl.push('M' + q1 + ' L' + q2); }
      o += '<path d="' + pl.join(' ') + '" stroke="#a87a48" stroke-width="1.3"/>';
    }
    if (ground === 'concrete') {
      o += '<path d="' + [[-0.33], [0.33]].map(function (a) { var p1 = iso(a[0], -1, 0), p2 = iso(a[0], 1, 0), p3 = iso(-1, a[0], 0), p4 = iso(1, a[0], 0); return 'M' + p1 + ' L' + p2 + ' M' + p3 + ' L' + p4; }).join(' ') + '" stroke="#b3afa7" stroke-width="1.2"/>';
    }
    return o;
  }

  // ---------- dekor ----------
  function tent(u, v, len, wid, h, c1, c2, c3) {
    var m = v + wid / 2, o = '';
    o += '<path d="' + ip([[u, v, 0], [u + len, v, 0], [u + len, m, h], [u, m, h]]) + '" fill="' + c3 + '"/>';
    o += '<path d="' + ip([[u, v + wid, 0], [u + len, v + wid, 0], [u + len, m, h], [u, m, h]]) + '" fill="' + c1 + '"/>';
    o += '<path d="' + ip([[u + len, v, 0], [u + len, v + wid, 0], [u + len, m, h]]) + '" fill="' + c2 + '"/>';
    var a = iso(u + len, m, 0), b = iso(u + len, m, h * 0.75);
    o += '<path d="M' + a + ' L' + b + '" stroke="#5a4632" stroke-width="1.2"/>';
    return o;
  }
  function flag13(u, v) {
    var b = iso(u, v, 0), x = b[0], y = b[1], top = y - 120, o = '';
    o += '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="2.5" fill="rgba(0,0,0,.18)"/>';
    o += '<rect x="' + (x - 1.4) + '" y="' + top + '" width="2.8" height="' + (y - top) + '" fill="#7a5a3a"/>';
    o += '<circle cx="' + x + '" cy="' + (top - 2) + '" r="2.8" fill="#d6ad45"/>';
    var fx = x + 1.4, fy = top + 4, w = 44, hh = 28;
    o += '<g class="flag-wave"><rect x="' + fx + '" y="' + fy + '" width="' + w + '" height="' + hh + '" fill="#f4efe3"/>';
    for (var i = 0; i < 7; i++) o += '<rect x="' + fx + '" y="' + (fy + i * (hh / 6.5)) + '" width="' + w + '" height="' + (hh / 13) + '" fill="#b33a3a"/>';
    o += '<rect x="' + fx + '" y="' + fy + '" width="19" height="15" fill="#2c3f73"/>';
    for (var k = 0; k < 13; k++) {
      var an = k / 13 * Math.PI * 2;
      o += '<circle cx="' + (fx + 9.5 + Math.cos(an) * 5).toFixed(1) + '" cy="' + (fy + 7.5 + Math.sin(an) * 5).toFixed(1) + '" r="0.9" fill="#fff"/>';
    }
    o += '</g>';
    return o;
  }
  function campfire(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="16" ry="7" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 13) + ',' + (y + 3) + ' L' + (x + 11) + ',' + (y - 4) + ' M' + (x - 11) + ',' + (y - 4) + ' L' + (x + 13) + ',' + (y + 3) + '" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="flame"><path d="M' + x + ',' + (y - 26) + ' Q' + (x + 10) + ',' + (y - 10) + ' ' + (x + 6) + ',' + (y - 2) + ' L' + (x - 6) + ',' + (y - 2) + ' Q' + (x - 10) + ',' + (y - 12) + ' ' + x + ',' + (y - 26) + ' Z" fill="#f4a13b"/>' +
      '<path d="M' + x + ',' + (y - 16) + ' Q' + (x + 5) + ',' + (y - 7) + ' ' + (x + 3) + ',' + (y - 2) + ' L' + (x - 3) + ',' + (y - 2) + ' Q' + (x - 5) + ',' + (y - 8) + ' ' + x + ',' + (y - 16) + ' Z" fill="#ffe08a"/></g>';
  }
  function palisade(u0, u1, v) {
    var o = '';
    for (var u = u0; u <= u1; u += 0.11) {
      var p = iso(u, v, 0), x = p[0], y = p[1];
      o += '<path d="M' + (x - 4.5) + ',' + y + ' L' + (x - 4.5) + ',' + (y - 52) + ' L' + x + ',' + (y - 60) + ' L' + (x + 4.5) + ',' + (y - 52) + ' L' + (x + 4.5) + ',' + y + ' Z" fill="#9b7449" stroke="#6b4c31" stroke-width="1"/>';
      o += '<path d="M' + (x + 1.5) + ',' + (y - 52) + ' L' + (x + 1.5) + ',' + y + '" stroke="#7d5a37" stroke-width="3" opacity=".6"/>';
    }
    return o;
  }
  function drum(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="15" ry="6" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 13) + ',' + (y - 22) + ' L' + (x - 13) + ',' + y + ' A13,5 0 0,0 ' + (x + 13) + ',' + y + ' L' + (x + 13) + ',' + (y - 22) + ' Z" fill="#2c3f73"/>' +
      '<path d="M' + (x - 13) + ',' + (y - 3) + ' A13,5 0 0,0 ' + (x + 13) + ',' + (y - 3) + ' M' + (x - 13) + ',' + (y - 20) + ' A13,5 0 0,0 ' + (x + 13) + ',' + (y - 20) + '" stroke="#b33a3a" stroke-width="3" fill="none"/>' +
      '<path d="M' + (x - 10) + ',' + (y - 18) + ' L' + (x - 3) + ',' + (y - 1) + ' L' + (x + 4) + ',' + (y - 18) + ' L' + (x + 11) + ',' + (y - 1) + '" stroke="#f4efe3" stroke-width="1" fill="none"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 22) + '" rx="13" ry="5" fill="#efe6cf" stroke="#b33a3a" stroke-width="2"/>';
  }
  function fence(u, v0, v1) {
    var o = '', posts = [];
    for (var v = v0; v <= v1 + 0.001; v += 0.32) posts.push(v);
    var r1 = [], r2 = [];
    posts.forEach(function (v) { var a = iso(u, v, 16), b = iso(u, v, 28); r1.push(a); r2.push(b); });
    o += '<path d="M' + r1.join(' L') + '" stroke="#8a6a44" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    o += '<path d="M' + r2.join(' L') + '" stroke="#9b7a52" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    posts.forEach(function (v) { var a = iso(u, v, 0); o += '<rect x="' + (a[0] - 2.5) + '" y="' + (a[1] - 34) + '" width="5" height="34" fill="#7a5a3a"/>'; });
    return o;
  }
  function palm(u, v, s) {
    s = s || 1;
    var p = iso(u, v, 0), x = p[0], y = p[1], topX = x + 14 * s, topY = y - 110 * s, o = '';
    o += '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 14 * s + '" ry="' + 5 * s + '" fill="rgba(0,0,0,.15)"/>';
    o += '<path d="M' + (x - 5 * s) + ',' + y + ' Q' + (x + 2 * s) + ',' + (y - 60 * s) + ' ' + (topX - 3 * s) + ',' + topY + ' L' + (topX + 3 * s) + ',' + (topY + 2) + ' Q' + (x + 8 * s) + ',' + (y - 58 * s) + ' ' + (x + 5 * s) + ',' + y + ' Z" fill="#9b7449"/>';
    var leaves = [[-48, 10], [-30, -18], [0, -26], [32, -16], [50, 12], [18, 24], [-20, 22]];
    leaves.forEach(function (l, i) {
      var ex = topX + l[0] * s, ey = topY + l[1] * s;
      o += '<path d="M' + topX + ',' + topY + ' Q' + ((topX + ex) / 2) + ',' + (Math.min(topY, ey) - 16 * s) + ' ' + ex + ',' + ey + ' Q' + ((topX + ex) / 2 + 4) + ',' + (Math.min(topY, ey) - 4 * s) + ' ' + topX + ',' + (topY + 3) + ' Z" fill="' + (i % 2 ? '#5f9a45' : '#74b154') + '"/>';
    });
    o += '<circle cx="' + topX + '" cy="' + (topY + 3) + '" r="' + 4 * s + '" fill="#7a5a3a"/>';
    return o;
  }
  function sandbags(u0, u1, v) {
    var o = '';
    for (var row = 0; row < 3; row++) {
      for (var u = u0 + (row % 2) * 0.09; u <= u1; u += 0.18) {
        var p = iso(u, v, row * 10 + 5), x = p[0], y = p[1];
        o += '<ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="7" fill="#c2ac80" stroke="#8f7a52" stroke-width="1.2"/>';
        o += '<path d="M' + (x - 6) + ',' + (y - 2) + ' Q' + x + ',' + (y + 3) + ' ' + (x + 6) + ',' + (y - 2) + '" stroke="#a38e62" stroke-width="1" fill="none"/>';
      }
    }
    return o;
  }
  function duckboard(u, v) {
    var o = '';
    for (var i = 0; i < 7; i++) o += '<path d="' + ip([[u + i * 0.07, v, 1], [u + i * 0.07 + 0.05, v, 1], [u + i * 0.07 + 0.05, v + 0.36, 1], [u + i * 0.07, v + 0.36, 1]]) + '" fill="#a07a50" stroke="#6b4c31" stroke-width=".6"/>';
    return o;
  }
  function parachute(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<path d="M' + (x - 42) + ',' + (y + 4) + ' Q' + (x - 30) + ',' + (y - 26) + ' ' + (x - 6) + ',' + (y - 20) + ' Q' + (x + 8) + ',' + (y - 34) + ' ' + (x + 30) + ',' + (y - 16) + ' Q' + (x + 44) + ',' + (y - 6) + ' ' + (x + 36) + ',' + (y + 6) + ' Q' + x + ',' + (y + 14) + ' ' + (x - 42) + ',' + (y + 4) + ' Z" fill="#f3efe4" stroke="#b9b2a0" stroke-width="1.2"/>' +
      '<path d="M' + (x - 30) + ',' + (y - 8) + ' Q' + (x - 10) + ',' + (y - 4) + ' ' + (x - 6) + ',' + (y - 20) + ' M' + (x + 6) + ',' + (y - 2) + ' Q' + (x + 18) + ',' + (y - 6) + ' ' + (x + 30) + ',' + (y - 16) + '" stroke="#cfc8b5" stroke-width="1.2" fill="none"/>' +
      '<path d="M' + (x + 36) + ',' + (y + 6) + ' Q' + (x + 60) + ',' + (y + 14) + ' ' + (x + 78) + ',' + (y + 24) + ' M' + (x + 30) + ',' + (y + 8) + ' Q' + (x + 56) + ',' + (y + 18) + ' ' + (x + 74) + ',' + (y + 28) + '" stroke="#8f8a7a" stroke-width=".8" fill="none"/>';
  }
  function bush(u, v, s, c1, c2) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 22 * s + '" ry="' + 7 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<circle cx="' + (x - 12 * s) + '" cy="' + (y - 12 * s) + '" r="' + 13 * s + '" fill="' + c2 + '"/>' +
      '<circle cx="' + (x + 11 * s) + '" cy="' + (y - 13 * s) + '" r="' + 14 * s + '" fill="' + c2 + '"/>' +
      '<circle cx="' + x + '" cy="' + (y - 24 * s) + '" r="' + 15 * s + '" fill="' + c1 + '"/>' +
      '<circle cx="' + (x - 5 * s) + '" cy="' + (y - 28 * s) + '" r="' + 5 * s + '" fill="rgba(255,255,255,.18)"/>';
  }
  function pine(u, v, s, snow) {
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '';
    s = s || 1;
    o += '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 16 * s + '" ry="' + 6 * s + '" fill="rgba(0,0,0,.14)"/>';
    o += '<rect x="' + (x - 3 * s) + '" y="' + (y - 14 * s) + '" width="' + 6 * s + '" height="' + 14 * s + '" fill="#6b4c31"/>';
    [[0, 30, 22], [22, 26, 18], [42, 20, 14]].forEach(function (t) {
      var by = y - 12 * s - t[0] * s, w = t[2] * s, h = t[1] * s;
      o += '<path d="M' + (x - w) + ',' + by + ' L' + x + ',' + (by - h) + ' L' + (x + w) + ',' + by + ' Z" fill="#3f7a55"/>';
      o += '<path d="M' + x + ',' + (by - h) + ' L' + (x + w) + ',' + by + ' L' + x + ',' + by + ' Z" fill="#336646"/>';
      if (snow) o += '<path d="M' + (x - w * 0.55) + ',' + (by - h * 0.45) + ' L' + x + ',' + (by - h) + ' L' + (x + w * 0.55) + ',' + (by - h * 0.45) + ' Q' + x + ',' + (by - h * 0.3) + ' ' + (x - w * 0.55) + ',' + (by - h * 0.45) + ' Z" fill="#f4f8fb"/>';
    });
    return o;
  }
  function fern(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '';
    s = s || 1;
    [[-40, -30], [-20, -46], [6, -52], [30, -40], [44, -18], [-44, -8]].forEach(function (l, i) {
      var ex = x + l[0] * s, ey = y + l[1] * s;
      o += '<path d="M' + x + ',' + y + ' Q' + (x + l[0] * s * 0.3) + ',' + (ey - 10 * s) + ' ' + ex + ',' + ey + ' Q' + (x + l[0] * s * 0.5) + ',' + (ey + 6 * s) + ' ' + x + ',' + y + ' Z" fill="' + (i % 2 ? '#4f8a3c' : '#62a24a') + '"/>';
    });
    return o;
  }
  function bamboo(u, v, h) {
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '';
    for (var k = 0; k < 3; k++) {
      var bx = x + k * 9 - 9, hh = h - k * 14;
      o += '<rect x="' + (bx - 2.5) + '" y="' + (y - hh) + '" width="5" height="' + hh + '" fill="#8fb35a"/>';
      for (var j = 14; j < hh; j += 16) o += '<rect x="' + (bx - 3) + '" y="' + (y - j) + '" width="6" height="2" fill="#6b8a3f"/>';
      o += '<path d="M' + bx + ',' + (y - hh + 10) + ' q12,-6 20,2 q-10,2 -20,-2 Z" fill="#6aa04a"/>';
    }
    return o;
  }
  function dune(u, v, w, h, c) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<path d="M' + (x - w) + ',' + y + ' Q' + (x - w * 0.2) + ',' + (y - h) + ' ' + (x + w * 0.3) + ',' + (y - h * 0.7) + ' Q' + (x + w * 0.7) + ',' + (y - h * 0.4) + ' ' + (x + w) + ',' + y + ' Z" fill="' + c + '"/>';
  }
  function antenna(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<path d="M' + x + ',' + y + ' L' + x + ',' + (y - 100) + '" stroke="#7d7d7d" stroke-width="2.5"/>' +
      '<path d="M' + (x - 8) + ',' + y + ' L' + x + ',' + (y - 40) + ' L' + (x + 8) + ',' + y + '" stroke="#9a9a9a" stroke-width="1.2" fill="none"/>' +
      '<circle cx="' + x + '" cy="' + (y - 100) + '" r="3" fill="#e0564b" class="blink"/>' +
      '<path d="M' + (x + 3) + ',' + (y - 70) + ' q12,-4 14,8 q-12,4 -14,-8 Z" fill="#d8d8d8" stroke="#9a9a9a"/>';
  }
  function tufts(list, c) {
    return list.map(function (t) {
      var p = iso(t[0], t[1], 0), x = p[0], y = p[1];
      return '<path d="M' + (x - 5) + ',' + y + ' L' + (x - 3) + ',' + (y - 8) + ' L' + (x - 1) + ',' + y + ' L' + (x + 1) + ',' + (y - 10) + ' L' + (x + 3) + ',' + y + ' L' + (x + 5) + ',' + (y - 7) + ' L' + (x + 6) + ',' + y + ' Z" fill="' + c + '"/>';
    }).join('');
  }
  function flowers(list) {
    return list.map(function (t, i) {
      var p = iso(t[0], t[1], 0);
      var c = ['#f4e36b', '#f08aa0', '#ffffff'][i % 3];
      return '<circle cx="' + p[0] + '" cy="' + (p[1] - 3) + '" r="2.4" fill="' + c + '"/><circle cx="' + p[0] + '" cy="' + (p[1] - 3) + '" r=".9" fill="#d88a2a"/>';
    }).join('');
  }
  function rocks(list, c) {
    return list.map(function (t) {
      var p = iso(t[0], t[1], 0);
      return '<ellipse cx="' + p[0] + '" cy="' + (p[1] - 2) + '" rx="' + t[2] + '" ry="' + (t[2] * 0.6) + '" fill="' + c + '"/><ellipse cx="' + (p[0] - t[2] * 0.3) + '" cy="' + (p[1] - 3) + '" rx="' + t[2] * 0.4 + '" ry="' + t[2] * 0.2 + '" fill="rgba(255,255,255,.3)"/>';
    }).join('');
  }

  var PROPS = {
    camp1779: {
      back: function () { return tent(-0.95, 0.2, 0.5, 0.45, 46, '#efe6d0', '#dccfb2', '#cfc1a2') + flag13(0.45, -0.8); },
      front: function () { return campfire(0.85, 0.05) + tufts([[0.5, 0.5], [0.7, 0.1], [-0.7, 0.2]], '#6fa04e') + flowers([[0.55, 0.62], [0.35, 0.8], [-0.1, 0.85]]); }
    },
    fort1812: {
      back: function () { return palisade(-0.98, 0.35, -0.95) + drum(0.62, -0.45); },
      front: function () { return tufts([[0.6, 0.45], [-0.55, 0.5], [0.2, 0.8]], '#8a9a5a') + rocks([[-0.6, 0.75, 6], [0.72, 0.72, 4]], '#9e9a90'); }
    },
    camp1863: {
      back: function () { return tent(-0.95, 0.15, 0.5, 0.42, 44, '#f1ead8', '#ddd2b8', '#cfc3a7') + fence(0.88, -0.95, 0.33); },
      front: function () { return tufts([[-0.6, 0.35], [0.4, 0.7], [-0.2, 0.85]], '#6fa04e') + flowers([[-0.5, 0.6], [0.6, 0.55]]); }
    },
    cuba1898: {
      back: function () { return palm(-0.65, -0.7, 1.05) + palm(0.55, -0.85, 0.8); },
      front: function () { return tufts([[0.55, 0.5], [-0.6, 0.45], [0.1, 0.85]], '#7faf4f') + rocks([[0.72, 0.2, 5]], '#b7a47f') + flowers([[-0.3, 0.75], [0.35, 0.72]]); }
    },
    trench1918: {
      back: function () { return sandbags(-0.95, 0.95, -0.9); },
      front: function () { return duckboard(0.35, 0.2) + rocks([[-0.6, 0.6, 5], [-0.75, 0.3, 3]], '#7d6c55'); }
    },
    drop1944: {
      back: function () { return parachute(-0.85, 0.2) + bush(0.55, -0.85, 1, '#5f9a4a', '#4d823b') + bush(0.9, -0.45, 0.8, '#5f9a4a', '#4d823b'); },
      front: function () { return tufts([[0.5, 0.55], [-0.5, 0.6], [0.8, 0.2]], '#5f944a') + flowers([[0.3, 0.8], [-0.25, 0.82], [0.62, 0.62]]); }
    },
    korea1951: {
      back: function () { return pine(-0.75, -0.7, 1.1, true) + pine(0.55, -0.9, 0.9, true) + pine(-0.2, -0.95, 0.75, true); },
      front: function () { return rocks([[0.6, 0.55, 7], [-0.6, 0.62, 5]], '#dfe7ee') + pine(0.85, 0.05, 0.55, true); }
    },
    jungle1968: {
      back: function () { return bamboo(-0.8, -0.8, 110) + fern(0.4, -0.85, 1.1) + fern(-0.2, -0.9, 0.9); },
      front: function () { return fern(0.72, 0.35, 0.7) + fern(-0.7, 0.45, 0.7) + '<ellipse cx="' + iso(0.2, 0.7, 0)[0] + '" cy="' + iso(0.2, 0.7, 0)[1] + '" rx="22" ry="7" fill="#7aa9b8" opacity=".7"/>'; }
    },
    desert1991: {
      back: function () { return dune(-0.4, -0.9, 80, 34, '#e3c98d') + dune(0.6, -0.8, 60, 24, '#dcc085') + isoBox(-0.95, -0.55, 0.45, 0.4, 30, '#cdb68a', '#c2a979', '#a88f63'); },
      front: function () { return rocks([[0.6, 0.55, 6], [0.8, 0.2, 4], [-0.6, 0.7, 5]], '#c9ad76'); }
    },
    base2020: {
      back: function () { return isoBox(0.2, -0.98, 0.7, 0.34, 46, '#b9a582', '#a8936f', '#8d7a5a') + isoBox(-0.95, -0.4, 0.14, 0.5, 24, '#d9d6cf', '#bfbbb3', '#a8a49c') + antenna(-0.55, -0.9); },
      front: function () { return tufts([[0.6, 0.6], [-0.65, 0.55]], '#8aa35a') + rocks([[0.3, 0.82, 4]], '#9d9a93'); }
    },
    mexico1847: {
      back: function () { return agave(-0.75, -0.6, 1.1) + cactus(0.6, -0.8, 1) + isoBox(-0.95, 0.15, 0.4, 0.3, 26, '#d9b98d', '#c9a678', '#b08e62'); },
      front: function () { return rocks([[0.7, 0.5, 6], [-0.5, 0.72, 4]], '#b7a07c') + agave(0.85, 0.25, 0.6) + tufts([[0.4, 0.75]], '#9aa865'); }
    },
    hospital1918: {
      back: function () { return tent(-0.95, -0.95, 0.62, 0.5, 52, '#f1ead8', '#ddd2b8', '#cfc3a7') + redCross(-0.62, -0.7, 34) + fence(0.88, -0.95, 0.2); },
      front: function () { return tufts([[0.6, 0.5], [-0.6, 0.6], [0.2, 0.84]], '#6fa04e') + flowers([[0.4, 0.72], [-0.3, 0.8]]); }
    },
    post1943: {
      back: function () { return isoBox(0.15, -0.98, 0.75, 0.3, 40, '#b48a5c', '#9b7449', '#7d5a37') + mailSacks(-0.75, -0.7) + mailSacks(-0.45, -0.95); },
      front: function () { return isoBox(0.62, 0.35, 0.3, 0.3, 18, '#c8a476', '#b08e62', '#957550'); }
    },
    fob2007: {
      back: function () { return hesco(-0.95, -0.95, 4) + antenna(0.7, -0.85); },
      front: function () { return rocks([[0.6, 0.55, 6], [-0.6, 0.7, 5], [0.8, 0.2, 3]], '#c9ad76'); }
    }
  };
  function cactus(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '';
    o += '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 16 * s + '" ry="' + 5 * s + '" fill="rgba(0,0,0,.15)"/>';
    [[0, -22, 13, 16], [-12, -44, 10, 13], [11, -46, 10, 12], [-2, -64, 8, 10]].forEach(function (c, i) {
      o += '<ellipse cx="' + (x + c[0] * s) + '" cy="' + (y + c[1] * s) + '" rx="' + c[2] * s + '" ry="' + c[3] * s + '" fill="' + (i % 2 ? '#5f9a58' : '#6fae64') + '" stroke="#3f6e3a" stroke-width="1.2"/>';
    });
    o += '<circle cx="' + (x - 2 * s) + '" cy="' + (y - 76 * s) + '" r="' + 3.4 * s + '" fill="#e8577a"/><circle cx="' + (x + 13 * s) + '" cy="' + (y - 58 * s) + '" r="' + 3 * s + '" fill="#f4c542"/>';
    return o;
  }
  function agave(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '';
    [-60, -35, -12, 12, 35, 60].forEach(function (a, i) {
      var r = a * Math.PI / 180, ex = x + Math.sin(r) * 34 * s, ey = y - Math.cos(r) * 34 * s;
      o += '<path d="M' + (x - 4 * s) + ',' + y + ' Q' + ((x + ex) / 2) + ',' + ((y + ey) / 2 - 4) + ' ' + ex + ',' + ey + ' Q' + ((x + ex) / 2 + 4) + ',' + ((y + ey) / 2 + 2) + ' ' + (x + 4 * s) + ',' + y + ' Z" fill="' + (i % 2 ? '#7aa38a' : '#8db89c') + '" stroke="#55806a" stroke-width="1"/>';
    });
    return o;
  }
  function redCross(u, v, h) {
    var p = iso(u, v, h), x = p[0], y = p[1];
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#fff" stroke="#d9d0bd"/><path d="M' + (x - 2.6) + ',' + (y - 7) + ' h5.2 v4.4 h4.4 v5.2 h-4.4 v4.4 h-5.2 v-4.4 h-4.4 v-5.2 h4.4 Z" fill="#c0392b"/>';
  }
  function mailSacks(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="18" ry="6" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 15) + ',' + y + ' Q' + (x - 18) + ',' + (y - 26) + ' ' + (x - 6) + ',' + (y - 34) + ' L' + (x - 3) + ',' + (y - 40) + ' L' + (x + 3) + ',' + (y - 40) + ' L' + (x + 6) + ',' + (y - 34) + ' Q' + (x + 18) + ',' + (y - 26) + ' ' + (x + 15) + ',' + y + ' Z" fill="#c9b58a" stroke="#8f7a52" stroke-width="1.3"/>' +
      '<path d="M' + (x - 6) + ',' + (y - 34) + ' L' + (x + 6) + ',' + (y - 34) + '" stroke="#6b4a2a" stroke-width="2.4"/>' +
      '<rect x="' + (x - 7) + '" y="' + (y - 20) + '" width="14" height="9" rx="1" fill="#fbf6e6" stroke="#8f7a52"/>';
  }
  function hesco(u0, v, n) {
    var o = '';
    for (var i = 0; i < n; i++) o += isoBox(u0 + i * 0.3, v, 0.28, 0.28, 38, '#d8c08e', '#c4ab78', '#a99062', 'stroke="#8e7a52" stroke-width=".8"');
    return o;
  }

  // ---------- İngiliz Ordusu sahneleri (mevcut sahnelere dokunulmadan eklendi) ----------
  function unionFlag(u, v, ver) { // ver '1606': İskoç + İngiliz haçı; '1801': İrlanda haçı eklenmiş hali
    var b = iso(u, v, 0), x = b[0], y = b[1], top = y - 118, o = '';
    o += '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="2.5" fill="rgba(0,0,0,.18)"/>';
    o += '<rect x="' + (x - 1.4) + '" y="' + top + '" width="2.8" height="' + (y - top) + '" fill="#7a5a3a"/>';
    o += '<circle cx="' + x + '" cy="' + (top - 2) + '" r="2.8" fill="#d6ad45"/>';
    var fx = x + 1.4, fy = top + 4, w = 46, h = 28, cx = fx + w / 2, cy = fy + h / 2, id = 'uf' + (++SCENE_N);
    o += '<g class="flag-wave"><clipPath id="' + id + '"><rect x="' + fx + '" y="' + fy + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')">';
    o += '<rect x="' + fx + '" y="' + fy + '" width="' + w + '" height="' + h + '" fill="#2c3f73"/>';
    o += '<path d="M' + fx + ',' + fy + ' L' + (fx + w) + ',' + (fy + h) + ' M' + (fx + w) + ',' + fy + ' L' + fx + ',' + (fy + h) + '" stroke="#f4efe3" stroke-width="5.6"/>';
    if (ver === '1801') o += '<path d="M' + fx + ',' + (fy - 1) + ' L' + cx + ',' + (cy - 1) + ' M' + (fx + w) + ',' + (fy + h + 1) + ' L' + cx + ',' + (cy + 1) + ' M' + (fx + w + 1) + ',' + fy + ' L' + (cx + 1) + ',' + cy + ' M' + (fx - 1) + ',' + (fy + h) + ' L' + (cx - 1) + ',' + cy + '" stroke="#b33a3a" stroke-width="1.9"/>';
    o += '<path d="M' + cx + ',' + fy + ' L' + cx + ',' + (fy + h) + ' M' + fx + ',' + cy + ' L' + (fx + w) + ',' + cy + '" stroke="#f4efe3" stroke-width="8"/>';
    o += '<path d="M' + cx + ',' + fy + ' L' + cx + ',' + (fy + h) + ' M' + fx + ',' + cy + ' L' + (fx + w) + ',' + cy + '" stroke="#b33a3a" stroke-width="4.6"/>';
    o += '</g></g>';
    return o;
  }
  function haystack(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 22 * s + '" ry="' + 7 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 20 * s) + ',' + y + ' Q' + (x - 20 * s) + ',' + (y - 34 * s) + ' ' + x + ',' + (y - 44 * s) + ' Q' + (x + 20 * s) + ',' + (y - 34 * s) + ' ' + (x + 20 * s) + ',' + y + ' Z" fill="#e2c46a" stroke="#b8963f" stroke-width="1.2"/>' +
      '<path d="M' + (x - 12 * s) + ',' + (y - 8 * s) + ' l4,-10 M' + (x - 2 * s) + ',' + (y - 10 * s) + ' l2,-14 M' + (x + 9 * s) + ',' + (y - 8 * s) + ' l-2,-12 M' + (x - 6 * s) + ',' + (y - 28 * s) + ' l3,-8" stroke="#c9a54e" stroke-width="1.2"/>';
  }
  function bellTent(u, v, s, c1, c2) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 30 * s + '" ry="' + 9 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 28 * s) + ',' + y + ' Q' + (x - 10 * s) + ',' + (y - 30 * s) + ' ' + x + ',' + (y - 56 * s) + ' Q' + (x + 10 * s) + ',' + (y - 30 * s) + ' ' + (x + 28 * s) + ',' + y + ' Q' + x + ',' + (y + 7 * s) + ' ' + (x - 28 * s) + ',' + y + ' Z" fill="' + (c1 || '#efe6d0') + '" stroke="#b8ab8c" stroke-width="1.2"/>' +
      '<path d="M' + x + ',' + (y - 56 * s) + ' Q' + (x + 10 * s) + ',' + (y - 30 * s) + ' ' + (x + 28 * s) + ',' + y + ' Q' + (x + 14 * s) + ',' + (y + 4 * s) + ' ' + (x + 4 * s) + ',' + (y + 4 * s) + ' Z" fill="' + (c2 || '#d9ccb0') + '"/>' +
      '<path d="M' + (x - 3 * s) + ',' + (y + 4 * s) + ' L' + x + ',' + (y - 22 * s) + ' L' + (x + 5 * s) + ',' + (y + 4 * s) + ' Z" fill="#6b5a40"/>' +
      '<path d="M' + x + ',' + (y - 56 * s) + ' L' + x + ',' + (y - 64 * s) + '" stroke="#7a5a3a" stroke-width="2"/>';
  }
  function barrel(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="13" ry="5" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 11) + ',' + (y - 24) + ' Q' + (x - 14) + ',' + (y - 12) + ' ' + (x - 11) + ',' + y + ' A11,4 0 0,0 ' + (x + 11) + ',' + y + ' Q' + (x + 14) + ',' + (y - 12) + ' ' + (x + 11) + ',' + (y - 24) + ' Z" fill="#9a6b3f" stroke="#6b4a2a" stroke-width="1.2"/>' +
      '<path d="M' + (x - 12.6) + ',' + (y - 6) + ' A12.6,4.4 0 0,0 ' + (x + 12.6) + ',' + (y - 6) + ' M' + (x - 12.6) + ',' + (y - 18) + ' A12.6,4.4 0 0,0 ' + (x + 12.6) + ',' + (y - 18) + '" stroke="#5a5a5a" stroke-width="2" fill="none"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 24) + '" rx="11" ry="4" fill="#b98a5a" stroke="#6b4a2a" stroke-width="1.2"/>';
  }
  function lantern(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="9" ry="3.4" fill="rgba(0,0,0,.18)"/>' +
      '<circle cx="' + x + '" cy="' + (y - 12) + '" r="14" fill="#ffd77a" opacity=".35" class="glow"/>' +
      '<path d="M' + (x - 6) + ',' + y + ' L' + (x + 6) + ',' + y + ' L' + (x + 5) + ',' + (y - 18) + ' L' + (x - 5) + ',' + (y - 18) + ' Z" fill="#fff3c4" stroke="#6b5a3e" stroke-width="1.4"/>' +
      '<path d="M' + (x - 7) + ',' + (y - 18) + ' L' + (x + 7) + ',' + (y - 18) + ' L' + x + ',' + (y - 25) + ' Z" fill="#7a6a4e"/>' +
      '<path d="M' + x + ',' + (y - 14) + ' q3,-3 0,-6 q-3,3 0,6 Z" fill="#f4a13b"/>' +
      '<path d="M' + (x - 3) + ',' + (y - 25) + ' Q' + x + ',' + (y - 32) + ' ' + (x + 3) + ',' + (y - 25) + '" stroke="#6b5a3e" stroke-width="1.2" fill="none"/>';
  }
  function farmWall(u0, u1, v) {
    var o = '';
    o += isoBox(u0, v, u1 - u0, 0.07, 30, '#d8c7a6', '#c2ae8a', '#a8936f', 'stroke="#8f7c5a" stroke-width=".7"');
    var g = iso(u1 - 0.18, v + 0.07, 0);
    o += '<path d="M' + (g[0] - 9) + ',' + (g[1] - 2) + ' L' + (g[0] - 9) + ',' + (g[1] - 22) + ' Q' + g[0] + ',' + (g[1] - 30) + ' ' + (g[0] + 9) + ',' + (g[1] - 22) + ' L' + (g[0] + 9) + ',' + (g[1] + 4) + ' Z" fill="#6b4a2a"/>';
    o += isoBox(u0 + 0.1, v - 0.32, 0.36, 0.26, 42, '#e0cfae', '#c8b38e', '#ad9672') + '<path d="' + ip([[u0 + 0.1, v - 0.32, 42], [u0 + 0.46, v - 0.32, 42], [u0 + 0.46, v - 0.19, 60], [u0 + 0.1, v - 0.19, 60]]) + '" fill="#b4573f"/>' + '<path d="' + ip([[u0 + 0.1, v - 0.06, 42], [u0 + 0.46, v - 0.06, 42], [u0 + 0.46, v - 0.19, 60], [u0 + 0.1, v - 0.19, 60]]) + '" fill="#9c4a35"/>';
    return o;
  }
  function wheat(list) {
    return list.map(function (t) {
      var p = iso(t[0], t[1], 0), x = p[0], y = p[1], o = '';
      [-4, 0, 4].forEach(function (dx, i) { var h = 18 + i * 3; o += '<path d="M' + (x + dx) + ',' + y + ' L' + (x + dx * 1.4) + ',' + (y - h) + '" stroke="#c9a54e" stroke-width="1.2"/><ellipse cx="' + (x + dx * 1.4) + '" cy="' + (y - h - 3) + '" rx="1.8" ry="4" fill="#e2c46a"/>'; });
      return o;
    }).join('');
  }
  function poppies(list) {
    return list.map(function (t) {
      var p = iso(t[0], t[1], 0), x = p[0], y = p[1];
      return '<path d="M' + x + ',' + y + ' L' + x + ',' + (y - 10) + '" stroke="#5f8a3c" stroke-width="1.2"/><circle cx="' + x + '" cy="' + (y - 11) + '" r="3.4" fill="#d6332b"/><circle cx="' + x + '" cy="' + (y - 11) + '" r="1.1" fill="#1f1a18"/>';
    }).join('');
  }
  function kopje(x, y, w, h, c) {
    return '<path d="M' + (x - w) + ',' + y + ' L' + (x - w * 0.55) + ',' + (y - h * 0.55) + ' L' + (x - w * 0.3) + ',' + (y - h) + ' L' + (x + w * 0.2) + ',' + (y - h) + ' L' + (x + w * 0.35) + ',' + (y - h * 0.7) + ' L' + (x + w) + ',' + y + ' Z" fill="' + c + '" opacity=".85"/>';
  }
  function acacia(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 18 * s + '" ry="' + 5 * s + '" fill="rgba(0,0,0,.14)"/>' +
      '<path d="M' + (x - 3 * s) + ',' + y + ' L' + (x - 2 * s) + ',' + (y - 40 * s) + ' L' + (x - 16 * s) + ',' + (y - 62 * s) + ' M' + (x - 2 * s) + ',' + (y - 40 * s) + ' L' + (x + 14 * s) + ',' + (y - 64 * s) + '" stroke="#6b4c31" stroke-width="' + 4 * s + '" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 66 * s) + '" rx="' + 40 * s + '" ry="' + 10 * s + '" fill="#7f9a4a"/>' +
      '<ellipse cx="' + (x - 6 * s) + '" cy="' + (y - 70 * s) + '" rx="' + 28 * s + '" ry="' + 6 * s + '" fill="#93ad58"/>';
  }
  function sea(y, c) {
    return '<path d="M-400,' + y + ' L800,' + y + ' L800,' + (y + 26) + ' L-400,' + (y + 26) + ' Z" fill="' + (c || '#6fb2d6') + '"/>' +
      '<path d="M-20,' + (y + 8) + ' q10,-4 20,0 t20,0 M120,' + (y + 14) + ' q10,-4 20,0 t20,0 M290,' + (y + 9) + ' q10,-4 20,0 t20,0" stroke="#e8f4fa" stroke-width="1.4" fill="none" opacity=".8"/>';
  }
  function waterTin(u, v) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="12" ry="4" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 9) + ',' + y + ' L' + (x - 9) + ',' + (y - 22) + ' L' + (x + 9) + ',' + (y - 22) + ' L' + (x + 9) + ',' + y + ' Z" fill="#b9bdc0" stroke="#7d8287" stroke-width="1.2"/>' +
      '<path d="M' + (x - 9) + ',' + (y - 22) + ' L' + (x - 3) + ',' + (y - 26) + ' L' + (x + 13) + ',' + (y - 26) + ' L' + (x + 9) + ',' + (y - 22) + ' Z" fill="#d3d6d8" stroke="#7d8287" stroke-width="1"/>' +
      '<path d="M' + (x + 9) + ',' + y + ' L' + (x + 13) + ',' + (y - 4) + ' L' + (x + 13) + ',' + (y - 26) + '" fill="#9da1a5" stroke="#7d8287" stroke-width="1"/>' +
      '<circle cx="' + (x + 6) + '" cy="' + (y - 24) + '" r="1.6" fill="#7d8287"/>';
  }
  function penguin(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 8 * s + '" ry="' + 2.6 * s + '" fill="rgba(0,0,0,.18)"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 11 * s) + '" rx="' + 7 * s + '" ry="' + 11 * s + '" fill="#26282e"/>' +
      '<ellipse cx="' + (x + 1 * s) + '" cy="' + (y - 9 * s) + '" rx="' + 4.6 * s + '" ry="' + 8 * s + '" fill="#f6f4ee"/>' +
      '<circle cx="' + x + '" cy="' + (y - 23 * s) + '" r="' + 4.6 * s + '" fill="#26282e"/>' +
      '<path d="M' + (x + 3 * s) + ',' + (y - 23 * s) + ' l' + 4 * s + ',' + 1 * s + ' l' + (-4 * s) + ',' + 1.4 * s + ' Z" fill="#f2a33a"/>' +
      '<circle cx="' + (x + 1.6 * s) + '" cy="' + (y - 24 * s) + '" r="' + 0.9 * s + '" fill="#fff"/>' +
      '<path d="M' + (x - 3 * s) + ',' + (y - 26 * s) + ' q3,-2 6,1" stroke="#f2d23a" stroke-width="' + 1.3 * s + '" fill="none"/>' +
      '<path d="M' + (x - 3 * s) + ',' + y + ' l-2,2 l4,0 Z M' + (x + 3 * s) + ',' + y + ' l-1,2 l4,0 Z" fill="#f2a33a"/>';
  }
  function sheep(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    var wool = [[-8, -12], [0, -15], [8, -12], [-4, -8], [5, -8]].map(function (c) { return '<circle cx="' + (x + c[0] * s) + '" cy="' + (y + c[1] * s) + '" r="' + 6.5 * s + '" fill="#f4f1e8"/>'; }).join('');
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 14 * s + '" ry="' + 4 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 7 * s) + ',' + (y - 4 * s) + ' L' + (x - 7 * s) + ',' + y + ' M' + (x + 6 * s) + ',' + (y - 4 * s) + ' L' + (x + 6 * s) + ',' + y + '" stroke="#3a3530" stroke-width="' + 2 * s + '"/>' +
      wool + '<ellipse cx="' + (x + 14 * s) + '" cy="' + (y - 13 * s) + '" rx="' + 4.4 * s + '" ry="' + 3.6 * s + '" fill="#3a3530"/>' +
      '<circle cx="' + (x + 15.4 * s) + '" cy="' + (y - 14 * s) + '" r="' + 0.8 * s + '" fill="#fff"/>';
  }
  function appleTree(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    var ap = [[-14, -58], [10, -66], [18, -50], [-4, -46], [2, -74]].map(function (c) { return '<circle cx="' + (x + c[0] * s) + '" cy="' + (y + c[1] * s) + '" r="' + 2.6 * s + '" fill="#d6463b"/>'; }).join('');
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 20 * s + '" ry="' + 6 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 3 * s) + ',' + y + ' Q' + (x - 4 * s) + ',' + (y - 24 * s) + ' ' + x + ',' + (y - 40 * s) + ' L' + (x + 4 * s) + ',' + (y - 40 * s) + ' Q' + (x + 2 * s) + ',' + (y - 22 * s) + ' ' + (x + 4 * s) + ',' + y + ' Z" fill="#7a5a3a"/>' +
      '<circle cx="' + (x - 12 * s) + '" cy="' + (y - 54 * s) + '" r="' + 18 * s + '" fill="#5f9a4a"/><circle cx="' + (x + 12 * s) + '" cy="' + (y - 56 * s) + '" r="' + 18 * s + '" fill="#5f9a4a"/><circle cx="' + x + '" cy="' + (y - 70 * s) + '" r="' + 18 * s + '" fill="#72ad55"/>' + ap;
  }
  var UK_PROPS = {
    blenheim1704: {
      back: function () { return tent(-0.95, 0.2, 0.5, 0.45, 46, '#efe6d0', '#dccfb2', '#cfc1a2') + haystack(0.5, -0.85, 1.1) + haystack(0.85, -0.5, 0.8); },
      front: function () { return drum(0.78, 0.15) + tufts([[0.5, 0.6], [-0.6, 0.55], [0.2, 0.85]], '#6fa04e') + flowers([[0.4, 0.75], [-0.3, 0.8]]); }
    },
    colony1776: {
      back: function () { return tent(-0.95, 0.15, 0.5, 0.45, 46, '#efe6d0', '#dccfb2', '#cfc1a2') + unionFlag(0.45, -0.8, '1606'); },
      front: function () { return campfire(0.85, 0.05) + tufts([[0.5, 0.5], [0.7, 0.1], [-0.7, 0.2]], '#6fa04e') + flowers([[0.55, 0.62], [-0.1, 0.85]]); }
    },
    waterloo1815: {
      back: function () { return farmWall(-0.98, 0.4, -0.95); },
      front: function () { return wheat([[0.55, 0.45], [0.75, 0.15], [-0.6, 0.55], [-0.75, 0.25], [0.3, 0.8]]) + poppies([[0.62, 0.6], [-0.45, 0.72]]); }
    },
    crimea1854: {
      back: function () { return bellTent(-0.7, -0.75, 1.1) + bellTent(0.5, -0.9, 0.85) + barrel(0.85, -0.35); },
      front: function () { return lantern(0.75, 0.25) + rocks([[-0.6, 0.62, 5], [0.4, 0.8, 4]], '#dfe7ee'); }
    },
    zulu1879: {
      back: function () { var p = iso(-0.2, -1.05, 0); return kopje(p[0] - 20, p[1] - 6, 60, 44, '#9a8a62') + bellTent(-0.8, -0.3, 0.95) + agave(0.7, -0.75, 0.9); },
      front: function () { return agave(0.82, 0.3, 0.6) + rocks([[0.6, 0.62, 6], [-0.6, 0.7, 4]], '#b7a07c') + tufts([[-0.4, 0.5], [0.3, 0.8]], '#9aa865'); }
    },
    veld1899: {
      back: function () { var p = iso(0.3, -1.05, 0); return kopje(p[0] + 30, p[1] - 6, 70, 40, '#b3a074') + acacia(-0.9, 0.25, 1); },
      front: function () { return rocks([[0.7, 0.45, 6], [-0.55, 0.7, 5], [0.45, 0.8, 3]], '#b7a07c') + tufts([[0.6, 0.6], [-0.7, 0.3], [0.2, 0.85]], '#a9a865'); }
    },
    gallipoli1915: {
      back: function () { return sea(256) + sandbags(-0.95, 0.4, -0.9) + bush(0.75, -0.7, 0.8, '#7f9a5a', '#6b8a4a'); },
      front: function () { return waterTin(0.72, 0.3) + rocks([[-0.6, 0.65, 5], [0.4, 0.82, 3]], '#c9b48c') + tufts([[-0.5, 0.4], [0.6, 0.65]], '#8f9a5a'); }
    },
    somme1916: {
      back: function () { return sandbags(-0.95, 0.95, -0.9) + poppies([[-0.5, -0.6], [0.2, -0.65], [0.7, -0.55]]); },
      front: function () { return duckboard(0.35, 0.2) + poppies([[0.65, 0.65], [-0.6, 0.6], [0.8, 0.35], [-0.35, 0.8]]) + rocks([[-0.75, 0.3, 3]], '#7d6c55'); }
    },
    normandy1944: {
      back: function () { return bush(-0.8, -0.75, 1.1, '#5f9a4a', '#4d823b') + bush(-0.35, -0.95, 1, '#5f9a4a', '#4d823b') + appleTree(0.6, -0.85, 1); },
      front: function () { return tufts([[0.5, 0.55], [-0.5, 0.6], [0.8, 0.2]], '#5f944a') + flowers([[0.3, 0.8], [-0.25, 0.82], [0.62, 0.62]]); }
    },
    falklands1982: {
      back: function () { return rocks([[-0.7, -0.7, 10], [-0.45, -0.85, 7], [0.3, -0.9, 8]], '#a8a9a3') + sheep(0.75, -0.55, 1); },
      front: function () { return penguin(0.62, 0.42, 1) + penguin(0.8, 0.25, 0.85) + tufts([[-0.6, 0.5], [-0.3, 0.8], [0.3, 0.75]], '#8f9a5a') + rocks([[-0.7, 0.75, 5]], '#a8a9a3'); }
    }
  };
  Object.keys(UK_PROPS).forEach(function (k) { PROPS[k] = UK_PROPS[k]; });

  // ---------- Türk ordusu sahneleri (mevcut sahnelere dokunulmadan eklendi) ----------
  function crescentPath(cx, cy, r, col, bg, noStar) {
    var s = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.17 : r * 0.42; s.push((cx + r * 0.9 + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1)); }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"/><circle cx="' + (cx + r * 0.27).toFixed(1) + '" cy="' + cy + '" r="' + (r * 0.8).toFixed(1) + '" fill="' + bg + '"/>' + (noStar ? '' : '<path d="M' + s.join(' L') + ' Z" fill="' + col + '"/>');
  }
  function turkFlag(u, v, hgt, old) {
    var b = iso(u, v, 0), x = b[0], y = b[1], top = y - (hgt || 118), o = '';
    o += '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="2.5" fill="rgba(0,0,0,.18)"/>';
    o += '<rect x="' + (x - 1.4) + '" y="' + top + '" width="2.8" height="' + (y - top) + '" fill="#7a5a3a"/>';
    o += '<circle cx="' + x + '" cy="' + (top - 2) + '" r="2.8" fill="#d6ad45"/>';
    var fx = x + 1.4, fy = top + 4, w = 45, h = 30;
    o += '<g class="flag-wave"><rect x="' + fx + '" y="' + fy + '" width="' + w + '" height="' + h + '" fill="#d32f2f"/>' + crescentPath(fx + 15, fy + h / 2, 7.6, '#fff', '#d32f2f', old) + '</g>';
    return o;
  }
  function pennant(x, y, len) { // gemi direği flaması
    return '<g class="flag-wave"><path d="M' + x + ',' + y + ' L' + (x + len) + ',' + (y + 5) + ' L' + x + ',' + (y + 10) + ' Z" fill="#c62828"/>' + crescentPath(x + 7, y + 5, 2.6, '#fff', '#c62828', true) + '</g>';
  }
  function galley(x, y, s, sail) { // kadırga: kürekli savaş gemisi (uzakta)
    var o = '<g opacity=".95">';
    o += '<path d="M' + (x - 62 * s) + ',' + (y - 8 * s) + ' Q' + (x - 70 * s) + ',' + (y - 18 * s) + ' ' + (x - 76 * s) + ',' + (y - 24 * s) + ' L' + (x - 58 * s) + ',' + (y - 12 * s) + ' L' + (x + 56 * s) + ',' + (y - 12 * s) + ' Q' + (x + 70 * s) + ',' + (y - 18 * s) + ' ' + (x + 72 * s) + ',' + (y - 28 * s) + ' Q' + (x + 66 * s) + ',' + (y + 2 * s) + ' ' + (x + 50 * s) + ',' + (y + 4 * s) + ' L' + (x - 52 * s) + ',' + (y + 4 * s) + ' Z" fill="#8a5a32" stroke="#5a3a22" stroke-width="1.2"/>';
    o += '<path d="M' + (x - 54 * s) + ',' + (y - 6 * s) + ' L' + (x + 52 * s) + ',' + (y - 6 * s) + '" stroke="#d6ad45" stroke-width="' + 2 * s + '"/>';
    for (var i = -5; i <= 5; i++) o += '<path d="M' + (x + i * 9 * s) + ',' + (y - 2 * s) + ' l' + (-5 * s) + ',' + (14 * s) + '" stroke="#5a3a22" stroke-width="' + 1.4 * s + '"/>';
    o += '<path d="M' + x + ',' + (y - 12 * s) + ' L' + x + ',' + (y - 86 * s) + '" stroke="#5a3a22" stroke-width="' + 2.6 * s + '"/>';
    if (sail !== false) o += '<path d="M' + (x - 34 * s) + ',' + (y - 22 * s) + ' L' + (x + 4 * s) + ',' + (y - 92 * s) + ' Q' + (x + 26 * s) + ',' + (y - 50 * s) + ' ' + (x + 30 * s) + ',' + (y - 24 * s) + ' Z" fill="#f4efe3" stroke="#b8ab8c" stroke-width="1"/>';
    o += pennant(x, y - 92 * s, 18 * s);
    return o + '</g>';
  }
  function cannon(u, v, s) { // tunç top, ahşap kundak
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 22 * s + '" ry="' + 6 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 18 * s) + ',' + (y - 6 * s) + ' L' + (x + 14 * s) + ',' + (y - 6 * s) + ' L' + (x + 12 * s) + ',' + (y - 14 * s) + ' L' + (x - 16 * s) + ',' + (y - 14 * s) + ' Z" fill="#8a5a32"/>' +
      '<path d="M' + (x - 22 * s) + ',' + (y - 22 * s) + ' L' + (x + 24 * s) + ',' + (y - 28 * s) + ' L' + (x + 25 * s) + ',' + (y - 20 * s) + ' L' + (x - 21 * s) + ',' + (y - 13 * s) + ' Z" fill="#c9a24a" stroke="#7a5f1f" stroke-width="1.2"/>' +
      '<circle cx="' + (x - 12 * s) + '" cy="' + (y - 4 * s) + '" r="' + 6 * s + '" fill="#6b4a2a" stroke="#3f2a18" stroke-width="1.2"/><circle cx="' + (x + 8 * s) + '" cy="' + (y - 4 * s) + '" r="' + 6 * s + '" fill="#6b4a2a" stroke="#3f2a18" stroke-width="1.2"/>';
  }
  function shells(u, v) { // top mermileri yığını
    var p = iso(u, v, 0), x = p[0], y = p[1], o = '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="16" ry="5" fill="rgba(0,0,0,.15)"/>';
    [[-8, 0], [0, 0], [8, 0], [-4, -7], [4, -7]].forEach(function (c) { o += '<path d="M' + (x + c[0] - 3.2) + ',' + (y + c[1]) + ' L' + (x + c[0] - 3.2) + ',' + (y + c[1] - 12) + ' Q' + (x + c[0]) + ',' + (y + c[1] - 20) + ' ' + (x + c[0] + 3.2) + ',' + (y + c[1] - 12) + ' L' + (x + c[0] + 3.2) + ',' + (y + c[1]) + ' Z" fill="#9a8a5a" stroke="#5a5030" stroke-width="1"/>'; });
    return o;
  }
  function otag(u, v, s) { // Osmanlı otağı (çadır)
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 34 * s + '" ry="' + 9 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 30 * s) + ',' + y + ' L' + (x - 30 * s) + ',' + (y - 30 * s) + ' L' + (x + 30 * s) + ',' + (y - 30 * s) + ' L' + (x + 30 * s) + ',' + y + ' Q' + x + ',' + (y + 8 * s) + ' ' + (x - 30 * s) + ',' + y + ' Z" fill="#efe0c0" stroke="#b8a07a" stroke-width="1.2"/>' +
      '<path d="M' + (x - 30 * s) + ',' + (y - 30 * s) + ' L' + x + ',' + (y - 60 * s) + ' L' + (x + 30 * s) + ',' + (y - 30 * s) + ' Z" fill="#c0392b" stroke="#8a2a20" stroke-width="1.2"/>' +
      '<path d="M' + (x - 30 * s) + ',' + (y - 30 * s) + ' L' + (x + 30 * s) + ',' + (y - 30 * s) + '" stroke="#d6ad45" stroke-width="' + 3 * s + '"/>' +
      '<path d="M' + (x - 30 * s) + ',' + (y - 22 * s) + ' q7.5,6 15,0 t15,0 t15,0 t15,0" stroke="#2c6f8a" stroke-width="' + 1.6 * s + '" fill="none"/>' +
      '<path d="M' + (x - 7 * s) + ',' + (y + 3 * s) + ' L' + (x - 7 * s) + ',' + (y - 16 * s) + ' Q' + x + ',' + (y - 24 * s) + ' ' + (x + 7 * s) + ',' + (y - 16 * s) + ' L' + (x + 7 * s) + ',' + (y + 3 * s) + ' Z" fill="#7a3a2a"/>' +
      '<path d="M' + x + ',' + (y - 60 * s) + ' L' + x + ',' + (y - 70 * s) + '" stroke="#7a5a3a" stroke-width="2"/>' + crescentPath(x - 3, y - 73 * s, 3.4, '#d6ad45', '#cde6f2');
  }
  function kazan(u, v) { // yeniçeri kazanı
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="18" ry="6" fill="rgba(0,0,0,.18)"/>' +
      '<path d="M' + (x - 14) + ',' + (y - 2) + ' L' + (x - 17) + ',' + (y + 4) + ' M' + (x + 14) + ',' + (y - 2) + ' L' + (x + 17) + ',' + (y + 4) + '" stroke="#3a3530" stroke-width="2.4"/>' +
      '<path d="M' + (x - 16) + ',' + (y - 22) + ' Q' + (x - 17) + ',' + (y - 2) + ' ' + x + ',' + y + ' Q' + (x + 17) + ',' + (y - 2) + ' ' + (x + 16) + ',' + (y - 22) + ' Z" fill="#3a3a3f" stroke="#1f1f22" stroke-width="1.2"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 22) + '" rx="16" ry="4.6" fill="#55555c" stroke="#1f1f22" stroke-width="1.2"/>' +
      '<path d="M' + (x - 16) + ',' + (y - 19) + ' q-6,2 -4,8 M' + (x + 16) + ',' + (y - 19) + ' q6,2 4,8" stroke="#1f1f22" stroke-width="2" fill="none"/>' +
      '<g class="steam" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M' + (x - 4) + ',' + (y - 28) + ' q-4,-5 0,-10 t0,-10"/><path d="M' + (x + 5) + ',' + (y - 29) + ' q4,-5 0,-10 t0,-9"/></g>';
  }
  function kos(u, v) { // mehter kösü (büyük davul)
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="17" ry="5.6" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 16) + ',' + (y - 16) + ' Q' + (x - 15) + ',' + y + ' ' + x + ',' + (y + 1) + ' Q' + (x + 15) + ',' + y + ' ' + (x + 16) + ',' + (y - 16) + ' Z" fill="#b8863a" stroke="#7a5a1f" stroke-width="1.2"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 16) + '" rx="16" ry="5" fill="#f1e4c4" stroke="#7a5a1f" stroke-width="1.2"/>' +
      '<path d="M' + (x - 4) + ',' + (y - 20) + ' l12,-14 M' + (x + 10) + ',' + (y - 19) + ' l10,-10" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/>';
  }
  function fortress(u0, u1, v, c) { // taş sur ve burç
    c = c || ['#cfc2a6', '#b8aa8c', '#9c8f72'];
    var o = isoBox(u0, v, u1 - u0, 0.08, 40, c[0], c[1], c[2], 'stroke="#857a60" stroke-width=".7"');
    for (var u = u0; u < u1 - 0.05; u += 0.12) o += isoBox(u, v, 0.06, 0.08, 48, c[0], c[1], c[2]);
    o += isoBox(u0 + 0.05, v - 0.3, 0.3, 0.3, 74, c[0], c[1], c[2], 'stroke="#857a60" stroke-width=".7"');
    for (var k = 0; k < 3; k++) o += isoBox(u0 + 0.05 + k * 0.12, v - 0.3, 0.06, 0.06, 82, c[0], c[1], c[2]);
    return o;
  }
  function mosqueSky(x, y, s) { // uzakta dört minareli cami silueti
    s = s || 1;
    var c = '#c7b9a0', o = '<g opacity=".75">';
    o += '<path d="M' + (x - 34 * s) + ',' + y + ' L' + (x - 34 * s) + ',' + (y - 16 * s) + ' Q' + x + ',' + (y - 56 * s) + ' ' + (x + 34 * s) + ',' + (y - 16 * s) + ' L' + (x + 34 * s) + ',' + y + ' Z" fill="' + c + '"/>';
    [-46, -38, 38, 46].forEach(function (dx) { o += '<path d="M' + (x + dx * s - 2.4 * s) + ',' + y + ' L' + (x + dx * s - 2.4 * s) + ',' + (y - 70 * s) + ' L' + (x + dx * s) + ',' + (y - 82 * s) + ' L' + (x + dx * s + 2.4 * s) + ',' + (y - 70 * s) + ' L' + (x + dx * s + 2.4 * s) + ',' + y + ' Z" fill="' + c + '"/>'; });
    return o + '</g>';
  }
  function tabya(u0, u1, v) { // toprak tabya ve çit kazıkları
    var o = '';
    o += '<path d="' + ip([[u0, v + 0.2, 0], [u1, v + 0.2, 0], [u1, v + 0.06, 26], [u0, v + 0.06, 26]]) + '" fill="#9a7a52"/>';
    o += '<path d="' + ip([[u0, v - 0.08, 26], [u1, v - 0.08, 26], [u1, v + 0.06, 26], [u0, v + 0.06, 26]]) + '" fill="#b5946a"/>';
    for (var u = u0 + 0.05; u < u1; u += 0.14) { var a = iso(u, v + 0.18, 10), b = iso(u + 0.02, v + 0.34, 22); o += '<path d="M' + a + ' L' + b + '" stroke="#5a3a22" stroke-width="2.4" stroke-linecap="round"/>'; }
    return o;
  }
  function kagni(u, v, s) { // kağnı: iki tekerlekli öküz arabası, cephane sandıkları
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    var o = '<ellipse cx="' + (x - 8 * s) + '" cy="' + (y + 2) + '" rx="' + 50 * s + '" ry="' + 8 * s + '" fill="rgba(0,0,0,.15)"/>';
    o += '<path d="M' + (x + 4 * s) + ',' + (y - 26 * s) + ' L' + (x + 54 * s) + ',' + (y - 20 * s) + '" stroke="#6b4a2a" stroke-width="' + 3 * s + '"/>';
    // öküz
    o += '<ellipse cx="' + (x + 52 * s) + '" cy="' + (y - 18 * s) + '" rx="' + 15 * s + '" ry="' + 10 * s + '" fill="#8a6a4a"/>' +
      '<path d="M' + (x + 44 * s) + ',' + (y - 10 * s) + ' L' + (x + 44 * s) + ',' + (y + 1) + ' M' + (x + 60 * s) + ',' + (y - 10 * s) + ' L' + (x + 60 * s) + ',' + (y + 1) + '" stroke="#5a4430" stroke-width="' + 3 * s + '"/>' +
      '<ellipse cx="' + (x + 68 * s) + '" cy="' + (y - 22 * s) + '" rx="' + 6 * s + '" ry="' + 5 * s + '" fill="#7a5a3e"/>' +
      '<path d="M' + (x + 65 * s) + ',' + (y - 26 * s) + ' q-2,-6 -6,-6 M' + (x + 71 * s) + ',' + (y - 26 * s) + ' q2,-6 6,-6" stroke="#efe2c2" stroke-width="' + 1.6 * s + '" fill="none"/>' +
      '<circle cx="' + (x + 70 * s) + '" cy="' + (y - 23 * s) + '" r="' + 0.9 * s + '" fill="#1f1a18"/>';
    // araba
    o += '<path d="M' + (x - 40 * s) + ',' + (y - 30 * s) + ' L' + (x + 8 * s) + ',' + (y - 30 * s) + ' L' + (x + 6 * s) + ',' + (y - 20 * s) + ' L' + (x - 38 * s) + ',' + (y - 20 * s) + ' Z" fill="#9a6b3f" stroke="#5a3a22" stroke-width="1.2"/>';
    [[-34, -44], [-16, -46], [-25, -58]].forEach(function (b) { o += '<path d="' + rect(x + b[0] * s, y + b[1] * s, x + (b[0] + 16) * s, y + (b[1] + 14) * s) + '" fill="#b98a5a" stroke="#5a3a22" stroke-width="1"/><path d="M' + (x + (b[0] + 3) * s) + ',' + (y + (b[1] + 7) * s) + ' l' + (10 * s) + ',0" stroke="#7a2c2c" stroke-width="1.2"/>'; });
    o += '<circle cx="' + (x - 16 * s) + '" cy="' + (y - 12 * s) + '" r="' + 13 * s + '" fill="#a5764a" stroke="#5a3a22" stroke-width="2"/><circle cx="' + (x - 16 * s) + '" cy="' + (y - 12 * s) + '" r="' + 3 * s + '" fill="#5a3a22"/>';
    return o;
  }
  function oliveTree(u, v, s) {
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 20 * s + '" ry="' + 6 * s + '" fill="rgba(0,0,0,.15)"/>' +
      '<path d="M' + (x - 4 * s) + ',' + y + ' Q' + (x - 10 * s) + ',' + (y - 20 * s) + ' ' + (x - 2 * s) + ',' + (y - 34 * s) + ' Q' + (x + 6 * s) + ',' + (y - 20 * s) + ' ' + (x + 5 * s) + ',' + y + ' Z" fill="#7a6250"/>' +
      '<ellipse cx="' + (x - 14 * s) + '" cy="' + (y - 44 * s) + '" rx="' + 18 * s + '" ry="' + 12 * s + '" fill="#8fa37a"/><ellipse cx="' + (x + 12 * s) + '" cy="' + (y - 48 * s) + '" rx="' + 18 * s + '" ry="' + 12 * s + '" fill="#9cb087"/><ellipse cx="' + x + '" cy="' + (y - 58 * s) + '" rx="' + 16 * s + '" ry="' + 10 * s + '" fill="#a9bc94"/>' +
      [[-18, -46], [8, -52], [16, -42], [-4, -60]].map(function (c) { return '<ellipse cx="' + (x + c[0] * s) + '" cy="' + (y + c[1] * s) + '" rx="' + 1.6 * s + '" ry="' + 1.1 * s + '" fill="#3f4a2a"/>'; }).join('');
  }
  function peaks(list) { // uzak dağlar [x, y, genişlik, yükseklik, renk, kar]
    return list.map(function (m) {
      var x = m[0], y = m[1], w = m[2], h = m[3], o = '<path d="M' + (x - w) + ',' + y + ' L' + x + ',' + (y - h) + ' L' + (x + w) + ',' + y + ' Z" fill="' + m[4] + '" opacity=".9"/>';
      if (m[5]) o += '<path d="M' + (x - w * 0.24) + ',' + (y - h * 0.76) + ' L' + x + ',' + (y - h) + ' L' + (x + w * 0.24) + ',' + (y - h * 0.76) + ' L' + (x + w * 0.1) + ',' + (y - h * 0.7) + ' L' + x + ',' + (y - h * 0.78) + ' L' + (x - w * 0.12) + ',' + (y - h * 0.7) + ' Z" fill="#f4f6f8"/>';
      return o;
    }).join('');
  }
  function oak(u, v, s) { // dağ meşesi çalısı
    var p = iso(u, v, 0), x = p[0], y = p[1];
    s = s || 1;
    return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="' + 16 * s + '" ry="' + 5 * s + '" fill="rgba(0,0,0,.14)"/>' +
      '<path d="M' + x + ',' + y + ' L' + x + ',' + (y - 18 * s) + '" stroke="#6b4c31" stroke-width="' + 3 * s + '"/>' +
      '<circle cx="' + (x - 9 * s) + '" cy="' + (y - 22 * s) + '" r="' + 11 * s + '" fill="#6f8a45"/><circle cx="' + (x + 9 * s) + '" cy="' + (y - 24 * s) + '" r="' + 11 * s + '" fill="#7d9850"/><circle cx="' + x + '" cy="' + (y - 33 * s) + '" r="' + 10 * s + '" fill="#88a35a"/>';
  }
  function rope(u, v) { // güvertede halat yumağı
    var p = iso(u, v, 0), x = p[0], y = p[1];
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="15" ry="6.4" fill="#c9a86b" stroke="#8a6b3a" stroke-width="1.4"/><ellipse cx="' + x + '" cy="' + (y - 1) + '" rx="10" ry="4.2" fill="none" stroke="#8a6b3a" stroke-width="1.4"/><ellipse cx="' + x + '" cy="' + (y - 1.6) + '" rx="5" ry="2.2" fill="#8a6b3a"/>';
  }
  function reeds(list) {
    return list.map(function (t) {
      var p = iso(t[0], t[1], 0), x = p[0], y = p[1], o = '';
      [-5, -1, 3, 6].forEach(function (dx, i) { var h = 22 + (i % 2) * 8; o += '<path d="M' + (x + dx) + ',' + y + ' Q' + (x + dx * 1.6) + ',' + (y - h / 2) + ' ' + (x + dx * 2) + ',' + (y - h) + '" stroke="#7f9a4a" stroke-width="1.6" fill="none"/>'; });
      return o + '<ellipse cx="' + (x + 2) + '" cy="' + (y - 28) + '" rx="1.8" ry="5" fill="#8a5a32"/>';
    }).join('');
  }
  var TR_PROPS = {
    piri1513: {
      back: function () { return sea(250, '#5fa8d3') + galley(70, 268, 0.62) + galley(330, 262, 0.42); },
      front: function () { return rope(0.75, 0.3) + isoBox(-0.85, 0.35, 0.22, 0.22, 18, '#b98a5a', '#9a6b3f', '#7d5a37'); }
    },
    preveze1538: {
      back: function () { return sea(250, '#4f9cc9') + galley(90, 270, 0.75) + galley(300, 262, 0.5) + galley(372, 258, 0.34, false); },
      front: function () { return cannon(0.72, 0.28, 0.9) + rope(-0.72, 0.5); }
    },
    vienna1683: {
      back: function () { return otag(-0.95, 0.15, 1) + otag(0.5, -0.92, 0.8) + turkFlag(0.86, -0.4, 110, true); },
      front: function () { return kazan(0.78, 0.22) + kos(-0.72, 0.5) + tufts([[0.4, 0.75], [-0.4, 0.82]], '#6fa04e'); }
    },
    tuna1828: {
      back: function () { return sea(252, '#7fb2c9') + fortress(-0.98, 0.3, -0.95); },
      front: function () { return tufts([[0.6, 0.5], [-0.6, 0.55], [0.2, 0.84]], '#6fa04e') + rocks([[0.75, 0.25, 5], [-0.7, 0.75, 4]], '#a8a49c'); }
    },
    kirim1854: {
      back: function () { return bellTent(-0.92, 0.1, 1.05) + bellTent(0.42, -0.95, 0.8) + turkFlag(0.86, -0.42, 112); },
      front: function () { return barrel(0.75, 0.25) + rocks([[-0.6, 0.62, 5], [0.4, 0.8, 4]], '#b9b3a6') + tufts([[-0.4, 0.4]], '#8aa35a'); }
    },
    plevne1877: {
      back: function () { return tabya(-0.98, 0.98, -0.95) + turkFlag(0.6, -0.78, 110); },
      front: function () { return cannon(0.72, 0.3, 0.9) + tufts([[-0.6, 0.5], [-0.3, 0.8]], '#a3a05a') + rocks([[0.3, 0.84, 4]], '#9d8a6a'); }
    },
    edirne1912: {
      back: function () { return mosqueSky(300, 256, 1) + pine(-0.95, 0.1, 1, true) + turkFlag(0.7, -0.85, 104); },
      front: function () { return rocks([[0.6, 0.55, 6], [-0.6, 0.62, 5]], '#dfe7ee') + pine(0.85, 0.1, 0.5, true); }
    },
    canakkale1915: {
      back: function () { return sea(256, '#4f9cc9') + sandbags(-0.95, 0.5, -0.9) + turkFlag(0.78, -0.75, 112); },
      front: function () { return shells(0.72, 0.32) + rocks([[-0.6, 0.65, 5], [0.4, 0.84, 3]], '#c9b48c') + tufts([[-0.5, 0.4], [0.6, 0.65]], '#8f9a5a'); }
    },
    kut1916: {
      back: function () { return sea(258, '#8ab0b8') + palm(-0.95, 0.1, 1.05) + palm(0.5, -0.92, 0.8) + palm(0.85, -0.5, 0.6); },
      front: function () { return reeds([[0.75, 0.3], [-0.72, 0.45]]) + waterTin(0.55, 0.62); }
    },
    ege1920: {
      back: function () { return oliveTree(-0.95, 0.1, 1.1) + oliveTree(0.45, -0.92, 0.85) + turkFlag(0.86, -0.45, 106); },
      front: function () { return tufts([[0.6, 0.5], [-0.6, 0.55], [0.2, 0.84]], '#8aa35a') + flowers([[0.4, 0.72], [-0.3, 0.8]]) + rocks([[0.78, 0.22, 5]], '#b7a07c'); }
    },
    sakarya1921: {
      back: function () { return peaks([[300, 262, 70, 40, '#b9b090'], [90, 262, 60, 30, '#c4bb9a']]) + kagni(-0.95, 0.25, 0.95); },
      front: function () { return rocks([[0.7, 0.45, 6], [-0.6, 0.7, 5]], '#b7a07c') + tufts([[0.6, 0.62], [-0.7, 0.3], [0.2, 0.86]], '#a9a865'); }
    },
    dumlupinar1922: {
      back: function () { return peaks([[110, 264, 80, 46, '#b3a97f'], [320, 264, 70, 34, '#bfb58c']]) + turkFlag(0.55, -0.85, 120) + bellTent(-0.92, 0.1, 0.95); },
      front: function () { return wheat([[0.55, 0.45], [0.75, 0.15], [-0.6, 0.55], [0.3, 0.8]]) + rocks([[-0.75, 0.25, 4]], '#b7a07c'); }
    },
    korea1951tr: {
      back: function () { return pine(-0.95, 0.1, 1.1, true) + pine(0.55, -0.9, 0.9, true) + turkFlag(0.85, -0.4, 104); },
      front: function () { return rocks([[0.6, 0.55, 7], [-0.6, 0.62, 5]], '#dfe7ee') + pine(0.85, 0.05, 0.55, true); }
    },
    kibris1974: {
      back: function () { return sea(254, '#3f97c9') + oliveTree(-0.95, 0.1, 1) + oliveTree(0.6, -0.9, 0.75) + turkFlag(0.88, -0.45, 104); },
      front: function () { return rocks([[0.7, 0.45, 6], [-0.55, 0.72, 5]], '#cbb48a') + tufts([[0.6, 0.62], [-0.7, 0.3]], '#9aa865') + flowers([[0.3, 0.82]]); }
    },
    kabil2002: {
      back: function () { return peaks([[100, 264, 90, 70, '#a9a093', true], [300, 264, 100, 84, '#b3aa9c', true]]) + hesco(-0.98, 0.05, 2) + turkFlag(0.6, -0.85, 110); },
      front: function () { return rocks([[0.6, 0.55, 6], [-0.6, 0.7, 5], [0.8, 0.2, 3]], '#b9a682'); }
    },
    pence2022: {
      back: function () { return peaks([[90, 266, 100, 88, '#8c8a78', true], [310, 266, 110, 100, '#97937f', true], [200, 266, 60, 50, '#a4a08a']]) + oak(-0.95, 0.1, 1) + oak(0.55, -0.92, 0.8) + turkFlag(0.88, -0.4, 110); },
      front: function () { return rocks([[0.6, 0.5, 8], [-0.6, 0.66, 6], [0.82, 0.2, 4], [-0.2, 0.86, 3]], '#9a958a') + oak(0.85, 0.05, 0.5); }
    }
  };
  Object.keys(TR_PROPS).forEach(function (k) { PROPS[k] = TR_PROPS[k]; });

  // uzak arka plan
  var HILLS = {
    grass: '#b9d9a0', dirt: '#c9d5a7', mud: '#b9b3a0', snow: '#dfe8ef', jungle: '#8fc08a', sand: '#efd9a8', tropic: '#a8d7b8', concrete: '#c8d3d8', deck: '#9fcbe3', rock: '#c2bba6'
  };

  // ---------- sahne oluşturucu ----------
  // opts: {mode:'paint'|'done'|'ghost'|'silhouette', painted:{id:true}, selected:num, swap, hotspots:[...], showNumbers, crop}
  function scene(era, opts) {
    opts = opts || {};
    var mode = opts.mode || 'done';
    var o = [];
    var vb = opts.crop || '0 40 400 430';
    o.push('<svg class="scene" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(opts.label || '') + '">');
    // gökyüzü
    o.push('<rect x="-400" y="-100" width="1200" height="600" fill="url(#sky-' + era.id + ')"/>');
    if (!opts.noBg) {
      o.push('<path d="M-400,290 L-20,300 Q60,230 140,262 Q220,215 300,250 Q360,225 420,262 L800,270 L800,340 L-400,340 Z" fill="' + (HILLS[era.ground] || '#b9d9a0') + '" opacity=".65"/>');
      o.push('<g class="cloud" opacity=".85"><ellipse cx="80" cy="110" rx="30" ry="10" fill="#fff"/><ellipse cx="98" cy="102" rx="18" ry="10" fill="#fff"/></g>');
      o.push('<g class="cloud c2" opacity=".7"><ellipse cx="320" cy="80" rx="26" ry="8" fill="#fff"/><ellipse cx="334" cy="74" rx="14" ry="8" fill="#fff"/></g>');
    }
    o.push(tile(era.ground));
    var pr = PROPS[era.props];
    if (pr && !opts.noProps) o.push(pr.back());
    // figür gölgesi
    o.push('<ellipse cx="214" cy="374" rx="44" ry="11" fill="rgba(20,20,40,.22)"/>');

    // figür katmanları
    var uid = 'f' + (++SCENE_N) + '_';
    var fs = global.CHAR.figureSvg(era, { mode: mode, painted: opts.painted, swap: opts.swap, tex: opts.tex }, uid);
    var fig = { regions: fs.regions };
    o.push('<g class="figure' + (opts.wobble ? ' wobble' : '') + '">' + fs.svg + '</g>');

    if (pr && !opts.noProps && pr.front) o.push(pr.front());

    // parçacıklar
    if (!opts.still) {
      if (era.ground === 'snow') {
        o.push('<g class="snowfall">');
        for (var i = 0; i < 26; i++) o.push('<circle cx="' + ((i * 53) % 400) + '" cy="' + (40 + (i * 37) % 60) + '" r="' + (1.5 + (i % 3)) + '" fill="#fff" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's;animation-duration:' + (5 + (i % 5)) + 's"/>');
        o.push('</g>');
      }
      if (era.ground === 'sand') {
        o.push('<g class="dust">');
        for (var j = 0; j < 14; j++) o.push('<circle cx="' + (-10 + (j * 71) % 380) + '" cy="' + (200 + (j * 29) % 180) + '" r="1.6" fill="#f3dfae" style="animation-delay:-' + (j * 0.6).toFixed(1) + 's"/>');
        o.push('</g>');
      }
      if (era.ground === 'jungle') {
        o.push('<g class="rain">');
        for (var k = 0; k < 18; k++) o.push('<path d="M' + ((k * 47) % 400) + ',' + (30 + (k * 23) % 80) + ' l-3,10" stroke="#9fc3d0" stroke-width="1.2" style="animation-delay:-' + (k * 0.21).toFixed(2) + 's"/>');
        o.push('</g>');
      }
    }

    // numara baloncukları
    if (mode === 'paint') {
      o.push('<g class="nums">');
      fig.regions.forEach(function (r) {
        if (opts.painted && opts.painted[r.id]) return;
        var m = opts.selected === r.num ? ' match' : '';
        o.push('<g class="num' + m + '" data-rid="' + r.id + '" data-num="' + r.num + '" transform="translate(' + r.lx + ',' + r.ly + ')"><circle r="9.5"/><text y="4" text-anchor="middle">' + r.num + '</text></g>');
      });
      o.push('</g>');
    }
    // yakından bak noktaları
    if (opts.hotspots) {
      o.push('<g class="hotspots">');
      opts.hotspots.forEach(function (h, i) {
        o.push('<g class="hot" data-hot="' + i + '" transform="translate(' + h.x + ',' + h.y + ')"><circle class="ring" r="14"/><circle r="11"/><text y="4.5" text-anchor="middle">' + (i + 1) + '</text></g>');
      });
      o.push('</g>');
    }
    o.push('</svg>');
    return { svg: o.join(''), regions: fig.regions };
  }

  // Global tanımlar (tek sefer, gizli svg içinde — display:none KULLANILMAZ)
  function defs(eras) {
    var o = ['<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>'];
    o.push('<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>');
    o.push('<linearGradient id="tileShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>');
    eras.forEach(function (e) {
      o.push('<linearGradient id="sky-' + e.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + e.sky[0] + '"/><stop offset="1" stop-color="' + e.sky[1] + '"/></linearGradient>');
    });
    // desenler
    o.push('<pattern id="pat-chocchip" patternUnits="userSpaceOnUse" width="46" height="46">' +
      '<path d="M2,8 q10,-8 20,0 q6,8 -4,12 q-12,4 -16,-12 Z" fill="#b39468" opacity=".85"/>' +
      '<path d="M26,26 q12,-6 18,4 q0,10 -12,8 q-10,-2 -6,-12 Z" fill="#8a6c47" opacity=".85"/>' +
      '<path d="M8,30 q6,-4 10,2 q-2,6 -10,-2 Z" fill="#7a5f3e" opacity=".8"/>' +
      '<circle cx="30" cy="10" r="2.2" fill="#1f1f1f"/><circle cx="31" cy="9.4" r=".9" fill="#fff"/>' +
      '<circle cx="14" cy="40" r="1.8" fill="#1f1f1f"/><circle cx="14.6" cy="39.4" r=".8" fill="#fff"/>' +
      '<circle cx="40" cy="40" r="1.5" fill="#1f1f1f"/></pattern>');
    o.push('<pattern id="pat-ocp" patternUnits="userSpaceOnUse" width="54" height="54">' +
      '<path d="M0,6 q14,-6 22,4 q-4,10 -14,8 q-10,-2 -8,-12 Z" fill="#7b7c57" opacity=".75"/>' +
      '<path d="M28,20 q14,-8 24,2 q-2,12 -14,10 q-12,-2 -10,-12 Z" fill="#8a6f4f" opacity=".6"/>' +
      '<path d="M6,34 q12,-6 18,4 q-4,10 -12,8 q-8,-2 -6,-12 Z" fill="#dccfae" opacity=".65"/>' +
      '<path d="M34,42 q6,-4 10,2 q-2,6 -10,-2 Z" fill="#4f4b37" opacity=".7"/>' +
      '<path d="M20,22 q4,-3 7,1 q-2,4 -7,-1 Z" fill="#4f4b37" opacity=".6"/></pattern>');
    o.push('<pattern id="pat-net" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#2f3420" stroke-width="1.1" opacity=".7"/></pattern>');
    o.push('<pattern id="pat-mitchell" patternUnits="userSpaceOnUse" width="30" height="30">' +
      '<path d="M2,4 q8,-4 12,4 q-4,6 -12,-4 Z" fill="#3f5a2a" opacity=".8"/>' +
      '<path d="M16,16 q8,-4 12,4 q-4,6 -12,-4 Z" fill="#7a6a3a" opacity=".75"/>' +
      '<path d="M4,20 q5,-3 8,2 q-3,4 -8,-2 Z" fill="#2f4420" opacity=".8"/></pattern>');
    o.push('<pattern id="pat-ucp" patternUnits="userSpaceOnUse" width="24" height="24">' +
      '<rect width="24" height="24" fill="#a7a891"/>' +
      [[0, 0, '#c9c3a6'], [3, 0, '#c9c3a6'], [12, 3, '#8f9a7e'], [15, 3, '#8f9a7e'], [15, 6, '#8f9a7e'], [6, 9, '#b9b8b0'], [9, 9, '#b9b8b0'], [9, 12, '#b9b8b0'], [18, 12, '#c9c3a6'], [21, 15, '#c9c3a6'], [0, 18, '#8f9a7e'], [3, 18, '#8f9a7e'], [3, 21, '#8f9a7e'], [12, 18, '#b9b8b0'], [15, 21, '#c9c3a6'], [21, 3, '#b9b8b0'], [6, 15, '#c9c3a6']].map(function (q) { return '<rect x="' + q[0] + '" y="' + q[1] + '" width="3" height="3" fill="' + q[2] + '"/>'; }).join('') + '</pattern>');
    // İngiliz kamuflaj desenleri: DPM (1966), çöl DPM (1990), MTP (2010)
    o.push('<pattern id="pat-dpm" patternUnits="userSpaceOnUse" width="48" height="40">' +
      '<path d="M0,4 q10,-6 18,0 q6,6 -2,10 q-10,2 -16,-10 Z M28,20 q10,-4 16,4 q-2,8 -10,6 q-8,-2 -6,-10 Z" fill="#5f6b38" opacity=".9"/>' +
      '<path d="M18,14 q8,-4 12,2 q-2,6 -8,4 q-6,0 -4,-6 Z M2,26 q8,-4 14,2 q-4,8 -10,6 q-6,-2 -4,-8 Z M36,2 q6,-2 10,2 q-2,5 -8,4 Z" fill="#6b4f2e" opacity=".9"/>' +
      '<path d="M10,10 q4,-2 6,1 q-1,4 -5,3 Z M30,32 q5,-2 7,2 q-2,3 -6,2 Z M42,14 q3,-1 5,2 q-2,3 -5,1 Z M20,34 q3,-2 5,1 q-1,3 -4,2 Z" fill="#232320" opacity=".9"/></pattern>');
    o.push('<pattern id="pat-ddpm" patternUnits="userSpaceOnUse" width="44" height="36">' +
      '<path d="M2,6 q10,-6 18,0 q4,8 -6,10 q-10,0 -12,-10 Z M26,20 q10,-6 16,2 q0,8 -10,8 q-8,-2 -6,-10 Z M8,26 q6,-3 9,2 q-2,5 -8,3 Z M34,2 q5,-2 8,2 q-2,4 -7,3 Z" fill="#b08a5a" opacity=".85"/></pattern>');
    o.push('<pattern id="pat-mtp" patternUnits="userSpaceOnUse" width="52" height="52">' +
      '<path d="M0,8 q12,-8 22,2 q-2,10 -12,9 q-10,-1 -10,-11 Z M30,26 q12,-6 20,4 q-4,10 -14,8 q-8,-2 -6,-12 Z" fill="#7d7a52" opacity=".75"/>' +
      '<path d="M18,22 q8,-4 14,2 q-2,8 -10,6 q-6,-2 -4,-8 Z M4,38 q8,-4 12,2 q-2,6 -9,5 Z M40,6 q6,-3 10,1 q-2,6 -8,4 Z" fill="#8c6f4c" opacity=".7"/>' +
      '<path d="M10,26 q6,-2 9,2 q-3,5 -8,2 Z M36,44 q7,-3 11,2 q-3,5 -9,3 Z M24,4 q5,-2 7,2 q-3,4 -6,1 Z" fill="#d8ccaa" opacity=".75"/>' +
      '<path d="M26,14 q3,-2 5,1 q-2,3 -5,1 Z M14,46 q3,-1 4,2 q-2,2 -4,0 Z M46,30 q3,-1 4,2 q-2,2 -4,0 Z" fill="#45412f" opacity=".75"/></pattern>');
    // Türk kamuflaj desenleri: orman (woodland) ve dijital (piksel)
    o.push('<pattern id="pat-trwood" patternUnits="userSpaceOnUse" width="56" height="48">' +
      '<path d="M0,6 q14,-8 26,0 q8,8 -4,14 q-14,4 -22,-14 Z M30,26 q12,-6 22,2 q0,10 -12,10 q-12,0 -10,-12 Z" fill="#4a5a2e" opacity=".92"/>' +
      '<path d="M22,16 q10,-4 14,4 q-4,8 -12,6 q-6,-2 -2,-10 Z M2,30 q10,-4 16,4 q-4,10 -12,6 q-6,-2 -4,-10 Z M40,2 q8,-2 12,4 q-4,6 -10,4 Z" fill="#6b4f2e" opacity=".9"/>' +
      '<path d="M12,12 q4,-2 7,2 q-2,4 -6,2 Z M34,40 q6,-2 8,2 q-3,4 -7,2 Z M46,18 q4,-2 6,2 q-2,3 -5,1 Z M22,40 q4,-2 6,1 q-2,4 -5,2 Z" fill="#1f201c" opacity=".9"/></pattern>');
    o.push('<pattern id="pat-trdigital" patternUnits="userSpaceOnUse" width="30" height="30">' +
      [[0, 0, '#4f5a36'], [3, 0, '#4f5a36'], [3, 3, '#4f5a36'], [12, 3, '#6b5a3e'], [15, 3, '#6b5a3e'], [15, 6, '#6b5a3e'], [18, 6, '#6b5a3e'], [6, 12, '#2f3326'], [9, 12, '#2f3326'], [9, 15, '#2f3326'], [21, 12, '#a39a74'], [24, 12, '#a39a74'], [24, 15, '#a39a74'], [0, 21, '#6b5a3e'], [3, 21, '#6b5a3e'], [3, 24, '#6b5a3e'], [15, 21, '#4f5a36'], [18, 24, '#4f5a36'], [21, 24, '#4f5a36'], [27, 3, '#2f3326'], [27, 27, '#a39a74'], [9, 27, '#2f3326'], [12, 18, '#a39a74']].map(function (q) { return '<rect x="' + q[0] + '" y="' + q[1] + '" width="3" height="3" fill="' + q[2] + '"/>'; }).join('') + '</pattern>');
    // fırça dokuları
    o.push('<pattern id="tx-brush" patternUnits="userSpaceOnUse" width="26" height="18"><path d="M0,4 Q7,1 13,4 T26,4 M0,12 Q7,9 13,12 T26,12" stroke="#fff" stroke-opacity=".22" stroke-width="2.2" fill="none"/><path d="M0,7 Q7,5 13,7 T26,7" stroke="#000" stroke-opacity=".08" stroke-width="1.6" fill="none"/></pattern>');
    o.push('<pattern id="tx-crayon" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(35)"><path d="M0,1 L8,1 M0,4.6 L5,4.6 M6,4.6 L8,4.6" stroke="#fff" stroke-opacity=".32" stroke-width="1.2"/><path d="M0,6.6 L8,6.6" stroke="#000" stroke-opacity=".1" stroke-width="1"/></pattern>');
    o.push('<pattern id="tx-spray" patternUnits="userSpaceOnUse" width="14" height="14">' + [[2, 3, 0.9], [7, 1, 0.6], [11, 5, 0.8], [4, 9, 0.7], [9, 11, 1], [13, 12, 0.5], [1, 13, 0.6], [6, 6, 0.5]].map(function (q, i) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + (i % 2 ? '#000' : '#fff') + '" fill-opacity="' + (i % 2 ? 0.12 : 0.35) + '"/>'; }).join('') + '</pattern>');
    o.push('<pattern id="tx-roller" patternUnits="userSpaceOnUse" width="10" height="5"><path d="M0,1 L10,1" stroke="#fff" stroke-opacity=".2" stroke-width="1"/><path d="M0,3.6 L10,3.6" stroke="#000" stroke-opacity=".06" stroke-width="1"/></pattern>');
    o.push('<pattern id="tx-marker" patternUnits="userSpaceOnUse" width="9" height="40"><path d="M2,0 L2,40" stroke="#fff" stroke-opacity=".25" stroke-width="2.2"/><path d="M6.5,0 L6.5,40" stroke="#000" stroke-opacity=".07" stroke-width="1.4"/></pattern>');
    o.push('<pattern id="tx-glitter" patternUnits="userSpaceOnUse" width="16" height="16">' + [[3, 3, '#fff'], [11, 6, '#ffe58a'], [6, 12, '#fff'], [14, 14, '#ffe58a'], [1, 9, '#fff']].map(function (q) { return '<path d="M' + q[0] + ',' + (q[1] - 1.8) + ' l.6,1.2 1.2,.6 -1.2,.6 -.6,1.2 -.6,-1.2 -1.2,-.6 1.2,-.6 Z" fill="' + q[2] + '" fill-opacity=".85"/>'; }).join('') + '</pattern>');
    o.push('</defs></svg>');
    return o.join('');
  }

  global.FIG = { scene: scene, defs: defs, assemble: function (e, sw) { return global.CHAR.build(e, sw); }, anchor: function (e, r) { return global.CHAR.anchor(e, r); } };
})(window);
