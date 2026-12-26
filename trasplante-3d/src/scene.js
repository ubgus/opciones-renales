// Browser side of the 3D pilot. Bundled by build.mjs into the page.
// Expects these from the inline script before it: DATA (src/data.mjs), T (copy),
// and the theme's LANG_JS helpers (readLang, saveLang, htmlLang, paintSite).
// Camera, controls, picking and the render loop: ../../three/viewer.js.

import * as THREE from "three";
import { createViewer, tube, flowDots, v3 } from "../../three/viewer.js";
import { pageUi } from "../../three/page.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const $ = (s) => document.querySelector(s);
const canvas = $("[data-canvas]");
const pauseBtn = $("[data-pause]");
let playing = true, time = 0;
const ui = pageUi({
  canvas, label: "labelOverview", fallbackSvg: ".kt-overview-svg", oldKey: "kt-lang",
  paint: (lang) => { $("[data-pause-label]").textContent = playing ? T[lang].pause : T[lang].resume; },
});

function togglePause() {
  playing = !playing;
  pauseBtn.setAttribute("aria-pressed", String(!playing));
  ui.paint();
}

let flows = [];
const v = createViewer({
  canvas,
  stage: $("[data-stage]"),
  target: [0, 4, 23],
  fit: 31,
  views: {
    start: { az: 70, el: 24 },
    front: { az: 90, el: 4 },
    side: { az: 0, el: 8 },
    top: { az: 90, el: 80 },
  },
  // the "top" tone of each material in ../trasplante/src/materials.mjs
  colors: {
    artery: "#e5847a", vein: "#93a6d4", ureter: "#f2e1b6", kidneyOld: "#d9c3b6", graft: "#cf7e6e",
    bladder: "#efc3b8", bone: "#f2eadb", disc: "#e3e8e6", skin: "#e0ac89", base: "#d0c9be", trim: "#e9e5de", dark: "#7c8687",
  },
  live: () => playing,
  tick: (dt, moving) => {
    if (moving) time += dt;
    for (const f of flows) f.place(time, { still: v.reduced.matches });
  },
  onPick: (part) => { ui.selected = part; ui.paint(); },
  onKey: (e) => { if (e.key === "p" || e.key === "P") { togglePause(); return true; } return false; },
  onLost: ui.showFallback,
});

if (!v) ui.showFallback();
else {
  build();
  pauseBtn.addEventListener("click", () => { togglePause(); v.invalidate(); });
  ui.update();
  v.start();
  window.__kt3d = v;
}

function build() {
  const add = v.add;
  // display stand and back brackets
  const B = DATA.base;
  add(new RoundedBoxGeometry(B.w, B.d, B.h, 3, 1.2), "base", "stand").position.set(B.x + B.w / 2, B.y + B.d / 2, -B.h / 2);
  for (const x of [-12, 12]) add(new THREE.BoxGeometry(3.2, 3.4, 9), "trim", "stand").position.set(x, -DATA.trunk.depth - 1.7, 4.5);

  // posterior wall: an extruded trunk outline, with Fig 1's wall drawing on its front face
  const shape = new THREE.Shape(DATA.wallOutline.map(([x, y]) => new THREE.Vector2(x, y)));
  const slab = new THREE.ExtrudeGeometry(shape, { depth: DATA.trunk.depth, bevelEnabled: false, curveSegments: 1 });
  slab.rotateX(Math.PI / 2);
  add(slab, "skin", "wall");
  const face = new THREE.ShapeGeometry(shape);
  const uv = face.attributes.uv, pos = face.attributes.position;
  const { trunk } = DATA, faceH = trunk.cz + trunk.b - trunk.floor;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + trunk.a) / (2 * trunk.a), (pos.getY(i) - trunk.floor) / faceH);
  face.rotateX(Math.PI / 2);
  face.translate(0, 0.03, 0);
  const faceMat = v.mat("#ffffff", { side: THREE.DoubleSide });
  add(face, faceMat, "wall");
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = v.renderer.capabilities.getMaxAnisotropy();
    faceMat.map = tex;
    faceMat.needsUpdate = true;
    v.invalidate();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DATA.wall.svg);

  // lumbar spine: vertebral bodies and discs
  let z = 19.6;
  for (let i = 0; i < 7; i++) {
    const vb = new THREE.CylinderGeometry(2.15, 2.15, 3.3, 32);
    vb.rotateX(Math.PI / 2);
    add(vb, "bone", "spine").position.set(0, 2.3, z + 1.65);
    z += 3.3;
    if (z < 48) {
      const d = new THREE.CylinderGeometry(1.95, 1.95, 1, 32);
      d.rotateX(Math.PI / 2);
      add(d, "disc", "spine").position.set(0, 2.3, z + 0.5);
      z += 1;
    }
  }

  // vessels and ureters: smooth tubes through Fig 1's routes, rounded at the ends
  const curves = {};
  for (const t of DATA.tubes) curves[t.name] = tube(v, t.pts, t.r, t.mat, t.part);

  // kidneys: a bean (ellipsoid dented at the hilum) and the renal pelvis funnel
  for (const k of DATA.kidneys) {
    const geo = new THREE.SphereGeometry(1, 56, 36);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), zz = p.getZ(i);
      const dent = 0.3 * Math.exp(-((y / 0.42) ** 2)) * Math.max(0, x) ** 2;
      p.setXYZ(i, (x - dent) * k.r, y * k.len / 2, zz * k.r * 0.8);
    }
    geo.computeVertexNormals();
    const a = v3(k.a), h = v3(k.h), w = new THREE.Vector3().crossVectors(h, a);
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(h, a, w).setPosition(v3(k.c)));
    add(geo, k.mat, k.part);
    const dir = v3(k.pelvis.dir), sink = k.r * 0.4, len = k.pelvis.plen + sink;
    const funnel = new THREE.CylinderGeometry(k.r * 0.13, k.r * 0.28, len, 20);
    funnel.translate(0, len / 2, 0);
    funnel.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)));
    funnel.translate(...v3(k.pelvis.p0).addScaledVector(dir, -sink).toArray());
    add(funnel, "ureter", k.part === "newKidney" ? "graftUreter" : "ownUreter");
  }

  // bladder
  const bl = DATA.bladder;
  const bladder = add(new THREE.SphereGeometry(1, 40, 28), "bladder", "bladder");
  bladder.scale.set(bl.r, bl.r, bl.h);
  bladder.position.set(...bl.c);

  // suture rings where the new kidney's vessels join the iliac vessels
  for (const s of DATA.sutures) {
    const ring = add(new THREE.TorusGeometry(s.r + 0.14, 0.09, 6, 24), "dark", null);
    ring.position.copy(v3(s.p));
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(s.n));
  }

  // flow dots: artery in, vein out, urine to the bladder
  flows = DATA.flows.map((f) => flowDots(v, f.legs.map(([name, t0, t1]) => [curves[name], t0, t1]), { color: f.color, r: f.r }));
}
