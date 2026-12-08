// A kidney-bean body and a small mesh painter for it.
//
// The kit's turned bodies are round in section, so a kidney drawn with them
// reads as an American football. Here the kidney is an ellipsoid (length,
// width, thickness) bent so both poles curve towards the hilum, with a notch
// pressed into the middle of the hilum side. The surface is cut into small
// quads that are culled, sorted far to near and filled with a smooth mix of
// the material's lit and shaded tokens, so the page can still recolour it live.

import * as G from "../kit/lathe.mjs";
import { iso } from "../kit/iso-kit.mjs";

export const BEAN = { a: 11.3, b: 6.2, c: 3.7, bend: 0.16, dent: 0.42, dentW: 0.36 };

// Local frame: X along the length, Y across with +Y the hilum side, Z thickness.
// s in [-1, 1] along the length, phi round the section (phi = 0 faces +Y).
export function beanLocal(s, phi, B = BEAN) {
  const r = Math.sqrt(Math.max(0, 1 - s * s)) ** 0.92;
  let y = B.b * r * Math.cos(phi);
  const z = B.c * r * Math.sin(phi);
  // poles curve towards the hilum side
  y += B.b * B.bend * (s * s - 0.35);
  // hilum notch: pressed in on the +Y side, around the middle of the length
  y -= B.b * B.dent * Math.exp(-((s / B.dentW) ** 2)) * Math.max(0, Math.cos(phi)) ** 3;
  return [B.a * s, y, z];
}

// The same outline in the plane Z = 0 (the cut face), as (X, Y) pairs, for
// th round the ellipse with th = -PI/2 at the hilum (+Y).
export function beanOutline(th, B = BEAN) {
  // phi = 0 is +Y; map th so that sin(th) = -1 gives phi = 0
  const s = Math.cos(th);
  const phi = -Math.sin(th) >= 0 ? 0 : Math.PI;
  const p = beanLocal(s, phi, B);
  return [p[0], p[1]];
}

// Paint a parametric surface. toWorld maps local points to world points.
// Returns the facets' SVG and the silhouette as one path.
export function meshSvg(P, toWorld, { s0 = -1, s1 = 1, p0 = 0, p1 = Math.PI * 2, ns = 56, np = 40, B = BEAN, light = [-0.45, 0.3, 0.84] } = {}) {
  const V = G.viewOf(P);
  const L = G.unit3(light);
  const grid = [];
  for (let i = 0; i <= ns; i++) {
    const s = s0 + ((s1 - s0) * i) / ns;
    const row = [];
    for (let j = 0; j <= np; j++) row.push(toWorld(beanLocal(Math.max(-0.9999, Math.min(0.9999, s)), p0 + ((p1 - p0) * j) / np, B)));
    grid.push(row);
  }
  const facets = [];
  const vis = new Map();
  const axisAt = (i) => {
    const sm = Math.max(-0.9999, Math.min(0.9999, s0 + ((s1 - s0) * (i + 0.5)) / ns));
    return toWorld([B.a * sm, B.b * B.bend * (sm * sm - 0.35), 0]);
  };
  for (let i = 0; i < ns; i++) for (let j = 0; j < np; j++) {
    const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
    let n = G.cross3(G.sub3(q[2], q[0]), G.sub3(q[3], q[1]));
    if (G.len3(n) < 1e-9) continue;
    n = G.unit3(n);
    const m = G.mul3(G.add3(G.add3(q[0], q[1]), G.add3(q[2], q[3])), 0.25);
    if (G.dot3(n, G.sub3(m, axisAt(i))) < 0) n = G.mul3(n, -1);
    const facing = G.dot3(n, V);
    vis.set(`${i},${j}`, facing > 0);
    if (facing <= 0) continue;
    const lit = Math.max(0, Math.min(1, 0.5 + 0.5 * G.dot3(n, L))) ** 1.15;
    facets.push({ q, depth: G.dot3(m, V), pct: Math.round(lit * 100) });
  }
  facets.sort((x, y) => x.depth - y.depth);
  const f1 = (v) => v.toFixed(1);
  let svg = "";
  for (const f of facets) {
    const pts = f.q.map((p) => iso(p, P));
    const col = `color-mix(in srgb,var(--anatomy-lit-top) ${f.pct}%,var(--anatomy-shade-0))`;
    svg += `<path d="M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}Z" style="fill:${col};stroke:${col}"/>`;
  }
  // silhouette: edges between a seen facet and a hidden one, plus open borders
  let edge = "";
  const seen = (i, j) => vis.get(`${i},${j}`) === true;
  const closedP = Math.abs(p1 - p0 - Math.PI * 2) < 1e-6;
  const seg = (a, b) => { const A = iso(a, P), Bp = iso(b, P); edge += `M${f1(A[0])} ${f1(A[1])}L${f1(Bp[0])} ${f1(Bp[1])}`; };
  for (let i = 0; i < ns; i++) for (let j = 0; j < np; j++) {
    if (!seen(i, j)) continue;
    const jn = closedP ? (j + 1) % np : j + 1, jp = closedP ? (j - 1 + np) % np : j - 1;
    if (!(jn < np && seen(i, jn))) seg(grid[i][j + 1], grid[i + 1][j + 1]);
    if (!(jp >= 0 && seen(i, jp))) seg(grid[i][j], grid[i + 1][j]);
    if (!(i + 1 < ns && seen(i + 1, j))) seg(grid[i + 1][j], grid[i + 1][j + 1]);
    if (!(i - 1 >= 0 && seen(i - 1, j))) seg(grid[i][j], grid[i][j + 1]);
  }
  return { svg: `<g class="bean-mesh">${svg}</g>`, edge: `<path class="bean-edge" d="${edge}"/>`, grid };
}

// Outward surface normal of the bean at (s, phi), in local coordinates.
export function beanNormal(s, phi, B = BEAN) {
  const h = 1e-3;
  const ds = G.sub3(beanLocal(Math.min(0.9999, s + h), phi, B), beanLocal(Math.max(-0.9999, s - h), phi, B));
  const dp = G.sub3(beanLocal(s, phi + h, B), beanLocal(s, phi - h, B));
  let n = G.unit3(G.cross3(ds, dp));
  const p = beanLocal(s, phi, B);
  if (G.dot3(n, G.sub3(p, [B.a * s, B.b * B.bend * (s * s - 0.35), 0])) < 0) n = G.mul3(n, -1);
  return n;
}
