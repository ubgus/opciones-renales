// Isometric overnight cycler: a bedroom corner on a display base.
// Units are centimetres; x runs from the headboard to the foot of the bed and
// on to the cycler table, y towards the viewer, z up.

import { builder, k, G, A } from "./iso.mjs";
import { mannequin, LYING } from "./person.mjs";

export const VIEW = { w: 1000, h: 620 };
export const BASE = { x: -112, y: -60, w: 318, d: 122, r: 8 };
const WALL_H = 150;
const TUBE_R = 0.9;
const MAT = 55; // mattress top

export const TABLE = { plan: { x: 116, y: -30, w: 46, d: 40, r: 2.5 }, top: 62 };
export const CYCLER = { plan: { x: 120, y: -24, w: 36, d: 30, r: 3 }, z: 63.2, h: 24 };
export const FRESH = { plan: { x: 128, y: -52, w: 24, d: 7, r: 2.6 }, z: 113.4, h: 34 };
export const DRAIN = { plan: { x: 172, y: -14, w: 28, d: 10, r: 3 }, z: 4.2, h: 34 };
const SHELF = { x: 122, y: -54, w: 36, d: 15, r: 1.5 };
const SHELF_Z = 110;

// fittings, in world coordinates
export const PORTS = {
  patient: [120, 0, 72],              // left face of the cycler
  fresh: [134, -12, CYCLER.z + CYCLER.h], // top of the cycler
  drain: [156, -4, 70],               // right face of the cycler
  freshBag: [140, -45 + 1.6, 116.4],  // bag front, low
  drainBag: [186, -9, DRAIN.z + DRAIN.h + 3.6],
};
export const HUB = [-12, 44, 57.8];

export const P = k.fitProjection(
  [...k.boxCorners(BASE, -14, 0), [BASE.x, BASE.y, WALL_H], [BASE.x + BASE.w, BASE.y, WALL_H], [BASE.x, BASE.y + 60, WALL_H]],
  VIEW.w,
  VIEW.h,
  { pad: 22, azimuth: 60, elevation: 28 },
);

const add = G.add3, sub = G.sub3, mul = G.mul3, unit = G.unit3;

function room(b, morning) {
  const { S, Ln, at } = b;
  const feet = k.corners(BASE, 16).sort((p, q) => k.depthOf([...p, 0], P) - k.depthOf([...q, 0], P));
  let svg = `<path class="iso-halo" d="${k.haloOf(BASE, -14, 14, P)}"/>`;
  for (const [x, y] of feet) svg += b.wrap("base", S(k.cylinder(x, y, 5, -14, 4, P, 24), { tone: "lo" }));
  svg += b.wrap("base", S(k.slabOf(BASE, -10, 4, P, 8, 0.8), { tone: "lo", inner: Ln(k.sideSeam(BASE, -8, P, 8), { tone: "faint" }) }));
  const boards = [];
  for (let y = BASE.y + 12; y < BASE.y + BASE.d - 4; y += 12) boards.push(k.lineOnTop([BASE.x + 2.5, y], [BASE.x + BASE.w - 2.5, y], 0, P));
  svg += b.wrap("floor", S(k.slabOf(BASE, -6, 6, P, 8, 1.2), { tone: "mid", inner: Ln(k.sideSeam(BASE, -3, P, 8), { tone: "faint" }) }));
  svg += b.wrap("floor", Ln(boards.join(""), { tone: "faint" }));
  // a rug beside the bed
  svg += b.wrap("rug", S(k.slabOf({ x: -60, y: 44, w: 110, d: 14, r: 4 }, 0, 0.6, P, 6, 0.2), { tone: "mid", crease: "none" }));
  b.ground(svg, A.slab(BASE, -14, 14, { name: "stand.base" }, 8));

  const wall = { x: BASE.x, y: BASE.y, w: BASE.w, d: 5, r: 0.5 };
  const side = { x: BASE.x, y: BASE.y + 5, w: 5, d: 62, r: 0.5 };
  let w = b.wrap("wall", S(k.slabOf(side, 0, WALL_H, P, 2, 0.6), { tone: "mid" }));
  w += b.wrap("wall", S(k.slabOf(wall, 0, WALL_H, P, 2, 0.6), { tone: "mid" }));
  w += b.wrap("trim", S(k.slabOf({ x: BASE.x, y: BASE.y + 5, w: BASE.w, d: 1.6, r: 0.3 }, 0, 8, P, 2, 0.3), { tone: "mid" }));
  w += b.wrap("trim", S(k.slabOf({ x: BASE.x + 5, y: BASE.y + 6.6, w: 1.6, d: 60.4, r: 0.3 }, 0, 8, P, 2, 0.3), { tone: "mid" }));
  // window on the back wall: frame, glass (night or morning), mullions
  const fy = BASE.y + 5;
  w += b.wrap("frame", S(k.slabOf({ x: -12, y: fy, w: 62, d: 2.4, r: 0.6 }, 86, 46, P, 2, 0.4), { tone: "mid" }));
  const gy = fy + 2.45;
  const pane = (x0, x1, z0, z1) => k.pathOf([[x0, gy, z0], [x1, gy, z0], [x1, gy, z1], [x0, gy, z1]].map(at), true);
  w += `<path class="${morning ? "m-skyDay" : "m-skyNight"}" d="${pane(-9, 47, 89, 129)}"/>`;
  w += b.wrap("frame", Ln(k.segment([19, gy, 89], [19, gy, 129], P) + k.segment([-9, gy, 109], [47, gy, 109], P), { tone: "mid" }));
  const orb = at(morning ? [36, gy, 121] : [34, gy, 121]);
  w += `<circle cx="${orb[0].toFixed(1)}" cy="${orb[1].toFixed(1)}" r="${morning ? 7 : 5.5}" fill="${morning ? "#f6cf83" : "#f5f1dc"}"/>`;
  if (!morning) for (const [x, z] of [[-3, 124], [6, 116], [26, 126], [42, 100], [10, 98]]) {
    const p = at([x, gy, z]);
    w += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r=".9" fill="#ffffff" opacity=".8"/>`;
  }
  b.ground(w, A.slab(wall, 0, WALL_H, { name: "stand.wall" }, 2));
  b.R.solid(A.slab(side, 0, WALL_H, { name: "stand.side", ground: true }, 2));
}

function bed(b) {
  const legs = [[-100, -44], [-100, 44], [104, -44], [104, 44]];
  for (const [x, y] of legs) b.cyl("bed.leg", x, y, 2.6, 0, 30, { mat: "wood", steps: 20 });
  b.box("bed.frame", { x: -103, y: -47, w: 210, d: 94, r: 2 }, 30, 9, { mat: "wood", steps: 3, bevel: 0.6 });
  b.box("bed.mattress", { x: -98, y: -45, w: 200, d: 90, r: 7 }, 39, MAT - 39, { mat: "sheet", steps: 7, bevel: 1 });
  b.box("bed.head", { x: -108, y: -48, w: 5, d: 96, r: 1.6 }, 30, 70, { mat: "wood", steps: 3, bevel: 0.6 });
  b.box("bed.foot", { x: 107, y: -48, w: 4, d: 96, r: 1.4 }, 30, 32, { mat: "wood", steps: 3, bevel: 0.5 });
  b.box("bed.pillow", { x: -96, y: -26, w: 34, d: 52, r: 11 }, MAT, 9.6, { mat: "pillow", steps: 8, bevel: 1 });
}

function blanket(b) {
  // two draped sections, each a convex arch extruded along the bed
  const arch = (half, top, drop = -8) => {
    const pts = [[-half, drop]];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI - (Math.PI * i) / 16;
      pts.push([half * Math.cos(a), Math.max(0, top * Math.sin(a) ** 0.7)]);
    }
    pts.push([half, drop]);
    return pts;
  };
  const F = G.frameOf([0, 0, MAT], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  b.prism("blanket.hips", F, arch(40, 27), -6, 30, { mat: "blanket" });
  b.prism("blanket.legs", F, arch(40, 18), 30, 99, { mat: "blanket" });
}

function tableAndCycler(b, morning) {
  const { plan, top } = TABLE;
  for (const [x, y] of k.corners(plan, 3)) b.cyl("table.leg", x, y, 1.8, 0, top - 3, { mat: "wood", steps: 18 });
  b.box("table.top", plan, top - 3, 3, { mat: "wood", steps: 3, bevel: 0.6 });
  const c = CYCLER;
  for (const [x, y] of k.corners(c.plan, 4)) b.cyl("cycler.foot", x, y, 1.6, top, c.z - top, { mat: "dark", steps: 14 });
  // screen, icons and chamber window drawn in the front face's plane
  const fy = c.plan.y + c.plan.d + 0.02;
  const m = b.planeMatrix([c.plan.x, fy, c.z + c.h], [0.1, 0, 0], [0, 0, -0.1]);
  const icons = `
    <g class="apd-machine-icons">
      <g data-machine-icon="fill" transform="translate(78 84)"><path d="M0-14v18M-7-4l7 8 7-8" fill="none" stroke="#2f716a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12 13h24" stroke="#2f716a" stroke-width="3" stroke-linecap="round"/></g>
      <g data-machine-icon="dwell" transform="translate(118 84)"><rect x="-12" y="-13" width="8" height="26" rx="2.6" fill="#2f716a"/><rect x="4" y="-13" width="8" height="26" rx="2.6" fill="#2f716a"/></g>
      <g data-machine-icon="drain" transform="translate(158 84)"><path d="M0 14V-4M-7 4l7-8 7 8" fill="none" stroke="#2f716a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12-13h24" stroke="#2f716a" stroke-width="3" stroke-linecap="round"/></g>
    </g>`;
  const face = `
    <rect x="30" y="26" width="200" height="120" rx="12" fill="#c9ded5" stroke="#7f978f" stroke-width="2.4"/>
    <rect x="36" y="32" width="188" height="108" rx="9" fill="#dcebe5"/>
    ${morning ? "" : icons}
    <rect x="262" y="26" width="58" height="150" rx="10" fill="#f8f5ee" stroke="#8fa49f" stroke-width="2.4"/>
    <clipPath id="cyc-chamber-${morning ? "m" : "n"}"><rect x="270" y="34" width="42" height="134" rx="6"/></clipPath>
    <g clip-path="url(#cyc-chamber-${morning ? "m" : "n"})"><rect data-fill="chamber" data-top="34" data-h="134" x="270" y="34" width="42" height="134" fill="#69a7d0" opacity=".8"/></g>
    <path d="M270 62h12M270 90h12M270 118h12M270 146h12" stroke="#7f978f" stroke-width="1.6"/>
    <rect x="30" y="172" width="200" height="40" rx="8" fill="#e9e5dc" stroke="#9c9a91" stroke-width="2"/>
    <circle cx="62" cy="192" r="9" fill="${morning ? "#b9c0bc" : "#7fc9a6"}" stroke="#6b7c74" stroke-width="2"/>
    <rect x="100" y="185" width="110" height="14" rx="7" fill="#d4d0c6"/>`;
  b.box("cycler.body", c.plan, c.z, c.h, { mat: "cycler", steps: 4, bevel: 1, extra: `</g><g transform="${m}">${face}` });
  // ports
  const port = (name, at, dir) => {
    const F = G.frameAlong(at, dir);
    b.turned(name, F, [[-3.2, 2.2], [0, 2.2], [0, 1.6], [1.2, 1.6]], { mat: "port" });
  };
  if (!morning) {
    port("port.patient", add(PORTS.patient, [1.2, 0, 0]), [-1, 0, 0]);
    port("port.fresh", add(PORTS.fresh, [0, 0, -1.2]), [0, 0, 1]);
    port("port.drain", add(PORTS.drain, [-1.2, 0, 0]), [1, 0, 0]);
  }
}

function shelfAndBags(b, morning) {
  b.box("shelf.board", SHELF, SHELF_Z, 3.4, { mat: "wood", steps: 2, bevel: 0.4 });
  for (const x of [SHELF.x + 5, SHELF.x + SHELF.w - 7]) {
    b.box("shelf.bracket", { x, y: SHELF.y, w: 2, d: 2.4, r: 0.3 }, SHELF_Z - 14, 14, { mat: "dark", steps: 2 });
  }
  if (morning) return;
  bag(b, "fresh", FRESH);
}

function bag(b, kind, B) {
  const { plan, z, h } = B;
  const shape = b.R.solid(A.slab(plan, z, h, { name: `bag.${kind}` }, 4));
  b.put(`bag.${kind}`, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], `<g data-bag="${kind}" data-plan='${JSON.stringify(plan)}' data-z="${z}" data-h="${h}"></g>`, [shape]);
  const cx = plan.x + plan.w / 2;
  b.box(`bag.${kind}.seal`, { x: plan.x + 0.6, y: plan.y + 0.8, w: plan.w - 1.2, d: plan.d - 1.6, r: 1.6 }, z + h, 2, { mat: "film", steps: 3, bevel: 0.2 });
  if (kind === "fresh") {
    const F = G.frameAlong([cx, plan.y + plan.d, PORTS.freshBag[2]], [0, 1, 0]);
    b.turned("bag.fresh.outlet", F, [[0, 1.6], [PORTS.freshBag[1] - plan.y - plan.d, 1.6]], { mat: "port" });
  } else {
    b.cyl("bag.drain.inlet", cx, plan.y + plan.d / 2, 1.6, z + h + 2, PORTS.drainBag[2] - z - h - 2, { mat: "port", steps: 18 });
  }
}

function drainTray(b, morning) {
  b.box("tray", { x: 168, y: -18, w: 36, d: 18, r: 2 }, 0, 4.2, { mat: "trayMat", steps: 3, bevel: 0.4 });
  if (!morning) bag(b, "drain", DRAIN);
}

function lines(b) {
  const out = {};
  const transfer = [add(LYING.exit, [0, 0, 2.2]), [-12, 24, 80], [-13, 40, 64], [-17, 44, 57.8], HUB];
  b.tube("line.transfer", transfer, TUBE_R, { bend: 4 });
  b.ball("dressing", LYING.exit, 2.2, { mat: "dressing" });
  b.turned("hub", G.frameAlong(HUB, [1, 0, 0]), [[0, 1.8], [1.2, 2.1], [4, 2.1], [5.2, 1.7]], { mat: "port" });
  const hubEnd = add(HUB, [5.2, 0, 0]);
  out.patient = b.tube("line.patient", [hubEnd, [8, 46.4, 57.4], [40, 47.6, 56.4], [92, 47.6, 57], [104, 40, 64.6], [110, 20, 68], [112, 2, 72], PORTS.patient], TUBE_R, { bend: 8 });
  out.fresh = b.tube("line.fresh", [add(PORTS.freshBag, [0, 0.1, 0]), [140, -33, 116.2], [140, -32, 100], [134, -12, 96], PORTS.fresh], TUBE_R, { bend: 5 });
  out.drain = b.tube("line.drain", [PORTS.drain, [166, -4, 70], [186, -9, 62], PORTS.drainBag], TUBE_R, { bend: 6 });
  return out;
}

function cappedSet(b) {
  const transfer = [add(LYING.exit, [0, 0, 2.2]), [-16, 7, 87], [-22, 6, 87]];
  b.tube("line.transfer", transfer, TUBE_R, { bend: 3 });
  b.ball("dressing", LYING.exit, 2.2, { mat: "dressing" });
  b.turned("cap", G.frameAlong([-22, 6, 87], [-1, 0, 0]), [[0, 1.7], [3.4, 1.7], [3.6, 1.3], [5, 1.3]], { mat: "port" });
}

function sceneSvg(mode) {
  const morning = mode === "morning";
  const b = builder(P, `apd-${mode}`);
  room(b, morning);
  bed(b);
  mannequin(b, LYING, { name: "sleeper", mood: morning ? "awake" : "asleep", top: "pyjama", bottom: "pyjama", legs: false });
  blanket(b);
  tableAndCycler(b, morning);
  shelfAndBags(b, morning);
  drainTray(b, morning);
  let routes = null;
  if (morning) cappedSet(b);
  else routes = lines(b);
  const body = b.render();
  const linePaths = routes
    ? Object.entries(routes).map(([name, r]) => `<g data-line="${name}"><path d="${k.pathOf(r.screen)}" fill="none" stroke="none"/></g>`).join("")
    : "";
  const flows = morning ? "" : `<g class="apd-flows" aria-hidden="true"><g class="apd-flow-dots" data-flow="patient"></g><g class="apd-flow-dots" data-flow="fresh"></g><g class="apd-flow-dots" data-flow="drain"></g></g>`;
  return { svg: `<g class="apd-scene apd-${mode}" data-scene="${mode}">${body}${linePaths}${flows}</g>`, R: b.R };
}

export function mainScenes() {
  return ["night", "morning"].map(sceneSvg);
}
