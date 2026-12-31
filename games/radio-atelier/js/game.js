// Radio Atelier — web edition. Three.js workshop, gestures, panels and the tuning finale.
// Port of the iOS game (Swift/RealityKit). © Özden Öz Uslu · info@ozdenozuslu.com
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadCatalog, buildInterior, setHeaters } from './interiors.js';
import { WorkshopAudio, Tuner, STATIONS, BAND } from './audio.js';

const E = window.RA_ENGINE, D = window.RA_DATA, T = E.T, P = E.pick;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------------- Save ----------------
const KEY = 'radioAtelier.v1';
function loadSave() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  s = s || {};
  s.wallet = s.wallet || E.newWallet();
  s.repairs = s.repairs || {};
  s.settings = Object.assign({ lang: 'auto', sound: true, volume: 0.55, hints: true }, s.settings || {});
  s.letters = s.letters || [];
  return s;
}
const save = loadSave();
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }
function photoKey(kind, id) { return 'radioAtelier.photo.' + kind + '.' + id; }
function getPhoto(kind, id) { try { return localStorage.getItem(photoKey(kind, id)); } catch (e) { return null; } }
function setPhoto(kind, id, url) { try { localStorage.setItem(photoKey(kind, id), url); } catch (e) { /* full */ } }

// ---------------- Language ----------------
function resolveLang() {
  const pref = save.settings.lang;
  if (E.LANGS.includes(pref)) return pref;
  // Device language: first supported language in the browser's list, else English.
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  for (const x of list) { const c = String(x).toLowerCase().slice(0, 2); if (E.LANGS.includes(c)) return c; }
  return 'en';
}
const LANG_NAMES = { tr: 'Türkçe', en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano', es: 'Español', nl: 'Nederlands' };
function langSelect(id, deviceLabel) {
  const l = save.settings.lang;
  return `<select class="langsel" id="${id}" aria-label="${T('Dil', 'Language')} / Language">
    <option value="auto" ${l === 'auto' ? 'selected' : ''}>${deviceLabel}</option>
    ${E.LANGS.map((c) => `<option value="${c}" lang="${c}" ${l === c ? 'selected' : ''}>${LANG_NAMES[c]}</option>`).join('')}</select>`;
}
const UI = {
  settings: ['Ayarlar', 'Settings'], lead: ['On radyo. On müşteri. Yeniden doğan sesler.', 'Ten radios. Ten customers. Voices brought back to life.'],
  shop: ['Atölye dükkânı', 'Workshop shop'], front: ['Ön', 'Front'], back: ['Arka', 'Back'], top: ['Üst', 'Top'],
  footnote: ['Kurmaca radyolar ve sadeleştirilmiş elektronik. Gerçek cihaz tamiri rehberi değildir. Reklam ve takip yok; ilerleme bu tarayıcıda saklanır.', 'Fictional radios with simplified electronics. Not a guide to repairing real devices. No ads, no tracking; progress stays in this browser.']
};
function applyLang() {
  E.I18N.lang = resolveLang();
  document.documentElement.lang = E.I18N.lang;
  document.querySelectorAll('[data-t]').forEach((el) => { const k = el.dataset.t; if (UI[k]) el.textContent = P(UI[k]); });
  $('btnBack').setAttribute('aria-label', T('Koleksiyona dön', 'Back to the collection'));
  $('btnLearn').setAttribute('aria-label', T('Öğren', 'Learn'));
  $('btnMenu').setAttribute('aria-label', T('Diğer', 'More'));
  $('who').setAttribute('aria-label', T('Müşterinin mektubu', "Customer's letter"));
  $('sheetClose').setAttribute('aria-label', T('Kapat', 'Close'));
  $('tray').setAttribute('aria-label', T('Aletler', 'Tools'));
  $('workshop').setAttribute('aria-label', T('Atölye', 'Workshop'));
}

// ---------------- Audio ----------------
const audio = new WorkshopAudio('assets/audio/');
audio.on = save.settings.sound; audio.setVolume(save.settings.volume);
document.addEventListener('pointerdown', () => audio.unlock(), { once: false, passive: true });
const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* none */ } };

// ---------------- Tool icons ----------------
const ICON = {
  inspect: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  driver: '<path d="M4 20l7-7M11 13l2 2 7-7-2-2z"/><path d="M15 6l3 3"/>',
  flat: '<path d="M4 20l7-7"/><rect x="11" y="4" width="4" height="10" rx="1" transform="rotate(45 13 9)"/>',
  brush: '<path d="M4 20c3 0 4-2 4-4l3-3 3 3-3 3c-2 0-4 1-7 1z"/><path d="M13 10l6-6 2 2-6 6"/>',
  softBrush: '<rect x="4" y="12" width="16" height="7" rx="2"/><path d="M7 12V6M10 12V5M14 12V5M17 12V6"/>',
  cloth: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  dryCloth: '<path d="M4 7h16v11H4z"/><path d="M4 11c4 2 12-2 16 0"/>',
  swab: '<path d="M6 18L18 6"/><ellipse cx="5" cy="19" rx="2" ry="3" transform="rotate(45 5 19)"/><ellipse cx="19" cy="5" rx="2" ry="3" transform="rotate(45 19 5)"/>',
  blower: '<path d="M14 6a5 5 0 1 1 0 10H9l-5 4V8"/><path d="M18 3l2-1M19 6h3"/>',
  solderIron: '<path d="M3 21l6-6"/><rect x="9" y="5" width="5" height="11" rx="2" transform="rotate(45 11.5 10.5)"/><path d="M17 4l3-1"/>',
  solderPump: '<rect x="9" y="3" width="6" height="13" rx="2"/><path d="M12 16v5M9 7h6"/>',
  meter: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 13a4 4 0 0 1 8 0M12 13l2-3"/>',
  tweezers: '<path d="M8 3l3 18M16 3l-3 18M9 10h6"/>',
  hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-3-4a1.5 1.5 0 0 1 2.3-2L8 14"/>'
};
const svg = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id] || ''}</svg>`;

// ---------------- Game state ----------------
const G = { radio: null, state: null, tool: 'inspect', message: '', selected: 'cover', tuning: false, payout: null };
const radioById = (id) => D.radios.find((r) => r.id === id);
const stateFor = (id) => E.deserialize(save.repairs[id]);
function storeState() { if (G.radio) { save.repairs[G.radio.id] = E.serialize(G.state); persist(); } }
const completed = (id) => (G.radio && G.radio.id === id ? G.state.completed : !!(save.repairs[id] && save.repairs[id].completed));
const owns = (u) => save.wallet.upgrades.includes(u);

// ---------------- Collection ----------------
function renderCollection() {
  $('coins0').textContent = save.wallet.coins;
  const done = D.radios.filter((r) => completed(r.id)).length;
  $('doneCount').textContent = T(`${done}/10 onarıldı`, `${done}/10 restored`);
  $('grid').innerHTML = D.radios.map((r) => {
    const st = save.repairs[r.id] ? E.deserialize(save.repairs[r.id]) : null;
    const isDone = st && st.completed, started = st && !isDone && (st.cleaned.caseWipe || st.removedScrews.size || st.coverOpen);
    const stars = save.wallet.stars[r.id] || 0;
    const pic = getPhoto('after', r.id) || `assets/img/Radio${String(r.id).padStart(2, '0')}.jpg`;
    return `<button class="card${isDone ? ' done' : ''}" data-id="${r.id}">
      <div class="pic"><img src="${esc(pic)}" alt="" loading="lazy">${isDone ? `<span class="badge" aria-label="${stars} ${T('yıldız', 'stars')}">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` : ''}</div>
      <h3>${r.id}. ${esc(P(r.title))}</h3>
      <div class="who">${esc(r.customer)}: “${esc(P(r.symptom))}”</div>
      <div class="state">${isDone ? T('Onarıldı', 'Restored') : started ? T('Tamire devam et', 'Continue repair') : T('Atölyede aç', 'Open in the workshop')}</div>
    </button>`;
  }).join('');
}
$('grid').addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) openRadio(+c.dataset.id); });
$('btnShop0').addEventListener('click', openShop);
$('btnSettings0').addEventListener('click', () => openSettings(false));

// ---------------- 3D ----------------
let renderer, scene, camera, turntable, tray, loader, pmrem, clock3 = new THREE.Clock();
let radioRoot = null, pieces = {}, homes = {}, caseSkin = null, spots = [], heaters = [], dialGlow = null, glowLight = null, marker = null;
let customInterior = false, matCache = {}, texCache = {}, MATS = null, catalogPromise = null, lamp, key, fill;
const rig = { yaw: 0, pitch: 0, zoom: 1, tYaw: 0, tPitch: 0 };
const stage = $('stage');

function texture(name, normal) {
  const k = name + (normal ? 'n' : '');
  if (!texCache[k]) {
    const t = new THREE.TextureLoader().load(`assets/tex/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    if (!normal) t.colorSpace = THREE.SRGBColorSpace;
    texCache[k] = t;
  }
  return texCache[k];
}
function matFor(name) {
  if (matCache[name]) return matCache[name];
  const m = MATS[name] || { color: [0.5, 0.5, 0.5], metal: 0, rough: 0.6 };
  const color = new THREE.Color().setRGB(m.color[0], m.color[1], m.color[2], THREE.LinearSRGBColorSpace);
  const opts = { color, metalness: m.metal, roughness: m.rough };
  if (m.tex) {
    opts.map = texture(m.tex);
    opts.color = new THREE.Color(1, 1, 1);
    if (m.pbr) { opts.normalMap = texture(m.tex.replace('_base', '_normal'), true); opts.normalScale = new THREE.Vector2(0.6, 0.6); }
  }
  if (name === 'dust') { opts.transparent = true; opts.opacity = 0.85; }
  matCache[name] = new THREE.MeshStandardMaterial(opts);
  return matCache[name];
}

// Models are self-contained glTF JSON, so any host serves them as plain JSON.
function loadModel(url) {
  return fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.text(); }).then((text) => loader.parseAsync(text, ''));
}
function init3D() {
  if (renderer) return;
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  stage.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b120d);
  scene.fog = new THREE.Fog(0x1b120d, 2.2, 5.5);
  pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  camera = new THREE.PerspectiveCamera(40, 1, 0.01, 30);
  scene.add(new THREE.HemisphereLight(0xffe2bf, 0x2a1a10, 0.55));
  key = new THREE.DirectionalLight(0xffdcb2, 2.2); key.position.set(-0.6, 0.9, 0.9); scene.add(key);
  fill = new THREE.PointLight(0xadd0ff, 0.9, 3); fill.position.set(0.5, 0.4, -0.5); scene.add(fill);
  lamp = new THREE.PointLight(0xffb56b, 0.4, 2.2); lamp.position.set(-0.3, 0.3, 0.25); scene.add(lamp);
  turntable = new THREE.Group(); scene.add(turntable);
  tray = new THREE.Group(); scene.add(tray);
  loader = new GLTFLoader();
  loadModel('assets/models/Atelier.gltf.json').then((g) => {
    g.scene.traverse((o) => { if (o.isMesh) o.material = matFor(o.name.split('__')[1] || 'wood'); });
    scene.add(g.scene);
  }).catch(() => {});
  new ResizeObserver(resize).observe(stage);
  resize();
  bindGestures();
  renderer.setAnimationLoop(frame);
}
function resize() {
  if (!renderer) return;
  const w = stage.clientWidth || window.innerWidth, h = stage.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}

function clearRadio() {
  if (radioRoot) { turntable.remove(radioRoot); }
  Object.values(pieces).forEach((p) => { if (p.parent) p.parent.remove(p); });
  while (tray.children.length) tray.remove(tray.children[0]);
  radioRoot = null; pieces = {}; homes = {}; spots = []; heaters = []; dialGlow = null; glowLight = null; caseSkin = null;
  if (marker) { marker.removeFromParent(); marker = null; }
}

async function loadRadio(r) {
  init3D();
  $('loading').style.display = 'grid';
  $('loadingText').textContent = T('3D atölye açılıyor…', 'Opening the 3D workshop…');
  clearRadio();
  if (!MATS) MATS = await fetch('assets/models/materials.json').then((x) => x.json());
  if (!catalogPromise) catalogPromise = loadCatalog('assets/models/RadioInteriors.json').catch(() => null);
  const [gltf, catalog] = await Promise.all([loadModel(`assets/models/${r.asset}.gltf.json`), catalogPromise]);
  if (!G.radio || G.radio.id !== r.id) return; // switched away while loading
  const root = gltf.scene;
  root.traverse((o) => { if (o.isMesh) { o.material = matFor(o.name.split('__')[1]); } });
  customInterior = false;
  if (catalog) {
    try {
      const built = buildInterior(catalog, r);
      for (const id of r.modules.concat(['chassis'])) {
        const old = root.getObjectByName(id);
        const parent = (old && old.parent) || root;
        if (old) parent.remove(old);
        parent.add(built.groups[id]);
      }
      heaters = built.heaters; customInterior = true;
    } catch (err) { customInterior = false; }
  }
  radioRoot = root;
  turntable.position.set(0, Math.max(0, r.height / 2 - 0.105), 0);
  turntable.add(root);
  root.updateMatrixWorld(true);
  const names = ['cover', 'knob0', 'knob1'].concat(r.modules, Array.from({ length: r.screwCount }, (_, i) => 'screw' + i), [0, 1, 2, 3].map((i) => 'dust' + i));
  for (const n of names) {
    const o = root.getObjectByName(n);
    if (!o) continue;
    pieces[n] = o; o.userData.piece = n;
    homes[n] = { parent: o.parent, pos: o.position.clone(), quat: o.quaternion.clone() };
    if (n.startsWith('screw')) {
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.userData.hit = true; o.add(hit);
    }
  }
  // Invisible surface you rub when cleaning the closed cabinet.
  caseSkin = new THREE.Mesh(new THREE.BoxGeometry(r.width + 0.012, r.height + 0.012, 0.142), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  caseSkin.position.set(0, 0, 0.004); caseSkin.userData.piece = 'caseSkin'; root.add(caseSkin);
  buildGrime(r, root);
  buildGlow(r, root);
  marker = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85 }));
  marker.visible = false; turntable.add(marker);
  lastWet = G.state.cleaned.caseWet || 0;
  glowOn = null;
  sync(true);
  $('loading').style.display = 'none';
  setTimeout(() => { if (!getPhoto('before', r.id) && !(G.state.cleaned.caseWipe) && !G.state.coverOpen) takePhoto('before'); }, 700);
}

// ---------- Grime ----------
let smudges = null, lastWet = 0, glowOn = null;
function smudgeTextures() {
  if (smudges) return smudges;
  smudges = [0, 1, 2].map((v) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); let seed = v * 31 + 5;
    x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); // luminance is the alpha
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 42; i++) {
      const r = 8 + rnd() * 22, cx = 64 + (rnd() - 0.5) * 70, cy = 64 + (rnd() - 0.5) * 70;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,255,255,${0.08 + rnd() * 0.12})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.4})`; x.beginPath(); x.arc(20 + rnd() * 88, 20 + rnd() * 88, 0.5 + rnd() * 1.3, 0, Math.PI * 2); x.fill(); }
    const t = new THREE.CanvasTexture(c); return t;
  });
  return smudges;
}
function dirtCap(s) { const w = s.cleaned.caseWipe || 0; if (s.completed || w >= 2) return 0; if (w === 1) return 0.45; return s.cleaned.caseDust === 1 ? 0.7 : 1; }
function buildGrime(r, root) {
  const tex = smudgeTextures(); let seed = r.id * 101 + 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const w = r.width, h = r.height, arch = r.id === 9, cap = dirtCap(G.state), wet = G.state.cleaned.caseWet === 1;
  const add = (pos, normal, size) => {
    const t = tex[Math.floor(rnd() * 3)];
    const geo = new THREE.PlaneGeometry(size, size);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd() * 6.28));
    const dm = new THREE.MeshStandardMaterial({ color: 0x4a3420, alphaMap: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
    const wm = new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, alphaMap: t, transparent: true, depthWrite: false, roughness: 0.05, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -3 });
    const dirt = new THREE.Mesh(geo, dm), wetM = new THREE.Mesh(geo, wm);
    dirt.position.copy(pos); dirt.quaternion.copy(q); wetM.position.copy(pos).addScaledVector(normal, 0.0004); wetM.quaternion.copy(q);
    dirt.userData.noPick = wetM.userData.noPick = true; dirt.renderOrder = 3; wetM.renderOrder = 4;
    root.add(dirt); root.add(wetM);
    const spot = { dirt, wet: wetM, local: pos.clone(), d: Math.min(1, cap * (0.8 + rnd() * 0.2)), w: wet ? 0.85 : 0 };
    refreshSpot(spot); spots.push(spot);
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x = -w / 2 + w * (i + 0.5) / 4 + (rnd() - 0.5) * w * 0.08;
    const y = arch ? -h / 2 + (h - w / 2) * (j + 0.5) / 3 : -h / 2 + h * (j + 0.5) / 3 + (rnd() - 0.5) * h * 0.08;
    add(new THREE.Vector3(x, y, 0.0763), new THREE.Vector3(0, 0, 1), Math.min(w, h) * (0.32 + rnd() * 0.12));
  }
  if (!arch) for (let i = 0; i < 3; i++) add(new THREE.Vector3(-w / 2 + w * (i + 0.5) / 3, h / 2 + 0.0035, 0), new THREE.Vector3(0, 1, 0), Math.min(w * 0.42, 0.12));
  for (const side of [-1, 1]) { const sh = arch ? h - w / 2 : h; add(new THREE.Vector3(side * (w / 2 + 0.0045), -h / 2 + sh * 0.45, 0), new THREE.Vector3(side, 0, 0), Math.min(sh * 0.6, 0.12)); }
}
function refreshSpot(s) {
  s.dirt.material.opacity = clamp(s.d, 0, 1) * 0.95; s.dirt.visible = s.d > 0.01;
  s.wet.material.opacity = clamp(s.w, 0, 1) * 0.5; s.wet.visible = s.w > 0.01;
}
function syncGrime(reset) {
  const s = G.state, wet = s.cleaned.caseWet || 0;
  if (reset) { spots.forEach((p) => { p.d = 1; p.w = 0; refreshSpot(p); }); lastWet = wet; return; }
  const cap = dirtCap(s);
  spots.forEach((p) => { if (p.d > cap + 0.001) { p.d = cap; refreshSpot(p); } });
  if (wet !== lastWet) { spots.forEach((p) => { p.w = wet === 1 ? Math.max(p.w, 0.85) : 0; refreshSpot(p); }); lastWet = wet; }
}

// ---------- Glow ----------
function buildGlow(r, root) {
  const w = r.width, h = r.height;
  let geo, pos;
  if (r.id === 9) { geo = new THREE.CircleGeometry(0.034, 40); pos = [0, 0.105, 0.0765]; }
  else if (r.id === 10) { geo = new THREE.CircleGeometry(0.05, 40); pos = [w * 0.23, 0.045, 0.0775]; }
  else if (r.id === 6) { geo = new THREE.PlaneGeometry(0.10, 0.029); pos = [0, h * 0.36, 0.0758]; }
  else if (r.id === 5) { geo = new THREE.PlaneGeometry(0.10, 0.029); pos = [0, h * 0.30, 0.0758]; }
  else { geo = new THREE.PlaneGeometry(w * 0.40, 0.029); pos = [w * 0.25, h * 0.30, 0.0758]; }
  dialGlow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff9f45, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  dialGlow.position.set(...pos); dialGlow.userData.noPick = true; root.add(dialGlow);
  glowLight = new THREE.PointLight(0xff9d48, 0, 0.6); glowLight.position.set(0, -h * 0.1, -0.03); root.add(glowLight);
}
function syncGlow(on) {
  if (glowOn === on) return; glowOn = on;
  setHeaters(heaters, on);
  if (dialGlow) dialGlow.material.opacity = on ? 0.32 : 0;
  if (glowLight) glowLight.intensity = on ? 1.6 : 0;
}

// ---------- State → scene ----------
const TRAY_ROT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const TRAY_UP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
let resetPending = false, twistInfo = null;
function targetFor(n) {
  const s = G.state, r = G.radio;
  let detached = false;
  if (n === 'cover') detached = s.coverOpen;
  else if (n.startsWith('screw')) detached = s.removedScrews.has(+n.slice(5));
  else if (n.startsWith('knob')) detached = s.removedKnobs.has(n);
  else if (r.modules.includes(n)) detached = s.removed.has(n);
  if (!detached) return { parent: homes[n].parent, pos: homes[n].pos, quat: homes[n].quat, scale: 1 };
  // The bench tray sits in front of the radio, so detached parts stay in view on a phone.
  const y = -0.098;
  if (n === 'cover') return { parent: tray, pos: new THREE.Vector3(-0.085, y, 0.2), quat: TRAY_ROT, scale: 0.55 };
  if (n.startsWith('screw')) { const k = +n.slice(5); return { parent: tray, pos: new THREE.Vector3(-0.17 + k * 0.024, y + 0.004, 0.31), quat: TRAY_ROT, scale: 1 }; }
  const order = ['knob0', 'knob1'].concat(r.modules), i = order.indexOf(n);
  return { parent: tray, pos: new THREE.Vector3(0.012 + (i % 3) * 0.058, y + 0.01, 0.13 + Math.floor(i / 3) * 0.075), quat: n.startsWith('knob') ? TRAY_ROT : TRAY_UP, scale: n.startsWith('knob') ? 1 : 0.62 };
}
function sync(instant) {
  if (!radioRoot) return;
  const s = G.state;
  for (const n of Object.keys(pieces)) {
    const o = pieces[n];
    if (n.startsWith('dust')) { o.visible = +n.slice(4) < s.dust && s.coverOpen; continue; }
    const t = targetFor(n);
    o.userData.target = t;
    if (o.parent !== t.parent) t.parent.attach(o);
    if (instant) { o.position.copy(t.pos); o.quaternion.copy(t.quat); o.scale.setScalar(t.scale); }
  }
  if (caseSkin) caseSkin.visible = !s.coverOpen;
  syncGrime(resetPending); resetPending = false;
  syncGlow(s.completed || G.tuning);
  const lampOn = owns('radioLamp');
  lamp.intensity = lampOn ? 3.2 : 0.4; lamp.distance = lampOn ? 2.6 : 2.2;
}

// ---------- Camera ----------
const view = { t: 0 };
function trayBusy() { const s = G.state; return !!s && (s.coverOpen || s.removedScrews.size > 0 || s.removed.size > 0 || s.removedKnobs.size > 0); }
function fitDistance() {
  const r = G.radio; if (!r) return 1;
  const v = THREE.MathUtils.degToRad(camera.fov / 2), hv = Math.tan(v), hh = hv * camera.aspect;
  const H = Math.max(r.height, 0.16) * 0.5 * 1.45, W = Math.max(r.width, 0.18) * 0.5 * 1.35;
  return Math.max(H / hv, W / hh) + 0.1;
}
function frame() {
  const dt = Math.min(0.05, clock3.getDelta());
  if (!G.radio || !radioRoot) { if (renderer) renderer.render(scene, camera); return; }
  rig.yaw += (rig.tYaw - rig.yaw) * (1 - Math.exp(-dt * 12));
  rig.pitch += (rig.tPitch - rig.pitch) * (1 - Math.exp(-dt * 12));
  turntable.quaternion.setFromEuler(new THREE.Euler(rig.pitch, rig.yaw, 0, 'YXZ'));
  const cy = turntable.position.y, out = trayBusy();
  view.t += ((G.tuning ? 2 : out ? 1 : 0) - view.t) * (1 - Math.exp(-dt * 4));
  const tray01 = Math.min(1, view.t), tune01 = Math.max(0, view.t - 1);
  const dist = fitDistance() * (1 + 0.3 * tray01 + 0.55 * tune01) / rig.zoom;
  camera.position.set(0, cy + 0.06 + 0.17 * tray01 - 0.12 * tune01, dist);
  camera.lookAt(0, cy - 0.012 - 0.075 * tray01 - 0.12 * tune01, 0.06 * tray01);
  const k = 1 - Math.exp(-dt * 9);
  for (const n of Object.keys(pieces)) {
    const o = pieces[n], t = o.userData.target; if (!t) continue;
    if (twistInfo && twistInfo.name === n) continue;
    o.position.lerp(t.pos, k); o.quaternion.slerp(t.quat, k); o.scale.lerp(new THREE.Vector3(t.scale, t.scale, t.scale), k);
  }
  // Magnifier: a pulsing marker in front of the next part.
  if (marker) {
    const target = owns('magnifier') && G.state && !G.state.completed ? nextTarget() : null;
    let ok = false;
    if (target) {
      const c = new THREE.Vector3();
      if (target === 'case') { c.set(0, 0, 0.088); radioRoot.localToWorld(c); ok = true; }
      else if (pieces[target]) { new THREE.Box3().setFromObject(pieces[target]).getCenter(c); ok = true; }
      if (ok) {
        const toward = camera.position.clone().sub(c).normalize();
        c.addScaledVector(toward, 0.03); turntable.worldToLocal(c);
        marker.position.copy(c); marker.scale.setScalar(1 + 0.35 * Math.sin(performance.now() / 200));
      }
    }
    marker.visible = ok;
  }
  renderer.render(scene, camera);
}
function setView(v) {
  rig.tPitch = v === 'top' ? -Math.PI / 3 : 0;
  rig.tYaw = v === 'front' ? 0 : Math.PI;
  if (v === 'front' && Math.abs(rig.yaw) > Math.PI) rig.yaw = rig.yaw % (Math.PI * 2);
  rig.zoom = v === 'top' ? 0.85 : 1;
}

// ---------- Photos ----------
function takePhoto(kind) {
  if (!renderer || !G.radio) return;
  const id = G.radio.id, mv = marker && marker.visible;
  if (marker) marker.visible = false;
  renderer.render(scene, camera);
  const src = renderer.domElement, c = document.createElement('canvas');
  const w = 400, h = Math.round(400 * src.height / Math.max(1, src.width));
  c.width = w; c.height = Math.min(h, 400);
  const sy = Math.max(0, (src.height - src.width * c.height / w) / 2);
  c.getContext('2d').drawImage(src, 0, sy, src.width, src.width * c.height / w, 0, 0, c.width, c.height);
  try { setPhoto(kind, id, c.toDataURL('image/jpeg', 0.8)); } catch (e) { /* tainted or full */ }
  if (marker) marker.visible = mv;
}

// ---------------- Hit testing and gestures ----------------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(x, y) {
  const rect = stage.getBoundingClientRect();
  ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([turntable, tray], true);
  for (const h of hits) {
    let o = h.object;
    if (o.userData.noPick || !o.visible && !o.userData.hit) continue;
    while (o && !o.userData.piece) o = o.parent;
    if (!o) continue;
    const n = o.userData.piece;
    if (n === 'caseSkin' && !caseSkin.visible) continue;
    if (n.startsWith('dust') && !o.visible) continue;
    return { name: n, point: h.point };
  }
  return null;
}
const pointers = new Map();
let mode = 'idle', downAt = null, travel = 0, pulseTravel = 0, soundClock = 0, pinchStart = null;
function bindGestures() {
  stage.addEventListener('pointerdown', (e) => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      downAt = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
      travel = 0; pulseTravel = 0;
      mode = decideMode(e.clientX, e.clientY);
    } else if (pointers.size === 2) {
      endTwist(); mode = 'pinch';
      const [a, b] = [...pointers.values()];
      pinchStart = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: rig.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (mode === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      rig.zoom = clamp(pinchStart.zoom * d / Math.max(1, pinchStart.d), 0.55, 2.2);
      rotate(mx - pinchStart.mx, my - pinchStart.my); pinchStart.mx = mx; pinchStart.my = my;
      return;
    }
    if (downAt) downAt.moved += Math.hypot(dx, dy);
    const dist = Math.hypot(dx, dy);
    if (mode === 'rotate') rotate(dx, dy);
    else if (mode === 'rubCase') rubCase(e.clientX, e.clientY, dist);
    else if (mode && mode.rubPart) rubPart(mode.rubPart, dist);
    else if (mode && mode.twist) twist(e.clientX, e.clientY);
  });
  const up = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      if (downAt && downAt.moved < 9 && performance.now() - downAt.t < 600 && mode !== 'pinch') tap(e.clientX, e.clientY);
      endTwist(); mode = 'idle'; downAt = null;
    }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); rig.zoom = clamp(rig.zoom * Math.exp(-e.deltaY * 0.0012), 0.55, 2.2); }, { passive: false });
}
function rotate(dx, dy) { rig.tYaw += dx * 0.008; rig.tPitch = clamp(rig.tPitch + dy * 0.006, -1.05, 0.45); }
function decideMode(x, y) {
  const r = G.radio, s = G.state; if (!r || !radioRoot) return 'rotate';
  const hit = pick(x, y); if (!hit) return 'rotate';
  const n = hit.name, t = G.tool;
  if ((t === 'driver' || t === 'flat') && n.startsWith('screw') && !s.removedScrews.has(+n.slice(5)) && !s.coverOpen) {
    if (t !== r.screwTool || s.cleaned.caseWet === 1) return 'rotate';
    const o = pieces[n];
    return { twist: n, start: angleAround(x, y, o) };
  }
  if (E.RUBS.has(t)) {
    if (n === 'caseSkin') return s.removedScrews.size ? 'rotate' : 'rubCase';
    if (n.startsWith('dust')) return { rubPart: 'dust' };
    if (r.modules.includes(n) && s.removed.has(n)) return { rubPart: n };
  }
  return 'rotate';
}
function tap(x, y) {
  const hit = pick(x, y); if (!hit) return;
  const n = hit.name, t = G.tool, s = G.state, r = G.radio;
  if (n === 'caseSkin') {
    if (t === 'swab') return act('seams');
    if (E.RUBS.has(t)) { G.selected = 'case'; say(T('Parmağını kasanın üzerinde sürt.', 'Rub your finger over the case.')); return; }
    return act('case');
  }
  if (n.startsWith('screw') && (t === 'driver' || t === 'flat') && !s.removedScrews.has(+n.slice(5))) {
    G.selected = n;
    if (t !== r.screwTool || s.cleaned.caseWet === 1 || s.coverOpen) return act(n);
    say(T('Parmağını vidanın çevresinde daire çizerek döndür.', 'Draw circles around the screw to turn it.')); buzz(8); return;
  }
  const rubbable = n.startsWith('dust') || (r.modules.includes(n) && s.removed.has(n));
  if (rubbable && ['brush', 'softBrush', 'blower', 'swab'].includes(t)) { G.selected = n.startsWith('dust') ? 'dust' : n; say(T('Fırçayla parçanın üzerinde parmağını sürt.', 'Rub your finger over the part with the brush.')); return; }
  act(n.startsWith('dust') ? 'dust' : n);
}
function rubFeedback(d, cue) {
  pulseTravel += d; if (pulseTravel > 60) { pulseTravel = 0; buzz(6); }
  const now = performance.now(); if (now - soundClock > 420) { soundClock = now; audio.play(cue); }
}
function rubCase(x, y, d) {
  const hit = pick(x, y); if (!hit || hit.name !== 'caseSkin') return;
  const local = radioRoot.worldToLocal(hit.point.clone());
  const t = G.tool, s = G.state; travel += d;
  if (t === 'swab') { rubFeedback(d, 'swabRub'); if (travel > 140) { travel = 0; act('seams'); } return; }
  const amount = d * 0.0065; let touched = false;
  for (const p of spots) {
    if (p.local.distanceTo(local) > 0.04) continue;
    touched = true;
    if (t === 'cloth') { if ((s.cleaned.caseWipe || 0) < 2) p.d = Math.max(0, p.d - amount); p.w = Math.max(p.w, 0.85); }
    else if (t === 'dryCloth') p.w = Math.max(0, p.w - amount * 1.4);
    else if (p.d > 0.6) p.d = Math.max(0.6, p.d - amount * 0.8);
    refreshSpot(p);
  }
  rubFeedback(d, t === 'cloth' ? 'clothWipe' : t === 'dryCloth' ? 'clothDry' : t === 'blower' ? 'airPuff' : 'brushWide');
  if (!touched || !spots.length) return;
  const avgD = spots.reduce((a, p) => a + p.d, 0) / spots.length, avgW = spots.reduce((a, p) => a + p.w, 0) / spots.length;
  const wipes = s.cleaned.caseWipe || 0;
  if (t === 'cloth') {
    if (wipes === 0 && avgD <= 0.55) act('case');
    else if (wipes === 1 && avgD <= 0.3) { act('case'); spots.forEach((p) => { p.d = 0; refreshSpot(p); }); }
  } else if (t === 'dryCloth') {
    if (s.cleaned.caseWet === 1 && avgW <= 0.3) { act('case'); spots.forEach((p) => { p.w = 0; refreshSpot(p); }); }
  } else if (s.cleaned.caseDust !== 1 && avgD <= 0.72) act('case');
}
function rubPart(id, d) { travel += d; rubFeedback(d, id === 'dust' ? 'brushDust' : 'brushMetal'); if (travel > 110) { travel = 0; act(id); } }
function angleAround(x, y, o) {
  const c = new THREE.Vector3(); o.getWorldPosition(c); c.project(camera);
  const rect = stage.getBoundingClientRect();
  const sx = rect.left + (c.x + 1) / 2 * rect.width, sy = rect.top + (1 - c.y) / 2 * rect.height;
  return Math.atan2(y - sy, x - sx);
}
function twist(x, y) {
  const n = mode.twist, o = pieces[n], h = homes[n];
  if (!twistInfo) twistInfo = { name: n, last: mode.start, angle: 0, ticks: 0 };
  const a = angleAround(x, y, o);
  let d = a - twistInfo.last; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
  twistInfo.last = a; twistInfo.angle += Math.abs(d);
  const need = owns('powerDriver') ? 2 * Math.PI : 4 * Math.PI, prog = Math.min(1, twistInfo.angle / need);
  o.position.copy(h.pos).add(new THREE.Vector3(0, 0, -0.007 * prog));
  o.quaternion.copy(h.quat).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -twistInfo.angle));
  const ticks = Math.floor(twistInfo.angle / (Math.PI / 6));
  if (ticks > twistInfo.ticks) { if (Math.floor(ticks / 6) !== Math.floor(twistInfo.ticks / 6)) audio.play('screwOut'); twistInfo.ticks = ticks; buzz(4); }
  if (prog >= 1) { twistInfo = null; mode = 'idle'; act(n); }
}
function endTwist() { twistInfo = null; }

// ---------------- Actions ----------------
function say(text) { G.message = text; renderHUD(); }
function perform(action) {
  const r = G.radio; if (!r) return;
  const out = E.run(action, G.state, save.wallet, r);
  const cue = E.cueFor(action, G.state, r, out.result); if (cue) audio.play(cue);
  if (out.result.effect) buzz(out.result.effect === 'success' ? [20, 40, 30] : 10);
  G.message = out.result.message;
  $('live').textContent = out.result.message;
  storeState(); sync(false); renderHUD();
  if (sheetKind && sheetKind !== 'finale') refreshSheet();
  if (out.payout) {
    G.payout = out.payout; setView('front');
    setTimeout(() => takePhoto('after'), 650);
    setTimeout(openFinale, 950);
  }
}
function act(id) { G.selected = id; perform({ type: 'use', id, tool: G.tool }); }
function selectTool(t) { G.tool = t; audio.play('toolPick'); G.message = E.toolDetail(t); renderHUD(); if (sheetKind === 'parts') refreshSheet(); }

// ---------------- Guidance ----------------
function nextTarget() {
  const r = G.radio, s = G.state; if (!r || s.completed) return null;
  if (!s.coverOpen && !s.removedScrews.size && ((s.cleaned.caseWipe || 0) < 2 || s.cleaned.caseWet === 1)) return 'case';
  if (!s.coverOpen) {
    const allDone = r.faults.every((f) => s.repaired.has(f)) && r.modules.every((m) => (s.cleaned[m] || 0) >= 2) && s.dust === 0;
    if (allDone) { const n = [...s.removedScrews].sort()[0]; if (n !== undefined) return 'screw' + n; const k = [...s.removedKnobs].sort()[0]; return k || null; }
    for (let i = 0; i < r.screwCount; i++) if (!s.removedScrews.has(i)) return 'screw' + i;
    return 'cover';
  }
  if (s.dust > 0) return 'dust0';
  let p = r.faults.find((f) => s.repaired.has(f) && !(s.services[f] && s.services[f].verified)); if (p) return p;
  p = r.modules.find((m) => !s.tested.has(m)); if (p) return p;
  p = r.faults.find((f) => !s.repaired.has(f) && !E.diagnosed(f, s)); if (p) return p;
  p = r.modules.find((m) => (s.cleaned[m] || 0) < 2 || (r.faults.includes(m) && !s.repaired.has(m))); if (p) return p;
  return [...s.removed][0] || [...s.disconnected][0] || [...s.loose][0] || 'cover';
}
function suggestedTool() {
  const r = G.radio, s = G.state; if (!r || s.completed) return null;
  if (!s.coverOpen && !s.removedScrews.size) { if ((s.cleaned.caseWipe || 0) < 2) return 'cloth'; if (s.cleaned.caseWet === 1) return 'dryCloth'; }
  const t = nextTarget(); if (!t) return null;
  if (t.startsWith('screw')) return r.screwTool;
  if (t.startsWith('knob') || t === 'cover') return 'hand';
  if (t.startsWith('dust')) return 'brush';
  if (s.repaired.has(t) && !(s.services[t] && s.services[t].verified)) return s.removed.has(t) ? 'hand' : s.disconnected.has(t) ? 'tweezers' : s.loose.has(t) ? 'driver' : 'meter';
  if (!s.tested.has(t)) return 'meter';
  if (r.faults.includes(t) && !E.diagnosed(t, s)) return 'meter';
  if (s.removed.has(t)) {
    if ((s.cleaned[t] || 0) < 2) return 'brush';
    if (r.faults.includes(t) && !s.repaired.has(t)) { const p = E.procedure(t, r), n = E.stage(t, s); return p.steps[n] ? p.steps[n].tool : null; }
    return 'hand';
  }
  if (!r.modules.includes(t)) return 'hand';
  const done = (s.cleaned[t] || 0) >= 2 && (!r.faults.includes(t) || s.repaired.has(t));
  if (done) return s.disconnected.has(t) ? 'tweezers' : s.loose.has(t) ? 'driver' : 'hand';
  return !s.disconnected.has(t) ? 'tweezers' : !s.loose.has(t) ? 'driver' : 'hand';
}
function hint() {
  const r = G.radio, s = G.state, nm = (id) => E.name(id, r), lo = (x) => E.lower(nm(x));
  if (s.completed) return T('Tamir tamamlandı. Radyoyu çalıştırıp kadranı çevir.', 'Repair complete. Play the radio and turn the dial.');
  if (!s.coverOpen && !s.removedScrews.size) {
    if ((s.cleaned.caseWipe || 0) < 2) return T('Nemli bezi seç ve parmağını kasanın üzerinde sürterek kiri sil.', 'Pick the damp cloth and rub your finger over the case to wipe the grime away.');
    if (s.cleaned.caseWet === 1) return T('Kuru bezi seç ve kasayı sürterek kurula.', 'Pick the dry cloth and rub the case dry.');
  }
  if (!s.coverOpen) {
    if (r.faults.every((f) => s.repaired.has(f)) && r.modules.every((m) => (s.cleaned[m] || 0) >= 2) && s.dust === 0)
      return s.removedScrews.size ? T('Tepsideki kapak vidalarına dokunarak tak.', 'Tap the screws on the tray to fit them.') : T('Son ses testini çalıştır.', 'Run the final sound test.');
    return T(`Arkayı çevir. ${E.toolTitle(r.screwTool)} ile her vidanın çevresinde daire çizerek ${r.screwCount} vidayı çıkar; sonra el aracıyla kapağa dokun.`, `Turn the radio round. With the ${E.lower(E.toolTitle(r.screwTool))}, draw circles around each screw to remove all ${r.screwCount}; then tap the cover with the hand tool.`);
  }
  if (s.dust > 0) return T('İnce fırçayla içerideki toz bölgelerinin üzerinde sürt.', 'With the fine brush, rub over the dusty patches inside.');
  let p = r.faults.find((f) => s.repaired.has(f) && !(s.services[f] && s.services[f].verified));
  if (p) {
    if (s.removed.has(p)) return T(`Onarılan ${lo(p)} modülünü el aracıyla yerine tak.`, `Put the repaired ${lo(p)} back with the hand tool.`);
    if (s.disconnected.has(p)) return T(`Onarılan ${lo(p)} soketini cımbızla bağla.`, `Plug the repaired ${lo(p)} back in with the tweezers.`);
    if (s.loose.has(p)) return T(`Onarılan ${lo(p)} vidasını yıldız tornavidayla sık.`, `Tighten the repaired ${lo(p)} with the Phillips screwdriver.`);
    return T(`Test cihazıyla ${lo(p)} parçasını yeniden test et.`, `Retest the ${lo(p)} with the tester.`);
  }
  p = r.modules.find((m) => !s.tested.has(m)); if (p) return T(`Test cihazıyla ${lo(p)} parçasını kontrol et.`, `Check the ${lo(p)} with the tester.`);
  p = r.faults.find((f) => !s.repaired.has(f) && !E.diagnosed(f, s)); if (p) return T(`Arıza kartını aç ve ${lo(p)} için iki tanı noktasını test et.`, `Open the fault card and test both points for the ${lo(p)}.`);
  p = r.modules.find((m) => (s.cleaned[m] || 0) < 2 || (r.faults.includes(m) && !s.repaired.has(m)));
  if (p) {
    if (s.removed.has(p)) {
      if ((s.cleaned[p] || 0) < 2) return T(`İnce fırçayla tepsideki ${lo(p)} üzerinde sürt.`, `Rub the ${lo(p)} on the tray with the fine brush.`);
      return T(`${nm(p)} arızalı. Arıza kartındaki onarım adımlarını uygula.`, `The ${lo(p)} is faulty. Follow the repair steps on its fault card.`);
    }
    return T(`${nm(p)}: cımbızla soketi ayır, yıldız tornavidayla vidasını gevşet, el aracıyla dışarı al.`, `${nm(p)}: unplug it with the tweezers, loosen it with the Phillips screwdriver, lift it out by hand.`);
  }
  if (s.removed.size) return T('Dışarıdaki modülleri el aracıyla yerine tak.', 'Put the removed modules back with the hand tool.');
  if (s.disconnected.size) return T('Cımbızla modül soketlerini bağla.', 'Reconnect the module sockets with the tweezers.');
  if (s.loose.size) return T('Yıldız tornavidayla modül vidalarını sık.', 'Tighten the module screws with the Phillips screwdriver.');
  return T('El aracıyla kapağı kapat, vidaları tak ve son testi yap.', 'Close the cover by hand, fit the screws and run the final test.');
}

// ---------------- HUD ----------------
let msgShort = true;
function renderTray() {
  const sug = save.settings.hints ? suggestedTool() : null;
  $('tray').innerHTML = E.TOOLS.map((t) => `<button class="tool${G.tool === t[0] ? ' on' : ''}${sug === t[0] && G.tool !== t[0] ? ' tip' : ''}" data-tool="${t[0]}" aria-pressed="${G.tool === t[0]}" aria-label="${esc(E.toolTitle(t[0]))}${sug === t[0] ? ' — ' + esc(T('önerilen', 'suggested')) : ''}">${svg(t[0])}<span>${esc(E.toolShort(t[0]))}</span></button>`).join('');
  const on = $('tray').querySelector('.tip') || $('tray').querySelector('.on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
}
$('tray').addEventListener('click', (e) => { const b = e.target.closest('.tool'); if (b) selectTool(b.dataset.tool); });
function faultCards() { const r = G.radio, s = G.state; return r.faults.filter((f) => s.tested.has(f) || E.diagnosed(f, s) || s.repaired.has(f)); }
function renderHUD() {
  const r = G.radio; if (!r) return;
  const s = G.state;
  $('rTitle').textContent = P(r.title);
  $('rSym').textContent = `${r.customer}: “${P(r.symptom)}”`;
  $('coins1').textContent = save.wallet.coins;
  $('msgText').textContent = G.message;
  $('hintText').textContent = save.settings.hints && !s.completed ? '💡 ' + hint() : '';
  const cards = faultCards();
  const ready = !s.coverOpen && !s.removedScrews.size && !s.completed && r.faults.every((f) => s.repaired.has(f));
  $('actions').innerHTML = [
    s.completed ? `<button class="btn primary" data-a="play">${T('Radyoyu çalıştır', 'Play the radio')}</button>` : '',
    cards.length && !s.completed ? `<button class="btn glass" data-a="faults" style="color:var(--brass2)">⚠ ${T('Arıza kartı', 'Fault card')} (${cards.length})</button>` : '',
    `<span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn glass" data-a="parts">☰ ${T('Parçalar', 'Parts')}</button>${ready ? `<button class="btn primary" data-a="final">${T('Son ses testi', 'Final sound test')}</button>` : ''}</span>`
  ].join('');
  renderTray();
}
$('actions').addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'play') openFinale(); else if (a === 'faults') openFaults(); else if (a === 'parts') openParts(); else if (a === 'final') perform({ type: 'finalTest' });
});
$('msgBox').addEventListener('click', () => { msgShort = !msgShort; $('msgBox').classList.toggle('short', msgShort); });
$('views').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
$('btnBack').addEventListener('click', closeWorkshop);
$('btnLearn').addEventListener('click', openLearn);
$('btnMenu').addEventListener('click', openMenu);
$('who').addEventListener('click', openLetter);

// ---------------- Sheets ----------------
let sheetKind = null, lastFocus = null;
function openSheet(kind, title, html, half) {
  if (sheetKind === 'finale' && kind !== 'finale') closeFinaleAudio();
  sheetKind = kind; lastFocus = document.activeElement;
  $('sheet').className = 'sheet on' + (half ? ' half' : '') + (kind === 'letter' ? ' letter' : '');
  $('sheetTitle').textContent = title; $('sheetBody').innerHTML = html;
  setTimeout(() => $('sheetClose').focus(), 30);
}
function closeSheet() {
  if (sheetKind === 'finale') closeFinaleAudio();
  if (sheetKind === 'letter' && G.radio && !save.letters.includes(G.radio.id)) { save.letters.push(G.radio.id); persist(); }
  sheetKind = null; $('sheet').className = 'sheet';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function refreshSheet() { const k = sheetKind; if (k === 'parts') openParts(true); else if (k === 'faults') openFaults(true); else if (k === 'shop') openShop(); }
$('sheetClose').addEventListener('click', closeSheet);
$('sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetKind) closeSheet(); });

function status(id) {
  const s = G.state, r = G.radio;
  if (id === 'case') return T(`Silme ${s.cleaned.caseWipe || 0}/2`, `Wiped ${s.cleaned.caseWipe || 0}/2`) + ' · ' + (s.cleaned.caseWet === 1 ? T('Kurulanmalı', 'Needs drying') : T('Kuru', 'Dry'));
  if (id === 'seams') return T(`Detay temizliği ${s.cleaned.seams || 0}/2`, `Detail cleaning ${s.cleaned.seams || 0}/2`);
  if (id.startsWith('screw')) return s.removedScrews.has(+id.slice(5)) ? T('Tepside', 'On the tray') : T('Yerinde', 'In place');
  if (id === 'cover') return s.coverOpen ? T('Açık', 'Open') : T('Kapalı', 'Closed');
  if (id.startsWith('knob')) return s.removedKnobs.has(id) ? T('Tepside', 'On the tray') : T('Yerinde', 'In place');
  if (id === 'dust') return T(`${s.dust} bölge`, `${s.dust} patches`);
  if (s.removed.has(id)) return T(`Dışarıda · Temizlik ${s.cleaned[id] || 0}/2`, `Out · Cleaned ${s.cleaned[id] || 0}/2`);
  if (s.disconnected.has(id)) return T('Soket ayrılmış', 'Unplugged');
  if (s.loose.has(id)) return T('Vida gevşek', 'Screw loose');
  if (s.repaired.has(id)) return T('Yenilendi', 'Renewed');
  return r ? T('Yerinde', 'In place') : '';
}
function openParts(keep) {
  const r = G.radio, s = G.state;
  const parts = ['case', 'seams', 'cover', 'knob0', 'knob1'].concat(Array.from({ length: r.screwCount }, (_, i) => 'screw' + i), s.coverOpen ? ['dust'].concat(r.modules) : []);
  const nt = nextTarget();
  const html = `<p>${T('Seçili alet', 'Selected tool')}: <b>${esc(E.toolTitle(G.tool))}</b>. ${T('Bir parçaya dokunmak seçili aleti o parçada kullanır. Hareketle yapılan her işlem buradan da yapılabilir.', 'Tapping a part uses the selected tool on it. Everything you can do with gestures also works here.')}</p>
    <label class="set">${T('Alet', 'Tool')} <select id="toolSel">${E.TOOLS.map((t) => `<option value="${t[0]}"${t[0] === G.tool ? ' selected' : ''}>${esc(E.toolTitle(t[0]))}</option>`).join('')}</select></label>
    <div class="list">${parts.map((id) => `<button class="row" data-part="${id}"><span class="grow">${esc(E.name(id, r))}<small>${esc(status(id))}</small></span>${nt === id || (id === 'dust' && nt && nt.startsWith('dust')) ? `<span class="mark" aria-label="${T('sıradaki', 'next')}">←</span>` : ''}</button>`).join('')}</div>
    <div class="box"><h3>${esc(E.name(G.selected, r))}</h3><p style="margin:0">${esc(E.card(G.selected, r))}</p></div>
    <p class="warn" role="status">${esc(G.message)}</p>`;
  if (keep && sheetKind === 'parts') { $('sheetBody').innerHTML = html; } else openSheet('parts', T('Parçalar', 'Parts'), html);
}
$('sheetBody').addEventListener('change', (e) => { if (e.target.id === 'toolSel') selectTool(e.target.value); });
$('sheetBody').addEventListener('click', (e) => {
  const t = e.target.closest('[data-part],[data-diag],[data-buy],[data-step],[data-swap],[data-buyspare],[data-up],[data-retest],[data-go]');
  if (!t) return;
  if (t.dataset.part) act(t.dataset.part);
  else if (t.dataset.diag) {
    const [part, idx] = t.dataset.diag.split(':');
    if (G.tool !== 'meter') G.tool = 'meter';
    if (owns('probeSet')) E.procedure(part, G.radio).readings.forEach((_, i) => { if (i !== +idx) perform({ type: 'diagnose', id: part, index: i, tool: 'meter' }); });
    perform({ type: 'diagnose', id: part, index: +idx, tool: 'meter' });
  } else if (t.dataset.buy) perform({ type: 'buyComponent', id: t.dataset.buy });
  else if (t.dataset.step) { const part = t.dataset.step, p = E.procedure(part, G.radio), st = p.steps[E.stage(part, G.state)]; if (st) G.tool = st.tool; perform({ type: 'service', id: part, tool: G.tool }); }
  else if (t.dataset.retest) { G.tool = 'meter'; perform({ type: 'use', id: t.dataset.retest, tool: 'meter' }); }
  else if (t.dataset.buyspare) perform({ type: 'buy', id: t.dataset.buyspare });
  else if (t.dataset.swap) perform({ type: 'replace', id: t.dataset.swap });
  else if (t.dataset.up) buyUpgrade(t.dataset.up);
  else if (t.dataset.go) handleGo(t.dataset.go);
});
function openFaults(keep) {
  const r = G.radio, s = G.state;
  const html = `<p class="warn" role="status">${esc(G.message)}</p>` + faultCards().map((part) => {
    const p = E.procedure(part, r), st = E.stage(part, s), dg = E.diagnosed(part, s), rep = s.repaired.has(part), sv = s.services[part];
    const readings = p.readings.map((rd, i) => `<div class="box"><b>${esc(rd.title)}</b><br>${T('Referans', 'Reference')}: ${esc(rd.normal)}${sv && sv.points.has(i) ? `<br><span class="warn">${T('Tanı kaydı', 'Reading')}: ${esc(rd.faulty)}</span>` : ''}${sv && sv.verified ? `<br><span class="ok">${T('Onarım sonrası', 'After repair')}: ${esc(rd.normal)}</span>` : ''}<br><button class="btn ghost" data-diag="${part}:${i}" ${rep ? 'disabled' : ''}>〰 ${T('Tanı noktası', 'Test point')} ${i + 1}</button></div>`).join('');
    let body = '';
    if (dg && !rep) {
      body += `<p>${esc(p.explanation)}</p><p><small>${T('Ön koşul: modülü dışarı al ve fırçayla iki geçiş temizle.', 'First: take the module out and give it two brush passes.')}</small></p>`;
      if (p.needsSpare) body += s.spares.has(E.spareKey(part)) ? `<p class="ok">✓ ${esc(p.component)} ${T('hazır', 'ready')}</p>` : `<button class="btn ghost" data-buy="${part}">${T('Al', 'Buy')}: ${esc(p.component)} — ${E.componentPrice(r)}</button>`;
      else body += `<p class="ok">${T('Bu onarımda yedek parça gerekmiyor.', 'No spare part needed for this repair.')}</p>`;
      body += `<ol>${p.steps.map((x, i) => `<li class="${i < st ? 'ok' : ''}">${esc(x.title)} <small>(${esc(E.toolTitle(x.tool))})</small></li>`).join('')}</ol>`;
      if (p.steps[st]) body += `<button class="btn primary" data-step="${part}">${T('Sıradaki adımı uygula', 'Do the next step')}: ${esc(E.toolTitle(p.steps[st].tool))}</button>`;
    } else if (rep) {
      body += `<p class="ok">✓ ${T('Onarım adımları tamamlandı.', 'Repair steps complete.')}</p>` + (sv && sv.verified ? `<p class="ok">${T('Yeniden test başarılı.', 'Retest passed.')}</p>` : `<p>${T('Modülü yerine tak, soketi bağla, vidasını sık; sonra yeniden test et.', 'Refit the module, plug it in, tighten it; then retest it.')}</p><button class="btn ghost" data-retest="${part}">${T('Onarım sonrası testi yap', 'Run the post-repair test')}</button>`);
    }
    return `<div class="box" style="background:rgba(227,166,75,.08)"><h3>${rep ? '✓' : '⚠'} ${esc(E.name(part, r))}: ${esc(dg ? p.title : T('İki tanı noktasını karşılaştır', 'Compare the two test points'))}</h3>${readings}${owns('probeSet') && !dg ? `<p class="ok"><small>${T('Çift uçlu prob: iki nokta tek dokunuşla.', 'Dual probe: both points in one tap.')}</small></p>` : ''}${body}</div>`;
  }).join('') + `<div class="box"><h3>${T('İsteğe bağlı: bütün modülü değiştir', 'Optional: swap the whole module')}</h3><p><small>${T('Bileşen onarımı daha ucuzdur ve müşteriden ek ödeme ile yıldız kazandırır.', 'Component repair is cheaper and earns a bonus and a star.')}</small></p>${r.modules.filter((m) => s.tested.has(m) && r.faults.includes(m)).map((m) => `<div class="row"><span class="grow">${esc(E.name(m, r))}</span>${s.repaired.has(m) ? `<span class="ok">✓</span>` : s.spares.has(m) ? `<button class="btn ghost" data-swap="${m}" ${s.removed.has(m) ? '' : 'disabled'}>${T('Dışarıdakiyle değiştir', 'Swap the removed one')}</button>` : `<button class="btn ghost" data-buyspare="${m}">${T('Yedek', 'Spare')} — ${r.price}</button>`}</div>`).join('')}</div>`;
  if (keep && sheetKind === 'faults') $('sheetBody').innerHTML = html; else openSheet('faults', T('Arıza kartları', 'Fault cards'), html);
}
function openLearn() {
  const r = G.radio; if (!r) return;
  const parts = ['case'].concat(r.modules);
  openSheet('learn', T('Öğren', 'Learn'), `<div class="box"><h3>${esc(P(r.title))} · ${esc(r.era)}</h3><p>${esc(P(r.design))}</p><p><small>${esc(P(r.principle))}</small></p><p><small>${T('Dönem, tasarım esinidir; bu kurmaca modelin gerçek üretim tarihi değildir.', 'The period describes the design inspiration, not a real manufacturing date for this fictional model.')}</small></p></div>` +
    parts.map((k) => `<div class="box"><h3>${esc(E.name(k, r))}</h3><p style="margin:0">${esc(E.card(k, r))}</p></div>`).join(''));
}
function openLetter() {
  const r = G.radio; if (!r) return;
  openSheet('letter', P(r.title), `<p>${esc(P(r.letter))}</p><div class="sign">— ${esc(r.customer)}</div><p style="font-family:Figtree;font-size:16px"><b>${T('Şikâyet', 'Complaint')}:</b> ${esc(P(r.symptom))}</p><button class="btn primary" data-go="closeLetter" style="background:var(--ink);color:var(--cream);width:100%">${T('İşe koyul', 'Get to work')}</button>`);
}
function openMenu() {
  openSheet('menu', T('Diğer', 'More'), `<div class="list">
    <button class="row" data-go="parts">☰ ${T('Parça listesi', 'Parts list')}</button>
    <button class="row" data-go="letter">✉ ${T('Müşterinin mektubu', "Customer's letter")}</button>
    <button class="row" data-go="learn">ⓘ ${T('Öğren', 'Learn')}</button>
    <button class="row" data-go="shop">🛠 ${T('Atölye dükkânı', 'Workshop shop')}</button>
    <button class="row" data-go="settings">⚙ ${T('Ayarlar', 'Settings')}</button>
    <button class="row" data-go="reset">↺ ${T('Bu radyonun tamirini sıfırla', "Reset this radio's repair")}</button></div>`);
}
function handleGo(g) {
  if (g === 'closeLetter') closeSheet();
  else if (g === 'parts') openParts(); else if (g === 'letter') openLetter(); else if (g === 'learn') openLearn();
  else if (g === 'shop') openShop(); else if (g === 'settings') openSettings(true);
  else if (g === 'reset') openSheet('reset', T('Sıfırlansın mı?', 'Reset?'), `<p>${T('Yalnız bu radyonun tamiri baştan başlar. Kasan ve diğer radyolar korunur.', "Only this radio's repair starts over. Your savings and other radios are kept.")}</p><button class="btn primary" data-go="doReset">${T('Sıfırla', 'Reset')}</button> <button class="btn ghost" data-go="close">${T('Vazgeç', 'Cancel')}</button>`);
  else if (g === 'doReset') { G.state = E.newState(); storeState(); resetPending = true; sync(true); G.message = T('Tamir sıfırlandı.', 'Repair reset.'); renderHUD(); closeSheet(); setView('front'); }
  else if (g === 'close') closeSheet();
  else if (g === 'intro') { closeSheet(); showIntro(); }
  else if (g === 'handback') { closeSheet(); }
  else if (g.startsWith('lang:')) { save.settings.lang = g.slice(5); persist(); applyLang(); renderCollection(); if (G.radio) { G.message = hint(); renderHUD(); } openSettings(!!G.radio); }
}
function openShop() {
  openSheet('shop', T('Atölye dükkânı', 'Workshop shop'), `<p>${T('Kasandaki para', 'Your savings')}: <span class="coin">${save.wallet.coins}</span></p><p><small>${T('Müşteriler teslimde öder. Bileşen düzeyinde onarım ve kasa aralıklarını temizlemek ek ödeme ve yıldız getirir.', 'Customers pay when you hand a radio back. Component-level repairs and cleaning the seams earn extra coins and stars.')}</small></p>
    <div class="list">${E.UPGRADES.map((u) => `<div class="row"><span style="font-size:24px" aria-hidden="true">${u.icon}</span><span class="grow"><b>${esc(P(u.title))}</b><small>${esc(P(u.detail))}</small></span>${owns(u.id) ? `<span class="ok">✓ ${T('Sende', 'Owned')}</span>` : `<button class="btn primary" data-up="${u.id}" ${save.wallet.coins < u.price ? 'disabled' : ''}>${u.price}</button>`}</div>`).join('')}</div>`);
}
function buyUpgrade(id) {
  const u = E.UPGRADES.find((x) => x.id === id);
  if (!u || owns(id) || save.wallet.coins < u.price) return;
  save.wallet.coins -= u.price; save.wallet.upgrades.push(id); persist(); audio.play('unwrap');
  $('live').textContent = T(`${P(u.title)} atölyene eklendi.`, `${P(u.title)} added to your workshop.`);
  if (G.radio) { sync(false); renderHUD(); }
  renderCollection(); openShop();
}
function openSettings(inGame) {
  const st = save.settings;
  openSheet('settings', T('Ayarlar', 'Settings'), `<div class="box"><h3>${T('Dil', 'Language')}</h3>${langSelect('setLang', T('Cihaz dili', 'Device language'))}</div>
    <div class="box"><label class="set">${T('Sesler', 'Sounds')} <input type="checkbox" id="setSound" ${st.sound ? 'checked' : ''} style="width:24px;height:24px"></label>
      <label class="set">${T('Ses düzeyi', 'Volume')} <input type="range" id="setVol" min="0" max="1" step="0.05" value="${st.volume}"></label>
      <label class="set">${T('Adım ipuçları', 'Step hints')} <input type="checkbox" id="setHints" ${st.hints ? 'checked' : ''} style="width:24px;height:24px"></label></div>
    <div class="list"><button class="row" data-go="intro">? ${T('Nasıl oynanır (tanıtımı yeniden göster)', 'How to play (show the intro again)')}</button>${inGame ? `<button class="row" data-go="reset">↺ ${T('Bu radyonun tamirini sıfırla', "Reset this radio's repair")}</button>` : ''}</div>
    <p><small>${T('Ekran okuyucuyla oynamak için: her radyoda “Parçalar” listesi, arıza kartı ve son test düğmesi bütün oyunu hareket gerektirmeden oynatır.', 'Playing with a screen reader: in each radio the Parts list, the fault card and the final test button play the whole game without gestures.')}</small></p>
    <p><small>© Özden Öz Uslu · info@ozdenozuslu.com</small></p>`);
}
$('sheetBody').addEventListener('input', (e) => {
  if (e.target.id === 'setVol') { save.settings.volume = +e.target.value; audio.setVolume(save.settings.volume); persist(); }
});
$('sheetBody').addEventListener('change', (e) => {
  if (e.target.id === 'setSound') { save.settings.sound = e.target.checked; audio.on = e.target.checked; persist(); }
  if (e.target.id === 'setHints') { save.settings.hints = e.target.checked; persist(); renderHUD(); }
});

// ---------------- Finale ----------------
let tuner = null, knobAngle = 0, heard = new Set();
function openFinale() {
  const r = G.radio; if (!r) return;
  G.tuning = true; sync(false);
  const pay = G.payout; G.payout = null;
  const before = getPhoto('before', r.id), after = getPhoto('after', r.id);
  const ticks = [];
  for (let f = 600; f <= 1600; f += 100) { const x = 4 + 92 * (f - BAND[0]) / (BAND[1] - BAND[0]); ticks.push(`<i style="left:${x}%;height:${f % 200 ? 8 : 16}px"></i>${f % 200 ? '' : `<b style="left:${x}%">${f / 10}</b>`}`); }
  const html = `<p style="margin-top:0">${T('Kadranı çevir ve parazitin arasından bir istasyon yakala.', 'Turn the dial and catch a station through the static.')}</p>
    <div class="scale" aria-hidden="true">${ticks.join('')}<span class="needle" id="needle"></span></div>
    <div class="dialwrap"><div class="eye" id="eye" aria-hidden="true"></div><div class="knob" id="knob" aria-hidden="true"></div>
      <div><div class="freq" id="freq">560 kHz</div><div id="station" style="font-family:'Young Serif',serif;font-size:18px">${T('Parazit…', 'Static…')}</div><small id="heard">0/4 ${T('istasyon', 'stations')}</small></div></div>
    <label class="set" style="margin-top:8px">${T('Ayar (klavye ve ekran okuyucu için)', 'Tuning (keyboard and screen reader)')} <input type="range" id="tuneRange" min="${BAND[0]}" max="${BAND[1]}" step="5" value="560"></label>
    ${!save.settings.sound ? `<p class="warn">${T('Sesler kapalı. Müziği duymak için Ayarlar’dan aç.', 'Sound is off. Turn it on in Settings to hear the music.')}</p>` : ''}
    ${pay ? `<div class="box"><h3>${T('Müşteri ödemesi', 'Customer payment')} <span class="stars" aria-label="${pay.stars} ${T('yıldız', 'stars')}">${'★'.repeat(pay.stars)}${'☆'.repeat(3 - pay.stars)}</span></h3>
      <div class="row"><span class="grow">${T('Tamir ücreti', 'Repair fee')}</span>+${pay.base}</div>
      <div class="row"><span class="grow">${T('Bileşen düzeyinde onarım', 'Component-level repair')}</span>${pay.compBonus ? '+' + pay.compBonus : '—'}</div>
      <div class="row"><span class="grow">${T('Kasa aralıkları detay temizliği', 'Seam detail cleaning')}</span>${pay.detailBonus ? '+' + pay.detailBonus : '—'}</div>
      <div class="row"><b class="grow">${T('Toplam', 'Total')}</b><b class="ok">+${pay.total}</b></div>
      ${pay.stars < 3 ? `<p><small>${pay.compBonus ? T('İpucu: kasa aralıklarını pamuklu çubukla temizlemek bir yıldız daha getirir.', 'Tip: cleaning the case seams with a cotton swab earns another star.') : T('İpucu: modülü değiştirmek yerine arıza kartındaki bileşen onarımını yaparsan ek ödeme alırsın.', 'Tip: fix the component on the fault card instead of swapping the module for a bonus.')}</small></p>` : ''}</div>` : ''}
    <div class="box" style="background:var(--cream);color:var(--ink)"><p style="font-family:'Young Serif',serif;font-size:19px;margin-top:0">${esc(P(r.thanks))}</p><div class="sign">— ${esc(r.customer)}</div></div>
    ${before || after ? `<div class="photos"><figure><img src="${esc(before || '')}" alt="${T('Tamirden önce', 'Before the repair')}"><figcaption>${T('Önce', 'Before')}</figcaption></figure><figure><img src="${esc(after || '')}" alt="${T('Tamirden sonra', 'After the repair')}"><figcaption>${T('Sonra', 'After')}</figcaption></figure></div>` : ''}
    <button class="btn primary" data-go="handback" style="width:100%;margin-top:14px">${T('Teslim et', 'Hand it back')}</button>`;
  openSheet('finale', T(`${P(r.title)} yeniden çalışıyor!`, `${P(r.title)} plays again!`), html, true);
  heard = new Set(); knobAngle = 0;
  tuner = new Tuner(audio); tuner.start().then(() => updateDial(tuner.frequency));
  updateDial(560);
  bindKnob();
  renderCollection();
}
function closeFinaleAudio() { if (tuner) { tuner.stop(); tuner = null; } G.tuning = false; if (G.radio) sync(false); }
function updateDial(f) {
  const res = tuner ? tuner.tune(f) : { signal: 0, locked: null }; const fr = tuner ? tuner.frequency : f;
  const n = $('needle'); if (!n) return;
  n.style.left = (4 + 92 * (fr - BAND[0]) / (BAND[1] - BAND[0])) + '%';
  $('freq').textContent = Math.round(fr) + ' kHz';
  $('eye').style.setProperty('--sig', Math.round(20 + 78 * res.signal) + '%');
  const name = res.locked ? P(res.locked.name) : T('Parazit…', 'Static…');
  const el = $('station');
  if (el.textContent !== name) {
    el.textContent = name;
    if (res.locked && !heard.has(res.locked.id)) { heard.add(res.locked.id); buzz([15, 30, 15]); $('live').textContent = T('İstasyon bulundu: ', 'Station found: ') + name; }
  }
  $('heard').textContent = `${heard.size}/4 ${T('istasyon', 'stations')}`;
  const rg = $('tuneRange'); if (rg && +rg.value !== Math.round(fr)) { rg.value = Math.round(fr); rg.setAttribute('aria-valuetext', `${Math.round(fr)} kHz, ${name}`); }
  $('knob').style.transform = `rotate(${knobAngle}rad)`;
}
function bindKnob() {
  const k = $('knob'); let last = null;
  const ang = (e) => { const r = k.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  k.addEventListener('pointerdown', (e) => { k.setPointerCapture(e.pointerId); last = ang(e); audio.unlock(); });
  k.addEventListener('pointermove', (e) => {
    if (last === null) return;
    const a = ang(e); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; last = a;
    knobAngle += d;
    const f0 = tuner ? tuner.frequency : 560, f = f0 + d * (BAND[1] - BAND[0]) / (3 * Math.PI);
    if (Math.floor(f / 10) !== Math.floor(f0 / 10)) buzz(3);
    updateDial(f);
  });
  const end = () => { last = null; };
  k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
  $('tuneRange').addEventListener('input', (e) => { const f0 = tuner ? tuner.frequency : 560; knobAngle += (e.target.value - f0) * 3 * Math.PI / (BAND[1] - BAND[0]); updateDial(+e.target.value); });
}

// ---------------- Intro ----------------
const INTRO = [
  ['radio', ['Atölyene hoş geldin', 'Welcome to your workshop'], ['Müşteriler sevdikleri eski radyoları sana getiriyor. Her birinin bir hikâyesi ve bir arızası var.', 'Customers bring you the old radios they love. Each one has a story and a fault.']],
  ['turn', ['Radyoyu çevir', 'Turn the radio'], ['Tek parmakla sürükleyerek döndür, iki parmakla yakınlaş. Ön, Arka ve Üst düğmeleri sağ kenarda.', 'Drag with one finger to rotate, pinch or scroll to zoom. Front, Back and Top buttons sit on the right edge.']],
  ['hands', ['Elinle çalış', 'Work with your hands'], ['Alttaki tepsiden bir alet seç. Bezle kasayı sürterek kiri sil, tornavidayla vidanın çevresinde daire çiz, fırçayla tozu sürterek al.', 'Pick a tool from the tray. Rub the case with the cloth, draw circles around a screw with the screwdriver, rub dust away with the brush.']],
  ['dial', ['Onar, çalıştır, teslim et', 'Fix it, play it, hand it back'], ['Arızayı test cihazıyla bul, onar ve son testi yap. Sonra kadranı çevirip bir istasyon yakala. Müşterinin ödemesiyle yeni aletler alırsın.', 'Find the fault with the tester, repair it and run the final test. Then turn the dial to catch a station. Payments buy you new tools.']]
];
const INTRO_ART = {
  radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="8.5" cy="13.5" r="3.5"/><path d="M14 11h4M14 14h4M14 17h4M7 7l9-4"/></svg>',
  turn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
  hands: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' + ICON.hand + '</svg>',
  dial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8"/><path d="M12 12l4-4M12 4v2M20 12h-2M4 12h2"/></svg>'
};
let introPage = 0;
function showIntro() { introPage = 0; $('intro').classList.add('on'); renderIntro(); }
function renderIntro() {
  const p = INTRO[introPage];
  $('introCard').innerHTML = `<div class="seg">${langSelect('introLang', T('Cihaz dili', 'Device language'))}</div>
    <div class="art" aria-hidden="true">${INTRO_ART[p[0]]}</div><h2 id="introTitle">${esc(P(p[1]))}</h2><p>${esc(P(p[2]))}</p>
    <div class="dots" aria-hidden="true">${INTRO.map((_, i) => `<i class="${i === introPage ? 'on' : ''}"></i>`).join('')}</div>
    <div style="display:flex;gap:10px"><button class="btn ghost" id="introSkip">${T('Atla', 'Skip')}</button><button class="btn primary" id="introNext">${introPage < INTRO.length - 1 ? T('İleri', 'Next') : T('Atölyeye gir', 'Enter the workshop')}</button></div>`;
  setTimeout(() => $('introNext').focus(), 20);
}
$('introCard').addEventListener('change', (e) => {
  if (e.target.id === 'introLang') { save.settings.lang = e.target.value; persist(); applyLang(); renderCollection(); renderIntro(); setTimeout(() => $('introLang') && $('introLang').focus(), 30); }
});
document.addEventListener('change', (e) => {
  if (e.target.id !== 'setLang') return;
  save.settings.lang = e.target.value; persist(); applyLang(); renderCollection();
  if (G.radio) { G.message = hint(); renderHUD(); }
  openSettings(!!G.radio); setTimeout(() => $('setLang') && $('setLang').focus(), 30);
});
$('introCard').addEventListener('click', (e) => {
  const lb = e.target.closest('[data-lang]');
  if (lb) { save.settings.lang = lb.dataset.lang; persist(); applyLang(); renderCollection(); renderIntro(); return; }
  if (e.target.id === 'introNext') { if (introPage < INTRO.length - 1) { introPage++; renderIntro(); } else finishIntro(); }
  if (e.target.id === 'introSkip') finishIntro();
});
function finishIntro() { save.intro = true; persist(); $('intro').classList.remove('on'); }

// ---------------- Navigation ----------------
async function openRadio(id) {
  const r = radioById(id); if (!r) return;
  audio.unlock();
  G.radio = r; G.state = stateFor(id); G.tool = 'inspect'; G.selected = 'cover'; G.tuning = false; G.payout = null;
  if (G.state.credits === 160 && !G.state.cleaned.caseWipe && save.wallet.coins < 40) { save.wallet.coins += 40; persist(); }
  rig.yaw = rig.tYaw = 0; rig.pitch = rig.tPitch = 0; rig.zoom = 1;
  $('collection').style.display = 'none'; $('workshop').classList.add('on');
  G.message = T(`${P(r.title)}. Şikâyet: ${P(r.symptom)}`, `${P(r.title)}. Complaint: ${P(r.symptom)}`);
  renderHUD();
  if (location.hash !== '#radio-' + id) history.replaceState(null, '', '#radio-' + id);
  try { await loadRadio(r); } catch (err) { $('loadingText').textContent = T('3D model açılamadı. Sayfayı yenileyip yeniden dene.', 'The 3D model could not open. Reload the page and try again.'); return; }
  if (!save.letters.includes(id)) openLetter();
}
function closeWorkshop() {
  if (sheetKind) closeSheet();
  storeState(); G.radio = null;
  $('workshop').classList.remove('on'); $('collection').style.display = '';
  history.replaceState(null, '', location.pathname + location.search);
  renderCollection();
}

// ---------------- Start ----------------
applyLang();
renderCollection();
if (!save.intro) showIntro();
const m = /^#radio-(\d+)$/.exec(location.hash);
if (m && radioById(+m[1])) openRadio(+m[1]);
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* sandboxed */ }
window.RA_DEBUG = { G, save, perform, openRadio, setView, pieces: () => pieces, rig, camera: () => camera, pick: (x, y) => pick(x, y), decide: (x, y) => decideMode(x, y), spots: () => spots };
