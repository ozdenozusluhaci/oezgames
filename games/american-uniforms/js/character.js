/* American Battle Uniforms — karakter motoru v2
   İskelet + poz (ters kinematik kol), katmanlı gölgelendirme (kenar gölgesi, ışık, kıvrım çizgileri),
   yüz ifadeleri, eller ve sahne eşyaları. Tüm çizimler özgün parametrik SVG'dir. */
(function (global) {
  'use strict';
  var LINE = '#2b2b33';

  // ================= geometri =================
  function f(n) { return String(Math.round(n * 10) / 10); }
  function pt(p) { return f(p[0]) + ',' + f(p[1]); }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function len(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function perp(a) { return [-a[1], a[0]]; }
  function mirP(p) { return [400 - p[0], p[1], p[2]]; }
  function mirAll(pts) { return pts.map(mirP).reverse(); }

  // köşeleri yuvarlatılmış kapalı çokgen; nokta [x,y,r]
  function rp(pts, r) {
    var n = pts.length, o = '';
    for (var i = 0; i < n; i++) {
      var p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      var ri = p[2] !== undefined ? p[2] : (r === undefined ? 3 : r);
      var da = len(sub(a, p)), db = len(sub(b, p));
      var p1 = add(p, mul(nrm(sub(a, p)), Math.min(ri, da / 2)));
      var p2 = add(p, mul(nrm(sub(b, p)), Math.min(ri, db / 2)));
      o += (i === 0 ? 'M' : 'L') + pt(p1) + ' Q' + pt(p) + ' ' + pt(p2) + ' ';
    }
    return o + 'Z';
  }
  function pair(pts, r) { return rp(pts, r) + ' ' + rp(mirAll(pts), r); }
  function el(cx, cy, rx, ry) {
    var k = 0.5523;
    return 'M' + f(cx - rx) + ',' + f(cy) +
      ' C' + f(cx - rx) + ',' + f(cy - ry * k) + ' ' + f(cx - rx * k) + ',' + f(cy - ry) + ' ' + f(cx) + ',' + f(cy - ry) +
      ' C' + f(cx + rx * k) + ',' + f(cy - ry) + ' ' + f(cx + rx) + ',' + f(cy - ry * k) + ' ' + f(cx + rx) + ',' + f(cy) +
      ' C' + f(cx + rx) + ',' + f(cy + ry * k) + ' ' + f(cx + rx * k) + ',' + f(cy + ry) + ' ' + f(cx) + ',' + f(cy + ry) +
      ' C' + f(cx - rx * k) + ',' + f(cy + ry) + ' ' + f(cx - rx) + ',' + f(cy + ry * k) + ' ' + f(cx - rx) + ',' + f(cy) + ' Z';
  }
  function shiftD(d, dx, dy) {
    return d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, function (m, x, y) { return f(+x + dx) + ',' + f(+y + dy); });
  }
  function line(pts) { return 'M' + pts.map(pt).join(' L'); }
  function curve(a, c, b) { return 'M' + pt(a) + ' Q' + pt(c) + ' ' + pt(b); }

  // kalınlığı değişen boru (kol, bacak, kayış)
  function tube(P, W, o) {
    o = o || {};
    var n = P.length, L = [], R = [], D = [], i;
    for (i = 0; i < n; i++) {
      var d, m = 1;
      if (i === 0) d = nrm(sub(P[1], P[0]));
      else if (i === n - 1) d = nrm(sub(P[n - 1], P[n - 2]));
      else {
        var d1 = nrm(sub(P[i], P[i - 1])), d2 = nrm(sub(P[i + 1], P[i]));
        d = nrm(add(d1, d2)); m = 1 / Math.max(0.6, dot(d1, d));
      }
      var nn = perp(d);
      L.push(add(P[i], mul(nn, W[i] * m))); R.push(sub(P[i], mul(nn, W[i] * m))); D.push(d);
    }
    var s = 'M' + pt(L[0]);
    for (i = 1; i < n - 1; i++) s += ' L' + pt(lerp(L[i - 1], L[i], 0.62)) + ' Q' + pt(L[i]) + ' ' + pt(lerp(L[i], L[i + 1], 0.38));
    s += ' L' + pt(L[n - 1]);
    var e = D[n - 1], we = W[n - 1];
    if (o.endRound) s += ' C' + pt(add(L[n - 1], mul(e, we * 1.33))) + ' ' + pt(add(R[n - 1], mul(e, we * 1.33))) + ' ' + pt(R[n - 1]);
    else s += ' L' + pt(R[n - 1]);
    for (i = n - 2; i > 0; i--) s += ' L' + pt(lerp(R[i + 1], R[i], 0.62)) + ' Q' + pt(R[i]) + ' ' + pt(lerp(R[i], R[i - 1], 0.38));
    s += ' L' + pt(R[0]);
    var b = D[0], wb = W[0];
    if (o.startRound) s += ' C' + pt(sub(R[0], mul(b, wb * 1.33))) + ' ' + pt(sub(L[0], mul(b, wb * 1.33))) + ' ' + pt(L[0]);
    return s + ' Z';
  }
  function cum(P) { var c = [0]; for (var i = 1; i < P.length; i++) c.push(c[i - 1] + len(sub(P[i], P[i - 1]))); return c; }
  function at(P, W, t) {
    var c = cum(P), T = c[c.length - 1], s = t * T;
    for (var i = 1; i < P.length; i++) {
      if (s <= c[i] + 1e-6) {
        var u = (s - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
        return { p: lerp(P[i - 1], P[i], u), w: W ? W[i - 1] + (W[i] - W[i - 1]) * u : 0, d: nrm(sub(P[i], P[i - 1])) };
      }
    }
    return { p: P[P.length - 1], w: W ? W[W.length - 1] : 0, d: nrm(sub(P[P.length - 1], P[P.length - 2])) };
  }
  function cut(P, W, t0, t1, grow) {
    grow = grow || 0;
    var c = cum(P), T = c[c.length - 1], a = at(P, W, t0), b = at(P, W, t1);
    var pp = [a.p], ww = [a.w + grow];
    for (var i = 1; i < P.length - 1; i++) { var ti = c[i] / T; if (ti > t0 + 0.02 && ti < t1 - 0.02) { pp.push(P[i]); ww.push(W[i] + grow); } }
    pp.push(b.p); ww.push(b.w + grow);
    return { P: pp, W: ww };
  }
  function across(P, W, t, k) { var a = at(P, W, t), n = perp(a.d), w = a.w * (k || 1); return line([add(a.p, mul(n, w)), sub(a.p, mul(n, w))]); }

  // iki kemikli ters kinematik
  function ik(S, T, a, b, side, inward) {
    var d = sub(T, S), dist = len(d), mx = a + b - 0.4;
    if (dist > mx) { d = mul(nrm(d), mx); dist = mx; }
    if (dist < Math.abs(a - b) + 2) { d = mul(nrm(d), Math.abs(a - b) + 2); dist = Math.abs(a - b) + 2; }
    var cosA = (a * a + dist * dist - b * b) / (2 * a * dist), A = Math.acos(Math.max(-1, Math.min(1, cosA)));
    var u = nrm(d);
    function rot(v, g) { return [v[0] * Math.cos(g) - v[1] * Math.sin(g), v[0] * Math.sin(g) + v[1] * Math.cos(g)]; }
    var e1 = add(S, mul(rot(u, A), a)), e2 = add(S, mul(rot(u, -A), a));
    var outX = side === 'L' ? -1 : 1;
    var E = ((e1[0] - e2[0]) * outX > 0) ? e1 : e2;
    if (inward) E = E === e1 ? e2 : e1;
    return { E: E, W: add(S, d) };
  }

  // ================= iskelet =================
  var HC = [200, 129];
  var SHO = { L: [176, 181], R: [224, 181] };
  var HIP = { L: [189, 247], R: [211, 247] };
  var ARM_A = 33, ARM_B = 31;
  var STANCES = {
    stand: { L: [187, 356], R: [213, 356] },
    apart: { L: [182, 355], R: [218, 355] },
    relaxR: { L: [188, 356], R: [221, 354] },
    relaxL: { L: [179, 354], R: [212, 356] }
  };
  var DEFAULT_ARM = { L: { t: [168, 248], hand: 'relax' }, R: { t: [232, 248], hand: 'relax' } };

  function geom(pose) {
    pose = pose || {};
    var G = { arms: {}, legs: {}, pose: pose };
    ['L', 'R'].forEach(function (s) {
      var spec = (pose.arms && pose.arms[s]) || DEFAULT_ARM[s];
      var r = spec.e ? { E: spec.e, W: spec.t } : ik(SHO[s], spec.t, ARM_A, ARM_B, s, spec.elbow === 'in');
      G.arms[s] = { S: SHO[s], E: r.E, W: r.W, P: [SHO[s], r.E, r.W], spec: spec, dir: nrm(sub(r.W, r.E)) };
    });
    var st = STANCES[pose.stance || 'stand'];
    ['L', 'R'].forEach(function (s) {
      var hip = HIP[s], ank = st[s];
      var knee = lerp(hip, ank, 0.52);
      knee = [knee[0] + (s === 'L' ? -0.8 : 0.8), knee[1]];
      G.legs[s] = { P: [hip, knee, ank], W: [12, 9.6, 8.4], ankle: ank, side: s };
    });
    return G;
  }

  // ================= kıvrım üreticiler =================
  function elbowFolds(a, w) {
    var u1 = nrm(sub(a.S, a.E)), u2 = nrm(sub(a.W, a.E)), c = dot(u1, u2), out = [];
    var inn;
    if (c < -0.94) {
      inn = perp(u2);
      if ((a.E[0] + inn[0] - 200) * (inn[0]) > 0 && Math.abs(inn[0]) > 0.1 && Math.abs(a.E[0] + inn[0] * 5 - 200) > Math.abs(a.E[0] - 200)) inn = mul(inn, -1);
      for (var k = 0; k < 2; k++) {
        var p0 = add(add(a.E, mul(inn, w * 0.95)), mul(u1, 1.5 + k * 3.5));
        var p1 = add(add(a.E, mul(inn, w * 0.05)), mul(u2, 1 + k * 3.5));
        out.push(curve(p0, add(lerp(p0, p1, 0.5), mul(u2, 1.6)), p1));
      }
    } else {
      inn = nrm(add(u1, u2));
      for (var j = 0; j < 3; j++) {
        var q0 = add(add(a.E, mul(inn, w * 0.95)), mul(u1, 2 + j * 3));
        var q1 = add(a.E, mul(u2, 2 + j * 3.2));
        out.push(curve(q0, add(lerp(q0, q1, 0.5), mul(inn, 1.8)), add(q1, mul(inn, w * 0.15))));
      }
    }
    return out;
  }
  function legFolds(leg, t0, t1, bunch) {
    var P = leg.P, W = leg.W, o = [];
    var k = at(P, W, 0.5), n = perp(k.d);
    if (t0 < 0.45 && t1 > 0.55) {
      o.push(curve(add(k.p, mul(n, k.w * 0.9)), add(add(k.p, mul(n, k.w * 0.4)), mul(k.d, -3)), add(add(k.p, mul(n, k.w * 0.1)), mul(k.d, 1))));
      o.push(curve(sub(k.p, mul(n, k.w * 0.9)), add(sub(k.p, mul(n, k.w * 0.4)), mul(k.d, 3)), add(sub(k.p, mul(n, k.w * 0.2)), mul(k.d, 5))));
    }
    if (t0 < 0.1) {
      var h = at(P, W, 0.06), hn = perp(h.d), inner = leg.side === 'L' ? -1 : 1;
      o.push(curve(add(h.p, mul(hn, h.w * 0.8 * inner)), add(add(h.p, mul(hn, h.w * 0.2 * inner)), mul(h.d, 8)), add(h.p, mul(h.d, 18))));
    }
    if (bunch) {
      [0.86, 0.93].forEach(function (t) {
        if (t > t1 - 0.02) return;
        var b = at(P, W, t), bn = perp(b.d);
        o.push(curve(add(b.p, mul(bn, b.w * 0.9)), add(b.p, mul(b.d, 3)), sub(b.p, mul(bn, b.w * 0.5))));
      });
    }
    return o;
  }
  var TORSO_FOLDS = ['M173,204 Q179,213 185,222', 'M227,204 Q221,213 215,222', 'M176,226 Q180,232 182,238', 'M224,226 Q220,232 218,238'];

  function R(role, d, z, lx, ly, ex) {
    var r = { role: role, d: d, z: z, lx: lx, ly: ly };
    if (ex) for (var k in ex) r[k] = ex[k];
    return r;
  }

  // ================= kollar =================
  function sleeves(G, o) {
    o = o || {};
    var w = o.w || [8.8, 7.5, 6.9], out = [];
    ['L', 'R'].forEach(function (s) {
      var a = G.arms[s], folds = elbowFolds(a, w[1]);
      if (!o.noCuffLine) folds.push(across(a.P, w, 0.88, 0.95));
      var u = at(a.P, w, 0.25), un = perp(u.d);
      folds.push(curve(add(u.p, mul(un, w[0] * 0.85)), add(u.p, mul(u.d, 3)), add(u.p, mul(un, w[0] * 0.1))));
      var la = at(a.P, w, 0.4).p;
      out.push(R('sleeve', tube(a.P, w, { startRound: true }), a.spec.behind ? 4.9 : 21, la[0], la[1], { folds: folds }));
    });
    return out;
  }
  function cuffs(G, role, t0, grow) {
    var w = [8.8, 7.5, 6.9], out = [];
    ['L', 'R'].forEach(function (s) {
      var c = cut(G.arms[s].P, w, t0 || 0.76, 1, grow || 1.2), m = at(G.arms[s].P, w, ((t0 || 0.76) + 1) / 2).p;
      out.push(R(role || 'cuff', tube(c.P, c.W), G.arms[s].spec.behind ? 4.95 : 21.5, m[0], m[1]));
    });
    return out;
  }
  function armPocket(G, side, t, hw, hl) {
    var a = at(G.arms[side].P, [8.8, 7.5, 6.9], t), n = perp(a.d), d = a.d;
    var pts = [add(add(a.p, mul(n, hw)), mul(d, -hl)), add(sub(a.p, mul(n, hw)), mul(d, -hl)), add(sub(a.p, mul(n, hw)), mul(d, hl)), add(add(a.p, mul(n, hw)), mul(d, hl))];
    var f0 = lerp(pts[0], pts[3], 0.3), f1 = lerp(pts[1], pts[2], 0.3);
    return R('pocket', rp(pts.map(function (q) { return [q[0], q[1], 1.5]; })), 21.4, a.p[0], a.p[1], { folds: [line([f0, f1])] });
  }
  function pocket(pts, f) {
    var bl = pts[pts.length - 1], br = pts[2];
    var folds = f ? [line([lerp(pts[0], bl, f), lerp(pts[1], br, f)])] : [];
    return R('pocket', rp(pts.map(function (q) { return [q[0], q[1], q[2] !== undefined ? q[2] : 1.6]; })), 6.4, undefined, undefined, { folds: folds });
  }
  function pockets(pts, f) { return [pocket(pts, f), pocket(pts.map(mirP), f)]; }
  function sleeveDetail(G, side, t, fn) { var a = at(G.arms[side].P, [8.8, 7.5, 6.9], t); return fn(a.p, a.d, perp(a.d)); }

  // ================= eller =================
  function handShapes(kind, th) {
    var s = [], cr = [];
    if (kind === 'open') {
      s.push(rp([[-6.2, -1], [6.2, -1], [6.8, 9.5], [-6.8, 9.5]], 3));
      [-5.3, -1.8, 1.8, 5.3].forEach(function (x, i) { s.push(el(x * 1.12, 12.6 - (i === 0 || i === 3 ? 0.8 : 0), 2, 4.6)); });
      s.push(el(8.6 * th, 3.4, 2.4, 4.1));
    } else if (kind === 'flat') {
      s.push(rp([[-5.6, -1, 2], [5.6, -1, 2], [5.4, 19.5, 4.5], [-5.4, 19.5, 4.5]]));
      s.push(el(6.2 * th, 5, 2.1, 4.3));
      cr.push('M-2.7,12 L-2.7,19 M0,12 L0,19.6 M2.7,12 L2.7,19');
    } else if (kind === 'point') {
      s.push(rp([[-6.8, -1], [6.8, -1], [7.2, 10], [4, 12.5], [-4, 12.5], [-7.2, 10]], 3));
      s.push(rp([[-3.9 * th - 2.1, 8], [-3.9 * th + 2.1, 8], [-3.9 * th + 2, 22, 2], [-3.9 * th - 2, 22, 2]]));
      s.push(el(5.6 * th, 3.4, 2.5, 3.6));
      cr.push('M' + f(0.4 * th) + ',8 L' + f(0.4 * th) + ',11.6 M' + f(3.6 * th) + ',8 L' + f(3.6 * th) + ',11.2');
    } else if (kind === 'thumb') {
      s.push(rp([[-7.5, -3], [7.5, -3], [7.5, 9], [-7.5, 9]], 4.5));
      s.push(rp([[-2.6 + 2 * th, -13, 2.5], [2.6 + 2 * th, -13, 2.5], [3 + 2 * th, -1], [-3 + 2 * th, -1]]));
      cr.push('M' + f(-7 * th) + ',1 L' + f(-1 * th) + ',1 M' + f(-7 * th) + ',4.5 L' + f(-1 * th) + ',4.5');
    } else { // relax / fist / hold
      s.push(rp([[-6.6, -1], [6.6, -1], [7, 9.5], [4, 13], [-4, 13], [-7, 9.5]], 3));
      s.push(el(6.4 * th, 4, 2.4, 4.2));
      if (kind === 'fist' || kind === 'hold') cr.push('M-3.4,8.5 L-3.4,12 M0,9 L0,12.8 M3.4,8.5 L3.4,12');
      else cr.push('M-2.6,9.6 L-2.4,12.4 M0.4,10 L0.5,12.9');
    }
    return { s: s, cr: cr };
  }
  function drawHand(a, skin, sil) {
    var spec = a.spec, kind = spec.hand || 'relax', th = spec.th || (a.S[0] < 200 ? 1 : -1);
    var u = a.dir, ang = Math.atan2(-u[0], u[1]) * 180 / Math.PI;
    if (spec.rot !== undefined) ang = spec.rot;
    if (kind === 'thumb') ang = 0;
    var p = add(a.W, mul(u, 0.5));
    var hs = handShapes(kind, th), d = hs.s.join(' ');
    var o = '<g transform="translate(' + pt(p) + ') rotate(' + f(ang) + ')" pointer-events="none">';
    if (sil) return o + '<path d="' + d + '" fill="var(--sil)"/></g>';
    o += '<path d="' + d + '" fill="' + LINE + '" stroke="' + LINE + '" stroke-width="2.8" stroke-linejoin="round"/>';
    o += '<path d="' + d + '" fill="' + skin + '"/>';
    o += '<path d="' + hs.cr.join(' ') + '" stroke="rgba(90,45,30,.45)" stroke-width="1" fill="none" stroke-linecap="round"/>';
    o += '<ellipse cx="-2" cy="3" rx="2.6" ry="1.6" fill="#fff" opacity=".28"/>';
    return o + '</g>';
  }

  // ================= sahne eşyaları (elde tutulan) =================
  function drawProp(kind, G, sil) {
    var L = G.arms.L.W, Rr = G.arms.R.W, o = '', fill = function (c) { return sil ? 'var(--sil)' : c; };
    var st = sil ? 'none' : LINE;
    if (kind === 'letter' || kind === 'map') {
      var big = kind === 'map';
      var w = big ? 62 : 46, h = big ? 40 : 34;
      var cx = (L[0] + Rr[0]) / 2, cy = (L[1] + Rr[1]) / 2 - h / 2 + 12;
      var pts = [[cx - w / 2, cy - h / 2 + 2], [cx + w / 2, cy - h / 2 - 1], [cx + w / 2 + 1, cy + h / 2], [cx - w / 2 - 1, cy + h / 2 + 2]];
      o += '<path d="' + rp(pts, 1.5) + '" fill="' + fill(big ? '#f4ecd2' : '#fbf6e6') + '" stroke="' + st + '" stroke-width="1.5"/>';
      if (!sil) {
        o += '<path d="M' + f(cx) + ',' + f(cy - h / 2) + ' L' + f(cx) + ',' + f(cy + h / 2 + 1) + '" stroke="rgba(0,0,0,.15)" stroke-width="1.2"/>';
        if (big) {
          o += '<path d="M' + f(cx - w / 2 + 4) + ',' + f(cy + 4) + ' q8,-10 16,-4 t14,-6" stroke="#6fa3c9" stroke-width="2.4" fill="none"/>';
          o += '<path d="' + el(cx + w / 4, cy + 6, 6, 4) + '" fill="#a7c98a" opacity=".9"/>';
          o += '<path d="M' + f(cx - w / 2 + 6) + ',' + f(cy - 8) + ' L' + f(cx + 2) + ',' + f(cy - 2) + ' L' + f(cx + w / 2 - 8) + ',' + f(cy + 8) + '" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="2.5 2.5" fill="none"/>';
          o += '<path d="M' + f(cx + w / 2 - 11) + ',' + f(cy + 5) + ' l5,5 m0,-5 l-5,5" stroke="#c0392b" stroke-width="1.8"/>';
        } else {
          for (var i = 0; i < 5; i++) o += '<path d="M' + f(cx - w / 2 + 5) + ',' + f(cy - h / 2 + 7 + i * 4.4) + ' L' + f(cx - 3 - (i % 2) * 4) + ',' + f(cy - h / 2 + 7 + i * 4.4) + ' M' + f(cx + 4) + ',' + f(cy - h / 2 + 6 + i * 4.4) + ' L' + f(cx + w / 2 - 5 - (i % 3) * 3) + ',' + f(cy - h / 2 + 6 + i * 4.4) + '" stroke="#7d8aa8" stroke-width="1"/>';
          o += '<path d="M' + f(cx + w / 2 - 12) + ',' + f(cy + h / 2 - 7) + ' c2,-3 5,-3 5,0 c0,-3 3,-3 5,0 c0,3 -5,5 -5,6 c0,-1 -5,-3 -5,-6 Z" fill="#e66b6b"/>';
        }
      }
    } else if (kind === 'cup') {
      var c = lerp(L, Rr, 0.5); c = [c[0], c[1] + 4];
      o += '<path d="' + rp([[c[0] - 8, c[1] - 9, 1], [c[0] + 8, c[1] - 9, 1], [c[0] + 7, c[1] + 9, 3], [c[0] - 7, c[1] + 9, 3]]) + '" fill="' + fill('#a9b1b8') + '" stroke="' + st + '" stroke-width="1.5"/>';
      if (!sil) {
        o += '<path d="' + el(c[0], c[1] - 9, 8, 2.4) + '" fill="#6b4a33" stroke="' + LINE + '" stroke-width="1.2"/>';
        o += '<path d="M' + f(c[0] - 4) + ',' + f(c[1] - 7) + ' L' + f(c[0] - 3.5) + ',' + f(c[1] + 7) + '" stroke="#fff" stroke-width="1.6" opacity=".5"/>';
        o += '<g class="steam" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"><path d="M' + f(c[0] - 3) + ',' + f(c[1] - 14) + ' q-4,-5 0,-10 t0,-10"/><path d="M' + f(c[0] + 3) + ',' + f(c[1] - 15) + ' q4,-5 0,-10 t0,-9"/></g>';
      }
    } else if (kind === 'chart') {
      var W0 = G.arms.L.W, bx = W0[0] - 4, by = W0[1] - 24;
      o += '<path d="' + rp([[bx - 11, by, 2], [bx + 13, by - 2, 2], [bx + 15, by + 32, 2], [bx - 9, by + 34, 2]]) + '" fill="' + fill('#a5764a') + '" stroke="' + st + '" stroke-width="1.5"/>';
      if (!sil) {
        o += '<path d="' + rp([[bx - 8, by + 4, 1], [bx + 11, by + 2.6, 1], [bx + 12.6, by + 31, 1], [bx - 6.4, by + 31.6, 1]]) + '" fill="#fbf6e6"/>';
        o += '<path d="' + rp([[bx - 2, by - 3, 1], [bx + 7, by - 3.6, 1], [bx + 7.4, by + 2, 1], [bx - 1.6, by + 2.4, 1]]) + '" fill="#c4c4c4" stroke="' + LINE + '" stroke-width="1"/>';
        for (var j = 0; j < 5; j++) o += '<path d="M' + f(bx - 5) + ',' + f(by + 10 + j * 4.4) + ' L' + f(bx + 9 - (j % 2) * 4) + ',' + f(by + 9.2 + j * 4.4) + '" stroke="#7d8aa8" stroke-width="1"/>';
        o += '<path d="M' + f(bx + 3) + ',' + f(by + 9) + ' l4,0 m-2,-2 l0,4" stroke="#c0392b" stroke-width="1.6"/>';
      }
    } else if (kind === 'mail') {
      var mc = lerp(L, Rr, 0.5); mc = [mc[0], mc[1] - 10];
      var cols = ['#f4ecd2', '#fbf6e6', '#e8dcc0', '#f7f0dc'];
      for (var k = 3; k >= 0; k--) {
        var dx = (k % 2 ? -3 : 3), dy = -k * 5.4;
        var pts2 = [[mc[0] - 20 + dx, mc[1] + dy - 8], [mc[0] + 20 + dx, mc[1] + dy - 9], [mc[0] + 20 + dx, mc[1] + dy + 9], [mc[0] - 20 + dx, mc[1] + dy + 10]];
        o += '<path d="' + rp(pts2, 1.5) + '" fill="' + fill(cols[k]) + '" stroke="' + st + '" stroke-width="1.3"/>';
        if (!sil) o += '<path d="M' + f(mc[0] - 19 + dx) + ',' + f(mc[1] + dy - 7) + ' L' + f(mc[0] + dx) + ',' + f(mc[1] + dy + 2) + ' L' + f(mc[0] + 19 + dx) + ',' + f(mc[1] + dy - 8) + '" stroke="rgba(0,0,0,.25)" stroke-width="1" fill="none"/>' +
          '<path d="' + rp([[mc[0] + 11 + dx, mc[1] + dy - 6], [mc[0] + 17 + dx, mc[1] + dy - 6], [mc[0] + 17 + dx, mc[1] + dy - 1], [mc[0] + 11 + dx, mc[1] + dy - 1]], 0.5) + '" fill="' + ['#c0392b', '#2c3f73', '#6f9e62', '#d6ad45'][k] + '"/>';
      }
      if (!sil) o += '<path d="M' + f(mc[0] - 23) + ',' + f(mc[1] - 6) + ' L' + f(mc[0] + 23) + ',' + f(mc[1] - 6) + '" stroke="#8a5a32" stroke-width="1.6"/>';
    } else if (kind === 'crate') { // cephane sandığı (kucakta)
      var cc = lerp(L, Rr, 0.5), bw = 23, bh = 15, by0 = cc[1] - 20;
      var bx = [[cc[0] - bw, by0, 1.5], [cc[0] + bw, by0 - 2, 1.5], [cc[0] + bw + 1, by0 + bh * 2, 1.5], [cc[0] - bw - 1, by0 + bh * 2 + 2, 1.5]];
      o += '<path d="' + rp(bx) + '" fill="' + fill('#a5764a') + '" stroke="' + st + '" stroke-width="1.6"/>';
      if (!sil) {
        o += '<path d="M' + f(cc[0] - bw) + ',' + f(by0 + bh) + ' L' + f(cc[0] + bw) + ',' + f(by0 + bh - 2) + ' M' + f(cc[0] - bw + 6) + ',' + f(by0 + 1) + ' L' + f(cc[0] - bw + 5) + ',' + f(by0 + bh * 2 + 1.6) + ' M' + f(cc[0] + bw - 6) + ',' + f(by0 - 1) + ' L' + f(cc[0] + bw - 5) + ',' + f(by0 + bh * 2 - 0.4) + '" stroke="#6b4a2a" stroke-width="1.6"/>';
        o += '<path d="' + rp([[cc[0] - 9, by0 + 4, 1], [cc[0] + 9, by0 + 3.4, 1], [cc[0] + 9, by0 + 11, 1], [cc[0] - 9, by0 + 11.6, 1]]) + '" fill="#efe2c2"/>';
        o += '<path d="M' + f(cc[0] - 5) + ',' + f(by0 + 7.6) + ' L' + f(cc[0] + 5) + ',' + f(by0 + 7.2) + '" stroke="#7a2c2c" stroke-width="1.4"/>';
      }
    } else if (kind === 'hanky') {
      var hp = G.arms.L.W;
      o += '<path d="M' + f(hp[0] - 4) + ',' + f(hp[1] - 2) + ' q12,-4 18,3 q0,12 -6,22 q-4,-8 -12,-10 q-4,-8 0,-15 Z" fill="' + fill('#fdfdfb') + '" stroke="' + st + '" stroke-width="1.3"/>';
      if (!sil) o += '<path d="M' + f(hp[0] + 1) + ',' + f(hp[1]) + ' q5,1 7,6" stroke="#c8cfd8" stroke-width="1" fill="none"/>';
    }
    return o;
  }

  // ================= kafa ve yüz =================
  function headSvg(era, uid, sil) {
    var fc = era.face || {}, sk = era.skin, hair = era.hair, o = [];
    var skd = 'rgba(110,50,30,.28)';
    if (sil) {
      if (fc.hair === 'bun') o.push('<path d="' + el(221, 149, 7.5, 7) + '" fill="var(--sil)"/>');
      o.push('<path d="' + el(176.5, 132, 4.6, 6.2) + ' ' + el(223.5, 132, 4.6, 6.2) + ' ' + el(HC[0], HC[1], 23.5, 24) + '" fill="var(--sil)"/>');
      return o.join('');
    }
    // arka saç
    if (fc.hair === 'bun') o.push('<path d="' + el(221, 149, 7.5, 7) + '" fill="' + hair + '" stroke="' + LINE + '" stroke-width="1.4"/><path d="M216,146 q5,-3 10,1" stroke="rgba(255,255,255,.3)" stroke-width="1.2" fill="none"/>');
    // kulaklar
    o.push('<path d="' + el(176.5, 132, 4.6, 6.2) + ' ' + el(223.5, 132, 4.6, 6.2) + '" fill="' + sk + '" stroke="' + LINE + '" stroke-width="1.5"/>');
    o.push('<path d="M177.5,129 q-2,3 0,6 M222.5,129 q2,3 0,6" stroke="' + skd + '" stroke-width="1.3" fill="none"/>');
    // yüz
    var hd = el(HC[0], HC[1], 23.5, 24);
    o.push('<path d="' + hd + '" fill="' + sk + '"/>');
    o.push('<clipPath id="' + uid + 'hd"><path d="' + hd + '"/></clipPath><g clip-path="url(#' + uid + 'hd)">' +
      '<path fill-rule="evenodd" fill="rgba(120,50,40,.16)" d="M-50,-50 L450,-50 L450,450 L-50,450 Z ' + shiftD(hd, -4.5, -3.5) + '"/>' +
      '<path fill-rule="evenodd" fill="rgba(255,255,255,.22)" d="M-50,-50 L450,-50 L450,450 L-50,450 Z ' + shiftD(hd, 3, 3) + '"/>' +
      '<path d="' + el(200, 108, 30, 9) + '" fill="rgba(60,30,30,.22)"/></g>');
    // ön saç
    var hp = '';
    if (fc.hair === 'tied') hp = 'M177.2,116 Q175.8,130 180.6,141 L184,139.5 Q181.5,128 184,116 Z M222.8,116 Q224.2,130 219.4,141 L216,139.5 Q218.5,128 216,116 Z';
    else if (fc.hair === 'curly') hp = [[179, 119], [178, 125], [179.5, 131], [221, 119], [222, 125], [220.5, 131]].map(function (c) { return el(c[0], c[1], 3.6, 3.6); }).join(' ');
    else if (fc.hair === 'bun') hp = 'M177.5,117 Q176.5,129 180,137 L183,135 Q181,126 184,117 Z M222.5,117 Q223.5,129 220,137 L217,135 Q219,126 216,117 Z';
    else hp = 'M178,117 L178,133 Q180.5,136 183,133 L183.5,117 Z M222,117 L222,133 Q219.5,136 217,133 L216.5,117 Z';
    o.push('<path d="' + hp + '" fill="' + hair + '" stroke="' + LINE + '" stroke-width="1" stroke-opacity=".5"/>');
    if (fc.fringe) o.push('<path d="M184,117 Q190,126 197,119 Q203,126 210,118 Q213,123 216,118 L216,115 L184,115 Z" fill="' + hair + '"/>');
    // sakal / bıyık
    if (fc.beard) o.push('<path d="M178.5,134 Q179,151 200,155.5 Q221,151 221.5,134 Q217,147 207,148.5 Q200,146 193,148.5 Q183,147 178.5,134 Z" fill="' + hair + '" stroke="' + LINE + '" stroke-width="1" stroke-opacity=".5"/>');
    // bıyık biçimleri: true = klasik; 'walrus' = gür, 'handlebar' = burma uçlu, 'small' = kısa
    var MST = {
      walrus: 'M186.6,141.8 Q193.4,136.6 200,139.8 Q206.6,136.6 213.4,141.8 Q212.4,148 207,146.4 Q203,144.6 200,145.2 Q197,144.6 193,146.4 Q187.6,148 186.6,141.8 Z',
      handlebar: 'M190,142.4 Q195,138.6 200,141 Q205,138.6 210,142.4 Q214,143 216.4,138.4 Q218.8,141.6 216,144.8 Q212.6,147 208,144.4 Q204,143.2 200,143.6 Q196,143.2 192,144.4 Q187.4,147 184,144.8 Q181.2,141.6 183.6,138.4 Q186,143 190,142.4 Z',
      small: 'M194.2,141.8 Q197.4,139.6 200,140.8 Q202.6,139.6 205.8,141.8 Q203,143.8 200,143.2 Q197,143.8 194.2,141.8 Z'
    };
    var mst = (typeof fc.mustache === 'string' && MST[fc.mustache]) || ((fc.mustache || fc.beard) ? 'M189.5,142.6 Q194.5,138.6 200,141.2 Q205.5,138.6 210.5,142.6 Q206,145.6 200,143.4 Q194,145.6 189.5,142.6 Z' : '');
    if (mst) o.push('<path d="' + mst + '" fill="' + hair + '" stroke="' + LINE + '" stroke-width=".9" stroke-opacity=".6"/>');
    // yanaklar
    if (fc.blush !== false) o.push('<path d="' + el(186.5, 141.5, 4.4, 2.5) + ' ' + el(213.5, 141.5, 4.4, 2.5) + '" fill="#f07a7a" opacity="' + (fc.hot ? 0.6 : 0.36) + '"/>');
    if (fc.freckles) o.push('<g fill="#b9774f" opacity=".7">' + [[184, 139], [187, 137.5], [189, 140], [211, 140], [213, 137.5], [216, 139]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r=".8"/>'; }).join('') + '</g>');
    // kaşlar
    var bc = fc.browColor || hair, b = fc.brows || 'up', br;
    br = {
      up: 'M186,123.6 Q191.5,120.4 196.6,122.6 M203.4,122.6 Q208.5,120.4 214,123.6',
      flat: 'M186.4,123 L196.4,122.6 M203.6,122.6 L213.6,123',
      worried: 'M186.4,122.8 Q191.5,123.4 196.4,120 M203.6,120 Q208.5,123.4 213.6,122.8',
      raise: 'M186.4,123.4 Q191.5,121.4 196.4,123 M203.6,119.6 Q208.5,116.6 213.6,119.4',
      determined: 'M186.4,120.6 Q192,121.6 196.4,124 M203.6,124 Q208,121.6 213.6,120.6',
      proud: 'M186.4,122 Q191.5,119.2 196.4,121.2 M203.6,121.2 Q208.5,119.2 213.6,122'
    }[b];
    o.push('<path d="' + br + '" stroke="' + bc + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>');
    // gözler
    function openEye(x, y, dx, dy, big) {
      var s = '<path d="' + el(x + (dx || 0), y + (dy || 0), big ? 3.8 : 3.4, big ? 4.8 : 4.3) + '" fill="#2a2230"/>';
      s += '<circle cx="' + f(x + (dx || 0) + 1.3) + '" cy="' + f(y + (dy || 0) - 1.7) + '" r="1.4" fill="#fff"/><circle cx="' + f(x + (dx || 0) - 1) + '" cy="' + f(y + (dy || 0) + 1.7) + '" r=".65" fill="#fff"/>';
      return s;
    }
    function happyEye(x, y) { return '<path d="M' + f(x - 4) + ',' + f(y + 1) + ' Q' + f(x) + ',' + f(y - 4.6) + ' ' + f(x + 4) + ',' + f(y + 1) + '" stroke="#2a2230" stroke-width="2.3" stroke-linecap="round" fill="none"/>'; }
    var ey = 132, ex1 = 191.5, ex2 = 208.5, e = fc.eyes || 'open', eo = '';
    if (e === 'open') eo = openEye(ex1, ey) + openEye(ex2, ey);
    else if (e === 'big') eo = openEye(ex1, ey, 0, 0, true) + openEye(ex2, ey, 0, 0, true);
    else if (e === 'happy') eo = happyEye(ex1, ey) + happyEye(ex2, ey);
    else if (e === 'wink') eo = openEye(ex1, ey) + happyEye(ex2, ey);
    else if (e === 'down') eo = openEye(ex1, ey, 0, 1.4) + openEye(ex2, ey, 0, 1.4) + '<path d="M187.4,129.4 Q191.5,127.8 195.6,129.4 M204.4,129.4 Q208.5,127.8 212.6,129.4" stroke="#2a2230" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    else if (e === 'squint') eo = '<path d="M188,128.8 L194.6,132 L188,135.2 M212,128.8 L205.4,132 L212,135.2" stroke="#2a2230" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    else if (e === 'far') eo = '<path d="M187.6,131.6 Q191.5,129.6 195.4,131.6 M204.6,131.6 Q208.5,129.6 212.4,131.6" stroke="#2a2230" stroke-width="1.6" fill="none"/>' + '<path d="' + el(192.6, 133.6, 2.6, 2.6) + ' ' + el(209.6, 133.6, 2.6, 2.6) + '" fill="#2a2230"/><circle cx="193.4" cy="132.8" r=".9" fill="#fff"/><circle cx="210.4" cy="132.8" r=".9" fill="#fff"/>';
    o.push(eo);
    if (fc.lashes && e !== 'happy') o.push('<path d="M187.2,129.6 l-2.2,-1.6 M212.8,129.6 l2.2,-1.6" stroke="#2a2230" stroke-width="1.4" stroke-linecap="round"/>');
    // burun
    o.push('<path d="M199,136.8 Q202,139 199.4,141" stroke="' + skd + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>');
    if (fc.rednose) o.push('<path d="' + el(200, 139.2, 3.6, 2.8) + '" fill="#ef8080" opacity=".8"/>');
    // ağız
    var m = fc.mouth || 'smile', mo = '';
    var dark = '#7a2c2c';
    if (m === 'smile') mo = '<path d="M193,144.4 Q200,150.6 207,144.4" stroke="' + dark + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    else if (m === 'soft') mo = '<path d="M195.5,145 Q200,148.4 204.5,145" stroke="' + dark + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    else if (m === 'grin') mo = '<path d="M191.6,143.2 Q200,154.8 208.4,143.2 Z" fill="' + dark + '" stroke="' + dark + '" stroke-width="1.2" stroke-linejoin="round"/><path d="M193,143.6 L207,143.6 Q200,146.4 193,143.6 Z" fill="#fff"/><path d="M196,149.6 Q200,146.6 204,149.6 Q200,152 196,149.6 Z" fill="#ec7a7d"/>';
    else if (m === 'o') mo = '<path d="' + el(200, 146.2, 2.8, 3.4) + '" fill="' + dark + '"/>';
    else if (m === 'wavy') mo = '<path d="M192.5,146 q1.9,-2.4 3.8,0 t3.8,0 t3.8,0 t3.8,0" stroke="' + dark + '" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
    else if (m === 'chatter') mo = '<path d="' + rp([[193, 142.6], [207, 142.6], [207, 148.6], [193, 148.6]], 2.4) + '" fill="#fff" stroke="' + dark + '" stroke-width="1.5"/><path d="M196.5,142.8 L196.5,148.4 M200,142.8 L200,148.4 M203.5,142.8 L203.5,148.4 M193.4,145.6 L206.6,145.6" stroke="' + dark + '" stroke-width=".9"/>';
    else if (m === 'smirk') mo = '<path d="M194,145.6 Q201.5,149.4 207.4,142.8" stroke="' + dark + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    o.push(mo);
    // ekstralar
    var x = fc.extra || [];
    if (x.indexOf('sweat') >= 0) o.push('<g class="sweat"><path d="M226,114 q4,6 0,8.6 q-4,-2.6 0,-8.6 Z" fill="#9ad6f5" stroke="#4b9cc8" stroke-width="1"/><path d="M175,121 q3.2,5 0,7 q-3.2,-2 0,-7 Z" fill="#9ad6f5" stroke="#4b9cc8" stroke-width="1"/><path d="M229,128 q2.6,4 0,5.6 q-2.6,-1.6 0,-5.6 Z" fill="#9ad6f5" stroke="#4b9cc8" stroke-width=".9"/></g>');
    if (x.indexOf('breath') >= 0) o.push('<g class="puff" fill="#fff" stroke="#c9d6e2" stroke-width="1"><circle cx="228" cy="145" r="4"/><circle cx="236.5" cy="140" r="5.4"/><circle cx="247" cy="136" r="4.2"/></g>');
    if (x.indexOf('shiver') >= 0) o.push('<path d="M168,120 l-5,2 M167,128 l-6,0 M168,136 l-5,-2 M232,120 l5,2 M233,128 l6,0 M232,136 l5,-2" stroke="#7fa7c9" stroke-width="1.8" stroke-linecap="round" class="shiver"/>');
    if (x.indexOf('sparkle') >= 0) o.push('<path class="spk" d="M238,104 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 l5,-2 Z" fill="#ffd54a" stroke="#c99a1a" stroke-width=".8"/>');
    if (x.indexOf('note') >= 0) o.push('<path d="M156,104 q5,-3 10,0 M161,98 l0,6" stroke="none"/>');
    return o.join('');
  }
  function neckSvg(era, sil) {
    var c = sil ? 'var(--sil)' : era.skin;
    var o = '<path d="' + rp([[192, 146], [208, 146], [209, 171], [191, 171]], 2) + '" fill="' + c + '" stroke="' + (sil ? 'none' : LINE) + '" stroke-width="1.4"/>';
    if (!sil) o += '<path d="' + el(200, 153, 9, 4.2) + '" fill="rgba(110,45,30,.28)"/>';
    return o;
  }

  // ================= şapkalar =================
  var HATS = {
    tricorne: function () {
      var d = 'M153,102 Q172,80 200,83 Q228,80 247,102 Q234,113.4 220,114 Q208,115 200,125.6 Q192,115 180,114 Q166,113.4 153,102 Z';
      return {
        regions: [R('hat', d, 20, 200, 104, {
          sh: ['M153,102 Q170,112 184,110 Q200,108 216,110 Q230,112 247,102 L247,126 L153,126 Z'],
          hi: ['M168,94 Q184,84 200,85 L200,91 Q186,91 172,98 Z'],
          folds: ['M174,104 Q200,92 226,104', 'M163,103 Q170,100 176,102', 'M237,103 Q230,100 224,102']
        })],
        details: [
          { z: 21, d: 'M156.4,101.6 Q173,83.4 200,86 Q227,83.4 243.6,101.6', stroke: '#f4efe3', w: 2, reveal: true },
          { z: 21, d: 'M156.6,104.4 Q166,111.6 180,111.8 Q192,113 200,122 Q208,113 220,111.8 Q234,111.6 243.4,104.4', stroke: '#f4efe3', w: 1.6, reveal: true },
          { z: 22, d: el(226, 100, 6.4, 6.4), fill: '#1d1d22', stroke2: '#55555f' },
          { z: 22, d: 'M221,96 Q226,99 231,96 M220.6,101.6 Q226,98.6 231.4,101.6 M221.4,104.6 Q226,101.6 230.6,104.6', stroke: '#45454f', w: 0.8 },
          { z: 23, d: el(226, 100, 1.8, 1.8), fill: '#d9d9d9', reveal: true }
        ]
      };
    },
    shako: function () {
      var d = rp([[179, 119, 2], [179, 87, 3], [188, 82, 4], [200, 75, 6], [212, 82, 4], [221, 87, 3], [221, 119, 2]]);
      return {
        regions: [
          R('hat', d, 20, 205, 108, { hi: ['M181,88 L188,84 L188,117 L181,117 Z'], folds: ['M180,113 Q200,116 220,113'] }),
          R('visor', 'M176.5,118 Q200,127 223.5,118 L221.5,124 Q200,132 178.5,124 Z', 20.5, 186, 123)
        ],
        details: [
          { z: 22, d: rp([[191, 108, 1], [191, 93, 1], [200, 87, 2], [209, 93, 1], [209, 108, 1]]), fill: '#d6ad45', reveal: true },
          { z: 23, d: 'M195,101 L205,101 M200,93 L200,106', stroke: '#9c7a22', w: 1.4, reveal: true },
          { z: 22, d: 'M180,104 Q190,112 200,110 Q210,112 220,104', stroke: '#f4efe3', w: 1.8, reveal: true },
          { z: 22, d: 'M220,104 q4,4 2,10 M222,114 l-2,5 l4,0 Z', stroke: '#f4efe3', w: 1.4, reveal: true },
          { z: 22, d: el(216, 89, 4.2, 4.2), fill: '#1d1d22' },
          { z: 23, d: el(216, 89, 1.5, 1.5), fill: '#e8e8e8', reveal: true }
        ]
      };
    },
    forage1839: function () {
      var d = 'M177,121 L223,121 L224,104 Q221,89 200,88 Q179,89 176,104 Z';
      return {
        regions: [
          R('hat', d, 20, 207, 104, { hi: ['M180,100 Q185,92 197,91 L195,104 L180,106 Z'], folds: ['M178,112 Q200,108 222,112', 'M186,93 Q200,98 214,93'] }),
          R('visor', 'M174.5,120 Q200,131 225.5,120 L223.5,126 Q200,136 176.5,126 Z', 20.5, 186, 125)
        ],
        details: [
          { z: 21, d: 'M178,117.6 L222,117.6', stroke: '#17171b', w: 2.4 },
          { z: 22, d: el(181, 117.6, 1.5, 1.5) + ' ' + el(219, 117.6, 1.5, 1.5), fill: '#d6ad45', reveal: true }
        ]
      };
    },
    kepi: function () {
      var d = 'M178,120 L222,120 L222,105 Q219,94 197,92 Q182,92 178,100 Z';
      return {
        regions: [
          R('hat', d, 20, 211, 107, { hi: ['M181,99 Q186,94 196,94 L194,106 L181,106 Z'], folds: ['M180,110 L220,110', 'M200,94 Q205,100 210,96'] }),
          R('visor', 'M175.5,119 Q200,130 224.5,119 L222.5,125 Q200,134 177.5,125 Z', 20.5, 186, 124)
        ],
        details: [
          { z: 21, d: 'M179,116.8 L221,116.8', stroke: '#17171b', w: 2.6 },
          { z: 22, d: el(181, 116.8, 1.6, 1.6) + ' ' + el(219, 116.8, 1.6, 1.6), fill: '#d6ad45', reveal: true },
          { z: 22, d: 'M193,103 q7,-6 14,0 q-3,3 -7,1 q-4,2 -7,-1 Z', fill: '#d6ad45', reveal: true }
        ]
      };
    },
    hobby: function () {
      var d = 'M178,121 L222,121 L222.6,103 Q219,92 200,91 Q181,92 177.4,103 Z';
      return {
        regions: [
          R('hat', d, 20, 211, 104, { hi: ['M181,101 Q186,94 197,93.6 L195,106 L181,108 Z'], folds: ['M179,112 L221,112'] }),
          R('visor', 'M172.6,119.6 Q200,131.4 227.4,119.6 L225,126.6 Q200,138 175,126.6 Z', 20.5, 186, 126)
        ],
        details: [
          { z: 21, d: 'M178.6,116.6 L221.4,116.6', stroke: 'rgba(0,0,0,.35)', w: 2 },
          { z: 22, d: 'M193,104 q7,-7 14,0 l-3,1 q-4,-3 -8,0 Z M198,106 l4,0 l-2,6 Z', fill: '#d6ad45', reveal: true }
        ]
      };
    },
    nursecap: function () {
      var d = 'M175,121 Q174,98 200,95 Q226,98 225,121 Q200,113 175,121 Z';
      return {
        regions: [
          R('hat', d, 20, 200, 106, { hi: ['M182,104 Q189,98 200,97.6 L199,104 Z'], folds: ['M178,114 Q200,108 222,114', 'M190,100 Q195,108 192,115', 'M210,100 Q205,108 208,115'] }),
          R('veil', 'M176,112 Q164,150 158,186 L242,186 Q236,150 224,112 Q200,104 176,112 Z', 0.5, 236, 176, { folds: ['M170,140 Q168,160 166,182', 'M230,140 Q232,160 234,182'] })
        ],
        details: []
      };
    },
    campaign: function () {
      var d = el(200, 115, 41, 8.4) + ' M184,115 L184,98 Q191,86 200,93 Q209,86 216,98 L216,115 Z';
      return {
        regions: [
          R('hat', d, 20, 226, 115, { sh: ['M159,115 Q200,126 241,115 L241,124 L159,124 Z'], hi: ['M186,99 Q190,92 196,92 L196,110 L186,110 Z'], folds: ['M200,93 L200,104', 'M170,113 Q180,110 186,112'] }),
          R('band', rp([[184, 108.6, 1], [216, 108.6, 1], [216, 114.8, 1], [184, 114.8, 1]]), 20.5, 200, 111.7)
        ],
        details: [
          { z: 21, d: 'M163,117 Q200,126 237,117', stroke: 'rgba(0,0,0,.25)', w: 1.2 }
        ]
      };
    },
    brodie: function () {
      var d = el(200, 119, 41, 8.6) + ' M178,119 Q179,92 200,90.6 Q221,92 222,119 Z';
      return {
        regions: [R('hat', d, 20, 205, 104, { sh: ['M159,119 Q200,130 241,119 L241,130 L159,130 Z'], hi: ['M185,97 Q192,92 200,92 L198,100 Q190,100 185,104 Z'] })],
        details: [
          { z: 21, d: 'M162,121 Q200,130 238,121', stroke: 'rgba(0,0,0,.3)', w: 1.2 },
          { z: 21, d: 'M181,124 Q182,146 195,153 M219,124 Q218,146 205,153', stroke: '#6b4a2a', w: 1.8, reveal: true }
        ]
      };
    },
    m1: function (opt) {
      var d = 'M175,125 Q172,93 200,89.6 Q228,93 225,125 Q200,119 175,125 Z';
      var det = [
        { z: 21, d: 'M176.4,122.6 Q200,116.6 223.6,122.6', stroke: 'rgba(0,0,0,.35)', w: 1.3 },
        { z: 21, d: 'M179,124 Q181,148 196,154 M221,124 Q219,148 204,154', stroke: '#4a4a30', w: 1.8 }
      ];
      if (opt === 'mitchell') det.push({ z: 23, d: 'M176.6,112 Q200,104 223.4,112 L223.8,117 Q200,109 176.2,117 Z', fill: '#1f2420', reveal: true });
      return { regions: [R('hat', d, 20, 200, 106, { hi: ['M182,100 Q190,93 200,92.6 L198,101 Q190,102 184,107 Z'], folds: [] })], details: det };
    },
    pasgt: function () {
      var d = 'M173.6,131 Q170,92 200,88.4 Q230,92 226.4,131 L220.6,128 Q218,121 200,118.6 Q182,121 179.4,128 Z';
      return {
        regions: [R('hat', d, 20, 200, 104, { hi: ['M180,101 Q188,93 200,91.6 L198,101 Q188,103 182,110 Z'] })],
        details: [
          { z: 23, d: 'M180,127 Q200,118 220,127', stroke: 'rgba(0,0,0,.35)', w: 1.1 },
          { z: 23, d: 'M180,128 Q182,149 196,154 M220,128 Q218,149 204,154', stroke: '#4a4a30', w: 1.8 }
        ]
      };
    },
    ach: function () {
      var d = 'M176.6,125.6 Q174.6,91.6 200,88.6 Q225.4,91.6 223.4,125.6 Q200,119 176.6,125.6 Z';
      return {
        regions: [R('hat', d, 20, 211, 112, { hi: ['M182,100 Q189,93 200,91.6 L198,100 Q190,102 184,108 Z'] })],
        details: [
          { z: 23, d: rp([[194.6, 95.6, 1.5], [205.4, 95.6, 1.5], [205.4, 105, 1.5], [194.6, 105, 1.5]]), fill: '#34352f' },
          { z: 23, d: rp([[197.4, 98.6, .5], [202.6, 98.6, .5], [202.6, 102, .5], [197.4, 102, .5]]), fill: '#5a5c52' },
          { z: 23, d: 'M178.6,108 L181.6,121 M221.4,108 L218.4,121', stroke: '#34352f', w: 2.6 },
          { z: 23, d: 'M179.6,125 Q182,149 196,154 M220.4,125 Q218,149 204,154', stroke: '#34352f', w: 1.8 }
        ]
      };
    }
  };

  // ================= ceketler =================
  function torso(hem, flare) {
    flare = flare || 0;
    return rp([[187, 163, 5], [213, 163, 5], [229, 172, 9], [231, 199, 2], [230, 241, 2], [230 + flare, hem, 3], [170 - flare, hem, 3], [170, 241, 2], [169, 199, 2], [171, 172, 9]]);
  }
  function buttons(xs, ys, r, color) { var s = []; xs.forEach(function (x) { ys.forEach(function (y) { s.push(el(x, y, r, r)); }); }); return { z: 9.6, d: s.join(' '), fill: color, reveal: true }; }
  var SEAMS = { stroke: LINE, w: 1, op: 0.5 };
  function seam(z, d, ex) { var o = { z: z, d: d, stroke: SEAMS.stroke, w: SEAMS.w, op: SEAMS.op }; if (ex) for (var k in ex) o[k] = ex[k]; return o; }
  function fallingCollar(z) { return rp([[186, 160, 1], [199, 171, 1], [193.5, 179, 1.5], [181.6, 168, 2]]) + ' ' + rp([[214, 160, 1], [218.4, 168, 2], [206.5, 179, 1.5], [201, 171, 1]]); }
  function standCollar() { return rp([[188, 157, 2], [212, 157, 2], [213.5, 168, 1], [186.5, 168, 1]]); }

  var FCOL = [[186, 160, 1], [199, 171, 1], [193.5, 179, 1.5], [181.6, 168, 2]];
  function fallingCollars() { return [R('collar', rp(FCOL), 6.3, 189, 168), R('collar', rp(FCOL.map(mirP)), 6.3, 211, 168)]; }
  function standCollarR() { return R('collar', standCollar(), 6.3, 192, 162); }

  var JACKETS = {
    coat1779: function (G) {
      var left = [[188, 163, 4], [171, 172, 9], [169, 199, 2], [171, 248, 3], [164, 302, 3], [180, 306, 3], [186, 254, 3], [189, 214, 2], [192, 168, 2]];
      var lin = [[171, 262, 2], [164, 302, 2], [180, 306, 2], [183, 268, 2]];
      var lapL = [[192, 167, 1], [199, 171, 2], [197, 226, 2], [189, 222, 2], [188, 176, 1]];
      var lapBtns = [];
      [181, 192, 203, 214].forEach(function (y) { lapBtns.push(el(193.4, y, 1.7, 1.7), el(206.6, y, 1.7, 1.7)); });
      var cf = { folds: ['M173,206 Q178,214 184,220', 'M168,276 Q172,288 171,300'], sh: ['M171,240 L190,240 L190,250 L168,250 Z'] };
      var cfR = { folds: ['M227,206 Q222,214 216,220', 'M232,276 Q228,288 229,300'], sh: ['M210,240 L230,240 L232,250 L210,250 Z'] };
      return {
        regions: [
          R('vest', rp([[187, 167, 2], [213, 167, 2], [217, 254, 2], [200, 262, 3], [183, 254, 2]]), 5, 200, 244, { folds: ['M192,236 Q196,242 194,250', 'M208,236 Q204,242 206,250'] }),
          R('coat', rp(left), 6, 176, 228, cf), R('coat', rp(left.map(mirP)), 6, 225, 228, cfR),
          R('lining', rp(lin), 6.5, 173, 292), R('lining', rp(lin.map(mirP)), 6.5, 227, 292),
          R('facing', rp(lapL), 7, 193, 204), R('facing', rp(lapL.map(mirP)), 7, 207, 196), R('facing', standCollar(), 7, 189, 162, { folds: ['M190,158 L210,158'] }),
          sleeves(G), cuffs(G, 'cuff', 0.74, 1.6)
        ],
        details: [
          { z: 5.5, d: [196, 210, 224, 238, 250].map(function (y) { return el(200, y, 1.4, 1.4); }).join(' '), fill: '#d7d7d7', reveal: true },
          { z: 7.5, d: lapBtns.join(' '), fill: '#dcdcdc', reveal: true },
          { z: 4.8, d: rp([[191, 157, 1], [209, 157, 1], [209, 166, 1], [191, 166, 1]]), fill: '#1d1d22' },
          { z: 6.6, d: el(168, 298, 1.8, 1.8) + ' ' + el(232, 298, 1.8, 1.8), fill: '#dcdcdc', reveal: true }
        ]
      };
    },
    coatee1813: function (G) {
      var tail = [[171, 238, 2], [182, 240, 2], [181, 274, 3], [172, 272, 3]];
      return {
        regions: [
          R('coat', torso(244), 6, 180, 222, { folds: TORSO_FOLDS.concat(['M200,170 L200,244']) }),
          R('tail', rp(tail), 5.8, 176, 262), R('tail', rp(tail.map(mirP)), 5.8, 224, 262),
          standCollarR(), sleeves(G)
        ],
        details: [
          { z: 9.6, d: [176, 190, 204, 218, 232].map(function (y) { return el(203, y, 1.8, 1.8); }).join(' '), fill: '#d8d8d8', reveal: true },
          { z: 6.5, d: 'M172,250 L180,250 M220,250 L228,250', stroke: '#f4efe3', w: 1.6, reveal: true }
        ]
      };
    },
    shell1847: function (G) {
      return {
        regions: [
          R('coat', torso(250), 6, 180, 226, { folds: TORSO_FOLDS.concat(['M200,170 L200,250']) }),
          standCollarR(), sleeves(G), cuffs(G, 'cuff', 0.82, 0.8)
        ],
        details: [
          { z: 9.6, d: [175, 186, 197, 208, 219, 230, 241].map(function (y) { return el(203, y, 1.6, 1.6); }).join(' '), fill: '#d6ad45', reveal: true },
          seam(6.7, 'M171,247 L229,247', { op: 0.35 })
        ]
      };
    },
    sack1863: function (G) {
      return {
        regions: [
          R('coat', torso(268, 2), 6, 182, 214, { folds: TORSO_FOLDS.concat(['M180,250 Q184,258 182,266', 'M220,250 Q216,258 218,266']) }),
          fallingCollars(), sleeves(G)
        ],
        details: [
          seam(7, 'M200,172 L200,268'),
          { z: 9.6, d: [180, 197, 214, 231].map(function (y) { return el(203.6, y, 2.1, 2.1); }).join(' '), fill: '#d6ad45', reveal: true },
          { z: 9.7, d: [180, 197, 214, 231].map(function (y) { return el(203, y - 0.6, 0.7, 0.7); }).join(' '), fill: '#fff6c9', reveal: true }
        ]
      };
    },
    shirt1898: function (G) {
      return {
        regions: [
          R('coat', torso(250), 6, 182, 222, { folds: TORSO_FOLDS.concat(['M184,236 Q186,242 183,248', 'M216,236 Q214,242 217,248', 'M200,232 Q198,240 201,247']) }),
          fallingCollars(), pockets([[177, 186], [194, 186], [194, 204], [185.5, 207], [177, 204]], 0.4), sleeves(G)
        ],
        details: [
          seam(7, 'M200,173 L200,214'),
          { z: 9.6, d: [182, 196, 210].map(function (y) { return el(200, y, 1.5, 1.5); }).join(' ') + ' ' + el(185.5, 191, 1.3, 1.3) + ' ' + el(214.5, 191, 1.3, 1.3), fill: '#efe9da', reveal: true }
        ]
      };
    },
    tunic1918: function (G) {
      return {
        regions: [
          R('coat', torso(274, 3), 6, 182, 224, { folds: TORSO_FOLDS }),
          standCollarR(),
          pockets([[177, 182], [195, 182], [195, 202], [177, 202]], 0.35), pockets([[174, 254], [195, 254], [195, 272], [174, 272]], 0.38),
          sleeves(G)
        ],
        details: [
          seam(7, 'M200,168 L200,274'),
          { z: 9.6, d: el(192.4, 162.4, 3.2, 3.2) + ' ' + el(207.6, 162.4, 3.2, 3.2), fill: '#b38a3d', reveal: true },
          { z: 9.7, d: 'M190.6,162.4 L194.2,162.4 M205.8,162.4 L209.4,162.4', stroke: '#6b4f1d', w: 0.9, reveal: true },
          { z: 9.6, d: [178, 196, 214, 232, 250].map(function (y) { return el(202.6, y, 1.8, 1.8); }).join(' ') + ' ' + el(186, 189.5, 1.3, 1.3) + ' ' + el(214, 189.5, 1.3, 1.3), fill: '#8a6d3b', reveal: true }
        ]
      };
    },
    nurse1918: function (G) {
      var bib = rp([[186, 178, 2], [214, 178, 2], [213, 244, 1], [187, 244, 1]]) + ' ' + strap([186.6, 178.6], [182.6, 166], 1.6) + ' ' + strap([213.4, 178.6], [217.4, 166], 1.6);
      return {
        regions: [
          R('coat', torso(250), 6, 176, 222, { folds: TORSO_FOLDS }),
          fallingCollars(),
          R('apron', bib, 7, 200, 212, { folds: ['M193,190 Q195,214 193,240', 'M207,190 Q205,214 207,240'] }),
          R('apronband', rp([[170, 239, 1], [230, 239, 1], [230, 248, 1], [170, 248, 1]]), 7.2, 222, 243.5),
          sleeves(G), cuffs(G, 'cuff', 0.82, 1.2)
        ],
        details: [
          { z: 9.6, d: el(190, 170.4, 2, 2) + ' ' + el(210, 170.4, 2, 2), fill: '#b38a3d', reveal: true },
          { z: 7.3, d: 'M200,239 L200,248', stroke: LINE, w: 0.8, op: 0.4 }
        ]
      };
    },
    wac1943: function (G) {
      var left = [[188, 163, 4], [171, 172, 9], [169, 199, 2], [170, 241, 2], [171, 272, 3], [200.6, 273, 2], [200.6, 204, 1], [192, 170, 2]];
      var lap = [[188, 162, 1], [193.5, 165, 1], [200, 204, 1], [192, 197, 1], [183.5, 173, 1]];
      return {
        regions: [
          R('vest', rp([[189, 163, 2], [211, 163, 2], [205, 204, 1], [195, 204, 1]]), 5, 194, 182),
          R('tie', rp([[196.6, 166.6, 1], [203.4, 166.6, 1], [202.6, 173, 1], [197.4, 173, 1]]) + ' ' + rp([[197.4, 173, 0.5], [202.6, 173, 0.5], [204, 197, 1], [200, 202, 1], [196, 197, 1]]), 5.5, 200, 186),
          R('coat', rp(left), 6, 178, 222, { folds: ['M173,206 Q178,214 184,222'] }), R('coat', rp(left.map(mirP)), 6, 222, 222, { folds: ['M227,206 Q222,214 216,222'] }),
          R('collar', rp(lap), 6.3, 189, 180), R('collar', rp(lap.map(mirP)), 6.3, 211, 180),
          pockets([[175, 252], [195, 252], [195, 270], [175, 270]], 0.38),
          R('belt', rp([[170, 238, 1], [230, 238, 1], [230, 247, 1], [170, 247, 1]]), 8, 222, 242.5),
          sleeves(G)
        ],
        details: [
          { z: 8.2, d: rp([[195, 237], [205, 237], [205, 248], [195, 248]], 1.4), fill: '#c9a24a', stroke2: '#7a5f1f', reveal: true },
          { z: 9.6, d: [214, 228, 260].map(function (y) { return el(203.4, y, 1.7, 1.7); }).join(' '), fill: '#c9a24a', reveal: true },
          { z: 9.7, d: el(188.6, 176, 2.6, 2.6) + ' ' + el(211.4, 176, 2.6, 2.6), fill: '#d6ad45', stroke2: '#7a5f1f', reveal: true }
        ]
      };
    },
    jump1944: function (G) {
      return {
        regions: [
          R('coat', torso(276, 3), 6, 182, 226, { folds: TORSO_FOLDS.concat(['M182,256 Q186,264 183,272', 'M218,256 Q214,264 217,272']) }),
          fallingCollars(),
          pockets([[176, 180], [194, 175], [197, 201], [179, 206]], 0), pockets([[174, 254], [195, 254], [195, 274], [174, 274]], 0),
          sleeves(G)
        ],
        details: [
          seam(7, 'M200,172 L200,276'),
          { z: 9.6, d: el(186, 190, 1.4, 1.4) + ' ' + el(214, 190, 1.4, 1.4) + ' ' + el(184.5, 264, 1.4, 1.4) + ' ' + el(215.5, 264, 1.4, 1.4), fill: '#5a5640', reveal: true },
          flagPatch(G, 'L', 0.3, false)
        ]
      };
    },
    field1951: function (G) {
      return {
        regions: [
          R('coat', torso(274, 2), 6, 182, 226, { folds: TORSO_FOLDS.concat(['M200,240 Q197,246 200,252']) }),
          R('collar', rp([[186, 157, 2], [214, 157, 2], [216, 170, 2], [200, 176, 2], [184, 170, 2]]), 6.3, 192, 165),
          pockets([[177, 182], [195, 182], [195, 206], [177, 206]], 0.33), pockets([[174, 252], [195, 252], [195, 272], [174, 272]], 0.4),
          sleeves(G)
        ],
        details: [
          seam(7, 'M200,176 L200,274'),
          seam(7.1, 'M172,244 Q186,248 200,246 Q214,248 228,244', { op: 0.4 }),
          { z: 9.6, d: [188, 210, 232].map(function (y) { return el(203.4, y, 1.7, 1.7); }).join(' '), fill: '#3a3a26', reveal: true }
        ]
      };
    },
    jungle1968: function (G) {
      return {
        regions: [
          R('coat', torso(272, 2), 6, 182, 228, { folds: TORSO_FOLDS }),
          fallingCollars(),
          pockets([[176, 188], [194, 182], [196, 204], [178, 210]], 0.3), pockets([[174, 250], [195, 250], [195, 270], [174, 270]], 0),
          sleeves(G)
        ],
        details: [
          seam(7, 'M200,173 L200,272'),
          seam(7, 'M171,172 L184,166 M229,172 L216,166', { w: 1.6 }),
          { z: 9.6, d: rp([[177, 175, 0.5], [194, 173, 0.5], [194.4, 178.4, 0.5], [177.4, 180.4, 0.5]]) + ' ' + rp([[206, 173, 0.5], [223, 175, 0.5], [222.6, 180.4, 0.5], [205.6, 178.4, 0.5]]), fill: '#2b2b2e', reveal: true },
          { z: 9.7, d: 'M179.6,177.6 L191.4,176 M208.6,176 L220.4,177.6', stroke: '#f4efe3', w: 0.9, reveal: true }
        ]
      };
    },
    dbdu1991: function (G) {
      return {
        regions: [
          R('coat', torso(272, 2), 6, 182, 228, { folds: TORSO_FOLDS }),
          fallingCollars(),
          pockets([[176, 184], [195, 184], [195, 206], [176, 206]], 0.32), pockets([[174, 250], [195, 250], [195, 270], [174, 270]], 0.3),
          sleeves(G)
        ],
        details: [seam(7, 'M200,173 L200,272')]
      };
    },
    acu2007: function (G) {
      return {
        regions: [
          R('coat', torso(272, 2), 6, 182, 258, { folds: TORSO_FOLDS }),
          R('collar', rp([[185, 155, 2], [215, 155, 2], [216, 168, 2], [184, 168, 2]]), 6.3, 192, 161),
          sleeves(G), armPocket(G, 'L', 0.3, 6.6, 8), armPocket(G, 'R', 0.3, 6.6, 8)
        ],
        details: [
          seam(7, 'M200,168 L200,272'),
          flagPatch(G, 'L', 0.24, true)
        ]
      };
    },
    ocp: function (G) {
      return {
        regions: [
          R('coat', torso(272, 2), 6, 182, 258, { folds: TORSO_FOLDS }),
          R('collar', rp([[186, 156, 2], [214, 156, 2], [215, 168, 2], [185, 168, 2]]), 6.3, 192, 161),
          sleeves(G), armPocket(G, 'R', 0.3, 6, 7)
        ],
        details: [
          seam(7, 'M200,168 L200,272'),
          flagPatch(G, 'L', 0.3, true)
        ]
      };
    }
  };
  function flagPatch(G, side, t, reversed) {
    var a = at(G.arms[side].P, [8.8, 7.5, 6.9], t), d = a.d, n = perp(a.d);
    var c = a.p, hw = 6.4, hh = 4.6;
    var u = mul(n, -1);
    if (u[0] < 0) u = mul(u, -1);
    var v = d;
    function P(x, y) { return add(add(c, mul(u, x)), mul(v, y)); }
    var box = rp([P(-hw, -hh), P(hw, -hh), P(hw, hh), P(-hw, hh)].map(function (q) { return [q[0], q[1], 0.6]; }));
    var cx = reversed ? 1 : -1;
    var canton = rp([P(cx * hw, -hh), P(cx * hw * 0.1, -hh), P(cx * hw * 0.1, 0), P(cx * hw, 0)].map(function (q) { return [q[0], q[1], 0]; }));
    var stripes = [-2.3, 0.6, 3.2].map(function (y) { return line([P(-hw, y), P(hw, y)]); }).join(' ');
    return { z: 21.6, composite: [
      { d: box, fill: '#f4efe3' },
      { d: stripes, stroke: '#b33a3a', w: 1.3 },
      { d: canton, fill: '#2c3f73' },
      { d: box, fill: 'none', stroke: LINE, w: 0.9 }
    ], reveal: true };
  }

  // ================= pantolonlar =================
  function legRegion(G, side, t0, t1, grow, role, z, ex) {
    var leg = G.legs[side], c = cut(leg.P, leg.W, t0, t1, grow);
    var m = at(leg.P, leg.W, t0 + (t1 - t0) * 0.42).p;
    return R(role, tube(c.P, c.W), z, m[0] + (side === 'L' ? -1 : 1), m[1], ex || {});
  }
  function hose(G, t0, role) {
    return ['L', 'R'].map(function (s) { return legRegion(G, s, t0, 0.985, -0.6, role || 'gaiter', 1.8, { folds: [across(G.legs[s].P, G.legs[s].W, 0.97, 0.9)] }); });
  }
  var TROUSERS = {
    breeches: function (G) {
      var regs = [], g = [], btn = [];
      ['L', 'R'].forEach(function (s) {
        regs.push(legRegion(G, s, 0, 0.6, 0, 'trousers', 2, { folds: legFolds(G.legs[s], 0, 0.6) }));
        var leg = G.legs[s], c = cut(leg.P, leg.W, 0.55, 1, 1.6), sx = s === 'L' ? -1 : 1, ank = leg.ankle;
        c.P.push([ank[0] + sx * 2.5, ank[1] + 8]); c.W.push(11.4);
        var m = at(leg.P, leg.W, 0.76).p;
        regs.push(R('gaiter', tube(c.P, c.W), 4.6, m[0], m[1], { folds: [across(leg.P, leg.W, 0.7, 1.1), across(leg.P, leg.W, 0.85, 1.15)] }));
        for (var t = 0.6; t <= 0.98; t += 0.075) { var a = at(leg.P, leg.W, t), n = perp(a.d); var q = add(a.p, mul(n, (a.w + 0.6) * (s === 'L' ? 1 : -1))); btn.push(el(q[0], q[1], 1.15, 1.15)); }
      });
      g.push({ z: 4.7, d: btn.join(' '), fill: '#bdbdbd', reveal: true });
      return { regions: regs, details: g };
    },
    straight: function (G) {
      return {
        regions: ['L', 'R'].map(function (s) { return legRegion(G, s, 0, 1, 0.6, 'trousers', 2, { folds: legFolds(G.legs[s], 0, 1, true) }); }),
        details: [seam(2.5, line([lerp(G.legs.L.P[0], G.legs.L.P[2], 0.08), G.legs.L.P[2]].map(function (p) { return [p[0] - 2, p[1]]; })) + ' ' + line([lerp(G.legs.R.P[0], G.legs.R.P[2], 0.08), G.legs.R.P[2]].map(function (p) { return [p[0] + 2, p[1]]; })), { op: 0.25 })]
      };
    },
    leggings: function (G) {
      var regs = [], lace = [];
      ['L', 'R'].forEach(function (s) {
        regs.push(legRegion(G, s, 0, 0.6, 0.4, 'trousers', 2, { folds: legFolds(G.legs[s], 0, 0.6) }));
        regs.push(legRegion(G, s, 0.55, 0.985, 1.3, 'gaiter', 3.5));
        var leg = G.legs[s];
        for (var t = 0.6; t < 0.97; t += 0.06) {
          var a = at(leg.P, leg.W, t), n = perp(a.d), sg = s === 'L' ? 1 : -1;
          lace.push(line([add(a.p, mul(n, a.w * 0.9 * sg)), add(add(a.p, mul(n, a.w * 0.1 * sg)), mul(a.d, 3))]));
        }
      });
      return { regions: regs, details: [{ z: 3.7, d: lace.join(' '), stroke: LINE, w: 0.9, op: 0.55 }] };
    },
    puttees: function (G) {
      var regs = [], wr = [];
      ['L', 'R'].forEach(function (s) {
        var leg = G.legs[s], c = cut(leg.P, leg.W, 0, 0.56, 0), sx = s === 'L' ? -1 : 1;
        c.W[0] += 1; c.W[1] = (c.W[1] || 9) + 3.2;
        var m = at(leg.P, leg.W, 0.26).p;
        regs.push(R('trousers', tube(c.P, c.W), 2, m[0] + sx * 2, m[1], { folds: legFolds(leg, 0, 0.56).concat([curve(add(c.P[c.P.length - 1], [sx * 10, -16]), add(c.P[c.P.length - 1], [sx * 6, -6]), add(c.P[c.P.length - 1], [sx * 2, 1]))]) }));
        regs.push(legRegion(G, s, 0.5, 0.985, 0.8, 'gaiter', 3.5));
        for (var t = 0.55; t < 0.98; t += 0.055) {
          var a = at(leg.P, leg.W, t), n = perp(a.d);
          wr.push(line([add(add(a.p, mul(n, a.w + 0.6)), mul(a.d, 2.4)), add(sub(a.p, mul(n, a.w + 0.6)), mul(a.d, -2.4))]));
        }
      });
      return { regions: regs, details: [{ z: 3.7, d: wr.join(' '), stroke: LINE, w: 0.9, op: 0.45 }] };
    },
    cargo: function (G, blouse) {
      var tb = blouse || 0.84, regs = [], straps = [];
      ['L', 'R'].forEach(function (s) {
        var leg = G.legs[s], c = cut(leg.P, leg.W, 0, tb, 0.6);
        c.W[c.W.length - 1] += 2.2;
        var m = at(leg.P, leg.W, 0.16).p;
        regs.push(R('trousers', tube(c.P, c.W), 2, m[0] + (s === 'L' ? -1 : 1), m[1], { folds: legFolds(leg, 0, tb).concat([across(leg.P, leg.W, tb - 0.03, 1.1)]) }));
        var a = at(leg.P, leg.W, 0.38), n = perp(a.d), sg = s === 'L' ? 1 : -1;
        var o = add(a.p, mul(n, -sg * 1.5)), hw = 8.6, h1 = -8, h2 = 13;
        var pts = [add(add(o, mul(n, hw)), mul(a.d, h1)), add(sub(o, mul(n, hw)), mul(a.d, h1)), add(sub(o, mul(n, hw)), mul(a.d, h2)), add(add(o, mul(n, hw)), mul(a.d, h2))];
        regs.push(R('tpocket', rp(pts.map(function (q) { return [q[0], q[1], 2]; })), 2.4, o[0], o[1] + 3, { folds: [line([add(add(o, mul(n, hw)), mul(a.d, h1 + 5)), add(sub(o, mul(n, hw)), mul(a.d, h1 + 5))])] }));
        straps.push(line([add(add(o, mul(n, hw + 2)), mul(a.d, h2 - 3)), add(sub(o, mul(n, hw + 2)), mul(a.d, h2 - 3))]));
      });
      return { regions: regs, details: [] };
    },
    skirt: function (G) {
      var regs = [R('trousers', rp([[171, 244, 3], [229, 244, 3], [227, 300, 3], [173, 300, 3]]), 2.2, 186, 280, { folds: ['M200,250 L200,299', 'M186,262 Q185,280 187,298', 'M214,262 Q215,280 213,298'] })];
      return { regions: regs.concat(hose(G, 0.45, 'gaiter')), details: [] };
    },
    longskirt: function (G) {
      var regs = [
        R('trousers', rp([[172, 246, 3], [228, 246, 3], [238, 344, 5], [162, 344, 5]]), 2.2, 168, 322, { folds: ['M176,262 Q172,300 168,340', 'M224,262 Q228,300 232,340'] }),
        R('apron', rp([[180, 248, 2], [220, 248, 2], [226, 338, 4], [174, 338, 4]]), 2.6, 200, 300, { folds: ['M190,256 Q188,296 186,334', 'M210,256 Q212,296 214,334', 'M200,256 L200,336'] })
      ];
      return { regions: regs.concat(hose(G, 0.84, 'gaiter')), details: [] };
    }
  };

  // ================= ayakkabılar =================
  function footPts(ank, s) {
    var x = ank[0], y = ank[1];
    return [[x - 7 * s, y - 3, 2], [x - 8.2 * s, y + 15, 3], [x + 12.5 * s, y + 15, 4], [x + 16 * s, y + 9, 6], [x + 9 * s, y + 2.5, 6], [x + 7.4 * s, y - 3, 2]];
  }
  function soles(G) {
    return ['L', 'R'].map(function (s) { var a = G.legs[s].ankle, sg = s === 'L' ? -1 : 1; return rp([[a[0] - 8.4 * sg, a[1] + 12.4, 1], [a[0] + 13.4 * sg, a[1] + 12.4, 1], [a[0] + 12.5 * sg, a[1] + 15.2, 2], [a[0] - 8.2 * sg, a[1] + 15.2, 2]]); }).join(' ');
  }
  var BOOTS = {
    shoes: function (G, opt) {
      var regs = ['L', 'R'].map(function (s) { var a = G.legs[s].ankle, sg = s === 'L' ? -1 : 1; return R('shoe', rp(footPts(a, sg)), 4, a[0] + sg * 4, a[1] + 8); });
      var det = [{ z: 4.2, d: soles(G), fill: '#1f1a18', op: 0.85 }];
      if (opt === 'buckle') det.push({ z: 4.8, d: ['L', 'R'].map(function (s) { var a = G.legs[s].ankle, sg = s === 'L' ? -1 : 1; return rp([[a[0] + 1 * sg, a[1] + 2], [a[0] + 9 * sg, a[1] + 3.2], [a[0] + 8.4 * sg, a[1] + 8], [a[0] + 0.6 * sg, a[1] + 7.2]], 1); }).join(' '), fill: '#d6d6d6', stroke2: '#8a8a8a', reveal: true });
      else det.push({ z: 4.3, d: ['L', 'R'].map(function (s) { var a = G.legs[s].ankle, sg = s === 'L' ? -1 : 1; return 'M' + f(a[0] + sg * 1) + ',' + f(a[1] + 1) + ' L' + f(a[0] + sg * 7) + ',' + f(a[1] + 3) + ' M' + f(a[0] + sg * 0.6) + ',' + f(a[1] + 4) + ' L' + f(a[0] + sg * 7.4) + ',' + f(a[1] + 6); }).join(' '), stroke: '#e9e2cf', w: 0.9, reveal: true });
      return { regions: regs, details: det };
    },
    high: function (G, top, opt) {
      var tb = top || 0.78, regs = [], laces = [];
      ['L', 'R'].forEach(function (s) {
        var leg = G.legs[s], c = cut(leg.P, leg.W, tb, 1, 1.4), sg = s === 'L' ? -1 : 1;
        regs.push(R('shoe', tube(c.P, c.W) + ' ' + rp(footPts(leg.ankle, sg)), 4, leg.ankle[0] + sg * 1, leg.ankle[1] - 3, { folds: [across(leg.P, leg.W, 0.94, 1.1)] }));
        for (var t = tb + 0.03; t < 0.985; t += 0.035) {
          var a = at(leg.P, leg.W, t), n = perp(a.d);
          laces.push(line([add(a.p, mul(n, 3)), add(sub(a.p, mul(n, 3)), mul(a.d, 2.2))]));
        }
      });
      var det = [{ z: 4.2, d: soles(G), fill: '#1f1a18', op: 0.85 }];
      if (opt === 'jungle') {
        var cv = [];
        ['L', 'R'].forEach(function (s) { var leg = G.legs[s], c = cut(leg.P, leg.W, tb + 0.02, 0.96, 1.6); cv.push(tube(c.P, c.W)); });
        det.push({ z: 4.3, d: cv.join(' '), fill: '#5b6a3c' });
        det.push({ z: 4.35, d: cv.join(' '), fill: 'none', stroke: LINE, w: 1, op: 0.6 });
      }
      if (opt === 'buckle') {
        var bk = [], bm = [];
        ['L', 'R'].forEach(function (s) {
          var leg = G.legs[s];
          [tb + 0.05, tb + 0.13].forEach(function (t) {
            var a = at(leg.P, leg.W, t), n = perp(a.d);
            bk.push(line([add(a.p, mul(n, a.w + 1.6)), sub(a.p, mul(n, a.w + 1.6))]));
            var q = add(a.p, mul(n, (s === 'L' ? -1 : 1) * 4));
            bm.push(rp([[q[0] - 2.2, q[1] - 2.2], [q[0] + 2.2, q[1] - 2.2], [q[0] + 2.2, q[1] + 2.2], [q[0] - 2.2, q[1] + 2.2]], 0.6));
          });
        });
        det.push({ z: 4.5, d: bk.join(' '), stroke: '#3a2a1c', w: 2.4 });
        det.push({ z: 4.6, d: bm.join(' '), fill: '#c4c4c4', reveal: true });
      } else {
        det.push({ z: 4.5, d: laces.join(' '), stroke: '#e9e2cf', w: 0.9, reveal: true, op: 0.9 });
      }
      return { regions: regs, details: det };
    },
    none: function () { return { regions: [], details: [] }; }
  };

  // ================= teçhizat =================
  function strap(a, b, w) { return tube([a, b], [w, w]); }
  function suspenders(a1, b1, w) {
    return [R('susp', strap(a1, b1, w), 8.1, lerp(a1, b1, 0.35)[0], lerp(a1, b1, 0.35)[1]), R('susp', strap(mirP(a1), mirP(b1), w), 8.1, 400 - lerp(a1, b1, 0.35)[0], lerp(a1, b1, 0.35)[1])];
  }
  function beltBand(y0, y1, lx) { return R('belt', rp([[169, y0, 1], [231, y0, 1], [231, y1, 1], [169, y1, 1]]), 8, lx || 222, (y0 + y1) / 2); }
  function pouchRow(y0, y1, cols, z) {
    return cols.map(function (c) { return R('pouch', rp([[c[0], y0, 2], [c[1], y0, 2], [c[1], y1, 2.5], [c[0], y1, 2.5]]), z || 9.2, (c[0] + c[1]) / 2, (y0 + y1) / 2 + 3, { folds: [line([[c[0], y0 + 6], [c[1], y0 + 6]])] }); });
  }
  var GEAR = {
    crossbelts: function (G, opt) {
      var regs = [R('belt', strap([183, 166], [226, 252], 3.8), 8, 216, 232), R('belt', strap([217, 166], [174, 252], 3.8), 8.05, 213, 178)], det = [];
      det.push({ z: 8.2, d: el(200, 211.6, 4.6, 3.8), fill: '#d6d6d6', stroke2: '#7a7a7a', reveal: true });
      if (opt === 'full' || opt === 'box') {
        regs.push(R('box', rp([[160, 246, 3], [184, 244, 3], [185, 266, 3], [161, 268, 3]]), 8.5, 172, 257, { folds: ['M161,252 L184,250'] }));
        det.push({ z: 8.6, d: 'M163,252 L182,250.5', stroke: 'rgba(255,255,255,.25)', w: 1 });
      }
      if (opt === 'full') {
        regs.push(R('canteen', el(231, 271, 10.5, 9.5), 8.6, 231, 271, { folds: ['M221.6,271 Q231,267 240.4,271', 'M222,275 Q231,279 240,275'] }));
        det.push({ z: 7.8, d: 'M188,168 L231,261', stroke: '#6b4a2a', w: 2.2 });
        det.push({ z: 8.7, d: el(231, 261.6, 2, 1.6), fill: '#6b4a2a' });
      }
      if (opt === 'box') det.push({ z: 8.3, d: el(200, 211.6, 6.4, 6.4), fill: '#d6ad45', stroke2: '#7a5f1f', reveal: true });
      return { regions: regs, details: det };
    },
    waistbelt: function () {
      return {
        regions: [beltBand(238, 248.6, 220)],
        details: [{ z: 8.2, d: el(200, 243.3, 7.6, 5.4), fill: '#d6ad45', reveal: true }, { z: 8.3, d: 'M195.4,245.4 l0,-4 q0,-1.6 1.6,-1.6 m2,0 l0,4 q0,1.6 1.6,1.6 l1.6,0 l0,-5.6 m2.4,5.6 q2,0.4 2.4,-1.4 q-0.4,-1.2 -2.4,-1.4 q-2,-0.2 -1.6,-1.4 q0.4,-1.4 2.4,-1', stroke: '#8a6b1d', w: 0.9, reveal: true }]
      };
    },
    millsbelt: function () {
      var loops = []; for (var x = 174; x < 228; x += 5.4) loops.push('M' + f(x) + ',234.6 L' + f(x) + ',251.4');
      return {
        regions: [R('belt', rp([[170, 233, 1], [230, 233, 1], [230, 252, 1], [170, 252, 1]]), 8, 218, 242.5)],
        details: [{ z: 8.2, d: loops.join(' '), stroke: LINE, w: 0.7, op: 0.6 }, { z: 8.3, d: rp([[196, 236], [204, 236], [204, 249], [196, 249]], 1), fill: '#b8b8b8', reveal: true }]
      };
    },
    webbelt: function (G, opt) {
      var regs = [beltBand(238, 250, 200)].concat(pouchRow(239.6, 252.6, [[172, 186], [214, 228]], 8.3));
      if (opt === 'susp') regs = regs.concat(suspenders([184, 166], [189, 240], 3.2));
      var cdet = [];
      if (opt === 'canteen') { // sol kalçada kumaş kaplı matara ve askısı
        regs.push(R('canteen', el(169, 268, 10, 9.6), 8.6, 169, 268, { folds: ['M160,268 Q169,264 178,268', 'M160.4,272 Q169,276 177.6,272'] }));
        cdet.push({ z: 7.8, d: 'M214,166 L171,258', stroke: '#8a6b45', w: 2.2 });
        cdet.push({ z: 8.7, d: el(169, 258.4, 2.2, 1.6), fill: '#6b4a2a' });
      }
      return {
        regions: regs,
        details: [{ z: 8.4, d: rp([[195, 239], [205, 239], [205, 249], [195, 249]], 1), fill: '#9a9a8a', reveal: true }, { z: 8.4, d: el(179, 245.6, 1, 1) + ' ' + el(221, 245.6, 1, 1), fill: '#2a2a2a' }].concat(cdet)
      };
    },
    lbe: function () {
      return {
        regions: [beltBand(238, 250, 222)].concat(suspenders([183, 166], [186, 240], 4)).concat(pouchRow(250, 264, [[171, 186], [214, 229]], 8.3)),
        details: [
          { z: 8.4, d: rp([[195, 239], [205, 239], [205, 249], [195, 249]], 1), fill: '#2e2e2a', reveal: true },
          { z: 8.4, d: rp([[180, 190], [190, 190], [190, 196], [180, 196]], 1) + ' ' + rp([[210, 190], [220, 190], [220, 196], [210, 196]], 1), fill: '#2e2e2a', reveal: true }
        ]
      };
    },
    platecarrier: function () {
      var molle = []; for (var y = 213; y < 245; y += 5.6) molle.push('M175,' + f(y) + ' L225,' + f(y));
      return {
        regions: [R('vest', rp([[173, 171, 4], [227, 171, 4], [229, 247, 3], [171, 247, 3]]) + ' ' + pair([[176, 162, 2], [189, 162, 2], [189, 174, 1], [176, 174, 1]]), 9, 210, 198, { folds: ['M177,206 L223,206'] })]
          .concat(pouchRow(220, 245, [[177, 191], [193, 207], [209, 223]], 9.25)),
        details: [
          { z: 9.2, d: molle.join(' '), stroke: LINE, w: 0.7, op: 0.5 },
          { z: 9.3, d: rp([[185, 181, 1], [215, 181, 1], [215, 189, 1], [185, 189, 1]]), fill: '#6b5a3e', reveal: true },
          { z: 9.4, d: 'M188,185 L212,185', stroke: '#e9e2cf', w: 1, reveal: true }
        ]
      };
    },
    iotv: function (G) {
      var regs = [
        R('vest', rp([[171, 168, 6], [229, 168, 6], [232, 252, 4], [168, 252, 4]]), 9, 218, 200, { folds: ['M175,210 L225,210'] }),
        R('vcollar', rp([[182, 157, 3], [218, 157, 3], [220, 172, 2], [180, 172, 2]]), 9.1, 208, 164),
        R('pouch', rp([[188, 252, 2], [212, 252, 2], [209, 270, 4], [191, 270, 4]]), 9.05, 200, 261)
      ].concat(pouchRow(222, 246, [[175, 189], [193, 207], [211, 225]], 9.25));
      ['L', 'R'].forEach(function (s) {
        var k = G.legs[s].P[1];
        regs.push(R('pad', rp([[k[0] - 10, k[1] - 9, 4], [k[0] + 10, k[1] - 9, 4], [k[0] + 10, k[1] + 9, 5], [k[0] - 10, k[1] + 9, 5]]), 2.8, k[0], k[1], { folds: [line([[k[0] - 9, k[1] - 2], [k[0] + 9, k[1] - 2]])] }));
      });
      var molle = []; for (var y = 196; y < 220; y += 5.6) molle.push('M176,' + f(y) + ' L224,' + f(y));
      return { regions: regs, details: [{ z: 9.2, d: molle.join(' '), stroke: LINE, w: 0.7, op: 0.45 }] };
    },
    none: function () { return { regions: [], details: [] }; }
  };

  // ================= İngiliz Ordusu parçaları (önceki sürümden; Türk sürümünde de kullanılabilir) =================
  // Mevcut parçalara dokunulmadan eklenmiştir.
  function elR(cx, cy, rx, ry) { // ters yönlü elips: halka (delik) çizmek için
    var k = 0.5523;
    return 'M' + f(cx - rx) + ',' + f(cy) +
      ' C' + f(cx - rx) + ',' + f(cy + ry * k) + ' ' + f(cx - rx * k) + ',' + f(cy + ry) + ' ' + f(cx) + ',' + f(cy + ry) +
      ' C' + f(cx + rx * k) + ',' + f(cy + ry) + ' ' + f(cx + rx) + ',' + f(cy + ry * k) + ' ' + f(cx + rx) + ',' + f(cy) +
      ' C' + f(cx + rx) + ',' + f(cy - ry * k) + ' ' + f(cx + rx * k) + ',' + f(cy - ry) + ' ' + f(cx) + ',' + f(cy - ry) +
      ' C' + f(cx - rx * k) + ',' + f(cy - ry) + ' ' + f(cx - rx) + ',' + f(cy - ry * k) + ' ' + f(cx - rx) + ',' + f(cy) + ' Z';
  }
  var BRASS = '#d6ad45', BRASS_D = '#8a6b1d';

  // ---- şapkalar ----
  HATS.mitre = function () { // 1704 grenadiyer bez şapkası
    return {
      regions: [
        R('hat', 'M179,119 L180.6,93 Q183.4,71 199.6,56.6 Q216.4,70 219.6,93 L221,119 Z', 20, 207, 82, {
          hi: ['M184.6,94 Q187.6,75 198.4,62 L199,71 Q191.4,80 189.6,96 Z'], folds: ['M185,99 Q200,95 215,99'] }),
        R('band', rp([[176.6, 111.6, 2], [223.4, 111.6, 2], [224, 121.4, 1.5], [176, 121.4, 1.5]]), 20.4, 216, 116.5),
        R('flap', rp([[185.4, 100.4, 3], [214.6, 100.4, 3], [216.6, 113.4, 1.5], [183.4, 113.4, 1.5]]), 20.6, 191, 107)
      ],
      details: [
        { z: 21, d: 'M190.6,89 L192.6,79.6 L196.4,84.6 L200,77 L203.6,84.6 L207.4,79.6 L209.4,89 Z', fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 21.1, d: el(192.6, 79, 1.3, 1.3) + ' ' + el(200, 76.4, 1.4, 1.4) + ' ' + el(207.4, 79, 1.3, 1.3), fill: '#f4efe3', reveal: true },
        { z: 21, d: 'M188,104.4 Q200,109 212,104.4', stroke: '#f4efe3', w: 1.4, reveal: true },
        { z: 21.2, d: el(199.6, 55.4, 4.4, 4.2), fill: '#f4efe3', stroke2: '#b9b2a0', reveal: true }
      ]
    };
  };
  HATS.belgic = function () { // 1812 "Belgic" shako, yüksek sahte ön yüzlü
    var d = 'M181.4,120 L181.4,97 Q178.6,87 177,79.6 Q200,71 223,79.6 Q221.4,87 218.6,97 L218.6,120 Z';
    return {
      regions: [
        R('plume', el(226.6, 86, 4.6, 10.4), 19.8, 233, 82, { folds: ['M224,80 Q227,86 225,93'] }),
        R('hat', d, 20, 192, 86, { hi: ['M182.6,82 Q190,77 197,76 L195,92 L184,94 Z'], folds: ['M182,113 Q200,116 218,113'] }),
        R('visor', 'M176.5,118 Q200,127 223.5,118 L221.5,124 Q200,132 178.5,124 Z', 20.5, 186, 123)
      ],
      details: [
        { z: 22, d: rp([[193, 108, 1], [193, 95, 1], [200, 89, 2], [207, 95, 1], [207, 108, 1]]), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 22.1, d: el(200, 99.6, 3.4, 3.4), fill: 'none', stroke: BRASS_D, w: 1, reveal: true },
        { z: 22, d: 'M182,106 Q191,115 200,111 Q209,115 218,106 M218,106 q4,5 1,10 l-2,0 l1.5,5', stroke: '#f4efe3', w: 1.5, reveal: true },
        { z: 22, d: el(220.6, 96, 3.6, 3.6), fill: '#1d1d22', stroke2: '#55555f' },
        { z: 22.1, d: el(220.6, 96, 1.4, 1.4), fill: BRASS, reveal: true }
      ]
    };
  };
  HATS.balaclava = function () { // Kırım örgü başlığı: yüz açıklığı olan halka
    var outer = rp([[170.6, 128, 8], [176.6, 104, 14], [200, 93.6, 18], [223.4, 104, 14], [229.4, 128, 8], [226.4, 158, 6], [214, 171, 4], [186, 171, 4], [173.6, 158, 6]]);
    var ribs = [], x;
    for (x = 184; x <= 216; x += 4) ribs.push('M' + f(x) + ',159.5 L' + f(x) + ',169');
    return {
      regions: [R('hat', outer + ' ' + elR(200, 135, 18, 20.6), 20, 224, 112, {
        hi: ['M178,108 Q186,98 198,96 L198,101 Q187,103 181,112 Z'],
        folds: ['M181,115 Q200,105 219,115', 'M176,150 Q178,158 184,163', 'M224,150 Q222,158 216,163'].concat(ribs)
      })],
      details: []
    };
  };
  HATS.pith = function (G, opt) { // Dış görev (Foreign Service) kaskı
    var dome = 'M177,108 Q176.4,86 200,79.6 Q223.6,86 223,108 Z';
    var brim = 'M164.6,113 Q168.6,103 179,105 L221,105 Q231.4,103 235.4,113 Q229,121.4 200,117.4 Q171,121.4 164.6,113 Z';
    var det = [{ z: 21, d: 'M168,114.6 Q200,122 232,114.6', stroke: 'rgba(0,0,0,.28)', w: 1.1 }];
    if (opt === 'spike') det.push({ z: 21.2, d: rp([[198, 80.6, .6], [202, 80.6, .6], [201.4, 74, .6], [198.6, 74, .6]]) + ' ' + el(200, 72.6, 2.6, 2.6), fill: BRASS, stroke2: BRASS_D, reveal: true });
    return {
      regions: [
        R('visor', brim, 19.8, 172, 112.6),
        R('hat', dome, 20, 212, 90, { hi: ['M182,100 Q185,88 197,83 L196,92 Q188,95 186,104 Z'], folds: ['M188,84 Q190,96 189,104', 'M212,84 Q210,96 211,104'] }),
        R('band', rp([[177, 97.4, 1.5], [223, 97.4, 1.5], [223.2, 105.4, 1], [176.8, 105.4, 1]]), 20.3, 200, 101.4, { folds: ['M178,100.6 L222,100.6', 'M178,103 L222,103'] })
      ],
      details: det
    };
  };
  HATS.sdcap = function () { // 1905 yumuşak hizmet kepi + güneşlik ense örtüsü
    return {
      regions: [
        R('flap', 'M178,110 L222,110 Q226,130 228.6,151 Q214,157 200,157 Q186,157 171.4,151 Q174,130 178,110 Z', 0.6, 230, 146, { folds: ['M175,134 Q174,143 173.6,150', 'M225,134 Q226,143 226.4,150'] }),
        R('hat', el(200, 99, 27.6, 7.4) + ' M180,119 L220,119 L224.6,100 L175.4,100 Z', 20, 216, 100, { hi: ['M180,96 Q188,93 197,92.6 L196,97 Z'], folds: ['M180,108 L220,108'] }),
        R('visor', 'M175.5,117.6 Q200,128 224.5,117.6 L222.5,124 Q200,133 177.5,124 Z', 20.5, 186, 123)
      ],
      details: [
        { z: 21, d: 'M179.6,115.6 L220.4,115.6', stroke: 'rgba(0,0,0,.35)', w: 1.6 },
        { z: 21.2, d: 'M194,104 q6,-6 12,0 q-1,6 -6,8 q-5,-2 -6,-8 Z', fill: BRASS, stroke2: BRASS_D, reveal: true }
      ]
    };
  };
  HATS.coldcap = function () { // Kore: kulaklıklı soğuk hava şapkası
    var flapL = [[171.4, 111, 3], [184.6, 111, 3], [185.4, 146, 6], [171.6, 143, 7]];
    var fur = ['M173,118 q2,-2 4,0 q2,-2 4,0 q2,-2 4,0', 'M173,128 q2,-2 4,0 q2,-2 4,0 q2,-2 4,0', 'M173,138 q2,-2 4,0 q2,-2 4,0 q2,-2 4,0'];
    return {
      regions: [
        R('hat', 'M178,116 Q176.4,93 200,88.6 Q223.6,93 222,116 Z', 20, 208, 98, { hi: ['M183,104 Q186,94 197,91.4 L196,99 Q189,100 186,108 Z'], folds: ['M200,89.6 L200,112'] }),
        R('flap', rp(flapL), 20.2, 177.6, 136, { folds: fur }),
        R('flap', rp(flapL.map(mirP)), 20.2, 222.4, 136, { folds: fur.map(function (s) { return s.replace(/M173/, 'M215'); }) }),
        R('visor', 'M175.5,115 Q200,126 224.5,115 L222.5,121.6 Q200,131 177.5,121.6 Z', 20.5, 200, 124)
      ],
      details: [{ z: 21, d: 'M180,112.6 L220,112.6', stroke: 'rgba(0,0,0,.3)', w: 1.4 }]
    };
  };
  HATS.mk3 = function () { // 1944 Mk III "kaplumbağa" kask
    var d = 'M171,129 Q167.6,91.6 200,85.6 Q232.4,91.6 229,129 L234.4,133.4 Q226,124 200,117 Q174,124 165.6,133.4 Z';
    return {
      regions: [R('hat', d, 20, 211, 101, { hi: ['M180,104 Q186,93 199,89.6 L198,98 Q189,100 184,110 Z'], folds: ['M174,124 Q200,112 226,124'] })],
      details: [{ z: 21, d: 'M176,126 Q180,148 195,154 M224,126 Q220,148 205,154', stroke: '#4a4a30', w: 1.8 }]
    };
  };
  HATS.beret = function () { // Kraliyet Deniz Piyadesi yeşil bere (sağ kulağın üstüne çekilir)
    return {
      regions: [
        R('hat', 'M222.4,112.6 Q225,92 204,88.6 Q175,85.6 162.6,103.4 Q158.6,114 171,116 L222.4,116 Z', 20, 180, 99, { hi: ['M172,98 Q184,90 199,90 L197,96 Q184,96 176,102 Z'], folds: ['M166,107 Q178,104 188,110', 'M206,92 Q214,97 218,106'] }),
        R('band', rp([[176.6, 112, 1.6], [223.4, 112, 1.6], [223.4, 119, 1.6], [176.6, 119, 1.6]]), 20.4, 212, 115.6)
      ],
      details: [
        { z: 21, d: el(211.6, 103.6, 4.4, 4.4), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 21.1, d: 'M207.6,104 L215.6,104 M211.6,99.6 L211.6,107.6 M205.6,98.6 Q203.4,105 207,109 M217.6,98.6 Q219.8,105 216.2,109', stroke: '#8a6b1d', w: 0.9, reveal: true }
      ]
    };
  };

  // ---- ceketler ----
  JACKETS.coat1704 = function (G) { // Marlborough dönemi uzun ceket, büyük kol kapakları
    var left = [[188, 163, 4], [171, 172, 9], [169, 199, 2], [170.6, 248, 3], [165, 306, 3], [200.6, 309, 3], [200.6, 214, 1], [192, 168, 2]];
    var pk = [[171, 257, 2], [192, 256, 2], [192, 265, 2], [171.6, 266, 2]];
    return {
      regions: [
        R('coat', rp(left), 6, 178, 230, { folds: ['M173,206 Q178,214 184,220', 'M170,270 Q174,286 172,302', 'M188,276 Q190,290 188,304'] }),
        R('coat', rp(left.map(mirP)), 6, 222, 230, { folds: ['M227,206 Q222,214 216,220', 'M230,270 Q226,286 228,302', 'M212,276 Q210,290 212,304'] }),
        R('pocket', rp(pk), 6.4, 181, 261), R('pocket', rp(pk.map(mirP)), 6.4, 219, 261),
        R('tie', rp([[190.6, 158, 2], [209.4, 158, 2], [207, 170, 2], [193, 170, 2]]) + ' ' + rp([[195.4, 168, 1], [204.6, 168, 1], [206, 186, 3], [194, 186, 3]]), 6.6, 200, 176, { folds: ['M200,170 L200,184'] }),
        sleeves(G), cuffs(G, 'cuff', 0.64, 3.2)
      ],
      details: [
        { z: 6.7, d: [192, 203, 214, 225, 236, 247, 258, 269, 280, 291].map(function (y) { return el(203.6, y, 1.6, 1.6); }).join(' '), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 6.7, d: [176, 181.6, 187.2].map(function (x) { return el(x, 262, 1.2, 1.2) + ' ' + el(400 - x, 262, 1.2, 1.2); }).join(' '), fill: BRASS, reveal: true },
        seam(6.8, 'M200.6,186 L200.6,308', { op: 0.45 })
      ]
    };
  };
  JACKETS.coatee1815 = function (G) { // Waterloo: kısa ceket (coatee), göğüste beyaz şerit ilikler
    var tail = [[171, 238, 2], [183, 240, 2], [182, 278, 3], [172.6, 276, 3]];
    var lace = [];
    [176, 187, 198, 209, 220, 231].forEach(function (y) { lace.push('M186.6,' + y + ' L197.4,' + y + ' M202.6,' + y + ' L213.4,' + y); });
    return {
      regions: [
        R('tail', rp(tail), 5.8, 177, 266), R('tail', rp(tail.map(mirP)), 5.8, 223, 266),
        R('coat', torso(244), 6, 178, 222, { folds: TORSO_FOLDS.concat(['M200,170 L200,244']) }),
        R('collar', standCollar(), 6.3, 192, 162),
        sleeves(G), cuffs(G, 'cuff', 0.8, 1.2)
      ],
      details: [
        { z: 6.6, d: lace.join(' '), stroke: '#f4efe3', w: 2.6, reveal: true },
        { z: 6.7, d: [176, 187, 198, 209, 220, 231].map(function (y) { return el(186.6, y, 1.4, 1.4) + ' ' + el(213.4, y, 1.4, 1.4); }).join(' '), fill: '#e6e6e6', stroke2: '#9a9a9a', reveal: true },
        { z: 6.6, d: 'M172.6,250 L181,250 M219,250 L227.4,250', stroke: '#f4efe3', w: 1.6, reveal: true },
        { z: 6.5, d: rp([[173, 172, 1], [185, 166, 1], [186.4, 170.6, 1], [174.4, 176.6, 1]]) + ' ' + rp([[227, 172, 1], [215, 166, 1], [213.6, 170.6, 1], [225.6, 176.6, 1]]), fill: '#f4efe3', op: 0.9, reveal: true }
      ]
    };
  };
  JACKETS.greatcoat1854 = function (G) { // Kırım: uzun gri kaput, çift sıra düğme
    var body = rp([[187, 163, 5], [213, 163, 5], [229, 172, 9], [231, 199, 2], [232.6, 250, 2], [241, 318, 4], [159, 318, 4], [167.4, 250, 2], [169, 199, 2], [171, 172, 9]]);
    var btn = [];
    [184, 200, 216, 232, 248].forEach(function (y) { btn.push(el(190.6, y, 1.9, 1.9), el(209.4, y, 1.9, 1.9)); });
    return {
      regions: [
        R('coat', body, 6, 178, 236, { folds: TORSO_FOLDS.concat(['M176,262 Q172,290 168,314', 'M224,262 Q228,290 232,314', 'M196,270 Q194,294 196,316']) }),
        fallingCollars(),
        sleeves(G), cuffs(G, 'cuff', 0.78, 1.6)
      ],
      details: [
        seam(6.8, 'M206,174 L206,318', { op: 0.5 }),
        seam(6.8, 'M168,262 Q200,268 232,262', { op: 0.3 }),
        { z: 6.9, d: btn.join(' '), fill: BRASS, stroke2: BRASS_D, reveal: true }
      ]
    };
  };
  JACKETS.frock1879 = function (G) { // Zulu Savaşı: kırmızı serj "frock"
    return {
      regions: [
        R('coat', torso(262, 1), 6, 180, 222, { folds: TORSO_FOLDS.concat(['M182,248 Q185,256 183,262', 'M218,248 Q215,256 217,262']) }),
        R('collar', standCollar(), 6.3, 192, 162),
        sleeves(G), cuffs(G, 'cuff', 0.83, 0.9)
      ],
      details: [
        seam(6.8, 'M200,169 L200,262', { op: 0.4 }),
        { z: 6.9, d: [180, 196, 212, 228, 244].map(function (y) { return el(203, y, 1.9, 1.9); }).join(' '), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 6.6, d: rp([[173.6, 171, 1], [186, 165.6, 1], [187, 170, 1], [175, 175.6, 1]]) + ' ' + rp([[226.4, 171, 1], [214, 165.6, 1], [213, 170, 1], [225, 175.6, 1]]), fill: 'rgba(0,0,0,.12)' }
      ]
    };
  };
  JACKETS.frock1899 = function (G) { // Boer Savaşı: haki frock, iki göğüs cebi
    return {
      regions: [
        R('coat', torso(262, 2), 6, 180, 230, { folds: TORSO_FOLDS }),
        R('collar', standCollar(), 6.3, 192, 162),
        pockets([[176.6, 182, 1.6], [195, 182, 1.6], [195, 203, 1.6], [176.6, 203, 1.6]], 0.34),
        sleeves(G)
      ],
      details: [
        seam(6.8, 'M200,169 L200,262', { op: 0.4 }),
        { z: 6.9, d: [178, 194, 210, 226, 242].map(function (y) { return el(203, y, 1.8, 1.8); }).join(' ') + ' ' + el(185.8, 189, 1.3, 1.3) + ' ' + el(214.2, 189, 1.3, 1.3), fill: '#9c7f3e', reveal: true },
        seam(6.9, 'M185.8,186 L185.8,203 M214.2,186 L214.2,203', { op: 0.35 })
      ]
    };
  };
  JACKETS.shirt1915 = function (G) { // Gelibolu: flanel gömlek, kollar sıvanmış
    var w = [8.8, 7.5, 6.9], regs = [R('coat', torso(252, 1), 6, 180, 226, { folds: TORSO_FOLDS.concat(['M186,238 Q188,244 185,250', 'M214,238 Q212,244 215,250']) })], det = [];
    ['L', 'R'].forEach(function (s) {
      var a = G.arms[s], beh = a.spec.behind, up = cut(a.P, w, 0, 0.5, 0.5), roll = cut(a.P, w, 0.45, 0.57, 1.8), fore = cut(a.P, w, 0.53, 1, -0.7);
      var m1 = at(a.P, w, 0.25).p, m2 = at(a.P, w, 0.51).p;
      regs.push(R('sleeve', tube(up.P, up.W, { startRound: true }), beh ? 4.9 : 21, m1[0], m1[1], { folds: [curve(add(m1, [-4, -4]), add(m1, [0, 2]), add(m1, [5, 4]))] }));
      regs.push(R('cuff', tube(roll.P, roll.W), beh ? 4.95 : 21.5, m2[0], m2[1], { folds: [across(a.P, w, 0.51, 1.2)] }));
      det.push({ z: beh ? 4.85 : 20.9, d: tube(fore.P, fore.W, { endRound: true }), skin: true });
    });
    regs.push(R('collar', rp([[188, 157.6, 2], [212, 157.6, 2], [212.6, 165, 1], [187.4, 165, 1]]), 6.3, 192, 161));
    det.push(seam(6.8, 'M200,166 L200,200', { op: 0.5 }));
    det.push({ z: 6.9, d: [172, 184, 196].map(function (y) { return el(202.6, y, 1.5, 1.5); }).join(' '), fill: '#e8e2d2', stroke2: '#8a8473', reveal: true });
    return { regions: regs, details: det };
  };
  JACKETS.sd1902 = function (G) { // 1902 Hizmet Üniforması (Somme)
    return {
      regions: [
        R('coat', torso(276, 3), 6, 182, 226, { folds: TORSO_FOLDS }),
        fallingCollars(),
        pockets([[176.6, 184, 1.6], [195, 184, 1.6], [195, 205, 1.6], [176.6, 205, 1.6]], 0.3), pockets([[173.6, 254, 1.6], [195.4, 254, 1.6], [195.4, 274, 1.6], [173.6, 274, 1.6]], 0.36),
        R('patch', rp([[174, 171, 2], [187, 166, 2], [189, 174, 2], [177, 180, 2]]), 6.35, 181, 173), R('patch', rp([[226, 171, 2], [213, 166, 2], [211, 174, 2], [223, 180, 2]]), 6.35, 219, 173),
        sleeves(G)
      ],
      details: [
        seam(6.8, 'M200,172 L200,276', { op: 0.45 }),
        seam(6.9, 'M185.8,191 L185.8,205 M214.2,191 L214.2,205', { op: 0.35 }),
        { z: 6.95, d: [182, 200, 218, 236, 254].map(function (y) { return el(203, y, 1.8, 1.8); }).join(' ') + ' ' + el(185.8, 188.6, 1.3, 1.3) + ' ' + el(214.2, 188.6, 1.3, 1.3) + ' ' + el(184.6, 258, 1.3, 1.3) + ' ' + el(215.4, 258, 1.3, 1.3), fill: '#a07f3a', reveal: true }
      ]
    };
  };
  JACKETS.bd1937 = function (G) { // 1937 savaş üniforması (battledress) bluzu
    return {
      regions: [
        R('coat', torso(252, 1), 6, 180, 224, { folds: TORSO_FOLDS }),
        fallingCollars(),
        pockets([[176.6, 178, 1.6], [195, 178, 1.6], [195, 198, 2], [176.6, 198, 2]], 0.32),
        sleeves(G)
      ],
      details: [
        seam(6.8, 'M200,172 L200,252', { op: 0.4 }),
        seam(6.9, 'M185.8,184 L185.8,198 M214.2,184 L214.2,198', { op: 0.4 }),
        seam(6.8, 'M170,242 L230,242', { op: 0.3 }),
        sleeveDetail(G, 'L', 0.2, function (p, d, n) { var u = n[0] < 0 ? mul(n, -1) : n; return { z: 21.6, d: rp([add(add(p, mul(u, -5)), mul(d, -3)), add(add(p, mul(u, 5)), mul(d, -3)), add(add(p, mul(u, 5)), mul(d, 3)), add(add(p, mul(u, -5)), mul(d, 3))].map(function (q) { return [q[0], q[1], 0.6]; })), fill: '#b33a3a', stroke2: LINE, reveal: true }; }),
        sleeveDetail(G, 'R', 0.2, function (p, d, n) { var u = n[0] < 0 ? mul(n, -1) : n; return { z: 21.6, d: rp([add(add(p, mul(u, -5)), mul(d, -3)), add(add(p, mul(u, 5)), mul(d, -3)), add(add(p, mul(u, 5)), mul(d, 3)), add(add(p, mul(u, -5)), mul(d, 3))].map(function (q) { return [q[0], q[1], 0.6]; })), fill: '#b33a3a', stroke2: LINE, reveal: true }; })
      ]
    };
  };
  JACKETS.smock = function (G, opt) { // rüzgârlık önlük (smock): Kore 1951 / Falkland 1982
    var regs = [
      R('coat', torso(280, 3), 6, 182, 224, { folds: TORSO_FOLDS.concat(['M180,268 Q183,274 181,280', 'M220,268 Q217,274 219,280']) }),
      fallingCollars(),
      pockets([[176, 184, 1.6], [195, 181, 1.6], [196, 204, 1.6], [177, 206, 1.6]], 0.3), pockets([[173, 252, 1.6], [196, 252, 1.6], [196, 276, 1.6], [173, 276, 1.6]], 0.3),
      sleeves(G)
    ];
    if (opt === 'hood') regs.push(R('hood', 'M170,152 Q166,112 200,104.6 Q234,112 230,152 Q224,170 200,171 Q176,170 170,152 Z', 0.6, 234, 142, { folds: ['M174,120 Q170,140 174,158', 'M226,120 Q230,140 226,158'] }));
    return {
      regions: regs,
      details: [
        seam(6.8, 'M200,172 L200,280', { w: 1.4, op: 0.55 }),
        seam(6.9, 'M171,240 Q200,246 229,240', { op: 0.35 }),
        { z: 6.95, d: [190, 214, 236, 262].map(function (y) { return el(203.6, y, 1.6, 1.6); }).join(' '), fill: '#3a3a26', reveal: true }
      ]
    };
  };
  JACKETS.dpm1991 = function (G) { // Körfez: çöl DPM ceket + jerboa (çöl faresi) arması
    var j = JACKETS.dbdu1991(G);
    j.details.push(sleeveDetail(G, 'R', 0.26, function (p, d, n) {
      var u = n[0] < 0 ? mul(n, -1) : n;
      function P(x, y) { return add(add(p, mul(u, x)), mul(d, y)); }
      var box = rp([P(-6, -5), P(6, -5), P(6, 5), P(-6, 5)].map(function (q) { return [q[0], q[1], 0.8]; }));
      var body = el(P(0.5, 0.6)[0], P(0.5, 0.6)[1], 2.6, 1.8);
      var head = el(P(3.6, -0.8)[0], P(3.6, -0.8)[1], 1.3, 1.1);
      var tail = line([P(-2, 0.8), P(-4.6, -1.6), P(-5.2, -3.6)]);
      var leg = line([P(-0.6, 1.8), P(0.6, 4.2), P(2.2, 4.2)]);
      return { z: 21.6, composite: [
        { d: box, fill: '#1f2420' },
        { d: body + ' ' + head, fill: '#4f9a4a' },
        { d: tail + ' ' + leg, stroke: '#4f9a4a', w: 1 },
        { d: box, fill: 'none', stroke: LINE, w: 0.9 }
      ], reveal: true };
    }));
    return j;
  };
  JACKETS.mtp2010 = function (G) { // MTP (Multi-Terrain Pattern) ceket
    return {
      regions: [
        R('coat', torso(272, 2), 6, 182, 258, { folds: TORSO_FOLDS }),
        R('collar', rp([[185, 155, 2], [215, 155, 2], [216, 168, 2], [184, 168, 2]]), 6.3, 192, 161),
        sleeves(G), armPocket(G, 'L', 0.3, 6.4, 7.6), armPocket(G, 'R', 0.3, 6.4, 7.6)
      ],
      details: [seam(7, 'M200,168 L200,272', { w: 1.3 })]
    };
  };

  // ---- pantolonlar ----
  TROUSERS.stockings = function (G) { // 1704: dizde biten pantolon + uzun çorap
    var regs = [], det = [];
    ['L', 'R'].forEach(function (s) {
      regs.push(legRegion(G, s, 0, 0.58, 0.2, 'trousers', 2, { folds: legFolds(G.legs[s], 0, 0.58) }));
      regs.push(legRegion(G, s, 0.54, 0.985, -0.5, 'gaiter', 1.9, { folds: [across(G.legs[s].P, G.legs[s].W, 0.8, 0.9)] }));
      det.push(across(G.legs[s].P, G.legs[s].W, 0.585, 1.15));
    });
    return { regions: regs, details: [{ z: 2.2, d: det.join(' '), stroke: '#7a2c2c', w: 2.6, reveal: true }] };
  };
  TROUSERS.shorts = function (G) { // 1915: kesilmiş şort + dizler + dolak
    var regs = [], det = [], wr = [];
    ['L', 'R'].forEach(function (s) {
      var leg = G.legs[s], sx = s === 'L' ? -1 : 1, k = cut(leg.P, leg.W, 0.34, 0.6, -0.6);
      regs.push(legRegion(G, s, 0, 0.4, 2.2, 'trousers', 2, { folds: legFolds(leg, 0, 0.4).concat([across(leg.P, leg.W, 0.37, 1.2)]) }));
      det.push({ z: 1.7, d: tube(k.P, k.W), skin: true });
      regs.push(legRegion(G, s, 0.57, 0.985, 0.9, 'gaiter', 3.5));
      for (var t = 0.6; t < 0.98; t += 0.055) {
        var a = at(leg.P, leg.W, t), n = perp(a.d);
        wr.push(line([add(add(a.p, mul(n, a.w + 0.6)), mul(a.d, 2.4)), add(sub(a.p, mul(n, a.w + 0.6)), mul(a.d, -2.4))]));
      }
      var sk = at(leg.P, leg.W, 0.58), sn = perp(sk.d);
      det.push({ z: 3.6, d: line([add(sk.p, mul(sn, sk.w + 1.2)), sub(sk.p, mul(sn, sk.w + 1.2))]), stroke: '#6b6152', w: 2.4 });
    });
    det.push({ z: 3.7, d: wr.join(' '), stroke: LINE, w: 0.9, op: 0.45 });
    return { regions: regs, details: det };
  };
  TROUSERS.bd = function (G) { // battledress pantolonu: sol uylukta büyük harita cebi
    var regs = [];
    ['L', 'R'].forEach(function (s) {
      var leg = G.legs[s], c = cut(leg.P, leg.W, 0, 0.86, 0.8);
      c.W[c.W.length - 1] += 2.4;
      var m = at(leg.P, leg.W, 0.16).p;
      regs.push(R('trousers', tube(c.P, c.W), 2, m[0] + (s === 'L' ? -1 : 1), m[1], { folds: legFolds(leg, 0, 0.86).concat([across(leg.P, leg.W, 0.83, 1.1)]) }));
    });
    var leg = G.legs.R, a = at(leg.P, leg.W, 0.28), n = perp(a.d), o = add(a.p, mul(n, 1)), hw = 9.4;
    var pts = [add(add(o, mul(n, hw)), mul(a.d, -9)), add(sub(o, mul(n, hw)), mul(a.d, -9)), add(sub(o, mul(n, hw)), mul(a.d, 15)), add(add(o, mul(n, hw)), mul(a.d, 15))];
    regs.push(R('tpocket', rp(pts.map(function (q) { return [q[0], q[1], 2]; })), 2.4, o[0], o[1] + 3, { folds: [line([add(add(o, mul(n, hw)), mul(a.d, -3)), add(sub(o, mul(n, hw)), mul(a.d, -3))])] }));
    return { regions: regs, details: [] };
  };

  // ---- ayakkabılar ----
  BOOTS.anklets = function (G, opt) { // kısa tozluk (anklet) ya da kısa dolak (DMS botu)
    var sh = BOOTS.shoes(G), regs = sh.regions.slice(), det = [sh.details[0]], st = [], bk = [];
    ['L', 'R'].forEach(function (s) {
      var leg = G.legs[s];
      regs.push(legRegion(G, s, 0.84, 0.985, 1.7, 'gaiter', 3.6));
      if (opt === 'puttee') {
        for (var t = 0.86; t < 0.98; t += 0.03) { var a = at(leg.P, leg.W, t), n = perp(a.d); st.push(line([add(add(a.p, mul(n, a.w + 1.4)), mul(a.d, 1.6)), add(sub(a.p, mul(n, a.w + 1.4)), mul(a.d, -1.6))])); }
      } else {
        [0.885, 0.945].forEach(function (t) {
          var a = at(leg.P, leg.W, t), n = perp(a.d), sg = s === 'L' ? -1 : 1;
          st.push(line([add(a.p, mul(n, a.w + 1.8)), sub(a.p, mul(n, a.w + 1.8))]));
          var q = add(a.p, mul(n, sg * (a.w + 0.6)));
          bk.push(rp([[q[0] - 1.8, q[1] - 1.6], [q[0] + 1.8, q[1] - 1.6], [q[0] + 1.8, q[1] + 1.6], [q[0] - 1.8, q[1] + 1.6]], 0.5));
        });
      }
    });
    det.push({ z: 3.7, d: st.join(' '), stroke: LINE, w: opt === 'puttee' ? 0.9 : 1.6, op: 0.55 });
    if (bk.length) det.push({ z: 3.75, d: bk.join(' '), fill: '#c4c4c4', stroke2: '#7a7a7a', reveal: true });
    return { regions: regs, details: det };
  };

  // ---- teçhizat ----
  GEAR.bandolier = function () { // Boer: omuzdan çapraz deri fişeklik + bel kemeri
    var pk = [];
    for (var i = 0; i < 6; i++) { var p = lerp([212, 176], [180, 240], 0.08 + i * 0.16); pk.push(rp([[p[0] - 4.6, p[1] - 3.6], [p[0] + 4.6, p[1] - 3.6], [p[0] + 4.6, p[1] + 3.6], [p[0] - 4.6, p[1] + 3.6]], 1.2)); }
    return {
      regions: [beltBand(240, 250, 222), R('bandolier', strap([217, 165], [176, 252], 4.4), 8.1, 205, 192)],
      details: [
        { z: 8.15, d: pk.join(' '), fill: 'rgba(0,0,0,.18)', reveal: true },
        { z: 8.2, d: rp([[195, 240.6], [205, 240.6], [205, 249.4], [195, 249.4]], 1), fill: BRASS, stroke2: BRASS_D, reveal: true }
      ]
    };
  };
  GEAR.p08 = function () { // 1908 dokuma teçhizat: göğüste fişek cepleri
    var lines = [], k;
    for (k = 0; k < 4; k++) lines.push('M' + f(174.4 + k * 4.4) + ',223 L' + f(174.4 + k * 4.4) + ',239 M' + f(207.6 + k * 4.4) + ',223 L' + f(207.6 + k * 4.4) + ',239');
    return {
      regions: [beltBand(240, 251, 200)].concat(suspenders([184, 166], [187, 224], 3.1)).concat([
        R('pouch', rp([[170, 222, 2], [192, 222, 2], [192, 240, 2], [170, 240, 2]]), 8.3, 181, 231, { folds: ['M170,228 L192,228'] }),
        R('pouch', rp([[208, 222, 2], [230, 222, 2], [230, 240, 2], [208, 240, 2]]), 8.3, 219, 231, { folds: ['M208,228 L230,228'] })
      ]),
      details: [
        { z: 8.35, d: lines.join(' '), stroke: LINE, w: 0.8, op: 0.5 },
        { z: 8.4, d: rp([[195, 241], [205, 241], [205, 250], [195, 250]], 1), fill: BRASS, stroke2: BRASS_D, reveal: true }
      ]
    };
  };
  GEAR.p37 = function () { // 1937 dokuma teçhizat: göğüste iki büyük "basic pouch"
    return {
      regions: [beltBand(240, 251, 200)].concat(suspenders([183, 166], [184, 200], 3.4)).concat([
        R('pouch', rp([[170, 199, 3], [195, 199, 3], [195, 236, 3], [170, 236, 3]]), 8.3, 182, 222, { folds: ['M170,210 L195,210'] }),
        R('pouch', rp([[205, 199, 3], [230, 199, 3], [230, 236, 3], [205, 236, 3]]), 8.3, 218, 222, { folds: ['M205,210 L230,210'] })
      ]),
      details: [
        { z: 8.4, d: rp([[195, 241], [205, 241], [205, 250], [195, 250]], 1) + ' ' + rp([[180.4, 205], [184.6, 205], [184.6, 212], [180.4, 212]], .6) + ' ' + rp([[215.4, 205], [219.6, 205], [219.6, 212], [215.4, 212]], .6), fill: '#b9a46a', stroke2: '#6b5a2e', reveal: true }
      ]
    };
  };

  // ================= Türk ordusu parçaları (Turkish Battle Uniforms) =================
  // Mevcut parçalara dokunulmadan eklenmiştir.
  // ---- başlıklar ----
  HATS.sarik = function () { // 1513 levent: kırmızı keçe külah + beyaz sarık
    return {
      regions: [
        R('hat', 'M184.6,104 Q185.6,80 200,77 Q214.4,80 215.4,104 Z', 19.9, 200, 90, { hi: ['M188,98 Q189,84 198,80.6 L197.6,90 Q192,92 191,100 Z'], folds: ['M200,78 L200,100'] }),
        R('band', 'M173.4,118 Q171,99 200,95.6 Q229,99 226.6,118 Q214,126.4 200,125.6 Q186,126.4 173.4,118 Z', 20.4, 215, 111, {
          hi: ['M178,108 Q186,100 199,99 L199,103 Q188,104 181,112 Z'],
          folds: ['M175,112 Q190,101 214,103', 'M177,119 Q196,106 222,108', 'M190,124 Q206,110 225,113', 'M186,99 Q202,106 206,124'] })
      ],
      details: []
    };
  };
  HATS.kulah = function () { // 1538 deniz azabı: uzun kırmızı keçe külah
    return {
      regions: [
        R('hat', 'M180,119 L182.4,94 Q186,70 203,58.6 Q215.6,68 217.6,94 L220,119 Z', 20, 207, 88, { hi: ['M186,95 Q189,76 200,64.6 L200.6,74 Q193,82 191.4,97 Z'], folds: ['M188,100 Q200,96 212,100', 'M203,60 Q208,74 210,96'] }),
        R('band', rp([[176.6, 110.6, 2], [223.4, 110.6, 2], [224, 121.6, 1.5], [176, 121.6, 1.5]]), 20.4, 212, 116, { folds: ['M177,116 L223,116'] })
      ],
      details: [{ z: 21, d: 'M203,58.6 Q211,56 214.6,61', stroke: '#2b2b33', w: 1.6, reveal: true }]
    };
  };
  HATS.bork = function () { // yeniçeri börkü: arkaya sarkan yatırtma, önde kaşıklık
    return {
      regions: [
        R('flap', 'M205,90 Q234,93 243,126 Q247,158 239,190 L226.6,188 Q232,160 228.4,133 Q222,108 203,102 Z', 0.6, 238, 160, { folds: ['M214,98 Q232,112 236,150', 'M210,100 Q226,118 230,170'] }),
        R('hat', 'M178.4,121 L180,96 Q181,82.6 200,80.6 Q219,82.6 220,96 L221.6,121 Z', 20, 212, 98, { hi: ['M183,100 Q184,88 196,85 L195.6,94 Q189,96 187.6,106 Z'], folds: ['M181,104 Q200,100 219,104'] }),
        R('band', rp([[176.4, 111.4, 2], [223.6, 111.4, 2], [224, 122, 1.5], [176, 122, 1.5]]), 20.4, 214, 116.7)
      ],
      details: [
        { z: 21, d: rp([[195.6, 84, 1.5], [204.4, 84, 1.5], [203.2, 112, 1], [196.8, 112, 1]]), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 21.1, d: el(200, 84, 4.4, 2), fill: BRASS, stroke2: BRASS_D, reveal: true },
        { z: 21.2, d: 'M198,90 L198,108 M202,90 L202,108', stroke: BRASS_D, w: 0.8, reveal: true }
      ]
    };
  };
  HATS.fes = function (G, opt) { // fes; opt 'tall' = 1828'in uzun fesi (mavi püskül)
    var tall = opt === 'tall';
    var d = tall ? 'M180.6,121 L182.2,84 Q200,79 217.8,84 L219.4,121 Q200,124.6 180.6,121 Z' : 'M180,121 L182.6,97 Q200,93 217.4,97 L220,121 Q200,124.6 180,121 Z';
    var top = tall ? 84 : 97, tc = tall ? '#2c3f73' : '#1d1d22';
    return {
      regions: [R('hat', d, 20, 205, tall ? 104 : 110, { hi: ['M184,' + (top + 3) + ' Q190,' + top + ' 196,' + top + ' L195,118 L185,118 Z'], folds: ['M182,114 Q200,118 218,114'] })],
      details: [
        { z: 21, d: el(200, top, 17.6, 3.2), fill: 'rgba(0,0,0,.18)' },
        { z: 21.2, d: 'M200,' + top + ' Q214,' + (top - 1) + ' 219,' + (top + (tall ? 18 : 10)), stroke: tc, w: 2.2, reveal: true },
        { z: 21.3, d: 'M216.6,' + (top + (tall ? 16 : 8)) + ' l5,0 l1.6,' + (tall ? 14 : 10) + ' l-8,0 Z', fill: tc, reveal: true },
        { z: 21.3, d: el(200, top, 2.2, 1.4), fill: tc, reveal: true }
      ]
    };
  };
  HATS.kabalak = function (G, opt) { // 1909–1922: kabalak (Enveriye), başa sarılan kumaş başlık; 'neck' = ense bezi
    var extra = opt === 'neck' ? [R('veil', 'M174.6,116 Q168,134 165,158 L181,161 Q181.6,140 185,121 Z M225.4,116 Q232,134 235,158 L219,161 Q218.4,140 215,121 Z', 0.6, 171, 146,
      { folds: ['M170,130 Q169,144 168,156', 'M230,130 Q231,144 232,156'] })] : [];
    return {
      regions: extra.concat([
        R('hat', 'M174.4,121 Q170.6,90.6 200,85.6 Q229.4,90.6 225.6,121 Z', 20, 209, 98, {
          hi: ['M181,101 Q186,91 198,88.6 L197.4,96 Q189,98 185,107 Z'],
          folds: ['M176,104 Q200,92 224,103', 'M175,97 Q196,86 217,92', 'M184,90 Q196,104 194,120', 'M212,89 Q220,102 218,120'] }),
        R('band', 'M173.4,113 Q200,106 226.6,113 L226.4,123.4 Q200,117 173.6,123.4 Z', 20.3, 186, 117.6, { folds: ['M174,118 Q200,111 226,118'] })
      ]),
      details: []
    };
  };
  HATS.kalpak = function () { // kalpak: kuzu postu, tepesi kumaş
    var curls = [];
    [102, 109, 116].forEach(function (y, j) { for (var x = 181 + (j % 2) * 3; x < 220; x += 6) curls.push('M' + f(x) + ',' + f(y) + ' q2,-2.6 4,0'); });
    return {
      regions: [
        R('hat', 'M177,122 L178.4,97 Q200,90.6 221.6,97 L223,122 Q200,126 177,122 Z', 20, 210, 112, { hi: ['M181,99 Q188,95 196,94 L195,104 L181,106 Z'], folds: curls }),
        R('band', el(200, 96.4, 21.4, 5.4), 20.4, 192, 96)
      ],
      details: [{ z: 21, d: 'M190,93 L210,100 M210,93 L190,100', stroke: 'rgba(0,0,0,.25)', w: 1, reveal: true }]
    };
  };
  HATS.zeybek = function () { // efe başlığı: uzun keçe külah + sarılmış yemeni (bağlık)
    var fr = [];
    for (var x = 177; x <= 223; x += 4.6) fr.push(el(x, 124.6 - Math.abs(x - 200) * 0.06, 1.3, 1.3));
    return {
      regions: [
        R('hat', 'M182.6,108 L186.6,73 Q200,62 213.4,73 L217.4,108 Z', 19.9, 207, 84, { hi: ['M187,104 Q189,80 197,70 L198,80 Q193,90 192,104 Z'], folds: ['M200,64 L200,100'] }),
        R('band', 'M172,119 Q169.6,101 200,98 Q230.4,101 228,119 Q214,127 200,126 Q186,127 172,119 Z', 20.4, 186, 112, {
          folds: ['M175,111 Q195,100 222,104', 'M176,118 Q200,106 226,112', 'M196,100 Q212,110 214,125'] }),
        R('flap', 'M223,113 Q237,121 235.6,146 L228.6,146 Q229,126 219,119 Z', 20.2, 230, 133)
      ],
      details: [{ z: 21, d: fr.join(' '), fill: '#d6ad45', reveal: true }]
    };
  };
  HATS.yazma = function () { // Anadolu kadını: yazma (başörtüsü), oyalı kenar
    var outer = 'M171.6,142 Q167,97 200,92.6 Q233,97 228.4,142 Q229.6,162 219,174 L181,174 Q170.4,162 171.6,142 Z';
    var oya = [];
    for (var a = 0; a < 18; a++) { var t = Math.PI * (0.06 + a / 17 * 0.88); oya.push(el(200 - Math.cos(t) * 22.6, 133 - Math.sin(t) * 23.6, 1.2, 1.2)); }
    return {
      regions: [R('hat', outer + ' ' + elR(200, 134, 20.6, 22), 20, 222, 108, {
        hi: ['M178,110 Q186,99 198,97 L198,102 Q187,104 181,114 Z'],
        folds: ['M175,150 Q178,162 186,170', 'M225,150 Q222,162 214,170', 'M200,93 L200,99'] })],
      details: [
        { z: 21, d: oya.join(' '), fill: '#e36b8c', reveal: true },
        { z: 21.1, d: el(200, 160.6, 4.4, 3.2), fill: 'rgba(0,0,0,.2)' }
      ]
    };
  };

  // ---- ceketler ----
  function openFront(G, hem, opt) { // önü açık ceket: iç gömlek/entari (vest) görünür
    opt = opt || {};
    var left = [[188, 163, 4], [171, 172, 9], [169, 199, 2], [170, hem - 4, 3], [opt.gap || 191, hem, 3], [194.6, 168, 2]];
    return [
      R('vest', rp([[188.6, 164, 2], [211.4, 164, 2], [213.6, opt.vh || hem + 2, 2], [186.4, opt.vh || hem + 2, 2]]), 5, 200, (opt.vh || hem) - 22, { folds: ['M200,168 L200,' + ((opt.vh || hem) - 6)] }),
      R('coat', rp(left), 6, 178, 206, { folds: ['M173,204 Q178,212 184,220'] }),
      R('coat', rp(left.map(mirP)), 6, 222, 206, { folds: ['M227,204 Q222,212 216,220'] })
    ];
  }
  JACKETS.levent = function (G) { // levent: beyaz gömlek + kısa kolsuz cepken (yelek)
    var regs = [R('coat', torso(250), 5.6, 200, 196, { folds: ['M200,168 L200,246'] }), sleeves(G), cuffs(G, 'sleeve', 0.86, 0.6)];
    var vl = [[187.6, 163, 4], [171, 172, 9], [169.4, 199, 2], [171, 234, 3], [191.4, 236, 3], [193.6, 167, 2]];
    regs.push(R('vest', rp(vl), 6.4, 180, 214, { folds: ['M175,204 Q180,212 186,218'] }), R('vest', rp(vl.map(mirP)), 6.4, 220, 214, { folds: ['M225,204 Q220,212 214,218'] }));
    var cord = 'M190.6,170 L188.6,232 M209.4,170 L211.4,232 M172.6,232 L189,234 M227.4,232 L211,234';
    return {
      regions: regs,
      details: [
        { z: 6.6, d: cord, stroke: '#d6ad45', w: 1.8, reveal: true },
        { z: 6.7, d: [182, 196, 210].map(function (y) { return 'M179,' + y + ' q4,-4 8,0 M213,' + y + ' q4,-4 8,0'; }).join(' '), stroke: '#d6ad45', w: 1.2, reveal: true }
      ]
    };
  };
  JACKETS.dolama = function (G) { // yeniçeri dolaması: uzun, önü açık
    var left = [[188, 163, 4], [171, 172, 9], [169, 199, 2], [168, 252, 3], [161.6, 318, 3], [187, 320, 3], [190.6, 236, 2], [193.6, 168, 2]];
    return {
      regions: [
        R('vest', rp([[188, 165, 2], [212, 165, 2], [214, 318, 2], [186, 318, 2]]), 5, 200, 290, { folds: ['M200,256 L200,316'] }),
        R('coat', rp(left), 6, 176, 270, { folds: ['M173,206 Q178,214 184,220', 'M171,270 Q168,292 166,314', 'M184,262 Q184,290 183,316'] }),
        R('coat', rp(left.map(mirP)), 6, 224, 270, { folds: ['M227,206 Q222,214 216,220', 'M229,270 Q232,292 234,314', 'M216,262 Q216,290 217,316'] }),
        sleeves(G), cuffs(G, 'cuff', 0.82, 1.4)
      ],
      details: [
        { z: 6.6, d: 'M193.6,168 L190.6,236 L187,320 M206.4,168 L209.4,236 L213,320', stroke: '#d6ad45', w: 1.6, reveal: true }
      ]
    };
  };
  JACKETS.mansure = function (G) { // 1828 Asâkir-i Mansûre: kısa ceket, göğüste kordon süs
    var cord = [];
    [180, 192, 204, 216, 228].forEach(function (y) { cord.push('M188,' + y + ' q-6,3 0,6 M212,' + y + ' q6,3 0,6 M188,' + (y + 3) + ' L212,' + (y + 3)); });
    return {
      regions: [
        R('coat', torso(246), 6, 180, 222, { folds: TORSO_FOLDS.concat(['M200,170 L200,246']) }),
        R('collar', rp([[188, 158, 2], [212, 158, 2], [213, 167, 1], [187, 167, 1]]), 6.3, 192, 162),
        sleeves(G), cuffs(G, 'cuff', 0.82, 1)
      ],
      details: [{ z: 6.6, d: cord.join(' '), stroke: '#c0392b', w: 1.5, reveal: true }]
    };
  };
  JACKETS.cepken = function (G, opt) { // efe cepkeni (kısa, sırmalı) ya da opt 'hirka' (uzun hırka)
    var long = opt === 'hirka';
    var regs = openFront(G, long ? 266 : 228, { gap: long ? 193 : 191, vh: long ? 272 : 252 }).concat([sleeves(G), cuffs(G, 'cuff', long ? 0.86 : 0.78, long ? 0.8 : 1.6)]);
    var det = [];
    if (!long) det.push({ z: 6.6, d: [184, 198, 212].map(function (y) { return 'M176,' + y + ' q6,-6 12,0 q-6,6 -12,0 M212,' + y + ' q6,-6 12,0 q-6,6 -12,0'; }).join(' ') + ' M193,170 L190,226 M207,170 L210,226', stroke: '#d6ad45', w: 1.3, reveal: true });
    else det.push(seam(6.6, 'M176,226 Q182,232 186,228 M224,226 Q218,232 214,228', { op: 0.4 }));
    return { regions: regs, details: det };
  };
  function crescentStar(cx, cy, r) { // beyaz ay-yıldız (kırmızı zemin üstü)
    var s = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.16 : r * 0.38; s.push([cx + r * 0.78 + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return [
      { d: el(cx, cy, r, r), fill: '#ffffff' },
      { d: el(cx + r * 0.26, cy, r * 0.8, r * 0.8), fill: '#d32f2f' },
      { d: line(s) + ' Z', fill: '#ffffff' }
    ];
  }
  function flagPatchTR(G, side, t) {
    var a = at(G.arms[side].P, [8.8, 7.5, 6.9], t), n = perp(a.d), u = mul(n, -1);
    if (u[0] < 0) u = mul(u, -1);
    var c = a.p, hw = 6.4, hh = 4.4;
    function P(x, y) { return add(add(c, mul(u, x)), mul(a.d, y)); }
    var box = rp([P(-hw, -hh), P(hw, -hh), P(hw, hh), P(-hw, hh)].map(function (q) { return [q[0], q[1], 0.6]; }));
    return { z: 21.6, composite: [{ d: box, fill: '#d32f2f' }].concat(crescentStar(c[0] - 1.6, c[1], 2.7)).concat([{ d: box, fill: 'none', stroke: LINE, w: 0.9 }]), reveal: true };
  }
  JACKETS.trfield = function (G, opt) { // Türk birlikleri: sol kolda ay-yıldızlı arma
    var base = { k1951: 'field1951', bdu: 'dbdu1991', digital: 'mtp2010' }[opt] || 'dbdu1991';
    var j = JACKETS[base](G);
    j.details.push(flagPatchTR(G, 'L', 0.28));
    return j;
  };

  // ---- pantolonlar ----
  TROUSERS.salvar = function (G, opt) { // şalvar; opt 'knee' = dizde biten şalvar + tozluk
    var knee = opt === 'knee', regs = [], tie = [];
    regs.push(R('trousers', rp([[175, 244, 3], [225, 244, 3], [217, 296, 6], [200, 306, 5], [183, 296, 6]]), 1.9, 200, 268, { folds: ['M200,258 Q197,280 200,302', 'M186,262 Q190,280 188,296'] }));
    ['L', 'R'].forEach(function (s) {
      var leg = G.legs[s], t1 = knee ? 0.6 : 0.93, c = cut(leg.P, knee ? [15.6, 15.4, 11] : [15.4, 15.6, 9.4], 0, t1, 0);
      var m = at(leg.P, leg.W, t1 * 0.5).p, sx = s === 'L' ? -1 : 1;
      regs.push(R('trousers', tube(c.P, c.W), 2, m[0] + sx * 3, m[1], { folds: [curve(add(m, [sx * 9, -14]), add(m, [sx * 4, -2]), add(m, [sx * 9, 10])), curve(add(m, [-sx * 6, 8]), add(m, [0, 16]), add(m, [sx * 6, 26]))] }));
      tie.push(across(leg.P, leg.W, t1 - 0.015, knee ? 1.25 : 1.05));
      if (knee) regs.push(legRegion(G, s, 0.56, 0.985, 1.2, 'gaiter', 1.95, { folds: [across(leg.P, leg.W, 0.8, 1)] }));
    });
    return { regions: regs, details: [{ z: 2.3, d: tie.join(' '), stroke: LINE, w: 1.4, op: 0.55 }] };
  };

  // ---- ayakkabılar ----
  BOOTS.yemeni = function (G) { // ucu kalkık yumuşak ayakkabı
    var regs = ['L', 'R'].map(function (s) {
      var a = G.legs[s].ankle, sg = s === 'L' ? -1 : 1, x = a[0], y = a[1];
      return R('shoe', rp([[x - 7 * sg, y - 3, 2], [x - 8.2 * sg, y + 15, 3], [x + 12 * sg, y + 15, 4], [x + 21 * sg, y + 6.6, 1], [x + 9 * sg, y + 4, 6], [x + 7.4 * sg, y - 3, 2]]), 4, x + sg * 4, y + 8);
    });
    return { regions: regs, details: [{ z: 4.2, d: soles(G), fill: '#1f1a18', op: 0.7 }] };
  };
  BOOTS.carik = function (G) { // çarık: ham deriden, kayışla bağlanır
    var sh = BOOTS.shoes(G), st = [];
    ['L', 'R'].forEach(function (s) {
      var leg = G.legs[s], sg = s === 'L' ? -1 : 1, a = leg.ankle;
      st.push('M' + f(a[0] - 7 * sg) + ',' + f(a[1] + 2) + ' L' + f(a[0] + 12 * sg) + ',' + f(a[1] + 6) + ' M' + f(a[0] - 7.6 * sg) + ',' + f(a[1] + 7) + ' L' + f(a[0] + 14 * sg) + ',' + f(a[1] + 10));
      for (var t = 0.86; t < 0.98; t += 0.04) { var q = at(leg.P, leg.W, t), n = perp(q.d); st.push(line([add(add(q.p, mul(n, q.w + 1.4)), mul(q.d, -2)), add(sub(q.p, mul(n, q.w + 1.4)), mul(q.d, 2))])); }
    });
    return { regions: sh.regions, details: [sh.details[0], { z: 4.6, d: st.join(' '), stroke: '#5a3a22', w: 1.5, reveal: true }] };
  };
  BOOTS.cizme = function (G, top) { // bağcıksız uzun çizme
    var h = BOOTS.high(G, top || 0.66);
    return { regions: h.regions, details: [h.details[0]] };
  };

  // ---- teçhizat ----
  GEAR.kusak = function (G, opt) { // bel kuşağı; opt 'efe' = silahlık + çapraz fişeklik
    var regs = [R('sash', rp([[169.6, 231, 2], [230.4, 231, 2], [230.4, 252, 2], [169.6, 252, 2]]), 7.6, 222, 241.5, { folds: ['M171,238 Q200,241 229,238', 'M171,245 Q200,248 229,245'] })];
    regs.push(R('sash', 'M174,250 Q170,268 172,284 L181,284 Q181,268 184,251 Z', 7.5, 176.6, 272));
    var det = [];
    if (opt === 'efe') {
      regs.push(R('belt', rp([[180, 232.6, 3], [220, 232.6, 3], [222, 255, 3], [178, 255, 3]]), 8, 200, 244, { folds: ['M182,240 L218,240', 'M182,247 L218,247'] }));
      regs.push(R('bandolier', strap([184, 166], [221, 232], 3.6), 8.1, 213, 214), R('bandolier', strap([216, 166], [179, 232], 3.6), 8.15, 187, 214));
      var dots = []; for (var i = 0; i < 5; i++) { var p = lerp([186, 170], [219, 229], 0.1 + i * 0.2), q = lerp([214, 170], [181, 229], 0.1 + i * 0.2); dots.push(el(p[0], p[1], 1.3, 1.6), el(q[0], q[1], 1.3, 1.6)); }
      det.push({ z: 8.2, d: dots.join(' '), fill: BRASS, reveal: true });
      det.push({ z: 8.3, d: [188, 196, 204, 212].map(function (x) { return el(x, 243.6, 1.6, 1.6); }).join(' '), fill: '#d8d8d8', reveal: true });
    }
    return { regions: regs, details: det };
  };

  var LIBS = { hat: HATS, jacket: JACKETS, trousers: TROUSERS, boots: BOOTS, gear: GEAR };
  var PART_KEYS = ['hat', 'jacket', 'trousers', 'boots', 'gear'];

  function callPart(lib, spec, G) {
    var name = Array.isArray(spec) ? spec[0] : spec, args = Array.isArray(spec) ? spec.slice(1) : [];
    var fn = lib[name];
    return fn ? fn.apply(null, [G].concat(args)) : { regions: [], details: [] };
  }

  // ================= montaj =================
  var FALLBACK = { collar: 'coat', pocket: 'coat', tail: 'coat', tpocket: 'trousers', susp: 'belt', pouch: 'vest', vcollar: 'vest', apronband: 'apron', visor: 'hat', band: 'hat', veil: 'hat', sleeve: 'coat', pad: 'shoe', vest: 'belt', cuff: 'sleeve', apron: 'coat', tie: 'vest' };
  function roleKey(src, role) {
    var r = role, n = 0;
    while (r && src.roles[r] === undefined && n < 4) { r = FALLBACK[r]; n++; }
    return r ? src.roles[r] : undefined;
  }
  // numara rozetlerinin çakışmasını önle (basit itme)
  function spreadLabels(regs) {
    var MIN = 20.5;
    regs.forEach(function (r) { r.lx0 = r.lx; r.ly0 = r.ly; });
    for (var it = 0; it < 60; it++) {
      var moved = false;
      for (var i = 0; i < regs.length; i++) for (var j = i + 1; j < regs.length; j++) {
        var a = regs[i], b = regs[j], dx = b.lx - a.lx, dy = b.ly - a.ly, d = Math.sqrt(dx * dx + dy * dy);
        if (d < MIN) {
          if (d < 0.01) { dx = (j % 2 ? 1 : -1); dy = 0.3; d = 1; }
          var push = (MIN - d) / 2 + 0.2, ux = dx / d, uy = dy / d;
          a.lx -= ux * push; a.ly -= uy * push; b.lx += ux * push; b.ly += uy * push; moved = true;
        }
      }
      regs.forEach(function (r) {
        var ox = r.lx - r.lx0, oy = r.ly - r.ly0, od = Math.sqrt(ox * ox + oy * oy), mx = 26;
        if (od > mx) { r.lx = r.lx0 + ox / od * mx; r.ly = r.ly0 + oy / od * mx; }
        r.lx = Math.min(338, Math.max(62, r.lx)); r.ly = Math.min(384, Math.max(80, r.ly));
      });
      if (!moved) break;
    }
  }
  function centroid(d) {
    var xs = 0, ys = 0, n = 0;
    d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, function (m, x, y) { xs += +x; ys += +y; n++; return m; });
    return n ? [xs / n, ys / n] : [200, 200];
  }
  function build(era, swap) {
    var G = geom(era.pose);
    var regions = [], details = [];
    PART_KEYS.forEach(function (part) {
      var src = (swap && swap.part === part) ? swap.era : era;
      var built = callPart(LIBS[part], src.parts[part], G);
      var flat = [];
      built.regions.forEach(function (x) { if (Array.isArray(x)) x.forEach(function (y) { if (Array.isArray(y)) flat = flat.concat(y); else flat.push(y); }); else flat.push(x); });
      flat.forEach(function (r) {
        var key = roleKey(src, r.role), col = null, num = 0;
        if (r.lx === undefined) { var c = centroid(r.d); r.lx = c[0]; r.ly = c[1]; }
        src.palette.forEach(function (p, i) { if (p.k === key) { col = p.hex; num = i + 1; } });
        var reg = Object.assign({}, r, { part: part, hex: col || '#999', num: num, key: key, donor: src !== era });
        reg.pattern = src.patterns && (src.patterns[r.role] || src.patterns[FALLBACK[r.role]] || src.patterns[FALLBACK[FALLBACK[r.role]]]);
        regions.push(reg);
      });
      built.details.forEach(function (dt) { details.push(Object.assign({ part: part }, dt)); });
    });
    var counts = {};
    regions.forEach(function (r) { counts[r.role] = (counts[r.role] || 0) + 1; r.id = r.role + counts[r.role]; });
    spreadLabels(regions);
    return { regions: regions, details: details, G: G };
  }

  var SHADE = 'rgba(28,22,60,.24)', LIGHT = 'rgba(255,255,255,.30)', FOLD = 'rgba(28,22,60,.42)';
  function regionSvg(r, mode, painted, uid, tool) {
    var sil = mode === 'silhouette';
    var isPainted = mode === 'done' || painted;
    var fill = sil ? 'var(--sil)' : (isPainted ? r.hex : (mode === 'ghost' ? '#fbfaf6' : '#ffffff'));
    var o = '<path class="reg' + (isPainted ? ' painted' : '') + '" data-rid="' + r.id + '" data-num="' + r.num + '" d="' + r.d + '" style="fill:' + fill + '"/>';
    if (sil) return o;
    var cid = uid + r.id;
    o += '<clipPath id="' + cid + '"><path d="' + r.d + '"/></clipPath><g clip-path="url(#' + cid + ')" pointer-events="none">';
    if (mode === 'done' && r.pattern) o += '<path d="' + r.d + '" fill="url(#pat-' + r.pattern + ')" class="reveal"/>';
    if (isPainted && tool && tool !== 'bucket') o += '<path class="tx" d="' + r.d + '" fill="url(#tx-' + tool + ')"/>';
    (r.sh || []).forEach(function (d) { o += '<path d="' + d + '" fill="' + SHADE + '"/>'; });
    o += '<path fill-rule="evenodd" fill="' + SHADE + '" d="M-60,-60 L460,-60 L460,460 L-60,460 Z ' + shiftD(r.d, -5, -3.4) + '"/>';
    o += '<path fill-rule="evenodd" fill="' + LIGHT + '" d="M-60,-60 L460,-60 L460,460 L-60,460 Z ' + shiftD(r.d, 2.6, 2.8) + '"/>';
    (r.hi || []).forEach(function (d) { o += '<path d="' + d + '" fill="' + LIGHT + '"/>'; });
    if (r.folds && r.folds.length) {
      var fd = r.folds.join(' ');
      o += '<path d="' + shiftD(fd, 0.9, 0.9) + '" stroke="rgba(255,255,255,.45)" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
      o += '<path d="' + fd + '" stroke="' + FOLD + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    }
    o += '</g><path d="' + r.d + '" fill="none" stroke="' + LINE + '" stroke-width="1.7" stroke-linejoin="round" pointer-events="none"/>';
    return o;
  }
  function detailSvg(d) {
    if (d.composite) return '<g pointer-events="none"' + (d.reveal ? ' class="reveal"' : '') + '>' + d.composite.map(detailSvg).join('') + '</g>';
    var attrs = 'd="' + d.d + '" pointer-events="none"' + (d.reveal ? ' class="reveal"' : '') + (d.op !== undefined ? ' opacity="' + d.op + '"' : '');
    if (d.stroke) return '<path ' + attrs + ' fill="' + (d.fill || 'none') + '" stroke="' + d.stroke + '" stroke-width="' + (d.w || 1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    return '<path ' + attrs + ' fill="' + d.fill + '"' + (d.stroke2 ? ' stroke="' + d.stroke2 + '" stroke-width=".9"' : '') + '/>';
  }

  // opts: {mode, painted:{id:true}, swap}
  function figureSvg(era, opts, uid) {
    var mode = opts.mode || 'done', sil = mode === 'silhouette';
    var B = build(era, opts.swap), G = B.G, items = [], seq = 0;
    B.regions.forEach(function (r) { items.push({ z: r.z, s: seq++, r: r }); });
    B.details.forEach(function (d) { items.push({ z: d.z, s: seq++, d: d }); });
    items.push({ z: 4.5, s: seq++, raw: neckSvg(era, sil) });
    items.push({ z: 9.5, s: seq++, raw: headSvg(era, uid, sil) });
    var pose = era.pose || {};
    if (pose.prop) items.push({ z: 22, s: seq++, raw: drawProp(pose.prop, G, sil) });
    ['L', 'R'].forEach(function (s) { items.push({ z: (G.arms[s].spec.behind ? 4.8 : 23), s: seq++, raw: drawHand(G.arms[s], era.skin, sil) }); });
    items.sort(function (a, b) { return a.z - b.z || a.s - b.s; });
    var o = [];
    items.forEach(function (it) {
      if (it.raw !== undefined) { o.push(it.raw); return; }
      if (it.r) { o.push(regionSvg(it.r, mode, opts.painted && opts.painted[it.r.id], uid, opts.tex && opts.tex[it.r.id])); return; }
      // ten rengi ayrıntılar (şortlu dizler, sıvanmış kollar): boyanmaz, her modda görünür
      if (it.d.skin) { o.push(detailSvg(sil ? { z: it.d.z, d: it.d.d, fill: 'var(--sil)' } : { z: it.d.z, d: it.d.d, fill: era.skin, stroke: LINE, w: 1.6 })); return; }
      if (sil) return;
      if (it.d.reveal && mode !== 'done') return;
      o.push(detailSvg(it.d));
    });
    return { svg: o.join(''), regions: B.regions };
  }
  function anchor(era, role) {
    var B = build(era), r = B.regions.filter(function (x) { return x.role === role; })[0];
    return r ? { x: r.lx, y: r.ly } : { x: 200, y: 210 };
  }

  global.CHAR = { build: build, figureSvg: figureSvg, anchor: anchor, LIBS: LIBS };
})(window);
