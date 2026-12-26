// Scene data for the 3D pilot, computed at build time from the isometric Fig 1
// in ../trasplante, so both figures share one anatomy: the same vessel routes,
// kidney placement, bladder and back-wall drawing. World units are centimetres:
// x to the person's right, y towards the front of the body, z up.

import { superellipse } from "../../trasplante/src/shared.mjs";
import { OV, GRAFT, BLADDER, surfacePoint, overviewSpecimen } from "../../trasplante/src/overview.mjs";

const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const unit = (a) => mul(a, 1 / Math.hypot(...a));
const r2 = (p) => p.map((v) => Math.round(v * 100) / 100);

export const TRUNK = { a: 19, b: 25, cz: 26, depth: 4, floor: 1.2 };
export const BASE = { x: -24, y: -9, w: 48, d: 27, h: 6 };

// Same frame as kidney() in ../trasplante/src/shared.mjs: where the vein,
// artery and ureter leave the hilum.
function kidneyFrame(c, axis, hilum, len, r) {
  const a = unit(axis);
  const h = unit(sub(hilum, mul(a, dot(hilum, a))));
  const at = (along, off) => add(add(c, mul(a, along)), mul(h, r * Math.sqrt(Math.max(0, 1 - (2 * along / len) ** 2)) + off));
  const p0 = at(-len * 0.12, -0.25);
  const dir = unit(add(h, mul(a, -0.55)));
  const plen = r * 0.5;
  // arteryIn/veinIn: inside the kidney, so vessels leave the bean's dented hilum
  return { c, a, h, len, r, vein: at(len * 0.16, -0.05), artery: at(len * 0.02, -0.05), veinIn: at(len * 0.16, -r * 0.5), arteryIn: at(len * 0.02, -r * 0.5), ureter: add(p0, mul(dir, plen - 0.05)), ureterDir: dir, pelvis: { p0, dir, plen } };
}

function onBladder(dx, dy, z) {
  const n = Math.hypot(dx, dy);
  const hr = BLADDER.r * Math.sqrt(Math.max(0, 1 - ((z - BLADDER.c[2]) / BLADDER.h) ** 2));
  return [BLADDER.c[0] + (dx / n) * hr, BLADDER.c[1] + (dy / n) * hr, z];
}

// The back wall's drawing (muscles, pelvis, ribs, sacrum) taken from the
// isometric figure's SVG, as a standalone SVG in wall millimetres. It becomes
// the texture of the wall's front face.
function wallFaceSvg() {
  const svg = overviewSpecimen({ flowIds: false }).svg;
  const start = svg.indexOf(">", svg.indexOf('class="ov-face"')) + 1;
  let depth = 1, i = start;
  const tag = /<(\/?)g\b[^>]*>/g;
  tag.lastIndex = start;
  for (let m; (m = tag.exec(svg));) {
    depth += m[1] ? -1 : 1;
    if (!depth) { i = m.index; break; }
  }
  const w = TRUNK.a * 20, h = Math.round((TRUNK.cz + TRUNK.b - TRUNK.floor) * 10);
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}">${svg.slice(start, i)}</svg>` };
}

export function sceneData() {
  const R = OV.R;
  const tubes = [];
  const tube = (part, name, pts, r, mat) => { tubes.push({ part, name, pts: pts.map(r2), r, mat }); return pts; };

  tube("aorta", "aorta", R.aorta, 1.05, "artery");
  tube("ivc", "ivc", R.ivc, 1.25, "vein");
  for (const s of ["R", "L"]) {
    tube(s === "R" ? "eia" : "iliacArtery", `cia${s}`, R[`cia${s}`], 0.85, "artery");
    tube(s === "R" ? "eia" : "iliacArtery", `eia${s}`, R[`eia${s}`], 0.8, "artery");
    tube("iliacArtery", `iia${s}`, R[`iia${s}`], 0.55, "artery");
    tube(s === "R" ? "eiv" : "iliacVein", `civ${s}`, R[`civ${s}`], 0.95, "vein");
    tube(s === "R" ? "eiv" : "iliacVein", `eiv${s}`, R[`eiv${s}`], 0.9, "vein");
  }

  const kidneys = [];
  for (const [s, c] of [[-1, [-9.2, 2.9, 40.6]], [1, [9.2, 2.9, 39]]]) {
    const kid = kidneyFrame(c, [-0.22 * s, 0, 1], [-s, 0.55, 0], 8, 2.6);
    kidneys.push({ part: "ownKidney", mat: "kidneyOld", ...kid });
    if (s < 0) {
      tube("renalVessel", "renalArtL", [kid.arteryIn, kid.artery, [-4.6, 4.6, c[2] + 0.6], [-1.4 - 0.95, 5.6, c[2] + 0.9]], 0.42, "artery");
      tube("renalVessel", "renalVeinL", [kid.veinIn, kid.vein, [-5, 6.4, c[2] + 0.6], [-1.4, 8, c[2] - 0.4], [1.2, 7.4, c[2] - 0.4], [3 - 1.15, 6, c[2] - 0.4]], 0.5, "vein");
    } else {
      tube("renalVessel", "renalArtR", [[-1.4 + 0.95, 5.8, c[2] + 2.2], [1.2, 4.9, c[2] + 1.9], [3.4, 3.5, c[2] + 1.4], kid.artery, kid.arteryIn], 0.42, "artery");
      tube("renalVessel", "renalVeinR", [kid.veinIn, kid.vein, [5.2, 5.6, c[2] + 0.2], [3 + 1.15, 5.9, c[2] - 0.2]], 0.5, "vein");
    }
    tube("ownUreter", `ureter${s > 0 ? "R" : "L"}`, [kid.ureter, add(kid.ureter, kid.ureterDir), [5.4 * s, 4.6, 30], [5.6 * s, 7.2, 22], [4.4 * s, 11.6, 17.4], [3.6 * s, 7.8, 11.4], onBladder(s * 0.45, -0.89, 7.6)], 0.36, "ureter");
  }

  const g = kidneyFrame(GRAFT.c, GRAFT.axis, GRAFT.hilum, GRAFT.len, GRAFT.r);
  kidneys.push({ part: "newKidney", mat: "graft", ...g });
  const onEia = surfacePoint(R.eiaR, 0.4, 0.8, [1, 0.5, 0]);
  const onEiv = surfacePoint(R.eivR, 0.3, 0.9, [1, 0.3, 0.1]);
  const lead = (p, n) => add(p, mul(g.h, n));
  // the graft vessels end at the iliac vessel's centre line, so the join is closed
  tube("graftArt", "graftArt", [g.arteryIn, g.artery, lead(g.artery, 1.2), add(onEia.out, mul(onEia.n, 1.4)), onEia.out, onEia.c], 0.48, "artery");
  tube("graftVein", "graftVein", [g.veinIn, g.vein, lead(g.vein, 1.4), add(onEiv.out, mul(onEiv.n, 1.6)), onEiv.out, onEiv.c], 0.58, "vein");
  tube("graftUreter", "graftUreter", [g.ureter, add(g.ureter, mul(g.ureterDir, 1.2)), [9.4, 15, 8.8], [5.6, 13.2, 8.4], onBladder(0.85, 0.5, 8)], 0.4, "ureter");
  const sutures = [[onEia.out, onEia.n, 0.48], [onEiv.out, onEiv.n, 0.58]].map(([p, n, r]) => ({ p: r2(p), n: r2(n), r }));

  // Flow routes, in the direction of flow. Each item: a tube name and the part of
  // its curve to follow (t0 to t1; t1 < t0 runs it backwards).
  const flows = [
    { color: "#c0453f", r: 0.48, legs: [["ciaR", 0, 1], ["eiaR", 0, 0.4], ["graftArt", 1, 0]] },
    { color: "#4a63a1", r: 0.58, legs: [["graftVein", 0, 1], ["eivR", 0.3, 0], ["civR", 1, 0]] },
    { color: "#c99a22", r: 0.4, legs: [["graftUreter", 0, 1]] },
  ];

  const clean = ({ c, a, h, len, r, pelvis, part, mat }) => ({ part, mat, c: r2(c), a: r2(a), h: r2(h), len, r, pelvis: { p0: r2(pelvis.p0), dir: r2(pelvis.dir), plen: pelvis.plen } });
  return {
    trunk: TRUNK,
    wallOutline: superellipse(TRUNK.a, TRUNK.b, 3.1).map(([u, v]) => r2([u, Math.max(v, -TRUNK.cz + TRUNK.floor) + TRUNK.cz])),
    base: BASE,
    bladder: BLADDER,
    tubes,
    kidneys: kidneys.map(clean),
    sutures,
    flows,
    wall: wallFaceSvg(),
  };
}
