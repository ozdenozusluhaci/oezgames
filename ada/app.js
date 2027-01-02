import '/icons/set/icons.js';
import * as THREE from './three.module.min.js';

// ---------- language ----------
let savedLang = null; try { savedLang = localStorage.getItem('oez.lang'); } catch (e) { /* ignore */ }
const LANGS = [['tr','Türkçe'],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['it','Italiano'],['nl','Nederlands']];
const OK = LANGS.map(l => l[0]);
const navL = (navigator.languages || [navigator.language || 'en']).map(x => String(x).slice(0, 2).toLowerCase()).find(x => OK.includes(x));
let urlLang = null; try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) { /* ignore */ }
if (OK.includes(urlLang)) { try { localStorage.setItem('oez.lang', urlLang); } catch (e) { /* ignore */ } }
const LANG = OK.includes(urlLang) ? urlLang : OK.includes(savedLang) ? savedLang : (navL || 'en');
document.documentElement.lang = LANG;
import { MORE_TEXTS, GAME_TEXTS } from './lang.js';
import { BRAND, TEXTS, GAMES, BOOKS, SHOWCASE, GAMES_ADDRESS, AMAZON_AUTHOR, EDU_APPS, SOCIAL, NEWS, SHOWS, YT, AMAZON_STORES, AUDIOBOOKS, AUDIO_SHELVES, FREE_READS, SONGS, GAME_CATS } from './site.config.js';
const fillBrand = (o) => { for (const k in o) { if (typeof o[k] === 'string') o[k] = o[k].replace(/\{brand\}/g, BRAND.name); else if (o[k] && typeof o[k] === 'object') fillBrand(o[k]); } return o; };
const deep = (b, o) => { const r = { ...b }; for (const k in (o || {})) r[k] = (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? deep(b[k] || {}, o[k]) : o[k]; return r; };
const S = fillBrand(deep(TEXTS.en, TEXTS[LANG] || MORE_TEXTS[LANG]));
const L = (x) => (x && (x[LANG] || (GAME_TEXTS[x.f] || {})[LANG] || x.en)) || '';
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

// ---------- dom ----------
const $ = (id) => document.getElementById(id);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = (msg) => { $('live').textContent = ''; setTimeout(() => { $('live').textContent = msg; }, 60); };
let annT = 0;
function announce(msg, ms = 3200) {
  const a = $('announce');
  a.innerHTML = '<span class="bell">🔔</span>' + msg.replace(/</g, '&lt;');
  a.classList.remove('hidden'); a.style.opacity = 1;
  clearTimeout(annT); annT = setTimeout(() => { a.style.opacity = 0; setTimeout(() => a.classList.add('hidden'), 400); }, ms);
  live(msg);
}
const show = (id, on = true) => $(id).classList.toggle('hidden', !on);

// ---------- three setup ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffd9e3, 90, 320);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 1200);

// sky dome
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#8fc8ff') }, mid: { value: new THREE.Color('#ffc9dc') }, bot: { value: new THREE.Color('#ffe7c4') } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.55, h)) : mix(mid, bot, smoothstep(0.0, -0.3, h)); gl_FragColor = vec4(c,1.0); }'
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat));

scene.add(new THREE.HemisphereLight(0xfff0f5, 0x7fa86a, 1.15));
const sun = new THREE.DirectionalLight(0xffdcb0, 2.3);
{ const fill = new THREE.DirectionalLight(0xbfd8ff, 0.45); fill.position.set(50, 25, -40); scene.add(fill); }
sun.position.set(-40, 60, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 200 });
sun.shadow.bias = -0.0006;
scene.add(sun);

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, flatShading: false, ...o });
// soft painted ground textures (procedural, no downloads)
function groundTex(base, dots, n, rep) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { x.fillStyle = dots[i % dots.length]; x.globalAlpha = 0.15 + Math.random() * 0.25; const r = 1 + Math.random() * 3.5; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, r, r * (0.5 + Math.random()), Math.random() * 3, 0, 7); x.fill(); }
  x.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t;
}
const grassTex = groundTex('#ffffff', ['#7fb865', '#a9df8a', '#6fa95a', '#c2ec9f'], 900, 6);
const sandTex = groundTex('#ffffff', ['#e0bf86', '#fff1cf', '#cfa66a'], 900, 8);
const add = (obj, parent = scene) => { obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); parent.add(obj); return obj; };

// ---------- sea ----------
const seaGeo = new THREE.PlaneGeometry(700, 700, 90, 90); seaGeo.rotateX(-Math.PI / 2);
const seaBase = seaGeo.attributes.position.array.slice();
const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: '#4cc3e0', roughness: 0.2, metalness: 0.08, flatShading: true }));
sea.receiveShadow = true; scene.add(sea);

{ const sh = new THREE.Mesh(new THREE.CircleGeometry(56, 64), new THREE.MeshStandardMaterial({ color: '#a8ecf2', transparent: true, opacity: 0.55, roughness: 0.3 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.15; scene.add(sh); }
// ---------- island ----------
const ISL = 34;
function blobRadius(a) { return 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2) + 0.03 * Math.sin(a * 9); }
function islandLayer(r, h, y, color, seg = 64, map = null) {
  const g = new THREE.CylinderGeometry(r, r * 1.04, h, seg, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); const a = Math.atan2(z, x); const k = blobRadius(a);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(color, map ? { map } : {})); m.position.y = y; m.receiveShadow = true; m.castShadow = true; scene.add(m); return m;
}
islandLayer(ISL + 6, 2.2, -0.2, '#f3d9a4', 96, sandTex);   // sand
islandLayer(ISL + 1.5, 1.6, 0.9, '#e8c98f');  // dune edge
islandLayer(ISL, 2.4, 1.5, '#8fd16f', 96, grassTex);        // grass
const TOP = 2.7;
// small hills
const hills = [[-8, -6, 7, '#7cc562'], [6, 9, 6, '#86cb6a'], [-14, 12, 5, '#7cc562'], [12, -12, 5.5, '#90d473']].map(([x, z, r, c]) => {
  const h = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(c));
  h.scale.y = 0.38; h.position.set(x, TOP - 0.1, z); add(h); h.userData.r = r; return h;
});

// ---------- railway ----------
const trackPts = [];
for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2;
  const r = 26.5 * blobRadius(a) * (1 + 0.04 * Math.sin(a * 2));
  trackPts.push(new THREE.Vector3(Math.cos(a) * r, TOP + 0.05, Math.sin(a) * r));
}
const track = new THREE.CatmullRomCurve3(trackPts, true, 'catmullrom', 0.5);
const TRACK_LEN = track.getLength();
const UP = new THREE.Vector3(0, 1, 0);
function offsetCurve(curve, off, y = 0, n = 300) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n; const p = curve.getPointAt(t); const tg = curve.getTangentAt(t);
    const side = new THREE.Vector3().crossVectors(tg, UP).normalize();
    pts.push(p.clone().addScaledVector(side, off).add(new THREE.Vector3(0, y, 0)));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}
// ballast
const ballast = new THREE.Mesh(new THREE.TubeGeometry(offsetCurve(track, 0, -0.05), 300, 1.25, 4, true), mat('#c9b9a3'));
ballast.scale.y = 0.25; ballast.position.y = TOP * 0.75; ballast.receiveShadow = true; scene.add(ballast);
[-0.55, 0.55].forEach(o => {
  const rail = new THREE.Mesh(new THREE.TubeGeometry(offsetCurve(track, o, 0.28), 400, 0.07, 5, true), new THREE.MeshStandardMaterial({ color: '#8a8f99', metalness: 0.7, roughness: 0.35 }));
  rail.castShadow = true; scene.add(rail);
});
{ // sleepers
  const n = Math.floor(TRACK_LEN / 0.9);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.16, 0.34), mat('#8b5a3c'), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const t = i / n, p = track.getPointAt(t), tg = track.getTangentAt(t);
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg);
    m4.compose(p.clone().add(new THREE.Vector3(0, 0.12, 0)), q, s); sl.setMatrixAt(i, m4);
  }
  sl.receiveShadow = true; scene.add(sl);
}

// ---------- labels ----------
function labelSprite(text, { bg = '#fff8ee', fg = '#2b2018', size = 64, scale = 1 } = {}) {
  // a leading emoji is swapped for our own drawn icon (window.OEZ_ICONS)
  const IC = window.OEZ_ICONS || {}; let icon = null;
  const mm = text.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
  if (mm && IC[mm[1].replace(/\uFE0F/g, '')]) { icon = IC[mm[1].replace(/\uFE0F/g, '')]; text = text.slice(mm[0].length); }
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  const iw = icon ? size * 1.25 : 0;
  const w = Math.ceil(ctx.measureText(text).width) + size * 1.2 + iw, h = Math.ceil(size * 1.7);
  c.width = w; c.height = h;
  const paint = (img) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = `800 ${size}px system-ui, sans-serif`;
    ctx.fillStyle = bg; const r = h / 2;
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, h, r); ctx.arcTo(w, h, 0, h, r); ctx.arcTo(0, h, 0, 0, r); ctx.arcTo(0, 0, w, 0, r); ctx.fill();
    if (img) ctx.drawImage(img, size * 0.55, (h - size * 1.1) / 2, size * 1.1, size * 1.1);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, (w + iw) / 2, h / 2 + size * 0.04);
  };
  paint(null);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  if (icon) { const img = new Image(); img.onload = () => { paint(img); tex.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(icon.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ')); }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false }));
  sp.scale.set(w / h * 0.95 * scale, 0.95 * scale, 1); sp.renderOrder = 10; return sp;
}

// ---------- stops ----------
const STOPS = [
  { k: 'station', t: 0.0 }, { k: 'village', t: 0.2 }, { k: 'library', t: 0.39 }, { k: 'vitrin', t: 0.55 }, { k: 'stage', t: 0.7 }, { k: 'atelier', t: 0.85 }
];
const stopBy = (k) => STOPS.find(s => s.k === k);
const outward = (p) => new THREE.Vector3(p.x, 0, p.z).normalize();

function platform(stop, color = '#e9d6b8') {
  const p = track.getPointAt(stop.t), tg = track.getTangentAt(stop.t), n = outward(p);
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 8), mat(color)); base.position.y = 0.35; g.add(base);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 8), mat('#ffd25e')); edge.position.set(-1.2, 0.72, 0); g.add(edge);
  g.position.copy(p).addScaledVector(n, 2.2); g.position.y = TOP;
  g.lookAt(g.position.clone().add(tg)); add(g);
  const lab = labelSprite(S[stop.k] || stop.k, { scale: 1.1 }); lab.position.copy(g.position).add(new THREE.Vector3(0, 4.2, 0)).addScaledVector(n, 1); scene.add(lab);
  return { g, p, n, tg };
}
// main station with roof + clock
{
  const st = platform(stopBy('station'), '#f0dcc0');
  const roofG = new THREE.Group();
  for (const z of [-3, 3]) for (const x of [-0.9, 0.9]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), mat('#7a4b2a')); post.position.set(x, 2.3, z); roofG.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 8.8), mat('#d8402f')); roof.position.y = 4; roof.rotation.z = 0.12; roofG.add(roof);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 24), mat('#fff8ee')); clock.rotation.z = Math.PI / 2; clock.position.set(0, 3.2, 0); roofG.add(clock);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 2.2), mat('#a86b3c')); bench.position.set(0.6, 0.95, 1.8); roofG.add(bench);
  st.g.add(roofG); add(roofG, st.g);
  // little station house
  const house = new THREE.Group();
  const hb = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 5), mat('#fff1dc')); hb.position.y = 1.5; house.add(hb);
  const hr = new THREE.Mesh(new THREE.ConeGeometry(3.9, 2, 4), mat('#d8402f')); hr.position.y = 4; hr.rotation.y = Math.PI / 4; hr.scale.z = 1.3; house.add(hr);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 1), mat('#7a4b2a')); door.position.set(-2.01, 0.8, 0); house.add(door);
  house.position.copy(st.g.position).addScaledVector(st.n, 4.5); house.position.y = TOP;
  house.lookAt(house.position.clone().addScaledVector(st.n, -1)); add(house);
  const sign = labelSprite(BRAND.name, { bg: '#d8402f', fg: '#fff', size: 72, scale: 1.5 });
  sign.position.copy(house.position).add(new THREE.Vector3(0, 6.6, 0)); scene.add(sign);
}
platform(stopBy('village'), '#f1e2c8');
platform(stopBy('library'), '#efe0c9');
platform(stopBy('stage'), '#f3dcc8');
platform(stopBy('vitrin'), '#eae4f5');
platform(stopBy('atelier'), '#e8dccd');

// ---------- scenery: trees ----------
const treeSpots = [];
function okSpot(x, z) {
  const r = Math.hypot(x, z); if (r > ISL - 3) return false;
  for (const s of treeSpots) if (Math.hypot(s[0] - x, s[1] - z) < 2.6) return false;
  // keep away from track
  let near = false; for (let i = 0; i < 60; i++) { const p = track.getPointAt(i / 60); if (Math.hypot(p.x - x, p.z - z) < 4) { near = true; break; } }
  return !near;
}
function tree(x, z, s = 1, kind = 0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.32 * s, 1.6 * s, 6), mat('#8b5a3c')); trunk.position.y = 0.8 * s; g.add(trunk);
  const cols = kind === 1 ? ['#ffb7cf', '#ff9fc0', '#ffc8da'] : kind === 2 ? ['#f2a65a', '#e98a4a', '#f6c06b'] : ['#6cc35a', '#5bb34e', '#7fd068'];
  const blobs = [[0, 2.2, 0, 1.15], [0.6, 1.9, 0.3, 0.8], [-0.55, 2.0, -0.2, 0.85], [0.1, 2.9, 0.1, 0.75]];
  blobs.push([-0.2, 2.5, 0.6, 0.7]);
  blobs.forEach(([bx, by, bz, br], i) => { const c = new THREE.Color(cols[i % 3]).offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * 0.06); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br * s, 3), mat(c, { roughness: 0.9 })); b.position.set(bx * s, by * s, bz * s); g.add(b); });
  g.position.set(x, TOP - 0.05, z); g.rotation.y = Math.random() * 6; add(g); treeSpots.push([x, z]);
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- funfair (lunapark) ----------
const vStop = stopBy('village');
const vP = track.getPointAt(vStop.t);
const VC = outward(vP).multiplyScalar(11.5); VC.y = TOP;
// education & culture village centre (at the old library stop) and its little ring road for the open car
const sP = track.getPointAt(stopBy('library').t);
const VC2 = outward(sP).multiplyScalar(17); VC2.y = TOP;
const ROAD_R = 3.9;
const roadPts = [];
for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; roadPts.push(new THREE.Vector3(VC2.x + Math.cos(a) * ROAD_R, TOP + 0.06, VC2.z + Math.sin(a) * ROAD_R)); }
const road = new THREE.CatmullRomCurve3(roadPts, true);
const PARK_R = 8.2;
const pF = new THREE.Vector3(vP.x - VC.x, 0, vP.z - VC.z).normalize(); // towards the gate / railway
const pS = new THREE.Vector3().crossVectors(UP, pF).normalize();
const PP = (a, b, y = 0) => VC.clone().addScaledVector(pF, a).addScaledVector(pS, b).setY(TOP + y);
const faceOut = (o) => { o.lookAt(o.position.clone().add(pF)); return o; };
hills.forEach(h => { if (Math.hypot(h.position.x - VC.x, h.position.z - VC.z) < h.userData.r + PARK_R) h.visible = false; });
function stripeTex(c1, c2, n = 12, w = 256, h = 64) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? c2 : c1; x.fillRect(i * w / n, 0, w / n + 1, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const park = {};
{ // ground + fence
  const g = new THREE.Mesh(new THREE.CylinderGeometry(PARK_R, PARK_R, 0.1, 48), mat('#f3e1bc', { flatShading: false })); g.position.copy(VC).setY(TOP + 0.03); add(g);
  const gateA = Math.atan2(pF.z, pF.x), N = 44;
  const postM = mat('#fff8ee'), railM = mat('#d8402f');
  const ang = (i) => (i / N) * Math.PI * 2;
  const gap = (a) => { let d = Math.abs(((a - gateA + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return d < 0.26; };
  for (let i = 0; i < N; i++) {
    const a0 = ang(i), a1 = ang(i + 1); if (gap(a0) || gap(a1)) continue;
    const p0 = new THREE.Vector3(VC.x + Math.cos(a0) * PARK_R, TOP, VC.z + Math.sin(a0) * PARK_R);
    const p1 = new THREE.Vector3(VC.x + Math.cos(a1) * PARK_R, TOP, VC.z + Math.sin(a1) * PARK_R);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 6), postM); post.position.copy(p0).setY(TOP + 0.65); add(post);
    const len = p0.distanceTo(p1);
    for (const y of [0.55, 1.05]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.07), i % 2 ? railM : mat('#ffd25e')); r.position.copy(p0).lerp(p1, 0.5).setY(TOP + y); r.lookAt(p1.x, TOP + y, p1.z); r.rotateY(Math.PI / 2); add(r); }
  }
}
{ // entrance arch
  const gp = PP(PARK_R, 0);
  for (const sg of [-1, 1]) { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.6, 10), mat(sg < 0 ? '#ff9fc4' : '#7fd3ef')); pil.position.copy(gp).addScaledVector(pS, sg * 2.1).setY(TOP + 1.8); add(pil);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), mat('#ffd25e', { flatShading: false, emissive: '#ffb02e', emissiveIntensity: 0.4 })); ball.position.copy(pil.position).setY(TOP + 3.8); add(ball); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.5, 0.3), mat('#d8402f')); beam.position.copy(gp).setY(TOP + 3.5); faceOut(beam); add(beam);
  const lab = labelSprite('🎡 GAMES', { bg: '#d8402f', fg: '#fff', size: 64, scale: 0.95 }); lab.position.copy(gp).setY(TOP + 4.6); scene.add(lab); park.gateLab = lab;
}
{ // ticket booth
  const g = new THREE.Group(); g.position.copy(PP(6.5, 0));
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.0, 1.5), mat('#fff1dc')); body.position.y = 1.0; g.add(body);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.05), new THREE.MeshStandardMaterial({ color: '#fff2b8', emissive: '#ffcf6a', emissiveIntensity: 0.4 })); win.position.set(0, 1.35, 0.76); g.add(win);
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.9), new THREE.MeshStandardMaterial({ map: stripeTex('#d8402f', '#fff8ee', 10) })); awn.position.set(0, 2.15, 0.85); awn.rotation.x = 0.35; g.add(awn);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.9, 4), mat('#d8402f')); roof.position.y = 2.5; roof.rotation.y = Math.PI / 4; g.add(roof);
  const seller = new THREE.Group(); const sb = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.35, 4, 8), mat('#5b6b8c')); sb.position.y = 1.05; seller.add(sb);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat('#f2c9a5', { flatShading: false })); sh.position.y = 1.55; seller.add(sh);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 10), mat('#d8402f')); hat.position.y = 1.75; seller.add(hat);
  seller.position.set(0, 0, 0.35); g.add(seller);
  faceOut(g); add(g); park.booth = g;
  const lab = labelSprite('🎟 ' + S.ticket, { size: 50, scale: 0.75 }); lab.position.copy(g.position).setY(TOP + 3.5); scene.add(lab); park.ticketLab = lab; park.ticketLab = lab;
}
// game boards on both sides of the ticket booth: every game is a tile you can tap
const BW = 3.6, BH = 3.1, BHEAD = 0.14; // header share of the board height
// category tree: GAME_CATS in site.config.js (a category may have parent: '<id>' to split it into sub-categories)
const CATS = (GAME_CATS || []).slice();
const catOf = (id) => CATS.find(c => c.id === id) || { id, e: '🎮', tr: 'Diğer', en: 'More games' };
const catName = (id) => { const c = catOf(id); return c[LANG] || c.en || id; };
const CAT_E = new Proxy({}, { get: (_, id) => catOf(id).e });
const BT = ({ tr: ['⟵ Geri', 'Devamı ▶', '◀ Önceki', 'Sayfa'], en: ['⟵ Back', 'More ▶', '◀ Previous', 'Page'], de: ['⟵ Zurück', 'Weiter ▶', '◀ Vorige', 'Seite'], es: ['⟵ Atrás', 'Más ▶', '◀ Anterior', 'Página'], fr: ['⟵ Retour', 'Suite ▶', '◀ Précédent', 'Page'], it: ['⟵ Indietro', 'Altri ▶', '◀ Precedente', 'Pagina'], nl: ['⟵ Terug', 'Meer ▶', '◀ Vorige', 'Pagina'] })[LANG] || ['⟵ Back', 'More ▶', '◀ Previous', 'Page'];
function boardGames(k) { return GAMES.filter(x => (x.board || 'L') === k); }
const topOf = (id) => { let c = catOf(id), guard = 0; while (c.parent && guard++ < 9) c = catOf(c.parent); return c.id; };
const under = (gcat, id) => { let c = catOf(gcat), guard = 0; while (c && guard++ < 9) { if (c.id === id) return true; c = c.parent ? catOf(c.parent) : null; } return false; };
const catOrder = (id) => { const i = CATS.findIndex(c => c.id === id); return i < 0 ? 999 : i; };
// the categories shown one level below `node` (null = the board's first level) that hold games of this board
function childCats(k, node) {
  const gs = boardGames(k), ids = new Set();
  gs.forEach(g => { // walk up from the game's category until the parent is `node`
    let c = catOf(g.cat || 'other'), guard = 0, chain = [c.id];
    while (c.parent && guard++ < 9) { c = catOf(c.parent); chain.unshift(c.id); }
    if (!node) ids.add(chain[0]); else { const i = chain.indexOf(node); if (i >= 0 && i < chain.length - 1) ids.add(chain[i + 1]); }
  });
  return [...ids].sort((p, q) => catOrder(p) - catOrder(q));
}
function boardCells(b) {
  // returns { title, cols, rows, cells:[{kind:'cat'|'game'|'up'|'next'|'prev'|'none', ...}] }
  b.path = b.path || [];
  let node = b.path[b.path.length - 1] || null, kids = childCats(b.k, node);
  while (kids.length === 1 && catOf(kids[0]) && childCats(b.k, kids[0]).length) { node = kids[0]; kids = childCats(b.k, node); } // skip levels with a single choice
  if (kids.length === 1 && !childCats(b.k, kids[0]).length) { node = kids[0]; kids = []; }
  const up = b.path.length > 0;
  if (kids.length) {
    const n = kids.length + (up ? 1 : 0), cols = n <= 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
    const cells = []; if (up) cells.push({ kind: 'up', label: BT[0] });
    kids.forEach(c => { const gs = boardGames(b.k).filter(g => under(g.cat || 'other', c)); cells.push({ kind: 'cat', cat: c, n: gs.length, covers: gs.slice(0, 4), label: catName(c) }); });
    return { title: node ? CAT_E[node] + ' ' + catName(node) : b.title, cols, rows, cells };
  }
  const gs = boardGames(b.k).filter(g => (g.cat || 'other') === node);
  const cols = 4, rows = 3, per = cols * rows - (up ? 1 : 0);
  let pages = 1, cap = per; if (gs.length > per) { cap = per - 2; pages = Math.ceil(gs.length / cap); }
  const page = Math.min(b.page || 0, pages - 1); b.page = page;
  const cells = []; if (up) cells.push({ kind: 'up', label: BT[0] });
  if (pages > 1) cells.push({ kind: 'prev', label: BT[2], off: page === 0 });
  gs.slice(page * cap, page * cap + cap).forEach(g => cells.push({ kind: 'game', g }));
  if (pages > 1) { while (cells.length < cols * rows - 1) cells.push({ kind: 'none' }); cells.push({ kind: 'next', label: BT[1], off: page === pages - 1 }); }
  return { title: CAT_E[node] + ' ' + catName(node) + (pages > 1 ? ` · ${BT[3]} ${page + 1}/${pages}` : ''), cols, rows, cells };
}
const coverImg = {}; // one Image per cover, shared by both boards
function boardDraw(b) {
  const W = 1024, H = Math.round(W * BH / BW), x = b.ctx;
  const lay = boardCells(b); b.lay = lay;
  const head = H * BHEAD, pad = 14, cw = (W - pad * 2) / lay.cols, ch = (H - head - pad) / lay.rows;
  const img = (g) => { if (!g.cover) return null; let im = coverImg[g.cover]; if (!im) { im = coverImg[g.cover] = new Image(); im.src = g.cover; im.onload = () => park.boardList.forEach(boardDraw); } return im.complete && im.naturalWidth ? im : null; };
  const pic = (g, X, Y, w, h) => { const im = img(g); x.save(); x.beginPath(); x.roundRect(X, Y, w, h, 10); x.clip();
    if (im) { const r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r; x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, X, Y, w, h); }
    else { x.fillStyle = g.c || '#ccc'; x.fillRect(X, Y, w, h); x.fillStyle = '#fff'; x.font = Math.round(h * 0.5) + 'px system-ui'; x.fillText(g.e || '🎮', X + w / 2, Y + h / 2); }
    x.restore(); };
  x.fillStyle = b.col; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#fff'; x.font = '800 ' + Math.round(head * 0.5) + 'px system-ui, sans-serif'; x.fillText(lay.title, W / 2, head / 2, W - 40);
  lay.cells.forEach((c, i) => {
    if (c.kind === 'none') return;
    const cx = pad + (i % lay.cols) * cw, cy = head + Math.floor(i / lay.cols) * ch;
    x.globalAlpha = c.off ? 0.35 : 1;
    x.fillStyle = c.kind === 'game' || c.kind === 'cat' ? '#fff8ee' : '#2b2018'; x.beginPath(); x.roundRect(cx + 5, cy + 5, cw - 10, ch - 10, 14); x.fill();
    if (c.kind === 'game') { pic(c.g, cx + 10, cy + 10, cw - 20, ch - 10 - 40); x.fillStyle = '#2b2018'; x.font = '700 21px system-ui, sans-serif'; x.fillText(c.g.n, cx + cw / 2, cy + ch - 26, cw - 18); }
    else if (c.kind === 'cat') {
      const iw = cw - 20, ih = ch - 10 - 62, n = Math.min(4, c.covers.length), gw = n > 1 ? iw / 2 : iw, gh = n > 2 ? ih / 2 : ih;
      c.covers.slice(0, 4).forEach((g, j) => pic(g, cx + 10 + (j % 2) * gw + (j % 2 ? 2 : 0), cy + 10 + Math.floor(j / 2) * gh + (j > 1 ? 2 : 0), gw - 2, gh - 2));
      x.fillStyle = '#2b2018'; x.font = '800 38px system-ui, sans-serif'; x.fillText(CAT_E[c.cat] + ' ' + c.label, cx + cw / 2, cy + ch - 44, cw - 24);
      x.font = '600 20px system-ui, sans-serif'; x.fillStyle = '#7a6552'; x.fillText(fmt(S.gamesCount, { n: c.n }), cx + cw / 2, cy + ch - 18);
    } else { x.fillStyle = '#fff'; x.font = '800 30px system-ui, sans-serif'; x.fillText(c.label, cx + cw / 2, cy + ch / 2, cw - 24); }
    x.globalAlpha = 1;
  });
  b.tex.needsUpdate = true;
}
park.boards = []; park.boardHits = []; park.boardList = [];
[['L', -1, '#ff7aa8'], ['R', 1, '#4a6fa5']].forEach(([k, sg, col]) => {
  const g = new THREE.Group(); g.position.copy(PP(6.4, sg * 3.35));
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * BH / BW);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const b = { k, col, title: k === 'L' ? S.boardL : S.boardR, path: [], page: 0, ctx: cv.getContext('2d'), tex };
  const pan = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.1), [mat(col), mat(col), mat(col), mat(col), new THREE.MeshBasicMaterial({ map: tex }), mat(col)]);
  pan.position.y = 0.9 + BH / 2; g.add(pan);
  for (const xx of [-BW / 2 + 0.15, BW / 2 - 0.15]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 6), mat('#7a4b2a')); leg.position.set(xx, 0.47, 0); g.add(leg); }
  faceOut(g); g.rotateY(-sg * 0.35); add(g); park.boards.push(g);
  pan.userData.board = b; park.boardHits.push(pan); park.boardList.push(b); boardDraw(b);
});
{ // ferris wheel  (Art & Painting)
  const g = new THREE.Group(); g.position.copy(PP(-2.6, -4.0)); faceOut(g);
  const wheel = new THREE.Group(); wheel.position.y = 4.4; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.1, 6, 40), mat('#ffffff')); wheel.add(rim);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.06, 6, 30), mat('#ffd25e')); wheel.add(rim2);
  const cabCols = ['#ff9fc4', '#7fd3ef', '#ffd25e', '#8fd16f', '#c49bff', '#ff9a6b', '#6fbfb0', '#f2a7c3'];
  park.cabins = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.1, 0.07), mat('#ffffff')); sp.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
    const cab = new THREE.Group(); cab.position.set(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 0);
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.6), mat(cabCols[i])); cb.position.y = -0.45; cab.add(cb);
    const ct = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.3, 4), mat(cabCols[i])); ct.position.y = -0.03; ct.rotation.y = Math.PI / 4; cab.add(ct);
    wheel.add(cab); park.cabins.push(cab);
  }
  for (const sg of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 0.16), mat('#d8402f')); leg.position.set(sg * 1.2, 2.2, 0.35); leg.rotation.z = -sg * 0.27; g.add(leg); const leg2 = leg.clone(); leg2.position.z = -0.35; g.add(leg2); }
  add(g); park.wheel = wheel;
}
{ // carousel  (Simulation & Care)
  const g = new THREE.Group(); g.position.copy(PP(1.5, 4.1));
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.3, 24), mat('#fff1dc')); base.position.y = 0.15; g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.6, 10), mat('#ffd25e')); pole.position.y = 1.5; g.add(pole);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.2, 24, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#ff9fc4', '#fff8ee', 16), side: THREE.DoubleSide })); roof.position.y = 3.3; g.add(roof);
  const spin = new THREE.Group(); g.add(spin); park.horses = [];
  const hc = ['#fff8ee', '#ffd25e', '#7fd3ef', '#c49bff', '#8fd16f', '#ff9a6b'];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, hz = new THREE.Group(); hz.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4); hz.rotation.y = -a;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 5), mat('#ffd25e')); st.position.y = 1.55; hz.add(st);
    const hb = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 0.7), mat(hc[i])); hb.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 0.22), mat(hc[i])); head.position.set(0, 0.25, 0.35); hb.add(head);
    hb.position.y = 1.0; hz.add(hb); spin.add(hz); park.horses.push(hb);
  }
  add(g); park.carousel = spin;
}
{ // roller coaster "Night Express" (Adventure & Mystery)
  const pts = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pts.push(PP(-3.6 + Math.sin(a) * 2.3, 2.6 + Math.cos(a) * 3.0, 1.3 + 1.6 * (0.5 + 0.5 * Math.sin(a * 2 + 0.6)) + (i === 3 ? 1.2 : 0))); }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.11, 6, true), mat('#2e3a63', { flatShading: false })); add(rail);
  const rail2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => q.clone().add(new THREE.Vector3(0, -0.22, 0))), true), 160, 0.06, 5, true), mat('#ffd25e')); add(rail2);
  for (let i = 0; i < 14; i++) { const q = curve.getPointAt(i / 14); const h = q.y - TOP; const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 5), mat('#5b6b8c')); sup.position.set(q.x, TOP + h / 2, q.z); add(sup); }
  park.coaster = { curve, t: 0, cars: [] };
  const cc = ['#d8402f', '#2e3a63', '#2e3a63'];
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.65), mat(cc[i])); add(c); park.coaster.cars.push(c); }
  const lab = labelSprite('🚆 Night Express', { bg: '#2e3a63', fg: '#ffd25e', size: 56, scale: 0.95 }); lab.position.copy(PP(-3.6, 2.6, 5.4)); scene.add(lab);
}
{ // puzzle tent (Puzzle & Skill)
  const g = new THREE.Group(); g.position.copy(PP(3.9, -5.0));
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.3, 16, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#7fd3ef', '#fff8ee', 16), side: THREE.DoubleSide })); wall.position.y = 0.65; g.add(wall);
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.6, 16), new THREE.MeshStandardMaterial({ map: stripeTex('#d8402f', '#fff8ee', 16) })); top.position.y = 2.1; g.add(top);
  const flag = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 3), mat('#ffd25e')); flag.position.set(0.15, 3.1, 0); flag.rotation.z = -Math.PI / 2; g.add(flag);
  add(g);
}
{ // BAO's ice cream stand, visible from the train and the fence
  const g = new THREE.Group(); g.position.copy(PP(4.6, 5.3));
  const kiosk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 1.2), mat('#ffd0e1')); kiosk.position.y = 0.75; g.add(kiosk);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.4), mat('#fff8ee')); counter.position.set(0, 1.0, 0.7); g.add(counter);
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.8), new THREE.MeshStandardMaterial({ map: stripeTex('#6fd3c0', '#fff8ee', 10) })); awn.position.set(0, 1.85, 0.6); awn.rotation.x = 0.35; g.add(awn);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 12), mat('#e0a65f')); cone.position.y = 2.15; cone.rotation.x = Math.PI; g.add(cone);
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), mat('#ff9fc4', { flatShading: false })); s1.position.y = 2.85; g.add(s1);
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), mat('#bff0dc', { flatShading: false })); s2.position.y = 3.4; g.add(s2);
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#d8402f', { flatShading: false })); cherry.position.y = 3.82; g.add(cherry);
  const v = new THREE.Group(); const vb = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.32, 4, 8), mat('#fff8ee')); vb.position.y = 0.95; v.add(vb);
  const vh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#f2c9a5', { flatShading: false })); vh.position.y = 1.42; v.add(vh);
  const vhat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 10), mat('#fff8ee')); vhat.position.y = 1.66; v.add(vhat);
  v.position.set(0.45, 0, 0.25); g.add(v);
  g.lookAt(g.position.clone().add(pF).add(pS.clone().multiplyScalar(0.6))); add(g); park.bao = { s1, s2, cherry };
  const lab = labelSprite("🍦 BAO's Ice Cream", { bg: '#ff7aa8', fg: '#fff', size: 56, scale: 0.95 }); lab.position.copy(g.position).setY(TOP + 4.6); scene.add(lab);
}
// placeholder landmarks for other stops
function nearStop(k, inward) { const p = track.getPointAt(stopBy(k).t); const n = outward(p); return p.clone().addScaledVector(n, -inward).setY(TOP); }
// ---------- education & culture village ----------
const sF = new THREE.Vector3(sP.x - VC2.x, 0, sP.z - VC2.z).normalize(); // towards the railway
const sS = new THREE.Vector3().crossVectors(UP, sF).normalize();
const SV = (a, b, y = 0) => VC2.clone().addScaledVector(sF, a).addScaledVector(sS, b).setY(TOP + y);
const faceCentre = (o) => { o.lookAt(VC2.x, o.position.y, VC2.z); return o; };
hills.forEach(h => { if (Math.hypot(h.position.x - VC2.x, h.position.z - VC2.z) < h.userData.r + 9) h.visible = false; });
{ // ring road + green
  const n = 160, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const t = (i % n) / n, q = road.getPointAt(t), tg = road.getTangentAt(t), sd = new THREE.Vector3().crossVectors(tg, UP).normalize();
    const p1 = q.clone().addScaledVector(sd, 0.75), p2 = q.clone().addScaledVector(sd, -0.75); pos.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e8d3a8', roughness: 0.95, side: THREE.DoubleSide })));
  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(ROAD_R - 0.8, ROAD_R - 0.8, 0.08, 32), mat('#8fd16f', { flatShading: false })); lawn.position.copy(VC2).setY(TOP + 0.04); add(lawn);
  const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.4, 8), mat('#e6dccb')); statue.position.copy(VC2).setY(TOP + 0.7); add(statue);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), mat('#ffd25e', { flatShading: false, emissive: '#ffb02e', emissiveIntensity: 0.3 })); orb.position.copy(VC2).setY(TOP + 1.75); add(orb);
}
const school = {};
{ // Cambridge-style college: long hall, gatehouse with two turrets, pinnacles, great arched window
  const g = new THREE.Group(); g.position.copy(SV(-1.5, -6.8));
  const stone = mat('#e8dcc4'), stone2 = mat('#d9c9a8'), slate = mat('#6c7a8c');
  const hall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.0, 2.6), stone); hall.position.y = 1.5; g.add(hall);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.6, 7.6, 4, 1), slate); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 4; roof.scale.set(1, 1, 0.85); roof.position.y = 3.55; g.add(roof);
  for (const x of [-3.8, -1.9, 1.9, 3.8]) { const pin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.32), stone2); pin.position.set(x, 2.1, 1.3); g.add(pin);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.9, 4), stone2); tip.position.set(x, 4.65, 1.3); g.add(tip); }
  for (let i = 0; i < 6; i++) { const x = -3.0 + i * 1.2; if (Math.abs(x) < 1.0) continue;
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 0.05), new THREE.MeshStandardMaterial({ color: '#7fb3d5', emissive: '#3f7aa1', emissiveIntensity: 0.25 })); w.position.set(x, 1.7, 1.32); g.add(w);
    const wa = new THREE.Mesh(new THREE.CircleGeometry(0.25, 10, 0, Math.PI), w.material); wa.position.set(x, 2.35, 1.33); g.add(wa); }
  // gatehouse
  const gate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.6, 2.9), stone); gate.position.set(0, 2.3, 0.2); g.add(gate);
  for (const x of [-1.25, 1.25]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 6.0, 8), stone2); t.position.set(x, 3.0, 1.55); g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 8), slate); c.position.set(x, 6.6, 1.55); g.add(c); }
  const arch = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffcf6a', emissiveIntensity: 0.5 })); arch.position.set(0, 3.2, 1.66); g.add(arch);
  const archW = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), arch.material); archW.position.set(0, 2.6, 1.66); g.add(archW);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.05), mat('#7a4b2a')); door.position.set(0, 0.7, 1.67); g.add(door);
  const crest = new THREE.Mesh(new THREE.CircleGeometry(0.35, 6), mat('#a32638')); crest.position.set(0, 4.2, 1.67); g.add(crest);
  faceCentre(g); add(g); school.college = g;
}
{ // education apps house: small modern studio with a big screen
  const g = new THREE.Group(); g.position.copy(SV(1.0, 6.4));
  const b = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 2.4), mat('#f6f1ff')); b.position.y = 1.1; g.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.25, 2.7), mat('#8a5a9e')); r.position.y = 2.3; g.add(r);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshStandardMaterial({ color: '#bfe3ff', emissive: '#5fa8e8', emissiveIntensity: 0.45 })); scr.position.set(0, 1.25, 1.21); g.add(scr);
  faceCentre(g); add(g); school.apps = g;
}
{ // sensory garden: flower beds, a little fountain and wind chimes
  const g = new THREE.Group(); g.position.copy(SV(5.6, -1.5));
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.18, 24), mat('#7cc562')); bed.position.y = 0.09; g.add(bed);
  const fc = ['#ff9fc4', '#ffd25e', '#c49bff', '#ff9a6b', '#7fd3ef'];
  for (let i = 0; i < 22; i++) { const a = i * 2.39, r = 0.6 + (i % 5) * 0.25; const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat(fc[i % 5])); f.position.set(Math.cos(a) * r, 0.32, Math.sin(a) * r); g.add(f); }
  const fn = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.4, 14), mat('#e6d3b8')); fn.position.y = 0.38; g.add(fn);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#7fd3ef', roughness: 0.2 })); wt.position.y = 0.6; g.add(wt);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), mat('#7a4b2a')); pole.position.set(1.3, 1.3, -0.6); g.add(pole);
  school.chimes = [];
  for (let i = 0; i < 5; i++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5 + i * 0.1, 6), mat('#d8c27a', { flatShading: false, metalness: 0.6, roughness: 0.3 })); ch.position.set(1.3 + (i - 2) * 0.13, 2.2, -0.6); g.add(ch); school.chimes.push(ch); }
  add(g); school.garden = g;
}
{ // library: giant pop-up book
  const p = SV(-5.8, 1.5); const g = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.95, side: THREE.DoubleSide });
  const cover = mat('#8a5a9e', { flatShading: false, roughness: 0.6 });
  for (const sgn of [-1, 1]) {
    const cv = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 7), cover); cv.position.set(sgn * 2.75, 0.35, 0); cv.rotation.z = sgn * 0.1; g.add(cv);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.7, 6.6), paper); pg.position.set(sgn * 2.6, 0.8, 0); pg.rotation.z = sgn * 0.1; g.add(pg);
    for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.02, 0.08), mat('#d9cfe6')); ln.position.set(sgn * 2.6, 1.17 + sgn * 0.0, -2.2 + i * 0.6); ln.rotation.z = sgn * 0.1; g.add(ln); }
  }
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 7, 12), cover); spine.rotation.x = Math.PI / 2; spine.position.y = 0.3; g.add(spine);
  // pop-ups (start folded)
  const pops = new THREE.Group(); pops.position.y = 1.2; g.add(pops);
  const papMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide });
  const sunD = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), papMat('#ffcf6a')); sunD.position.set(2.8, 1.6, -1.6); pops.add(sunD);
  const hill = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20, 0, Math.PI), papMat('#9fd98b')); hill.position.set(2.6, 0, -1.4); pops.add(hill);
  const fig = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.4), papMat('#d8402f')); fig.position.set(3.4, 0.7, 0.6); pops.add(fig);
  const house = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), papMat('#f6c06b')); house.position.set(-2.6, 0.6, -1.5); pops.add(house);
  const roofT = new THREE.Mesh(new THREE.CircleGeometry(1.0, 3), papMat('#e0608f')); roofT.position.set(-2.6, 1.55, -1.5); roofT.rotation.z = Math.PI / 2; pops.add(roofT);
  g.userData.birds = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    const w1 = new THREE.Mesh(new THREE.CircleGeometry(0.45, 3), papMat(['#5f8fd6', '#ff8fab', '#48c9b0'][i])); w1.rotation.z = -0.3; b.add(w1);
    const w2 = w1.clone(); w2.rotation.y = Math.PI; b.add(w2);
    b.position.set(-3 + i * 0.9, 2.2 + (i % 2) * 0.5, 0.8); pops.add(b); g.userData.birds.push(b);
  }
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.9), mat('#a86b3c')); cab.position.set(0.9, 0.6, 2.4); pops.add(cab);
  for (let i = 0; i < 3; i++) { const dr = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.05), mat('#f0dcc0')); dr.position.set(0.9, 0.25 + i * 0.38, 2.86); pops.add(dr); }
  pops.scale.y = 0.02;
  g.scale.setScalar(0.55); g.position.copy(p); g.lookAt(VC2.x, TOP, VC2.z); add(g); treeSpots.push([p.x, p.z]);
  hills.forEach(h => { if (Math.hypot(h.position.x - p.x, h.position.z - p.z) < h.userData.r + 6) h.visible = false; });
  window.__book = { g, pops };
}
{ // audio library: a digital listening desk with a monitor and headphones
  const g = new THREE.Group(); g.position.copy(SV(4.8, 4.2));
  const wood = mat('#a86b3c');
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.1), wood); desk.position.y = 0.95; g.add(desk);
  for (const x of [-1.05, 1.05]) for (const z of [-0.45, 0.45]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), wood); l.position.set(x, 0.47, z); g.add(l); }
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const cx = cv.getContext('2d');
  cx.fillStyle = '#16324f'; cx.fillRect(0, 0, 512, 300); cx.fillStyle = '#7fd3ef'; for (let i = 0; i < 22; i++) { const h = 20 + Math.abs(Math.sin(i * 1.7)) * 90; cx.fillRect(40 + i * 20, 210 - h, 12, h); }
  cx.fillStyle = '#fff8ee'; cx.font = 'bold 46px system-ui, sans-serif'; cx.textAlign = 'center'; cx.fillText('🎧 Audio Books', 256, 268);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.08), mat('#2b2b33')); mon.position.set(0, 1.75, -0.25); g.add(mon);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.82), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, 1.75, -0.205); g.add(scr);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), mat('#2b2b33')); st.position.set(0, 1.15, -0.28); g.add(st);
  // headphones
  const hp = new THREE.Group(); hp.position.set(0.75, 1.13, 0.2); hp.rotation.x = -Math.PI / 2;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 20, Math.PI), mat('#e0608f')); hp.add(band);
  for (const x of [-0.22, 0.22]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), mat('#2b2b33')); cup.rotation.z = Math.PI / 2; cup.position.set(x, -0.02, 0); hp.add(cup); }
  g.add(hp);
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), mat('#e0608f')); stool.position.set(0, 0.6, 0.9); g.add(stool);
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), wood); sl.position.set(0, 0.3, 0.9); g.add(sl);
  // little awning
  const aw = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.6), mat('#4a8fd6')); aw.position.y = 2.7; g.add(aw);
  for (const x of [-1.3, 1.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 6), wood); p.position.set(x, 1.35, -0.6); g.add(p); }
  faceCentre(g); add(g); school.audio = g;
}
{ // chalkboard garden: a little fenced lawn with a school blackboard on an easel
  const g = new THREE.Group(); g.position.copy(SV(-3.4, 5.2));
  const lawnB = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.1, 20), mat('#86c96a', { flatShading: false })); lawnB.position.y = 0.05; g.add(lawnB);
  const wood = mat('#a86b3c'), white = mat('#fff8ee');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (i === 4 || i === 3) continue; // gap towards the road
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.06), white); p.position.set(Math.cos(a) * 1.85, 0.32, Math.sin(a) * 1.85); p.rotation.y = -a; g.add(p); }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.03, 4, 40, Math.PI * 1.62), white); rail.rotation.x = Math.PI / 2; rail.rotation.z = Math.PI * 0.62; rail.position.y = 0.45; g.add(rail);
  // easel legs
  for (const x of [-0.95, 0.95]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.3, 0.1), wood); l.position.set(x, 1.1, 0.12); l.rotation.x = -0.12; g.add(l); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.1), wood); back.position.set(0, 1.05, -0.5); back.rotation.x = 0.35; g.add(back);
  // board with chalk writing
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const cx = cv.getContext('2d');
  const gr = cx.createLinearGradient(0, 0, 512, 340); gr.addColorStop(0, '#34533f'); gr.addColorStop(1, '#27403a'); cx.fillStyle = gr; cx.fillRect(0, 0, 512, 340);
  for (let i = 0; i < 2400; i++) { cx.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.05) + ')'; cx.fillRect(Math.random() * 512, Math.random() * 340, 2, 2); }
  cx.fillStyle = 'rgba(250,248,240,.92)'; cx.textAlign = 'center'; cx.font = 'bold 88px "Chalkduster","Chalkboard SE","Comic Sans MS",cursive';
  cx.fillText('3 + 4 = 7', 256, 135); cx.font = 'bold 70px "Chalkduster","Chalkboard SE","Comic Sans MS",cursive'; cx.fillText('2 × 5 = ?', 256, 250);
  cx.strokeStyle = 'rgba(250,248,240,.8)'; cx.lineWidth = 6; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(400, 100); cx.lineTo(420, 122); cx.lineTo(460, 70); cx.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const frameB = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.08), wood); frameB.position.set(0, 1.55, 0.05); frameB.rotation.x = -0.12; g.add(frameB);
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.26), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); slate.position.set(0, 1.555, 0.096); slate.rotation.x = -0.12; g.add(slate);
  const trayB = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.16), wood); trayB.position.set(0, 0.8, 0.18); g.add(trayB);
  [['#f7f4ea', -0.5], ['#ffe38a', -0.3], ['#ffb7c9', -0.15]].forEach(([c, x]) => { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6), mat(c)); ch.rotation.z = Math.PI / 2; ch.position.set(x, 0.85, 0.2); g.add(ch); });
  const spg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.12), mat('#e8d7a6')); spg.position.set(0.55, 0.86, 0.2); g.add(spg);
  // two little stools for pupils
  for (const x of [-0.6, 0.6]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), mat(x < 0 ? '#ff9fc4' : '#7fd3ef')); st.position.set(x, 0.42, 1.1); g.add(st);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 6), wood); sl.position.set(x, 0.2, 1.1); g.add(sl); }
  faceCentre(g); add(g); school.board = g; treeSpots.push([g.position.x, g.position.z]);
}
{ // cinema: a sweet little picture house with a bulb marquee, red curtains and a giant popcorn box on the roof
  const g = new THREE.Group(); g.position.copy(SV(4.3, -4.5));
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.3, 2.2), mat('#f4c9d6')); body.position.y = 1.15; g.add(body);
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.25, 2.4), mat('#8b2332')); base.position.y = 0.12; g.add(base);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 2.45), mat('#d9b45a', { metalness: 0.3, roughness: 0.5 })); cornice.position.y = 2.38; g.add(cornice);
  // stepped art-deco top
  const top1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.3), mat('#f4c9d6')); top1.position.set(0, 2.72, 0.98); g.add(top1);
  const top2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.3), mat('#d9b45a')); top2.position.set(0, 3.12, 0.98); g.add(top2);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), mat('#ffd25e', { emissive: '#ffb02e', emissiveIntensity: 0.6 })); star.position.set(0, 3.55, 0.98); g.add(star);
  // marquee sign
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const cx = cv.getContext('2d');
  cx.fillStyle = '#14213D'; cx.fillRect(0, 0, 512, 160);
  for (let i = 0; i < 22; i++) { cx.fillStyle = i % 2 ? '#ffe7a1' : '#ffd56a'; cx.beginPath(); cx.arc(16 + i * 22.7, 12, 6, 0, 7); cx.fill(); cx.beginPath(); cx.arc(16 + i * 22.7, 148, 6, 0, 7); cx.fill(); }
  cx.fillStyle = '#d9b45a'; cx.font = 'bold 84px Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText((S.cinT || 'Sinema').toLocaleUpperCase(LANG === 'tr' ? 'tr-TR' : 'en-US'), 256, 84);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 0.12), mat('#14213D')); sign.position.set(0, 1.95, 1.2); g.add(sign);
  const signF = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.7), new THREE.MeshBasicMaterial({ map: tex })); signF.position.set(0, 1.95, 1.265); g.add(signF);
  // red curtain doorway
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffcf6a', emissiveIntensity: 0.5 })); door.position.set(0, 0.9, 1.105); g.add(door);
  for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.35, 8, 1, false, 0, Math.PI), mat('#a3263a')); c.position.set(sx * 0.42, 0.92, 1.12); c.rotation.y = Math.PI; g.add(c); }
  // posters beside the door
  [['#7fd3ef', -0.95], ['#f6c06b', 0.95]].forEach(([c, x]) => { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.04), mat('#d9b45a')); fr.position.set(x, 0.95, 1.12); g.add(fr);
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.66), mat(c)); pp.position.set(x, 0.95, 1.145); g.add(pp); });
  // popcorn box on the roof
  const pc = new THREE.Group(); pc.position.set(0.85, 2.5, -0.35);
  const box = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.8, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide })); box.position.y = 0.4; pc.add(box);
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.31, 0.8, 8, 1, true, i * Math.PI / 2, Math.PI / 8), new THREE.MeshStandardMaterial({ color: '#d8402f', side: THREE.DoubleSide })); st.position.y = 0.4; st.scale.setScalar(1.01); pc.add(st); }
  for (let i = 0; i < 14; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), mat(i % 3 ? '#fff6d8' : '#ffe08a')); const a = i * 2.4, r = (i % 4) * 0.1; k.position.set(Math.cos(a) * r, 0.82 + (i % 3) * 0.08, Math.sin(a) * r); pc.add(k); }
  g.add(pc); g.userData.star = star;
  faceCentre(g); add(g); school.cinema = g;
}
// village destinations for the open car
const houses = [];
function addDest(obj, key, n, e, c, open) {
  const hp = obj.position.clone();
  const ang = Math.atan2(hp.z - VC2.z, hp.x - VC2.x); let t = ((ang / (Math.PI * 2)) % 1 + 1) % 1;
  // road points are laid from angle 0 anticlockwise, so t follows the angle
  const rp = road.getPointAt(t).clone();
  const lab = labelSprite(e + ' ' + n, { size: 54, scale: 0.85 }); lab.position.copy(hp).setY(TOP + (key === 'college' ? 7.2 : 3.6)); scene.add(lab);
  houses.push({ gm: { n, e, c }, key, t, rp, hp, g: obj, open });
}
addDest(school.college, 'college', S.college, '🎓', '#a32638', () => openCollege());
addDest(window.__book.g, 'kids', S.kidsCorner, '📖', '#8a5a9e', () => openKids());
addDest(school.apps, 'apps', S.eduApps, '💡', '#8a5a9e', () => openApps());
addDest(school.garden, 'garden', S.garden, '🌸', '#7cc562', () => openGarden());
addDest(school.audio, 'audio', S.audio, '🎧', '#4a8fd6', () => openAudio());
addDest(school.board, 'chalk', S.chalk, '🖍', '#2f4b3f', () => openBoard());
addDest(school.cinema, 'cinema', S.cinT || 'Sinema', '🎬', '#8b2332', () => openCinema());
// ---------- crystal dome (honeycomb / Goldberg sphere) ----------
const vitP = track.getPointAt(stopBy('vitrin').t);
const domeC = outward(vitP).multiplyScalar(5); domeC.y = TOP - 0.6;
const DOME_R = 6.4;
hills.forEach(h => { if (Math.hypot(h.position.x - domeC.x, h.position.z - domeC.z) < DOME_R + h.userData.r - 1) h.visible = false; });
const dome = new THREE.Group(); dome.position.copy(domeC); scene.add(dome);
{
  const ico = new THREE.IcosahedronGeometry(1, 2), pa = ico.attributes.position;
  const verts = [], map = new Map(), faces = [];
  const key = (v) => v.x.toFixed(4) + ',' + v.y.toFixed(4) + ',' + v.z.toFixed(4);
  for (let i = 0; i < pa.count; i += 3) {
    const f = [];
    for (let j = 0; j < 3; j++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i + j).normalize(); const k = key(v); let id = map.get(k); if (id === undefined) { id = verts.length; verts.push(v); map.set(k, id); } f.push(id); }
    faces.push(f);
  }
  const cent = faces.map(f => new THREE.Vector3().add(verts[f[0]]).add(verts[f[1]]).add(verts[f[2]]).normalize());
  const vf = verts.map(() => []); faces.forEach((f, fi) => f.forEach(v => vf[v].push(fi)));
  const pos = [], col = [], edges = new Map(); const cTmp = new THREE.Color();
  verts.forEach((v, vi) => {
    if (v.y < -0.05) return;
    const fs = vf[vi], t1 = cent[fs[0]].clone().sub(v).normalize(), t2 = new THREE.Vector3().crossVectors(v, t1);
    const ring = fs.map(fi => ({ fi, a: Math.atan2(cent[fi].clone().sub(v).dot(t2), cent[fi].clone().sub(v).dot(t1)) })).sort((a, b) => a.a - b.a).map(o => o.fi);
    cTmp.setHSL((Math.atan2(v.z, v.x) / 6.283 + 0.5 + v.y * 0.3) % 1, 0.7, 0.86);
    const pts = ring.map(fi => cent[fi].clone().lerp(v, 0.08).multiplyScalar(DOME_R));
    const c0 = v.clone().multiplyScalar(DOME_R);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      pos.push(c0.x, c0.y, c0.z, a.x, a.y, a.z, b.x, b.y, b.z);
      for (let k = 0; k < 3; k++) col.push(cTmp.r, cTmp.g, cTmp.b);
      const e1 = ring[i], e2 = ring[(i + 1) % ring.length], ek = e1 < e2 ? e1 + '-' + e2 : e2 + '-' + e1;
      if (!edges.has(ek)) edges.set(ek, [cent[e1].clone().multiplyScalar(DOME_R), cent[e2].clone().multiplyScalar(DOME_R)]);
    }
  });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); pg.computeVertexNormals();
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.36, roughness: 0.05, metalness: 0.35, side: THREE.DoubleSide, depthWrite: false, emissive: '#ffffff', emissiveIntensity: 0.08 });
  const panes = new THREE.Mesh(pg, glass); panes.renderOrder = 2; dome.add(panes);
  const ev = [...edges.values()].filter(([a, b]) => a.y > -0.3 && b.y > -0.3);
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 5), new THREE.MeshStandardMaterial({ color: '#fff4d6', metalness: 0.8, roughness: 0.25, emissive: '#ffe2a0', emissiveIntensity: 0.25 }), ev.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  ev.forEach(([a, b], i) => { const d = b.clone().sub(a), L = d.length(); q.setFromUnitVectors(Y, d.normalize()); m4.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, L, 1)); im.setMatrixAt(i, m4); });
  dome.add(im);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(DOME_R, 0.22, 8, 64), mat('#e6d3b8')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.55; dome.add(ring);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(DOME_R, 48), new THREE.MeshStandardMaterial({ color: '#fbf3ff', roughness: 0.4, metalness: 0.1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.62; floor.receiveShadow = true; dome.add(floor);
  // pedestals with floating treasures
  dome.userData.treasures = [];
  SHOWCASE.forEach((it, i) => {
    const a = (i / SHOWCASE.length) * Math.PI * 2, r = 3.6;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 12), mat('#ffffff', { flatShading: false, roughness: 0.3 })); ped.position.set(Math.cos(a) * r, 1.15, Math.sin(a) * r); dome.add(ped);
    const tr = new THREE.Mesh(it.kind === 'game' ? new THREE.BoxGeometry(0.6, 0.6, 0.6) : new THREE.BoxGeometry(0.55, 0.75, 0.15), mat(it.c, { flatShading: false, roughness: 0.4 }));
    tr.position.set(Math.cos(a) * r, 2.3, Math.sin(a) * r); dome.add(tr); dome.userData.treasures.push(tr);
  });
  const glow = new THREE.PointLight('#ffd6f0', 18, 14, 1.6); glow.position.set(0, 4, 0); dome.add(glow);
  const lab = labelSprite('💎 ' + S.vitrin, { size: 60, scale: 1.1 }); lab.position.set(0, DOME_R + 1.6, 0); dome.add(lab);
}
// spur line into the dome + crystal capsule
const spurA = vitP.clone(), spurDir = outward(vitP).multiplyScalar(-1);
const spurEnd = domeC.clone().setY(TOP + 0.05).addScaledVector(outward(vitP), 0.5);
const spur = new THREE.CatmullRomCurve3([spurA.clone().setY(TOP + 0.05), spurA.clone().addScaledVector(spurDir, 5).setY(TOP + 0.05).add(track.getTangentAt(stopBy('vitrin').t).multiplyScalar(-1.5)), spurEnd]);
{
  const n = 60; const railM = new THREE.MeshStandardMaterial({ color: '#c9b6ff', metalness: 0.8, roughness: 0.25 });
  [-0.55, 0.55].forEach(o => {
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, p = spur.getPointAt(t), tg = spur.getTangentAt(t), sd = new THREE.Vector3().crossVectors(tg, UP).normalize(); pts.push(p.clone().addScaledVector(sd, o).add(new THREE.Vector3(0, 0.28, 0))); }
    const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.07, 5), railM); scene.add(r);
  });
  const L = spur.getLength(), cnt = Math.floor(L / 0.9);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.16, 0.34), mat('#a98fd6'), cnt);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < cnt; i++) { const t = i / cnt, p = spur.getPointAt(t); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), spur.getTangentAt(t)); m4.compose(p.clone().add(new THREE.Vector3(0, 0.12, 0)), q, new THREE.Vector3(1, 1, 1)); sl.setMatrixAt(i, m4); }
  scene.add(sl);
}
function buildCapsule() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 2.4), mat('#f2c14e', { metalness: 0.6, roughness: 0.3, flatShading: false })); base.position.y = 0.55; g.add(base);
  const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 1.2, 6, 14), new THREE.MeshStandardMaterial({ color: '#e9ddff', transparent: true, opacity: 0.45, metalness: 0.4, roughness: 0.05, emissive: '#ffd6f0', emissiveIntensity: 0.2 }));
  pod.rotation.x = Math.PI / 2; pod.position.y = 1.35; g.add(pod);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.6), mat('#d8402f')); seat.position.set(0, 1, -0.2); g.add(seat);
  g.userData.wheels = [];
  return g;
}
const capsule = add(buildCapsule()); capsule.visible = false;
let capT = 0;
function placeCapsule(t) { const p = spur.getPointAt(t), tg = spur.getTangentAt(t); capsule.position.copy(p); capsule.lookAt(tmpV.copy(p).add(tg)); }
{ // stage: open-air theatre with curtains
  const p = nearStop('stage', 7); const g = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.8, 20, 1, false, 0, Math.PI), mat('#a86b3c')); fl.position.y = 0.4; g.add(fl);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.3, 8, 20, Math.PI), mat('#d8402f')); arch.position.y = 0.8; g.add(arch);
  const cL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3, 0.2), mat('#c0263a')); cL.position.set(-2.1, 2.3, 0); g.add(cL);
  const cR = cL.clone(); cR.position.x = 2.1; g.add(cR);
  const tl = new THREE.TextureLoader();
  SHOWS.slice(0, 2).forEach((sh, i) => {
    const tx = tl.load(sh.img); tx.colorSpace = THREE.SRGBColorSpace;
    const bd = new THREE.Group(); bd.position.set(i ? 4.6 : -4.6, 0, 0.8); bd.rotation.y = i ? -0.35 : 0.35;
    const w = 1.6, h = 1.6 * (sh.ratio || 1);
    const pn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.08), [mat('#2b2018'), mat('#2b2018'), mat('#2b2018'), mat('#2b2018'), new THREE.MeshBasicMaterial({ map: tx }), mat('#2b2018')]);
    pn.position.y = 1.0 + h / 2; bd.add(pn);
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), mat('#2b2018')); leg.position.set(x, 0.55, -0.02); bd.add(leg); }
    g.add(bd);
  });
  g.position.copy(p); g.lookAt(0, TOP, 0); g.rotateY(Math.PI); add(g); treeSpots.push([p.x, p.z]); window.__stage = g;
}
{ // atelier: lighthouse on the shore
  const p = track.getPointAt(stopBy('atelier').t); const n = outward(p); const lp = p.clone().addScaledVector(n, 7.5).setY(1.6);
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(1.2 - i * 0.12, 1.3 - i * 0.12, 1.6, 14), mat(i % 2 ? '#fff8ee' : '#d8402f')); s.position.y = 0.8 + i * 1.6; g.add(s); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.9, 10), new THREE.MeshStandardMaterial({ color: '#fff3b0', emissive: '#ffd25e', emissiveIntensity: 0.9 })); lamp.position.y = 8.5; g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1, 10), mat('#2b2018')); cap.position.y = 9.4; g.add(cap);
  g.position.copy(lp); add(g);
}
// ---------- Studio (Özden Studio workshop): a cosy craft workshop (dollhouse: front wall and roof open when we go in) ----------
const studio = {};
{
  const ap = track.getPointAt(stopBy('atelier').t), an = outward(ap);
  const g = new THREE.Group(); g.position.copy(ap).addScaledVector(an, -8.5).setY(TOP); g.lookAt(ap.x, TOP, ap.z);
  const wood = mat('#c98f5a'), wood2 = mat('#a86b3c'), plaster = mat('#fff1dc'), warm = new THREE.MeshStandardMaterial({ color: '#fff2b8', emissive: '#ffcf6a', emissiveIntensity: 0.55 });
  const W = 8, D = 5.6, H = 3.2;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.15, D), wood); floor.position.y = 0.08; g.add(floor);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.2), plaster); back.position.set(0, H / 2, -D / 2); g.add(back);
  for (const sg of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, D), plaster); sw.position.set(sg * W / 2, H / 2, 0); g.add(sw); }
  // front: two pillars, a wooden fascia sign and a roller shutter that rolls up when we go in
  const front = new THREE.Group(); g.add(front);
  for (const sg of [-1, 1]) { const pil = new THREE.Mesh(new THREE.BoxGeometry(0.6, H, 0.3), plaster); pil.position.set(sg * (W / 2 - 0.3), H / 2, D / 2); g.add(pil); }
  { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#8a4b2a'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#fff8ee'; x.font = '800 40px system-ui'; x.textAlign = 'center'; x.fillText('Özden Studio', 256, 46);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const fas = new THREE.Mesh(new THREE.BoxGeometry(W - 1.2, 0.5, 0.12), [wood2, wood2, wood2, wood2, new THREE.MeshStandardMaterial({ map: tx }), wood2]); fas.position.set(0, H - 0.25, D / 2 + 0.12); g.add(fas); }
  const rollBox = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, W - 1.2, 12), mat('#d9d2c4')); rollBox.rotation.z = Math.PI / 2; rollBox.position.set(0, H - 0.7, D / 2 + 0.05); g.add(rollBox);
  const SL = 12, slatH = (H - 0.9) / SL; studio.slats = [];
  for (let i = 0; i < SL; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(W - 1.2, slatH * 0.92, 0.06), mat(i % 2 ? '#e9e3d6' : '#ddd5c5')); sl.userData.y0 = 0.05 + slatH * (i + 0.5); sl.position.set(0, sl.userData.y0, D / 2); front.add(sl); studio.slats.push(sl); }
  studio.slatTop = H - 0.85; studio.open = 0;
  // side windows with flower boxes
  for (const sg of [-1, 1]) for (const z of [-1.2, 1.2]) {
    const wnd = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), warm); wnd.position.set(sg * (W / 2 + 0.11), 1.8, z); wnd.rotation.y = sg * Math.PI / 2; g.add(wnd);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.08), wood2); fr.position.set(sg * (W / 2 + 0.13), 1.8, z); g.add(fr);
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 1.15), mat('#a86b3c')); bx.position.set(sg * (W / 2 + 0.25), 1.18, z); g.add(bx);
    const fc = ['#ff9fc4', '#ffd25e', '#c49bff', '#ff9a6b'];
    for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), mat(fc[(k + (z > 0 ? 1 : 0)) % 4])); f.position.set(sg * (W / 2 + 0.25), 1.42, z - 0.45 + k * 0.22); g.add(f);
      const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), mat('#5bb34e')); lf.position.set(sg * (W / 2 + 0.3), 1.33, z - 0.35 + k * 0.22); g.add(lf); }
  }
  // roof + chimney
  const roof = new THREE.Group(); g.add(roof);
  for (const sg of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.18, D / 2 + 0.9), mat('#8a4b2a')); r.position.set(0, H + 0.75, sg * (D / 4 + 0.15)); r.rotation.x = sg * 0.55; roof.add(r); }
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.6), mat('#b5654a')); chim.position.set(2.6, H + 1.3, -0.9); roof.add(chim);
  const lab = labelSprite('🛠 ' + S.atelier, { bg: '#8a4b2a', fg: '#fff8ee', size: 58, scale: 1.0 });
  // interior corners
  const corner = (x, z) => new THREE.Vector3(x, 0, z);
  studio.corners = { story: corner(-2.6, -1.7), making: corner(2.5, -1.9), mail: corner(-2.7, 1.0), news: corner(-0.2, -2.4), contact: corner(2.8, 1.0) };
  { // easel with a painted canvas (My story)
    const e = new THREE.Group(); e.position.set(-2.6, 0.15, -1.7); e.rotation.y = 0.5;
    for (const x of [-0.35, 0.35]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.06), wood2); l.position.set(x, 0.95, 0); l.rotation.z = -x * 0.25; e.add(l); }
    const c = document.createElement('canvas'); c.width = 256; c.height = 200; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#ffd9a8'); gr.addColorStop(1, '#7fd3ef'); x.fillStyle = gr; x.fillRect(0, 0, 256, 200);
    x.fillStyle = '#5bb34e'; x.beginPath(); x.ellipse(128, 200, 150, 60, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#d8402f'; x.fillRect(150, 110, 40, 30); x.fillStyle = '#ffd25e'; x.beginPath(); x.arc(70, 60, 26, 0, 7); x.fill();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const cv = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.05), [wood2, wood2, wood2, wood2, new THREE.MeshStandardMaterial({ map: tx }), wood2]); cv.position.set(0, 1.45, 0.06); e.add(cv);
    g.add(e);
  }
  { // workbench with tools and a half-built wooden toy train (How I make things)
    const b = new THREE.Group(); b.position.set(2.5, 0.15, -1.9);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.9), wood2); top.position.y = 0.9; b.add(top);
    for (const x of [-1, 1]) for (const z of [-0.38, 0.38]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), wood2); l.position.set(x, 0.45, z); b.add(l); }
    const loco = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.25), mat('#e0b07a')); loco.position.set(-0.5, 1.12, 0); b.add(loco);
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.35, 10), mat('#e0b07a')); boiler.rotation.z = Math.PI / 2; boiler.position.set(-0.35, 1.3, 0); b.add(boiler);
    const saw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.15), mat('#c9ced6', { metalness: 0.6, roughness: 0.3 })); saw.position.set(0.5, 0.98, 0.1); b.add(saw);
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.05), wood); hammer.position.set(0.5, 0.98, -0.2); b.add(hammer);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.3), wood2); shelf.position.set(0, 2.1, -0.32); b.add(shelf);
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.24), mat('#8a5a2a')); radio.position.set(-0.6, 2.32, -0.32); b.add(radio);
    const grill = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), mat('#f0dcc0')); grill.position.set(-0.68, 2.33, -0.19); b.add(grill);
    g.add(b);
  }
  { // writing desk with typewriter and letters (Mailbox)
    const d = new THREE.Group(); d.position.set(-2.7, 0.15, 1.0); d.rotation.y = Math.PI / 2;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.9), wood); top.position.y = 0.8; d.add(top);
    for (const x of [-0.8, 0.8]) for (const z of [-0.38, 0.38]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), wood2); l.position.set(x, 0.4, z); d.add(l); }
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.45), mat('#2b2523')); tw.position.set(0, 0.95, 0); d.add(tw);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.4), mat('#fffdf6', { side: THREE.DoubleSide })); paper.position.set(0, 1.2, -0.15); paper.rotation.x = -0.3; d.add(paper);
    for (let i = 0; i < 3; i++) { const env = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), mat(['#fff8ee', '#ffd0e1', '#cfe8ff'][i])); env.position.set(0.6, 0.87 + i * 0.02, 0.15); env.rotation.y = i * 0.3; d.add(env); }
    g.add(d);
  }
  { // corkboard: announcements, little notes pinned with drawing pins
    const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d');
    x.fillStyle = '#c69c6d'; x.fillRect(0, 0, 512, 340);
    x.fillStyle = '#fff8ee'; x.font = '800 34px system-ui'; x.textAlign = 'center'; x.fillText('📌 ' + S.tabNews.toLocaleUpperCase(LANG === 'tr' ? 'tr-TR' : 'en-US'), 256, 44);
    const cols = ['#fff59d', '#ffd0e1', '#cfe8ff', '#d7f5e3'];
    NEWS.slice(0, 4).forEach((it, i) => { const px = 20 + (i % 2) * 250, py = 70 + Math.floor(i / 2) * 132;
      x.save(); x.translate(px + 112, py + 58); x.rotate((i % 2 ? 1 : -1) * 0.05); x.fillStyle = cols[i % 4]; x.fillRect(-112, -58, 224, 116);
      x.fillStyle = '#2b2018'; x.font = '700 20px system-ui'; x.textAlign = 'left';
      const words = String(L(it)).split(' '); let line = '', yy = -28;
      for (const w of words) { if (x.measureText(line + w).width > 200) { x.fillText(line, -100, yy); line = ''; yy += 24; if (yy > 50) break; } line += w + ' '; }
      if (yy <= 50) x.fillText(line, -100, yy);
      x.fillStyle = '#d8402f'; x.beginPath(); x.arc(0, -62, 8, 0, 7); x.fill(); x.restore(); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.46, 0.06), [wood2, wood2, wood2, wood2, new THREE.MeshStandardMaterial({ map: tx }), wood2]); b.position.set(-0.2, 1.9, -D / 2 + 0.14); g.add(b);
  }
  { // little table with a rotary phone (Contact)
    const t = new THREE.Group(); t.position.set(2.8, 0.15, 1.0);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16), wood); top.position.y = 0.75; t.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.75, 8), wood2); leg.position.y = 0.37; t.add(leg);
    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.32), mat('#d8402f')); ph.position.y = 0.88; t.add(ph);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), mat('#fff8ee')); dial.position.set(0, 0.98, 0.04); t.add(dial);
    const hs = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.36, 4, 8), mat('#d8402f')); hs.rotation.z = Math.PI / 2; hs.position.set(0, 1.04, -0.09); t.add(hs);
    g.add(t);
  }
  { // nods to Özden's work: sewing machine, flow paintings, a stand-up poster
    const sm = new THREE.Group(); sm.position.set(-3.4, 0.15, -0.5);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.6), wood2); st.position.y = 0.38; sm.add(st);
    const mch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.2), mat('#2b2523')); mch.position.set(0, 0.9, 0); sm.add(mch);
    const fab = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), mat('#ff9fc4')); fab.position.set(0.05, 0.77, 0.15); sm.add(fab); g.add(sm);
    [['#7fd3ef', '#ff9fc4'], ['#ffd25e', '#c49bff'], ['#8fd16f', '#ff9a6b']].forEach(([a, b], i) => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 128, 128);
      for (let k = 0; k < 7; k++) { x.strokeStyle = k % 2 ? b : '#fff8ee'; x.lineWidth = 10; x.beginPath(); x.arc(64 + Math.sin(k + i) * 20, 64, 15 + k * 9, 0.3 * k, 0.3 * k + 4.5); x.stroke(); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const pnt = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ map: tx })); pnt.position.set(W / 2 - 0.12, 1.6 + (i === 1 ? 0.5 : 0), -1.2 + i * 0.9); pnt.rotation.y = -Math.PI / 2; g.add(pnt); });
    const c = document.createElement('canvas'); c.width = 160; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#2e3a63'; x.fillRect(0, 0, 160, 220); x.fillStyle = '#ffd25e'; x.font = '800 22px system-ui'; x.textAlign = 'center';
    x.fillText('Mükemmel', 80, 70); x.fillText('Babandır!', 80, 98); x.font = '600 14px system-ui'; x.fillStyle = '#fff'; x.fillText('Stand-up', 80, 140); x.fillText('Özden Öz Uslu', 80, 165);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const po = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.96), new THREE.MeshStandardMaterial({ map: tx })); po.position.set(-W / 2 + 0.12, 1.9, 1.3); po.rotation.y = Math.PI / 2; g.add(po);
  }
  { // purely decorative: dress form with a dress, fabric bolts, thread spools, a rug and a plant
    const df = new THREE.Group(); df.position.set(-3.3, 0.15, -1.9);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), wood2); st.position.y = 0.45; df.add(st);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 10), wood2); ft.position.y = 0.02; df.add(ft);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.55, 12), mat('#f0e2cc', { flatShading: false })); torso.position.y = 1.2; df.add(torso);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#d8402f', side: THREE.DoubleSide })); skirt.position.y = 0.72; df.add(skirt);
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.4, 12), mat('#d8402f')); bodice.position.y = 1.18; df.add(bodice);
    g.add(df);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.8), wood2); shelf.position.set(-W / 2 + 0.3, 2.3, -0.2); g.add(shelf);
    ['#7fd3ef', '#ffd25e', '#c49bff', '#8fd16f', '#ff9a6b'].forEach((c, i) => { const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.38, 10), mat(c)); bolt.rotation.z = Math.PI / 2; bolt.position.set(-W / 2 + 0.3, 2.45, -0.9 + i * 0.33); g.add(bolt); });
    ['#d8402f', '#5f8fd6', '#48c9b0', '#ffd25e'].forEach((c, i) => { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), mat(c)); sp.position.set(-3.25 + i * 0.12, 1.07, -0.35); g.add(sp); });
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.02, 24), new THREE.MeshStandardMaterial({ map: stripeTex('#c8643c', '#f2c46d', 18) })); rug.scale.z = 0.7; rug.position.set(0, 0.17, 0.2); g.add(rug);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 10), mat('#c8643c')); pot.position.set(3.4, 0.33, -2.3); g.add(pot);
    for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 4), mat('#4fae4a')); lf.position.set(3.4, 0.8, -2.3); lf.rotation.set(Math.cos(k) * 0.5, k, Math.sin(k) * 0.5); g.add(lf); }
  }
  const light = new THREE.PointLight('#ffd9a0', 6, 9, 1.6); light.position.set(0, 2.7, 0); g.add(light);
  const lampS = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), warm); lampS.position.copy(light.position); g.add(lampS);
  { // yard: red mailbox, logs, outdoor easel, flower pots
    const mb = new THREE.Group(); mb.position.set(1.6, 0, D / 2 + 1.0);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), wood2); post.position.y = 0.5; mb.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.55), mat('#d8402f')); box.position.y = 1.15; mb.add(box);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.25, 0.1), mat('#ffd25e')); flag.position.set(0.22, 1.3, 0.1); mb.add(flag); g.add(mb);
    for (let i = 0; i < 5; i++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.1, 10), wood2); lg.rotation.z = Math.PI / 2; lg.position.set(-3.0 + (i % 3) * 0.05, 0.2 + Math.floor(i / 3) * 0.33, D / 2 + 1.2 + (i % 3) * 0.36 - (i >= 3 ? 0.18 : 0)); g.add(lg); }
    for (const [x, c] of [[-1.3, '#ff9fc4'], [-0.9, '#ffd25e'], [0.9, '#c49bff']]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.3, 10), mat('#c8643c')); pot.position.set(x, 0.15, D / 2 + 0.45); g.add(pot); const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(c)); fl.position.set(x, 0.45, D / 2 + 0.45); g.add(fl); }
  }
  add(g); lab.position.copy(g.localToWorld(new THREE.Vector3(0, H + 2.6, 0))); scene.add(lab);
  studio.g = g; studio.front = front; studio.roof = roof; studio.D = D; studio.target = 0;
  hills.forEach(h => { if (Math.hypot(h.position.x - g.position.x, h.position.z - g.position.z) < h.userData.r + 6) h.visible = false; });
}
// ---------- castle hotel (removed from the island; kept off) ----------
const castle = { p: new THREE.Vector3(9999, 0, 9999) };
if (false) {
  const a = 4.8, r = 15; const cp = new THREE.Vector3(Math.cos(a) * r, TOP, Math.sin(a) * r);
  const g = new THREE.Group(); g.position.copy(cp);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.6, 1), mat('#8f9a86')); rock.scale.set(1.1, 0.75, 1.0); rock.position.y = 0.6; g.add(rock);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 0.5, 14), mat('#7cc562')); grass.position.y = 2.95; g.add(grass);
  const white = mat('#f7f3ea'), roofB = mat('#5f7a9c'), base = 3.2;
  const keep = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 1.5), white); keep.position.set(0, base + 1.2, 0); g.add(keep);
  const kroof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.3, 4), roofB); kroof.position.set(0, base + 3.05, 0); kroof.rotation.y = Math.PI / 4; kroof.scale.z = 0.6; g.add(kroof);
  [[-1.4, 0.7, 0.32, 4.2], [1.4, 0.7, 0.3, 3.6], [-1.3, -0.7, 0.26, 3.2], [1.2, -0.6, 0.36, 4.8], [0.2, 0.9, 0.22, 3.0]].forEach(([x, z, rad, h]) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.05, h, 12), white); t.position.set(x, base + h / 2, z); g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.35, rad * 4, 12), roofB); c.position.set(x, base + h + rad * 2, z); g.add(c);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.3), mat('#d8402f')); f.position.set(x, base + h + rad * 4 + 0.15, z + 0.15); g.add(f);
  });
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.4), new THREE.MeshStandardMaterial({ color: '#fff2b8', emissive: '#ffcf6a', emissiveIntensity: 0.5 })); w.position.set(-0.9 + i * 0.6, base + 1.5, 0.76); g.add(w); }
  g.lookAt(0, TOP, 0); add(g);
  hills.forEach(h => { if (Math.hypot(h.position.x - cp.x, h.position.z - cp.z) < h.userData.r + 4) h.visible = false; });
  const lab = labelSprite(S.hotel, { bg: '#5f7a9c', fg: '#fff8ee', size: 56, scale: 1.0 }); lab.position.copy(cp).setY(TOP + 9.2); scene.add(lab);
  castle.g = g; castle.p = cp;
}
// trees
for (let i = 0; i < 160 && treeSpots.length < 60; i++) {
  const a = rnd() * Math.PI * 2, r = 4 + rnd() * (ISL - 6); const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (Math.hypot(x - VC.x, z - VC.z) < 12) continue;
  if (Math.hypot(x - VC2.x, z - VC2.z) < 10.5) continue;
  if (Math.hypot(x - studio.g.position.x, z - studio.g.position.z) < 7) continue;
  if (Math.hypot(x - castle.p.x, z - castle.p.z) < 6) continue;
  if (window.__stage && Math.hypot(x - window.__stage.position.x, z - window.__stage.position.z) < 7.5) continue;
  if (Math.hypot(x - domeC.x, z - domeC.z) < DOME_R + 3) continue;
  if (window.__book && Math.hypot(x - window.__book.g.position.x, z - window.__book.g.position.z) < 8) continue;
  { let near = false; for (let k = 0; k <= 20; k++) { const q = spur.getPointAt(k / 20); if (Math.hypot(q.x - x, q.z - z) < 3) { near = true; break; } } if (near) continue; }
  if (okSpot(x, z)) tree(x, z, 0.8 + rnd() * 0.6, rnd() < 0.25 ? 1 : rnd() < 0.15 ? 2 : 0);
}
// palms near the beach: curved ringed trunks, drooping leaves, coconuts
function palm(px, pz, k = 1) {
  const g = new THREE.Group(); const lean = 0.25 + Math.random() * 0.2; let y = 0, x = 0;
  for (let i = 0; i < 7; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.17 - i * 0.012, 0.21 - i * 0.012, 0.56, 8), mat(i % 2 ? '#b08455' : '#9a6f44')); x = Math.pow(i / 7, 1.6) * lean * 3; seg.position.set(x, y + 0.28, 0); seg.rotation.z = -lean * (i / 7); g.add(seg); y += 0.52; }
  const top = new THREE.Vector3(x, y, 0);
  for (let j = 0; j < 8; j++) {
    const leaf = new THREE.Group(); const blade = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), mat(j % 2 ? '#4fae4a' : '#66c35a', { side: THREE.DoubleSide }));
    blade.scale.set(1.35, 0.07, 0.34); blade.position.x = 1.25; leaf.add(blade);
    leaf.position.copy(top); leaf.rotation.y = j * (Math.PI * 2 / 8) + Math.random() * 0.3; leaf.rotation.z = -0.35 - Math.random() * 0.35; g.add(leaf);
  }
  for (let c = 0; c < 3; c++) { const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat('#7a5230')); nut.position.copy(top).add(new THREE.Vector3(Math.cos(c * 2.1) * 0.22, -0.18, Math.sin(c * 2.1) * 0.22)); g.add(nut); }
  g.scale.setScalar(k); g.position.set(px, 1.0, pz); g.rotation.y = Math.random() * 6.28; add(g); return g;
}
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2 + 0.3 + (rnd() - 0.5) * 0.2, r = (ISL + 3.2 + rnd() * 1.4) * blobRadius(a);
  palm(Math.cos(a) * r, Math.sin(a) * r, 0.9 + rnd() * 0.35);
}
{ // meadow: little flowers and grass tufts (instanced, cheap)
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 420);
  const tu = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.45, 4), mat('#5fae4a'), 700);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cols = ['#ffffff', '#ffd1e0', '#ffe27a', '#c9b6ff', '#ff9fb4'].map(c => new THREE.Color(c));
  const nearTrack = (x, z) => { for (let i = 0; i < 48; i++) { const p = track.getPointAt(i / 48); if (Math.hypot(p.x - x, p.z - z) < 2.2) return true; } return false; };
  let fi = 0, ti = 0;
  for (let n = 0; n < 4000 && (fi < 420 || ti < 700); n++) {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * (ISL - 2.5) * blobRadius(a), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (nearTrack(x, z)) continue;
    if (fi < 420 && rnd() < 0.4) { m4.compose(new THREE.Vector3(x, TOP + 0.12, z), q.identity(), new THREE.Vector3(1, 0.7, 1)); fl.setMatrixAt(fi, m4); fl.setColorAt(fi, cols[fi % cols.length]); fi++; }
    else if (ti < 700) { e.set((rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, TOP + 0.18, z), q, new THREE.Vector3(1, 0.8 + rnd() * 0.6, 1)); tu.setMatrixAt(ti, m4); ti++; }
  }
  fl.count = fi; tu.count = ti; fl.receiveShadow = tu.receiveShadow = true; scene.add(fl); scene.add(tu);
}
// gulls gliding over the island
const gulls = [];
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.6 });
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), wm); w1.position.x = 0.42; const w2 = w1.clone(); w2.position.x = -0.42;
  g.add(w1, w2); g.userData = { w1, w2, r: 18 + rnd() * 22, h: 14 + rnd() * 10, sp: 0.08 + rnd() * 0.06, ph: rnd() * 6.28 }; scene.add(g); gulls.push(g);
}

// ---------- clouds ----------
const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff1f6', emissiveIntensity: 0.55, roughness: 1, flatShading: false, transparent: true, opacity: 0.95, depthWrite: false });
function cloud(x, y, z, s) {
  const g = new THREE.Group();
  const n = 5 + Math.floor(rnd() * 3); const m = cloudMat.clone(); g.userData.mat = m;
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry((1.4 + rnd() * 1.4) * s, 14, 10), m); b.position.set((i - n / 2) * 1.5 * s, rnd() * 0.8 * s, (rnd() - 0.5) * 1.6 * s); g.add(b); }
  g.position.set(x, y, z); scene.add(g); return g;
}
const clouds = [];
for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, r = 20 + rnd() * 110; clouds.push(cloud(Math.cos(a) * r, 45 + rnd() * 60, Math.sin(a) * r + 40, 2.2 + rnd() * 2.6)); }
for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28; clouds.push(cloud(Math.cos(a) * 160, 28 + rnd() * 25, Math.sin(a) * 160, 4 + rnd() * 3)); }

// ---------- train ----------
function buildLoco() {
  const g = new THREE.Group();
  const red = mat('#d8402f', { roughness: 0.45, flatShading: false }), black = mat('#2b2523', { roughness: 0.5 }), gold = mat('#f2c14e', { metalness: 0.6, roughness: 0.3, flatShading: false });
  const ch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 4.4), black); ch.position.y = 0.75; g.add(ch);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.6, 20), red); boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 1.55, 0.6); g.add(boiler);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20), black); front.rotation.x = Math.PI / 2; front.position.set(0, 1.55, 1.95); g.add(front);
  for (const z of [0, 1.1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.05, 6, 24), gold); band.position.set(0, 1.55, z); g.add(band); }
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.9, 12), black); chim.position.set(0, 2.55, 1.35); g.add(chim);
  const chimTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.2, 12), black); chimTop.position.set(0, 3.0, 1.35); g.add(chimTop);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), gold); dome.position.set(0, 2.3, 0.4); g.add(dome);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.5), red); cab.position.set(0, 1.85, -1.2); g.add(cab);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 1.8), black); cabRoof.position.set(0, 2.72, -1.2); g.add(cabRoof);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.55, 0.7), new THREE.MeshStandardMaterial({ color: '#ffe9b8', emissive: '#ffcf6a', emissiveIntensity: 0.3 })); win.position.set(0, 2.15, -1.15); g.add(win);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff6c9', emissive: '#ffe28a', emissiveIntensity: 1 })); lamp.position.set(0, 1.9, 2.05); g.add(lamp);
  const catcher = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.7, 4), black); catcher.rotation.set(Math.PI / 2, Math.PI / 4, 0); catcher.position.set(0, 0.6, 2.3); g.add(catcher);
  g.userData.wheels = [];
  for (const z of [-1.2, 0.2, 1.4]) for (const x of [-0.72, 0.72]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(z === -1.2 ? 0.55 : 0.42, z === -1.2 ? 0.55 : 0.42, 0.18, 16), mat('#d8402f'));
    w.rotation.z = Math.PI / 2; w.position.set(x, z === -1.2 ? 0.6 : 0.5, z); g.add(w); g.userData.wheels.push(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 8), gold); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); hub.position.x += x > 0 ? 0.02 : -0.02; g.add(hub);
  }
  g.userData.chimney = chimTop;
  return g;
}
function buildCar(color) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 3.4), mat('#2b2523')); base.position.y = 0.72; g.add(base);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.9, 3.2), mat(color, { flatShading: false, roughness: 0.5 })); body.position.y = 1.35; g.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 3.22), mat('#d8402f')); stripe.position.y = 1.55; g.add(stripe);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 3.5), mat('#d8402f')); roof.position.y = 2.65; g.add(roof);
  for (const z of [-1.5, 1.5]) for (const x of [-0.65, 0.65]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), mat('#f2c14e')); p.position.set(x, 2.2, z); g.add(p); }
  g.userData.wheels = [];
  for (const z of [-1.1, 1.1]) for (const x of [-0.72, 0.72]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 14), mat('#3a3330')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.45, z); g.add(w); g.userData.wheels.push(w); }
  return g;
}
const loco = add(buildLoco());
const cars = [add(buildCar('#fff1dc')), add(buildCar('#ffe2ea'))];
const SPACING = [4.0 / TRACK_LEN, 7.7 / TRACK_LEN];
let trainT = 0.0;
const tmpV = new THREE.Vector3();
function placeOnTrack(obj, t) {
  t = ((t % 1) + 1) % 1; const p = track.getPointAt(t), tg = track.getTangentAt(t);
  obj.position.copy(p); obj.position.y = TOP + 0.05; obj.lookAt(tmpV.copy(obj.position).add(tg));
}
function placeTrain(t) { placeOnTrack(loco, t); cars.forEach((c, i) => placeOnTrack(c, t - SPACING[i])); }
placeTrain(trainT);

// smoke
const smokeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, roughness: 1 });
const puffs = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), smokeMat.clone()); m.visible = false; scene.add(m); return { m, life: 0 }; });
let puffT = 0;
function emitPuff(boost) {
  const p = puffs.find(x => x.life <= 0); if (!p) return;
  p.m.position.setFromMatrixPosition(loco.userData.chimney.matrixWorld); p.m.position.y += 0.2;
  p.life = 1; p.v = new THREE.Vector3((Math.random() - .5) * .4, 1.6 + boost, (Math.random() - .5) * .4); p.m.visible = true; p.m.scale.setScalar(0.6);
}

// village open car
function buildOpenCar() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 2.3), mat('#6fd3c0', { flatShading: false, roughness: .45 })); body.position.y = 0.6; g.add(body);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.4), mat('#fff8ee')); seat.position.set(0, 1.05, -0.55); g.add(seat);
  const seat2 = seat.clone(); seat2.position.z = 0.3; g.add(seat2);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 0.6), mat('#ffd25e')); hood.position.set(0, 0.95, 0.95); g.add(hood);
  const wheelM = mat('#2b2523');
  g.userData.wheels = [];
  for (const z of [-0.75, 0.75]) for (const x of [-0.72, 0.72]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 14), wheelM); w.rotation.z = Math.PI / 2; w.position.set(x, 0.32, z); g.add(w); g.userData.wheels.push(w); }
  const flag = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 3), mat('#d8402f')); flag.position.set(0.55, 1.9, -0.9); flag.rotation.z = -Math.PI / 2; g.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 5), mat('#7a4b2a')); pole.position.set(0.55, 1.5, -0.9); g.add(pole);
  return g;
}
const openCar = add(buildOpenCar()); openCar.visible = false;
let carT = 0;
function placeCar(t) {
  t = ((t % 1) + 1) % 1; const p = road.getPointAt(t), tg = road.getTangentAt(t);
  openCar.position.copy(p); openCar.position.y = TOP + 0.08; openCar.lookAt(tmpV.copy(openCar.position).add(tg));
}

// ---------- camera control ----------
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
const camGoalPos = new THREE.Vector3(), camGoalLook = new THREE.Vector3(), zoomGoal = new THREE.Vector3();
let camMode = 'free', noZoom = false; // 'free' | 'train' | 'car'
function stationView(out) {
  const s = stopBy('station'); const p = track.getPointAt(s.t), tg = track.getTangentAt(s.t), n = outward(p);
  out.pos.copy(p).addScaledVector(n, -15).addScaledVector(tg, -7).add(new THREE.Vector3(0, 9, 0));
  out.look.copy(p).addScaledVector(n, 3).addScaledVector(tg, 1).add(new THREE.Vector3(0, -2.5, 0));
  return out;
}
function chaseTrain() {
  const t = trainT, p = loco.position, tg = track.getTangentAt(((t % 1) + 1) % 1), n = outward(p);
  camGoalPos.copy(p).addScaledVector(tg, -11).addScaledVector(n, -6).add(new THREE.Vector3(0, 7, 0));
  camGoalLook.copy(p).addScaledVector(tg, 4).add(new THREE.Vector3(0, 1.2, 0));
}
function chaseCar() {
  const p = openCar.position, tg = road.getTangentAt(((carT % 1) + 1) % 1);
  const out = new THREE.Vector3(p.x - VC2.x, 0, p.z - VC2.z).normalize();
  camGoalPos.copy(p).addScaledVector(tg, -6).addScaledVector(out, -3).add(new THREE.Vector3(0, 4.5, 0));
  camGoalLook.copy(p).addScaledVector(tg, 2).add(new THREE.Vector3(0, 0.8, 0));
}
function chaseCapsule() {
  const p = capsule.position, tg = spur.getTangentAt(Math.min(0.999, Math.max(0, capT)));
  camGoalPos.copy(p).addScaledVector(tg, -6).add(new THREE.Vector3(0, 4, 0)).addScaledVector(new THREE.Vector3().crossVectors(tg, UP).normalize(), 2.5);
  camGoalLook.copy(p).addScaledVector(tg, 3).add(new THREE.Vector3(0, 1.2, 0));
}
function villageView() {
  // standing outside the gate, slightly to the side, looking at the ticket booth and the two boards
  if (park.gateLab) park.gateLab.visible = park.ticketLab.visible = false;
  noZoom = true; const asp = camera.aspect, d = asp < 0.62 ? 22 : asp < 1 ? 15 : 10.5;
  camGoalPos.copy(PP(6.4 + d * 0.55, 0, 2.3 + d * 0.8));
  camGoalLook.copy(PP(6.4, 0, 2.3));
}
function houseView(h) {
  const toRoad = new THREE.Vector3(h.rp.x - h.hp.x, 0, h.rp.z - h.hp.z).normalize();
  camGoalPos.copy(h.hp).addScaledVector(toRoad, 10).add(new THREE.Vector3(0, 6.5, 0));
  camGoalLook.copy(h.hp).add(new THREE.Vector3(0, -2.2, 0));
}

// intro path through clouds
const sv = stationView({ pos: new THREE.Vector3(), look: new THREE.Vector3() });
const introPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(30, 120, 190), new THREE.Vector3(10, 85, 120), new THREE.Vector3(-10, 55, 75), new THREE.Vector3(sv.pos.x * 2.2, 22, sv.pos.z * 2.2), sv.pos.clone()
]);
const introLook0 = domeC.clone().add(new THREE.Vector3(0, 4, 0));

// ---------- animation helpers ----------
const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
let anim = null; // {dur, t, step(p), done()}
function run(dur, step, keep = false) {
  return new Promise(res => {
    if (reduce && !keep) dur = Math.min(dur, 0.01);
    anim = { dur, t: 0, step, done: res };
  });
}

// ---------- audio (synth, starts after first gesture) ----------
let ac = null, master = null, soundOn = true, waveGain = null, chugOn = false, chugTimer = 0;
function initAudio() {
  if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = soundOn ? 0.6 : 0; master.connect(ac.destination);
  const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
  waveGain = ac.createGain(); waveGain.gain.value = 0.08;
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.12; lfoG.gain.value = 0.06; lfo.connect(lfoG); lfoG.connect(waveGain.gain); lfo.start();
  src.connect(lp); lp.connect(waveGain); waveGain.connect(master); src.start();
  ac._noise = buf;
}
function whistle() {
  if (!ac || !soundOn) return; const t = ac.currentTime;
  [880, 1108].forEach(f => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.06); g.gain.setValueAtTime(0.09, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 0.75); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.8); });
}
function chug() {
  if (!ac || !soundOn) return; const t = ac.currentTime;
  const s = ac.createBufferSource(); s.buffer = ac._noise; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 1.2;
  const g = ac.createGain(); g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  s.connect(bp); bp.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + 0.2);
}
function ding() {
  if (!ac || !soundOn) return; const t = ac.currentTime;
  [988, 784].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; const s = t + i * 0.22; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.1, s + 0.02); g.gain.exponentialRampToValueAtTime(0.001, s + 0.6); o.connect(g); g.connect(master); o.start(s); o.stop(s + 0.65); });
}
function chime() {
  if (!ac || !soundOn) return; const t = ac.currentTime;
  [1568, 2093, 2637, 3136].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; const s = t + i * 0.09; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.05, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, s + 1.2); o.connect(g); g.connect(master); o.start(s); o.stop(s + 1.25); });
}
function paperSound() {
  if (!ac || !soundOn) return; const t = ac.currentTime;
  for (let i = 0; i < 3; i++) { const s = ac.createBufferSource(); s.buffer = ac._noise; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; const g = ac.createGain(); const st = t + i * 0.18; g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.09, st + 0.03); g.gain.exponentialRampToValueAtTime(0.001, st + 0.25); s.connect(hp); hp.connect(g); g.connect(master); s.start(st, Math.random()); s.stop(st + 0.3); }
}
// VoiceOver double-tap sends click/touchend rather than pointerdown, so listen to all of them
['pointerdown', 'keydown', 'click', 'touchend'].forEach(ev => addEventListener(ev, () => { initAudio(); if (ac && ac.state === 'suspended') ac.resume(); }, { once: false, passive: true, capture: true }));
function setSound(on) {
  soundOn = on; $('sound').textContent = on ? S.soundOn : S.soundOff; $('sound').setAttribute('aria-pressed', String(on));
  if (master) master.gain.value = on ? 0.6 : 0;
}

// ---------- UI text ----------
$('skip').textContent = S.skip; $('home').textContent = S.home; setSound(true);
{ const EX = { tr: ['Siteye dön', '/?stay=1'], en: ['Back to the website', '/en/'], de: ['Zurück zur Website', '/de/'], es: ['Volver a la web', '/es/'], fr: ['Retour au site', '/fr/'], it: ['Torna al sito', '/it/'], nl: ['Terug naar de website', '/nl/'] }[LANG] || ['Back to the website', '/en/'];
  $('exitTxt').textContent = EX[0]; $('exit').href = EX[1]; $('exitIntro').textContent = '⟵ ' + EX[0]; $('exitIntro').href = EX[1];
  new MutationObserver(() => { $('exitIntro').classList.toggle('gone', !$('topbar').classList.contains('hidden')); }).observe($('topbar'), { attributes: true, attributeFilter: ['class'] }); }
document.title = BRAND.name + ' · ' + BRAND.owner;
{ const it = $('introTitle'); it.querySelector('h1').textContent = BRAND.name; it.querySelector('p').innerHTML = '<span class="by">by</span>' + BRAND.owner; }
$('boardTitleTxt').textContent = S.board; $('stripTitle').textContent = S.stripTitle;
$('tourOff').textContent = S.getOff; $('tourOn').textContent = S.keepGoing;

// departure board with flip letters
const DEST = [
  { k: 'village', p: 1 }, { k: 'library', p: 2 }, { k: 'vitrin', p: 3 }, { k: 'stage', p: 4 }, { k: 'atelier', p: 5 }, { k: 'tour', p: 6 }
];
const FLAPCH = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ ';
function buildBoard() {
  const rows = $('rows'); rows.innerHTML = '';
  DEST.forEach(d => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'row' + (d.k === 'tour' ? ' tour' : '');
    const name = d.k === 'tour' ? '🚂 ' + S.tour : S[d.k];
    b.setAttribute('aria-label', `${name}, ${S.platform} ${d.p}`);
    b.innerHTML = `<span class="flap" aria-hidden="true"></span><span class="plat" aria-hidden="true">${d.p}</span>`;
    b.addEventListener('click', () => go(d.k));
    rows.appendChild(b);
    flip(b.querySelector('.flap'), name.toLocaleUpperCase(LANG === 'tr' ? 'tr-TR' : 'en-US'));
  });
}
function flip(el, text) {
  const chars = [...text]; el.innerHTML = chars.map(() => '<span> </span>').join('');
  const spans = el.querySelectorAll('span');
  chars.forEach((ch, i) => {
    let n = reduce ? 0 : 3 + Math.floor(i * 0.6) + Math.floor(Math.random() * 3);
    const tick = () => {
      if (n-- <= 0) { spans[i].textContent = ch; return; }
      spans[i].textContent = FLAPCH[Math.floor(Math.random() * FLAPCH.length)]; setTimeout(tick, 45);
    };
    tick();
  });
}

// village strip
function buildStrip() {
  const ul = $('stripList'); ul.innerHTML = '';
  houses.forEach((h, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gbtn';
    b.innerHTML = `<span class="dot" aria-hidden="true" style="background-color:${h.gm.c}">${h.gm.e}</span><span class="nm">${h.gm.n}</span>`;
    b.addEventListener('click', () => driveTo(i));
    li.appendChild(b); ul.appendChild(li);
  });
}

// ---------- flow ----------
let state = 'intro', busy = false, tourActive = false, tourResolve = null;
function hideAll() { { const st = document.getElementById('strip'); if (st) st.classList.remove('sr'); } ['board', 'strip', 'card', 'tourBar', 'panel', 'reopen'].forEach(id => show(id, false)); const p = document.getElementById('panel'); if (p) p.classList.remove('mini'); }

async function rideTo(k, { express = true } = {}) {
  const target = stopBy(k).t;
  let delta = ((target - trainT) % 1 + 1) % 1; if (delta < 1e-4) return;
  const t0 = trainT; const dist = delta * TRACK_LEN;
  const dur = Math.max(3.3, dist / (express ? 22 : 14));
  noZoom = false; announce(fmt(S.next, { s: S[k] }), Math.min(dur * 1000, 3600));
  initAudio(); if (ac && ac.state === 'suspended') ac.resume();
  whistle(); camMode = 'train'; chugOn = true;
  // the ride (and its chuff-chuff sound) also plays with Reduce Motion / VoiceOver, just a little shorter
  await run(reduce ? Math.min(dur, 3.2) : dur, (p) => { trainT = t0 + delta * ease(p); placeTrain(trainT); }, true);
  trainT = ((t0 + delta) % 1 + 1) % 1; placeTrain(trainT); chugOn = false;
  ding(); announce(fmt(S.arrived, { s: S[k] }));
}

async function go(k) {
  if (busy) return; busy = true; if (park.gateLab) park.gateLab.visible = park.ticketLab.visible = true; hideAll(); studioIn(false);
  if (k === 'tour') { await tour(); busy = false; return; }
  await rideTo(k);
  busy = false;
  arrive(k);
}

function arrive(k) {
  state = k;
  if (k !== 'station') { try { if (!history.state || history.state.oez !== k) history.pushState({ oez: k }, ''); } catch (e) { /* ignore */ } }
  if (k === 'station') { atStation(); return; }
  if (k === 'village') { enterVillage(); return; }
  if (k === 'library') { enterSchool(); return; }
  if (k === 'vitrin') { enterVitrin(); return; }
  if (k === 'atelier') { openAtelier(); return; }
  if (k === 'stage') { openStage(); return; }
  openSoon(k);
}

function atStation() {
  state = 'station'; camMode = 'free'; openCar.visible = false;
  const v = stationView({ pos: new THREE.Vector3(), look: new THREE.Vector3() });
  camGoalPos.copy(v.pos); camGoalLook.copy(v.look);
  show('board'); buildBoard();
  setTimeout(() => $('boardTitle').focus({ preventScroll: true }), 80);
}

let parkTab = 0;
async function enterVillage() {
  camMode = 'free'; openCar.visible = false; villageView();
  setTimeout(() => { announce(S.carHint, 4200); }, 300);
  openPark(parkTab);
}
function openPark(tab = 0) {
  // the list for screen readers (hidden on screen) follows the same steps as the boards: categories, then games
  parkTab = tab; hideAll();
  const b = park.boardList[tab]; park.lastBoard = b;
  $('stripTitle').textContent = '🎡 ' + S.village;
  let tabsEl = $('stripTabs');
  if (!tabsEl) { tabsEl = document.createElement('div'); tabsEl.id = 'stripTabs'; tabsEl.setAttribute('role', 'group'); $('strip').insertBefore(tabsEl, $('stripList')); }
  tabsEl.hidden = false;
  tabsEl.innerHTML = [S.boardL, S.boardR].map((t, i) => `<button type="button" class="tab" aria-pressed="${i === tab}" data-t="${i}">${esc(t)}</button>`).join('');
  tabsEl.querySelectorAll('button').forEach(bt => bt.addEventListener('click', () => { openPark(+bt.dataset.t); tabsEl.querySelector(`[data-t="${bt.dataset.t}"]`)?.focus(); }));
  const lay = boardCells(b), ul = $('stripList'); ul.innerHTML = '';
  const cap = document.createElement('li'); cap.innerHTML = `<h3 class="sr-h" style="margin:0;color:#fff">${esc(lay.title === b.title ? b.title : b.title + ' · ' + lay.title)}</h3>`; ul.appendChild(cap);
  lay.cells.forEach(c => {
    if (c.kind === 'none' || c.off) return;
    const li = document.createElement('li');
    if (c.kind === 'game') {
      const g = c.g;
      li.innerHTML = `<a class="gbtn" href="${GAMES_ADDRESS + g.f}/?lang=${LANG}" target="_blank" rel="noopener" aria-label="${esc(g.n + ' · ' + L(g) + (g.age ? ', ' + fmt(S.ageTag, { a: g.age }) : '') + (g.a11y ? ', ' + S.badge.replace(/^◉\s*/, '') : ''))}"><span class="dot" aria-hidden="true" style="background-color:${g.c};${g.cover ? `background-image:url(${g.cover})` : ''}">${g.cover ? '' : g.e}</span><span class="nm" aria-hidden="true">${esc(g.n)}${g.a11y ? ' ◉' : ''}</span></a>`;
    } else {
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'gbtn';
      bt.innerHTML = c.kind === 'cat' ? `<span class="dot" aria-hidden="true">${CAT_E[c.cat] || '🎮'}</span><span class="nm">${esc(c.label)} · ${esc(fmt(S.gamesCount, { n: c.n }))}</span>` : `<span class="nm">${esc(c.label)}</span>`;
      bt.addEventListener('click', () => { boardStep(b, c); openPark(tab); setTimeout(() => $('stripList').querySelector('a,button')?.focus(), 30); });
      li.appendChild(bt);
    }
    ul.appendChild(li);
  });
  show('strip'); $('strip').classList.add('sr');
}
function boardStep(b, c) {
  b.path = b.path || [];
  if (c.kind === 'cat') { b.path.push(c.cat); b.page = 0; }
  else if (c.kind === 'up') { b.path.pop(); b.page = 0; }
  else if (c.kind === 'next' && !c.off) b.page++;
  else if (c.kind === 'prev' && !c.off) b.page--;
  else return false;
  park.lastBoard = b; boardDraw(b); return true;
}
async function driveTo(i) {
  if (busy) return; busy = true; show('card', false);
  const h = houses[i];
  let delta = ((h.t - carT) % 1 + 1) % 1;
  if (delta > 1e-4) {
    const t0 = carT; camMode = 'car';
    const dur = Math.max(1.2, delta * road.getLength() / 9);
    await run(dur, (p) => { carT = t0 + delta * ease(p); placeCar(carT); });
    carT = h.t;
  }
  camMode = 'free'; houseView(h);
  busy = false; (h.open || (() => openGame(h.gm)))();
}

function openGame(g) {
  $('cardCover').style.background = g.cover ? `center/cover url(${g.cover})` : g.c;
  $('cardCover').textContent = g.cover ? '' : g.e;
  $('cardTitle').textContent = g.n; $('cardText').textContent = L(g);
  $('cardBadge').textContent = S.badge; show('cardBadge', !!g.a11y);
  const acts = $('cardActs'); acts.innerHTML = '';
  const a = document.createElement('a'); a.className = 'btn pri'; a.href = GAMES_ADDRESS + g.f + '/?lang=' + LANG; a.target = '_blank'; a.rel = 'noopener'; a.textContent = S.play; acts.appendChild(a);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec'; b.textContent = S.backPark;
  b.addEventListener('click', () => { show('card', false); villageView(); openPark(parkTab); });
  acts.appendChild(b);
  show('card'); announce(fmt(S.arrivingAt, { g: g.n }), 2400);
  setTimeout(() => $('cardTitle').focus({ preventScroll: true }), 80);
}

function openSoon(k) {
  camMode = 'free';
  const p = track.getPointAt(stopBy(k).t), n = outward(p), tg = track.getTangentAt(stopBy(k).t);
  const focus = k === 'atelier' ? p.clone().addScaledVector(n, 7.5) : p.clone().addScaledVector(n, -7);
  camGoalPos.copy(p).addScaledVector(n, k === 'atelier' ? -6 : 9).addScaledVector(tg, -4).add(new THREE.Vector3(0, 7, 0));
  camGoalLook.copy(focus).add(new THREE.Vector3(0, 3, 0));
  $('cardCover').style.background = k === 'library' ? '#8a5a9e' : k === 'stage' ? '#c0263a' : '#2e4a75';
  $('cardCover').textContent = k === 'library' ? '📚' : k === 'stage' ? '🎭' : '🗼';
  $('cardTitle').textContent = S[k] + ' · ' + S.soonTag; $('cardText').textContent = k === 'stage' ? S.stageText : S.soon[k];
  show('cardBadge', false);
  const acts = $('cardActs'); acts.innerHTML = '';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pri'; b.textContent = S.backStation; b.addEventListener('click', goHome); acts.appendChild(b);
  show('card'); setTimeout(() => $('cardTitle').focus({ preventScroll: true }), 80);
}


// ---------- panel (library, showcase, atelier) ----------
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function openPanel({ title, hint = '', tabs = null, active = 0, render, note = '', back = null }) {
  hideAll(); show('panel');
  { const pb = $('panelBack'); if (pb) { show('panelBack', !!back); if (back) { pb.textContent = back.label; pb.onclick = back.fn; } } }
  $('panelTitle').textContent = title; $('panelHint').textContent = hint; $('panelNote').textContent = note; show('panelNote', !!note);
  const tb = $('tabs'); tb.innerHTML = ''; show('tabs', !!tabs);
  const draw = (i) => {
    [...tb.children].forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    $('panelBody').innerHTML = ''; render(i, $('panelBody'));
  };
  if (tabs) tabs.forEach((t, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.className = 'tab'; b.textContent = t;
    b.addEventListener('click', () => draw(i));
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; tb.children[n].focus(); draw(n); } });
    tb.appendChild(b);
  });
  draw(active);
  setTimeout(() => $('panelTitle').focus({ preventScroll: true }), 80);
}
function closePanelStay() {
  document.querySelectorAll('#panel video, #panel audio').forEach(m => m.pause());
  show('panel', false); show('reopen'); setTimeout(() => $('reopen').focus({ preventScroll: true }), 60);
}
$('panelClose').addEventListener('click', closePanelStay);
$('reopen').addEventListener('click', () => { show('reopen', false); $('panel').classList.remove('mini'); show('panel'); setTimeout(() => $('panelTitle').focus({ preventScroll: true }), 60); });
$('panelMini').addEventListener('click', () => { const m = $('panel').classList.toggle('mini'); $('panelMini').setAttribute('aria-expanded', String(!m)); $('panelMini').textContent = m ? '▴' : '▾'; });
{ const PC = { tr: ['✕ Kapat', 'Pencereyi kapat'], en: ['✕ Close', 'Close this window'], de: ['✕ Schließen', 'Fenster schließen'], es: ['✕ Cerrar', 'Cerrar esta ventana'], fr: ['✕ Fermer', 'Fermer cette fenêtre'], it: ['✕ Chiudi', 'Chiudi questa finestra'], nl: ['✕ Sluiten', 'Dit venster sluiten'] }[LANG] || ['✕ Close', 'Close this window'];
  $('panelClose').textContent = PC[0]; $('panelClose').setAttribute('aria-label', PC[1]);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('panel').classList.contains('hidden')) closePanelStay(); });
  const RO = { tr: ['☰ Menü', 'Menüyü küçült', 'Menüyü aç'], en: ['☰ Menu', 'Fold the menu', 'Open the menu'], de: ['☰ Menü', 'Menü einklappen', 'Menü öffnen'], es: ['☰ Menú', 'Plegar el menú', 'Abrir el menú'], fr: ['☰ Menu', 'Replier le menu', 'Ouvrir le menu'], it: ['☰ Menu', 'Riduci il menu', 'Apri il menu'], nl: ['☰ Menu', 'Menu inklappen', 'Menu openen'] }[LANG] || ['☰ Menu', 'Fold the menu', 'Open the menu'];
  $('reopen').textContent = RO[0]; $('reopen').setAttribute('aria-label', RO[2]); $('panelMini').setAttribute('aria-label', RO[1]); }

// library
function openBook() { const b = window.__book; if (!b) return; run(1.3, (p) => { b.pops.scale.y = 0.02 + 0.98 * ease(p); }); }
function closeBook() { const b = window.__book; if (b) b.pops.scale.y = 0.02; }
function schoolOverview() {
  camGoalPos.copy(SV(12, 5, 12)); camGoalLook.copy(SV(-1.5, -1, -1));
}
function enterSchool() {
  camMode = 'free'; schoolOverview();
  openCar.visible = true; carT = 0.25; placeCar(carT);
  setTimeout(() => { announce(S.schoolHint, 4200); }, 400);
  show('strip'); if ($('stripTabs')) $('stripTabs').hidden = true; $('stripTitle').textContent = S.stripSchool; buildStrip();
  setTimeout(() => $('stripTitle').setAttribute('tabindex', '-1') || $('stripTitle').focus({ preventScroll: true }), 100);
}
function backToVillageBtn() { return { label: S.backVillage, fn: () => { hideAll(); closeBook(); schoolOverview(); show('strip'); $('stripList').querySelector('button')?.focus(); } }; }
let regionNames = null; try { regionNames = new Intl.DisplayNames([LANG], { type: 'region' }); } catch (e) { /* ignore */ }
const flag = (cc) => String.fromCodePoint(...[...cc].map(ch => 0x1F1A5 + ch.charCodeAt(0)));
const buyMenu = (x) => `<details class="buy"><summary class="btn pri sm" aria-label="${esc(x.n + ' · ' + S.buy)}">${esc(S.buy)}</summary>
  <div class="stores" role="group" aria-label="${esc(S.chooseStore)}"><p>${esc(S.chooseStore)}</p>${AMAZON_STORES.map(([cc, d]) => `<a class="btn sec sm" href="https://www.${d}/dp/${encodeURIComponent(x.asin)}" target="_blank" rel="noopener" aria-label="${esc(x.n + ' · Amazon ' + (regionNames ? regionNames.of(cc) : cc))}"><span aria-hidden="true">${flag(cc)}</span> ${esc(regionNames ? regionNames.of(cc) : cc)}</a>`).join('')}</div></details>`;
// language shelves: the visitor's language first (Turkish visitors see Turkish books first, everyone else English first)
const SHELF_L = AUDIO_SHELVES[LANG] || AUDIO_SHELVES.en; // [English, Turkish]
const SHELF_ES = ['es', SHELF_L[2] || 'Libros en español'];
const SHELF_ORDER = LANG === 'tr' ? [['tr', SHELF_L[1]], ['en', SHELF_L[0]], SHELF_ES] : LANG === 'es' ? [SHELF_ES, ['en', SHELF_L[0]], ['tr', SHELF_L[1]]] : [['en', SHELF_L[0]], ['tr', SHELF_L[1]], SHELF_ES];
function byLang(list, def) {
  const g = SHELF_ORDER.map(([k, label]) => ({ k, label, items: list.filter(x => (x.b || def) === k) })).filter(x => x.items.length);
  const rest = list.filter(x => !SHELF_ORDER.some(([k]) => (x.b || def) === k));
  if (rest.length) { if (g.length) g[g.length - 1].items.push(...rest); else g.push({ k: 'any', label: '', items: rest }); }
  return g;
}
const shelfHead = (label) => label ? `<h3 class="shelfhead">${esc(label)}</h3>` : '';
function renderBooks(secs, anims) {
  return (i, el) => {
      const all = BOOKS.filter(x => x.sec === secs[i]); const groups = byLang(all, 'tr');
      el.innerHTML = groups.map(gr => { const list = gr.items; return shelfHead(gr.label, groups.length) + `<ul class="items ${anims[i]}">` + list.map((x, j) => `<li style="--d:${j * 0.12}s">${x.cover ? `<img class="tile cov" src="${esc(x.cover)}" alt="" loading="lazy" style="object-fit:cover">` : `<span class="tile" style="background:${x.c}" aria-hidden="true">${x.e}</span>`}
        <div class="it"><h3>${esc(x.n)}</h3><p>${esc(L(x))}</p>
        <span class="tag ${x.price === 'free' ? 'free' : 'paid'}">${x.price === 'free' ? S.free : x.price === 'soon' ? S.soonShort : S.paid}</span>
        <div class="acts">${x.read ? `<a class="btn pri sm" href="${esc(x.read)}" aria-label="${esc(x.n + ' · ' + S.readBtn)}">${S.readBtn}</a>` : ''}${x.listen ? `<a class="btn sec sm" href="${esc(x.listen)}" aria-label="${esc(x.n + ' · ' + S.listenBtn)}">${S.listenBtn}</a>` : ''}${x.asin ? `<button type="button" class="btn pri sm" data-buy="${esc(x.asin)}" aria-label="${esc(x.n + ' · ' + S.buyVitrin)}">${S.buyVitrin}</button>` : ''}${x.pdf ? `<a class="btn pri sm" href="${esc(x.pdf)}" download data-club="pdf">${S.pdf}</a>` : ''}
        ${(x.links || []).map(l => `<a class="btn ${x.pdf ? 'sec' : 'pri'} sm" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="${esc(x.n + ' · ' + l.label)}">${esc(l.label)}</a>`).join('')}
        ${x.sec !== 'sci' && !x.listen && !x.read ? `<button type="button" class="btn sec sm" data-listen="1">${S.listen}</button>` : ''}</div></div></li>`).join('') + '</ul>'; }).join('') || `<ul class="items"><li><div class="it"><p>${esc(S.emptySection)}</p></div></li></ul>`;
      el.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => { pendingItem = SHOWCASE.find(it => it.asin === b.dataset.buy) || null; hideAll(); closeBook(); go('vitrin'); }));
      el.querySelectorAll('[data-listen]').forEach(b => b.addEventListener('click', () => announce(S.listenSoon, 4200)));
      if (secs[i] === 'kids') birdFlap(1.6);
    };
}
const FIREPLACE = () => `<div class="hearth" role="img" aria-label="${esc(S.fireplace)}"><div class="mantel"></div><div class="firebox"><span class="fl f1"></span><span class="fl f2"></span><span class="fl f3"></span><span class="log"></span></div><span class="hcap" aria-hidden="true">${esc(S.fireplace)}</span></div>`;
function openCollege() {
  openPanel({ title: '🎓 ' + S.college, hint: S.collegeHint, tabs: [S.tabAcademy, S.secAdult, S.secFree, S.secSci], note: S.sample,
    render: (i, el) => { if (i === 0) { el.innerHTML = `<p class="prose">${esc(S.academy)}</p>`; return; } if (i === 2) { el.innerHTML = `<p class="prose">${esc(S.freeHint)}</p>` + mediaList(FREE_READS, 'read'); el.insertAdjacentHTML('afterbegin', FIREPLACE()); return; } if (i === 3) i = 2; renderBooks(['', 'adult', 'sci'], ['', 'pop', 'drawer'])(i, el); el.insertAdjacentHTML('afterbegin', FIREPLACE()); },
    back: backToVillageBtn() });
}
function openKids() {
  openBook(); paperSound();
  openPanel({ title: '📖 ' + S.kidsCorner, hint: S.libHint, render: renderBooks(['kids'], ['fly']), back: backToVillageBtn() });
}
function openApps() {
  openPanel({ title: '💡 ' + S.eduApps, hint: S.appsHint, back: backToVillageBtn(), render: (i, el) => {
    el.innerHTML = '<ul class="items">' + EDU_APPS.map(x => `<li><span class="tile" style="background:${x.c}" aria-hidden="true">${x.e}</span><div class="it"><h3>${esc(x.n)}</h3><p>${esc(L(x))}</p>
      ${x.link ? `<div class="acts"><a class="btn pri sm" href="${esc(x.link)}" target="_blank" rel="noopener">${S.open}</a></div>` : `<span class="tag paid">${S.soonShort}</span>`}</div></li>`).join('') + '</ul>';
  } });
}
function mediaList(all, kind, def = 'tr') {
  if (!all.length) return `<p class="prose">${esc(S.emptySection)}</p>`;
  const groups = byLang(all, def);
  return groups.map(gr => shelfHead(gr.label, groups.length) + mediaUl(gr.items)).join('');
}
function mediaUl(list) {
  if (!list.length) return `<p class="prose">${esc(S.emptySection)}</p>`;
  return '<ul class="items">' + list.map(x => { const a = [];
    if (x.listen) a.push(`<a class="btn pri sm" href="${esc(x.listen)}"${x.same ? '' : ' target="_blank" rel="noopener"'} aria-label="${esc(x.n + ' · ' + S.listenBtn)}">${S.listenBtn}</a>`);
    if (x.read) a.push(`<a class="btn pri sm" href="${esc(x.read)}" aria-label="${esc(x.n + ' · ' + S.readBtn)}">${S.readBtn}</a>`);
    if (x.pdf) a.push(`<a class="btn ${x.listen || x.read ? 'sec' : 'pri'} sm" href="${esc(x.pdf)}" target="_blank" rel="noopener" data-club="pdf" aria-label="${esc(x.n + ' · PDF')}">📄 PDF</a>`);
    if (!a.length) a.push(`<span class="tag paid">${esc(S.linkSoon)}</span>`);
    return `<li>${x.cover ? `<img class="tile" src="${esc(x.cover)}" alt="" style="object-fit:cover">` : `<span class="tile" style="background:${x.c}" aria-hidden="true">${x.e}</span>`}<div class="it"><h3>${esc(x.n)}</h3><p>${esc(L(x))}${x.src ? ' · ' + esc(x.src) : ''}</p><div class="acts">${a.join('')}</div></div></li>`; }).join('') + '</ul>';
}
function openAudio() {
  chime();
  const AS = SHELF_ORDER.filter(s => AUDIOBOOKS.some(x => (x.b || 'tr') === s[0])); openPanel({ title: '🎧 ' + S.audio, hint: S.audioHint, back: backToVillageBtn(), tabs: AS.map(x => x[1]), render: (i, el) => { el.innerHTML = mediaUl(AUDIOBOOKS.filter(x => (x.b || 'tr') === AS[i][0])); } });
}
function openCinema() {
  openPanel({ title: '🎬 ' + (S.cinT || 'Sinema'), back: backToVillageBtn(), render: (i, el) => { el.innerHTML = `<p class="prose">${esc(S.cinD || '')}</p><ul class="items">
      <li><span class="tile" style="background:#7fd3ef" aria-hidden="true">🐢</span><div class="it"><h3>${LANG === 'tr' ? 'Luma Resifi’nin Sırrı' : 'The Secret of Luma Reef'}</h3><p>Türkçe · English</p></div></li>
      <li><span class="tile" style="background:#f6c06b" aria-hidden="true">🎨</span><div class="it"><h3>${LANG === 'tr' ? 'Kaybolan Ressam' : LANG === 'it' ? 'Il pittore scomparso' : 'The Vanishing Painter'}</h3><p>Türkçe · English · Italiano</p></div></li>
    </ul><div class="acts" style="margin-top:12px"><a class="btn pri" href="/sinema/?lang=${LANG}">🎬 ${esc(S.cinGo || 'Sinemaya gir')}</a></div>`; } });
}
function openBoard() {
  openPanel({ title: '🖍 ' + S.chalk, back: backToVillageBtn(), render: (i, el) => { el.innerHTML = `<ul class="items">
      <li><span class="tile" style="background:#2f4b3f;color:#fff" aria-hidden="true">🖍</span><div class="it"><h3>${esc(S.chalk)}</h3><p>${esc(S.chalkD)}</p><div class="acts"><a class="btn pri sm" href="/ogren/tahta/?lang=${LANG}">${S.open}</a></div></div></li>
    </ul>`; } });
}
function openGarden() {
  openPanel({ title: '🌸 ' + S.garden, back: backToVillageBtn(), render: (i, el) => { el.innerHTML = `<p class="prose">${esc(S.gardenText)}</p><ul class="items">
      <li><span class="tile" style="background:#9AD0E6" aria-hidden="true">💭</span><div class="it"><h3>${esc(S.breathT)}</h3><p>${esc(S.breathD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/nefes/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><span class="tile" style="background:#F6E27A" aria-hidden="true">🎧</span><div class="it"><h3>${esc(S.soundT)}</h3><p>${esc(S.soundD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/ses/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><span class="tile" style="background:#F6B26B" aria-hidden="true">🎵</span><div class="it"><h3>${esc(S.musicT)}</h3><p>${esc(S.musicD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/muzik/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><span class="tile" style="background:#E9B65C" aria-hidden="true">⏳</span><div class="it"><h3>${esc(S.sandT)}</h3><p>${esc(S.sandD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/kum/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><span class="tile" style="background:#9fd77a" aria-hidden="true">🐌</span><div class="it"><h3>${esc(S.snailT)}</h3><p>${esc(S.snailD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/sonsuz/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><img class="tile" src="/etkinlik/sablon/k-47.jpg" alt="" style="object-fit:cover;background:#fffdf7"><div class="it"><h3>${LANG === 'tr' ? 'Etkinlik ve Boyama Odası' : 'Activity &amp; Colouring Room'}</h3><p>${LANG === 'tr' ? 'Aileler için 120 erişilebilir evde oyun ve 40 yazdırılabilir boyama sayfası; görmeyen ve az gören, işitmeyen ve az işiten çocuklara uyarlamalarla. Yaptıklarınızı işaretleyin, seçtiklerinizi yazdırın.' : LANG === 'es' ? '120 actividades de juego accesibles para familias y 40 láminas para colorear imprimibles.' : '120 accessible play activities for families and 40 printable colouring pages.'}</p><div class="acts"><a class="btn pri sm" href="/etkinlik/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><img class="tile" src="/bahce/aktivite/dev-yapraklar/kart.png" alt="" style="object-fit:cover;background:#fffdf7"><div class="it"><h3>${esc(S.actT)}</h3><p>${esc(S.actD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/aktivite/?lang=${LANG}">${S.open}</a></div></div></li>
      <li><img class="tile" src="covers/sembol-bahcesi.jpg" alt="" style="object-fit:cover"><div class="it"><h3>${esc(S.colorT)}</h3><p>${esc(S.colorD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/boyama/sembol-bahcesi-boyama.pdf" download data-club="boyama" aria-label="${esc(S.colorT + ' · PDF')}">${S.pdf}</a></div></div></li>
      <li><img class="tile" src="covers/hayvanlar-alemi.jpg" alt="" style="object-fit:cover"><div class="it"><h3>${esc(S.animalT)}</h3><p>${esc(S.animalD)}</p><div class="acts"><a class="btn pri sm" href="/bahce/boyama/hayvanlar-alemi-boyama.pdf" download data-club="boyama" aria-label="${esc(S.animalT + ' · PDF')}">${S.pdf}</a></div></div></li>
    </ul><p class="prose"><span class="tag paid">${esc(S.gardenMore)}</span></p>`; } });
}
let flapUntil = 0; function birdFlap(sec) { flapUntil = clock.elapsedTime + sec; }

// showcase
let pendingItem = null;
async function enterVitrin() {
  busy = true; capsule.visible = true; capT = 0; placeCapsule(0);
  announce(S.capsule, 3200); chime();
  camMode = 'capsule';
  await run(2.8, (p) => { capT = ease(p); placeCapsule(capT); });
  camMode = 'free';
  noZoom = true;
  { const a0 = Math.atan2(vitP.z, vitP.x) + Math.PI / SHOWCASE.length;
    camGoalPos.set(domeC.x + Math.cos(a0) * 5.0, domeC.y + 1.7, domeC.z + Math.sin(a0) * 5.0);
    camGoalLook.set(domeC.x - Math.cos(a0) * 4, domeC.y + 4.2, domeC.z - Math.sin(a0) * 4); }
  busy = false;
  openPanel({ title: '💎 ' + S.vitrinTitle, hint: S.vitrinHint, note: S.sample, render: (i, el) => {
    const rows = []; let k = 0, w = 3; while (k < SHOWCASE.length) { rows.push(SHOWCASE.slice(k, k + w)); k += w; w = w === 3 ? 2 : 3; }
    el.innerHTML = '<div class="hexes">' + rows.map(r => '<div class="hexrow">' + r.map(it => { const idx = SHOWCASE.indexOf(it); return `<button type="button" class="hex" data-i="${idx}" style="--c:${it.c}" aria-label="${esc(it.n + ', ' + L(it))}"><span aria-hidden="true" class="he">${it.e}</span><span aria-hidden="true" class="hn">${esc(it.n)}</span></button>`; }).join('') + '</div>').join('') + '</div>';
    el.querySelectorAll('.hex').forEach(b => b.addEventListener('click', () => showItem(SHOWCASE[+b.dataset.i])));
  } });
  if (pendingItem) { const it = pendingItem; pendingItem = null; setTimeout(() => showItem(it), 300); }
}
function showItem(it) {
  chime();
  $('cardCover').style.background = it.c; $('cardCover').textContent = it.e;
  $('cardTitle').textContent = it.n; $('cardText').textContent = L(it); show('cardBadge', false);
  const acts = $('cardActs'); acts.innerHTML = '';
  if (it.asin) acts.insertAdjacentHTML('beforeend', buyMenu(it));
  else if (it.link) { const a = document.createElement('a'); a.className = 'btn pri'; a.href = it.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = it.kind === 'game' ? S.store : S.amazon; acts.appendChild(a); }
  else { const sp = document.createElement('span'); sp.className = 'btn sec'; sp.textContent = S.soonShort; acts.appendChild(sp); }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec'; b.textContent = S.back;
  b.addEventListener('click', () => { show('card', false); show('panel'); $('panelBody').querySelector('.hex')?.focus(); });
  acts.appendChild(b);
  show('panel', false); show('card'); setTimeout(() => $('cardTitle').focus({ preventScroll: true }), 80);
}

// atelier
function studioIn(open) {
  noZoom = open; studio.target = open ? 1 : 0;
  if (reduce || !open) { studio.open = studio.target; placeSlats(); }
}
function slatHalf() { return 0.09; }
function placeSlats() {
  const lift = studio.open * (studio.slatTop + 0.2);
  studio.slats.forEach(sl => { const y = sl.userData.y0 + lift; sl.position.y = Math.min(y, studio.slatTop); sl.visible = y < studio.slatTop - slatHalf(); });
}
function studioLook(key) {
  const c = studio.corners[key] || new THREE.Vector3(0, 0, -1);
  camGoalPos.copy(studio.g.localToWorld(new THREE.Vector3(c.x * 0.3, 1.75, studio.D / 2 - 0.3)));
  camGoalLook.copy(studio.g.localToWorld(new THREE.Vector3(c.x, 1.1, c.z)));
}
function openAtelier() {
  camMode = 'free';
  // walk up to the red door first, then the front opens and we are inside
  camGoalPos.copy(studio.g.localToWorld(new THREE.Vector3(2.0, 3.0, studio.D / 2 + 9)));
  camGoalLook.copy(studio.g.localToWorld(new THREE.Vector3(0, 1.4, 0)));
  setTimeout(() => { if (state !== 'atelier') return; studioIn(true); setTimeout(() => { if (state === 'atelier') studioLook(keysNow()); }, reduce ? 0 : 1300); }, reduce ? 0 : 900);
  const keys = ['story', 'making', 'mail', 'news', 'contact', 'mail']; let cur = 0; const keysNow = () => keys[cur];
  openPanel({ title: "🛠 " + S.atelier, hint: S.studioHint, tabs: [S.tabStory, S.tabMaking, S.tabMail, S.tabNews, S.tabContact, 'Öz Club'], render: (i, el) => {
    if (i === 5) { if (window.OEZClub) window.OEZClub.card(el); else el.innerHTML = '<p class="prose">Öz Club</p>'; }
    cur = i; if (studio.target === 1 && studio.open > 0.95) studioLook(keys[i]);
    if (i === 0) el.innerHTML = `<figure class="me"><img src="/ada/ozden-oz-uslu.jpg" alt="${esc(BRAND.owner)}" width="240" height="240" loading="lazy"></figure><p class="prose">${esc(S.story)}</p>`;
    if (i === 1) el.innerHTML = `<p class="prose">${esc(S.making)}</p>`;
    if (i === 3) el.innerHTML = '<ul class="items">' + NEWS.map(x => `<li><span class="tile" style="background:#fff59d" aria-hidden="true">📌</span><div class="it"><h3>${esc(x.date)}</h3><p>${esc(L(x))}</p></div></li>`).join('') + '</ul>';
    if (i === 4) el.innerHTML = `<p class="prose">${esc(S.contactText)}</p><p class="prose"><a class="btn pri" href="mailto:${BRAND.email}">✉ ${BRAND.email}</a></p><p class="prose"><a href="/gizlilik/">🔒 Gizlilik · Privacy · KVKK</a></p>` +
      '<ul class="items">' + SOCIAL.map(x => `<li><span class="tile" style="background:${x.c}" aria-hidden="true">${x.e}</span><div class="it"><h3>${esc(x.n)}</h3>${x.url ? `<div class="acts"><a class="btn pri sm" href="${esc(x.url)}" target="_blank" rel="noopener">${S.open}</a></div>` : `<span class="tag paid">${S.soonShort}</span>`}</div></li>`).join('') + '</ul>';
    if (i === 2) {
      el.innerHTML = `<p class="prose">${esc(S.mailIntro)}</p><form id="mailForm" class="form" novalidate>
        <label for="fName">${S.fName}</label><input id="fName" name="name" autocomplete="name">
        <label for="fMail">${S.fMail}</label><input id="fMail" name="email" type="email" autocomplete="email">
        <label for="fMsg">${S.fMsg}</label><textarea id="fMsg" name="message" rows="4" maxlength="4000"></textarea>
        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
        <button class="btn pri" type="submit">${S.send}</button></form><p id="mailOk" class="ok hidden" role="status"></p>`;
      $('mailForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = e.target, data = Object.fromEntries(new FormData(f));
        let msg = S.sentDemo;
        if (!String(data.message || '').trim()) { msg = S.mailEmpty; }
        else {
          try {
            const r = await fetch('https://ozden-mektup.ozdenozuslu.workers.dev/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, lang: LANG }) });
            if (r.ok) { msg = S.sentOk; f.reset(); }
          } catch (_) { /* deneme sürümünde sunucu yok: deneme mesajı gösterilir */ }
        }
        $('mailOk').textContent = msg; show('mailOk'); live(msg);
      });
    }
  } });
}

function openStage() {
  camMode = 'free';
  const g = window.__stage; const f = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion);
  camGoalPos.copy(g.position).addScaledVector(f, 8.5).add(new THREE.Vector3(0, 6.5, 0));
  camGoalLook.copy(g.position).add(new THREE.Vector3(0, 2.0, 0));
  openPanel({ title: '🎭 ' + S.stage, hint: S.stageHint, tabs: [S.tabSongs || 'Şarkılarım', S.tabShows, S.tabVideos], render: (i, el) => {
    i = (i + 2) % 3;
    if (i === 2) el.innerHTML = '<ul class="songs" style="list-style:none;padding:0;margin:0">' + SONGS.map(x => `<li style="margin-bottom:16px"><h3 style="margin:0 0 4px">🎵 ${esc(x.title)} <span style="font-weight:400;font-size:.85em">(${esc(x.dur)})</span></h3><p style="margin:0 0 8px">${esc(L(x))}</p>${x.youtube ? `<button type="button" class="yt-facade" data-yt="${x.youtube}" data-title="${esc(x.title)} – YouTube" aria-label="${({ tr: "Klibi oynat", en: "Play the music video", de: "Musikvideo abspielen", es: "Reproducir el videoclip", fr: "Lire le clip", it: "Riproduci il videoclip", nl: "Videoclip afspelen" })[LANG] || "Play the music video"}: ${esc(x.title)} (YouTube)" style="position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;border-radius:10px;overflow:hidden;background:#000 url(${x.poster}) center/cover;cursor:pointer;margin-bottom:8px"><span aria-hidden="true" style="position:absolute;inset:0;margin:auto;width:72px;height:52px;border-radius:14px;background:rgba(204,0,0,.92);color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center">▶</span></button>` : ""}<audio controls preload="none" src="${x.src}" aria-label="${esc(x.title)}" style="width:100%"></audio><details style="margin-top:8px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center">${esc(S.lyricsBtn || 'Şarkı sözleri')}</summary><div lang="${x.lang}" style="white-space:pre-line;line-height:1.6">${esc(x.lyrics)}</div></details></li>`).join('') + '</ul>';
    if (i === 0) el.innerHTML = '<ul class="shows">' + SHOWS.map(x => `<li><img src="${x.img}" alt="${esc(L(x.alt))}" loading="lazy"><div class="it"><h3>${esc(x.title)}</h3><p>${esc(L(x))}</p></div></li>`).join('') + '</ul>';
    if (i === 1) el.innerHTML = `<a class="btn" style="display:block;text-align:center;margin-bottom:12px" href="../sinema/?lang=${LANG}">🎬 ${esc(S.cinema||"Sinema")}</a><div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${YT.uploads}" title="${esc(S.ytTitle)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <div class="acts" style="margin-top:10px">${YT.channels.map(c => `<a class="btn sec sm" href="${esc(c.url)}" target="_blank" rel="noopener">▶ ${esc(L(c))}</a>`).join(' ')}</div>`;
  } });
}

async function tour() {
  tourActive = true;
  const order = ['village', 'library', 'vitrin', 'stage', 'atelier'];
  for (const k of order) {
    if (!tourActive) return;
    await rideTo(k, { express: false });
    if (!tourActive) return;
    show('tourBar'); setTimeout(() => $('tourOn').focus({ preventScroll: true }), 60);
    const choice = await new Promise(res => { tourResolve = res; setTimeout(() => res('auto'), reduce ? 6000 : 4500); });
    tourResolve = null; show('tourBar', false);
    if (choice === 'off') { tourActive = false; arrive(k); return; }
  }
  if (!tourActive) return;
  await rideTo('station', { express: false });
  tourActive = false; announce(S.tourEnd, 3500); atStation();
}
$('tourOff').addEventListener('click', () => tourResolve && tourResolve('off'));
$('tourOn').addEventListener('click', () => tourResolve && tourResolve('on'));

async function goHome() {
  if (park.gateLab) park.gateLab.visible = park.ticketLab.visible = true;
  if (busy && !tourActive) return;
  tourActive = false; if (tourResolve) tourResolve('stop');
  hideAll(); openCar.visible = false; capsule.visible = false; closeBook(); studioIn(false); noZoom = false;
  busy = true;
  if (trainT > 1e-4) await rideTo('station');
  busy = false; atStation();
}
$('home').addEventListener('click', goHome);
{ const lb = $('langBtn'); if (lb) { lb.innerHTML = LANGS.map(([c, n]) => `<option value="${c}"${c === LANG ? ' selected' : ''}>${c.toUpperCase()} · ${n}</option>`).join(''); lb.setAttribute('aria-label', 'Language / Dil'); lb.addEventListener('change', () => { try { localStorage.setItem('oez.lang', lb.value); } catch (e) { /* ignore */ } location.reload(); }); } }
$('sound').addEventListener('click', () => { initAudio(); setSound(!soundOn); });

// ---------- intro ----------
let introDone = false;
let visited = false; try { visited = localStorage.getItem('oez.visited') === '1'; localStorage.setItem('oez.visited', '1'); } catch (e) { /* ignore */ }
function finishIntro() {
  if (introDone) return; introDone = true;
  anim = null; show('skip', false);
  $('introTitle').style.opacity = 0; setTimeout(() => show('introTitle', false), 1000);
  show('topbar'); camera.position.copy(camPos); camera.lookAt(camLook);
  announce(S.welcome, 4200); whistle();
  atStation();
}
$('skip').addEventListener('click', finishIntro);
if (reduce) {
  show('introTitle', false); finishIntro();
} else {
  // first visit: full 5 s glide through the clouds; return visits: a shorter 3 s descent from the cloud layer
  const T0 = visited ? 0.45 : 0, DUR = visited ? 2.2 : 4.0;
  camPos.copy(introPath.getPointAt(T0)); camLook.copy(introLook0);
  run(DUR, (p) => {
    p = T0 + (1 - T0) * p;
    const e = ease(p);
    camPos.copy(introPath.getPointAt(e));
    camLook.copy(introLook0).lerp(sv.look, Math.min(1, e * 1.15));
    $('introTitle').style.opacity = String(p < 0.75 ? 1 : Math.max(0, 1 - (p - 0.75) * 4));
  }).then(finishIntro);
  canvas.addEventListener('pointerdown', () => { if (!introDone) finishIntro(); }, { once: true });
}

// ---------- loop ----------
const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
  if (anim) {
    anim.t += dt; const p = Math.min(1, anim.t / anim.dur); anim.step(p);
    if (p >= 1) { const d = anim.done; anim = null; d(); }
  }
  // sea waves
  const pa = seaGeo.attributes.position.array;
  for (let i = 0; i < pa.length; i += 3) { const x = seaBase[i], z = seaBase[i + 2]; pa[i + 1] = Math.sin(x * 0.08 + time * 0.9) * 0.35 + Math.cos(z * 0.07 + time * 0.7) * 0.3 - 0.2; }
  seaGeo.attributes.position.needsUpdate = true;
  // gulls glide and flap
  { const tt = performance.now() / 1000; gulls.forEach(g => { const u = g.userData, a = u.ph + tt * u.sp; g.position.set(Math.cos(a) * u.r, u.h + Math.sin(tt + u.ph) * 0.8, Math.sin(a) * u.r); g.rotation.y = -a; const f = Math.sin(tt * 6 + u.ph) * 0.45; u.w1.rotation.z = f; u.w2.rotation.z = -f; }); }
  // clouds drift
  clouds.forEach((c, i) => { c.position.x += Math.sin(i) * dt * 0.4; c.rotation.y += dt * 0.01; const d = c.position.distanceTo(camPos); c.userData.mat.opacity = Math.max(0, Math.min(0.95, (d - 8) / 30)); c.visible = c.userData.mat.opacity > 0.02; });
  // smoke
  puffT -= dt; const moving = chugOn;
  if (puffT <= 0) { emitPuff(moving ? 1.2 : 0); puffT = moving ? 0.12 : 0.6; if (moving) chug(); }
  puffs.forEach(p => {
    if (p.life <= 0) return; p.life -= dt * (moving ? 0.9 : 0.5);
    p.m.position.addScaledVector(p.v, dt); p.m.scale.multiplyScalar(1 + dt * 1.4); p.m.material.opacity = Math.max(0, p.life * 0.8);
    if (p.life <= 0) p.m.visible = false;
  });
  // wheels
  if (moving) [loco, ...cars].forEach(o => o.userData.wheels.forEach(w => { w.rotation.x += dt * 12; }));
  if (camMode === 'car' && openCar.visible) openCar.userData.wheels.forEach(w => { w.rotation.x += dt * 14; });
  // funfair rides (still when reduced motion is on)
  if (!reduce) {
    park.wheel.rotation.z += dt * 0.22; park.cabins.forEach(c => { c.rotation.z = -park.wheel.rotation.z; });
    park.carousel.rotation.y += dt * 0.5; park.horses.forEach((h, i) => { h.position.y = 1.0 + Math.sin(time * 2.2 + i * 1.3) * 0.18; });
    const co = park.coaster; co.t = (co.t + dt * 0.07) % 1;
    co.cars.forEach((c, i) => { const t = (co.t - i * 0.025 + 1) % 1; c.position.copy(co.curve.getPointAt(t)).add(new THREE.Vector3(0, 0.25, 0)); c.lookAt(tmpV.copy(c.position).add(co.curve.getTangentAt(t))); });
  }
  if (!reduce) school.chimes.forEach((c, i) => { c.rotation.z = Math.sin(time * 1.6 + i) * 0.15; });
  if (studio.open !== studio.target && studio.target !== undefined) { const d = studio.target - studio.open; studio.open += Math.sign(d) * Math.min(Math.abs(d), dt * 0.9); placeSlats(); }
  // dome treasures spin, paper birds flap
  dome.userData.treasures.forEach((tr, i) => { tr.rotation.y += dt * 0.8; tr.position.y = 2.3 + Math.sin(time * 1.5 + i) * 0.12; });
  if (window.__book) window.__book.g.userData.birds.forEach((b, i) => { const f = time < flapUntil ? 10 : 2.5; b.children[0].rotation.x = Math.sin(time * f + i) * 0.6; b.children[1].rotation.x = -Math.sin(time * f + i) * 0.6; b.position.y = 2.2 + (i % 2) * 0.5 + Math.sin(time * 2 + i) * 0.15; });
  // camera
  if (introDone) {
    if (camMode === 'train') chaseTrain(); else if (camMode === 'car') chaseCar(); else if (camMode === 'capsule') chaseCapsule();
    const k = 1 - Math.exp(-dt * (camMode === 'free' ? 2.2 : 3.2));
    const asp = camera.aspect, zoom = noZoom ? 1 : asp < 0.62 ? 1.75 : asp < 0.9 ? 1.4 : asp < 1.3 ? 1.15 : 1;
    zoomGoal.copy(camGoalPos).sub(camGoalLook).multiplyScalar(zoom).add(camGoalLook);
    camPos.lerp(zoomGoal, reduce ? 1 : k); camLook.lerp(camGoalLook, reduce ? 1 : k);
  }
  camera.position.copy(camPos); camera.lookAt(camLook);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
camGoalPos.copy(sv.pos); camGoalLook.copy(sv.look);
requestAnimationFrame(tick);

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
// ---------- look around freely (drag, pinch, wheel, arrow keys) ----------
{
  const ptr = new Map(); let lastPinch = 0, moved = 0;
  const canLook = () => introDone && camMode === 'free' && !anim;
  const turn = (a) => { const v = camGoalPos.clone().sub(camGoalLook); v.applyAxisAngle(UP, a); camGoalPos.copy(camGoalLook).add(v); };
  const lift = (d) => { camGoalPos.y = Math.max(camGoalLook.y + 0.6, Math.min(camGoalLook.y + 40, camGoalPos.y + d)); };
  const dolly = (f) => { const v = camGoalPos.clone().sub(camGoalLook); const l = v.length(); const nl = Math.max(2.5, Math.min(90, l * f)); camGoalPos.copy(camGoalLook).add(v.multiplyScalar(nl / l)); };
  const walk = (d) => { const v = camGoalLook.clone().sub(camGoalPos); v.y = 0; v.normalize().multiplyScalar(d); camGoalPos.add(v); camGoalLook.add(v); };
  canvas.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (ptr.size === 2) { const [p1, p2] = [...ptr.values()]; lastPinch = Math.hypot(p1.x - p2.x, p1.y - p2.y); } });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p || !canLook()) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) { p.x = e.clientX; p.y = e.clientY; const [p1, p2] = [...ptr.values()]; const d = Math.hypot(p1.x - p2.x, p1.y - p2.y); if (lastPinch) dolly(lastPinch / d); lastPinch = d; return; }
    p.x = e.clientX; p.y = e.clientY; turn(-dx * 0.006); walk(dy * 0.03);
  });
  const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) lastPinch = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', up);
  canvas.style.touchAction = 'none';
  canvas.addEventListener('wheel', (e) => { if (!canLook()) return; e.preventDefault(); dolly(1 + Math.max(-0.3, Math.min(0.3, e.deltaY * 0.0015))); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!canLook() || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.closest('input,textarea,select,[role="tab"],#panel,#strip,#board,#card') )) return;
    if (e.key === 'ArrowLeft') turn(0.09); else if (e.key === 'ArrowRight') turn(-0.09);
    else if (e.key === 'ArrowUp') walk(1.2); else if (e.key === 'ArrowDown') walk(-1.2);
    else if (e.key === '+' || e.key === '=') dolly(0.85); else if (e.key === '-') dolly(1.18); else return;
    e.preventDefault();
  });
}
// ---------- tap a tile on the boards ----------
{
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  const hitCell = (e) => {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(park.boardHits, false)[0];
    if (!h || !h.uv || h.face.materialIndex !== 4) return null;
    const b = h.object.userData.board, lay = b.lay;
    const v = 1 - h.uv.y; if (v < BHEAD) return null;
    const col = Math.min(lay.cols - 1, Math.floor(h.uv.x * lay.cols)), row = Math.min(lay.rows - 1, Math.floor((v - BHEAD) / (1 - BHEAD) * lay.rows));
    const c = lay.cells[row * lay.cols + col]; return c && c.kind !== 'none' && !c.off ? { b, c } : null;
  };
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('click', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || state !== 'village' || !introDone) return;
    const hit = hitCell(e); if (!hit) return;
    if (hit.c.kind === 'game') { window.open(GAMES_ADDRESS + hit.c.g.f + '/?lang=' + LANG, '_blank', 'noopener'); return; }
    boardStep(hit.b, hit.c); openPark(park.boardList.indexOf(hit.b));
  });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || state !== 'village') return; canvas.style.cursor = hitCell(e) ? 'pointer' : ''; });
}
// ---------- phone / browser back button: always one step back inside the island ----------
addEventListener('popstate', () => {
  const vis = (id) => { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); };
  const stay = () => { try { history.pushState({ oez: state }, ''); } catch (e) { /* ignore */ } };
  if (vis('card')) { show('card', false); if (state === 'village') openPark(parkTab); else if (vis('strip') === false && state === 'library') show('strip'); stay(); return; }
  if (vis('panel')) { closePanelStay(); stay(); return; }
  if (state === 'village' && park.lastBoard && ((park.lastBoard.path || []).length || park.lastBoard.page)) { const b = park.lastBoard; if (b.page) b.page--; else b.path.pop(); boardDraw(b); openPark(park.boardList.indexOf(b)); stay(); return; }
  if (state !== 'station' && state !== 'intro') { goHome(); return; }
  history.back(); // already at the station: leave the island as usual
});
window.__oez = { go, goHome, driveTo, houses: () => houses.map(h => h.key), state: () => state, dbg: () => ({ cp: camera.position.toArray().map(v => +v.toFixed(1)), gp: camGoalPos.toArray().map(v => +v.toFixed(1)), gl: camGoalLook.toArray().map(v => +v.toFixed(1)), vc: VC.toArray().map(v => +v.toFixed(1)), TOP, mode: camMode, noZoom }), boardPt: (i, u, v) => { const m = park.boardHits[i]; const p = new THREE.Vector3((u - 0.5) * BW, (v - 0.5) * BH, 0.06); m.localToWorld(p); p.project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; } };

window.__oezReady = true;
{ const bt = document.getElementById('boot'); if (bt) requestAnimationFrame(() => requestAnimationFrame(() => { bt.classList.add('out'); setTimeout(() => bt.remove(), 700); })); }

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});

/* Süs simgeleri: emoji yerine kendi çizimlerimiz (OEZ_ICONS); ekran okuyucu süsleri okumaz (ör. 🏝️ "ıssız ada" diye okunmasın). */
(function () {
  var RE = /((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|[⟵⟶◆★])(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}]|[\u{1F1E6}-\u{1F1FF}])*)/u;
  var REg = new RegExp(RE.source, 'gu');
  function fix(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) {
      var p = n.parentNode; if (!p || !p.closest || p.closest('script,style,svg,textarea,input,option,select,title,[data-ei]')) continue;
      if (RE.test(n.nodeValue)) list.push(n);
    }
    var IC = window.OEZ_ICONS || {};
    list.forEach(function (t) {
      var hidden = !!t.parentNode.closest('[aria-hidden="true"]');
      var parts = t.nodeValue.split(REg), changed = false, frag = document.createDocumentFragment();
      parts.forEach(function (part, i) {
        if (!part) return;
        if (i % 2) {
          var svg = IC[part.replace(/\uFE0F/g, '')];
          if (hidden && !svg) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.setAttribute('data-ei', ''); if (!hidden) s.setAttribute('aria-hidden', 'true');
          if (svg) { s.className = 'ei'; s.innerHTML = svg; } else s.textContent = part;
          frag.appendChild(s); changed = true;
        } else frag.appendChild(document.createTextNode(part));
      });
      if (changed) t.parentNode.replaceChild(frag, t);
    });
  }
  function run(nodes) { nodes.forEach(function (x) { if (x.nodeType === 1) fix(x); else if (x.nodeType === 3 && x.parentNode) fix(x.parentNode); }); }
  function start() { run([document.body]); new MutationObserver(function (ms) { var a = []; ms.forEach(function (m) { if (m.type === 'characterData') a.push(m.target); else m.addedNodes.forEach(function (x) { a.push(x); }); }); run(a); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

/* YouTube klip: sayfa açılınca hiçbir şey yüklenmez; kapak bir düğmedir, basınca oynatıcı gelir.
   Oynatıcının üstünde "Videoyu kapat" düğmesi var; video bitince kendiliğinden kapanır (YouTube'un öneri ekranı çıkmaz).
   Oynatıcı korumalı çerçevede açılır: YouTube logosuna dokunmak sitenin dışına, YouTube'a götürmez. */
(function () {
  if (window.__oezYT) return; window.__oezYT = 1;
  var CL = { tr: 'Videoyu kapat', en: 'Close video', de: 'Video schließen', es: 'Cerrar vídeo', fr: 'Fermer la vidéo', it: 'Chiudi il video', nl: 'Video sluiten' };
  var open = [];
  function close(rec) {
    if (!rec.box.parentNode) return;
    rec.box.replaceWith(rec.btn); rec.btn.focus();
    open = open.filter(function (r) { return r !== rec; });
  }
  window.addEventListener('message', function (e) {
    if (!/youtube(-nocookie)?\.com$/.test((e.origin || '').replace(/^https?:\/\/(www\.)?/, ''))) return;
    var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    if (!d) return;
    var st = d.info && d.info.playerState != null ? d.info.playerState : (d.event === 'onStateChange' ? d.info : null);
    if (st === 0) open.forEach(function (rec) { if (rec.f.contentWindow === e.source) close(rec); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.yt-facade'); if (!b) return;
    var L = (document.documentElement.lang || 'tr').slice(0, 2);
    var box = document.createElement('div'); box.className = 'yt-box'; box.style.cssText = 'margin-bottom:8px';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn yt-close';
    c.textContent = '✕ ' + (CL[L] || CL.en);
    c.style.cssText = 'display:inline-flex;align-items:center;min-height:48px;padding:10px 18px;margin:0 0 8px;border-radius:999px;border:0;background:#14213D;color:#fbf6ec;font-weight:700;font-size:1rem;cursor:pointer';
    var w = document.createElement('div'); w.style.cssText = 'position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&hl=' + L;
    f.title = b.getAttribute('data-title');
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    w.appendChild(f); box.appendChild(c); box.appendChild(w);
    var rec = { box: box, btn: b, f: f }; open.push(rec);
    c.addEventListener('click', function () { close(rec); });
    f.addEventListener('load', function () { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (x) {} });
    b.replaceWith(box); c.focus();
  });
})();
