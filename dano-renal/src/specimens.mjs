// The two figures as teaching specimens on display stands.
//
// Fig 1: a whole kidney lying on a felt pad and the other half of a kidney cut
// lengthwise, standing against an easel with its cut face to the viewer, over a
// ruler. Both are drawn at healthy size; the page shrinks each one about the
// point where it rests (a uniform scale in 3D is a uniform scale on screen in
// this camera), recolours its material and redraws the cut face.
// Fig 2: a tissue block whose cut face is the microscope drawing.
// Units are half-centimetres: x right, y towards the viewer, z up.

import { builder, k, G, A } from "./iso.mjs";
import { standFor } from "./shared.mjs";
import { BEAN, beanLocal, beanNormal, meshSvg } from "./bean.mjs";
import { sliceFace, tissueFace } from "./art.mjs";
import { damage, tonesAt } from "./model.mjs";

// The kidney tissue tokens, set on the live groups (the page rewrites them).
export function toneStyle(pale) {
  const [top, s0, s1, s2, s3, lit, line] = tonesAt(pale);
  return `--anatomy-paper:${s2};--anatomy-face:${s3};--anatomy-top:${top};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3};--anatomy-lit-top:${lit};--anatomy-lit-shade:${s3};--anatomy-hi:${line};--anatomy-mid:${line};--anatomy-lo:${line};--anatomy-faint:${line}99;--anatomy-dot:${line}`;
}

const f1 = (v) => Number(v.toFixed(1));
const add = G.add3, sub = G.sub3, mul = G.mul3, unit = G.unit3, dot = G.dot3;

export const KIDNEY_VIEW = { w: 640, h: 420 };
const BASE = { x: -26, y: -10, w: 52, d: 19.6, r: 2.2 };
// whole kidney upright on a mounting rod as in the body (poles up and down,
// hilum turned to the right, front surface to the viewer); cut half standing
// with its cut face to the viewer, hilum up, its domed back against the easel
export const WHOLE = { c: [-13, -2, 4.6 + BEAN.a], rod: 4.6 };
const lowY = Math.min(...Array.from({ length: 201 }, (_, i) => beanLocal(-1 + i / 100, Math.PI)[1]));
export const SLICE = { cx: 11.6, front: 5.6, pad: 1.8, zc: 1.8 - lowY };

export function kidneySpecimen({ prefix = "kd" } = {}) {
  const wc = WHOLE.c;
  const back = SLICE.front - BEAN.c;
  const pts = [...k.boxCorners(BASE, -6, 0), [wc[0] - BEAN.b, wc[1], wc[2] + BEAN.a + 1], [wc[0] + BEAN.b, wc[1], wc[2] + BEAN.a + 1], [SLICE.cx + BEAN.a, SLICE.front, SLICE.zc + BEAN.b], [SLICE.cx, back - 1, 14]];
  const P = k.fitProjection(pts, KIDNEY_VIEW.w, KIDNEY_VIEW.h, { pad: 10, azimuth: 77, elevation: 20 });

  // ---- static: stand, pads, easel, ruler
  const b = builder(P, "kds");
  standFor(b, BASE, { prefix: "kds" });
  const pole = [wc[0] + BEAN.b * BEAN.bend * 0.65, wc[1], wc[2] - BEAN.a];
  b.cyl("rod.foot", pole[0], pole[1], 2.4, 0, 0.8, { mat: "metal", steps: 28, bevel: 0.2 });
  b.cyl("rod", pole[0], pole[1], 0.42, 0.8, pole[2] - 0.8 + 0.05, { mat: "metal", steps: 16 });
  b.box("slice.pad", { x: SLICE.cx - 4, y: back - 0.8, w: 8, d: BEAN.c + 2.2, r: 0.8 }, 0, SLICE.pad, { mat: "rug", steps: 3, bevel: 0.3 });
  b.box("easel", { x: SLICE.cx - 3.2, y: back - 0.7, w: 6.4, d: 0.7, r: 0.3 }, SLICE.pad, 12.6, { mat: "trim", steps: 2, bevel: 0.2 });
  b.box("easel.foot", { x: SLICE.cx - 2.4, y: back - 4.6, w: 4.8, d: 3.9, r: 0.6 }, SLICE.pad, 1, { mat: "trim", steps: 2, bevel: 0.2 });
  b.prism("easel.strut", G.frameOf([SLICE.cx, back - 0.7, SLICE.pad + 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]), [[-3.6, 0], [0, 0], [0, 7.6]], -0.5, 0.5, { mat: "trim" });
  ruler(b, { x: -23.6, y: 5, w: 22, d: 2.6 });
  const stat = b.render();

  // ---- whole kidney: bean mesh with its surface texture, then the hilum parts
  const bw = builder(P, "kdw");
  const toWhole = ([X, Y, Z]) => [wc[0] + Y, wc[1] + Z, wc[2] + X];
  const rotN = ([X, Y, Z]) => [Y, Z, X];
  const mw = meshSvg(P, toWhole);
  bw.put("whole.mesh", wc, mw.svg + surfaceTexture(bw, toWhole, rotN) + mw.edge, [], { bias: -100 });
  const hil = toWhole(beanLocal(0, 0));
  // hilum: the vein (front) and the artery (behind it) leave the upper part of
  // the notch side by side, heading inwards; the renal pelvis stays inside the
  // kidney and only the slim ureter leaves the lower part, running down.
  const aEnd = add(hil, [4.6, -0.5, 3.4]), vEnd = add(hil, [4.6, 0.7, 2.2]);
  bw.tube("whole.artery", [add(hil, [0.45, -0.5, 2.4]), add(hil, [1.6, -0.5, 2.6]), aEnd], 0.5, { mat: "artery", bend: 2, maxLength: 3, caps: false });
  bw.tube("whole.vein", [add(hil, [0.05, 0.7, 1.1]), add(hil, [1.4, 0.7, 1.3]), vEnd], 0.68, { mat: "vein", bend: 2, maxLength: 3, caps: false });
  const u0 = add(hil, [0.15, 0.1, -1.7]);
  bw.tube("whole.ureter", [u0, add(hil, [1.1, 0.1, -2.1]), add(hil, [2, 0.1, -3.6]), add(hil, [2.3, 0.1, -9.5])], 0.42, { mat: "ureter", bend: 2.6, maxLength: 3, caps: false });
  const whole = bw.render();
  const wholeOrigin = bw.at(pole);
  const cuts = [[aEnd, [3.4, 0, 0.8], 0.5, "#7a2423"], [vEnd, [3.4, 0, 0.9], 0.68, "#2d3f70"]];

  // ---- the cut half: the back half of the bean, cut face to the viewer
  const bs = builder(P, "kdc");
  const toSlice = ([X, Y, Z]) => [SLICE.cx + X, SLICE.front + Z, SLICE.zc + Y];
  const ms = meshSvg(P, toSlice, { p0: Math.PI, p1: Math.PI * 2, np: 24 });
  const face = bs.planeMatrix([SLICE.cx - 11.5, SLICE.front + 0.02, SLICE.zc + 6.4], [0.1, 0, 0], [0, 0, -0.1]);
  bs.put("slice.mesh", [SLICE.cx, SLICE.front - BEAN.c / 2, SLICE.zc], ms.svg + ms.edge + `<g transform="${face}" data-slice-face>${sliceFace(damage(0), { id: `${prefix}-sl` })}</g>`, [], {});
  const slice = bs.render();
  const sliceOrigin = bs.at([SLICE.cx, back, SLICE.pad]);

  const pt = (p) => `${f1(p[0])} ${f1(p[1])}`;
  const svg = `<svg class="${prefix}-svg ${prefix}-kidney-svg iso-svg" viewBox="0 0 ${KIDNEY_VIEW.w} ${KIDNEY_VIEW.h}" role="img" aria-label="" data-label="labelKidney">
    ${stat}
    <g class="m-kid kd-morph" style="${toneStyle(0)}" data-kidney="whole" data-origin="${pt(wholeOrigin)}">${whole}${cuts.map(([p, dir, r, c]) => `<path d="${G.circleOf(G.frameAlong(p, unit(dir)), 0, r * 0.6, P, 24)}" fill="${c}" opacity=".6"/>`).join("")}</g>
    <g class="m-kid kd-morph" style="${toneStyle(0)}" data-kidney="slice" data-origin="${pt(sliceOrigin)}">${slice}</g>
  </svg>`;
  return { svg, P, R: [b.R, bw.R, bs.R] };
}

// A ruler strip on the base: a tick every centimetre, a longer one every five.
function ruler(b, plan) {
  const z = 0.5;
  const ticks = [];
  for (let i = 0, x = plan.x + 1; x <= plan.x + plan.w - 1 + 1e-6; i++, x += 2) {
    const len = i % 5 === 0 ? 1.5 : 0.8;
    ticks.push(k.lineOnTop([x, plan.y + plan.d], [x, plan.y + plan.d - len], z, b.P));
  }
  const lines = b.wrap("dark", b.Ln(ticks.join(""), { tone: "hi" }));
  b.box("ruler", plan, 0, z, { mat: "steel", steps: 2, bevel: 0.15, crease: "none", extra: lines });
}

// Bumps, scars and cysts on the visible side of the whole kidney, as screen
// marks with thresholds the page reads: a granule shows once the granular value
// passes its threshold, scars and cysts follow their own values.
function surfaceTexture(b, toWorld, rotN) {
  const V = G.viewOf(b.P);
  const point = (s, phi, lift = 0) => {
    const n = rotN(beanNormal(s, phi));
    return { p: add(toWorld(beanLocal(s, phi)), mul(n, lift)), n };
  };
  const nearHilum = (s, phi) => Math.abs(s) < 0.42 && Math.cos(phi) > 0.35;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let gran = "";
  for (let i = 0; i < 640; i++) {
    const s = (rnd() * 2 - 1) * 0.93, phi = rnd() * Math.PI * 2;
    const q = point(s, phi);
    const th = rnd(), sz = rnd();
    if (dot(q.n, V) < 0.2 || nearHilum(s, phi)) continue;
    const [x, y] = b.at(q.p);
    const r = (0.13 + sz * 0.1) * b.KS * dot(q.n, V) ** 0.3;
    gran += `<circle class="kd-gran" data-th="${th.toFixed(2)}" cx="${f1(x)}" cy="${f1(y)}" r="${r.toFixed(2)}"/>`;
  }
  // scars: shallow soft-edged dips on the most frontal part of the surface
  const cand = [];
  for (let s = -0.75; s <= 0.75; s += 0.1) for (let phi = 0; phi < Math.PI * 2; phi += 0.15) {
    if (dot(point(s, phi).n, V) > 0.7 && !nearHilum(s, phi)) cand.push([s, phi]);
  }
  let scars = "";
  for (const pick of [0.08, 0.5, 0.9]) {
    const [s, phi] = cand[Math.floor(pick * (cand.length - 1))];
    const q = point(s, phi);
    const t1 = unit(G.cross3(q.n, [0, 0, 1])), t2 = unit(G.cross3(q.n, t1));
    const blob = Array.from({ length: 24 }, (_, i) => {
      const ang = (i / 24) * Math.PI * 2, rr = 1.1 + 0.3 * Math.sin(ang * 3 + s * 9) + 0.18 * Math.sin(ang * 5);
      return b.at(add(q.p, add(mul(t2, Math.cos(ang) * rr * 1.4), mul(t1, Math.sin(ang) * rr))));
    });
    scars += `<path class="kd-scar" d="M${blob.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}Z"/>`;
  }
  let cysts = "";
  for (const [s, phi, size] of [[-0.72, 0.9, 1], [-0.15, 1.25, 0.7], [0.5, 0.95, 0.9], [0.8, 1.6, 0.55], [0.3, -0.6, 0.6]]) {
    const q = point(s, phi, 0.15);
    if (dot(q.n, V) < 0.25) continue;
    const [x, y] = b.at(q.p);
    const r = 1.2 * size * b.KS;
    cysts += `<g class="kd-cyst cyst" data-r="${r.toFixed(2)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="0" fill="#e7f0ef" stroke="#8ea6a5" stroke-width=".7"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.32)}" r="0" fill="#fff" opacity=".85"/></g>`;
  }
  return `<g class="kd-scars">${scars}</g><g class="kd-grans">${gran}</g><g class="kd-cysts">${cysts}</g>`;
}

/* ------------------------------------------------------------ tissue */

export const TISSUE_VIEW = { w: 520, h: 400 };

export function tissueSpecimen({ prefix = "kd" } = {}) {
  const W = 40, D = 14, H = 26, Z = 1.2;
  const base = { x: -25, y: -D - 5, w: 50, d: D + 11, r: 2 };
  const pts = [...k.boxCorners(base, -6, 0), [-W / 2, 0, Z + H], [W / 2, -D, Z + H], [-W / 2, -D, Z + H]];
  const P = k.fitProjection(pts, TISSUE_VIEW.w, TISSUE_VIEW.h, { pad: 14, azimuth: 60, elevation: 20 });
  const b = builder(P, "kdt");
  standFor(b, base, { prefix: "kdt" });
  b.box("plinth", { x: -W / 2 - 1.4, y: -D - 1.4, w: W + 2.8, d: D + 2.8, r: 0.8 }, 0, Z, { mat: "trim", steps: 3, bevel: 0.3 });
  const m = b.planeMatrix([-W / 2, 0.02, Z + H], [0.1, 0, 0], [0, 0, -0.1]);
  const side = b.planeMatrix([W / 2 + 0.02, 0, Z + H], [0, -0.1, 0], [0, 0, -0.1]);
  const top = b.planeMatrix([-W / 2, 0, Z + H + 0.02], [0.1, 0, 0], [0, -0.1, 0]);
  b.box("block", { x: -W / 2, y: -D, w: W, d: D, r: 0.3 }, Z, H, {
    mat: "block", steps: 2, bevel: 0.25,
    extra: `<g transform="${top}">${blockTop(W * 10, D * 10)}</g><g transform="${side}">${blockSide(D * 10, H * 10)}</g><g transform="${m}" data-tissue-face>${tissueFace(damage(0))}</g>`,
  });
  const body = b.render();
  return { svg: `<svg class="${prefix}-svg ${prefix}-tissue-svg iso-svg" viewBox="0 0 ${TISSUE_VIEW.w} ${TISSUE_VIEW.h}" role="img" aria-label="" data-label="labelTissue">${body}</svg>`, P, R: b.R };
}

// The block's top: tubules running back from the cut face, as soft stripes.
function blockTop(w, d) {
  let s = `<rect width="${w}" height="${d}" fill="#f0d3c9"/>`;
  return s + `<rect width="${w}" height="${d}" fill="none" stroke="#9c7468" stroke-width="2"/>`;
}

function blockSide(w, h) {
  let s = `<rect width="${w}" height="${h}" fill="#e7c2b8"/>`;
  return s + `<rect width="${w}" height="${h}" fill="none" stroke="#9c7468" stroke-width="2"/>`;
}
