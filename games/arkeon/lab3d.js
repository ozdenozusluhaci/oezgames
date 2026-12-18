// Tarihin İzinde · 1920s conservation lab desk (Three.js r170)
import * as THREE from './three.module.min.js';

export function create({ canvas, paperImg, DW, DH, ST }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x120b07, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x120b07, 9, 20);
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 60);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  {
    const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(8, 16, 8), new THREE.MeshBasicMaterial({ color: 0x2a1a10, side: THREE.BackSide })));
    const l = new THREE.Mesh(new THREE.SphereGeometry(.8, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 6, 3.5) })); l.position.set(2, 4, 1); es.add(l);
    scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .6; pm.dispose();
  }
  const hemi = new THREE.HemisphereLight(0x8090b0, 0x2a1a10, .35); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9db4ff, .5); moon.position.set(-6, 5, -4); scene.add(moon);

  /* ---------- procedural textures ---------- */
  const woodTex = (() => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d');
    x.fillStyle = '#4a2c17'; x.fillRect(0, 0, 2048, 1024);
    for (let p = 0; p < 6; p++) {                                          // planks
      const y0 = p * 1024 / 6; x.fillStyle = `rgba(${90 + Math.random() * 30 | 0},${52 + Math.random() * 18 | 0},${28 + Math.random() * 10 | 0},.55)`; x.fillRect(0, y0, 2048, 1024 / 6);
      for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${30 + Math.random() * 40 | 0},${16 + Math.random() * 20 | 0},8,${.15 + Math.random() * .25})`; x.lineWidth = .8 + Math.random() * 2.2;
        const yy = y0 + Math.random() * 1024 / 6; x.beginPath(); x.moveTo(0, yy); for (let k = 0; k <= 16; k++) x.lineTo(k * 128, yy + Math.sin(k * .7 + i) * 6 + (Math.random() - .5) * 4); x.stroke(); }
      x.fillStyle = 'rgba(15,8,3,.8)'; x.fillRect(0, y0, 2048, 3);
    }
    for (let i = 0; i < 400; i++) { x.strokeStyle = `rgba(210,170,120,${Math.random() * .08})`; x.lineWidth = 1; const sx = Math.random() * 2048, sy = Math.random() * 1024; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (Math.random() - .5) * 140, sy + (Math.random() - .5) * 30); x.stroke(); }
    [[520, 700, 70], [1500, 300, 55]].forEach(([cx, cy, r]) => { x.strokeStyle = 'rgba(25,12,5,.35)'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); });
    const g = x.createRadialGradient(1024, 512, 200, 1024, 512, 1100); g.addColorStop(0, 'rgba(255,220,170,.08)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
  })();
  const noteTex = (seed, lines = 16, sketch) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 700; const x = c.getContext('2d');
    if (paperImg) x.drawImage(paperImg, 0, 0, 512, 700); else { x.fillStyle = '#e9dcbc'; x.fillRect(0, 0, 512, 700); }
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.strokeStyle = 'rgba(40,30,70,.7)'; x.lineWidth = 1.6;
    for (let l = 0; l < lines; l++) { let px = 50 + r() * 20; const py = 70 + l * 36; while (px < 450 - r() * 60) { const w = 12 + r() * 40; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < w; k += 4) x.lineTo(px + k, py + Math.sin(k * .9 + r() * 6) * 3); x.stroke(); px += w + 8; } }
    if (sketch) { x.strokeStyle = 'rgba(40,30,20,.6)'; x.lineWidth = 2; x.strokeRect(300, 420, 150, 110); x.beginPath(); x.ellipse(375, 475, 50, 30, 0, 0, 7); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
  };

  /* ---------- room & desk ---------- */
  const desk = new THREE.Mesh(new THREE.BoxGeometry(8, .3, 5), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial({ map: i === 2 ? woodTex : null, color: i === 2 ? 0xffffff : 0x2e1a0c, roughness: .55, metalness: 0 })));
  desk.position.y = -.15; desk.receiveShadow = true; scene.add(desk);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1a0f08, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -3; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 1 })); wall.position.set(0, 3, -6); scene.add(wall);
  // bookshelf silhouettes on the back wall
  const shelfCols = [0x5a1e14, 0x2f3d24, 0x6b4a1c, 0x1f2a3d, 0x4a2a1a, 0x7a5a2a];
  for (let row = 0; row < 3; row++) { let bx = -7;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(14.4, .08, .8), new THREE.MeshStandardMaterial({ color: 0x2a180c })); plank.position.set(0, .5 + row * 1.5, -5.5); scene.add(plank);
    while (bx < 7) { const w = .12 + Math.random() * .14, h = .8 + Math.random() * .5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .55), new THREE.MeshStandardMaterial({ color: shelfCols[Math.random() * 6 | 0], roughness: .8 })); b.position.set(bx + w / 2, .54 + row * 1.5 + h / 2, -5.5); b.rotation.z = Math.random() < .08 ? .2 : 0; scene.add(b); bx += w + .01; } }
  // window with moonlight
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), new THREE.MeshBasicMaterial({ color: 0x3b4a70 })); win.position.set(-6.5, 3, -5.9); scene.add(win);

  const P = new THREE.Group(); scene.add(P);             // props
  const mat = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const brass = mat(0xc9a045, .3, 1);
  const cast = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  // books
  const book = (w, h, d, col, x, z, ry, y = 0) => { const g = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat(0xe8dcc0, .9), mat(col, .7), mat(col, .7), mat(col, .7), mat(0xe8dcc0, .9), mat(0xe8dcc0, .9)]);
    g.add(cover); g.position.set(x, y + h / 2, z); g.rotation.y = ry; P.add(cast(g)); return y + h; };
  let hy = book(1.4, .22, 1.0, 0x5a1e14, -3.1, -1.4, .15); hy = book(1.3, .18, .95, 0x1f3a2a, -3.05, -1.4, -.1, hy); book(1.2, .16, .9, 0x6b4a1c, -3.1, -1.38, .3, hy);
  // open notebook with sketches
  const nb = new THREE.Group();
  const pageL = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: noteTex(3, 16), roughness: .9 })); pageL.rotation.x = -Math.PI / 2; pageL.position.set(-.56, .03, 0); pageL.rotation.y = .05;
  const pageR = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: noteTex(7, 9, true), roughness: .9 })); pageR.rotation.x = -Math.PI / 2; pageR.position.set(.56, .03, 0); pageR.rotation.y = -.05;
  const nbCover = new THREE.Mesh(new THREE.BoxGeometry(2.3, .03, 1.6), mat(0x4a2a1a, .7)); nbCover.position.y = .01;
  nb.add(nbCover, pageL, pageR); nb.position.set(2.7, 0, -1.3); nb.rotation.y = -.25; P.add(cast(nb));
  // loose papers
  [[-2.6, .9, .4, 11], [2.9, 1.3, -.3, 21], [-1.8, -1.9, .9, 5]].forEach(([px, pz, ry, sd], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.3), new THREE.MeshStandardMaterial({ map: noteTex(sd, 14), roughness: .9 })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(px, .004 + i * .002, pz); m.receiveShadow = true; P.add(m); });
  // round spectacles
  { const g = new THREE.Group(), wire = mat(0x9a8a60, .35, 1), lensM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: .9, transparent: true, opacity: .25 });
    [-.13, .13].forEach(ox => { const rim = new THREE.Mesh(new THREE.TorusGeometry(.11, .008, 8, 40), wire); rim.position.x = ox; g.add(rim); const l = new THREE.Mesh(new THREE.CircleGeometry(.105, 32), lensM); l.position.x = ox; g.add(l); });
    const br = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 6, 16, Math.PI), wire); br.position.y = .02; g.add(br);
    [-.24, .24].forEach(ox => { const tm = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .5, 6), wire); tm.rotation.x = Math.PI / 2; tm.position.set(ox, 0, -.25); g.add(tm); });
    g.rotation.set(-Math.PI / 2 + .12, 0, .5); g.position.set(2.2, .12, .9); P.add(cast(g)); }
  // inkwell & dip pen
  { const g = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .22, 24), new THREE.MeshPhysicalMaterial({ color: 0x1a1a30, roughness: .1, clearcoat: 1 })); glass.position.y = .11; g.add(glass);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .06, 20), brass); cap.position.y = .25; g.add(cap);
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .9, 8), mat(0x2a1a10, .4)); pen.rotation.z = Math.PI / 2 - .4; pen.position.set(.35, .2, .05); g.add(pen);
    g.position.set(3.2, 0, .1); P.add(cast(g)); }
  // magnifying glass
  { const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .025, 10, 48), brass); g.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.29, 40), new THREE.MeshPhysicalMaterial({ roughness: 0, transmission: 1, thickness: .1, transparent: true, opacity: .3 })); g.add(lens);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .6, 12), mat(0x3a1e10, .4)); h.position.y = -.6; g.add(h);
    g.rotation.set(-Math.PI / 2, 0, -.9); g.position.set(-2.5, .03, 1.8); P.add(cast(g)); }
  // banker's lamp (green glass shade) — the warm key light
  const lampG = new THREE.Group();
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, .08, 32), brass); b.position.y = .04; lampG.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 12), brass); st.position.y = .6; lampG.add(st);
    const shadeGeo = new THREE.CylinderGeometry(.34, .34, 1.1, 32, 1, true, 0, Math.PI); shadeGeo.rotateZ(Math.PI / 2);
    const shade = new THREE.Mesh(shadeGeo, new THREE.MeshPhysicalMaterial({ color: 0x1d6b3a, roughness: .2, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x0a3a1a, emissiveIntensity: .4 })); shade.position.y = 1.18; shade.rotation.y = Math.PI / 2; lampG.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 3) })); bulb.position.y = 1.08; lampG.add(bulb); lampG.userData.bulb = bulb; lampG.userData.shade = shade; }
  lampG.position.set(-2.6, 0, -1.9); lampG.rotation.y = .5; P.add(cast(lampG));
  const lampLight = new THREE.SpotLight(0xffc680, 0, 12, .9, .6, 1.3); lampLight.position.set(-2.55, 1.05, -1.85); lampLight.target.position.set(0, 0, 0);
  lampLight.castShadow = true; lampLight.shadow.mapSize.set(1536, 1536); lampLight.shadow.bias = -.0005; scene.add(lampLight, lampLight.target);
  // second, articulated work lamp for close inspection
  const work = new THREE.Group();
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, .06, 24), mat(0x222222, .4, .6)); work.add(b);
    const a1 = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.3, 8), mat(0x333333, .3, .8)); a1.position.set(0, .62, 0); a1.rotation.z = -.35; work.add(a1);
    const a2 = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.1, 8), a1.material); a2.position.set(.62, 1.35, 0); a2.rotation.z = -1.35; work.add(a2);
    const hd = new THREE.Mesh(new THREE.ConeGeometry(.22, .35, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: .7, roughness: .35, side: THREE.DoubleSide })); hd.position.set(1.15, 1.25, 0); hd.rotation.z = 2.4; work.add(hd); }
  work.position.set(2.5, 0, -2.1); work.rotation.y = -2.6; P.add(cast(work));
  const workLight = new THREE.SpotLight(0xfff0dc, 0, 9, .55, .5, 1.2); workLight.position.set(1.7, 1.3, -1.1); workLight.target.position.set(0, 0, 0); scene.add(workLight, workLight.target);

  /* ---------- the find, lying on a felt pad ---------- */
  const S = .45, STONE_TOP = .35 * S;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(ST.w / 100 * S + .5, .02, ST.h / 100 * S + .5), mat(0x2d3a2a, 1)); pad.position.y = .01; pad.receiveShadow = true; scene.add(pad);
  const art = new THREE.Group(); art.position.y = .02; scene.add(art);
  const geo = new THREE.PlaneGeometry(ST.w / 100 * S, ST.h / 100 * S);
  { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ST.x / DW + uv.getX(i) * ST.w / DW, 1 - (ST.y + ST.h) / DH + uv.getY(i) * ST.h / DH); }
  const topMat = new THREE.MeshStandardMaterial({ roughness: .6, alphaTest: .5, bumpScale: 2.4 });
  const sideMat = new THREE.MeshStandardMaterial({ roughness: .95, alphaTest: .5, color: 0x9a8a78 });
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(geo, i === 11 ? topMat : sideMat); m.rotation.x = -Math.PI / 2; m.position.y = STONE_TOP * (i + 1) / 12; m.castShadow = true; m.receiveShadow = i === 11; art.add(m); }
  let colTex = null, bumpTex = null;

  /* ---------- tool held in the hand ---------- */
  /* ---------- papyrus mode: sheet + roll + humidity chamber + glass ---------- */
  const PAPW = 4.6, PAPH = PAPW * 620 / 1600;
  const papG = new THREE.Group(); papG.visible = false; scene.add(papG);
  const papMat = new THREE.MeshStandardMaterial({ roughness: .88, alphaTest: .3, side: THREE.DoubleSide });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), papMat); sheet.rotation.x = -Math.PI / 2; sheet.position.y = .03; sheet.receiveShadow = true; papG.add(sheet);
  const fibre = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#cfb079'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 2) { x.fillStyle = `rgba(90,60,25,${Math.random() * .25})`; x.fillRect(0, i, 256, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, PAPH, 40), new THREE.MeshStandardMaterial({ map: fibre, roughness: .9 })); roll.castShadow = true; papG.add(roll);
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(PAPW * .45, .9, PAPH * 1.25), new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, roughness: .05, transmission: .9, transparent: true, opacity: .22, side: THREE.DoubleSide }));
  papG.add(chamber); chamber.visible = false;
  const mistC = document.createElement('canvas'); mistC.width = mistC.height = 128; { const x = mistC.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(240,248,255,.9)'); g.addColorStop(1, 'rgba(240,248,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const mists = []; for (let i = 0; i < 14; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(mistC), transparent: true, depthWrite: false, opacity: 0 })); m.scale.set(.6, .6, 1); chamber.add(m); mists.push({ m, p: Math.random() * 6 }); }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(PAPW + .2, .03, PAPH + .2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: .95, transparent: true, opacity: .18, clearcoat: 1 }));
  glass.position.y = .08; glass.visible = false; papG.add(glass);
  let papTex = null, papMode = false, unroll = 0, humid = 0, glassT = 0, glassOn = 0;
  function setUnroll(p) { unroll = p; const w = Math.max(.002, p) * PAPW; sheet.scale.set(w, PAPH, 1); sheet.position.x = -PAPW / 2 + w / 2;
    if (papTex) { papTex.repeat.set(Math.max(.002, p), 1); papTex.offset.set(0, 0); }
    papG.position.x = (1 - p) * PAPW * .38;
    const rr = .05 + .26 * Math.sqrt(Math.max(0, 1 - p)); roll.scale.set(rr, 1, rr); roll.rotation.set(Math.PI / 2, 0, 0); roll.position.set(-PAPW / 2 + w + rr * .85, rr + .01, 0);
    fibre.offset.y = -p * 4; roll.visible = p < .998; chamber.position.set(roll.position.x, .45, 0); }
  function setPapyrus(canvasSheet) { if (papTex) papTex.dispose(); papTex = new THREE.CanvasTexture(canvasSheet); papTex.colorSpace = THREE.SRGBColorSpace; papTex.anisotropy = aniso;
    papMat.map = papTex; papMat.needsUpdate = true; papMode = true; papG.visible = true; art.visible = false; pad.visible = false; setUnroll(0); humid = 0; glassOn = 0; glassT = 0; resize(); }
  function stoneMode() { papMode = false; papG.visible = false; art.visible = true; pad.visible = true; }
  const tools = {};
  const mkTool = (id, parts) => { const g = new THREE.Group(); parts.forEach(p => g.add(p)); g.visible = false; scene.add(cast(g)); tools[id] = g; };
  const cyl = (r1, r2, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), m); o.position.y = y; return o; };
  mkTool('brush', [cyl(.05, .015, .16, mat(0xd9c49a, .8), .08), cyl(.035, .035, .1, brass, .2), cyl(.025, .03, .7, mat(0x9a5f2c, .45), .6)]);
  mkTool('chalk', [cyl(.03, .03, .35, mat(0xf4f1ea, .95), .17)]);
  { const sp = new THREE.Mesh(new THREE.BoxGeometry(.28, .12, .2), mat(0xd8c070, 1)); sp.position.y = .06; mkTool('sponge', [sp]); }
  mkTool('pick', [cyl(.004, .008, .3, mat(0xb0b4b8, .3, 1), .15), cyl(.02, .02, .45, mat(0x6a6a6a, .5, .8), .5)]);
  mkTool('scalpel', [cyl(.003, .01, .14, mat(0xc8ccd0, .2, 1), .07), cyl(.018, .018, .5, mat(0x3a3a40, .4, .6), .38)]);
  { const h = cyl(.025, .025, .55, mat(0x7a4a22, .5), .3); const hd = new THREE.Mesh(new THREE.BoxGeometry(.2, .1, .1), mat(0x2a2a2a, .8)); hd.position.y = .6; mkTool('mallet', [h, hd]); }
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .4, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .1, transmission: .8, transparent: true, opacity: .5 })); b.position.y = .32;
    const n = cyl(.004, .004, .14, mat(0xc0c4c8, .2, 1), .07); const pl = cyl(.012, .012, .3, mat(0xdddddd, .5), .6); mkTool('syringe', [n, b, pl]); }
  mkTool('tweezers', [cyl(.006, .01, .5, mat(0xc0c4c8, .25, 1), .25)]);
  { const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .012, .5), mat(0xe8dcc0, .6)); b.position.y = .02; mkTool('spatula', [b]); }
  { const t = new THREE.Mesh(new THREE.BoxGeometry(.3, .006, .2), new THREE.MeshStandardMaterial({ color: 0xf6f2e6, roughness: .9, transparent: true, opacity: .85 })); t.position.y = .01; mkTool('tissue', [t]); }
  { const t = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .06, 24, 1, true), mat(0xd9c46a, .4)); t.position.y = .06; mkTool('tape', [t]); }
  { const t = new THREE.Mesh(new THREE.BoxGeometry(.4, .01, .3), new THREE.MeshPhysicalMaterial({ transmission: .9, transparent: true, opacity: .3, roughness: 0 })); t.position.y = .02; mkTool('glass', [t]); }
  { const t = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 8), mat(0x9ab8d0, .3)); t.position.y = .08; mkTool('chamber', [t]); }
  { const g = new THREE.Mesh(new THREE.CylinderGeometry(.018, .006, .42, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: .85, transparent: true, opacity: .55 })); g.position.y = .21;
    const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), mat(0xb03a22, .6)); b.scale.y = 1.4; b.position.y = .47; mkTool('dropper', [g, b]); }
  { const g = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .22, 14), mat(0x4a2a12, .15)); g.position.y = .2;
    const c = cyl(.03, .03, .06, mat(0x222222, .7), .34); const n = cyl(.012, .004, .12, mat(0xffffff, .1), .06); mkTool('silver', [n, g, c]); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(.18, .015, 8, 32), brass); r.rotation.x = Math.PI / 2; r.position.y = .35; const h = cyl(.02, .025, .4, mat(0x3a1e10, .4), .35); h.rotation.z = Math.PI / 2; h.position.set(.36, .35, 0); mkTool('lens', [r, h]); }

  /* ---------- state ---------- */
  let rtiA = null, intro = 1, lamp = 0, lampT = 0, workT = 0, workOn = 0, zoomT = 0, zoomOn = 0, zoomPt = new THREE.Vector3(), tool = null, cur = null, down = false;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(STONE_TOP + .02)), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  const camA = new THREE.Vector3(), tgtA = new THREE.Vector3(0, 0, .5);
  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.__PRcap || 2));
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect), tilt = .5;
    const d = papMode ? Math.max(PAPW / 2 * 1.08 / Math.tan(hf), PAPH / 2 * 1.5 * Math.cos(tilt) / Math.tan(vf)) : Math.max(ST.w / 200 * S * 1.12 / Math.tan(hf), ST.h / 200 * S * 1.3 * Math.cos(tilt) / Math.tan(vf));
    camA.set(0, Math.cos(tilt) * d, .5 + Math.sin(tilt) * d); camera.updateProjectionMatrix();
  }
  function reset({ tex, height, theme }) {
    stoneMode();
    if (colTex) colTex.dispose(); if (bumpTex) bumpTex.dispose();
    colTex = new THREE.CanvasTexture(tex); colTex.colorSpace = THREE.SRGBColorSpace; colTex.anisotropy = aniso;
    bumpTex = new THREE.CanvasTexture(height); bumpTex.anisotropy = aniso;
    topMat.map = colTex; topMat.bumpMap = bumpTex; sideMat.map = colTex; topMat.needsUpdate = sideMat.needsUpdate = true;
    const th = theme || {}; topMat.roughness = th.rough ?? .6; sideMat.color.set(th.side ?? 0x9a8a78);
    topMat.emissive.setRGB(0, 0, 0); sideMat.emissive.setRGB(0, 0, 0); topMat.color.setScalar(1);
    rtiA = null; intro = 1; lamp = 0; lampT = 0; workOn = 0; workT = 0; zoomOn = 0; zoomT = 0; setTool(null); resize();
  }
  const refresh = () => { if (colTex) colTex.needsUpdate = true; };
  function setTool(id) { tool = id; Object.entries(tools).forEach(([k, g]) => g.visible = false); }
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (papMode) { const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.03); if (!ray.ray.intersectPlane(pl, hit)) return null; return { u: (hit.x - papG.position.x + PAPW / 2) / PAPW, v: (hit.z + PAPH / 2) / PAPH, wx: hit.x, wz: hit.z, x: 0, y: 0 }; }
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return { x: hit.x / S * 100 + ST.x + ST.w / 2, y: (hit.z) / S * 100 + ST.y + ST.h / 2, wx: hit.x, wz: hit.z };
  }
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  function frame(now, dtMs, st) {
    const dt = Math.min(.05, dtMs / 1000), T = now / 1000;
    intro = Math.max(0, intro - dt / 3.2); const e = ease(1 - intro);
    lampT += ((lamp ? 1 : 0) - lampT) * Math.min(1, dt * 5); workT += ((workOn ? 1 : 0) - workT) * Math.min(1, dt * 4); zoomT += ((zoomOn ? 1 : 0) - zoomT) * Math.min(1, dt * 3);
    const flick = 1 + Math.sin(T * 17) * .01 + Math.sin(T * 5.3) * .015;
    lampLight.intensity = 26 * lampT * flick; lampG.userData.bulb.material.color.setRGB(6 * lampT + .2, 5 * lampT + .15, 3 * lampT + .1);
    lampG.userData.shade.material.emissiveIntensity = .15 + lampT * .9;
    workLight.intensity = 30 * workT; hemi.intensity = .35 + lampT * .15;
    if (rtiA !== null) { workLight.position.set(Math.cos(rtiA) * 2.2, .55, Math.sin(rtiA) * 2.2); workLight.intensity = 46; workLight.angle = .9; lampLight.intensity *= .25; hemi.intensity = .12; } else { workLight.position.set(1.7, 1.3, -1.1); workLight.angle = .55; }
    // camera: from the doorway down to the desk, then optional close-up
    const far = new THREE.Vector3(1.5, 5.5, 9.5), tgtFar = new THREE.Vector3(0, .6, -1);
    const cp = far.clone().lerp(camA, e), tp = tgtFar.clone().lerp(tgtA, e);
    if (zoomT > .001) { const z = ease(zoomT); cp.lerp(new THREE.Vector3(zoomPt.x, STONE_TOP + 1.0, zoomPt.z + .55), z * .82); tp.lerp(zoomPt, z * .9); }
    camera.position.set(cp.x + Math.sin(T * .25) * .03, cp.y + Math.sin(T * .31) * .02, cp.z); camera.lookAt(tp);
    if (papMode) { chamber.visible = humid > .01 || (st && st.chamber); chamber.material.opacity = .12 + humid * .2;
      mists.forEach((q, i) => { q.p += dt * .6; q.m.position.set(Math.sin(q.p + i) * .5, Math.sin(q.p * .7 + i) * .25, Math.cos(q.p * .8 + i * 2) * .5); q.m.material.opacity = humid * .5; });
      glassT += (glassOn - glassT) * Math.min(1, dt * 3); glass.visible = glassT > .01; glass.position.y = .08 + (1 - glassT) * 1.2; glass.material.opacity = .18 * glassT; }
    // tool follows the pointer
    Object.values(tools).forEach(g => g.visible = false);
    const c = st && st.cur;
    if (tool && tools[tool] && c && st.active) {
      const g = tools[tool]; g.visible = true;
      const wx = papMode ? c.wx : (c.x - ST.x - ST.w / 2) / 100 * S, wz = papMode ? c.wz : (c.y - ST.y - ST.h / 2) / 100 * S;
      g.position.set(wx, (papMode ? .04 : STONE_TOP + .03) + (st.down ? 0 : .08), wz);
      g.rotation.set(.35 + (st.down ? Math.sin(T * 30) * .04 : 0), 0, -.55);
      if (tool === 'sponge') g.rotation.set(0, .3, 0);
      if (tool === 'lens') g.rotation.set(0, 0, 0);
    }
    renderer.render(scene, camera);
  }
  resize();
  return { resize, reset, refresh, pick, frame, setTool, setLamp(v) { lamp = v; }, setWork(v) { workOn = v; },
    zoomTo(w) { if (w) { zoomPt.set(w.wx, papMode ? .03 : STONE_TOP, w.wz); zoomOn = 1; } else zoomOn = 0; },
    setPapyrus, setUnroll, stoneMode, setHumid(k) { humid = k; }, setRti(a) { rtiA = a; }, setGlow(v) { topMat.emissive.setRGB(v * .9, v * .32, v * .06); sideMat.emissive.setRGB(v * .7, v * .25, v * .05); }, setWet(v) { topMat.color.setScalar(1 - .38 * v); sideMat.color.multiplyScalar(1); topMat.roughness = .6 - .4 * v; }, setGlass(v) { glassOn = v ? 1 : 0; }, refreshPap() { if (papTex) papTex.needsUpdate = true; }, get papMode() { return papMode; }, get introDone() { return intro <= 0; }, renderer };
}
