// Pure geometry and timing for the 3D abdomen: no three.js and no DOM, so
// test/shape.test.mjs can check it. Centimetres, x to the person's right, y to
// the front, z up.

import { STATIC_PROGRESS, levelAt } from "../../dialisis-peritoneal/src/model.mjs";

export const TRUNK = { a: 15, b: 10.5, p: 2.6, h: 28 };
export const CAVITY = 0.84;       // the lining's inner face, as a scale of the skin outline
export const WINDOW = [40, 150];  // degrees of outline cut away at the front; the catheter lies in the plane at 40°
export const FLOOR = 1;           // pelvic floor thickness
export const FLUID_MAX = 24;      // height of a full abdomen in the model, cm
export const DWELL_S = 9;         // how long the exchange plays in Dwell, then it rests

export const rad = (d) => (d * Math.PI) / 180;

// superellipse outline point at angle t (radians), scaled
export const rim = (t, s = 1) => {
  const c = Math.cos(t), n = Math.sin(t);
  return [s * TRUNK.a * Math.sign(c) * Math.abs(c) ** (2 / TRUNK.p), s * TRUNK.b * Math.sign(n) * Math.abs(n) ** (2 / TRUNK.p)];
};

// The bladder lies low at the front, under the lining.
export const BLADDER = { c: [0, 6.2, FLOOR + 1.5], r: [2.9, 2.4, 1.5] };

// Height of the lining over the pelvic floor: flat, with a fold over the bladder.
export function liningZ(x, y) {
  const q = ((x - BLADDER.c[0]) / 3.9) ** 2 + ((y - BLADDER.c[1]) / 3.3) ** 2;
  return FLOOR + 0.06 + 3.3 * Math.exp(-(q ** 1.5));
}

// Outline of the fluid and of the lining's floor, counter-clockwise from above:
// along the wall, then across the window in a soft forward curve. `front` is 0
// on the wall and rises to 1 on the curve.
export const BASIN = (() => {
  const t0 = rad(WINDOW[1]), t1 = rad(WINDOW[0] + 360), out = [];
  for (let i = 0; i < 90; i++) out.push({ p: rim(t0 + ((t1 - t0) * i) / 90, CAVITY), front: 0 });
  const A = rim(t1, CAVITY), B = rim(t0, CAVITY), C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 2.6];
  for (let i = 0; i < 40; i++) {
    const u = i / 40;
    const at = (k) => (1 - u) ** 2 * A[k] + 2 * u * (1 - u) * C[k] + u * u * B[k];
    out.push({ p: [at(0), at(1)], front: Math.min(1, 6 * Math.min(u, 1 - u)) });
  }
  return out;
})();

// Fluid surface as rings of BASIN points, from the lining up the side, over a
// rounded front shoulder and across a gently uneven top. Flat array x, y, z.
export const SIDE_RINGS = 2, SHOULDER = 6, TOP_RINGS = 8;
export const RINGS = SIDE_RINGS + SHOULDER + TOP_RINGS;
export function fluidPositions(level, out = new Float32Array(RINGS * BASIN.length * 3)) {
  const top = FLOOR + level * FLUID_MAX, R = 1.6;
  let k = 0;
  for (let ring = 0; ring < RINGS; ring++) for (const { p, front } of BASIN) {
    const a = (Math.min(SHOULDER, Math.max(0, ring - 1)) / SHOULDER) * (Math.PI / 2);
    const inward = Math.max(0, ring - SHOULDER - 1) / TOP_RINGS;
    const s = (1 - (R * front * (1 - Math.cos(a))) / 11) * (1 - inward);
    const x = p[0] * s, y = p[1] * s;
    const ripple = 0.35 * Math.sin(0.8 * x + 1) * Math.cos(0.9 * y) * Math.min(1, inward * 3);
    out[k++] = x;
    out[k++] = y;
    out[k++] = ring === 0 ? liningZ(x, y) : top - R * front * (1 - Math.sin(a)) + ripple;
  }
  return out;
}

// How far the exchange has run in this stage, 0 to 1.
export const exchangeOf = (state, still) =>
  state.stage !== "dwell" ? 0 : still ? STATIC_PROGRESS : Math.min(1, state.elapsed / DWELL_S);

// How amber the fluid is, 0 fresh to 1 used. Fill starts from the little used
// fluid left after Drain and thins it out; Dwell carries on from there.
export function amberOf(stage, level, exchange) {
  if (stage === "drain") return 1;
  const left = levelAt("fill", "abdomen", 0);
  if (stage === "fill") return Math.min(1, left / level);
  const start = left / levelAt("fill", "abdomen", 1);
  return start + (1 - start) * exchange;
}
