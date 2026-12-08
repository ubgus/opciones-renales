// Isometric twin-bag exchange: a corner of a room on a display base.
// World units are centimetres; x runs from the chair towards the pole, y
// towards the viewer, z up. The person faces +x.

import { builder, k, G, A } from "./iso.mjs";
import { mannequin, SEATED, WALKING } from "./person.mjs";

export const VIEW = { w: 1000, h: 640 };
export const BASE = { x: -16, y: -46, w: 200, d: 106, r: 8 };
const WALL_H = 140;
const POLE = [158, -20];
const TUBE_R = 0.9;

export const FRESH = { plan: { x: 125, y: -23.5, w: 22, d: 6, r: 2.6 }, z: 136, h: 38 };
export const DRAIN = { plan: { x: 126, y: 12, w: 24, d: 7, r: 2.6 }, z: 22.4, h: 28 };
const freshOut = [136, -20.5, 130];
const drainIn = [138, 15.5, 56];
const Y = [113, 5, 74];
const CONNECTOR = { from: [51.5, 2, 63], to: [56.5, 2, 63] };

export const P = k.fitProjection(
  [...k.boxCorners(BASE, -14, 0), [BASE.x, BASE.y, WALL_H], [BASE.x + BASE.w, BASE.y, WALL_H], [POLE[0], POLE[1], 194]],
  VIEW.w,
  VIEW.h,
  { pad: 26, azimuth: 60, elevation: 28 },
);

const f1 = (v) => Number(v.toFixed(1));
const add = G.add3, sub = G.sub3, mul = G.mul3, unit = G.unit3;

function room(b) {
  const { S, Ln, at } = b;
  // display base on low feet, with a floor of boards on top
  const feet = k.corners(BASE, 16).sort((p, q) => k.depthOf([...p, 0], P) - k.depthOf([...q, 0], P));
  let svg = `<path class="iso-halo" d="${k.haloOf(BASE, -14, 14, P)}"/>`;
  for (const [x, y] of feet) svg += b.wrap("base", S(k.cylinder(x, y, 5, -14, 4, P, 24), { tone: "lo" }));
  svg += b.wrap("base", S(k.slabOf(BASE, -10, 4, P, 8, 0.8), { tone: "lo", inner: Ln(k.sideSeam(BASE, -8, P, 8), { tone: "faint" }) }));
  const floor = k.insetPlan(BASE, 0);
  const boards = [];
  for (let y = BASE.y + 12; y < BASE.y + BASE.d - 4; y += 12) boards.push(k.lineOnTop([BASE.x + 2.5, y], [BASE.x + BASE.w - 2.5, y], 0, P));
  svg += b.wrap("floor", S(k.slabOf(floor, -6, 6, P, 8, 1.2), { tone: "mid", inner: Ln(k.sideSeam(floor, -3, P, 8), { tone: "faint" }) }));
  svg += b.wrap("floor", Ln(boards.join(""), { tone: "faint" }));
  b.ground(svg, A.slab(BASE, -14, 14, { name: "stand.base" }, 8));

  // back wall with a skirting board and a framed picture
  const wall = { x: BASE.x, y: BASE.y, w: BASE.w, d: 5, r: 0.5 };
  let w = b.wrap("wall", S(k.slabOf(wall, 0, WALL_H, P, 2, 0.6), { tone: "mid" }));
  w += b.wrap("trim", S(k.slabOf({ x: BASE.x, y: BASE.y + 5, w: BASE.w, d: 1.6, r: 0.3 }, 0, 8, P, 2, 0.3), { tone: "mid" }));
  const frame = { x: 6, y: BASE.y + 5, w: 46, d: 2, r: 0.6 };
  w += b.wrap("frame", S(k.slabOf(frame, 84, 34, P, 2, 0.4), { tone: "mid" }));
  const front = BASE.y + 7;
  const pic = [[10, front, 88], [48, front, 88], [48, front, 114], [10, front, 114]];
  w += `<path class="m-picture" d="${k.pathOf(pic.map(at), true)}"/>`;
  const wave = [];
  for (let i = 0; i <= 20; i++) { const x = 13 + i * 1.6; wave.push([x, front, 96 + Math.sin(i / 3) * 5 + i * 0.25]); }
  w += Ln(k.pathOf(wave.map(at)), { tone: "mid", free: true });
  const side = { x: BASE.x, y: BASE.y + 5, w: 5, d: 54, r: 0.5 };
  w = b.wrap("wall", S(k.slabOf(side, 0, WALL_H, P, 2, 0.6), { tone: "mid" })) + w;
  w += b.wrap("trim", S(k.slabOf({ x: BASE.x + 5, y: BASE.y + 6.6, w: 1.6, d: 52.4, r: 0.3 }, 0, 8, P, 2, 0.3), { tone: "mid" }));
  b.ground(w, A.slab(wall, 0, WALL_H, { name: "stand.wall" }, 2));
  b.R.solid(A.slab(side, 0, WALL_H, { name: "stand.side", ground: true }, 2));
}

function chair(b) {
  const top = 46;
  const legs = [[14, -17], [14, 17], [50, -17], [50, 17]];
  for (const [x, y] of legs) b.cyl("chair.leg", x, y, 1.9, 0, top - 5, { mat: "wood", steps: 20 });
  b.box("chair.rail", { x: 16, y: -18.4, w: 32, d: 2.8, r: 0.8 }, 16, 2.4, { mat: "wood", steps: 2, bevel: 0.2 });
  b.box("chair.rail", { x: 16, y: 15.6, w: 32, d: 2.8, r: 0.8 }, 16, 2.4, { mat: "wood", steps: 2, bevel: 0.2 });
  b.box("chair.seat", { x: 10, y: -21, w: 44, d: 42, r: 3.2 }, top - 5, 5, { mat: "wood", steps: 5, bevel: 0.8 });
  for (const y of [-17, 17]) b.cyl("chair.post", 12.6, y, 1.9, top, 48, { mat: "wood", steps: 20 });
  b.box("chair.back", { x: 10.6, y: -15, w: 4, d: 30, r: 1.2 }, 66, 26, { mat: "wood", steps: 3, bevel: 0.6 });
  b.box("chair.cushion", { x: 14.8, y: -19, w: 37, d: 38, r: 5 }, top, 1.5, { mat: "cushion", steps: 6, bevel: 0.4 });
}

function pole(b) {
  const [x, y] = POLE;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const end = [x + Math.cos(a) * 17, y + Math.sin(a) * 17, 2.6];
    b.ball("pole.caster", end, 2.6, { mat: "dark" });
    b.limb("pole.leg", [x, y, 6], end, 1.3, 1.1, 3.2, 2.6, { mat: "metal" });
  }
  b.ball("pole.hub", [x, y, 6], 3.2, { mat: "metal" });
  const F = G.frameAlong([x, y, 0], [0, 0, 1]);
  b.turned("pole.tube", F, [[8.8, 1.3], [116, 1.3]], { mat: "metal" });
  b.turned("pole.tube", F, [[121, 1.3], [186.3, 1.3]], { mat: "metal" });
  b.turned("pole.collar", F, [[116, 2.3], [121, 2.3]], { mat: "metal" });
  b.turned("pole.knob", G.frameAlong([x, y + 2.3, 118.5], [0, 1, 0]), [[0, 1.1], [3, 1.1], [3.2, 1.9], [5.4, 1.9]], { mat: "dark" });
  b.ball("pole.cap", [x, y, 187.5], 2.2, { mat: "metal" });
  // hanging arm and its hook into the fresh bag's tab
  const hx = FRESH.plan.x + FRESH.plan.w / 2;
  b.turned("pole.arm", G.frameAlong([x, y, 184], [-1, 0, 0]), [[1.2, 0.9], [x - hx - 0.94, 0.9]], { mat: "metal" });
  b.ball("pole.armEnd", [hx, y, 184], 1.3, { mat: "metal" });
  b.tube("pole.hook", [[hx, y, 182.7], [hx, y, 180.6], [hx, -20.5, 177.2]], 0.45, { mat: "metal", bend: 1.4, maxLength: 8 });
}

function stool(b) {
  for (const [x, y] of [[123, 6], [123, 26], [153, 6], [153, 26]]) b.cyl("stool.leg", x, y, 1.6, 0, 18.6, { mat: "wood", steps: 18 });
  b.box("stool.top", { x: 120, y: 3, w: 36, d: 26, r: 3 }, 18.6, 3.8, { mat: "wood", steps: 4, bevel: 0.6 });
}

// A bag: its film is drawn by the page (level changes), the frame is fixed.
function bag(b, kind, B, { stage }) {
  const { plan, z, h } = B;
  const shape = b.R.solid(A.slab(plan, z, h, { name: `bag.${kind}` }, 4));
  const fill = `<g data-bag="${kind}" data-plan='${JSON.stringify(plan)}' data-z="${z}" data-h="${h}"></g>`;
  b.put(`bag.${kind}`, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], fill, [shape]);
  const cx = plan.x + plan.w / 2, cy = plan.y + plan.d / 2;
  if (kind === "fresh") {
    b.box("bag.fresh.seal", { x: plan.x + 0.6, y: plan.y + 0.8, w: plan.w - 1.2, d: plan.d - 1.6, r: 1.6 }, z + h, 2.6, { mat: "film", steps: 3, bevel: 0.2 });
    b.box("bag.fresh.tab", { x: cx - 3.2, y: cy - 1.2, w: 6.4, d: 2.4, r: 0.8 }, z + h + 2.6, 5.4, { mat: "film", steps: 2, bevel: 0.2 });
    b.cyl("bag.fresh.outlet", cx, cy, 1.5, freshOut[2], z - freshOut[2], { mat: "port", steps: 18 });
    b.cyl("bag.fresh.medport", cx + 5, cy, 1.2, z - 3.4, 3.4, { mat: "portDark", steps: 16 });
  } else {
    b.cyl("bag.drain.inlet", cx, cy, 1.5, z + h + 1.6, drainIn[2] - z - h - 1.6, { mat: "port", steps: 18 });
    b.box("bag.drain.seal", { x: plan.x + 0.6, y: plan.y + 0.8, w: plan.w - 1.2, d: plan.d - 1.6, r: 1.6 }, z + h, 1.6, { mat: "film", steps: 3, bevel: 0.2 });
  }
}

const portDir = (to) => unit(sub(to, Y));
const STUB = 4.4;
const stubEnd = (dir) => add(Y, mul(dir, STUB));

function yConnector(b) {
  b.ball("y.body", Y, 2.5, { mat: "port" });
  const dirs = { patient: [-1, 0, 0], fresh: portDir([136, -20.5, 110]), drain: portDir([138, 15.5, 64]) };
  for (const [name, d] of Object.entries(dirs)) {
    const F = G.frameAlong(Y, d);
    b.turned(`y.${name}`, F, [[Math.sqrt(2.5 * 2.5 - 1.5 * 1.5), 1.5], [STUB, 1.5]], { mat: "port" });
  }
  return dirs;
}

// Slide clamp on a branch: a flat body across the tube, gapped through it.
function clampAt(b, route, at) {
  const p = G.pointAlong(route, at);
  const t = G.tangentAlong(route, at);
  const F = G.frameAlong(p, t);
  const body = [[-4.2, -2.2], [4.2, -2.2], [4.2, 2.2], [-4.2, 2.2]];
  b.prism("clamp", F, body, -2.6, 2.6, { mat: "clamp", bias: 0.2 });
  return [at - 3, at + 3];
}

function lines(b, stage) {
  const dirs = yConnector(b);
  const fresh = [stubEnd(dirs.fresh), add(stubEnd(dirs.fresh), mul(dirs.fresh, 8)), [136, -20.5, 112], freshOut];
  const drain = [stubEnd(dirs.drain), add(stubEnd(dirs.drain), mul(dirs.drain, 8)), [138, 15.5, 66], drainIn];
  const patient = [CONNECTOR.to, [64, 1.5, 65], [92, 1.5, 68], [104, 4.6, 73], stubEnd(dirs.patient)];
  const routeOf = (pts) => G.fillet(pts, 4, 10, { P, tube: TUBE_R });
  const inactive = stage === "drain" ? "fresh" : "drain";
  const pts = { fresh, drain };
  const built = {};
  for (const name of ["fresh", "drain"]) {
    const route = routeOf(pts[name]);
    const gaps = name === inactive ? [clampAt(b, route, G.pathLength(route) * 0.5)] : [];
    built[name] = b.tube(`line.${name}`, pts[name], TUBE_R, { gaps });
  }
  built.patient = b.tube("line.patient", patient, TUBE_R);
  // transfer set: skin exit to the connector
  b.tube("line.transfer", [add(SEATED.exit, [1.5, 0, 0]), [49.2, 2, 63.1], CONNECTOR.from], TUBE_R, { bend: 2 });
  b.turned("connector", G.frameAlong(CONNECTOR.from, [1, 0, 0]), [[0, 1.7], [1.4, 2], [3.6, 2], [5, 1.6]], { mat: "port" });
  b.ball("dressing", add(SEATED.exit, [-0.8, 0, 0]), 2.2, { mat: "dressing" });
  // flow polyline for the page, in the order fluid moves
  const exitPath = [SEATED.exit, CONNECTOR.from, CONNECTOR.to].map(b.at);
  const flowDrain = [...exitPath, ...built.patient.screen, b.at(Y), ...built.drain.screen];
  const flowFill = [...[...built.fresh.screen].reverse(), b.at(Y), ...[...built.patient.screen].reverse(), ...[...exitPath].reverse()];
  return stage === "drain" ? flowDrain : flowFill;
}

function sceneSvg(stage) {
  const b = builder(P, `pd-${stage}`);
  room(b);
  chair(b);
  pole(b);
  stool(b);
  let flow = null;
  if (stage === "dwell") {
    const at = [80, 34, 0];
    const J = Object.fromEntries(Object.entries(WALKING).map(([key, v]) => [key, Array.isArray(v) && v.length === 3 && typeof v[0] === "number" && !key.endsWith("Axis") ? add(v, at) : v]));
    mannequin(b, J, { name: "walker", mood: "awake" });
    b.box("pouch", { x: J.exit[0] - 1.6, y: J.exit[1] + 1, w: 4.2, d: 9, r: 1.4 }, J.exit[2] - 9, 9.5, { mat: "pouch", steps: 3, bevel: 0.3 });
  } else {
    mannequin(b, SEATED, { name: "patient", mood: "down" });
    bag(b, "fresh", FRESH, { stage });
    bag(b, "drain", DRAIN, { stage });
    flow = lines(b, stage);
  }
  const body = b.render();
  const flowPath = flow ? `<g data-tube="${stage}"><path d="${k.pathOf(flow)}" fill="none" stroke="none"/></g>` : "";
  return { svg: `<g class="pd-scene" data-scene data-stage="${stage}">${body}${flowPath}</g>`, R: b.R };
}

export function mainScenes() {
  return ["drain", "fill", "dwell"].map(sceneSvg);
}
