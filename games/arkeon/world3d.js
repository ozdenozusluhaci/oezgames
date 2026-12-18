// Tarihin İzinde · antique 3D globe (Three.js r170)
import * as THREE from './three.module.min.js';

export function create({ canvas, world, paperImg, sites }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  const CAM_D = 4.4;

  // warm study-room environment for the varnish reflections
  {
    const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
    const g = new THREE.SphereGeometry(8, 24, 12), p = g.attributes.position, col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 8; c.setRGB(.35 + y * .25, .22 + y * .12, .12); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    es.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.2, 3), side: THREE.DoubleSide }));
    win.position.set(-5, 2, 3); win.lookAt(0, 0, 0); es.add(win);
    scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .8; pm.dispose();
  }
  scene.add(new THREE.HemisphereLight(0xffe6c0, 0x2a1a10, .7));
  const key = new THREE.DirectionalLight(0xffd8a8, 2.6); key.position.set(-3, 2.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, .8); rim.position.set(3, 1, -3); scene.add(rim);

  /* ---------- antique map texture ---------- */
  const TW = 4096, TH = 2048;
  const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH;
  const x = tc.getContext('2d');
  const X = lon => (lon + 180) / 360 * TW, Y = lat => (90 - lat) / 180 * TH;
  x.fillStyle = '#c9b184'; x.fillRect(0, 0, TW, TH);
  if (paperImg) { x.globalAlpha = .5; x.globalCompositeOperation = 'multiply'; for (let i = 0; i < TW; i += 1024) for (let j = 0; j < TH; j += 1024) x.drawImage(paperImg, i, j, 1024, 1024); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  const path = ring => {
    x.beginPath();
    for (let i = 0; i < ring.length; i += 2) {
      const lon = ring[i] / 10, lat = ring[i + 1] / 10;
      if (i && Math.abs(lon - ring[i - 2] / 10) > 180) x.moveTo(X(lon), Y(lat)); else if (i) x.lineTo(X(lon), Y(lat)); else x.moveTo(X(lon), Y(lat));
    }
    x.closePath();
  };
  // water lines hugging the coasts (classic engraved-map look)
  x.lineJoin = 'round';
  [[34, 'rgba(120,95,55,.07)'], [22, 'rgba(120,95,55,.09)'], [12, 'rgba(110,85,50,.14)'], [5, 'rgba(95,70,40,.22)']].forEach(([w, c]) => { x.strokeStyle = c; x.lineWidth = w; world.forEach(r => { path(r); x.stroke(); }); });
  x.strokeStyle = '#5a3d1f'; x.lineWidth = 3.2; world.forEach(r => { path(r); x.stroke(); });
  x.fillStyle = '#ecdcb0'; world.forEach(r => { path(r); x.fill(); });
  // land stipple + relief shading
  x.save(); x.beginPath(); world.forEach(r => { path(r); }); x.clip();
  for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(110,80,40,${Math.random() * .12})`; x.fillRect(Math.random() * TW, Math.random() * TH, 2, 2); }
  const g2 = x.createLinearGradient(0, 0, 0, TH); g2.addColorStop(0, 'rgba(255,255,255,.1)'); g2.addColorStop(1, 'rgba(90,60,20,.12)'); x.fillStyle = g2; x.fillRect(0, 0, TW, TH);
  x.restore();
  x.strokeStyle = 'rgba(90,60,30,.28)'; x.lineWidth = 1.2; x.setLineDash([6, 5]); world.forEach(r => { path(r); x.stroke(); }); x.setLineDash([]);
  // graticule
  x.strokeStyle = 'rgba(80,55,25,.28)'; x.lineWidth = 1.4;
  for (let lon = -180; lon <= 180; lon += 15) { x.beginPath(); x.moveTo(X(lon), 0); x.lineTo(X(lon), TH); x.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { x.beginPath(); x.moveTo(0, Y(lat)); x.lineTo(TW, Y(lat)); x.stroke(); }
  x.strokeStyle = 'rgba(140,40,25,.45)'; x.lineWidth = 2.4; x.setLineDash([14, 8]);
  [0, 23.44, -23.44].forEach(lat => { x.beginPath(); x.moveTo(0, Y(lat)); x.lineTo(TW, Y(lat)); x.stroke(); }); x.setLineDash([]);
  // ocean & continent names
  x.fillStyle = 'rgba(80,52,26,.62)'; x.textAlign = 'center';
  const lab = (s, lon, lat, sz, it) => { x.font = `${it ? 'italic ' : ''}600 ${sz}px "Cinzel","Times New Roman",serif`; x.save(); x.translate(X(lon), Y(lat)); x.fillText(s.split('').join(String.fromCharCode(8202)), 0, 0); x.restore(); };
  lab('OCEANVS ATLANTICVS', -38, 28, 46, 1); lab('OCEANVS PACIFICVS', -145, 5, 52, 1); lab('OCEANVS PACIFICVS', 170, 22, 44, 1);
  lab('MARE INDICVM', 75, -18, 46, 1); lab('MARE NOSTRVM', 17, 34.2, 24, 1);
  lab('AFRICA', 20, 8, 56); lab('ASIA', 90, 52, 62); lab('EVROPA', 22, 52, 40); lab('AMERICA', -100, 42, 56); lab('AMERICA', -60, -12, 50);
  // compass rose in the South Atlantic
  { const cx = X(-22), cy = Y(-32), R = 120; x.save(); x.translate(cx, cy);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 4 === 0 ? R : i % 2 ? R * .45 : R * .7;
      x.fillStyle = i % 2 ? 'rgba(90,60,30,.55)' : 'rgba(150,45,25,.6)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - .12) * r * .28, Math.sin(a - .12) * r * .28); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a + .12) * r * .28, Math.sin(a + .12) * r * .28); x.fill(); }
    x.strokeStyle = 'rgba(90,60,30,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, R * .8, 0, 7); x.stroke(); x.font = '700 40px "Cinzel",serif'; x.fillStyle = 'rgba(90,60,30,.8)'; x.fillText('N', 0, -R - 12); x.restore(); }
  // aged edges near the poles
  const pg = x.createLinearGradient(0, 0, 0, TH); pg.addColorStop(0, 'rgba(90,60,25,.45)'); pg.addColorStop(.12, 'rgba(90,60,25,0)'); pg.addColorStop(.88, 'rgba(90,60,25,0)'); pg.addColorStop(1, 'rgba(90,60,25,.45)'); x.fillStyle = pg; x.fillRect(0, 0, TW, TH);

  let texSrc = tc;
  if (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || renderer.capabilities.maxTextureSize < 8192) {
    texSrc = document.createElement('canvas'); texSrc.width = 2048; texSrc.height = 1024; texSrc.getContext('2d').drawImage(tc, 0, 0, 2048, 1024);
  }
  const mapTex = new THREE.CanvasTexture(texSrc); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const globe = new THREE.Group(); scene.add(globe);
  const tilt = new THREE.Group(); tilt.rotation.z = 0; globe.add(tilt);
  const spin = new THREE.Group(); tilt.add(spin);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), new THREE.MeshPhysicalMaterial({ map: mapTex, roughness: .62, clearcoat: .55, clearcoatRoughness: .35 }));
  spin.add(sphere);
  // brass meridian and stand
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a045, metalness: 1, roughness: .32 });
  const mer = new THREE.Mesh(new THREE.TorusGeometry(1.07, .022, 12, 160, Math.PI * 1.25), brass); mer.rotation.z = Math.PI / 2 - Math.PI * .125; tilt.add(mer);
  const pinTop = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 8), brass); pinTop.position.y = 1.07; tilt.add(pinTop);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .5, 20), new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: .5 })); stem.position.y = -1.3; globe.add(stem);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, .08, 40), stem.material); base.position.y = -1.56; globe.add(base);

  // site pins: red wax seal + gold ring
  const toVec = (lat, lon, r = 1) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
  const pins = {};
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xa3261a, roughness: .45 }), goldMat = brass;
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,140,1)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  sites.forEach(s => {
    const grp = new THREE.Group(); const n = toVec(s.lat, s.lon); grp.position.copy(n); grp.lookAt(n.clone().multiplyScalar(2));
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.028, .032, .014, 20), s.soon ? new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: .6 }) : waxMat); seal.rotation.x = Math.PI / 2; grp.add(seal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.034, .005, 8, 32), goldMat); grp.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: s.soon ? .15 : .6 })); halo.scale.set(.16, .16, 1); halo.position.z = .01; grp.add(halo);
    spin.add(grp); pins[s.id] = { grp, halo, n, s };
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .22, color: 0xffc070 }));
  glow.scale.set(3.3, 3.3, 1); glow.position.z = -.6; scene.add(glow);

  /* ---------- interaction ---------- */
  let yaw = -0.6, pitch = .25, vy = 0, vp = 0, drag = null, focus = null, zoom = 0, zt = 0, active = true, lastMove = 0;
  const setYawFor = (lat, lon) => ({ y: -((lon + 90) * Math.PI / 180), p: THREE.MathUtils.clamp(lat * Math.PI / 180 * .85, -.6, .75) });
  canvas.addEventListener('pointerdown', e => { if (!active || focus) return; drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; vy = vp = 0; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return; const now = performance.now(), dt = Math.max(8, now - drag.t), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    const k = 2.6 / Math.max(300, canvas.clientWidth);
    yaw += dx * k; pitch = THREE.MathUtils.clamp(pitch + dy * k, -.7, .85);
    vy = dx * k / dt * 16; vp = dy * k / dt * 16; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = now; lastMove = now;
  });
  const end = e => { if (!drag) return; const m = drag.moved; drag = null; if (m < 8 && api.onTap) api.onTap(e.clientX, e.clientY); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const fitD = 1.25 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / Math.min(1, camera.aspect * 1.05);
    api.baseD = Math.max(CAM_D, fitD);
    camera.updateProjectionMatrix();
  }
  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  function project(id) {
    const p = pins[id]; if (!p) return null;
    p.grp.getWorldPosition(tmp); const n = tmp.clone().normalize(); camDir.copy(camera.position).normalize();
    const facing = n.dot(camDir); tmp.project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + (tmp.x * .5 + .5) * r.width, y: r.top + (-tmp.y * .5 + .5) * r.height, facing };
  }
  // great-circle point with altitude, in screen space (for the plane)
  function flightPoint(a, b, t, alt) {
    const va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon), om = Math.acos(THREE.MathUtils.clamp(va.dot(vb), -1, 1)) || 1e-4;
    const v = va.clone().multiplyScalar(Math.sin((1 - t) * om) / Math.sin(om)).add(vb.clone().multiplyScalar(Math.sin(t * om) / Math.sin(om)));
    v.normalize().multiplyScalar(1 + alt * Math.sin(Math.PI * t));
    spin.updateMatrixWorld(); v.applyMatrix4(spin.matrixWorld);
    const n = v.clone().normalize(), facing = n.dot(camDir.copy(camera.position).normalize());
    v.project(camera); const r = canvas.getBoundingClientRect();
    return { x: r.left + (v.x * .5 + .5) * r.width, y: r.top + (-v.y * .5 + .5) * r.height, facing };
  }
  function lookAt(lat, lon, dur = 1.4) { const tgt = setYawFor(lat, lon); let dy = tgt.y - yaw; dy = ((dy + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; focus = { y0: yaw, p0: pitch, y1: yaw + dy, p1: tgt.p, t: 0, dur }; }
  function frame(now, dtMs) {
    const dt = Math.min(.05, dtMs / 1000), T = now / 1000;
    if (focus) { focus.t = Math.min(1, focus.t + dt / focus.dur); const e = focus.t < .5 ? 2 * focus.t * focus.t : 1 - Math.pow(-2 * focus.t + 2, 2) / 2; yaw = focus.y0 + (focus.y1 - focus.y0) * e; pitch = focus.p0 + (focus.p1 - focus.p0) * e; if (focus.t >= 1) focus = null; }
    else if (!drag) { yaw += vy; pitch = THREE.MathUtils.clamp(pitch + vp, -.7, .85); vy *= .94; vp *= .9; if (performance.now() - lastMove > 5000 && Math.abs(vy) < .0005) yaw += dt * .04; }
    spin.rotation.y = yaw; globe.rotation.x = pitch;
    zoom += (zt - zoom) * Math.min(1, dt * 3.5);
    const d = api.baseD * (1 - zoom * .62);
    camera.position.set(0, .05, d); camera.lookAt(0, 0, 0);
    Object.values(pins).forEach((p, i) => { const k = 1 + Math.sin(T * 3 + i) * .18; p.halo.scale.set(.16 * k, .16 * k, 1); });
    renderer.render(scene, camera);
  }
  const api = { resize, frame, project, flightPoint, lookAt, onTap: null, baseD: CAM_D,
    setZoom(z, now) { zt = z; if (now) zoom = z; }, setActive(a) { active = a; }, get busy() { return !!focus; }, renderer };
  resize();
  return api;
}
