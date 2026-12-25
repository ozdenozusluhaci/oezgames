// scene3d.js — the 3D care studio (Three.js).
// Near-realistic hands/feet from anatomy.js, realistic skin shading,
// nails with lunula and free edge, interactive tools, basin, jacuzzi.
import * as THREE from "../vendor/three.module.js";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { buildHand, buildFoot, mirrorLimb, nailGeometry, hexToRgb } from "./anatomy.js";

// ---------------------------------------------------------------- helpers
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function colorTex(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
  }
  return t;
}
function mixHex(a, b, t) {
  const A = hexToRgb(a),
    B = hexToRgb(b);
  const h = (v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0");
  return "#" + h(lerp(A[0], B[0], t)) + h(lerp(A[1], B[1], t)) + h(lerp(A[2], B[2], t));
}
function lum(hex) {
  const c = hexToRgb(hex);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function disposeTree(root) {
  root?.traverse((o) => {
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      for (const k of ["map", "normalMap", "roughnessMap", "alphaMap", "bumpMap"]) if (m[k] && !m[k].userData?.shared) m[k].dispose();
      m.dispose();
    }
  });
}
function geoFrom(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(m.positions, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(m.normals, 3));
  if (m.colors) g.setAttribute("color", new THREE.BufferAttribute(m.colors, 3));
  if (m.uvs) g.setAttribute("uv", new THREE.BufferAttribute(m.uvs, 2));
  g.setIndex(new THREE.BufferAttribute(m.indices, 1));
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------- worker
let worker = null,
  reqId = 0;
const pending = new Map();
function localBuild(kind, opts) {
  return kind === "hand" ? buildHand(opts) : buildFoot(opts);
}
function buildLimb(kind, opts) {
  if (worker === null) {
    try {
      worker = new Worker(new URL("./limb-worker.js", import.meta.url), { type: "module" });
      worker.onmessage = (e) => {
        const p = pending.get(e.data.id);
        if (!p) return;
        pending.delete(e.data.id);
        if (e.data.error) p.reject(e.data.error);
        else p.resolve(e.data.m);
      };
      worker.onerror = () => {
        worker = false;
        for (const p of pending.values()) p.reject("worker");
        pending.clear();
      };
    } catch {
      worker = false;
    }
  }
  if (!worker) return Promise.resolve(localBuild(kind, opts));
  return new Promise((resolve, reject) => {
    const id = ++reqId;
    pending.set(id, { resolve, reject });
    worker.postMessage({ id, kind, opts });
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject("timeout");
      }
    }, 12000);
  }).catch(() => localBuild(kind, opts));
}

// ---------------------------------------------------------------- textures
// Micro detail for the skin: pores plus fine creases over every joint,
// drawn in the limb's own top-down UV space and turned into a normal map.
function skinDetailMap(limb, age) {
  const S = 512;
  const c = canvas(S, S),
    g = c.getContext("2d");
  const r = seeded(77);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 110 + Math.floor(r() * 36);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(r() * S, r() * S, 1 + (r() < 0.2 ? 1 : 0), 1);
  }
  const [bx0, , bz0] = limb.bmin,
    [bx1, , bz1] = limb.bmax;
  const toUV = (p) => [((p[0] - bx0) / (bx1 - bx0)) * S, ((p[2] - bz0) / (bz1 - bz0)) * S];
  const pxPerCm = S / Math.max(bx1 - bx0, bz1 - bz0);
  g.lineCap = "round";
  for (const j of limb.detail.joints) {
    const [cx, cy] = toUV(j.p);
    const ang = Math.atan2(j.dir[2], j.dir[0]);
    const px = -Math.sin(ang),
      pz = Math.cos(ang);
    const w = j.r * 1.25 * pxPerCm;
    const lines = 3 + Math.round(age * 3);
    for (let l = 0; l < lines; l++) {
      const off = (l - (lines - 1) / 2) * 0.13 * pxPerCm;
      const ox = Math.cos(ang) * off,
        oy = Math.sin(ang) * off;
      g.strokeStyle = `rgba(60,60,60,${0.35 + age * 0.3})`;
      g.lineWidth = 1.2;
      g.beginPath();
      const bend = (r() - 0.5) * 3;
      g.moveTo(cx + ox - px * w, cy + oy - pz * w);
      g.quadraticCurveTo(cx + ox + Math.cos(ang) * bend, cy + oy + Math.sin(ang) * bend, cx + ox + px * w, cy + oy + pz * w);
      g.stroke();
    }
  }
  // height -> normal
  const src = g.getImageData(0, 0, S, S).data;
  const out = g.createImageData(S, S);
  const H = (x, y) => src[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  const k = 2.2;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * k,
        dy = (H(x, y + 1) - H(x, y - 1)) * k;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * S + x) * 4;
      out.data[i] = ((-dx / l) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
function spriteTex(kind) {
  const c = canvas(64, 64),
    g = c.getContext("2d");
  g.translate(32, 32);
  if (kind === "sparkle") {
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,240,200,.8)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        rr = i % 2 ? 7 : 30;
      g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.fill();
  } else if (kind === "heart") {
    g.fillStyle = "#ff6f9f";
    g.beginPath();
    g.moveTo(0, 22);
    g.bezierCurveTo(-34, -2, -18, -30, 0, -12);
    g.bezierCurveTo(18, -30, 34, -2, 0, 22);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath();
    g.ellipse(-9, -10, 6, 4, -0.6, 0, TAU);
    g.fill();
  } else if (kind === "soft") {
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 31);
    gr.addColorStop(0, "rgba(255,255,255,.9)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(-32, -32, 64, 64);
  } else if (kind === "dust") {
    g.fillStyle = "rgba(255,245,235,.95)";
    g.beginPath();
    g.arc(0, 0, 10, 0, TAU);
    g.fill();
  } else if (kind === "drop") {
    const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 22);
    gr.addColorStop(0, "rgba(255,255,255,.95)");
    gr.addColorStop(0.5, "rgba(150,220,240,.7)");
    gr.addColorStop(1, "rgba(120,200,230,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, 22, 0, TAU);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function marbleTex() {
  const c = canvas(512, 512),
    g = c.getContext("2d");
  g.fillStyle = "#f3e4e2";
  g.fillRect(0, 0, 512, 512);
  const r = seeded(5);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(${200 + r() * 30},${170 + r() * 30},${180 + r() * 30},${0.12 + r() * 0.2})`;
    g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath();
    let x = r() * 512,
      y = r() * 512;
    g.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (r() - 0.3) * 90;
      y += (r() - 0.5) * 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return colorTex(c, 2);
}
function towelTex(color) {
  const c = canvas(256, 256),
    g = c.getContext("2d");
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  const r = seeded(9);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.05)";
    g.fillRect(r() * 256, r() * 256, 2, 2);
  }
  g.fillStyle = "rgba(255,255,255,.35)";
  g.fillRect(0, 26, 256, 10);
  g.fillRect(0, 42, 256, 4);
  return colorTex(c, 1);
}
function cucumberTex() {
  const c = canvas(128, 128),
    g = c.getContext("2d");
  g.translate(64, 64);
  g.fillStyle = "#2f7d32";
  g.beginPath();
  g.arc(0, 0, 63, 0, TAU);
  g.fill();
  g.fillStyle = "#b9e59b";
  g.beginPath();
  g.arc(0, 0, 56, 0, TAU);
  g.fill();
  g.fillStyle = "#e7f7c9";
  g.beginPath();
  g.arc(0, 0, 30, 0, TAU);
  g.fill();
  g.fillStyle = "#cfe8a8";
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    g.beginPath();
    g.ellipse(Math.cos(a) * 20, Math.sin(a) * 20, 5, 3, a, 0, TAU);
    g.fill();
  }
  return colorTex(c);
}

// ---------------------------------------------------------------- nail painting
const PAT = {};
function roundTop(g, W, H, y0) {
  const r = W * 0.5;
  g.beginPath();
  g.moveTo(0, y0 + r * 0.55);
  g.quadraticCurveTo(W / 2, y0 - r * 0.25, W, y0 + r * 0.55);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
}
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU,
      rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
}
function heart(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.6);
  g.bezierCurveTo(x - s * 1.1, y - s * 0.1, x - s * 0.55, y - s * 0.95, x, y - s * 0.35);
  g.bezierCurveTo(x + s * 0.55, y - s * 0.95, x + s * 1.1, y - s * 0.1, x, y + s * 0.6);
  g.fill();
}
function paintPolish(g, W, H, tipY, p, seed) {
  const r = seeded(seed);
  const hex = p.hex;
  const detail = lum(hex) > 0.62 ? "#e75480" : "#ffffff";
  const top = H * 0.035;
  g.save();
  roundTop(g, W, H, top);
  g.clip();
  const base = () => {
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, mixHex(hex, "#000000", 0.12));
    gr.addColorStop(0.45, hex);
    gr.addColorStop(1, mixHex(hex, "#000000", 0.1));
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  };
  switch (p.pattern) {
    case "french": {
      g.fillStyle = "rgba(255,210,215,.35)";
      g.fillRect(0, 0, W, H);
      g.fillStyle = hex;
      const y = Math.max(H * 0.45, tipY - H * 0.1);
      g.beginPath();
      g.moveTo(0, y - H * 0.06);
      g.quadraticCurveTo(W / 2, y + H * 0.08, W, y - H * 0.06);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.fill();
      break;
    }
    case "stripes":
      base();
      g.strokeStyle = detail;
      g.lineWidth = W * 0.09;
      for (let x = -H; x < W + H; x += W * 0.34) {
        g.beginPath();
        g.moveTo(x, H);
        g.lineTo(x + H * 0.6, 0);
        g.stroke();
      }
      break;
    case "dots":
      base();
      g.fillStyle = detail;
      for (let y = H * 0.12; y < H; y += W * 0.26)
        for (let x = (Math.round(y) % 2 ? W * 0.14 : W * 0.27); x < W; x += W * 0.28) {
          g.beginPath();
          g.arc(x, y, W * 0.06, 0, TAU);
          g.fill();
        }
      break;
    case "glitter":
      base();
      for (let i = 0; i < 260; i++) {
        g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.9)" : r() < 0.5 ? "rgba(255,225,140,.9)" : mixHex(hex, "#ffffff", 0.5);
        const s = 1 + r() * 2.5;
        g.fillRect(r() * W, r() * H, s, s);
      }
      break;
    case "hearts":
      base();
      g.fillStyle = detail;
      heart(g, W * 0.5, H * 0.52, W * 0.26);
      g.fillStyle = mixHex(detail, hex, 0.35);
      heart(g, W * 0.24, H * 0.24, W * 0.1);
      break;
    case "stars":
      base();
      g.fillStyle = "#ffd76a";
      star(g, W * 0.5, H * 0.48, W * 0.24);
      star(g, W * 0.22, H * 0.2, W * 0.09);
      star(g, W * 0.76, H * 0.76, W * 0.1);
      break;
    case "ombre": {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, mixHex(hex, "#fff6f2", 0.8));
      gr.addColorStop(0.55, mixHex(hex, "#fff6f2", 0.3));
      gr.addColorStop(1, hex);
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      break;
    }
    case "flowers": {
      base();
      const fx = W * 0.5,
        fy = H * 0.5,
        pr = W * 0.14;
      g.fillStyle = detail;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        g.beginPath();
        g.arc(fx + Math.cos(a) * pr, fy + Math.sin(a) * pr, pr * 0.8, 0, TAU);
        g.fill();
      }
      g.fillStyle = "#ffd24d";
      g.beginPath();
      g.arc(fx, fy, pr * 0.6, 0, TAU);
      g.fill();
      break;
    }
    case "rainbow": {
      const cols = ["#ff5a7a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"];
      cols.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(0, (i / cols.length) * H, W, H / cols.length + 1);
      });
      break;
    }
    default:
      base();
  }
  // soft highlight to read as glossy lacquer
  const hl = g.createLinearGradient(0, 0, W, 0);
  hl.addColorStop(0.18, "rgba(255,255,255,0)");
  hl.addColorStop(0.3, "rgba(255,255,255,.18)");
  hl.addColorStop(0.42, "rgba(255,255,255,0)");
  g.fillStyle = hl;
  g.fillRect(0, 0, W, H);
  g.restore();
}
PAT.paint = paintPolish;

// ---------------------------------------------------------------- Studio
export class Studio {
  constructor(canvasEl, cb = {}) {
    this.canvas = canvasEl;
    this.cb = cb;
    this.running = false;
    this.mode = "rotate";
    this.tool = null;
    this.yaw = 0;
    this.yawTarget = 0;
    this.zoom = 1;
    this.part = null;
    this.nails = [];
    this.skinMeshes = [];
    this.fx = [];
    this.bubbles = [];
    this.pointers = new Map();
    this.limbCache = {};
  }

  init() {
    const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
    this.lowEnd = lowEnd;
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.__OEZ_MAX_PR || (lowEnd ? 1.5 : 2)));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 0.95;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    const scene = (this.scene = new THREE.Scene());
    const pmrem = new THREE.PMREMGenerator(r);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.38;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(34, 1, 1, 400);
    // lights
    scene.add(new THREE.HemisphereLight(0xfff4f0, 0xd9b6bf, 0.55));
    const key = (this.key = new THREE.DirectionalLight(0xfff1e6, 2.6));
    key.position.set(-18, 42, 26);
    key.castShadow = true;
    key.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 120 });
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.04;
    key.shadow.radius = 4;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd9e6, 0.9);
    rim.position.set(20, 18, -30);
    scene.add(rim);
    // salon table
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(70, 70, 3, 72),
      new THREE.MeshPhysicalMaterial({ map: marbleTex(), roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    );
    table.scale.z = 0.62;
    table.position.y = -2.05;
    table.receiveShadow = true;
    scene.add(table);
    this.table = table;
    // shared textures
    this.tex = {
      sparkle: spriteTex("sparkle"),
      heart: spriteTex("heart"),
      soft: spriteTex("soft"),
      dust: spriteTex("dust"),
      drop: spriteTex("drop"),
    };
    Object.values(this.tex).forEach((t) => (t.userData.shared = true));
    this.buildProps();
    this.work = new THREE.Group();
    scene.add(this.work);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.bindPointer();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas.parentElement);
    document.addEventListener("visibilitychange", () => (document.hidden ? this.stop() : this.running && this.loop()));
    return true;
  }

  // decorative bottles and a little plant on the table
  buildProps() {
    const props = (this.props = new THREE.Group());
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.8, thickness: 0.6, ior: 1.45 });
    this.bottles = [];
    const cols = ["#e75480", "#c8102e", "#b69ae0"];
    cols.forEach((c, i) => {
      const b = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 3.4, 28), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, clearcoat: 1 }));
      body.position.y = 1.7;
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 3.6, 28), glass);
      shell.position.y = 1.8;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.6, 20), new THREE.MeshStandardMaterial({ color: 0x2b2130, roughness: 0.35, metalness: 0.2 }));
      cap.position.y = 5.3;
      b.add(body, shell, cap);
      b.traverse((o) => (o.castShadow = true));
      b.position.set(26 + i * 4.5, -0.55, -12 + i * 2.5);
      props.add(b);
      this.bottles.push(body);
    });
    // small flower pot
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.3, 4, 24), new THREE.MeshStandardMaterial({ color: 0xf7c6d3, roughness: 0.6 }));
    pot.position.set(-30, 1.45, -14);
    pot.castShadow = true;
    props.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6cbf84, roughness: 0.6 });
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), leafMat);
      leaf.scale.set(0.5, 1.6, 0.25);
      const a = (i / 7) * TAU;
      leaf.position.set(-30 + Math.cos(a) * 1.4, 5.8, -14 + Math.sin(a) * 1.4);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      props.add(leaf);
    }
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff8fb1, roughness: 0.5 }));
    bloom.position.set(-30, 8.4, -14);
    props.add(bloom);
    this.scene.add(props);
  }
  setBottleColor(hex) {
    this.bottles?.[0]?.material.color.set(hex);
  }

  // ------------------------------------------------ customer / part setup
  clearWork() {
    disposeTree(this.work);
    this.work.clear();
    this.nails = [];
    this.skinMeshes = [];
    this.bubbles = [];
    this.faceTargets = [];
    this.foam = null;
    this.water = null;
    this.basin = null;
    this.towelPad = null;
    this.toolMesh = null;
    this.spa = null;
    this.clearFx();
  }

  async prepare(customer, part) {
    this.customer = customer;
    this.clearWork();
    this.part = part;
    if (this.props) this.props.visible = part !== "spa";
    this.yaw = this.yawTarget = 0;
    this.zoom = 1;
    if (part === "spa") {
      this.buildSpa(customer);
    } else {
      const kind = part === "hands" ? "hand" : "foot";
      const key = customer.index + ":" + kind;
      let limb = this.limbCache[key];
      if (!limb) {
        const base = kind === "hand" ? customer.hand : customer.foot;
        limb = await buildLimb(kind, {
          ...base,
          skin: customer.skin,
          nailShape: customer.nailShape,
          nailLength: kind === "hand" ? customer.nailLength : 0.2,
          resolution: this.lowEnd ? (kind === "hand" ? 0.23 : 0.25) : kind === "hand" ? 0.19 : 0.21,
        });
        this.limbCache = { [key]: limb }; // keep only current customer
      }
      if (this.customer !== customer) return; // superseded
      this.buildLimbs(limb, kind, customer);
    }
    this.frame();
    this.setMode("rotate");
  }

  buildLimbs(right, kind, customer) {
    const left = mirrorLimb(right);
    const detail = skinDetailMap(right, customer.age);
    const skinMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.52,
      metalness: 0,
      sheen: 0.3,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(mixHex(customer.skin, "#ff8a70", 0.55)),
      specularIntensity: 0.42,
      clearcoat: 0.04,
      clearcoatRoughness: 0.6,
      normalMap: detail,
      normalScale: new THREE.Vector2(0.45, 0.45),
    });
    this.skinMat = skinMat;
    const spacing = kind === "hand" ? 10 : 7.2;
    const sleeveMat = new THREE.MeshStandardMaterial({ color: customer.outfit, roughness: 0.85, map: towelTex("#ffffff") });
    for (const [limb, x] of [[right, -spacing], [left, spacing]]) {
      const grp = new THREE.Group();
      const mesh = new THREE.Mesh(geoFrom(limb), skinMat);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.skin = true;
      grp.add(mesh);
      this.skinMeshes.push(mesh);
      // clothing that hides the cut edge
      if (kind === "hand") {
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.5, 14, 36, 1, true), sleeveMat);
        sleeve.material.side = THREE.DoubleSide;
        sleeve.rotation.x = Math.PI / 2 - 0.035;
        sleeve.scale.x = 1.42;
        sleeve.position.set(0, 1.75, 20);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.45, 12, 40), sleeveMat);
        cuff.scale.x = 1.42;
        cuff.position.set(0, 1.62, 13.1);
        sleeve.castShadow = cuff.castShadow = true;
        grp.add(sleeve, cuff);
      } else {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 3.6, 30, 36, 1, false), sleeveMat);
        leg.position.set(0.4, 23.6, 10.4);
        leg.rotation.x = 0.147;
        const roll = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.8, 12, 40), sleeveMat);
        roll.rotation.x = Math.PI / 2 + 0.147;
        roll.position.set(0.38, 8.9, 8.25);
        leg.castShadow = roll.castShadow = true;
        grp.add(leg, roll);
      }
      // nails
      for (const nf of limb.nails) {
        const n = this.makeNail(nf, customer, kind, limb.mirrored);
        grp.add(n.mesh);
      }
      grp.rotation.y = Math.PI; // fingertips / toes point to the player
      grp.position.x = x;
      this.work.add(grp);
    }
    // sort nails left-to-right on screen => indices 0..9
    this.work.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    this.nails.sort((a, b) => a.mesh.getWorldPosition(v).x - b.mesh.getWorldPosition(new THREE.Vector3()).x);
    this.nails.forEach((n, i) => (n.index = i));
    // towel under the limbs
    const towel = new THREE.Mesh(
      new THREE.BoxGeometry(kind === "hand" ? 46 : 36, 0.6, kind === "hand" ? 34 : 38),
      new THREE.MeshStandardMaterial({ map: towelTex("#f7c9d7"), roughness: 0.95 }),
    );
    towel.position.set(0, -0.32, kind === "hand" ? -4 : -2);
    towel.receiveShadow = true;
    this.towelPad = towel;
    this.work.add(towel);
    this.buildBasin(kind);
    this.buildFoam();
  }

  makeNail(nf, customer, kind, mirrored) {
    const c = canvas(96, 192);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.38,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
      specularIntensity: 0.6,
    });
    const deep = 1 - lum(customer.skin);
    const n = {
      frame: nf,
      overhang: nf.overhang,
      startOverhang: nf.overhang,
      targetOverhang: Math.max(0.12, nf.halfW * (kind === "hand" ? 0.28 : 0.12)),
      filed: 0,
      cuticle: 0,
      oldPolish: customer.oldPolish ? 1 : 0,
      oldHex: customer.oldPolish,
      polish: null,
      dry: 0,
      gem: null,
      seed: Math.floor(Math.random() * 1e6),
      canvas: c,
      texture,
      mat,
      bedColor: mixHex("#f0b6b0", customer.skin, 0.18 + deep * 0.25),
      freeEdge: "#f6efe4",
      skin: customer.skin,
      kind,
    };
    const geo = this.nailGeo(n);
    n.mesh = new THREE.Mesh(geo, mat);
    n.mesh.castShadow = true;
    n.mesh.userData.nail = n;
    const side = new THREE.Vector3().crossVectors(new THREE.Vector3(...nf.up), new THREE.Vector3(...nf.fwd));
    const m = new THREE.Matrix4().makeBasis(side, new THREE.Vector3(...nf.up), new THREE.Vector3(...nf.fwd));
    m.setPosition(...nf.origin);
    n.mesh.matrixAutoUpdate = false;
    n.mesh.matrix.copy(m);
    this.drawNail(n);
    this.nails.push(n);
    return n;
  }
  nailGeo(n) {
    const g = nailGeometry({ R: n.frame.R, halfW: n.frame.halfW, bedLen: n.frame.bedLen, overhang: n.overhang, shape: n.frame.shape });
    n.tipV = g.tipV;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(g.positions, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(g.normals, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(g.uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
    geo.computeBoundingSphere();
    return geo;
  }
  drawNail(n) {
    const c = n.canvas,
      g = c.getContext("2d"),
      W = c.width,
      H = c.height;
    const tipY = n.tipV * H;
    g.globalAlpha = 1;
    g.fillStyle = n.bedColor;
    g.fillRect(0, 0, W, H);
    // fine ridges
    g.globalAlpha = 0.05;
    for (let x = 0; x < W; x += 5) {
      g.fillStyle = (x / 5) % 2 ? "#ffffff" : "#6b3b3b";
      g.fillRect(x, 0, 2, H);
    }
    g.globalAlpha = 1;
    // lunula
    const lg = g.createRadialGradient(W / 2, 0, 1, W / 2, 0, H * 0.24);
    lg.addColorStop(0, "rgba(255,246,242,.9)");
    lg.addColorStop(0.72, "rgba(255,240,236,.55)");
    lg.addColorStop(1, "rgba(255,240,236,0)");
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H * 0.3);
    // pink-to-white transition and free edge
    const fe = g.createLinearGradient(0, tipY - H * 0.05, 0, tipY + H * 0.02);
    fe.addColorStop(0, "rgba(246,239,228,0)");
    fe.addColorStop(1, n.freeEdge);
    g.fillStyle = fe;
    g.fillRect(0, tipY - H * 0.05, W, H);
    // cuticle overgrowth (before care)
    if (n.cuticle < 1) {
      const r = seeded(n.seed);
      g.globalAlpha = (1 - n.cuticle) * 0.85;
      g.fillStyle = mixHex(n.skin, "#ffffff", 0.12);
      g.beginPath();
      g.moveTo(0, 0);
      for (let x = 0; x <= W; x += 6) g.lineTo(x, H * (0.04 + r() * 0.05));
      g.lineTo(W, 0);
      g.fill();
      g.globalAlpha = 1;
    }
    // old chipped polish
    if (n.oldPolish > 0.02 && n.oldHex) {
      g.save();
      roundTop(g, W, H, H * 0.05);
      g.clip();
      g.globalAlpha = n.oldPolish;
      g.fillStyle = mixHex(n.oldHex, "#808080", 0.18);
      g.fillRect(0, 0, W, H);
      const r = seeded(n.seed + 3);
      g.fillStyle = n.bedColor;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse(r() * W, H * (0.55 + r() * 0.45), 6 + r() * 12, 4 + r() * 10, r(), 0, TAU);
        g.fill();
      }
      g.restore();
    }
    if (n.polish) paintPolish(g, W, H, tipY, n.polish, n.seed);
    n.texture.needsUpdate = true;
    // material response
    const m = n.mat;
    if (n.polish) {
      const p = n.polish;
      m.roughness = lerp(0.3, 0.08, n.dry);
      m.clearcoat = 1;
      m.clearcoatRoughness = lerp(0.25, 0.02, n.dry);
      m.metalness = p.metal ? 0.65 : 0;
      m.iridescence = p.iris ? 1 : 0;
      m.iridescenceIOR = 1.6;
      m.sheen = p.pearl ? 0.8 : p.pattern === "glitter" ? 0.4 : 0;
      m.sheenColor?.set(p.pearl ? "#ffd8ef" : "#fff3c4");
    } else {
      m.roughness = 0.36;
      m.clearcoat = 0.3 + n.cuticle * 0.2;
      m.metalness = 0;
      m.iridescence = 0;
      m.sheen = 0;
    }
  }
  refreshNailGeometry(n) {
    const old = n.mesh.geometry;
    n.mesh.geometry = this.nailGeo(n);
    old.dispose();
  }

  buildBasin(kind) {
    const w = kind === "hand" ? 25 : 21,
      d = kind === "hand" ? 21 : 22;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new THREE.Vector2(0.4 + t * 0.6, lerp(-0.9, 7, t)));
    }
    const shell = new THREE.Mesh(
      new THREE.LatheGeometry(
        [new THREE.Vector2(0, -1), new THREE.Vector2(0.92, -1), new THREE.Vector2(1, -0.4), new THREE.Vector2(1.04, 5.5), new THREE.Vector2(1.1, 6.2), new THREE.Vector2(1.02, 6.3)],
        64,
      ),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1, transmission: 0.35, thickness: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    );
    shell.scale.set(w, 1, d);
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1, 64),
      new THREE.MeshStandardMaterial({ color: 0x5cc4dc, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 0.35 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.renderOrder = 2;
    water.scale.set(w * 0.99, d * 0.99, 1);
    water.position.y = kind === "hand" ? 1.7 : 3.2;
    water.userData.baseY = water.position.y;
    const basin = new THREE.Group();
    basin.add(shell, water);
    basin.position.z = kind === "hand" ? 2 : 1;
    basin.visible = false;
    this.basin = basin;
    this.water = water;
    this.work.add(basin);
  }
  buildFoam() {
    const geo = new THREE.SphereGeometry(0.5, 12, 10);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transmission: 0.2, transparent: true, opacity: 0.92, clearcoat: 1 });
    const foam = new THREE.InstancedMesh(geo, mat, 720);
    foam.count = 0;
    foam.frustumCulled = false;
    foam.userData.items = [];
    this.foam = foam;
    this.work.add(foam);
  }
  addFoam(point, normal, amount = 3) {
    const f = this.foam;
    if (!f) return;
    const items = f.userData.items;
    for (let i = 0; i < amount && items.length < 720; i++) {
      const c = this.work.worldToLocal(point.clone().addScaledVector(normal, 0.3)).add(new THREE.Vector3((Math.random() - 0.5) * 1.4, Math.random() * 0.4, (Math.random() - 0.5) * 1.4));
      // a little cluster of suds
      for (let k = 0; k < 3 && items.length < 720; k++)
        items.push({ p: c.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.7, Math.random() * 0.35, (Math.random() - 0.5) * 0.7)), s: 0.45 + Math.random() * 0.9, life: 1 });
    }
    this.syncFoam();
  }
  addFoamRandom(n = 3) {
    const m = this.skinMeshes[Math.floor(Math.random() * this.skinMeshes.length)];
    if (!m) return;
    const pos = m.geometry.attributes.position,
      nor = m.geometry.attributes.normal;
    for (let k = 0; k < n * 4 && n > 0; k++) {
      const i = Math.floor(Math.random() * pos.count);
      if (nor.getY(i) < 0.4) continue;
      const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (p.y > 4) continue;
      const nn = new THREE.Vector3().fromBufferAttribute(nor, i).transformDirection(m.matrixWorld);
      this.addFoam(p, nn, 1);
      n--;
    }
  }
  nailDust(n) {
    this.burst("dust", n.mesh.getWorldPosition(new THREE.Vector3()), 2);
  }
  fizz() {
    const y = this.water ? this.water.getWorldPosition(new THREE.Vector3()).y : 8;
    this.burst("sparkle", new THREE.Vector3(0, y + 1, -2), 14);
    this.burst("drop", new THREE.Vector3(6, y + 1, 0), 6);
  }
  setFoamLevel(t) {
    if (!this.foam) return;
    for (const it of this.foam.userData.items) it.life = t;
    if (t <= 0.01) this.foam.userData.items.length = 0;
    this.syncFoam();
  }
  syncFoam() {
    const f = this.foam,
      m = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    const items = f.userData.items;
    items.forEach((it, i) => {
      const s = it.s * it.life;
      m.compose(it.p, q, new THREE.Vector3(s, s * 0.8, s));
      f.setMatrixAt(i, m);
    });
    f.count = items.length;
    f.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------ spa
  buildSpa(customer) {
    const spa = (this.spa = new THREE.Group());
    const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 0.6, emissive: 0xfff0f4, emissiveIntensity: 0.18 });
    const outer = new THREE.MeshPhysicalMaterial({ color: 0xf9c9d8, roughness: 0.4, clearcoat: 0.6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd6ab52, metalness: 0.85, roughness: 0.25 });
    const prof = [
      [0, -2], [33, -2], [36, 0], [37, 12], [39, 13.5], [40.5, 13.2], [40.5, 12], [38.6, 11.5], [35.3, 1.2], [0, 1.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const tub = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), porcelain);
    tub.scale.z = 0.62;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(40.8, 38.5, 13.5, 96, 1, true), outer);
    skirt.scale.z = 0.62;
    skirt.position.y = 6.4;
    spa.add(skirt);
    tub.castShadow = tub.receiveShadow = true;
    spa.add(tub);
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(35.8, 72),
      new THREE.MeshPhysicalMaterial({ color: 0x8fd6e2, roughness: 0.04, transmission: 0.5, thickness: 6, transparent: true, opacity: 0.55, ior: 1.33 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.scale.y = 0.62;
    water.position.y = 1.4;
    water.visible = false;
    this.water = water;
    this.waterLevel = 0;
    spa.add(water);
    // faucet
    const faucet = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 9, 24), gold);
    post.position.y = 17;
    const spout = new THREE.Mesh(new THREE.TorusGeometry(4, 0.8, 16, 40, Math.PI), gold);
    spout.position.set(0, 21.5, 3.8);
    spout.rotation.y = Math.PI / 2;
    faucet.add(post, spout);
    faucet.position.set(0, 0, -23);
    spa.add(faucet);
    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.75, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xbdefff, transmission: 0.5, transparent: true, opacity: 0.7, roughness: 0.05 }),
    );
    stream.position.set(0, 11.5, -15.2);
    stream.visible = false;
    this.stream = stream;
    spa.add(stream);
    // bather: shoulders, neck, head in a towel turban
    const skin = new THREE.MeshPhysicalMaterial({ color: customer.skin, roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color(mixHex(customer.skin, "#ff8a70", 0.5)) });
    const bust = new THREE.Group();
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(11, 40, 28), skin);
    shoulders.scale.set(1.5, 0.62, 0.8);
    shoulders.position.y = 6;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 8, 28), skin);
    neck.position.y = 12;
    const head = new THREE.Mesh(new THREE.SphereGeometry(7.2, 48, 36), skin);
    head.scale.set(0.92, 1.08, 0.98);
    head.position.y = 21;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), skin);
    earL.scale.set(0.5, 1, 0.8);
    earL.position.set(-6.6, 21, 0);
    const earR = earL.clone();
    earR.position.x = 6.6;
    const towel = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, map: towelTex("#ffffff") });
    const turban = new THREE.Mesh(new THREE.SphereGeometry(7.6, 40, 28), towel);
    turban.scale.set(1.02, 0.85, 1.05);
    turban.position.set(0, 26.6, -1.2);
    const twist = new THREE.Mesh(new THREE.TorusGeometry(6.7, 1.6, 16, 48), towel);
    twist.rotation.x = Math.PI / 2 - 0.25;
    twist.position.set(0, 25, 0);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 16), towel);
    knot.position.set(1.2, 31.5, 1.8);
    // face: closed eyes, blush, smile
    const lineMat = new THREE.MeshStandardMaterial({ color: 0x3a2a26, roughness: 0.6 });
    const eyes = [];
    for (const sx of [-1, 1]) {
      const lid = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.2, 8, 20, Math.PI), lineMat);
      lid.position.set(sx * 2.6, 21.6, 6.8);
      lid.rotation.z = Math.PI;
      eyes.push(lid);
      const blush = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), new THREE.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: 0.35 }));
      blush.position.set(sx * 3.8, 19.3, 6.55);
      blush.rotation.y = sx * 0.45;
      bust.add(lid, blush);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.22, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0xb14a5a }));
    smile.position.set(0, 18, 7.1);
    smile.rotation.z = Math.PI;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), skin);
    nose.position.set(0, 20.2, 7.3);
    bust.add(shoulders, neck, head, earL, earR, turban, twist, knot, smile, nose);
    bust.traverse((o) => (o.castShadow = true));
    bust.position.set(0, -4.2, -10);
    bust.visible = false;
    this.bust = bust;
    spa.add(bust);
    // cucumber slices (placed by tapping the eyes)
    const cuc = cucumberTex();
    this.cucumbers = [];
    this.faceTargets = [];
    for (const sx of [-1, 1]) {
      const slice = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.5, 32), [
        new THREE.MeshStandardMaterial({ color: 0x2f7d32 }),
        new THREE.MeshStandardMaterial({ map: cuc, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: cuc, roughness: 0.5 }),
      ]);
      slice.rotation.x = Math.PI / 2 - 0.1;
      slice.position.set(sx * 2.6, 19.6, -2.6);
      slice.visible = false;
      this.cucumbers.push(slice);
      spa.add(slice);
      const target = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
      target.position.set(sx * 2.6, 19.6, -3.3);
      target.userData.eye = sx < 0 ? 0 : 1;
      this.faceTargets.push(target);
      spa.add(target);
    }
    // rubber duck
    const duck = new THREE.Group();
    const yellow = new THREE.MeshPhysicalMaterial({ color: 0xffd23f, roughness: 0.3, clearcoat: 0.8 });
    const db = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 18), yellow);
    db.scale.set(1.2, 0.8, 1);
    const dh = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18), yellow);
    dh.position.set(1.6, 2.2, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 16), new THREE.MeshStandardMaterial({ color: 0xff8a2a }));
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(3.4, 2.0, 0);
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), eyeM);
    e1.position.set(2.6, 2.8, 0.9);
    const e2 = e1.clone();
    e2.position.z = -0.9;
    duck.add(db, dh, beak, e1, e2);
    duck.rotation.y = -2.3;
    duck.position.set(15, 1.6, 6);
    duck.visible = false;
    this.duck = duck;
    spa.add(duck);
    // candles on the rim
    this.flames = [];
    [[-34, 5], [-30, -12], [32, -9]].forEach(([x, z], i) => {
      const cnd = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.2 + i, 20), new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.7 }));
      cnd.position.set(x, 13.6 + (3.2 + i) / 2, z);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.soft, color: 0xffb347, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      fl.scale.set(2.4, 3.4, 1);
      fl.position.set(x, 13.6 + 3.2 + i + 1.4, z);
      this.flames.push(fl);
      spa.add(cnd, fl);
    });
    // floating petals
    this.petals = [];
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xff7aa2, roughness: 0.5, side: THREE.DoubleSide });
    for (let i = 0; i < 16; i++) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(1.1, 12), petalMat);
      p.scale.set(1, 0.6, 1);
      p.rotation.x = -Math.PI / 2;
      p.rotation.z = Math.random() * TAU;
      p.position.set((Math.random() - 0.5) * 50, 0, (Math.random() - 0.5) * 26);
      p.visible = false;
      this.petals.push(p);
      spa.add(p);
    }
    // foam cloud for jets / bubble bath
    const foamGeo = new THREE.SphereGeometry(1, 12, 10);
    const foamMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, opacity: 0.9, clearcoat: 1 });
    const foam = new THREE.InstancedMesh(foamGeo, foamMat, 160);
    foam.count = 0;
    foam.userData.items = [];
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * TAU,
        rr = Math.sqrt(Math.random());
      foam.userData.items.push({
        x: Math.cos(a) * rr * 32,
        z: Math.sin(a) * rr * 19,
        s: 1.2 + Math.random() * 2.2,
        ph: Math.random() * TAU,
      });
    }
    this.spaFoam = foam;
    spa.add(foam);
    this.steam = [];
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.soft, transparent: true, opacity: 0, depthWrite: false }));
      s.scale.set(14, 14, 1);
      s.position.set((Math.random() - 0.5) * 50, 14, (Math.random() - 0.5) * 20);
      s.userData.ph = Math.random() * TAU;
      this.steam.push(s);
      spa.add(s);
    }
    spa.position.z = -2;
    this.work.add(spa);
    this.spaState = { level: 0, color: new THREE.Color(0x8fd6e2), target: new THREE.Color(0x8fd6e2), jets: 0, steam: 0 };
  }
  setWaterLevel(t) {
    if (!this.spa) return;
    this.waterLevel = t;
    this.water.position.y = 1.4 + clamp(t, 0, 1.15) * 11;
    this.water.visible = t > 0.01;
  }
  setStream(on) {
    if (this.stream) this.stream.visible = on;
  }
  setWaterColor(hex) {
    if (this.spaState) this.spaState.target.set(hex);
  }
  setJets(v) {
    if (this.spaState) this.spaState.jets = v;
  }
  showBather(on) {
    if (this.bust) this.bust.visible = on;
    if (this.duck) this.duck.visible = on;
    this.petals?.forEach((p) => (p.visible = on));
    if (this.spaState) this.spaState.steam = on ? 1 : 0;
  }
  placeCucumber(i) {
    if (this.cucumbers?.[i]) {
      this.cucumbers[i].visible = true;
      this.burst("sparkle", this.cucumbers[i].getWorldPosition(new THREE.Vector3()), 6);
    }
  }
  spawnPopBubbles(n = 8) {
    for (let i = 0; i < n; i++) this.spawnBubble();
  }
  spawnBubble() {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 600], clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 2.6, side: THREE.DoubleSide, emissive: 0xffe6f2, emissiveIntensity: 0.12 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(2 + Math.random() * 1.6, 24, 18), mat);
    b.position.set((Math.random() - 0.5) * 46, this.water.position.y + 2, (Math.random() - 0.5) * 22 + 2);
    b.userData = { bubble: true, vy: 2.4 + Math.random() * 2, ph: Math.random() * TAU };
    this.bubbles.push(b);
    this.spa.add(b);
  }
  popBubble(b) {
    this.burst("drop", b.getWorldPosition(new THREE.Vector3()), 8);
    this.spa.remove(b);
    b.geometry.dispose();
    b.material.dispose();
    this.bubbles = this.bubbles.filter((x) => x !== b);
  }

  // ------------------------------------------------ step visuals
  setBasin(on) {
    if (this.basin) this.basin.visible = on;
    if (this.towelPad) this.towelPad.visible = !on;
  }
  setWaterTint(hex) {
    this.water?.material.color.set(hex);
  }
  setSkinGloss(t) {
    if (!this.skinMat) return;
    this.skinMat.roughness = lerp(0.52, 0.34, t);
    this.skinMat.clearcoat = lerp(0.04, 0.3, t);
  }
  nailAt(i) {
    return this.nails.find((n) => n.index === i);
  }
  file(n, amt) {
    n.filed = clamp(n.filed + amt, 0, 1);
    n.overhang = lerp(n.startOverhang, n.targetOverhang, n.filed);
    this.refreshNailGeometry(n);
    this.drawNail(n);
  }
  pushCuticle(n, amt) {
    n.cuticle = clamp(n.cuticle + amt, 0, 1);
    this.drawNail(n);
  }
  removeOld(n, amt) {
    n.oldPolish = clamp(n.oldPolish - amt, 0, 1);
    this.drawNail(n);
  }
  paint(n, polish) {
    n.polish = { ...polish };
    n.dry = 0;
    this.drawNail(n);
    const p = n.mesh.getWorldPosition(new THREE.Vector3());
    this.burst("sparkle", p, 5);
  }
  setDry(t) {
    for (const n of this.nails)
      if (n.polish) {
        n.dry = t;
        const m = n.mat;
        m.roughness = lerp(0.3, 0.08, t);
        m.clearcoatRoughness = lerp(0.25, 0.02, t);
      }
    if (this.lamp) this.lamp.userData.glow = t;
  }
  toggleGem(n) {
    if (n.gem) {
      n.mesh.remove(n.gem);
      n.gem.geometry.dispose();
      n.gem.material.dispose();
      n.gem = null;
      return false;
    }
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.34 * Math.min(1.4, n.frame.halfW / 0.7), 0),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 0.6, iridescence: 1, thickness: 0.3, ior: 2.2 }),
    );
    gem.scale.y = 0.55;
    gem.position.set(0, 0.16, n.frame.bedLen * 0.35);
    n.mesh.add(gem);
    n.gem = gem;
    this.burst("sparkle", n.mesh.getWorldPosition(new THREE.Vector3()), 4);
    return true;
  }
  showDryer(on) {
    if (on && !this.lamp) {
      const lamp = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.TorusGeometry(this.part === "hands" ? 24 : 20, 3.2, 20, 60, Math.PI),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1 }),
      );
      shell.scale.set(1, 0.55, 1.2);
      const glow = new THREE.Mesh(
        new THREE.TorusGeometry(this.part === "hands" ? 24 : 20, 1.2, 12, 60, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xc9a0ff, transparent: true, opacity: 0.2 }),
      );
      glow.scale.set(1, 0.55, 1.2);
      glow.position.y = -1.2;
      lamp.add(shell, glow);
      lamp.position.set(0, 0, this.part === "hands" ? 4 : 0);
      lamp.userData = { glowMesh: glow, glow: 0 };
      this.lamp = lamp;
      this.work.add(lamp);
    }
    if (this.lamp) this.lamp.visible = on;
  }

  // ------------------------------------------------ effects
  burst(kind, pos, count = 6) {
    const map = this.tex[kind] || this.tex.sparkle;
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: kind === "sparkle" ? THREE.AdditiveBlending : THREE.NormalBlending }));
      const size = kind === "heart" ? 2.4 : kind === "dust" ? 0.35 : kind === "drop" ? 1.4 : 1.6;
      s.scale.set(size, size, 1);
      s.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.2, (Math.random() - 0.5) * 2));
      const v = kind === "dust" ? new THREE.Vector3((Math.random() - 0.5) * 6, -3 - Math.random() * 3, (Math.random() - 0.5) * 6) : new THREE.Vector3((Math.random() - 0.5) * 5, 5 + Math.random() * 6, (Math.random() - 0.5) * 5);
      this.fx.push({ s, v, life: 1, decay: kind === "heart" ? 0.6 : 1.1 });
      this.scene.add(s);
    }
  }
  hearts(count = 5) {
    const c = new THREE.Vector3(0, 6, 0);
    this.burst("heart", c, count);
  }
  celebrate() {
    for (const n of this.nails) this.burst("sparkle", n.mesh.getWorldPosition(new THREE.Vector3()), 2);
    this.hearts(6);
  }
  clearFx() {
    for (const f of this.fx) {
      this.scene?.remove(f.s);
      f.s.material.dispose();
    }
    this.fx = [];
  }

  // ------------------------------------------------ tools
  setTool(kind, colorHex) {
    if (this.toolMesh) {
      this.scene.remove(this.toolMesh);
      disposeTree(this.toolMesh);
      this.toolMesh = null;
    }
    this.tool = kind;
    if (!kind) return;
    const g = new THREE.Group();
    const M = (o) => new THREE.MeshPhysicalMaterial(o);
    if (kind === "sponge") {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 2.4, 8, 16), M({ color: 0xffe07a, roughness: 0.95 }));
      m.rotation.z = Math.PI / 2;
      m.scale.set(1, 1, 0.65);
      g.add(m);
    } else if (kind === "towel" || kind === "cotton") {
      const m = new THREE.Mesh(new THREE.SphereGeometry(kind === "towel" ? 2.6 : 1.3, 20, 14), new THREE.MeshStandardMaterial({ color: kind === "towel" ? 0xfde8ef : 0xffffff, roughness: 1, map: towelTex("#ffffff") }));
      m.scale.y = 0.5;
      g.add(m);
    } else if (kind === "file") {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 7), M({ color: 0xf59bc4, roughness: 0.9 }));
      m.rotation.y = 0.5;
      g.add(m);
    } else if (kind === "pusher") {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 7, 12), M({ color: 0xd9dde3, metalness: 0.9, roughness: 0.25 }));
      m.rotation.x = Math.PI / 2 - 0.5;
      g.add(m);
    } else if (kind === "cream") {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M({ color: 0xfffaf5, roughness: 0.2, clearcoat: 1 }));
      m.scale.y = 0.6;
      g.add(m);
    } else if (kind === "brush") {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 5, 12), M({ color: 0x2b2130 }));
      h.position.y = 2.6;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 12), M({ color: colorHex || 0xe75480, roughness: 0.2, clearcoat: 1 }));
      tip.rotation.x = Math.PI;
      h.rotation.z = -0.35;
      g.add(h, tip);
    }
    g.visible = false;
    g.traverse((o) => (o.castShadow = true));
    this.toolMesh = g;
    this.scene.add(g);
  }
  moveTool(hit) {
    const t = this.toolMesh;
    if (!t || !hit) return;
    const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    t.position.copy(hit.point).addScaledVector(n, this.tool === "brush" ? 0.6 : 0.9);
    t.visible = true;
  }

  // ------------------------------------------------ input
  setMode(mode) {
    // rotate | skin | nails | bubbles | face | none
    this.mode = mode;
  }
  bindPointer() {
    const el = this.canvas;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", (e) => {
      el.setPointerCapture?.(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
      if (this.pointers.size === 2) this.gesture = { d: this.pinchDist(), yaw: this.yawTarget, zoom: this.zoom, cx: this.pinchCx() };
      else this.handleMove(e, true);
    });
    el.addEventListener("pointermove", (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) {
        if (e.pointerType === "mouse") this.hover(e);
        return;
      }
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (this.pointers.size >= 2 && this.gesture) {
        const d = this.pinchDist();
        this.zoom = clamp(this.gesture.zoom * (this.gesture.d / Math.max(20, d)), 0.55, 1.35);
        this.yawTarget = clamp(this.gesture.yaw + (this.pinchCx() - this.gesture.cx) * 0.008, -0.9, 0.9);
        return;
      }
      if (this.mode === "rotate" || this.mode === "none") {
        if (this.mode === "rotate") this.yawTarget = clamp(this.yawTarget + dx * 0.008, -0.9, 0.9);
        return;
      }
      this.handleMove(e, false, Math.hypot(dx, dy));
    });
    const end = (e) => {
      const p = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.gesture = null;
      if (this.toolMesh) this.toolMesh.visible = false;
      if (p && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 10 && performance.now() - p.t0 < 450) this.handleTap(e);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && this.toolMesh && (this.toolMesh.visible = false));
    el.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.zoom = clamp(this.zoom * (e.deltaY > 0 ? 1.08 : 0.92), 0.55, 1.35);
      },
      { passive: false },
    );
  }
  pinchDist() {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  pinchCx() {
    const [a, b] = [...this.pointers.values()];
    return (a.x + b.x) / 2;
  }
  pick(e, targets) {
    const r = this.canvas.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObjects(targets, false)[0] || null;
  }
  nailHit(e) {
    const hit = this.pick(e, [...this.nails.map((n) => n.mesh), ...this.skinMeshes]);
    if (!hit) return null;
    if (hit.object.userData.nail) return { hit, nail: hit.object.userData.nail };
    // near a fingertip counts as that nail (easier on small screens)
    let best = null,
      bd = 2.4;
    const v = new THREE.Vector3();
    for (const n of this.nails) {
      const d = n.mesh.getWorldPosition(v).distanceTo(hit.point);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best ? { hit, nail: best } : { hit, nail: null };
  }
  handleMove(e, first, dist = 0) {
    if (this.mode === "skin") {
      const hit = this.pick(e, this.skinMeshes);
      if (hit) {
        this.moveTool(hit);
        const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        this.cb.onRub?.({ kind: "skin", dist: first ? 4 : dist, point: hit.point, normal: n });
      }
    } else if (this.mode === "nails") {
      const r = this.nailHit(e);
      if (r) {
        this.moveTool(r.hit);
        if (r.nail) this.cb.onRub?.({ kind: "nail", nail: r.nail, index: r.nail.index, dist: first ? 6 : dist, first });
      }
    }
  }
  hover(e) {
    if (this.mode !== "skin" && this.mode !== "nails") return;
    const hit = this.pick(e, this.mode === "skin" ? this.skinMeshes : [...this.nails.map((n) => n.mesh), ...this.skinMeshes]);
    if (hit) this.moveTool(hit);
    else if (this.toolMesh) this.toolMesh.visible = false;
  }
  handleTap(e) {
    if (this.mode === "bubbles") {
      const hit = this.pick(e, this.bubbles);
      if (hit) this.cb.onBubble?.(hit.object);
    } else if (this.mode === "face") {
      const hit = this.pick(e, this.faceTargets || []);
      if (hit) this.cb.onEye?.(hit.object.userData.eye);
    }
  }

  // ------------------------------------------------ camera / loop
  frame() {
    const f =
      this.part === "spa"
        ? { c: [0, 10, -4], w: 44, d: 34, elev: 0.5 }
        : this.part === "hands"
          ? { c: [0, 1, -0.5], w: 19.5, d: 15, elev: 0.95 }
          : { c: [0, 1.5, 5.8], w: 14.4, d: 10, elev: 0.8 };
    this.view = f;
    this.resize();
  }
  resize() {
    if (!this.renderer) return;
    const p = this.canvas.parentElement;
    const w = Math.max(50, p.clientWidth),
      h = Math.max(50, p.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const f = this.view || { c: [0, 1, 0], w: 22, d: 16, elev: 0.9 };
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    const dW = f.w / Math.tan(hf);
    const dD = (f.d * Math.sin(f.elev) + 4) / Math.tan(vf);
    this.baseDist = Math.max(dW, dD) * 1.02;
    this.placeCamera();
  }
  placeCamera() {
    const f = this.view || { c: [0, 1, 0], elev: 0.9 };
    const d = this.baseDist * this.zoom;
    this.camera.position.set(f.c[0], f.c[1] + Math.sin(f.elev) * d, f.c[2] + Math.cos(f.elev) * d);
    this.camera.lookAt(f.c[0], f.c[1], f.c[2]);
  }
  resetView() {
    this.yawTarget = 0;
    this.zoom = 1;
  }
  rotate(d) {
    this.yawTarget = clamp(this.yawTarget + d, -0.9, 0.9);
  }
  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.loop();
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
  loop() {
    cancelAnimationFrame(this.raf);
    if (!this.running || document.hidden) return;
    this.raf = requestAnimationFrame(() => this.loop());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.tick(dt, now / 1000);
    this.renderer.render(this.scene, this.camera);
  }
  tick(dt, t) {
    this.yaw = lerp(this.yaw, this.yawTarget, 1 - Math.pow(0.001, dt));
    this.work.rotation.y = this.yaw;
    this.placeCamera();
    // water shimmer
    if (this.water?.visible && this.part !== "spa") this.water.position.y = this.water.userData.baseY + Math.sin(t * 2) * 0.05;
    // effects
    for (const f of this.fx) {
      f.life -= dt * f.decay;
      f.s.position.addScaledVector(f.v, dt);
      f.v.multiplyScalar(0.96);
      f.s.material.opacity = Math.max(0, f.life);
    }
    const dead = this.fx.filter((f) => f.life <= 0);
    if (dead.length) {
      for (const f of dead) {
        this.scene.remove(f.s);
        f.s.material.dispose();
      }
      this.fx = this.fx.filter((f) => f.life > 0);
    }
    if (this.lamp?.visible) this.lamp.userData.glowMesh.material.opacity = 0.2 + this.lamp.userData.glow * 0.5 + Math.sin(t * 8) * 0.05;
    if (this.spa) this.tickSpa(dt, t);
  }
  tickSpa(dt, t) {
    const s = this.spaState;
    s.color.lerp(s.target, 1 - Math.pow(0.05, dt));
    this.water.material.color.copy(s.color);
    const wy = this.water.position.y;
    const f = this.spaFoam,
      m = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    const show = s.jets > 0 || s.bath;
    let k = 0;
    if (show)
      for (const it of f.userData.items) {
        const churn = s.jets * (0.6 + Math.sin(t * 7 + it.ph) * 0.4);
        const sc = it.s * (s.bath ? 1 : 0.5) * (0.7 + churn * 0.5);
        m.compose(new THREE.Vector3(it.x + Math.sin(t * 2 + it.ph) * churn, wy + 0.3 + churn * 0.8, it.z), q, new THREE.Vector3(sc, sc * 0.7, sc));
        f.setMatrixAt(k++, m);
      }
    f.count = k;
    f.instanceMatrix.needsUpdate = true;
    for (const p of this.petals) p.position.y = wy + 0.12 + Math.sin(t + p.position.x) * 0.1;
    if (this.duck?.visible) {
      this.duck.position.y = wy + 0.8 + Math.sin(t * 1.6) * 0.3;
      this.duck.rotation.z = Math.sin(t * 1.3) * 0.08;
    }
    this.flames.forEach((fl, i) => fl.scale.set(2.2 + Math.sin(t * 9 + i) * 0.25, 3.3 + Math.sin(t * 11 + i) * 0.35, 1));
    this.steam.forEach((st) => {
      const ph = (t * 0.25 + st.userData.ph) % 1;
      st.position.y = wy + 4 + ph * 18;
      st.material.opacity = s.steam * Math.sin(ph * Math.PI) * 0.22;
    });
    for (const b of this.bubbles) {
      b.position.y += dt * b.userData.vy;
      b.position.x += Math.sin(t * 2 + b.userData.ph) * dt * 1.5;
      if (b.position.y > wy + 26) b.position.y = wy + 1.5;
    }
    if (this.stream?.visible) this.stream.scale.x = this.stream.scale.z = 1 + Math.sin(t * 30) * 0.06;
  }

  // Render once and return a small JPEG for the in-app gallery.
  snapshot(maxW = 420) {
    try {
      this.renderer.render(this.scene, this.camera);
      const src = this.renderer.domElement;
      const s = Math.min(1, maxW / src.width);
      const c = canvas(Math.round(src.width * s), Math.round(src.height * s));
      const g = c.getContext("2d");
      const bg = g.createLinearGradient(0, 0, 0, c.height);
      bg.addColorStop(0, "#fde7ee");
      bg.addColorStop(1, "#f3d7e3");
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(src, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.82);
    } catch {
      return null;
    }
  }
}
export { PAT };
