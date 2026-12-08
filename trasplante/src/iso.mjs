// Drawing helpers over the vendored anatomy kit.
//
// One builder per figure: every helper draws a kit solid, records its true
// shape in the figure's recorder and wraps it in a material class, so the
// painter's keys can be settled from geometry (A.settle) instead of by eye.

import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";
import * as A from "../kit/audit.mjs";

const r2 = (v) => Math.round(v * 100) / 100;

export function builder(P, prefix = "f") {
  const R = A.recorder(P);
  const V = G.viewOf(P);
  const KS = G.scaleOf(P);
  const at = (p) => k.iso(p, P);
  const back = [];
  let uid = 0;
  const id = (name) => `${prefix}-${name}-${++uid}`;

  const wrap = (mat, svg) => (mat ? `<g class="m-${mat}">${svg}</g>` : svg);
  const S = (paths, style = {}) => k.solidSvg(paths, { tone: "mid", ...style });
  const Ln = (d, style) => k.lineSvg(d, style);
  const Dots = (points, style) => k.dotsSvg(points, style);

  function put(name, ref, svg, shapes = [], { bias = 0, mat, ...rest } = {}) {
    return R.put({ name: R.nameFor(name), at: ref, bias, svg: wrap(mat, svg), shapes, piece: "scene", ...rest });
  }

  // Rounded box standing on the floor plane.
  function box(name, plan, z, h, { mat, steps = 4, bevel = 0.6, tone = "mid", inner = "", extra = "", bias = 0, crease } = {}) {
    const shape = R.solid(A.slab(plan, z, h, { name }, steps));
    const svg = S(k.slabOf(plan, z, h, P, steps, bevel), { tone, inner, ...(crease ? { crease } : {}) }) + extra;
    put(name, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], svg, [shape], { mat, bias });
    return shape;
  }

  function cyl(name, cx, cy, r, z, h, { mat, tone = "mid", steps = 28, bevel = 0, inner = "", extra = "", bias = 0, crease } = {}) {
    const shape = R.solid(A.cylinder(cx, cy, r, z, h, { name }));
    const svg = S(k.cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, inner, ...(crease ? { crease } : {}) }) + extra;
    put(name, [cx, cy, z + h / 2], svg, [shape], { mat, bias });
    return shape;
  }

  // A turned part along any frame.
  function turned(name, F, profile, { mat, tone = "mid", bias = 0, extra = "", inner = "", smooth, steps } = {}) {
    const opts = { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) };
    const paths = G.solidOf(profile, F, P, opts);
    const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
    const shape = R.solid(A.solid(F, profile, { name }));
    put(name, G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, inner }) + extra, [shape], { mat, bias });
    return shape;
  }

  function ball(name, c, r, { mat, tone = "mid", bias = 0, extra = "" } = {}) {
    const shape = R.solid(A.ball(c, r, { name }));
    put(name, c, S(G.sphereOf(c, r, P, { steps: 40 }), { tone }) + extra, [shape], { mat, bias });
    return shape;
  }

  // A tapered limb between two joint balls: its rims land on the balls.
  function limb(name, a, b, ra, rb, Ra, Rb, opts = {}) {
    const d = G.sub3(b, a);
    const L = G.len3(d);
    const F = G.frameAlong(a, G.unit3(d));
    const s0 = Math.sqrt(Math.max(0, Ra * Ra - ra * ra));
    const s1 = L - Math.sqrt(Math.max(0, Rb * Rb - rb * rb));
    return turned(name, F, [[s0, ra], [s1, rb]], opts);
  }

  // A convex prism of a polygon in a frame's u-v plane (clamps, tabs, ports).
  function prism(name, F, poly, s0, s1, { mat, tone = "mid", bias = 0, extra = "" } = {}) {
    const shape = R.solid(A.prism(F, poly, s0, s1, { name }));
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const c = G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cx)), G.mul3(F.v, cy));
    put(name, c, S(G.prismOf(F, poly, s0, s1, P), { tone }) + extra, [shape], { mat, bias });
    return shape;
  }

  // A soft tube (PD tubing) along a filleted route, split into sortable chunks.
  // Returns the route and its screen polyline (for flow markers).
  function tube(name, points, r, { mat = "tube", bend = 4, gaps = [], maxLength = 14, bias = 0.05, caps = true } = {}) {
    const route = G.fillet(points, Math.max(bend, r * 2.6), 10, { P, tube: r });
    R.route(name, route, r, { gaps, limp: true, piece: "scene" });
    tubePieces(route, r, P, { maxLength, spacing: 0.8, gaps, caps }).forEach((piece, i) =>
      put(`${name}:${i}`, piece.mid, tubeSvg(piece, { tone: "mid" }), [A.tube(piece.points, piece.radii)], { mat, bias, route: name }),
    );
    return { route, screen: route.map(at) };
  }

  // Everything drawn before the sorted items (floor, wall) and recorded as ground.
  function ground(svg, shape) {
    back.push(svg);
    if (shape) R.solid(Object.assign(shape, { ground: true }));
  }

  function render() {
    A.settle(R, P);
    R.items.sort((a, b) => a.key - b.key);
    return back.join("") + R.items.map((item) => item.svg).join("");
  }

  // Matrix mapping a 2D plane (origin o, unit vectors ex, ey in world) to screen.
  function planeMatrix(o, ex, ey) {
    const p0 = at(o), px = at(G.add3(o, ex)), py = at(G.add3(o, ey));
    const v = (x) => x.toFixed(4);
    return `matrix(${v(px[0] - p0[0])} ${v(px[1] - p0[1])} ${v(py[0] - p0[0])} ${v(py[1] - p0[1])} ${p0[0].toFixed(2)} ${p0[1].toFixed(2)})`;
  }

  return { R, P, V, KS, at, id, S, Ln, Dots, wrap, put, box, cyl, turned, ball, limb, prism, tube, ground, render, planeMatrix, r2 };
}

export { k, G, A };
