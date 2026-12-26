// Browser side of "what your kidneys do". Bundled by build.mjs into the page.
// Expects from the inline script before it: DATA ({ face: svg }), T (copy) and
// the theme's LANG_JS helpers. Camera, picking and render loop: ../../three/viewer.js.
//
// The model: a kidney cut lengthwise, seen from the front (the person's right
// kidney, so its hilum points to the viewer's right), and beside it one of its
// filters, hugely magnified, with its tubule. Centimetres; x to the person's
// right, y to the front, z up.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createViewer, tube, flowDots, v3 } from "../../three/viewer.js";
import { pageUi } from "../../three/page.js";
import { beanLocal, beanOutline } from "../../dano-renal/src/bean.mjs";

const $ = (s) => document.querySelector(s);
const canvas = $("[data-canvas]");
const pauseBtn = $("[data-pause]");
const stepButtons = [...document.querySelectorAll("[data-step-btn]")];

// step -> view
const STEPS = { blood: "kidney", filter: "filter", back: "tubule", urine: "kidney" };
let step = "blood", playing = true, time = 0;

const ui = pageUi({
  canvas, label: "labelModel", fallbackSvg: ".kd-kidney-svg",
  paint: (lang) => {
    const copy = T[lang]["copy_" + step];
    if ($("[data-stage-copy]").textContent !== copy) $("[data-stage-copy]").textContent = copy;
    for (const b of stepButtons) b.setAttribute("aria-pressed", String(b.dataset.stepBtn === step));
    $("[data-pause-label]").textContent = playing ? T[lang].pause : T[lang].resume;
    pauseBtn.setAttribute("aria-pressed", String(!playing));
  },
});

const KID = { x: 9.5, y: 1.5, z: 13.4 };  // centre of the cut face
const CAP = [-10, 0, 17.4], CAP_R = 4.2;  // the filter's capsule
// a point of the cut-face drawing (230 x 132 box, hilum at the top) in the world
const onFace = (px, py, lift = 0.06) => [KID.x - (64 - py) / 10, KID.y + lift, KID.z + (px - 115) / 10];

let flows = {};
const v = createViewer({
  canvas,
  stage: $("[data-stage]"),
  target: [0, 0, 9.8],
  fit: 17.6,
  aspect: 0.8,
  views: {
    start: { az: 80, el: 16 },
    kidney: { az: 84, el: 10, zoom: 1.35, target: [6.5, 0, 12.4] },
    filter: { az: 86, el: 10, zoom: 2.5, target: [-10, 0, 17.2] },
    tubule: { az: 88, el: 8, zoom: 2.2, target: [-10, 0, 7.6] },
  },
  colors: {
    kidney: "#c46a55", artery: "#e5847a", vein: "#93a6d4", ureter: "#f2e1b6", bladder: "#efc3b8",
    small: "#bfa3c6", // between artery and vein: filtered, not yet on its way out
    tubule: "#efcfae", base: "#d0c9be", trim: "#e9e5de", metal: "#c9d2d3", dark: "#7c8687",
  },
  live: () => playing,
  tick: (dt, moving) => {
    if (moving) time += dt;
    for (const [name, list] of Object.entries(flows)) for (const f of list) {
      f.group.visible = name === step;
      if (name === step) f.place(time, { still: v.reduced.matches });
    }
  },
  onPick: (part) => { ui.selected = part; ui.paint(); },
  onKey: (e) => {
    const i = "1234".indexOf(e.key);
    if (i >= 0) { goStep(Object.keys(STEPS)[i]); return true; }
    if (e.key === "p" || e.key === "P") { togglePause(); return true; }
    return false;
  },
  onLost: ui.showFallback,
});

function togglePause() { playing = !playing; ui.paint(); v.invalidate(); }
function goStep(name) {
  step = name;
  ui.paint();
  v.goTo(STEPS[name]);
}

if (!v) ui.showFallback();
else {
  build();
  pauseBtn.addEventListener("click", togglePause);
  stepButtons.forEach((b) => b.addEventListener("click", () => goStep(b.dataset.stepBtn)));
  ui.update();
  v.start();
  window.__fr3d = { v, goStep };
}

function build() {
  const { add } = v;
  add(new RoundedBoxGeometry(44, 17, 4, 3, 1.2), "base", "stand").position.set(0, 0, -2);

  // ---- cut kidney: the back half of the bean, closed by the drawn cut face
  const S = 60, F = 30, pos = [], idx = [];
  for (let i = 0; i <= S; i++) for (let j = 0; j <= F; j++) {
    const [X, Y, Z] = beanLocal(Math.max(-0.9999, Math.min(0.9999, -1 + (2 * i) / S)), Math.PI + (Math.PI * j) / F);
    pos.push(KID.x - Y, KID.y + Z, KID.z + X);
  }
  for (let i = 0; i < S; i++) for (let j = 0; j < F; j++) {
    const a = i * (F + 1) + j, b = a + F + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const back = new THREE.BufferGeometry();
  back.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  back.setIndex(idx);
  back.computeVertexNormals();
  add(back, v.mat("kidney", { side: THREE.DoubleSide }), "cutKidney");

  const outline = Array.from({ length: 160 }, (_, i) => {
    const [X, Y] = beanOutline((i / 160) * Math.PI * 2);
    return new THREE.Vector2(X, Y); // X along the length, Y towards the hilum
  });
  const face = new THREE.ShapeGeometry(new THREE.Shape(outline));
  const fp = face.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const X = fp.getX(i), Y = fp.getY(i);
    face.attributes.uv.setXY(i, (115 + 10 * X) / 230, 1 - (64 - 10 * Y) / 132);
    fp.setXYZ(i, KID.x - Y, KID.y + 0.01, KID.z + X);
  }
  face.computeVertexNormals();
  const faceMat = new THREE.MeshBasicMaterial({ color: "#c46a55", side: THREE.DoubleSide });
  add(face, faceMat, "cutKidney");
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    faceMat.map = new THREE.CanvasTexture(c);
    faceMat.map.colorSpace = THREE.SRGBColorSpace;
    faceMat.map.anisotropy = v.renderer.capabilities.getMaxAnisotropy();
    faceMat.color.set("#ffffff");
    faceMat.needsUpdate = true;
    v.invalidate();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DATA.face);
  // the mount, under the lower pole and behind the kidney
  add(new THREE.BoxGeometry(3, 1.2, 9), "trim", "stand").position.set(KID.x + 1, KID.y - 4, 4.5);

  // artery and vein at the hilum; the ureter leaves lower and runs to the bladder
  const hx = KID.x - 3, y = KID.y - 1;
  const artery = tube(v, [[hx - 5.5, y, KID.z + 3.6], [hx - 3, y, KID.z + 3], [hx, y, KID.z + 1.7], [hx + 2, y, KID.z + 1.4]], 0.6, "artery", "artery");
  const vein = tube(v, [[hx + 2, y, KID.z + 0.2], [hx, y, KID.z + 0.3], [hx - 3, y, KID.z + 1.2], [hx - 5.5, y, KID.z + 1.7]], 0.7, "vein", "vein");
  const ureter = tube(v, [[hx + 1.4, y + 0.6, KID.z - 0.6], [hx - 0.6, y + 0.6, KID.z - 1.4], [hx - 1.9, y + 0.4, KID.z - 4], [hx - 2.6, y, KID.z - 7.4], [hx - 4.6, y, 4.4]], 0.42, "ureter", "ureter");
  const bladder = add(new THREE.SphereGeometry(1, 36, 24), "bladder", "bladder");
  bladder.scale.set(2.6, 2.2, 2.1);
  bladder.position.set(hx - 5.6, y, 2.6);

  // ---- one filter, magnified: capsule, knot of tiny vessels, tubule
  const C = v3(CAP);
  const capsule = add(new THREE.SphereGeometry(CAP_R, 40, 28), new THREE.MeshBasicMaterial({ color: "#efcfae", transparent: true, opacity: 0.32, depthWrite: false }), "capsule");
  capsule.position.copy(C);
  capsule.renderOrder = 2;
  add(new THREE.CylinderGeometry(0.35, 0.35, CAP[2] - CAP_R, 16).rotateX(Math.PI / 2), "metal", "stand").position.set(CAP[0], -3.4, (CAP[2] - CAP_R) / 2 + 0.6);

  const knot = [];
  for (let i = 0; i <= 90; i++) {
    // a ball of loops: down one side and up again, in and out at the top
    const u = i / 90, a = 2 * Math.PI * 5.5 * u, h = Math.cos(2 * Math.PI * u), rr = 2.5 * Math.sqrt(1 - h * h) * (0.86 + 0.14 * Math.sin(9 * a / 5.5));
    knot.push([CAP[0] + rr * Math.cos(a), CAP[1] + rr * Math.sin(a), CAP[2] + 2.5 * h]);
  }
  const inlet = tube(v, [[-3.4, 0, 23.4], [-6.4, 0, 23], [-9.2, 0, 21.8], knot[0]], 0.62, "artery", "filterVessels");
  const ball = tube(v, knot, 0.4, "artery", "filterVessels", { radial: 12 });
  // the same blood then runs beside the tubule, ready to take water back
  const small = tube(v, [knot[90], [-11, 0, 21.8], [-14.6, 0, 21], [-16.4, 0, 17], [-16, 0.3, 11.4], [-13.6, 0.3, 9.4], [-10.6, 0.3, 9.2], [-7.8, 0.3, 9.2], [-6.9, -1.7, 8.4], [-7.2, -1.7, 6.8], [-8.4, 0.3, 6], [-12, 0.3, 6], [-13.4, -1.7, 5.6], [-16.6, -1.7, 4.2], [-17.4, -1.7, 0.4]], 0.45, "small", "smallVessel");
  const tubule = tube(v, [[-10, 0, 13.6], [-10, 0, 12.4], [-8.2, 0.3, 11.1], [-5.6, 0.3, 10.4], [-5, 0.3, 9], [-6.2, 0.3, 7.7], [-10, 0.3, 7.6], [-13.6, 0.3, 7.5], [-14.8, 0.3, 6], [-13.4, 0.3, 4.5], [-10, 0.3, 4.4], [-6.4, 0.3, 4.3], [-4.8, 0.3, 3], [-4.6, 0.3, 0.4]], 0.72, "tubule", "tubule");

  // where the filter comes from: a spot in the kidney's outer layer, and two thin lines
  const spot = v3(onFace(203, 40, 0.1));
  const mark = add(new THREE.TorusGeometry(0.55, 0.12, 8, 28).rotateX(Math.PI / 2), "dark", null);
  mark.position.copy(spot);
  for (const dz of [1, -1]) {
    const line = new THREE.LineCurve3(spot.clone().add(new THREE.Vector3(-0.2, 0, 0.55 * dz)), C.clone().add(new THREE.Vector3(CAP_R * 0.42, 2.2, CAP_R * 0.9 * dz)));
    v.model.add(new THREE.Mesh(new THREE.TubeGeometry(line, 1, 0.05, 6), v.mat("dark")));
  }

  // ---- flow: one set of dots per step
  const path = (pts) => new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal");
  const faceY = (pts) => path(pts.map(([px, py]) => onFace(px, py)));
  const RED = "#c0453f", BLUE = "#4a63a1", WASTE = "#475b53", WATER = "#4f94d0", URINE = "#c99a22";
  const dots = (legs, color, r = 0.05, o = {}) => flowDots(v, legs, { color, r, spacing: 2.6, speed: 3, size: 0.24, ...o });
  const near = (c, x, z) => { // the place on a curve closest to (x, z), front side
    let best = 0, bd = Infinity;
    for (let i = 0; i <= 400; i++) { const p = c.getPointAt(i / 400), d = Math.hypot(p.x - x, p.z - z) + (p.y < -1 ? 9 : 0); if (d < bd) { bd = d; best = i / 400; } }
    return best;
  };
  // drops pressed out of the knot, gathering at the mouth of the tubule
  const drops = [[-0.7, 0.5], [0.8, 0.9], [0.2, -0.2], [-0.9, -0.7], [0.9, -0.5]].map(([dx, dz], i) => dots([
    [path([[CAP[0] + dx * 2.6, 2.4, CAP[2] + dz * 2.4], [CAP[0] + dx * 3.6, 3.1, CAP[2] + dz * 2.6 - 0.6], [CAP[0] + dx * 2.2, 2.4, CAP[2] - 3], [CAP[0], 0.7, 13.8]]), 0, 1],
    [tubule, 0, 0.12],
  ], i % 2 ? WASTE : WATER, 0.1, { spacing: 3.4, speed: 1.8, size: 0.17 }));
  const cross = (x, zt, zv) => dots([
    [tubule, 0, near(tubule, x, zt)],
    [path([[x, 1.1, zt], [x, 1.2, (zt + zv) / 2], [x, 0.85, zv]]), 0, 1],
    [small, near(small, x, zv), near(small, x, zv) + 0.1],
  ], WATER, 0.74, { spacing: 2.4, speed: 2.4, size: 0.18 });
  flows = {
    blood: [
      dots([[artery, 0, 0.8], [faceY([[125, 40], [150, 41], [178, 38], [203, 55], [203, 70]]), 0, 1]], RED, 0.6),
      dots([[artery, 0, 0.8], [faceY([[105, 40], [80, 41], [52, 38], [27, 55], [27, 70]]), 0, 1]], RED, 0.6),
      dots([[faceY([[64, 98], [68, 70], [74, 50], [90, 40], [108, 37]]), 0, 1], [vein, 0.2, 1]], BLUE, 0.7),
      dots([[faceY([[166, 98], [162, 70], [156, 50], [140, 40], [120, 37]]), 0, 1], [vein, 0.2, 1]], BLUE, 0.7),
    ],
    filter: [dots([[inlet, 0, 1], [ball, 0, 1], [small, 0, 0.3]], RED, 0.42, { size: 0.2 }), ...drops],
    back: [cross(-11.6, 7.6, 9.3), cross(-9.6, 7.6, 9.2), cross(-10.8, 4.4, 6), dots([[tubule, 0, 1]], WASTE, 0.74, { spacing: 3.6, speed: 2.4, size: 0.18 })],
    urine: [
      dots([[faceY([[67, 55], [90, 52], [114, 46], [112, 34]]), 0, 1], [ureter, 0.15, 1]], URINE, 0.42),
      dots([[faceY([[163, 55], [140, 52], [116, 46], [112, 34]]), 0, 1], [ureter, 0.15, 1]], URINE, 0.42),
    ],
  };
}
