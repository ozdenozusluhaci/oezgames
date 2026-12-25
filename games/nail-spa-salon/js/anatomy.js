// anatomy.js — near-realistic procedural hands & feet.
// Builds one smooth, single-piece skin surface from an anatomical skeleton
// (signed distance field + surface nets), so knuckles, webbing, palm pads,
// arches and toes blend like real skin instead of separate spheres.
// Pure JavaScript, no dependencies: returns typed arrays that scene3d.js
// turns into Three.js geometry. Units are centimetres.

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function smin(a, b, k) {
  if (k <= 0) return a < b ? a : b;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return (a < b ? a : b) - h * h * k * 0.25;
}
const smax = (a, b, k) => -smin(-a, -b, k);
const srgbToLinear = (c) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// ---------- vector helpers (arrays) ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => scale(a, 1 / (len(a) || 1));
function rotateAround(v, axis, angle) {
  // Rodrigues
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const k = norm(axis);
  return add(add(scale(v, c), scale(cross(k, v), s)), scale(k, dot(k, v) * (1 - c)));
}
// yaw: + turns toward +x, pitch: + turns up. Forward is -z.
const dirOf = (yaw, pitch) => [
  Math.sin(yaw) * Math.cos(pitch),
  Math.sin(pitch),
  -Math.cos(yaw) * Math.cos(pitch),
];

// ---------- primitives ----------
function capsule(a, b, r1, r2, k, sx = 1, sy = 1) {
  const bax = b[0] - a[0],
    bay = b[1] - a[1],
    baz = b[2] - a[2];
  const bb = bax * bax + bay * bay + baz * baz || 1e-9;
  const rm = Math.max(r1, r2);
  return {
    k,
    min: [Math.min(a[0], b[0]) - rm * sx, Math.min(a[1], b[1]) - rm * sy, Math.min(a[2], b[2]) - rm],
    max: [Math.max(a[0], b[0]) + rm * sx, Math.max(a[1], b[1]) + rm * sy, Math.max(a[2], b[2]) + rm],
    d(x, y, z) {
      const px = x - a[0],
        py = y - a[1],
        pz = z - a[2];
      let t = (px * bax + py * bay + pz * baz) / bb;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = (px - bax * t) / sx,
        dy = (py - bay * t) / sy,
        dz = pz - baz * t;
      return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r1 + (r2 - r1) * t);
    },
  };
}
function ellipsoid(c, r, k) {
  return {
    k,
    min: [c[0] - r[0], c[1] - r[1], c[2] - r[2]],
    max: [c[0] + r[0], c[1] + r[1], c[2] + r[2]],
    d(x, y, z) {
      const px = x - c[0],
        py = y - c[1],
        pz = z - c[2];
      const ax = px / r[0],
        ay = py / r[1],
        az = pz / r[2];
      const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
      const bx = px / (r[0] * r[0]),
        by = py / (r[1] * r[1]),
        bz = pz / (r[2] * r[2]);
      const k1 = Math.sqrt(bx * bx + by * by + bz * bz);
      return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1], r[2]);
    },
  };
}
const sphere = (c, r, k) => ellipsoid(c, [r, r, r], k);

function makeSDF(prims, post) {
  const n = prims.length;
  return (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < n; i++) {
      const p = prims[i];
      const ox = Math.max(p.min[0] - x, 0, x - p.max[0]);
      const oy = Math.max(p.min[1] - y, 0, y - p.max[1]);
      const oz = Math.max(p.min[2] - z, 0, z - p.max[2]);
      const bd = Math.sqrt(ox * ox + oy * oy + oz * oz);
      if (bd > d + p.k) continue; // cannot change the blended value
      d = smin(d, p.d(x, y, z), p.k);
    }
    return post ? post(d, x, y, z) : d;
  };
}

// ---------- surface nets polygonizer ----------
export function polygonize(sdf, bmin, bmax, h) {
  const nx = Math.ceil((bmax[0] - bmin[0]) / h) + 1;
  const ny = Math.ceil((bmax[1] - bmin[1]) / h) + 1;
  const nz = Math.ceil((bmax[2] - bmin[2]) / h) + 1;
  const F = new Float32Array(nx * ny * nz);
  let q = 0;
  for (let k = 0; k < nz; k++) {
    const z = bmin[2] + k * h;
    for (let j = 0; j < ny; j++) {
      const y = bmin[1] + j * h;
      for (let i = 0; i < nx; i++) F[q++] = sdf(bmin[0] + i * h, y, z);
    }
  }
  const cx = nx - 1,
    cy = ny - 1,
    cz = nz - 1;
  const cell = new Int32Array(cx * cy * cz).fill(-1);
  const off = [
    [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
    [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
  ];
  const edges = [
    [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3],
    [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const v = new Float32Array(8);
  const pos = [];
  let vc = 0;
  for (let k = 0; k < cz; k++)
    for (let j = 0; j < cy; j++)
      for (let i = 0; i < cx; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const o = off[c];
          const val = F[i + o[0] + nx * (j + o[1] + ny * (k + o[2]))];
          v[c] = val;
          if (val < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0,
          sy = 0,
          sz = 0,
          n = 0;
        for (const [a, b] of edges) {
          if (v[a] < 0 !== v[b] < 0) {
            const t = v[a] / (v[a] - v[b]);
            sx += off[a][0] + (off[b][0] - off[a][0]) * t;
            sy += off[a][1] + (off[b][1] - off[a][1]) * t;
            sz += off[a][2] + (off[b][2] - off[a][2]) * t;
            n++;
          }
        }
        pos.push(bmin[0] + (i + sx / n) * h, bmin[1] + (j + sy / n) * h, bmin[2] + (k + sz / n) * h);
        cell[i + cx * (j + cy * k)] = vc++;
      }
  const C = (i, j, k) => cell[i + cx * (j + cy * k)];
  const Fv = (i, j, k) => F[i + nx * (j + ny * k)];
  const ind = [];
  const quad = (a, b, c, d, flip) => {
    if (flip) ind.push(a, d, c, a, c, b);
    else ind.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const a = Fv(i, j, k),
          b = Fv(i + 1, j, k);
        if (a < 0 === b < 0) continue;
        quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !(a < 0));
      }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const a = Fv(i, j, k),
          b = Fv(i, j + 1, k);
        if (a < 0 === b < 0) continue;
        quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !(a < 0));
      }
  for (let k = 0; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const a = Fv(i, j, k),
          b = Fv(i, j, k + 1);
        if (a < 0 === b < 0) continue;
        quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !(a < 0));
      }

  // Project vertices onto the true surface and take smooth SDF normals.
  const positions = new Float32Array(pos);
  const normals = new Float32Array(pos.length);
  const e = h * 0.3;
  for (let p = 0; p < positions.length; p += 3) {
    let x = positions[p],
      y = positions[p + 1],
      z = positions[p + 2];
    let gx = 0,
      gy = 0,
      gz = 0;
    for (let it = 0; it < 2; it++) {
      const a = sdf(x + e, y - e, z - e),
        b = sdf(x - e, y - e, z + e),
        c = sdf(x - e, y + e, z - e),
        d = sdf(x + e, y + e, z + e);
      gx = a - b - c + d;
      gy = -a - b + c + d;
      gz = -a + b - c + d;
      const gl = Math.hypot(gx, gy, gz) || 1;
      gx /= gl;
      gy /= gl;
      gz /= gl;
      if (it === 0) {
        const dist = sdf(x, y, z);
        const step = clamp(dist, -h, h);
        x -= gx * step;
        y -= gy * step;
        z -= gz * step;
      }
    }
    positions[p] = x;
    positions[p + 1] = y;
    positions[p + 2] = z;
    normals[p] = gx;
    normals[p + 1] = gy;
    normals[p + 2] = gz;
  }
  const indices = vc > 65535 ? new Uint32Array(ind) : new Uint16Array(ind);
  return { positions, normals, indices, vertexCount: vc };
}

// ---------- skin colour model ----------
function luminance(rgb) {
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
export function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
// Palms and soles are lighter and pinker than the back of the hand; the
// difference is much larger for deeper skin tones. Knuckles darken on deep
// skin and redden on fair skin. Fingertips and toe pads flush slightly.
function skinPainter(skinHex, joints, tips) {
  const skin = hexToRgb(skinHex);
  const lum = luminance(skin);
  const depth = clamp(1 - lum * 1.35, 0, 1); // 0 fair .. 1 deep
  const palmTarget = mix3([0.93, 0.74, 0.66], [0.86, 0.64, 0.56], depth);
  const palm = mix3(skin, palmTarget, 0.14 + depth * 0.5);
  const flush = [skin[0] * 1.04, skin[1] * 0.9, skin[2] * 0.88];
  return (x, y, z, nx, ny) => {
    let c = skin.slice();
    // palmar / plantar side
    const under = smoothstep(0.1, -0.65, ny);
    c = mix3(c, palm, under);
    // knuckles
    let kw = 0;
    for (const j of joints) {
      const dx = x - j.p[0],
        dy = y - j.p[1] - j.r * 0.55,
        dz = z - j.p[2];
      const w = Math.exp(-(dx * dx + dy * dy + dz * dz) / (j.r * j.r * 0.55)) * j.w;
      if (w > kw) kw = w;
    }
    kw *= smoothstep(-0.1, 0.5, ny);
    if (kw > 0.001) {
      const darker = [c[0] * 0.8, c[1] * 0.74, c[2] * 0.72];
      c = mix3(c, darker, kw * depth * 0.55);
      c = mix3(c, [c[0] * 1.03, c[1] * 0.9, c[2] * 0.9], kw * (1 - depth) * 0.5);
    }
    // warm flush toward tips
    let tw = 0;
    for (const t of tips) {
      const dx = x - t.p[0],
        dy = y - t.p[1],
        dz = z - t.p[2];
      const w = Math.exp(-(dx * dx + dy * dy + dz * dz) / (t.r * t.r * 2.2));
      if (w > tw) tw = w;
    }
    c = mix3(c, flush, tw * 0.45);
    return [srgbToLinear(clamp(c[0], 0, 1)), srgbToLinear(clamp(c[1], 0, 1)), srgbToLinear(clamp(c[2], 0, 1))];
  };
}

// ---------- digits ----------
function buildDigit(def, s) {
  // def: base, yaw (number|array), pitch[], len[], rad[] (segments+1), roll
  const pts = [def.base.slice()];
  const dirs = [];
  for (let i = 0; i < def.len.length; i++) {
    const yaw = Array.isArray(def.yaw) ? def.yaw[i] : def.yaw;
    const d = dirOf(yaw, def.pitch[i]);
    dirs.push(d);
    pts.push(add(pts[i], scale(d, def.len[i] * s.len)));
  }
  return { pts, dirs, rad: def.rad.map((r) => r * s.thick) };
}
function upFrame(dir, roll) {
  let up = sub([0, 1, 0], scale(dir, dot([0, 1, 0], dir)));
  up = norm(up);
  if (roll) up = norm(rotateAround(up, dir, roll));
  return up;
}
function surfaceAlong(sdf, origin, dir, maxT) {
  let a = 0,
    b = maxT;
  if (sdf(...add(origin, scale(dir, b))) < 0) return b;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (sdf(...add(origin, scale(dir, m))) < 0) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
function nailFrame(sdf, digit, cuticleFrac, roll, widthK, tipK) {
  const n = digit.pts.length - 1;
  const p0 = digit.pts[n - 1],
    p1 = digit.pts[n];
  const fwd = norm(sub(p1, p0));
  const segLen = len(sub(p1, p0));
  const up = upFrame(fwd, roll);
  const axisPt = add(p0, scale(fwd, segLen * cuticleFrac));
  const rNail = digit.rad[n - 1] + (digit.rad[n] - digit.rad[n - 1]) * cuticleFrac;
  const t = surfaceAlong(sdf, axisPt, up, rNail * 2.2);
  const origin = add(axisPt, scale(up, t + 0.012));
  const bedLen = segLen * (1 - cuticleFrac) + digit.rad[n] * tipK;
  return {
    origin,
    fwd,
    up,
    R: t * 1.08,
    halfW: Math.min(t * 0.92, rNail * widthK),
    bedLen,
  };
}

function boundsOf(prims, pad, clip) {
  const mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  for (const p of prims)
    for (let i = 0; i < 3; i++) {
      mn[i] = Math.min(mn[i], p.min[i]);
      mx[i] = Math.max(mx[i], p.max[i]);
    }
  for (let i = 0; i < 3; i++) {
    mn[i] -= pad;
    mx[i] += pad;
    if (clip?.min?.[i] !== undefined) mn[i] = Math.max(mn[i], clip.min[i]);
    if (clip?.max?.[i] !== undefined) mx[i] = Math.min(mx[i], clip.max[i]);
  }
  return [mn, mx];
}

function finish(sdf, prims, clip, h, painter, detail, nails) {
  const [bmin, bmax] = boundsOf(prims, h * 2.5, clip);
  const mesh = polygonize(sdf, bmin, bmax, h);
  const n = mesh.positions.length / 3;
  const colors = new Float32Array(n * 3);
  const uvs = new Float32Array(n * 2);
  const sx = bmax[0] - bmin[0],
    sz = bmax[2] - bmin[2];
  for (let i = 0; i < n; i++) {
    const x = mesh.positions[i * 3],
      y = mesh.positions[i * 3 + 1],
      z = mesh.positions[i * 3 + 2];
    const c = painter(x, y, z, mesh.normals[i * 3], mesh.normals[i * 3 + 1], mesh.normals[i * 3 + 2]);
    colors[i * 3] = c[0];
    colors[i * 3 + 1] = c[1];
    colors[i * 3 + 2] = c[2];
    uvs[i * 2] = (x - bmin[0]) / sx;
    uvs[i * 2 + 1] = 1 - (z - bmin[2]) / sz;
  }
  return { ...mesh, colors, uvs, bmin, bmax, detail, nails };
}

// Customer-specific proportions: widthF, lenF, thickF (0.85..1.2),
// knuckle (0.8..1.4), nailShape, nailLength (0..1), skin (hex).
export function buildHand(o = {}) {
  const s = {
    width: o.widthF ?? 1,
    len: o.lenF ?? 1,
    thick: o.thickF ?? 1,
  };
  const kn = o.knuckle ?? 1;
  const W = (p) => [p[0] * s.width, p[1] * s.thick, p[2]];
  const prims = [];
  // Palm mass, pads and the back of the hand
  prims.push(ellipsoid(W([0.05, 1.05, 3.9]), [4.05 * s.width, 1.28 * s.thick, 4.6], 0.9));
  prims.push(ellipsoid(W([-2.9, 0.95, 5.6]), [1.9 * s.width, 1.15 * s.thick, 2.6], 0.8)); // thenar
  prims.push(ellipsoid(W([2.85, 0.95, 5.0]), [1.35 * s.width, 1.05 * s.thick, 3.2], 0.8)); // hypothenar
  const mcp = [
    W([-2.75, 1.45, 0.3]),
    W([-0.85, 1.55, 0]),
    W([1.05, 1.45, 0.35]),
    W([2.8, 1.3, 1.3]),
  ];
  const carpal = [W([-1.9, 1.55, 7.5]), W([-0.6, 1.65, 7.8]), W([0.7, 1.55, 7.8]), W([1.9, 1.45, 7.6])];
  for (let i = 0; i < 4; i++)
    prims.push(capsule(carpal[i], mcp[i], 0.72 * s.thick, 0.8 * s.thick, 0.65, 1.1, 0.85));
  // Wrist and forearm (oval cross-section)
  prims.push(capsule(W([0, 1.35, 8.4]), [0, 1.75 * s.thick, 17.5], 1.95 * s.thick, 2.45 * s.thick, 1.2, 1.45 * s.width, 0.88));
  prims.push(sphere(W([2.5, 2.05, 9.3]), 0.45 * s.thick, 0.8)); // ulnar styloid
  // Fingers: index, middle, ring, little
  const fingerDefs = [
    { base: mcp[0], yaw: -0.1, pitch: [-0.07, -0.12, -0.05], len: [4.0, 2.4, 1.9], rad: [1.0, 0.92, 0.85, 0.78] },
    { base: mcp[1], yaw: -0.02, pitch: [-0.07, -0.12, -0.05], len: [4.5, 2.8, 2.1], rad: [1.02, 0.94, 0.86, 0.79] },
    { base: mcp[2], yaw: 0.07, pitch: [-0.07, -0.12, -0.05], len: [4.2, 2.65, 2.05], rad: [0.97, 0.89, 0.82, 0.75] },
    { base: mcp[3], yaw: 0.18, pitch: [-0.06, -0.12, -0.05], len: [3.3, 2.0, 1.85], rad: [0.86, 0.79, 0.72, 0.66] },
  ];
  const thumbDef = {
    base: W([-2.3, 1.1, 7.2]),
    yaw: [-0.62, -0.38, -0.25],
    pitch: [-0.02, -0.01, -0.02],
    len: [4.4, 3.2, 2.8],
    rad: [1.12, 1.06, 0.99, 0.9],
  };
  const joints = [],
    tips = [];
  const digits = [];
  const addDigit = (def, isThumb) => {
    const dg = buildDigit(def, s);
    digits.push({ ...dg, isThumb });
    const { pts, rad } = dg;
    for (let i = 0; i < pts.length - 1; i++) {
      const first = i === 0;
      const k = first ? (isThumb ? 0.9 : 0.55) : 0.13;
      prims.push(capsule(pts[i], pts[i + 1], rad[i] * (isThumb ? 1 : 0.93), rad[i + 1] * (isThumb ? 1 : 0.93), k, 1.07, 0.95));
    }
    // knuckle and joint prominence
    if (!isThumb) {
      prims.push(sphere(add(pts[0], [0, 0.3, 0]), rad[0] * 0.9 * (0.9 + kn * 0.1), 0.45));
      joints.push({ p: pts[0], r: rad[0] * 1.1, w: 0.7 * kn });
    }
    const pip = isThumb ? 2 : 1;
    if (kn > 1.05) prims.push(sphere(pts[pip], rad[pip] * (0.9 + 0.08 * kn), 0.3));
    joints.push({ p: pts[pip], r: rad[pip], w: 1.0 * kn });
    joints.push({ p: pts[pip + 1], r: rad[pip + 1] * 0.9, w: 0.55 * kn });
    // pulp of the fingertip: slightly fuller underneath
    const last = pts[pts.length - 1],
      prev = pts[pts.length - 2];
    const d = norm(sub(last, prev));
    const pad = add(add(last, scale(d, -rad[rad.length - 1] * 0.35)), [0, -rad[rad.length - 1] * 0.28, 0]);
    prims.push(ellipsoid(pad, [rad[rad.length - 1] * 0.82, rad[rad.length - 1] * 0.62, rad[rad.length - 1] * 0.95], 0.35));
    tips.push({ p: last, r: rad[rad.length - 1] });
  };
  addDigit(thumbDef, true);
  fingerDefs.forEach((f) => addDigit(f, false));

  const floorY = 0.02;
  const zCut = 15.5;
  const sdf = makeSDF(prims, (d, x, y, z) => {
    d = smax(d, floorY - y, 0.45);
    return Math.max(d, z - zCut);
  });

  // Nails
  const shape = o.nailShape || "oval";
  const nails = digits.map((dg, i) => {
    const roll = dg.isThumb ? (o.thumbRoll ?? -0.1) : 0;
    const fr = nailFrame(sdf, dg, dg.isThumb ? 0.3 : 0.36, roll, dg.isThumb ? 0.86 : 0.8, 0.62);
    return { ...fr, digit: i, isThumb: dg.isThumb, shape, overhang: (o.nailLength ?? 0.3) * 0.55 * fr.halfW * 2 };
  });
  const detail = {
    joints: digits.flatMap((dg) =>
      dg.pts.slice(dg.isThumb ? 2 : 1, dg.pts.length - 1).map((p, idx) => ({
        p,
        dir: dg.dirs[Math.min(dg.dirs.length - 1, (dg.isThumb ? 2 : 1) + idx)],
        r: dg.rad[(dg.isThumb ? 2 : 1) + idx],
      })),
    ),
  };
  const painter = skinPainter(o.skin || "#d9a57f", joints, tips);
  return finish(sdf, prims, { max: [undefined, undefined, zCut + 0.4] }, o.resolution ?? 0.19, painter, detail, nails);
}

export function buildFoot(o = {}) {
  const s = { width: o.widthF ?? 1, len: o.lenF ?? 1, thick: o.thickF ?? 1 };
  const L = o.lenF ?? 1;
  const P = (p) => [p[0] * s.width, p[1] * s.thick, p[2] * L];
  const prims = [];
  prims.push(ellipsoid(P([0.3, 2.35, 1.5]), [3.2 * s.width, 1.95 * s.thick, 7.3 * L], 1.2)); // midfoot
  prims.push(ellipsoid(P([0.35, 3.0, 9.6]), [2.9 * s.width, 2.9 * s.thick, 3.2 * L], 1.3)); // heel
  prims.push(ellipsoid(P([2.4, 1.2, 2.5]), [1.7 * s.width, 1.2 * s.thick, 6.0 * L], 0.9)); // lateral band
  prims.push(ellipsoid(P([0.1, 1.5, -5.2]), [3.9 * s.width, 1.45 * s.thick, 2.6 * L], 1.0)); // ball of foot
  prims.push(ellipsoid(P([-0.4, 3.45, 4.3]), [2.3 * s.width, 1.75 * s.thick, 5.2 * L], 1.3)); // instep
  // Ankle and lower leg rising behind the foot
  prims.push(capsule(P([0.25, 5.8, 7.8]), [0.4, 24, 10.5 * L], 2.35 * s.thick, 3.0 * s.thick, 1.5, 1.1 * s.width, 1));
  prims.push(sphere(P([-2.3, 6.9, 8.0]), 0.75 * s.thick, 1.4)); // medial malleolus
  prims.push(sphere(P([2.3, 6.2, 8.8]), 0.7 * s.thick, 1.4)); // lateral malleolus
  prims.push(capsule(P([0.3, 5.2, 11.6]), P([0.35, 12, 12.4]), 1.05, 1.3, 1.0)); // achilles
  const toes = [
    { base: P([-2.55, 2.05, -6.6]), yaw: [-0.02, 0.0], pitch: [0.08, -0.18], len: [3.1, 2.7], rad: [1.18, 1.1, 0.98] },
    { base: P([-0.35, 1.75, -7.2]), yaw: [0.05, 0.05, 0.05], pitch: [0.14, -0.55, -0.12], len: [2.3, 1.35, 1.15], rad: [0.74, 0.7, 0.66, 0.62] },
    { base: P([1.3, 1.6, -6.6]), yaw: [0.12, 0.12, 0.12], pitch: [0.12, -0.55, -0.12], len: [2.0, 1.2, 1.05], rad: [0.71, 0.67, 0.63, 0.59] },
    { base: P([2.8, 1.45, -5.7]), yaw: [0.22, 0.22, 0.22], pitch: [0.1, -0.55, -0.12], len: [1.8, 1.1, 0.95], rad: [0.68, 0.64, 0.6, 0.56] },
    { base: P([3.95, 1.3, -4.5]), yaw: [0.38, 0.38, 0.38], pitch: [0.08, -0.5, -0.1], len: [1.5, 0.9, 0.85], rad: [0.64, 0.6, 0.56, 0.52] },
  ];
  const joints = [],
    tips = [],
    digits = [];
  toes.forEach((def, t) => {
    const dg = buildDigit({ ...def, len: def.len.map((l) => l / L) }, { ...s, len: L });
    digits.push(dg);
    const { pts, rad } = dg;
    for (let i = 0; i < pts.length - 1; i++)
      prims.push(capsule(pts[i], pts[i + 1], rad[i], rad[i + 1], i === 0 ? 0.75 : 0.14, 1.06, 0.92));
    for (let i = 1; i < pts.length - 1; i++) joints.push({ p: pts[i], r: rad[i], w: 0.9 });
    joints.push({ p: pts[0], r: rad[0] * 1.2, w: t === 0 ? 0.6 : 0.35 });
    const last = pts[pts.length - 1];
    tips.push({ p: last, r: rad[rad.length - 1] * 1.2 });
    // toe pad
    prims.push(ellipsoid(add(last, [0, -rad[rad.length - 1] * 0.25, 0.1]), [rad[rad.length - 1] * 0.95, rad[rad.length - 1] * 0.7, rad[rad.length - 1] * 0.95], 0.3));
  });
  // heel is naturally a little warmer
  tips.push({ p: P([0.35, 1.0, 11.6]), r: 2.4 });
  const zCut = 13.6,
    yCut = 11.5;
  const sdf = makeSDF(prims, (d, x, y, z) => {
    d = smax(d, 0.02 - y, 0.7); // flat sole on the floor
    d = Math.max(d, y - yCut);
    return Math.max(d, z - zCut);
  });
  const shape = o.nailShape === "almond" ? "round" : o.nailShape || "square";
  const nails = digits.map((dg, i) => {
    const big = i === 0;
    const fr = nailFrame(sdf, dg, big ? 0.34 : 0.3, 0, big ? 0.84 : 0.74, big ? 0.55 : 0.45);
    return { ...fr, digit: i, isThumb: big, shape, overhang: (o.nailLength ?? 0.2) * 0.2 * fr.halfW * 2 };
  });
  const detail = {
    joints: digits.flatMap((dg) =>
      dg.pts.slice(1, dg.pts.length - 1).map((p, idx) => ({ p, dir: dg.dirs[1 + idx] || dg.dirs[0], r: dg.rad[1 + idx] })),
    ),
  };
  const painter = skinPainter(o.skin || "#d9a57f", joints, tips);
  return finish(sdf, prims, { max: [undefined, yCut + 0.3, zCut + 0.3] }, o.resolution ?? 0.2, painter, detail, nails);
}

// Mirror a right-side limb into a left-side one.
export function mirrorLimb(m) {
  const positions = m.positions.slice();
  const normals = m.normals.slice();
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = -positions[i];
    normals[i] = -normals[i];
  }
  const indices = m.indices.slice();
  for (let i = 0; i < indices.length; i += 3) {
    const t = indices[i + 1];
    indices[i + 1] = indices[i + 2];
    indices[i + 2] = t;
  }
  const uvs = m.uvs.slice();
  for (let i = 0; i < uvs.length; i += 2) uvs[i] = 1 - uvs[i];
  const mx = (v) => [-v[0], v[1], v[2]];
  return {
    ...m,
    positions,
    normals,
    indices,
    uvs,
    bmin: [-m.bmax[0], m.bmin[1], m.bmin[2]],
    bmax: [-m.bmin[0], m.bmax[1], m.bmax[2]],
    nails: m.nails.map((n) => ({ ...n, origin: mx(n.origin), fwd: mx(n.fwd), up: mx(n.up) })),
    detail: { joints: m.detail.joints.map((j) => ({ ...j, p: mx(j.p), dir: mx(j.dir) })) },
    mirrored: true,
  };
}

// ---------- nail plate ----------
// A thin curved plate that wraps the fingertip, with rounded cuticle arc and
// a free edge shaped square / round / oval / almond. Local frame:
// x = across, y = up (away from finger), z = toward the tip.
export function nailGeometry({ R, halfW, bedLen, overhang = 0, shape = "oval", thick = 0.045, nu = 16, nv = 30 }) {
  const L = bedLen + Math.max(0, overhang);
  const thetaMax = Math.asin(Math.min(0.97, halfW / R));
  const ve = { square: 0.1, round: 0.26, oval: 0.4, almond: 0.62 }[shape] ?? 0.4;
  const vc = Math.min(0.3, (0.24 * halfW) / L);
  const width = (v) => {
    let w = 1;
    if (v < vc) w = Math.sqrt(Math.max(0, 1 - ((vc - v) / vc) ** 2));
    if (v > 1 - ve) {
      const t = (v - (1 - ve)) / ve;
      const e = shape === "almond" ? Math.pow(Math.max(0, 1 - Math.pow(t, 1.5)), 0.7) : Math.sqrt(Math.max(0, 1 - t * t));
      w = Math.min(w, shape === "square" ? Math.max(e, t < 0.7 ? 1 : e) : e);
    }
    return w;
  };
  const curve = 0.02 / Math.max(0.5, L);
  const rows = nv + 1,
    cols = nu + 1;
  const pos = [],
    nrm = [],
    uv = [];
  for (const layer of [0, 1]) {
    const r = R + (layer === 0 ? thick : 0);
    for (let iv = 0; iv < rows; iv++) {
      const v = (1 - Math.cos((Math.PI * iv) / nv)) / 2;
      const w = width(v);
      for (let iu = 0; iu < cols; iu++) {
        const u = -1 + (2 * iu) / nu;
        const sx = u * w;
        const th = sx * thetaMax;
        const f = v * L;
        pos.push(r * Math.sin(th), r * Math.cos(th) - R - curve * f * f, f);
        const nn = layer === 0 ? 1 : -1;
        nrm.push(Math.sin(th) * nn, Math.cos(th) * nn, 0);
        uv.push(0.5 + 0.5 * sx, 1 - v);
      }
    }
  }
  const idx = [];
  const at = (layer, iv, iu) => layer * rows * cols + iv * cols + iu;
  for (let iv = 0; iv < nv; iv++)
    for (let iu = 0; iu < nu; iu++) {
      const a = at(0, iv, iu),
        b = at(0, iv, iu + 1),
        c = at(0, iv + 1, iu + 1),
        d = at(0, iv + 1, iu);
      idx.push(a, d, c, a, c, b); // top faces up
      const a2 = at(1, iv, iu),
        b2 = at(1, iv, iu + 1),
        c2 = at(1, iv + 1, iu + 1),
        d2 = at(1, iv + 1, iu);
      idx.push(a2, c2, d2, a2, b2, c2);
    }
  // rim (sides)
  for (let iv = 0; iv < nv; iv++)
    for (const iu of [0, nu]) {
      const a = at(0, iv, iu),
        b = at(0, iv + 1, iu),
        c = at(1, iv + 1, iu),
        d = at(1, iv, iu);
      if (iu === 0) idx.push(a, c, b, a, d, c);
      else idx.push(a, b, c, a, c, d);
    }
  for (const iv of [0, nv])
    for (let iu = 0; iu < nu; iu++) {
      const a = at(0, iv, iu),
        b = at(0, iv, iu + 1),
        c = at(1, iv, iu + 1),
        d = at(1, iv, iu);
      if (iv === 0) idx.push(a, c, b, a, d, c);
      else idx.push(a, b, c, a, c, d);
    }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nrm),
    uvs: new Float32Array(uv),
    indices: new Uint16Array(idx),
    tipV: bedLen / L,
    length: L,
  };
}
