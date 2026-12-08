// Pieces shared by both specimens: the display stand, kidneys, small 2D helpers.

import { k, G, A } from "./iso.mjs";

export const f1 = (v) => Number(v.toFixed(1));
export const pathOf = (pts, closed = true) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}${closed ? "Z" : ""}`;

// Catmull-Rom through the points as cubic Béziers.
export function spline(points, closed = false) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(points[0][0])} ${f1(points[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

// Convex superellipse outline, centred.
export function superellipse(a, bh, p = 2.7, n = 72) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    out.push([a * Math.sign(c) * Math.abs(c) ** (2 / p), bh * Math.sign(s) * Math.abs(s) ** (2 / p)]);
  }
  return out;
}

// Ellipsoid meridian along an axis as smooth knots.
export function ellipsoid(a, b, n = 20) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n;
    out.push([a * t, Math.max(0.05, b * Math.sqrt(Math.max(0, 1 - t * t))), 1]);
  }
  return out;
}

// A display stand: a base plate on four feet with a groove, screws and a label plate.
export function standFor(b, plan, { label = true, prefix = "stand" } = {}) {
  const { S, Ln, Dots, at } = b;
  let svg = `<path class="iso-halo" d="${k.haloOf(plan, -6, 6, b.P)}"/>`;
  const feet = k.corners(plan, 6).sort((p, q) => k.depthOf([...p, 0], b.P) - k.depthOf([...q, 0], b.P));
  for (const [x, y] of feet) svg += b.wrap("dark", S(k.cylinder(x, y, 1.8, -6, 2, b.P, 20), { tone: "lo" }));
  svg += b.wrap("base", S(k.slabOf(plan, -4, 4, b.P, 6, 0.6), { tone: "mid", inner: Ln(k.sideSeam(plan, -2, b.P, 6), { tone: "faint" }) }));
  svg += b.wrap("base", Ln(k.planOutline(k.insetPlan(plan, 1.6), 0, b.P, 6), { tone: "faint" }));
  svg += b.wrap("base", Dots(k.corners(plan, 3).map(([x, y]) => at([x, y, 0])), { size: 0.5, tone: "mid" }));
  if (label) {
    const lp = { x: plan.x + plan.w - 15, y: plan.y + plan.d - 6.2, w: 11, d: 4, r: 0.4 };
    svg += b.wrap("trim", S(k.slabOf(lp, 0, 0.4, b.P, 2), { tone: "mid", crease: "none" }));
    svg += b.wrap("trim", Ln([0, 1, 2].map((i) => k.lineOnTop([lp.x + 1.4, lp.y + 1 + i * 1], [lp.x + lp.w - 1.4 - i * 2.4, lp.y + 1 + i * 1], 0.4, b.P)).join(""), { tone: "mid", free: true }));
  }
  b.ground(svg, A.slab(plan, -6, 6, { name: `${prefix}.base` }, 6));
}

// A kidney: an ellipsoid body with its renal pelvis (a short funnel) leaving the
// hilum. Returns where the vein, artery and ureter leave it.
// axis: pole-to-pole direction; hilum: rough direction from the centre to the hilum.
export function kidney(b, name, c, axis, hilum, { len = 11, r = 3, mat = "graft", pelvis = "ureter", extra = "" } = {}) {
  const a = G.unit3(axis);
  const h = G.unit3(G.sub3(hilum, G.mul3(a, G.dot3(hilum, a))));
  b.turned(name, G.frameAlong(G.sub3(c, G.mul3(a, len / 2)), a), ellipsoid(len / 2, r).map(([s, rr, sm]) => [s + len / 2, rr, sm]), { mat, extra });
  const at = (along, off) => G.add3(G.add3(c, G.mul3(a, along)), G.mul3(h, r * Math.sqrt(Math.max(0, 1 - (2 * along / len) ** 2)) + off));
  // renal pelvis: a funnel out of the hilum, low on it, narrowing into the ureter
  const pa = -len * 0.12;
  const p0 = at(pa, -0.25);
  const dir = G.unit3(G.add3(h, G.mul3(a, -0.55)));
  const plen = r * 0.5;
  b.turned(`${name}.pelvis`, G.frameAlong(p0, dir), [[0, r * 0.28], [plen * 0.45, r * 0.24, 1], [plen, r * 0.13]], { mat: pelvis });
  return {
    a, h,
    vein: at(len * 0.16, -0.05),
    artery: at(len * 0.02, -0.05),
    ureter: G.add3(p0, G.mul3(dir, plen - 0.05)),
    ureterDir: dir,
    out: at,
  };
}
