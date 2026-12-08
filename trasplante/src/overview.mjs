// Fig 1: where the new kidney sits.
//
// A teaching model of the back half of the trunk, from the lower ribs to the
// groin, standing on a display base. The front of the body and the bowel are
// lifted away. World units are centimetres: x to the person's right, y towards
// the front of the body (and the viewer), z up. The posterior wall's inner face
// is the plane y = 0; the vessels, kidneys and bladder are solids in front of it.

import { builder, k, G, A } from "./iso.mjs";
import { standFor, superellipse, kidney, spline, pathOf, f1 } from "./shared.mjs";

export const OVERVIEW_VIEW = { w: 560, h: 600 };

const TRUNK = { a: 19, b: 25, cz: 26, depth: 4, floor: 1.2 };

// vessel routes, shared with the tests
export const OV = (() => {
  const aortaBif = [-1.2, 7.2, 24];
  const ivcConf = [3, 5.2, 20.2];
  const R = {};
  R.aorta = [[-1.4, 5.8, 49.4], [-1.4, 5.8, 31], aortaBif];
  R.ivc = [[3, 5.9, 49.4], [3, 5.9, 30], ivcConf];
  // common, external and internal iliac arteries on both sides
  R.ciaR = [aortaBif, [5.4, 8.6, 17.6]];
  R.eiaR = [[5.4, 8.6, 17.6], [8.4, 10.8, 10], [9.6, 11.8, 2.6]];
  R.iiaR = [[5.4, 8.6, 17.6], [4.4, 7.4, 14.6], [3.9, 2.4, 11.2]];
  R.ciaL = [aortaBif, [-5.6, 8.4, 17.6]];
  R.eiaL = [[-5.6, 8.4, 17.6], [-8.6, 10.6, 10], [-9.8, 11.6, 2.6]];
  R.iiaL = [[-5.6, 8.4, 17.6], [-4.6, 7.4, 14.6], [-4.1, 2.4, 11.2]];
  // veins: behind and medial to the arteries
  R.civR = [ivcConf, [6.4, 5.2, 15]];
  R.eivR = [[6.4, 5.2, 15], [7.8, 7.2, 9], [8.2, 8.2, 2.6]];
  R.civL = [ivcConf, [-1, 5.7, 18.4], [-6.6, 4.8, 15]];
  R.eivL = [[-6.6, 4.8, 15], [-7.8, 7, 9], [-8.2, 8.2, 2.6]];
  return { R, aortaBif, ivcConf };
})();

export const GRAFT = { c: [15.2, 11.8, 15.4], axis: [0.26, -0.1, 1], hilum: [-1, 0.55, -0.3], len: 11, r: 3.1 };
export const BLADDER = { c: [0, 8.8, 6.2], r: 4.2, h: 3.6 };

export function overviewSpecimen({ prefix = "kt", flowIds = true } = {}) {
  const base = { x: -24, y: -9, w: 48, d: 27, r: 2.2 };
  const pts = [...k.boxCorners(base, -6, 0), [-TRUNK.a, 0, 51], [TRUNK.a, 0, 51], [-TRUNK.a, -TRUNK.depth, 51], [TRUNK.a, 16, 2]];
  const P = k.fitProjection(pts, OVERVIEW_VIEW.w, OVERVIEW_VIEW.h, { pad: 16, azimuth: 75, elevation: 24 });
  const b = builder(P, "ov");
  standFor(b, base, { prefix: "ov" });

  // back brackets that hold the wall upright
  for (const x of [-12, 12]) b.box("bracket", { x: x - 1.6, y: -TRUNK.depth - 3.4, w: 3.2, d: 3.4, r: 0.4 }, 0, 9, { mat: "trim", steps: 2, bevel: 0.3 });

  // posterior body wall: a convex trunk outline, flat where it stands; its
  // inner face carries the muscles and bones drawn in its own plane
  const outline = superellipse(TRUNK.a, TRUNK.b, 3.1).map(([u, v]) => [u, Math.max(v, -TRUNK.cz + TRUNK.floor)]);
  const F = G.frameOf([0, 0, TRUNK.cz], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const top = TRUNK.cz + TRUNK.b;
  const face = b.planeMatrix([-TRUNK.a, 0.02, top], [0.1, 0, 0], [0, 0, -0.1]);
  const faceOutline = outline.map(([u, v]) => [(u + TRUNK.a) * 10, (top - TRUNK.cz - v) * 10]);
  b.prism("wall", F, outline, -TRUNK.depth, 0, { mat: "skin", extra: `<g transform="${face}" class="ov-face">${wallFace(faceOutline, top)}</g>` });

  // lumbar spine: vertebral bodies with discs, standing on the wall
  const spine = [];
  let z = 19.6;
  for (let i = 0; i < 7; i++) {
    b.cyl(`spine.v${i}`, 0, 2.3, 2.15, z, 3.3, { mat: "bone", steps: 32, bevel: 0.3 });
    z += 3.3;
    if (z < 48) { b.cyl(`spine.d${i}`, 0, 2.3, 1.95, z, 1, { mat: "disc", steps: 32 }); z += 1; }
    spine.push(z);
  }

  const routes = OV.R;
  const vessel = (name, pts, r, mat) => b.tube(name, pts, r, { mat, bend: 3.2, maxLength: 5 });
  const flows = {};
  vessel("aorta", routes.aorta, 1.05, "artery");
  vessel("ivc", routes.ivc, 1.25, "vein");
  for (const s of ["R", "L"]) {
    flows[`cia${s}`] = vessel(`cia${s}`, routes[`cia${s}`], 0.85, "artery");
    flows[`eia${s}`] = vessel(`eia${s}`, routes[`eia${s}`], 0.8, "artery");
    vessel(`iia${s}`, routes[`iia${s}`], 0.55, "artery");
    flows[`civ${s}`] = vessel(`civ${s}`, routes[`civ${s}`], 0.95, "vein");
    flows[`eiv${s}`] = vessel(`eiv${s}`, routes[`eiv${s}`], 0.9, "vein");
  }

  // own kidneys: small and pale, high at the back, left in place
  const own = [];
  for (const [s, c] of [[-1, [-9.2, 2.9, 40.6]], [1, [9.2, 2.9, 39]]]) {
    const kid = kidney(b, `own${s > 0 ? "R" : "L"}`, c, [-0.22 * s, 0, 1], [-s, 0.55, 0], { len: 8, r: 2.6, mat: "kidneyOld" });
    own.push({ s, c, kid });
  }
  for (const { s, c, kid } of own) {
    const tag = s > 0 ? "R" : "L";
    if (s < 0) {
      b.tube("renalArtL", [kid.artery, [-4.6, 4.6, c[2] + 0.6], [-1.4 - 0.95, 5.6, c[2] + 0.9]], 0.42, { mat: "artery", bend: 1.2, maxLength: 4 });
      // left renal vein crosses in front of the aorta to the cava
      b.tube("renalVeinL", [kid.vein, [-5, 6.4, c[2] + 0.6], [-1.4, 8, c[2] - 0.4], [1.2, 7.4, c[2] - 0.4], [3 - 1.15, 6, c[2] - 0.4]], 0.5, { mat: "vein", bend: 1.4, maxLength: 4 });
    } else {
      // right renal artery passes behind the cava
      b.tube("renalArtR", [[-1.4 + 0.95, 5.8, c[2] + 2.2], [1.2, 4.9, c[2] + 1.9], [3.4, 3.5, c[2] + 1.4], kid.artery], 0.42, { mat: "artery", bend: 1.2, maxLength: 4 });
      b.tube("renalVeinR", [kid.vein, [5.2, 5.6, c[2] + 0.2], [3 + 1.15, 5.9, c[2] - 0.2]], 0.5, { mat: "vein", bend: 1.2, maxLength: 4 });
    }
    // ureter: down along the psoas, over the iliac vessels, into the back of the bladder
    b.tube(`ureter${tag}`, [kid.ureter, G.add3(kid.ureter, G.mul3(kid.ureterDir, 1)), [5.4 * s, 4.6, 30], [5.6 * s, 7.2, 22], [4.4 * s, 11.6, 17.4], [3.6 * s, 7.8, 11.4], onBladder(s * 0.45, -0.89, 7.6)], 0.36, { mat: "ureter", bend: 3.6, maxLength: 4 });
  }

  // bladder, low in the middle of the pelvis
  b.turned("bladder", G.frameAlong([BLADDER.c[0], BLADDER.c[1], BLADDER.c[2] - BLADDER.h], [0, 0, 1]),
    ellipsoidUp(BLADDER.h, BLADDER.r), { mat: "bladder" });

  // the new kidney in the right iliac fossa, in front of the iliac vessels
  const g = kidney(b, "graft", GRAFT.c, GRAFT.axis, GRAFT.hilum, { len: GRAFT.len, r: GRAFT.r, mat: "graft" });
  const onEia = surfacePoint(routes.eiaR, 0.4, 0.8, [1, 0.5, 0]);
  const onEiv = surfacePoint(routes.eivR, 0.3, 0.9, [1, 0.3, 0.1]);
  const lead = (p, n) => G.add3(p, G.mul3(g.h, n));
  flows.graftArt = b.tube("graftArt", [g.artery, lead(g.artery, 1.2), G.add3(onEia.out, G.mul3(onEia.n, 1.4)), onEia.out], 0.48, { mat: "artery", bend: 1.2, maxLength: 3 });
  flows.graftVein = b.tube("graftVein", [g.vein, lead(g.vein, 1.4), G.add3(onEiv.out, G.mul3(onEiv.n, 1.6)), onEiv.out], 0.58, { mat: "vein", bend: 1.2, maxLength: 3 });
  flows.graftUreter = b.tube("graftUreter", [g.ureter, G.add3(g.ureter, G.mul3(g.ureterDir, 1.2)), [9.4, 15, 8.8], [5.6, 13.2, 8.4], onBladder(0.85, 0.5, 8)], 0.4, { mat: "ureter", bend: 3.6, maxLength: 3 });
  // suture rings where the graft vessels join the iliac vessels
  for (const [p, n, r] of [[onEia.out, onEia.n, 0.48], [onEiv.out, onEiv.n, 0.58]]) {
    const F2 = G.frameAlong(p, n);
    const ring = Array.from({ length: 8 }, (_, i) => {
      const t = (i / 8) * Math.PI * 2;
      return b.at(G.add3(G.add3(p, G.mul3(F2.u, Math.cos(t) * (r + 0.18))), G.mul3(F2.v, Math.sin(t) * (r + 0.18))));
    });
    b.put("suture", p, b.wrap("dark", b.Dots(ring, { size: 0.32, tone: "mid" })), [], { bias: 0.6 });
  }

  const body = b.render();
  // cut ends of the vessels at the top and the groin, drawn on top of their caps
  const cuts = [[routes.aorta[0], 1.05, [0, 0, 1], "#9e3432"], [routes.ivc[0], 1.25, [0, 0, 1], "#3d5592"]].map(([p, r, n, c]) =>
    `<path d="${G.circleOf(G.frameAlong(p, n), 0, r * 0.62, P, 28)}" fill="${c}" opacity=".55"/>`).join("");
  const svg = `<svg class="${prefix}-svg ${prefix}-overview-svg iso-svg" viewBox="0 0 ${OVERVIEW_VIEW.w} ${OVERVIEW_VIEW.h}" role="img" aria-label="" data-label="labelOverview">
    ${body}${cuts}
    ${flowIds ? flowPaths(flows) : ""}
  </svg>`;
  return { svg, R: b.R, P };
}

// A point on the bladder's surface in a horizontal direction (dx, dy) at height z.
function onBladder(dx, dy, z) {
  const n = Math.hypot(dx, dy);
  const hr = BLADDER.r * Math.sqrt(Math.max(0, 1 - ((z - BLADDER.c[2]) / BLADDER.h) ** 2));
  return [BLADDER.c[0] + (dx / n) * hr, BLADDER.c[1] + (dy / n) * hr, z];
}

// Bladder: an ellipsoid along z from its base, smooth knots.
function ellipsoidUp(h, r, n = 18) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = -1 + (2 * i) / n;
    out.push([h * (t + 1), Math.max(0.05, r * Math.sqrt(Math.max(0, 1 - t * t))), 1]);
  }
  return out;
}

// A point on a route's tube surface at fraction t, facing roughly `toward`.
export function surfacePoint(route, t, r, toward) {
  const seg = route.length - 1;
  const f = Math.min(seg - 1e-6, t * seg);
  const i = Math.floor(f), u = f - i;
  const c = G.add3(route[i], G.mul3(G.sub3(route[i + 1], route[i]), u));
  const dir = G.unit3(G.sub3(route[i + 1], route[i]));
  const n = G.unit3(G.sub3(toward, G.mul3(dir, G.dot3(toward, dir))));
  return { c, n, out: G.add3(c, G.mul3(n, r)) };
}

// Hidden screen paths that carry the flow dots, in the direction of flow.
function flowPaths(flows) {
  const d = (...parts) => parts.map((p) => p.screen).flat();
  const line = (name, pts) => `<g data-flow-path="${name}" style="display:none"><path d="M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}"/></g>`;
  return line("in", d(flows.ciaR, flows.eiaR).slice(0, Math.round(flows.ciaR.screen.length + flows.eiaR.screen.length * 0.42)).concat([...flows.graftArt.screen].reverse()))
    + line("out", [...flows.graftVein.screen, ...flows.eivR.screen.slice(0, Math.round(flows.eivR.screen.length * 0.3)).reverse(), ...flows.civR.screen.slice().reverse()])
    + line("urine", flows.graftUreter.screen);
}

// The posterior wall's inner face, in mm: u right from the person's left edge
// (x = -17 cm), v down from the top of the wall. Mirrored pairs are drawn once
// for the left side and reflected about the midline (u = 170).
function wallFace(outline, top) {
  const X = (x) => (x + TRUNK.a) * 10, Z = (z) => (top - z) * 10;
  const P = (pts) => pts.map(([x, z]) => [X(x * (TRUNK.a / 17)), Z(z)]);
  const mirror = (pts) => pts.map(([x, z]) => [-x, z]);
  const both = (pts, fn) => fn(P(pts)) + fn(P(mirror(pts)));
  const clip = "ov-wall-clip";
  const fill = (fillc, stroke, sw = 1.4) => (q) => `<path d="${spline(q, true)}" fill="${fillc}" stroke="${stroke}" stroke-width="${sw}"/>`;
  // psoas: from the sides of the upper lumbar spine, widening, down over the pelvic brim
  const psoas = [[-2.2, 46], [-4.6, 40], [-6.4, 30], [-7.6, 20], [-8.4, 10], [-8.6, 2], [-5.8, 2], [-5.2, 12], [-4.2, 22], [-2.6, 34]];
  const quadratus = [[-5.6, 44], [-12.6, 42], [-14.2, 34], [-14.4, 25], [-7.4, 26], [-6.2, 36]];
  const ilium = [[-4.4, 19], [-9, 25.6], [-14, 26.6], [-16.2, 23], [-15.6, 14], [-12.6, 6.4], [-9.6, 5], [-7.2, 9.6], [-4.2, 13]];
  const iliacus = [[-6.4, 17], [-9.4, 23], [-13.4, 24.2], [-14.6, 20.6], [-13.8, 13.4], [-11, 8.8], [-8.6, 10.6], [-6.6, 13.4]];
  const sacrum = [[-4.6, 19.6], [4.6, 19.6], [3.4, 13], [1.6, 7.6], [-1.6, 7.6], [-3.4, 13]];
  const rib12 = [[-2.8, 46.8], [-7, 45.4], [-11.4, 42.8], [-13.6, 41.4]];
  const rib11 = [[-3, 50.2], [-8.6, 49], [-13.4, 46.4], [-16, 44.8]];
  const fibres = (pts) => {
    let d = "";
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const line = [[-2.4 - 3 * t, 44 - 6 * t], [-4.6 - 2.8 * t, 34], [-5.4 - 2.6 * t, 22], [-6 - 2.4 * t, 10], [-6.1 - 2.5 * t, 3]];
      d += spline(P(line));
      d += spline(P(mirror(line)));
    }
    return d;
  };
  const foramina = [17.2, 14.4, 11.6].map((z, i) => [[-2.2 + i * 0.4, z], [2.2 - i * 0.4, z]]).flat();
  return `<clipPath id="${clip}"><path d="${pathOf(outline)}"/></clipPath>
  <path d="${pathOf(outline)}" fill="#ead2c3"/>
  <g clip-path="url(#${clip})">
    <path d="M0 0H340V${Z(39)}C260 ${Z(36)} 210 ${Z(34)} 170 ${Z(34)}S80 ${Z(36)} 0 ${Z(39)}Z" fill="#e2c2b2" opacity=".6"/>
    ${both(quadratus, fill("#e0bcac", "#b88e7e", 1.1))}
    ${both(ilium, fill("#e8dcc4", "#b4a17c", 1.4))}
    ${both(iliacus, fill("#e2bfae", "#b88e7e", 1))}
    ${both(psoas, fill("#ddb2a2", "#b0806f", 1.2))}
    <path d="${fibres()}" fill="none" stroke="#bf9384" stroke-width="1" opacity=".6"/>
    <path d="${spline(P(sacrum), true)}" fill="#efe4cf" stroke="#a8966f" stroke-width="1.6"/>
    <g fill="#d8c9a8">${foramina.map(([x, z]) => `<circle cx="${f1(X(x * TRUNK.a / 17))}" cy="${f1(Z(z))}" r="5"/>`).join("")}</g>
    <g fill="none" stroke-linecap="round">
      ${[rib11, rib12].map((r) => `<path d="${spline(P(r))}" stroke="#a8966f" stroke-width="15"/><path d="${spline(P(r))}" stroke="#ece0c9" stroke-width="11.6"/>` +
        `<path d="${spline(P(mirror(r)))}" stroke="#a8966f" stroke-width="15"/><path d="${spline(P(mirror(r)))}" stroke="#ece0c9" stroke-width="11.6"/>`).join("")}
    </g>
  </g>
  <path d="${pathOf(outline)}" fill="none" stroke="#a3735c" stroke-width="2.4"/>`;
}
