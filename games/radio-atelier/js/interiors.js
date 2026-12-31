// Builds the designed radio interiors from RadioInteriors.json, the same recipe the iOS game
// uses (RadioInterior.swift): boxes, rods and lathed shapes, one merged mesh per group and material.
// Adds a stepped paper cone behind every speaker and slims the basket spokes, so drivers read
// as loudspeakers from the back rather than fans. © Özden Öz Uslu
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);

function finishMaterial(f, key) {
  const color = new THREE.Color().setRGB(f.color[0], f.color[1], f.color[2], THREE.LinearSRGBColorSpace);
  const m = new THREE.MeshStandardMaterial({ color, metalness: f.metallic, roughness: f.roughness });
  if (f.opacity < 1) {
    m.transparent = true; m.opacity = Math.max(0.18, f.opacity); m.side = THREE.DoubleSide; m.depthWrite = false;
  }
  if (key === 'heater') {
    m.userData.heaterColor = color.clone();
    m.color.setRGB(0.13, 0.13, 0.13); m.emissive = new THREE.Color(0, 0, 0); m.emissiveIntensity = 0;
  }
  m.name = 'interior_' + key;
  return m;
}

function rodGeometry(a, b, radius, segments) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A), len = d.length();
  if (len <= 0) return null;
  const g = new THREE.CylinderGeometry(radius, radius, len, Math.max(6, Math.min(32, segments || 12)), 1, false);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  g.applyQuaternion(q);
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return g;
}

function shapeGeometry(s) {
  if (s.kind === 'box') {
    const g = new THREE.BoxGeometry(s.size[0], s.size[1], s.size[2]);
    g.translate(s.position[0], s.position[1], s.position[2]);
    return g;
  }
  if (s.kind === 'rod') return rodGeometry(s.a, s.b, s.radius, s.segments);
  if (s.kind === 'lathe') {
    const pts = s.profile.map((p) => new THREE.Vector2(Math.max(0.00001, p[1]), p[0]));
    const g = new THREE.LatheGeometry(pts, Math.max(6, Math.min(48, s.segments || 24)));
    g.translate(s.position[0], s.position[1], s.position[2]);
    return g;
  }
  return null;
}

function speakerCones(group) {
  const discs = group.shapes.filter((s) => s.kind === 'rod' && s.material === 'paper');
  const extra = [];
  const STEPS = 7, DEPTH = 0.022;
  for (const d of discs) {
    const x = d.a[0], y = d.a[1], front = Math.min(d.a[2], d.b[2]), big = d.radius;
    for (let k = 0; k < STEPS; k++) {
      const t0 = k / STEPS, t1 = (k + 1) / STEPS;
      extra.push({ kind: 'rod', material: 'paper', a: [x, y, front - DEPTH * (1 - t0)], b: [x, y, front - DEPTH * (1 - t1)], radius: big * (0.3 + 0.7 * t1), segments: 28 });
    }
    extra.push({ kind: 'rod', material: 'black', a: [x, y, front - DEPTH - 0.002], b: [x, y, front - DEPTH + 0.002], radius: big * 0.24, segments: 20 });
  }
  const slim = group.shapes.map((s) => (s.kind === 'rod' && s.material === 'agedSteel' ? Object.assign({}, s, { radius: s.radius * 0.6 }) : s));
  return extra.concat(slim);
}

let catalogPromise = null;
export function loadCatalog(url) {
  if (!catalogPromise) catalogPromise = fetch(url).then((r) => { if (!r.ok) throw new Error('recipe ' + r.status); return r.json(); });
  return catalogPromise;
}

/** Returns { groups: {id: THREE.Group}, heaters: Material[] } or throws. Groups are positioned at their pivots. */
export function buildInterior(catalog, radio) {
  const design = catalog.radios.find((r) => r.id === radio.id);
  if (!design) throw new Error('no design');
  const ids = new Set(design.groups.map((g) => g.id));
  const want = new Set(radio.modules.concat(['chassis']));
  if (ids.size !== want.size || [...want].some((x) => !ids.has(x))) throw new Error('groups do not match modules');
  const materials = {};
  const heaters = [];
  const groups = {};
  for (const group of design.groups) {
    const g = new THREE.Group(); g.name = group.id;
    const pivot = new THREE.Vector3(...group.pivot);
    g.position.copy(pivot);
    const shapes = group.id === 'speaker' ? speakerCones(group) : group.shapes;
    const byMat = {};
    for (const s of shapes) (byMat[s.material] = byMat[s.material] || []).push(s);
    for (const key of Object.keys(byMat).sort()) {
      const f = catalog.materials[key];
      if (!f) throw new Error('material ' + key);
      if (!materials[key]) { materials[key] = finishMaterial(f, key); if (key === 'heater') heaters.push(materials[key]); }
      const geos = [];
      for (const s of byMat[key]) {
        const geo = shapeGeometry(s);
        if (!geo) continue;
        geo.translate(-pivot.x, -pivot.y, -pivot.z);
        geos.push(geo.index ? geo.toNonIndexed() : geo);
        geo.dispose && geo.index && geo.dispose();
      }
      if (!geos.length) continue;
      geos.forEach((x) => { ['uv'].forEach((attr) => x.deleteAttribute(attr)); });
      const merged = mergeGeometries(geos, false);
      geos.forEach((x) => x.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, materials[key]);
      mesh.name = group.id + '__interior_' + key;
      if (key === 'glass') mesh.renderOrder = 2;
      g.add(mesh);
    }
    groups[group.id] = g;
  }
  return { groups, heaters };
}

export function setHeaters(heaters, on) {
  for (const m of heaters) {
    const c = m.userData.heaterColor;
    if (on) { m.color.copy(c); m.emissive.copy(c); m.emissiveIntensity = 2.4; }
    else { m.color.setRGB(0.13, 0.13, 0.13); m.emissive.setRGB(0, 0, 0); m.emissiveIntensity = 0; }
  }
}
