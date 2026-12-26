// Fig 1: the hemodialysis monitor, front panel facing +y. World units ≈ px, z up.
import * as k from "../vendor/iso-kit.mjs";
import * as G from "../vendor/lathe.mjs";
import * as T from "../vendor/tube.mjs";
import * as A from "../vendor/audit.mjs";

export const WIDTH = 600;
export const HEIGHT = 600;

const BODY = { x: 0, y: 0, w: 170, d: 90, r: 6 };
const BODY_Z = [30, 330];
const FACE = 93; // front of the panel
const TY = 105; // plane the lines run in
const BASE = { x: -6, y: -6, w: 182, d: 108, r: 8 };
const PUMP = { x: 45, z: 290, race: 25, rotor: 19 };
const DIA = { x: 110, r: 9, z0: 160, z1: 250 };
const CH = { x: 72, r: 6.5, z0: 95, z1: 128 };
const PORTS = { x: 150, fresh: 170, used: 240, sub: 116 };
const MON = { x: 25, y: 30, w: 120, d: 16, r: 4, z0: 352, z1: 424 };

export const P = k.fitProjection(
  [...k.boxCorners(BASE, 0, 30), ...k.boxCorners(BODY, 30, 330), ...k.boxCorners(MON, MON.z0, MON.z1), [20, 112, 40]],
  WIDTH,
  HEIGHT,
  { pad: 12, azimuth: 60, elevation: 28 },
);

const at = (p) => k.iso(p, P);
const S = (paths, o) => k.solidSvg(paths, o);
const L = (d, o) => k.lineSvg(d, o);
const D = (pts, o) => k.dotsSvg(pts, o);
const depth = (p) => k.depthOf(p, P);
// Every solid is also recorded for the geometry audit (shots/audit.mjs):
// `rec` names a part, `put` ties the parts recorded since the last one to its drawing.
const R = A.recorder(P);
let shapes = [];
const rec = (name, shape) => shapes.push(R.solid({ ...shape, name: R.nameFor(name) }));
const put = (p, svg, bias = 0, cls = "") => {
  R.put({ name: `${shapes[0].name}.item`, key: depth(p) + bias, svg: cls ? `<g class="${cls}">${svg}</g>` : svg, shapes });
  shapes = [];
};
const alongY = (x, z, y = FACE) => G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
const alongZ = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const alongX = (x, y, z) => G.frameOf([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
// face-plane transform: local (u, v) = world (x, -z) on the plane y = yy
const faceM = (yy = FACE) => k.sideMatrix([0, yy], 0, P, "left");
const screws = (pts, z) => D(pts.map(([x, y]) => at([x, y, z])), { size: 0.45, tone: "mid" });
const faceScrews = (pts, yy = FACE) => D(pts.map(([x, z]) => at([x, yy, z])), { size: 0.5, tone: "mid" });
const faceRect = (x0, z0, x1, z1, yy = FACE) => k.pathOf([at([x0, yy, z0]), at([x1, yy, z0]), at([x1, yy, z1]), at([x0, yy, z1])], true);

// --- stand -------------------------------------------------------------------
function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, 0, 14, P)}"/>`];
  const casters = [...k.corners(BASE, 14)].sort((a, b) => depth([...a, 0]) - depth([...b, 0]));
  for (const [x, y] of casters) {
    rec("stand.caster", A.cylinder(x, y, 7, 0, 14));
    out.push(S(k.cylinder(x, y, 7, 0, 3, P, 24), { tone: "lo" }));
    out.push(S(k.slabOf({ x: x - 4, y: y - 3, w: 8, d: 6, r: 1.5 }, 3, 8, P, 3), { tone: "mid" }));
    out.push(S(k.cylinder(x, y, 3, 11, 3, P, 16), { tone: "mid" }));
  }
  rec("stand.base", A.slab(BASE, 14, 16));
  out.push(S(k.slabOf(BASE, 14, 16, P, 8, 1.2), { tone: "mid", inner: L(k.sideSeam(BASE, 20, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 5), 30, P, 8), { tone: "faint" }));
  out.push(screws(k.corners(BASE, 9), 30));
  return out.join("");
}

function body() {
  const out = [];
  const h = BODY_Z[1] - BODY_Z[0];
  const seams = [130, 200].map((z) => L(k.sideSeam(BODY, z, P, 8), { tone: "faint" })).join("");
  rec("body", A.slab(BODY, BODY_Z[0], h));
  rec("handle", A.prism(alongX(170, 30, 250), [[-3, -3], [43, -3], [43, 3], [-3, 3]], 0, 3));
  rec("handle.grip", A.prism(alongX(173, 30, 250), [[0, -2], [40, -2], [40, 2], [0, 2]], 0, 5));
  out.push(S(k.slabOf(BODY, BODY_Z[0], h, P, 8, 1.4), { tone: "mid", inner: seams }));
  // side vents on the visible +x face: closed slots
  const slot = (y, z) => k.pathOf([at([170, y, z]), at([170, y + 34, z]), at([170, y + 34, z + 2.4]), at([170, y, z + 2.4])], true);
  const vents = [];
  for (let i = 0; i < 9; i++) vents.push(slot(16, 52 + i * 7), slot(48, 52 + i * 7));
  out.push(L(vents.join(""), { tone: "lo" }));
  // side handle
  out.push(S(G.prismOf(alongX(170, 30, 250), [[-3, -3], [43, -3], [43, 3], [-3, 3]], 0, 3, P), { tone: "mid" }));
  out.push(S(G.prismOf(alongX(173, 30, 250), [[0, -2], [40, -2], [40, 2], [0, 2]], 0, 5, P), { tone: "hi" }));
  // top: rim tray, rear handle bar
  out.push(L(k.planOutline(k.insetPlan(BODY, 6), BODY_Z[1], P, 8), { tone: "faint" }));
  out.push(screws(k.corners(BODY, 10), BODY_Z[1]));
  return out.join("");
}

function panel() {
  const out = [];
  const plate = { x: 5, y: 90, w: 160, d: 3, r: 1.5 };
  rec("panel", A.slab(plate, 36, 288));
  rec("panel.latch", A.prism(alongY(118, 88), [[-8, -2], [8, -2], [8, 2], [-8, 2]], 0, 4));
  rec("panel.button", A.disc(alongY(140, 228), 0, 3, 5));
  out.push(S(k.slabOf(plate, 36, 288, P, 3, 0.5), { tone: "mid" }));
  // panel joints run edge to edge
  out.push(L([140, 214].map((z) => k.pathOf([at([5, FACE, z]), at([165, FACE, z])])).join(""), { tone: "faint" }));
  out.push(faceScrews([[10, 40], [160, 40], [10, 320], [160, 320], [10, 136], [160, 136], [10, 218], [160, 218]]));
  // lower cabinet: door outline, vent slots, foot kick
  out.push(L(faceRect(14, 46, 140, 130), { tone: "lo" }));
  const slots = [];
  for (let i = 0; i < 6; i++) slots.push(faceRect(24 + i * 9, 56, 28 + i * 9, 92));
  out.push(L(slots.join(""), { tone: "faint" }));
  out.push(S(G.prismOf(alongY(118, 88), [[-8, -2], [8, -2], [8, 2], [-8, 2]], 0, 4, P), { tone: "mid" }));
  // status strip and power button at the top
  out.push(L(faceRect(96, 300, 160, 312), { tone: "lo" }));
  out.push(`<path class="hd-status" d="${faceRect(98, 303, 158, 309)}"/>`);
  out.push(S(G.disc(0, 3, 5, alongY(140, 228), P), { tone: "mid" }));
  out.push(L(G.circleOf(alongY(140, 228), 3, 2.5, P), { tone: "lo" }));
  return out.join("");
}

function monitor() {
  const out = [];
  rec("monitor.foot", A.slab({ x: 55, y: 20, w: 60, d: 40, r: 6 }, 330, 6));
  rec("monitor.neck", A.cylinder(85, 38, 6, 336, 16));
  rec("monitor", A.slab(MON, MON.z0, MON.z1 - MON.z0));
  out.push(S(k.slabOf({ x: 55, y: 20, w: 60, d: 40, r: 6 }, 330, 6, P, 6, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(85, 38, 6, 336, 16, P, 24), { tone: "mid" }));
  out.push(L(k.sideArc(85, 38, 6, 344, P, 16), { tone: "faint" }));
  out.push(S(k.slabOf(MON, MON.z0, MON.z1 - MON.z0, P, 4, 0.8), { tone: "mid" }));
  const fy = MON.y + MON.d;
  const m = faceM(fy);
  const sx0 = MON.x + 7, sx1 = MON.x + MON.w - 7, sz0 = MON.z0 + 8, sz1 = MON.z1 - 6;
  // screen content in face coordinates (u = x, v = -z); no words or numbers
  const wave = [];
  for (let i = 0; i <= 60; i++) {
    const u = sx0 + 8 + i * 1.3;
    const v = -(sz1 - 22) - Math.sin(i / 3.2) * 3 - (i % 13 === 6 ? 5 : 0);
    wave.push(`${i ? "L" : "M"}${u.toFixed(1)} ${v.toFixed(1)}`);
  }
  out.push(`<g transform="${m}"><rect class="hd-screen" x="${sx0}" y="${-sz1}" width="${sx1 - sx0}" height="${sz1 - sz0}" rx="2"/>
    <path class="hd-scr-wave" d="${wave.join("")}"/>
    <rect class="hd-scr-bar" x="${sx0 + 8}" y="${-sz0 - 18}" width="40" height="4" rx="2"/>
    <rect class="hd-scr-bar dim" x="${sx0 + 8}" y="${-sz0 - 11}" width="64" height="4" rx="2"/>
    <rect class="hd-scr-fill" data-part="screen-fill" x="${sx0 + 8}" y="${-sz0 - 11}" width="22" height="4" rx="2"/>
    <circle class="hd-scr-pump" cx="${sx1 - 18}" cy="${-(sz1 - 22)}" r="8"/>
    <path class="hd-scr-tick" data-part="screen-tick" d="M${sx1 - 18} ${-(sz1 - 22)} l0 -6"/>
    <rect class="hd-scr-mode" data-part="screen-mode" x="${sx1 - 30}" y="${-sz0 - 18}" width="24" height="11" rx="2"/></g>`);
  out.push(L(faceRect(sx0, sz0, sx1, sz1, fy), { tone: "lo" }));
  out.push(faceScrews([[MON.x + 3, MON.z0 + 3], [MON.x + MON.w - 3, MON.z0 + 3]], fy));
  return out.join("");
}

// --- blood pump -------------------------------------------------------------
function pumpHousing() {
  const out = [];
  rec("pump.plate", A.prism(alongY(PUMP.x, PUMP.z), [[-33, -34], [33, -34], [33, 34], [-33, 34]], 0, 3));
  rec("pump.rotor", A.disc(alongY(PUMP.x, PUMP.z), 3, 7, PUMP.rotor));
  out.push(S(G.prismOf(alongY(PUMP.x, PUMP.z), [[-33, -34], [33, -34], [33, 34], [-33, 34]], 0, 3, P), { tone: "mid" }));
  out.push(L(G.circleOf(alongY(PUMP.x, PUMP.z), 3, 29, P), { tone: "lo" }));
  out.push(faceScrews([[PUMP.x - 29, PUMP.z - 30], [PUMP.x + 29, PUMP.z - 30], [PUMP.x - 29, PUMP.z + 30], [PUMP.x + 29, PUMP.z + 30]], FACE + 3));
  out.push(S(G.disc(3, 7, PUMP.rotor, alongY(PUMP.x, PUMP.z), P), { tone: "hi" }));
  // rotor face: arms and rollers, turned live in face coordinates
  const u = PUMP.x, v = -PUMP.z;
  const roller = (a) => {
    const cx = u + Math.cos(a) * 15, cy = v + Math.sin(a) * 15;
    return `<circle class="hd-roller" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="6"/><circle class="hd-roller-hub" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="1.6"/>`;
  };
  out.push(`<g transform="${faceM(FACE + 7)}"><g data-part="rotor"><path class="hd-arm" d="M${u - 15} ${v - 3}L${u + 15} ${v - 3}L${u + 15} ${v + 3}L${u - 15} ${v + 3}Z"/>${roller(0)}${roller(Math.PI)}<circle class="hd-hub" cx="${u}" cy="${v}" r="4.5"/><circle class="hd-hubdot" cx="${u}" cy="${v}" r="1"/></g></g>`);
  return out.join("");
}

// --- tubes --------------------------------------------------------------------
export const ROUTES = {};
function line(name, pts, r, cls, { maxLength = 12, gaps = [], hide = [], bias = 0 } = {}) {
  const pieces = T.tubePieces(pts, r, P, { maxLength, gaps });
  R.route(name, pts, r, { gaps });
  for (const [i, piece] of pieces.entries()) {
    shapes.push(A.tube(piece.points, piece.radii));
    R.put({ name: `${name}/${i}`, route: name, chunk: i, key: depth(piece.mid) + 30 + bias, svg: `<g class="ln ${cls}">${T.tubeSvg(piece, { tone: "mid" })}</g>`, shapes });
    shapes = [];
  }
  const dense = G.resample(pts, 1.2);
  ROUTES[name] = { pts: dense.map((p) => at(p).map((v) => Math.round(v * 10) / 10)), hide, depth: depth(G.pointAlong(pts, G.pathLength(pts) / 2)) };
}
const arc = (cx, cz, r, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / n;
  return [cx + r * Math.cos(a), TY, cz + r * Math.sin(a)];
});

function tubes() {
  // arterial: patient connector → pump race (over the top) → dialyzer top
  const raceArc = arc(PUMP.x, PUMP.z, PUMP.race, Math.PI, 0);
  const after = G.fillet([[PUMP.x + PUMP.race, TY, PUMP.z], [PUMP.x + PUMP.race, TY, 272], [DIA.x, TY, 272], [DIA.x, TY, 262]], 7, 8, { P, tube: 3 });
  const art = [[20, TY, 50], ...raceArc.slice(0, -1), ...after];
  line("arterial", art, 3, "ln-blood");
  // dialyzer bottom → venous chamber top
  line("toChamber", G.fillet([[DIA.x, TY, 148], [DIA.x, TY, 138], [CH.x, TY, 138], [CH.x, TY, 132]], 5, 8, { P, tube: 3 }), 3, "ln-blood");
  // venous chamber → air detector → patient connector
  line("venous", [[CH.x, TY, 87], [CH.x, TY, 50]], 3, "ln-blood", { hide: [[0.19, 0.6]], gaps: [[6, 23]] });
  // dialysate hoses, counter-current: fresh in at the bottom, used out at the top
  line("fresh", [[PORTS.x, TY, PORTS.fresh], [DIA.x + 14, TY, PORTS.fresh]], 3.4, "ln-fresh");
  line("used", [[DIA.x + 14, TY, PORTS.used], [PORTS.x, TY, PORTS.used]], 3.4, "ln-used");
  // HDF post-dilution: ultrapure replacement fluid into the venous chamber
  line("sub", [[PORTS.x, TY, PORTS.sub], [CH.x + CH.r, TY, PORTS.sub]], 2.4, "ln-sub hdf-only");
}

function fittings() {
  // connectors to the patient: arterial red, venous blue
  for (const [x, cls] of [[20, "cap-art"], [CH.x, "cap-ven"]]) {
    rec("connector", A.cylinder(x, TY, 4.6, 38, 8));
    rec("connector.neck", A.cylinder(x, TY, 3.2, 46, 4));
    put([x, TY, 44], `<g class="${cls}">${S(k.cylinder(x, TY, 4.6, 38, 8, P, 20), { tone: "hi" })}${S(k.cylinder(x, TY, 3.2, 46, 4, P, 16), { tone: "mid" })}</g>${L(k.knurl(x, TY, 4.6, 38, 46, 14, P), { tone: "lo" })}`, 1);
  }
  // air detector with line clamp, the tube passes through it
  const det = { x: CH.x - 9, y: FACE, w: 18, d: 19, r: 2 };
  rec("detector", A.slab(det, 64, 16));
  put([CH.x, TY + 6, 72], `${S(k.slabOf(det, 64, 16, P, 3, 0.5), { tone: "mid" })}${L(k.planOutline(k.insetPlan(det, 2), 80, P, 3), { tone: "faint" })}<circle class="hd-led" cx="${at([CH.x - 4, FACE + 19, 72])[0].toFixed(1)}" cy="${at([CH.x - 4, FACE + 19, 72])[1].toFixed(1)}" r="1.3"/>`, 4);
  rec("detector.collar", A.cylinder(CH.x, TY, 3.4, 80, 1));
  put([CH.x, TY, 80], S(k.cylinder(CH.x, TY, 3.4, 80, 1, P, 16), { tone: "lo" }), 4.5);
  // hydraulic port block with three couplings
  const blk = { x: PORTS.x, y: FACE, w: 16, d: 18, r: 2 };
  rec("ports", A.slab(blk, 104, 150));
  put([PORTS.x + 8, FACE + 9, 180], `${S(k.slabOf(blk, 104, 150, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(blk, 150, P, 3), { tone: "faint" }) })}${screws([[PORTS.x + 4, FACE + 4], [PORTS.x + 12, FACE + 14]], 254)}`, -6);
  for (const [z, cls, extra] of [[PORTS.fresh, "cpl-fresh", ""], [PORTS.used, "cpl-used", ""], [PORTS.sub, "cpl-sub", " hdf-port"]]) {
    const F = alongX(PORTS.x, TY, z);
    rec("coupling", A.disc(F, -5, 0, 5.2));
    put([PORTS.x - 2, TY, z], `<g class="${cls}${extra}">${S(G.disc(-5, 0, 5.2, F, P), { tone: "hi" })}${L(G.circleOf(F, -5, 3.6, P), { tone: "lo" })}</g>`, 40);
  }
  // dialyzer holder arm and clamp
  rec("filter.arm", A.slab({ x: DIA.x - 4, y: FACE, w: 8, d: 6, r: 1 }, 200, 10));
  put([DIA.x - 6, FACE + 4, 205], S(k.slabOf({ x: DIA.x - 4, y: FACE, w: 8, d: 6, r: 1 }, 200, 10, P, 2, 0.4), { tone: "mid" }), -4);
  // venous chamber holder clip
  rec("chamber.arm", A.slab({ x: CH.x - 4, y: FACE, w: 8, d: 6, r: 1 }, 108, 8));
  put([CH.x, FACE + 2, 112], S(k.slabOf({ x: CH.x - 4, y: FACE, w: 8, d: 6, r: 1 }, 108, 8, P, 2, 0.4), { tone: "mid" }), -4);
}

// --- dialyzer (clear shell, fibres, counter-current) --------------------------
export const FLOWS = { fibres: [], shell: [] };
function dialyzer() {
  const { x, r, z0, z1 } = DIA;
  const out = [];
  // nipples and headers
  out.push(S(k.cylinder(x, TY, 2.9, 148, 5, P, 16), { tone: "mid" }));
  out.push(`<g class="hd-header">${S(k.cylinder(x, TY, r + 1.2, 153, 7, P, 36, 0.5), { tone: "hi" })}</g>`);
  // fibres seen through the shell
  const fib = [];
  const ang = [-0.95, -0.6, -0.25, 0.1, 0.45, 0.8, 1.15];
  const V = G.viewOf(P);
  const face = Math.atan2(V[1], V[0]);
  ang.forEach((a, i) => {
    for (const rr of [3.2, 6.6]) {
      const px = x + Math.cos(face + a) * rr, py = TY + Math.sin(face + a) * rr;
      const p0 = at([px, py, z1]), p1 = at([px, py, z0]);
      fib.push(k.pathOf([p0, p1]));
      FLOWS.fibres.push({ a: p0, b: p1, phase: (i * 0.37 + rr * 0.11) % 1 });
    }
  });
  for (const a of [-1.3, -0.4, 0.5, 1.35]) {
    const px = x + Math.cos(face + a) * 8.1, py = TY + Math.sin(face + a) * 8.1;
    FLOWS.shell.push({ a: at([px, py, z0 + 4]), b: at([px, py, z1 - 4]), phase: (a + 2) % 1 });
  }
  const shell = k.cylinder(x, TY, r, z0, z1 - z0, P, 48);
  out.push(`<g class="hd-glass-back"><path d="${shell.fill}"/></g>`);
  out.push(`<path class="hd-fibre" d="${fib.join("")}"/>`);
  out.push(`<g class="hd-flow" data-flow="dialyzer"></g>`);
  out.push(`<g class="hd-glass">${S(shell, { tone: "mid", inner: L([z0 + 18, z1 - 18].map((z) => k.sideArc(x, TY, r, z, P, 24)).join(""), { tone: "faint" }) })}</g>`);
  out.push(`<g class="hd-header">${S(k.cylinder(x, TY, r + 1.2, z1, 7, P, 36, 0.5), { tone: "hi" })}</g>`);
  out.push(S(k.cylinder(x, TY, 2.9, z1 + 7, 5, P, 16), { tone: "mid" }));
  // dialysate side ports on the +x side
  const ports = [PORTS.fresh, PORTS.used].map((z) => S(G.disc(r - 1, 14, 3.4, alongX(x, TY, z), P), { tone: "mid" })).join("");
  rec("filter", A.disc(alongZ(x, TY, 0), 148, z1 + 12, 2.9));
  rec("filter.shell", A.cylinder(x, TY, r + 1.2, 153, z1 + 7 - 153));
  for (const z of [PORTS.fresh, PORTS.used]) rec("filter.port", A.disc(alongX(x, TY, z), r - 1, 14, 3.4));
  put([x + 4, TY, (z0 + z1) / 2], out.join("") + ports, 3);
}

function chamber() {
  const { x, r, z0, z1 } = CH;
  const out = [];
  out.push(S(k.cylinder(x, TY, 2.9, 87, 4, P, 16), { tone: "mid" }));
  out.push(S(k.cylinder(x, TY, r + 0.8, 91, 4, P, 24), { tone: "mid" }));
  const shell = k.cylinder(x, TY, r, z0, z1 - z0, P, 36);
  const liquid = k.cylinder(x, TY, r - 0.8, z0, 20, P, 36);
  out.push(`<g class="hd-glass-back"><path d="${shell.fill}"/></g>`);
  out.push(`<g class="hd-chamber-blood"><path d="${liquid.fill}"/></g>`);
  out.push(`<g class="hd-glass">${S(shell, { tone: "mid" })}</g>`);
  out.push(S(k.cylinder(x, TY, r + 0.8, z1, 4, P, 24), { tone: "mid" }));
  out.push(S(k.cylinder(x, TY, 2.9, z1 + 4, 4, P, 16), { tone: "mid" }));
  // side inlet for the HDF line
  out.push(`<g class="hdf-only">${S(G.disc(r - 1, r + 2, 2.8, alongX(x, TY, PORTS.sub), P), { tone: "mid" })}</g>`);
  rec("chamber", A.cylinder(x, TY, 2.9, 87, z1 + 8 - 87));
  rec("chamber.shell", A.cylinder(x, TY, r + 0.8, 91, z1 + 4 - 91));
  rec("chamber.port", A.disc(alongX(x, TY, PORTS.sub), r - 1, r + 2, 2.8));
  put([x, TY, 110], out.join(""), 3);
  ROUTES.drip = { pts: [at([x, TY, z1 - 2]), at([x, TY, z0 + 20])].map((p) => p.map((v) => Math.round(v * 10) / 10)), hide: [] };
}

// --- assemble --------------------------------------------------------------------
put([85, 45, 0], base(), -1e4);
put([85, 45, 180], body(), -9e3);
put([85, 92, 180], panel(), -8e3);
put([85, 38, 380], monitor(), -7e3);
put([PUMP.x, FACE, PUMP.z], pumpHousing(), -100);
tubes();
fittings();
dialyzer();
chamber();
A.settle(R, P); // nearer parts are painted later
R.items.sort((a, b) => a.key - b.key);

// Tour stops, in the order the blood meets them: the box round each part on screen.
const stop = (x0, x1, z0, z1, pad = 10) => {
  const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => at([x, TY, z]));
  const us = pts.map((p) => p[0]), vs = pts.map((p) => p[1]);
  const x = Math.min(...us) - pad, y = Math.min(...vs) - pad;
  return [x, y, Math.max(...us) + pad - x, Math.max(...vs) + pad - y].map((n) => Math.round(n * 10) / 10);
};
const STOPS = {
  access: stop(20, 20, 36, 72),
  pump: stop(PUMP.x - 28, PUMP.x + 28, PUMP.z - 28, PUMP.z + 28),
  filter: stop(DIA.x - DIA.r, DIA.x + DIA.r, 150, 262),
  air: stop(CH.x - 9, CH.x + 9, 62, 134),
  back: stop(CH.x, CH.x, 36, 62),
};

export const machine = {
  svg: R.items.map((i) => i.svg).join(""),
  routes: ROUTES,
  flows: FLOWS,
  stops: STOPS,
  rotor: { u: PUMP.x, v: -PUMP.z },
};

// for shots/audit.mjs
export { R };
