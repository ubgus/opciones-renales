// Browser side of the 3D abdomen. Bundled by build.mjs into the page.
// Expects T (copy) and the theme's LANG_JS helpers (readLang, saveLang,
// htmlLang, paintSite) from the inline script before it. The drain, fill and
// dwell stages and the fluid level come from ../dialisis-peritoneal's model.
//
// The model: a slice of the trunk from the pelvic floor to the lower ribs on a
// display stand. The front of the belly wall is cut away; the cut face on the
// person's right runs through the catheter's tunnel, so its layers (skin, fat,
// muscle, peritoneum) and the two cuffs show. Centimetres, x to the person's
// right, y to the front, z up.

import * as THREE from "three";
import { createViewer, tube, flowDots, v3 } from "../../three/viewer.js";
import { pageUi } from "../../three/page.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as MODEL from "../../dialisis-peritoneal/src/model.mjs";
import {
  TRUNK, CAVITY, WINDOW, FLOOR, DWELL_S, BLADDER, BASIN, RINGS,
  rad, rim, liningZ, fluidPositions, exchangeOf, amberOf,
} from "./shape.mjs";

const $ = (s) => document.querySelector(s);
const canvas = $("[data-canvas]");
const stageCopy = $("[data-stage-copy]");
const pauseBtn = $("[data-pause]");
const pauseLabel = $("[data-pause-label]");
const tourBox = $("[data-tour]");
const tourOpen = $("[data-tour-open]");
const tourCount = $("[data-tour-count]");
const tourBack = $("[data-tour-back]");
const tourNext = $("[data-tour-next]");
const stageButtons = [...document.querySelectorAll("[data-stage-btn]")];
let state = MODEL.createState("drain");

// ---- shape of the trunk ----------------------------------------------------
const LAYERS = [ // outer and inner scale of the outline, outside in
  { part: "skin", mat: "skin", s: [1, 0.975] },
  { part: "fat", mat: "fat", s: [0.975, 0.915] },
  { part: "muscle", mat: "muscle", s: [0.915, 0.855] },
  { part: "peritoneum", mat: "peritoneum", s: [0.855, 0.84] },
];
const ring = (s, n = 96) => Array.from({ length: n }, (_, i) => new THREE.Vector2(...rim((i / n) * Math.PI * 2, s)));
// a point in the cut plane: s along the outline's direction at the cut, z up
const inCut = (s, z) => [...rim(rad(WINDOW[0]), s), z];

// ---- guided tour ------------------------------------------------------------
// Each step names a part (its `Why` line is the sentence shown), a view and a
// stage. `rest`: the stage is shown finished, so nothing moves behind the part.
const TOUR = [
  { part: "exitSite", view: "tunnel", stage: "dwell", rest: true },
  { part: "cuff", view: "tunnel", stage: "dwell", rest: true },
  { part: "coil", view: "tip", stage: "dwell", rest: true },
  { part: "fluid", view: "start", stage: "fill" },
  { part: "peritoneum", view: "lining", stage: "dwell" },
];
let tourAt = -1;

// ---- copy ------------------------------------------------------------------
const ui = pageUi({
  canvas, label: "labelAbdomen", fallbackSvg: ".pd-abdomen-svg", oldKey: "pd-lang",
  paint: (lang) => {
    const copy = T[lang]["copy" + state.stage[0].toUpperCase() + state.stage.slice(1)];
    if (stageCopy.textContent !== copy) stageCopy.textContent = copy;
    for (const b of stageButtons) b.setAttribute("aria-pressed", String(b.dataset.stageBtn === state.stage));
    pauseLabel.textContent = state.playing ? T[lang].pause : T[lang].resume;
    pauseBtn.setAttribute("aria-pressed", String(!state.playing));
    tourBox.hidden = tourAt < 0;
    tourOpen.hidden = tourAt >= 0;
    if (tourAt >= 0) {
      const count = T[lang].tourCount.replace("{n}", tourAt + 1).replace("{total}", TOUR.length);
      if (tourCount.textContent !== count) tourCount.textContent = count;
      tourBack.disabled = tourAt === 0;
      tourNext.textContent = tourAt === TOUR.length - 1 ? T[lang].tourEnd : T[lang].tourNext;
    }
  },
});

// ---- viewer ------------------------------------------------------------------
let scene3d = null; // what syncScene moves: see build()
const v = createViewer({
  canvas,
  stage: $("[data-stage]"),
  target: [0, 0, 11],
  fit: 22.5,
  aspect: 0.95,
  views: {
    start: { az: 62, el: 26 },
    front: { az: 90, el: 6 },
    // square on to the cut face, close to the catheter's tunnel
    tunnel: { az: 116, el: 12, zoom: 3.2, target: inCut(0.95, 8.8) },
    tip: { az: 78, el: 16, zoom: 2.3, target: [3.5, 0, 5.5] },
    lining: { az: 80, el: 30, zoom: 1.35, target: [0, 0, 12] },
    top: { az: 90, el: 72 },
  },
  colors: {
    skin: "#e9b896", fat: "#f6dfae", muscle: "#d4867a", peritoneum: "#f6e4de", floor: "#d99a8d",
    colon: "#dfa58f", small: "#eca896", catheter: "#f2f6f5", cuff: "#eadcc4", transfer: "#cdd8d7", cap: "#8fb0ad",
    bone: "#f2eadb", disc: "#e3e8e6", bladder: "#e9a79b", base: "#d0c9be",
    vessel: "#e5847a", waste: "#475b53", water: "#4f94d0", hem: "#dcb0a4", line: "#dfe8e7",
  },
  // draw frames only while something moves: fluid in Drain and Fill, the exchange in Dwell
  live: () => {
    const s = MODEL.stageView(state);
    return s.playing && (s.flow ? s.progress < 1 : exchangeOf(state) < 1);
  },
  tick: (dt, moving) => {
    if (moving) state = MODEL.advance(state, dt);
    syncScene();
  },
  onPick: (part) => { ui.selected = part; ui.paint(); },
  onKey: (e) => {
    const i = "123".indexOf(e.key);
    if (i >= 0) { go(MODEL.setStage(state, MODEL.STAGES[i])); return true; }
    if (e.key === "p" || e.key === "P") { go(MODEL.togglePause(state)); return true; }
    if (e.key === "r" || e.key === "R") { go(MODEL.replay(state)); return true; }
    return false;
  },
  onLost: ui.showFallback,
});

function go(next) {
  state = next;
  ui.paint();
  if (v) v.invalidate();
}

if (!v) ui.showFallback();
else {
  scene3d = build();
  stageButtons.forEach((b) => b.addEventListener("click", () => go(MODEL.setStage(state, b.dataset.stageBtn))));
  pauseBtn.addEventListener("click", () => go(MODEL.togglePause(state)));
  $("[data-replay]").addEventListener("click", () => go(MODEL.replay(state)));
  tourOpen.addEventListener("click", () => { tour(0); tourNext.focus(); });
  tourBack.addEventListener("click", () => { tour(tourAt - 1); if (tourAt === 0) tourNext.focus(); });
  tourNext.addEventListener("click", () => tour(tourAt + 1));
  $("[data-tour-close]").addEventListener("click", () => tour(-1));
  ui.update();
  v.start();
  window.__pd3d = { v, go, MODEL, get state() { return state; } };
}

// Go to a tour step; past either end closes the tour.
function tour(i) {
  const step = TOUR[i];
  tourAt = step ? i : -1;
  if (step) {
    const next = MODEL.replay(MODEL.setStage(state, step.stage));
    go(step.rest ? { ...next, elapsed: DWELL_S } : next);
  } else {
    ui.paint();
    tourOpen.focus();
  }
  const part = step ? step.part : null;
  if (ui.selected !== part) v.select(part); // select() on the chosen part would clear it
  v.goTo(step ? step.view : "start");
}

const TOP = [new THREE.Color("#c3ebe5"), new THREE.Color("#f3d998")];
const SIDE = [new THREE.Color("#86cfc5"), new THREE.Color("#dca94c")];

// Fluid, flow, exchange, bags and cap follow the stage.
function syncScene() {
  if (!scene3d) return;
  const view = MODEL.stageView(state);
  // with reduced motion each stage is a still, part-way through, as in the flat page
  const still = v.reduced.matches;
  const levels = still ? MODEL.levelsAt(state.stage, MODEL.STATIC_PROGRESS) : view.levels;
  const exchange = exchangeOf(state, still);

  const { fluid } = scene3d;
  if (fluid.userData.level !== levels.abdomen) {
    fluid.userData.level = levels.abdomen;
    fluidPositions(levels.abdomen, fluid.geometry.attributes.position.array);
    fluid.geometry.attributes.position.needsUpdate = true;
    fluid.geometry.computeBoundingSphere();
  }
  const amber = amberOf(state.stage, levels.abdomen, exchange);
  fluid.material[0].color.lerpColors(...SIDE, amber);
  fluid.material[1].color.lerpColors(...TOP, amber);

  // bag, line and flow dots of the open branch; capped only in Dwell
  const flowing = still || view.progress < 1;
  for (const [stage, bag] of Object.entries(scene3d.bags)) {
    const on = state.stage === stage;
    for (const m of bag.meshes) m.visible = on;
    bag.dots.group.visible = on && flowing;
    if (!on) continue;
    bag.fill.scale.z = Math.max(0.01, levels[bag.level]);
    if (flowing) bag.dots.place(state.elapsed, { reverse: stage === "drain", still });
  }
  scene3d.cap.visible = view.capped;

  // Dwell: the bowel turns see-through so the lining behind it shows
  for (const m of scene3d.bowel) {
    const ghost = state.stage === "dwell" && m.userData.part !== ui.selected;
    m.userData.ghost = ghost;
    if (m.material.transparent === ghost) continue;
    m.material.transparent = ghost;
    m.material.opacity = ghost ? 0.3 : 1;
    m.material.needsUpdate = true;
  }
  // waste and water leave the lining one after another and stay in the fluid
  for (const g of scene3d.grains) {
    const t = Math.min(1, Math.max(0, (exchange - g.start) / 0.35));
    g.mesh.visible = t > 0;
    g.mesh.position.lerpVectors(g.from, g.to, 1 - (1 - t) ** 2);
  }
}

function build() {
  const { add } = v;

  // display stand
  add(new RoundedBoxGeometry(40, 30, 5, 3, 1.2), "base", "stand").position.set(0, 0, -2.5);

  // belly wall: each layer an extruded band of the outline, open at the front window
  const t0 = rad(WINDOW[1]), t1 = rad(WINDOW[0] + 360);
  for (const L of LAYERS) {
    const n = 90, outer = [], inner = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      outer.push(new THREE.Vector2(...rim(t, L.s[0])));
      inner.push(new THREE.Vector2(...rim(t, L.s[1])));
    }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...outer, ...inner.reverse()]), { depth: TRUNK.h, bevelEnabled: false, curveSegments: 1 });
    add(geo, L.mat, L.part);
  }
  // pelvic floor
  const floor = new THREE.ExtrudeGeometry(new THREE.Shape(ring(LAYERS[3].s[0])), { depth: FLOOR, bevelEnabled: false });
  add(floor, "floor", "pelvicFloor");

  // lumbar spine, bulging forward from the back wall
  let z = FLOOR;
  const spineTop = TRUNK.h + 0.3; // just proud of the wall, so the two tops do not flicker
  while (z < spineTop - 0.5) {
    const hgt = Math.min(2.6, spineTop - z);
    const vb = new THREE.CylinderGeometry(1.9, 1.9, hgt, 32);
    vb.rotateX(Math.PI / 2);
    add(vb, "bone", "spine").position.set(0, -8.3, z + hgt / 2);
    z += hgt;
    if (z < spineTop - 1) {
      const d = new THREE.CylinderGeometry(1.75, 1.75, 0.8, 32);
      d.rotateX(Math.PI / 2);
      add(d, "disc", "spine").position.set(0, -8.3, z + 0.4);
      z += 0.8;
    }
  }

  // bladder, low at the front, under the fold of the lining
  const bl = add(new THREE.SphereGeometry(1, 36, 24), "bladder", "bladder");
  bl.scale.set(...BLADDER.r);
  bl.position.set(...BLADDER.c);

  // the lining over the pelvic floor and the bladder, with a hem along its cut edge
  const sheetRings = 24, sheet = [];
  for (let r = 0; r <= sheetRings; r++) for (const { p } of BASIN) {
    const x = p[0] * (1 - r / sheetRings), y = p[1] * (1 - r / sheetRings);
    sheet.push(x, y, liningZ(x, y));
  }
  const sheetGeo = ringMesh(new Float32Array(sheet), sheetRings + 1);
  sheetGeo.computeVertexNormals();
  add(sheetGeo, v.mat("peritoneum", { side: THREE.DoubleSide }), "peritoneum");
  const hem = BASIN.filter((b) => b.front > 0).map(({ p }) => [...p, liningZ(...p)]);
  tube(v, hem, 0.13, "hem", "peritoneum");

  // small blood vessels in the lining of the back wall
  const onWall = (deg, z) => [...rim(rad(deg), CAVITY - 0.004), z];
  for (const z0 of [6, 11, 16, 21]) {
    const pts = [];
    for (let d = 192; d <= 348; d += 6) pts.push(onWall(d, z0 + 0.7 * Math.sin(d / 9 + z0)));
    tube(v, pts, 0.1, "vessel", "vessels", { radial: 8 });
  }
  for (const d of [206, 232, 308, 334]) tube(v, [6, 9, 12, 15, 18, 21].map((z1) => onWall(d + 3 * Math.sin(z1), z1)), 0.13, "vessel", "vessels", { radial: 8 });

  // large bowel: a frame round the edge, with haustra
  const colonPts = [
    [9.4, 1.6, 5.4], [10.2, 0, 10], [10.2, -0.6, 16], [9.6, 0, 21.6], [6.6, 2.6, 23.4], [2.4, 4.2, 22.4], [-2.4, 4.2, 22.4],
    [-6.6, 2.6, 23.4], [-9.8, 0, 22.2], [-10.4, -0.8, 16], [-10.4, -0.8, 9.6], [-9, 0.4, 5.4], [-5.4, 1.2, 4.2],
    [-2.4, -1.2, 4.4], [-0.6, -4.6, 3.4], [0, -6, FLOOR + 0.2],
  ];
  const colon = new THREE.CatmullRomCurve3(colonPts.map(v3), false, "centripetal");
  add(bumpyTube(colon, 1.75, 0.14, 2.3), "colon", "colon");
  add(new THREE.SphereGeometry(1.75, 24, 16), "colon", "colon").position.copy(v3(colonPts[0]));
  add(new THREE.SphereGeometry(2.05, 24, 16), "colon", "colon").position.set(9.6, 1.4, 4.6); // caecum

  // small bowel: loops in rows, front and middle of the cavity
  const small = [];
  const rows = [19.2, 16.4, 13.6, 10.8, 8.2];
  rows.forEach((zr, r) => {
    const dir = r % 2 ? -1 : 1;
    for (let i = 0; i <= 4; i++) {
      const x = dir * (-6.4 + 3.2 * i);
      small.push([x, 1.6 + 1.6 * Math.sin(i * 1.7 + r), zr + 0.8 * Math.sin(i * 2.1 + r * 1.3)]);
    }
  });
  const smallCurve = new THREE.CatmullRomCurve3(small.map(v3), false, "centripetal");
  add(new THREE.TubeGeometry(smallCurve, 260, 1.15, 16), "small", "smallBowel");
  for (const p of [small[0], small[small.length - 1]]) add(new THREE.SphereGeometry(1.15, 16, 12), "small", "smallBowel").position.copy(v3(p));

  // catheter: transfer set outside, exit site, tunnel through the wall in the
  // cut plane (two cuffs), into the cavity, down to a coil in the pelvis
  const coilC = [2.6, -2.6, 3.6], coil = [];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI * 0.5 + (i / 28) * Math.PI * 2.4, rr = 1.5 - (i / 28) * 0.7;
    coil.push([coilC[0] + rr * Math.cos(a), coilC[1], coilC[2] + rr * Math.sin(a)]);
  }
  const inside = [inCut(0.86, 11.4), inCut(0.76, 11.2), [6.4, 2.4, 9], [4.8, 0.6, 6.4], [coilC[0] + 0.2, coilC[1] + 0.6, coilC[2] + 1.9], ...coil.slice(1)];
  const tunnel = [inCut(1.0, 7.6), inCut(0.96, 8.5), inCut(0.92, 9.6), inCut(0.885, 10.6), inCut(0.86, 11.4)];
  const outside = [inCut(1.24, 3.4), inCut(1.15, 5), inCut(1.06, 6.8), inCut(1.0, 7.6)];
  const R = 0.34;
  const cath = new THREE.CatmullRomCurve3([...tunnel, ...inside.slice(1)].map(v3), false, "centripetal");
  add(new THREE.TubeGeometry(cath, 300, R, 14), "catheter", "catheter");
  // dark rim so the pale catheter reads against the fluid and the bowel
  const rimMat = new THREE.MeshBasicMaterial({ color: "#6f8787", side: THREE.BackSide });
  v.model.add(new THREE.Mesh(new THREE.TubeGeometry(cath, 300, R + 0.09, 14), rimMat));
  add(new THREE.SphereGeometry(R, 14, 10), "catheter", "coil").position.copy(v3(coil[coil.length - 1]));
  // the coil named on its own
  const coilCurve = new THREE.CatmullRomCurve3(coil.map(v3), false, "centripetal");
  add(new THREE.TubeGeometry(coilCurve, 90, R + 0.02, 14), "catheter", "coil");
  v.model.add(new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 90, R + 0.11, 14), rimMat));
  // cuffs: subcutaneous (in the fat) and deep (in the muscle)
  for (const [s, zc] of [[0.945, 9.0], [0.885, 10.6]]) {
    const p = v3(inCut(s, zc));
    const dir = cath.getTangentAt(nearestT(cath, p));
    const cuff = new THREE.CylinderGeometry(R + 0.28, R + 0.28, 1.1, 18);
    cuff.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)));
    add(cuff, "cuff", "cuff").position.copy(p);
  }
  // exit site: a small ring on the skin
  const exitP = v3(inCut(1.0, 7.6));
  const exitRing = add(new THREE.TorusGeometry(R + 0.22, 0.12, 8, 24), "muscle", "exitSite");
  exitRing.position.copy(exitP);
  exitRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3([...rim(rad(WINDOW[0])), 0]).normalize());
  // transfer set and cap
  const transfer = tube(v, outside, R + 0.06, "transfer", "transferSet");
  const capDir = v3(outside[0]).sub(v3(outside[1])).normalize();
  const capGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.6, 20);
  capGeo.translate(0, 0.6, 0);
  capGeo.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), capDir)));
  const cap = add(capGeo, "cap", "cap");
  cap.position.copy(v3(outside[0]));

  // bag lines: from the end of the transfer set to the fresh bag, hung high, or
  // to the drain bag, low beside the stand. The page shows the open one.
  const bagOf = (part, linePart, linePts, [x, y, z], [film, fluidColor], level, flowColor, pole) => {
    const first = v.model.children.length;
    const line = tube(v, linePts, 0.36, "line", linePart);
    const film3 = add(new RoundedBoxGeometry(3, 1.3, 5, 3, 0.45), new THREE.MeshBasicMaterial({ color: film, transparent: true, opacity: 0.45, depthWrite: false }), part);
    const boxGeo = new THREE.BoxGeometry(2.6, 1, 4.5);
    boxGeo.translate(0, 0, 2.25); // scale from the bottom up
    const fill = add(boxGeo, fluidColor, part);
    film3.renderOrder = 3;
    film3.position.set(x, y, z);
    fill.position.set(x, y, z - 2.25);
    film3.rotation.z = fill.rotation.z = rad(-15);
    if (pole) {
      tube(v, [[19, 3.6, 0], [19, 3.6, z + 3.4], [19.6, 4.5, z + 3.9], [x, y, z + 3.6], [x, y, z + 2.5]], 0.2, "disc", part);
    }
    const meshes = v.model.children.slice(first);
    const dots = flowDots(v, [[line, 1, 0], [transfer, 0, 1], [cath, 0, 1]], { color: flowColor, r: R + 0.08, spacing: 3.2, speed: 4, size: 0.2 });
    return { meshes, fill, dots, level };
  };
  const end = outside[0];
  const bags = {
    fill: bagOf("freshBag", "bagLine", [end, [17.2, 10, 3], [19.6, 8.4, 5.4], [20.4, 6.2, 12], [20.4, 5.6, 22.6]],
      [20.4, 5.6, 25] /* above a full abdomen */, ["#dcecf5", "#7db7dd"], "fresh", "#4f8dbb", true),
    drain: bagOf("drainBag", "bagLine", [end, [17.4, 10.4, 2.4], [20, 10.2, 1.9], [21.2, 9.2, 0.8]],
      [21.3, 9, -1.8], ["#f3ead6", "#d8a94f"], "drain", "#b98a44", false),
  };

  // dialysis fluid: fills the space round the bowel, see-through, with a soft
  // front and an uneven top; reshaped to the level by syncScene
  const fluidGeo = ringMesh(fluidPositions(0.5), RINGS, 1);
  const see = (opacity) => new THREE.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false });
  const fluid = add(fluidGeo, [see(0.36), see(0.5)], "fluid");
  fluid.renderOrder = 2;

  // Dwell's exchange: grains start on the lining and end in the fluid, clear of
  // the bowel and the spine. Fixed sequence, so every visit looks the same.
  for (const m of v.model.children) m.userData.backdrop = m.userData.part === "peritoneum";
  const bowel = v.model.children.filter((m) => m.userData.part === "colon" || m.userData.part === "smallBowel");
  const solid = [...colon.getSpacedPoints(160).map((p) => [p, 2.3]), ...smallCurve.getSpacedPoints(200).map((p) => [p, 1.5])];
  const clear = (p) => Math.hypot(p.x, p.y + 8.3) > 2.3 && solid.every(([q, r]) => q.distanceTo(p) > r);
  const grains = [];
  const waste = new THREE.SphereGeometry(0.26, 12, 8), water = new THREE.SphereGeometry(0.26, 12, 8);
  water.scale(0.85, 0.85, 1.3);
  for (let i = 0; grains.length < 60 && i < 2000; i++) {
    const f = (k) => (i * k) % 1; // evenly spread, not random
    const deg = 192 + 156 * f(0.618034), z1 = FLOOR + 2 + 16.5 * f(0.754878), depth = 0.12 + 0.2 * f(0.56984);
    const from = v3(onWall(deg, z1)), to = v3([...rim(rad(deg), CAVITY - depth), z1 - 0.4]);
    if (!clear(from) || !clear(to)) continue;
    const kind = grains.length % 2 ? "water" : "waste";
    grains.push({ mesh: add(kind === "water" ? water : waste, kind, kind === "water" ? "water" : "waste"), from, to, start: 0.65 * (grains.length / 60) });
  }
  return { fluid, bags, cap, bowel, grains };
}

// A surface through stacked rings of BASIN points. `split`: ring steps below it
// are material 0, the rest material 1.
function ringMesh(positions, rings, split = 0) {
  const N = BASIN.length, idx = [];
  for (let r = 0; r < rings - 1; r++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, a = r * N + i, b = r * N + j;
    idx.push(a, b, a + N, b, b + N, a + N);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(idx);
  if (split) {
    geo.addGroup(0, split * N * 6, 0);
    geo.addGroup(split * N * 6, Infinity, 1);
  }
  return geo;
}

// A tube whose radius swells and narrows along its length, like the colon's haustra.
function bumpyTube(curve, r, amp, wave) {
  const len = curve.getLength(), segs = Math.ceil(len * 5), radial = 18;
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, p = curve.getPointAt(t);
    const rr = r * (1 + amp * Math.cos((t * len * 2 * Math.PI) / wave));
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)));
      pos.push(p.x + n.x * rr, p.y + n.y * rr, p.z + n.z * rr);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function nearestT(curve, p) {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 400; i++) {
    const d = curve.getPointAt(i / 400).distanceToSquared(p);
    if (d < bd) { bd = d; best = i / 400; }
  }
  return best;
}
