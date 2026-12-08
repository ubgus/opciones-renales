// Fig 2: the three connections, step by step.
//
// A close-up model on a display base. Units are half-centimetres: x runs along
// the iliac vessels (left = towards the heart, right = towards the leg), y
// towards the viewer, z up. The external iliac artery lies in front of the
// external iliac vein; the new kidney lies behind them on a pad with its hilum
// turned to the viewer; the bladder is cut open so the end of the ureter and
// the stent show on its cut face.

import { builder, k, G, A } from "./iso.mjs";
import { standFor, kidney, spline, f1 } from "./shared.mjs";
import { STEPS, STEP } from "./model.mjs";

export const CLOSEUP_VIEW = { w: 640, h: 430 };

export const C = {
  eia: { y: 7, z: 5.6, r: 1.5, x0: -36, x1: 17, join: -4 },
  eiv: { y: 1.2, z: 5.9, r: 1.85, x0: -36, x1: 17, join: 7.5 },
  kidney: { c: [4, -12, 21], axis: [1, 0, 0.08], hilum: [0, 1, -0.95], len: 22, r: 6.4 },
  bladder: { c: [-28, -8, 11], R: 8.6, L: 14, cut: -6 },
  ra: 0.95, rv: 1.15, ru: 0.62,
};

const BASE = { x: -41, y: -21, w: 63, d: 33, r: 2.4 };

const sub = G.sub3, add = G.add3, mul = G.mul3, unit = G.unit3;

// A point on a straight vessel along x, on its surface facing (0, dy, dz).
function onVessel(v, x, dy, dz) {
  const n = unit([0, dy, dz]);
  return { p: [x, v.y + n[1] * v.r, v.z + n[2] * v.r], n };
}

// A point on the bladder dome, at a distance `back` behind the cut plane,
// `angle` degrees from the top towards +x.
function onDome(back, angle) {
  const { c, R, L, cut } = C.bladder;
  const r = R * Math.sqrt(Math.max(0, 1 - (back / L) ** 2));
  const t = (angle * Math.PI) / 180;
  return [c[0] + r * Math.sin(t), cut - back, c[2] + r * Math.cos(t)];
}

// A bulldog clamp across a vessel: a pair of jaws pinching it, a spring barrel
// above and two finger grips. The vessel is gapped under the jaws.
function clamp(b, name, v, x) {
  const F = G.frameOf([x, v.y, v.z], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const w = v.r + 0.8;
  b.prism(`${name}.jaw`, F, [[-w, -v.r - 0.5], [w, -v.r - 0.5], [w, v.r + 0.6], [-w, v.r + 0.6]], -0.6, 0.6, { mat: "steel" });
  const top = v.z + v.r + 0.6;
  b.turned(`${name}.spring`, G.frameAlong([x - 1.1, v.y, top + 0.9], [1, 0, 0]), [[0, 0.75], [0.3, 0.9], [1.9, 0.9], [2.2, 0.75]], { mat: "steel" });
  for (const s of [-1, 1]) {
    const G2 = G.frameOf([x, v.y + s * 0.35, top], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    b.prism(`${name}.grip${s}`, G2, [[-0.6, 1.8], [0.6, 1.8], [0.9 + s * 0.2, 3.6], [-0.9 + s * 0.2, 3.6]], -0.35 + (s > 0 ? 0.35 : -0.35), 0.35 + (s > 0 ? 0.35 : -0.35), { mat: "steel" });
  }
  return [x - v.x0 - 0.6, x - v.x0 + 0.6];
}

// Suture dots round a join, in the plane square to the joining vessel.
function sutures(b, p, n, r) {
  const F = G.frameAlong(p, n);
  const ring = Array.from({ length: 10 }, (_, i) => {
    const t = (i / 10) * Math.PI * 2;
    return b.at(add(add(p, mul(F.u, Math.cos(t) * (r + 0.22))), mul(F.v, Math.sin(t) * (r + 0.22))));
  });
  b.put("sutures", p, b.wrap("dark", b.Dots(ring, { size: 0.42, tone: "mid" })), [], { bias: 0.8 });
}

// One step of the close-up. Returns the svg group and the flow polylines.
export function closeupScene(id, P) {
  const s = STEP[id];
  const b = builder(P, `cu-${id}`);
  standFor(b, BASE, { prefix: `cu-${id}` });

  // pads and cradles that hold the parts on the base
  const { c: kc, r: kr, len: kl } = C.kidney;
  // kidney on a pedestal: a column with a cradle plate on top
  const padTop = kc[2] - kr - 0.05;
  b.cyl("kidney.post", kc[0] + 8, kc[1] - 1.5, 1.6, 0, padTop - 1.2, { mat: "metal", steps: 24 });
  b.box("kidney.pad", { x: kc[0] + 3, y: kc[1] - 4.6, w: 10, d: 6.2, r: 2 }, padTop - 1.2, 1.2, { mat: "trim", steps: 4, bevel: 0.3 });
  const bl = C.bladder;
  b.box("bladder.pad", { x: bl.c[0] - 5, y: bl.cut - 11, w: 10, d: 9, r: 2.4 }, 0, bl.c[2] - bl.R * 0.96, { mat: "trim", steps: 4, bevel: 0.4 });
  for (const v of [C.eia, C.eiv]) {
    for (const x of [-30, 11]) b.box("cradle", { x: x - 1.6, y: v.y - 1.6, w: 3.2, d: 3.2, r: 0.6 }, 0, v.z - v.r, { mat: "trim", steps: 2, bevel: 0.3 });
  }

  // iliac vessels, gapped under their clamps
  const gapsA = s.clamps.artery ? [clamp(b, "clampA1", C.eia, C.eia.join - 7), clamp(b, "clampA2", C.eia, C.eia.join + 7)] : [];
  const gapsV = s.clamps.vein ? [clamp(b, "clampV1", C.eiv, C.eiv.join - 7.5), clamp(b, "clampV2", C.eiv, C.eiv.join + 7.5)] : [];
  const eia = b.tube("eia", [[C.eia.x0, C.eia.y, C.eia.z], [C.eia.x1, C.eia.y, C.eia.z]], C.eia.r, { mat: "artery", maxLength: 6, gaps: gapsA });
  const eiv = b.tube("eiv", [[C.eiv.x0, C.eiv.y, C.eiv.z], [C.eiv.x1, C.eiv.y, C.eiv.z]], C.eiv.r, { mat: "vein", maxLength: 6, gaps: gapsV });

  // the new kidney, pale until blood runs through it
  const g = kidney(b, "graft", kc, C.kidney.axis, C.kidney.hilum, { len: kl, r: kr, mat: s.perfused ? "graft" : "graftPale" });

  // renal vein: to the top of the iliac vein, or a loose cut end short of it
  const jv = onVessel(C.eiv, C.eiv.join, -0.25, 1);
  const veinPts = [g.vein, add(g.vein, mul(g.h, 2.2)), add(jv.p, mul(jv.n, 3.2)), jv.p];
  const vein = b.tube("renalVein", s.joined.vein ? veinPts : shortOf(veinPts, 3.4), C.rv, { mat: "vein", bend: 2.6, maxLength: 3 });
  if (s.joined.vein) sutures(b, jv.p, jv.n, C.rv);

  // renal artery: over the vein to the top of the iliac artery
  const ja = onVessel(C.eia, C.eia.join, 0.12, 1);
  const artPts = [g.artery, add(g.artery, mul(g.h, 2.6)), [C.eia.join + 1.2, -1.6, 14.2], add(ja.p, mul(ja.n, 4.2)), ja.p];
  const art = b.tube("renalArt", s.joined.artery ? artPts : shortOf(artPts, 5.6), C.ra, { mat: "artery", bend: 2.6, maxLength: 3 });
  if (s.joined.artery) sutures(b, ja.p, ja.n, C.ra);

  // ureter: from the renal pelvis round to the top of the bladder dome
  const ju = onDome(1.6, 38);
  const ureterPts = [g.ureter, add(g.ureter, mul(g.ureterDir, 2)), [-9, -7.6, 15.4], [-15.4, -7, 21], add(ju, [2.8, 0.2, 2.6]), ju];
  // before it is joined the ureter hangs loose from the kidney, its cut end open
  const loosePts = [g.ureter, add(g.ureter, mul(g.ureterDir, 2)), [-7.4, -6.4, 13.6], [-9.6, -5.4, 9.4]];
  const ureter = b.tube("ureter", s.joined.ureter ? ureterPts : loosePts, C.ru, { mat: "ureter", bend: 3.4, maxLength: 3 });
  if (s.joined.ureter) sutures(b, ju, unit(sub(ju, [bl.c[0], ju[1], bl.c[2]])), C.ru);

  // bladder: a dome behind the cut plane, its cut face drawn in that plane
  b.turned("bladder", G.frameAlong([bl.c[0], bl.cut - bl.L, bl.c[2]], [0, 1, 0]), domeProfile(bl.R, bl.L), {
    mat: "bladder",
    extra: `<g transform="${b.planeMatrix([bl.c[0] - bl.R, bl.cut + 0.02, bl.c[2] + bl.R], [0.1, 0, 0], [0, 0, -0.1])}" class="cu-bladder-face">${bladderFace(s.joined.ureter, id)}</g>`,
  });

  const body = b.render();
  // open lumens at the cut ends of the iliac vessels and of any loose stub
  const lumen = (p, n, r, col) => `<path d="${G.circleOf(G.frameAlong(p, n), 0, r * 0.6, P, 28)}" fill="${col}" opacity=".6"/>`;
  let ends = "";
  for (const [v, col] of [[C.eia, "#7a2423"], [C.eiv, "#2d3f70"]]) ends += lumen([v.x1, v.y, v.z], [1, 0, 0], v.r, col);
  const screenOf = (route) => route.map(b.at);
  const flows = {
    eia: eia.screen,
    eiv: [...eiv.screen].reverse(),
  };
  const ax = Math.max(0, Math.min(1, (C.eia.join - C.eia.x0) / (C.eia.x1 - C.eia.x0)));
  const vx = Math.max(0, Math.min(1, (C.eiv.join - C.eiv.x0) / (C.eiv.x1 - C.eiv.x0)));
  flows.graftIn = [b.at([C.eia.x0, C.eia.y, C.eia.z]), b.at([C.eia.join, C.eia.y, C.eia.z]), ...[...art.screen].reverse()];
  flows.graftOut = [...vein.screen, b.at([C.eiv.join, C.eiv.y, C.eiv.z]), b.at([C.eiv.x0, C.eiv.y, C.eiv.z])];
  flows.urine = ureter.screen;
  void ax; void vx; void screenOf;
  const paths = Object.entries(flows).map(([name, pts]) => `<g data-flow-path="${name}" style="display:none"><path d="M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}"/></g>`).join("");
  return { svg: `<g class="cu-scene" data-step="${id}">${body}${ends}${paths}</g>`, R: b.R };
}

// The route cut short by `by` units of length from its end (a loose stub).
function shortOf(points, by) {
  const route = G.fillet(points, 2.6, 10);
  const total = G.pathLength(route);
  const end = total - by;
  const out = [];
  let acc = 0;
  for (let i = 0; i < route.length; i++) {
    if (i > 0) acc += G.len3(sub(route[i], route[i - 1]));
    if (acc >= end) {
      const prev = route[i - 1], seg = G.len3(sub(route[i], prev));
      const t = 1 - (acc - end) / seg;
      out.push(add(prev, mul(sub(route[i], prev), t)));
      break;
    }
    out.push(route[i]);
  }
  return out;
}

// Half an ellipsoid from its apex (s = 0) to its open rim (s = L), smooth knots.
function domeProfile(R, L, n = 16) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = L * (1 - Math.cos((t * Math.PI) / 2));
    const r = R * Math.sqrt(Math.max(0, 1 - ((L - s) / L) ** 2));
    out.push([s, Math.max(0.05, r), 1]);
  }
  return out;
}

// The bladder's cut face in tenths of a unit: a disc of radius 10R centred at
// (10R, 10R), u right, v down. Wall, lining, urine and, once joined, the
// ureter's tunnel through the wall with the stent's curl in the bladder.
function bladderFace(joined, id) {
  const R = C.bladder.R * 10, cx = R, cy = R;
  const wall = 22, lining = 4;
  const polar = (rr, deg) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
  const inner = R - wall;
  const level = cy + inner * 0.18;
  const clip = `cu-lumen-${id}`;
  // tunnel: in the wall from the outer rim at 38° round to an opening at 70°
  const tunnel = [polar(R - 2, 38), polar(R - 8, 45), polar(R - 11, 55), polar(R - 12, 66), polar(R - 14, 74), polar(inner + 1, 80)];
  const curl = (() => {
    const [ox, oy] = polar(inner - 1, 81);
    const q = (dx, dy) => `${f1(ox + dx)} ${f1(oy + dy)}`;
    return `M${q(0, 0)}C${q(-12, 4)} ${q(-26, 16)} ${q(-26, 30)}C${q(-26, 44)} ${q(-8, 46)} ${q(-6, 34)}C${q(-5, 26)} ${q(-14, 24)} ${q(-16, 31)}`;
  })();
  const folds = Array.from({ length: 9 }, (_, i) => {
    const a = 150 + i * 20;
    const [x0, y0] = polar(inner, a), [x1, y1] = polar(inner - 6, a + 6);
    return `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`;
  }).join("");
  const [ox, oy] = polar(inner - 1, 81);
  const drops = Array.from({ length: 4 }, (_, i) => `<circle class="ur-drop" data-x="${f1(ox - 6 + i * 3)}" data-y0="${f1(oy + 2)}" data-y1="${f1(level + 4)}" data-phase="${(i / 4).toFixed(2)}" cx="${f1(ox)}" cy="${f1(oy)}" r="2.6" fill="#d7b24a"/>`).join("");
  return `
  <clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${inner}"/></clipPath>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="#d9988a"/>
  <circle cx="${cx}" cy="${cy}" r="${R - wall * 0.5}" fill="none" stroke="#c4806f" stroke-width="1.2" stroke-dasharray="2 3" opacity=".7"/>
  <circle cx="${cx}" cy="${cy}" r="${inner + lining}" fill="#efc2b6"/>
  <circle cx="${cx}" cy="${cy}" r="${inner}" fill="#f8ebe4"/>
  <g clip-path="url(#${clip})">
    <rect x="0" y="${f1(level)}" width="${2 * R}" height="${2 * R}" fill="#f1d98f" opacity=".9"/>
    <rect x="0" y="${f1(level)}" width="${2 * R}" height="2" fill="#fbf1cf"/>
  </g>
  <path d="${folds}" stroke="#d9a598" stroke-width="1.4" stroke-linecap="round"/>
  ${joined ? `
  <path d="${spline(tunnel)}" fill="none" stroke="#b89a5b" stroke-width="9.6" stroke-linecap="round"/>
  <path d="${spline(tunnel)}" fill="none" stroke="#efdcab" stroke-width="6.8" stroke-linecap="round"/>
  <path d="${spline(tunnel)}" fill="none" stroke="#4f8db8" stroke-width="2.6" stroke-linecap="round"/>
  <path d="${curl}" fill="none" stroke="#3a7099" stroke-width="3.6" stroke-linecap="round"/>
  <path d="${curl}" fill="none" stroke="#8cc3e6" stroke-width="1.8" stroke-linecap="round"/>
  <g class="ur-drops">${drops}</g>` : ""}
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8c5a50" stroke-width="2"/>`;
}

export function closeupSpecimen({ prefix = "kt" } = {}) {
  const pts = [...k.boxCorners(BASE, -6, 0), [C.kidney.c[0] - 11, C.kidney.c[1], 28.6], [C.kidney.c[0] + 11, C.kidney.c[1], 28.6], [C.bladder.c[0], C.bladder.c[1], 20]];
  const P = k.fitProjection(pts, CLOSEUP_VIEW.w, CLOSEUP_VIEW.h, { pad: 14, azimuth: 75, elevation: 26 });
  const scenes = STEPS.map((id) => closeupScene(id, P));
  const svg = `<svg class="${prefix}-svg ${prefix}-closeup-svg iso-svg" viewBox="0 0 ${CLOSEUP_VIEW.w} ${CLOSEUP_VIEW.h}" role="img" aria-label="" data-label="labelCloseup">${scenes.map((x) => x.svg).join("")}</svg>`;
  return { svg, scenes, P };
}
