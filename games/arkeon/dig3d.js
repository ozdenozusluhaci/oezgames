// Tabula · 3D excavation scene (Three.js r170)
// Logical space is the old 2D board: 600 x 900 units, 100 units = 1 world metre-ish.
import * as THREE from './three.module.min.js';

export function create(opt) {
  const { canvas, DW, DH, ST, soilImg, inTab } = opt;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('webgl2');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x1a120b, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 90);
  const W = DW / 100, H = DH / 100;                       // 6 x 9 world units
  const L2W = (lx, ly) => [lx / 100 - W / 2, ly / 100 - H / 2];

  /* ---------- environment (warm desert sky for reflections) ---------- */
  {
    const pm = new THREE.PMREMGenerator(renderer);
    const es = new THREE.Scene();
    const g = new THREE.SphereGeometry(10, 32, 16);
    const col = [], p = g.attributes.position;
    const top = new THREE.Color(0x8fb4e0), hor = new THREE.Color(0xffe0b0), bot = new THREE.Color(0x5a3a20), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 10;
      if (y > 0) c.copy(hor).lerp(top, Math.pow(y, .6)); else c.copy(hor).lerp(bot, Math.min(1, -y * 3));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    es.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const sunBlob = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 3.6) }));
    sunBlob.position.set(-5, 7, -4); es.add(sunBlob);
    scene.environment = pm.fromScene(es, 0.04).texture;
    scene.environmentIntensity = 0.45;
    pm.dispose();
  }

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x6b4a2a, 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0b4, 3.1);
  sun.position.set(-7, 7.5, -3.5);
  sun.castShadow = true;
  const smap = Math.min(2048, renderer.capabilities.maxTextureSize);
  sun.shadow.mapSize.set(smap, smap);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);

  const lamp = new THREE.PointLight(0xffb866, 0, 16, 1.5);
  scene.add(lamp);
  const lampGlowTex = radialTex([[0, 'rgba(255,230,170,1)'], [.25, 'rgba(255,190,100,.55)'], [1, 'rgba(255,160,60,0)']]);
  const lampSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  lampSprite.scale.set(1.6, 1.6, 1);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 1.6), transparent: true, opacity: 0 }));
  const lampG = new THREE.Group(); lampG.add(lampSprite, lampBulb); scene.add(lampG);

  /* ---------- textures ---------- */
  const soilTex = new THREE.Texture(soilImg);
  soilTex.colorSpace = THREE.SRGBColorSpace;
  soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping;
  soilTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  soilTex.needsUpdate = true;

  /* ---------- soil heightfield ---------- */
  const GW = 150, GH = 225, CELL = DW / GW;                // 4 logical units per cell
  const BASE = -0.04, AMP = 0.9, STONE_TOP = 0.35;
  const MINH = (0.0 - BASE) / AMP + 0.004;
  const THR = (STONE_TOP + 0.012 - BASE) / AMP;          // below this the stone shows
  const hts = new Float32Array(GW * GH), nz = new Float32Array(GW * GH), lock = new Uint8Array(GW * GH);
  const mask = [];                                          // cells over the stone (built in reset)
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) nz[j * GW + i] = fbm(i * .11, j * .11);
  const hData = new Uint16Array(GW * GH);
  const hTex = new THREE.DataTexture(hData, GW, GH, THREE.RedFormat, THREE.HalfFloatType);
  hTex.magFilter = hTex.minFilter = THREE.LinearFilter;
  hTex.wrapS = hTex.wrapT = THREE.ClampToEdgeWrapping;
  let dirty = true;

  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, bumpMap: soilTex, bumpScale: 1.2, roughness: 0.97, metalness: 0, color: 0xd6b894 });
  soilTex.repeat.set(2.2, 3.3);
  soilMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uH: { value: hTex }, uAmp: { value: AMP }, uBase: { value: BASE }, uTx: { value: new THREE.Vector2(1 / GW, 1 / GH) }, uSize: { value: new THREE.Vector2(W, H) } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uH; uniform float uAmp; uniform float uBase; uniform vec2 uTx; uniform vec2 uSize; varying float vH;`)
      .replace('#include <beginnormal_vertex>', `
        vec2 uvH = uv * (1. - uTx) + .5 * uTx;   // land every vertex on a texel centre (no moiré)
        float h0 = texture2D(uH, uvH).r;
        float hl = texture2D(uH, uvH - vec2(uTx.x, 0.)).r, hr = texture2D(uH, uvH + vec2(uTx.x, 0.)).r;
        float hd = texture2D(uH, uvH - vec2(0., uTx.y)).r, hu = texture2D(uH, uvH + vec2(0., uTx.y)).r;
        vec3 objectNormal = normalize(vec3((hl - hr) * uAmp / (2. * uTx.x * uSize.x), (hd - hu) * uAmp / (2. * uTx.y * uSize.y), 1.0));
        vH = h0;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.xy, uBase + h0 * uAmp);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vH;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb *= mix(0.58, 1.0, smoothstep(0.05, 0.75, vH));`);
  };
  const soilGeo = new THREE.PlaneGeometry(W, H, GW - 1, GH - 1);
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.receiveShadow = true;
  soil.frustumCulled = false;
  scene.add(soil);

  const sampleH = (lx, ly) => {
    const x = Math.max(0, Math.min(GW - 1.001, lx / CELL - .5)), y = Math.max(0, Math.min(GH - 1.001, ly / CELL - .5));
    const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * GW + i;
    return (hts[k] * (1 - fx) + hts[k + 1] * fx) * (1 - fy) + (hts[k + GW] * (1 - fx) + hts[k + GW + 1] * fx) * fy;
  };
  const soilY = (lx, ly) => BASE + sampleH(lx, ly) * AMP;

  /* ---------- trench walls, surface, grid strings ---------- */
  const WALL_H = 2.3;
  const wallTex = new THREE.CanvasTexture(strataCanvas(soilImg));
  wallTex.colorSpace = THREE.SRGBColorSpace; wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.anisotropy = soilTex.anisotropy;
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1, color: 0xe8d2b4 });
  const walls = [];
  function wall(len, x, z, ry) {
    const g = new THREE.PlaneGeometry(len, WALL_H + .2, Math.round(len * 10), 26);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getY(i);
      const edge = Math.min(1, (len / 2 - Math.abs(u)) * 3);
      p.setZ(i, (fbm(u * 1.7 + x * 3, v * 2.2 + z) - .5) * .22 * edge - (v + WALL_H / 2) * .03);
    }
    g.computeVertexNormals();
    const tex = wallTex.clone(); tex.repeat.set(len / 4, 1); tex.needsUpdate = true;
    const m = new THREE.Mesh(g, wallMat.clone()); m.material.map = tex;
    m.position.set(x, WALL_H / 2 - .12, z); m.rotation.y = ry;
    m.receiveShadow = true; m.castShadow = true; scene.add(m); walls.push(m);
  }
  wall(W + .2, 0, -H / 2, 0);           // far wall (faces camera)
  wall(W + .2, 0, H / 2, Math.PI);      // near wall
  wall(H + .2, -W / 2, 0, Math.PI / 2); // left
  wall(H + .2, W / 2, 0, -Math.PI / 2); // right
  const sandTex = soilTex.clone(); sandTex.repeat.set(6, 6); sandTex.needsUpdate = true;
  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1, color: 0xfff0dc });
  const R = 30;
  [[0, -H / 2 - R / 2, R * 2 + W, R], [0, H / 2 + R / 2, R * 2 + W, R], [-W / 2 - R / 2, 0, R, H], [W / 2 + R / 2, 0, R, H]].forEach(([x, z, w, d]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sandMat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, WALL_H - .1, z); m.receiveShadow = true; scene.add(m);
  });
  // survey pegs and string line around the trench edge
  const pegMat = new THREE.MeshStandardMaterial({ color: 0x8a6436, roughness: .8 });
  const strMat = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: .6 });
  const corners = [[-W / 2 - .12, -H / 2 - .12], [W / 2 + .12, -H / 2 - .12], [W / 2 + .12, H / 2 + .12], [-W / 2 - .12, H / 2 + .12]];
  corners.forEach(([x, z], i) => {
    const peg = new THREE.Mesh(new THREE.BoxGeometry(.07, .5, .07), pegMat);
    peg.position.set(x, WALL_H + .1, z); peg.castShadow = true; scene.add(peg);
    const [x2, z2] = corners[(i + 1) % 4], len = Math.hypot(x2 - x, z2 - z);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, len, 4), strMat);
    s.position.set((x + x2) / 2, WALL_H + .28, (z + z2) / 2);
    s.lookAt(x2, WALL_H + .28, z2); s.rotateX(Math.PI / 2);
    s.castShadow = true; scene.add(s);
  });

  /* ---------- props: photo scale bar + trowel (real field practice) ---------- */
  const props = new THREE.Group(); scene.add(props);
  const scaleBar = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .06), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf4f1ea : 0x1a1a1a, roughness: .5 }));
    b.position.x = i * .2; b.castShadow = true; scaleBar.add(b);
  }
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 3), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .5 }));
  arrow.rotation.set(-Math.PI / 2, 0, 0); arrow.position.set(.9, .02, -.2); scaleBar.add(arrow);
  props.add(scaleBar);
  const trowel = new THREE.Group();
  {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.17, .5); sh.lineTo(0, .62); sh.lineTo(-.17, .5); sh.lineTo(0, 0);
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 1, roughness: .38 }));
    blade.rotation.x = -Math.PI / 2; blade.castShadow = true; trowel.add(blade);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .16, 8), new THREE.MeshStandardMaterial({ color: 0x777b80, metalness: 1, roughness: .4 }));
    neck.rotation.x = Math.PI / 2; neck.position.set(0, .05, .06); trowel.add(neck);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .42, 12), new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: .55 }));
    handle.rotation.x = Math.PI / 2; handle.position.set(0, .09, .33); handle.castShadow = true; trowel.add(handle);
  }
  props.add(trowel);
  const PROPS = [{ o: scaleBar, lx: 70, ly: 110, r: 60, ry: .08 }, { o: trowel, lx: 480, ly: 800, r: 55, ry: 2.4 }];

  /* ---------- the stone (stacked alpha shells give it real thickness) ---------- */
  const stone = new THREE.Group(); scene.add(stone);
  const [scx, scz] = L2W(ST.x + ST.w / 2, ST.y + ST.h / 2);
  const stoneGeo = new THREE.PlaneGeometry(ST.w / 100, ST.h / 100);
  {
    const uv = stoneGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ST.x / DW + uv.getX(i) * ST.w / DW, 1 - (ST.y + ST.h) / DH + uv.getY(i) * ST.h / DH);
  }
  const topMat = new THREE.MeshStandardMaterial({ roughness: .62, metalness: 0, alphaTest: .5, bumpScale: 2.2 });
  const sideMat = new THREE.MeshStandardMaterial({ roughness: .95, metalness: 0, alphaTest: .5, color: 0x9a8a78 });
  const LAYERS = 16;
  for (let i = 0; i < LAYERS; i++) {
    const m = new THREE.Mesh(stoneGeo, i === LAYERS - 1 ? topMat : sideMat);
    m.rotation.x = -Math.PI / 2; m.position.y = STONE_TOP * (i + 1) / LAYERS;
    m.castShadow = true; m.receiveShadow = i === LAYERS - 1;
    stone.add(m);
  }
  stone.position.set(scx, 0, scz);
  const liftGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, color: 0xffd9a0 }));
  liftGlow.scale.set(11, 11, 1); liftGlow.position.set(scx, .1, scz); scene.add(liftGlow);
  let tabTex = null, bumpTex = null;

  /* ---------- the brush ---------- */
  const brush = new THREE.Group(), brushTilt = new THREE.Group();
  {
    const bristleGeo = new THREE.CylinderGeometry(.006, .009, .46, 4); bristleGeo.translate(0, .23, 0);
    const N = 140, br = new THREE.InstancedMesh(bristleGeo, new THREE.MeshStandardMaterial({ color: 0xd9c49a, roughness: .8 }), N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), cc = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
      const x = Math.cos(a) * rr * .12, z = Math.sin(a) * rr * .04;
      pos.set(x, (1 - rr) * .01, z); e.set(z * 1.5 + (Math.random() - .5) * .08, 0, -x * 1.2 + (Math.random() - .5) * .08);
      q.setFromEuler(e); s.set(1, .92 + Math.random() * .12, 1); m4.compose(pos, q, s); br.setMatrixAt(i, m4);
      br.setColorAt(i, cc.setHSL(.09, .35, .55 + Math.random() * .2));
    }
    br.castShadow = true; brushTilt.add(br);
    const fer = new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .3, 20), new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: .32 }));
    fer.scale.z = .45; fer.position.y = .58; fer.castShadow = true; brushTilt.add(fer);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(.045, .07, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0x9a5f2c, roughness: .45 }));
    hd.position.y = 1.47; hd.castShadow = true; brushTilt.add(hd);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), hd.material); cap.position.y = 2.22; brushTilt.add(cap);
  }
  brushTilt.scale.setScalar(1.45); brush.add(brushTilt); brush.visible = false; scene.add(brush);

  /* ---------- cursor ring ---------- */
  const ring = new THREE.Mesh(new THREE.RingGeometry(.31, .345, 48), new THREE.MeshBasicMaterial({ color: 0xfff2d7, transparent: true, opacity: .45, depthTest: false }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

  /* ---------- dust (soft sprites) and crumbs ---------- */
  const DUST = 520;
  const dPos = new Float32Array(DUST * 3), dA = new Float32Array(DUST), dS = new Float32Array(DUST), dust = [];
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('aA', new THREE.BufferAttribute(dA, 1));
  dGeo.setAttribute('aS', new THREE.BufferAttribute(dS, 1));
  const dMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0xe2c08c) }, uScale: { value: 400 }, uLight: { value: 1 } },
    vertexShader: `attribute float aA; attribute float aS; varying float vA; uniform float uScale;
      void main(){ vA=aA; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=aS*uScale/-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uLight; varying float vA;
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d)*vA; if(a<.004) discard; gl_FragColor=vec4(uColor*uLight,a); }`,
    transparent: true, depthWrite: false
  });
  const dustPts = new THREE.Points(dGeo, dMat); dustPts.frustumCulled = false; scene.add(dustPts);
  for (let i = 0; i < DUST; i++) dust.push({ on: false });

  const MOTES = 70, mPos = new Float32Array(MOTES * 3), mA = new Float32Array(MOTES), mS = new Float32Array(MOTES).fill(.035), motes = [];
  const mGeo = new THREE.BufferGeometry();
  mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  mGeo.setAttribute('aA', new THREE.BufferAttribute(mA, 1));
  mGeo.setAttribute('aS', new THREE.BufferAttribute(mS, 1));
  const mMat = dMat.clone(); mMat.uniforms.uColor.value = new THREE.Color(0xfff1d0); mMat.blending = THREE.AdditiveBlending;
  const motePts = new THREE.Points(mGeo, mMat); motePts.frustumCulled = false; scene.add(motePts);
  for (let i = 0; i < MOTES; i++) motes.push({ x: (Math.random() - .5) * W, y: .6 + Math.random() * 2, z: (Math.random() - .5) * H, p: Math.random() * 6.3, v: .05 + Math.random() * .1 });

  const CR = 180;
  const crumbGeo = new THREE.DodecahedronGeometry(.028, 0);
  const crumbs = new THREE.InstancedMesh(crumbGeo, new THREE.MeshStandardMaterial({ roughness: 1 }), CR);
  crumbs.castShadow = true; crumbs.frustumCulled = false; scene.add(crumbs);
  const cr = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), EU = new THREE.Euler(), C = new THREE.Color();
  for (let i = 0; i < CR; i++) { cr.push({ on: false }); crumbs.setColorAt(i, C.set(0xb88a55)); }
  let crI = 0, dI = 0;

  /* ---------- scorpion (a real hazard on Egyptian digs) ---------- */
  const scorp = new THREE.Group(), legs = [];
  {
    const m = new THREE.MeshStandardMaterial({ color: 0xb8923e, roughness: .45, metalness: .05 }), dk = new THREE.MeshStandardMaterial({ color: 0x5a3e18, roughness: .4 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m); body.scale.set(.075, .035, .13); body.position.y = .04; scorp.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m); head.scale.set(.055, .03, .05); head.position.set(0, .04, .12); scorp.add(head);
    for (let i = 0; i < 6; i++) { const a = i / 5, seg = new THREE.Mesh(new THREE.SphereGeometry(.028 - i * .002, 10, 8), i === 5 ? dk : m);
      seg.position.set(0, .05 + Math.sin(a * Math.PI * .9) * .16, -.12 - Math.sin(a * Math.PI * .55) * .12 + a * a * .12); scorp.add(seg); }
    const sting = new THREE.Mesh(new THREE.ConeGeometry(.012, .05, 8), dk); sting.position.set(0, .18, .02); sting.rotation.x = 2.4; scorp.add(sting);
    [-1, 1].forEach(sd => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .014, .14, 6), m); arm.rotation.set(Math.PI / 2, 0, sd * .6); arm.position.set(sd * .07, .04, .2); scorp.add(arm);
      const claw = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m); claw.scale.set(.025, .018, .045); claw.position.set(sd * .11, .04, .27); scorp.add(claw);
      for (let k = 0; k < 4; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .12, 5), dk); lg.rotation.set(0, 0, sd * 1.1); lg.position.set(sd * .08, .02, .06 - k * .05); scorp.add(lg); legs.push({ lg, sd, k }); } });
  }
  scorp.traverse(o => { if (o.isMesh) o.castShadow = true; }); scorp.visible = false; scene.add(scorp);
  const scRing = new THREE.Mesh(new THREE.RingGeometry(.3, .36, 40), new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: .6, depthTest: false })); scRing.rotation.x = -Math.PI / 2; scRing.renderOrder = 11; scRing.visible = false; scene.add(scRing);
  let sc = null;
  const surfAt = (lx, ly) => Math.max(soilY(lx, ly), inTab(lx, ly) && soilY(lx, ly) < STONE_TOP ? STONE_TOP : -1);
  function spawnScorpion() { const left = Math.random() < .5; sc = { lx: left ? 30 : 570, ly: 300 + Math.random() * 300, tx: 300, ty: 450, st: 'walk', t: 0, a: 0 }; scorp.visible = true; scorp.scale.setScalar(2.6); }
  function scorpionAt() { return sc && sc.st === 'walk' ? { x: sc.lx, y: sc.ly } : null; }
  function scorpionAway(mode) { if (sc) { sc.st = mode; sc.t = 0; } }
  function scorpFrame(dt, T) {
    if (!sc) { scRing.visible = false; return; }
    sc.t += dt;
    if (sc.st === 'walk') {
      const dx = sc.tx - sc.lx, dy = sc.ty - sc.ly, d = Math.hypot(dx, dy);
      if (d < 20) { sc.tx = 80 + Math.random() * 440; sc.ty = 220 + Math.random() * 480; sc.pause = .6 + Math.random() * 1.2; }
      if (sc.pause > 0) sc.pause -= dt; else { const sp = 34 * dt; sc.lx += dx / d * sp; sc.ly += dy / d * sp; sc.a = Math.atan2(dx, dy); }
    } else if (sc.st === 'lift') { if (sc.t > 1.6) { sc = null; scorp.visible = false; return; } }
    else if (sc.st === 'flee') { const tx = sc.lx < 300 ? -20 : 620; sc.lx += (tx - sc.lx) * dt * 1.8; sc.a = tx < 0 ? -Math.PI / 2 : Math.PI / 2; if (sc.t > 1.8) { sc = null; scorp.visible = false; return; } }
    const [x, z] = L2W(sc.lx, sc.ly); let y = surfAt(sc.lx, sc.ly);
    if (sc.st === 'lift') { const u = Math.min(1, sc.t / 1.4); y += u * u * 2.5; scorp.scale.setScalar(2.6 * (1 - u * .5)); }
    scorp.position.set(x, y, z); scorp.rotation.y = sc.a;
    scRing.visible = sc.st === 'walk'; scRing.position.set(x, y + .02, z); const pu = 1 + Math.sin(T * 6) * .15; scRing.scale.set(pu, pu, pu); scRing.material.opacity = .45 + Math.sin(T * 6) * .25;
    const walking = sc.st !== 'lift' && !(sc.pause > 0);
    legs.forEach(({ lg, sd, k }) => { lg.rotation.x = walking ? Math.sin(T * 22 + k * 1.3 + (sd > 0 ? 1.5 : 0)) * .45 : 0; });
  }

  /* ---------- state ---------- */
  let darkMode = false, rake = 0, rakeTarget = 0, rakeA = 0, camBase = new THREE.Vector3(), camTarget = new THREE.Vector3(), bedDone = false;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  let bx = 0, bz = 0, by = 1, bvx = 0, bvz = 0, bShow = 0, lastCur = null;

  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.__PRcap || 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tilt = .38, vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
    const needW = (ST.w / 200) * 1.1, needH = (ST.h / 200) * 1.14;
    const d = Math.max(needW / Math.tan(hf), needH * Math.cos(tilt) / Math.tan(vf));
    camTarget.set(scx, .2, scz - .18);
    camBase.set(scx, .2 + Math.cos(tilt) * d, scz - .18 + Math.sin(tilt) * d);
    camera.position.copy(camBase); camera.lookAt(camTarget);
    camera.updateProjectionMatrix();
    dMat.uniforms.uScale.value = mMat.uniforms.uScale.value = h * renderer.getPixelRatio() * .9;
  }

  function reset({ tab, height, theme }) {
    const th = theme || {}; darkMode = !!th.dark;
    soilMat.color.set(th.soil ?? 0xd6b894); walls.forEach(m => m.material.color.set(th.wall ?? 0xe8d2b4)); sandMat.color.set(th.top ?? 0xfff0dc);
    topMat.roughness = th.rough ?? .62; sideMat.color.set(th.side ?? 0x9a8a78);
    if (tabTex) tabTex.dispose(); if (bumpTex) bumpTex.dispose();
    tabTex = new THREE.CanvasTexture(tab); tabTex.colorSpace = THREE.SRGBColorSpace; tabTex.anisotropy = soilTex.anisotropy;
    bumpTex = new THREE.CanvasTexture(height); bumpTex.anisotropy = soilTex.anisotropy;
    topMat.map = tabTex; topMat.bumpMap = bumpTex; sideMat.map = tabTex; topMat.needsUpdate = sideMat.needsUpdate = true;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, ex = Math.min(i, GW - 1 - i) / GW, ey = Math.min(j, GH - 1 - j) / GH;
      const slump = Math.max(0, .09 - Math.min(ex, ey)) * 3.2;                // soil banked against the walls
      hts[k] = .72 + (nz[k] - .5) * .24 + fbm(i * .035 + 7, j * .035) * .12 + (fbm(i * .32 + 3, j * .32) - .5) * .07 + slump;
    }
    mask.length = 0;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (inTab(i * CELL + CELL / 2, j * CELL + CELL / 2)) mask.push(j * GW + i);
    lock.fill(0);
    PROPS.forEach(p => {
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (Math.hypot(i * CELL - p.lx, j * CELL - p.ly) < p.r) lock[j * GW + i] = 1;
      const [x, z] = L2W(p.lx, p.ly); p.o.position.set(x - (p.o === scaleBar ? .4 : 0), soilY(p.lx, p.ly) + .02, z); p.o.rotation.y = p.ry;
    });
    dirty = true; bedDone = false;
    stone.position.set(scx, 0, scz); stone.rotation.set(0, 0, 0);
    liftGlow.material.opacity = 0; rake = rakeTarget = 0;
    dust.forEach(d => d.on = false); cr.forEach(c => c.on = false); sc = null; scorp.visible = false;
    brush.visible = ring.visible = false; bShow = 0;
    resize();
  }

  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return { x: (hit.x + W / 2) * 100, y: (hit.z + H / 2) * 100 };
  }

  const RAD = 34;
  function stampAt(cx, cy, k, dirx, diry) {
    const rc = RAD * 1.4 / CELL, ci = cx / CELL - .5, cj = cy / CELL - .5;
    const i0 = Math.max(0, Math.floor(ci - rc)), i1 = Math.min(GW - 1, Math.ceil(ci + rc)), j0 = Math.max(0, Math.floor(cj - rc)), j1 = Math.min(GH - 1, Math.ceil(cj + rc));
    let removed = 0; const ringCells = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = j * GW + i; if (lock[c]) continue;
      const dx = (i + .5) * CELL - cx, dy = (j + .5) * CELL - cy, d = Math.hypot(dx, dy);
      if (d < RAD) {
        let f = 1 - d / RAD; f = f * f * (3 - 2 * f);
        const rem = Math.min(hts[c] - MINH, k * f * (.55 + nz[c] * .9));
        if (rem > 0) { hts[c] -= rem; removed += rem; }
      } else if (d < RAD * 1.4 && (dx * dirx + dy * diry) > d * .35) ringCells.push(c);
    }
    if (ringCells.length && removed > 0) { const add = removed * .12 / ringCells.length; for (const c of ringCells) hts[c] += add; }
    dirty = true;
  }
  function carve(x0, y0, x1, y1, n, mult = 1) {
    const dx = x1 - x0, dy = y1 - y0, dl = Math.hypot(dx, dy) || 1;
    for (let i = 1; i <= n; i++) stampAt(x0 + dx * i / n, y0 + dy * i / n, .045 * mult, dx / dl, dy / dl);
  }

  function emit(lx, ly, vx, vy, spd) {
    const [x, z] = L2W(lx, ly), y = Math.max(soilY(lx, ly), inTab(lx, ly) ? STONE_TOP : -1);
    const cnt = 2 + (spd * 2 | 0);
    for (let n = 0; n < cnt; n++) {
      const d = dust[dI = (dI + 1) % DUST];
      Object.assign(d, { on: true, x: x + (Math.random() - .5) * .5, y: y + .03, z: z + (Math.random() - .5) * .5,
        vx: vx * .5 + (Math.random() - .5) * .25, vy: .18 + Math.random() * .45, vz: vy * .5 + (Math.random() - .5) * .25,
        t: 0, max: 1.2 + Math.random() * 1.6, s: .12 + Math.random() * .2, a: .22 + Math.random() * .2 });
    }
    if (Math.random() < .28 + spd * .1) {
      const cc = 1;
      for (let n = 0; n < cc; n++) {
        const i = crI = (crI + 1) % CR, c = cr[i];
        Object.assign(c, { on: true, x: x + (Math.random() - .5) * .3, y: y + .05, z: z + (Math.random() - .5) * .3,
          vx: vx * 1.6 + (Math.random() - .5) * .8, vy: .8 + Math.random() * 1.2, vz: vy * 1.6 + (Math.random() - .5) * .8,
          t: 0, max: 1.4 + Math.random() * 1.2, s: .35 + Math.random() * .7, rx: Math.random() * 6, ry: Math.random() * 6, rest: false });
        crumbs.setColorAt(i, C.setHSL(.075 + Math.random() * .02, .5, .2 + Math.random() * .14));
      }
      crumbs.instanceColor.needsUpdate = true;
    }
  }
  function burst(lx, ly) {
    const [x, z] = L2W(lx, ly);
    for (let n = 0; n < 22; n++) {
      const i = crI = (crI + 1) % CR, c = cr[i];
      Object.assign(c, { on: true, x, y: STONE_TOP + .03, z, vx: (Math.random() - .5) * 2.4, vy: 1 + Math.random() * 1.8, vz: (Math.random() - .5) * 2.4,
        t: 0, max: 3 + Math.random() * 2, s: .4 + Math.random() * .7, rx: Math.random() * 6, ry: Math.random() * 6, rest: false });
      crumbs.setColorAt(i, C.setHSL(.62, .05, .12 + Math.random() * .15));
    }
    crumbs.instanceColor.needsUpdate = true;
    for (let n = 0; n < 30; n++) {
      const d = dust[dI = (dI + 1) % DUST];
      Object.assign(d, { on: true, x: x + (Math.random() - .5) * .3, y: STONE_TOP + .05, z: z + (Math.random() - .5) * .3,
        vx: (Math.random() - .5) * .8, vy: .3 + Math.random() * .6, vz: (Math.random() - .5) * .8, t: 0, max: 1.5 + Math.random(), s: .15 + Math.random() * .25, a: .35 });
    }
  }

  function progress() {
    let n = 0; for (const c of mask) if (hts[c] < THR) n++;
    return mask.length ? n / mask.length : 0;
  }
  function refreshStone() { if (tabTex) tabTex.needsUpdate = true; if (bumpTex) bumpTex.needsUpdate = true; }
  function setRake(on) { rakeTarget = on ? 1 : 0; }
  function setRakeAngle(a) { rakeA = a; }
  function snapshot() { const a = new Uint8Array(hts.length); for (let k = 0; k < a.length; k++) a[k] = Math.max(0, Math.min(255, Math.round(hts[k] * 200))); let b = ''; for (let i = 0; i < a.length; i += 8192) b += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(b); }
  function restore(b64) { const b = atob(b64); if (b.length !== hts.length) return false; for (let k = 0; k < b.length; k++) hts[k] = b.charCodeAt(k) / 200; dirty = true; return true; }
  function muddy() { for (let k = 0; k < hts.length; k++) { if (lock[k]) continue; hts[k] = Math.min(1.1, hts[k] + .14 + nz[k] * .12); } dirty = true; }
  function bed() { if (bedDone) return; bedDone = true; for (const c of mask) hts[c] = MINH; dirty = true; }

  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

  function frame(now, dtMs, s) {
    const dt = Math.min(.05, dtMs / 1000), T = now / 1000;
    // soil fades off the stone once it is uncovered
    if (s.fading && !bedDone) { let any = false; for (const c of mask) if (hts[c] > THR - .06) { hts[c] = Math.max(THR - .06, hts[c] - dt * .5); any = true; } if (any) dirty = true; }
    if (dirty) { for (let i = 0; i < hts.length; i++) { const j = GH - 1 - (i / GW | 0), x = i % GW; hData[j * GW + x] = THREE.DataUtils.toHalfFloat(hts[i]); } hTex.needsUpdate = true; dirty = false; }

    // lighting: day vs. raking lamp
    rake += (rakeTarget - rake) * Math.min(1, dt * 2.2);
    const dk = darkMode ? 1 : rake, day = 1 - dk * .93;
    sun.intensity = 3.1 * day; hemi.intensity = .9 * (1 - dk * .9); scene.environmentIntensity = .45 * (1 - dk * .9);
    const la = rakeA, lr = 3.2;
    lampG.position.set(scx + Math.cos(la) * lr, STONE_TOP + .55 + Math.sin(T * 7) * .005, scz + Math.sin(la) * lr * 1.1);
    lamp.position.copy(lampG.position);
    lamp.intensity = 32 * rake * (1 + Math.sin(T * 13) * .03 + Math.sin(T * 4.1) * .03);
    lampSprite.material.opacity = rake; lampBulb.material.opacity = rake;
    if (darkMode && rake < .5) { lamp.position.set(bx + .3, 2.4, bz + 1.4); lamp.intensity = 34 * (1 + Math.sin(T * 9) * .02); lampSprite.material.opacity = 0; lampBulb.material.opacity = 0; }
    topMat.bumpScale = 2.2 + rake * 2.8; soilMat.bumpScale = 1.2 - rake * .7;
    dMat.uniforms.uLight.value = .35 + day * .65;
    mMat.uniforms.uLight.value = day;

    // lift
    let e = 0;
    if (s.lifting) { if (!bedDone) bed(); e = ease(s.liftT); }
    stone.position.y = e * 1.35; stone.rotation.x = e * .32;
    stone.position.z = scz + e * .4;
    liftGlow.material.opacity = e * .5; liftGlow.position.y = .2 + e * 1.1;
    sun.intensity += e * 1.4;

    // brush follows the pointer
    const cur = s.cur && s.active ? s.cur : null;
    bShow += ((cur ? 1 : 0) - bShow) * Math.min(1, dt * 14);
    if (cur) {
      const [x, z] = L2W(cur.x, cur.y);
      if (lastCur) { bvx = bvx * .8 + (x - bx) / Math.max(dt, .001) * .2; bvz = bvz * .8 + (z - bz) / Math.max(dt, .001) * .2; }
      else { bx = x; bz = z; }
      bx += (x - bx) * Math.min(1, dt * 30); bz += (z - bz) * Math.min(1, dt * 30);
      const surf = Math.max(soilY(cur.x, cur.y), inTab(cur.x, cur.y) && soilY(cur.x, cur.y) < STONE_TOP ? STONE_TOP : -1);
      const ty = surf + (s.down ? -.015 : .16);
      by += (ty - by) * Math.min(1, dt * 18);
      lastCur = cur;
      ring.position.set(x, surf + .02, z);
      ring.material.color.set(s.stress > 65 ? 0xff8c6e : 0xfff2d7);
      ring.material.opacity = (s.down ? .35 : .5) + (s.stress > 65 ? .25 : 0);
    } else { lastCur = null; bvx *= .9; bvz *= .9; }
    brush.visible = bShow > .02; ring.visible = !!cur;
    brush.position.set(bx, by + (1 - bShow) * 1.2, bz);
    const lean = s.down ? 1 : .3, wig = s.down ? Math.sin(T * 38) * .03 * Math.min(1, Math.hypot(bvx, bvz)) : 0;
    brushTilt.rotation.set(.55 - THREE.MathUtils.clamp(bvz * .03, -.2, .2) * lean + wig, 0, -.62 + THREE.MathUtils.clamp(bvx * .03, -.2, .2) * lean);
    brushTilt.children[0].scale.y = s.down ? .9 : 1;

    // dust
    for (let i = 0; i < DUST; i++) {
      const d = dust[i];
      if (!d.on) { dA[i] = 0; continue; }
      d.t += dt; if (d.t > d.max) { d.on = false; dA[i] = 0; continue; }
      d.vx *= 1 - dt * 1.2; d.vz *= 1 - dt * 1.2; d.vy = d.vy * (1 - dt * 1.4) + dt * .05;
      d.x += d.vx * dt + Math.sin(T * 1.3 + i) * dt * .05; d.y += d.vy * dt; d.z += d.vz * dt;
      const u = d.t / d.max;
      dPos[i * 3] = d.x; dPos[i * 3 + 1] = d.y; dPos[i * 3 + 2] = d.z;
      dA[i] = d.a * Math.min(1, u * 8) * (1 - u); dS[i] = d.s * (1 + u * 2.2);
    }
    dGeo.attributes.position.needsUpdate = dGeo.attributes.aA.needsUpdate = dGeo.attributes.aS.needsUpdate = true;
    for (let i = 0; i < MOTES; i++) {
      const m = motes[i]; m.x += m.v * dt; if (m.x > W / 2) m.x = -W / 2;
      mPos[i * 3] = m.x; mPos[i * 3 + 1] = m.y + Math.sin(T * .6 + m.p) * .15; mPos[i * 3 + 2] = m.z + Math.cos(T * .4 + m.p) * .1;
      mA[i] = (.25 + .35 * Math.pow(Math.sin(T * .9 + m.p * 3), 2)) * .5;
    }
    mGeo.attributes.position.needsUpdate = mGeo.attributes.aA.needsUpdate = true;

    // crumbs
    for (let i = 0; i < CR; i++) {
      const c = cr[i];
      if (!c.on) { M4.makeScale(0, 0, 0); crumbs.setMatrixAt(i, M4); continue; }
      c.t += dt; if (c.t > c.max) { c.on = false; M4.makeScale(0, 0, 0); crumbs.setMatrixAt(i, M4); continue; }
      const lx = (c.x + W / 2) * 100, ly = (c.z + H / 2) * 100;
      const floor = Math.max(soilY(lx, ly), inTab(lx, ly) && !s.lifting ? STONE_TOP : -1) + .02 * c.s;
      if (!c.rest) {
        c.vy -= 7 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.vx * dt * 6; c.ry += c.vz * dt * 6;
        c.x = THREE.MathUtils.clamp(c.x, -W / 2 + .05, W / 2 - .05); c.z = THREE.MathUtils.clamp(c.z, -H / 2 + .05, H / 2 - .05);
        if (c.y < floor) { c.y = floor; if (Math.abs(c.vy) < .8) { c.rest = true; } else { c.vy *= -.28; c.vx *= .5; c.vz *= .5; } }
      } else c.y = Math.max(c.y - dt * .02, floor - .05);
      const fade = Math.min(1, (c.max - c.t) * 2);
      Q.setFromEuler(EU.set(c.rx, c.ry, 0)); SC.setScalar(c.s * fade); V.set(c.x, c.y, c.z);
      M4.compose(V, Q, SC); crumbs.setMatrixAt(i, M4);
    }
    crumbs.instanceMatrix.needsUpdate = true;

    scorpFrame(dt, T);
    // camera: slow breathing sway + shake
    const sh = s.shake > 0 ? .06 : (s.stress > 75 && s.down ? .012 : 0);
    camera.position.set(
      camBase.x + Math.sin(T * .23) * .12 + (Math.random() - .5) * sh,
      camBase.y + Math.sin(T * .31) * .06 - e * 1.2 + (Math.random() - .5) * sh,
      camBase.z + Math.cos(T * .19) * .08 + (Math.random() - .5) * sh);
    camera.lookAt(camTarget.x, camTarget.y + e * .6, camTarget.z + e * .2);

    renderer.render(scene, camera);
  }

  resize();
  return { snapshot, restore, reset, resize, pick, carve, emit, burst, progress, refreshStone, setRake, setRakeAngle, bed, frame, renderer, spawnScorpion, scorpionAt, scorpionAway, muddy };
}

/* ---------------- helpers ---------------- */
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
function fbm(x, y) { let a = 0, s = .5, f = 1; for (let o = 0; o < 4; o++) { a += vnoise(x * f, y * f) * s; f *= 2.03; s *= .5; } return a / .9375; }
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// stratigraphy: the trench walls show real soil layers
function strataCanvas(soilImg) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const bands = [[0, '#f0d7a8'], [.14, '#d9a868'], [.3, '#b27a45'], [.43, '#e6c490'], [.52, '#8f6038'], [.6, '#c89560'], [.76, '#7a5232'], [.88, '#5e3e26'], [1, '#5e3e26']];
  for (let i = 0; i < bands.length - 1; i++) {
    const y0 = bands[i][0] * 512, y1 = bands[i + 1][0] * 512;
    x.fillStyle = bands[i][1]; x.beginPath(); x.moveTo(0, y0);
    for (let k = 0; k <= 32; k++) x.lineTo(k * 32, y0 + (i ? (vnoise(k * .4, i * 3) - .5) * 18 : 0));
    x.lineTo(1024, y1 + 20); x.lineTo(0, y1 + 20); x.closePath(); x.fill();
  }
  x.globalCompositeOperation = 'multiply'; x.globalAlpha = .85;
  for (let k = 0; k < 3; k++) x.drawImage(soilImg, k * 340, 0, 360, 512);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  for (let i = 0; i < 380; i++) {
    const px = Math.random() * 1024, py = 230 + Math.random() * 90, r = 1 + Math.random() * 4;
    x.fillStyle = `rgba(${90 + Math.random() * 60 | 0},${80 + Math.random() * 40 | 0},${70 + Math.random() * 30 | 0},.8)`;
    x.beginPath(); x.ellipse(px, py, r * 1.3, r, Math.random() * 3, 0, 7); x.fill();
  }
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,240,210,.15)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  return c;
}
