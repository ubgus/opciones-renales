// The two close-ups as teaching specimens on display stands.
//
// Each specimen is a block whose cut face points at the viewer. The section is
// drawn in that face's own plane (a 2D matrix), in millimetres with u to the
// right and v down, so the page can move the fluid level and the particles in
// plain face coordinates.

import { builder, k, G, A } from "./iso.mjs";

const f1 = (v) => Number(v.toFixed(1));

function standFor(b, plan, { label = true } = {}) {
  const { S, Ln, Dots, at } = b;
  let svg = `<path class="iso-halo" d="${k.haloOf(plan, -6, 6, b.P)}"/>`;
  const feet = k.corners(plan, 6).sort((p, q) => k.depthOf([...p, 0], b.P) - k.depthOf([...q, 0], b.P));
  for (const [x, y] of feet) svg += b.wrap("dark", S(k.cylinder(x, y, 1.8, -6, 2, b.P, 20), { tone: "lo" }));
  svg += b.wrap("base", S(k.slabOf(plan, -4, 4, b.P, 6, 0.6), { tone: "mid", inner: Ln(k.sideSeam(plan, -2, b.P, 6), { tone: "faint" }) }));
  svg += b.wrap("base", Ln(k.planOutline(k.insetPlan(plan, 1.6), 0, b.P, 6), { tone: "faint" }));
  const screws = k.corners(plan, 3);
  svg += b.wrap("base", Dots(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5, tone: "mid" }));
  if (label) {
    const lp = { x: plan.x + plan.w - 15, y: plan.y + plan.d - 6.2, w: 11, d: 4, r: 0.4 };
    svg += b.wrap("trim", S(k.slabOf(lp, 0, 0.4, b.P, 2), { tone: "mid", crease: "none" }));
    svg += b.wrap("trim", Ln([0, 1, 2].map((i) => k.lineOnTop([lp.x + 1.4, lp.y + 1 + i * 1], [lp.x + lp.w - 1.4 - i * 2.4, lp.y + 1 + i * 1], 0.4, b.P)).join(""), { tone: "mid", free: true }));
  }
  b.ground(svg, A.slab(plan, -6, 6, { name: "stand.base" }, 6));
}

// Convex superellipse outline, centred, for the trunk section.
function trunkOutline(a, bh, p = 2.7, n = 72) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    out.push([a * Math.sign(c) * Math.abs(c) ** (2 / p), bh * Math.sign(s) * Math.abs(s) ** (2 / p)]);
  }
  return out;
}

const pathOf = (pts, closed = true) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}${closed ? "Z" : ""}`;
function spline(points, closed = false) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(points[0][0])} ${f1(points[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/* ------------------------------------------------------------ abdomen */

export const ABDOMEN_VIEW = { w: 420, h: 390 };
// section in millimetres: half-width 150, half-height 165, centred at (0, 165)
const AB = { a: 150, b: 165, depth: 9, top: 6 };

export function abdomenSpecimen({ prefix = "pd" } = {}) {
  const outline = trunkOutline(AB.a, AB.b);
  const H = (AB.b * 2) / 10;
  const base = { x: -21, y: -10, w: 42, d: 22, r: 2 };
  const pts = [...k.boxCorners(base, -6, 0), [-15, 0, AB.top + H], [15, 0, AB.top + H], [-15, -AB.depth, AB.top + H], [22, 4, AB.top + 20]];
  const P = k.fitProjection(pts, ABDOMEN_VIEW.w, ABDOMEN_VIEW.h, { pad: 16, azimuth: 60, elevation: 24 });
  const b = builder(P, "abd");
  standFor(b, base);
  // two cradle blocks hold the slice upright
  for (const x of [-10, 10]) b.box("cradle", { x: x - 2.2, y: -AB.depth - 1.6, w: 4.4, d: AB.depth + 3.2, r: 0.8 }, 0, AB.top + 1.2, { mat: "trim", steps: 2, bevel: 0.3 });
  // the slice: outline in the x-z plane, extruded towards the viewer (y = 0 is the cut face)
  const F = G.frameOf([0, 0, AB.top + AB.b / 10], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const poly = outline.map(([u, v]) => [u / 10, -v / 10]);
  b.prism("slice", F, poly, -AB.depth, 0, { mat: "skin" });
  // capped transfer set leaving the right flank of the slice
  const exit = [AB.a / 10 * 0.93, -AB.depth / 2, AB.top + AB.b / 10 - 3];
  b.tube("transfer", [exit, [exit[0] + 3.4, exit[1], exit[2] + 0.6], [exit[0] + 5.4, exit[1], exit[2] + 4]], 0.45, { bend: 1.6, maxLength: 6 });
  b.turned("transfer.cap", G.frameAlong([exit[0] + 5.4, exit[1], exit[2] + 4], G.unit3([0.35, 0, 1])), [[0, 0.8], [1.8, 0.8], [1.8, 0.6], [2.6, 0.6]], { mat: "port" });
  const art = abdomenFace(outline);
  const m = b.planeMatrix([0, 0.02, AB.top + H], [0.1, 0, 0], [0, 0, -0.1]);
  const body = b.render();
  return `<svg class="${prefix}-svg ${prefix}-abdomen-svg iso-svg" viewBox="0 0 ${ABDOMEN_VIEW.w} ${ABDOMEN_VIEW.h}" role="img" aria-label="" data-label="labelAbdomen">${body}<g transform="${m}" class="abd-face">${art}</g></svg>`;
}

// The cut face, in mm: u right, v down, origin at the top centre.
function abdomenFace(outline) {
  const skin = outline.map(([u, v]) => [u, AB.b - v]);
  const scale = (s) => skin.map(([u, v]) => [u * s, AB.b + (v - AB.b) * s]);
  const fat = scale(0.95), muscle = scale(0.88), cavity = scale(0.82);
  const cavD = pathOf(cavity);
  const clip = "abd-cavity";
  const FT = 84, FH = 236; // fluid: full level reaches FT, empty sits at FT + FH
  // colon frame with haustra, and small-bowel loops, as 2D tubes on the face
  const tubeD = (pts, w, tone, cls = "") =>
    `<path d="${spline(pts)}" fill="none" stroke="${tone[0]}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"${cls}/>` +
    `<path d="${spline(pts)}" fill="none" stroke="${tone[1]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${spline(pts)}" fill="none" stroke="${tone[2]}" stroke-width="${w * 0.55}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1.6 -2.2)"/>` +
    `<path d="${spline(pts)}" fill="none" stroke="${tone[3]}" stroke-width="${w * 0.18}" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(-3 -4)"/>`;
  const COLON = ["#9c5a4b", "#c0806a", "#d39780", "#e8b8a3"];
  const SMALL = ["#a85f52", "#c97967", "#dc927f", "#f2baa8"];
  const colon = [[-86, 262], [-96, 200], [-98, 140], [-88, 92], [-50, 70], [0, 64], [50, 70], [88, 92], [98, 140], [96, 200], [86, 250], [58, 278], [26, 282]];
  const haustra = [];
  for (let i = 1; i < colon.length; i++) {
    const [ax, ay] = colon[i - 1], [bx, by] = colon[i];
    const len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
    for (const t of [0.33, 0.66]) {
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      haustra.push(`M${f1(x + nx * 11)} ${f1(y + ny * 11)}Q${f1(x + (bx - ax) / len * 3)} ${f1(y + (by - ay) / len * 3)} ${f1(x - nx * 11)} ${f1(y - ny * 11)}`);
    }
  }
  const small = [[-52, 104], [-6, 96], [44, 106], [58, 126], [12, 136], [-44, 132], [-62, 156], [-26, 174], [34, 168], [64, 188], [40, 210], [-14, 206], [-58, 222], [-40, 248], [12, 244], [50, 254]];
  // catheter: through the right wall low down, cuff in the muscle, coil in the pelvis
  const cat = [[142, 186], [126, 196], [112, 210], [96, 228], [70, 252], [30, 272], [-6, 282]];
  const coil = "M-6 282C-20 284 -30 276 -30 264C-30 252 -18 246 -8 248C2 250 4 262 -2 268C-8 272 -14 268 -12 262";
  const pelvisL = [[-120, 214], [-80, 232], [-54, 270], [-52, 304], [-84, 304], [-116, 276], [-124, 244]];
  const pelvisR = pelvisL.map(([u, v]) => [-u, v]);
  return `
  <clipPath id="${clip}"><path d="${cavD}"/></clipPath>
  <path d="${pathOf(skin)}" fill="#e2a988" stroke="#9c6447" stroke-width="2"/>
  <path d="${pathOf(fat)}" fill="#f4dcaa"/>
  <path d="${pathOf(muscle)}" fill="#c77467"/>
  <path d="${pathOf(muscle)}" fill="none" stroke="#a5574d" stroke-width="12" stroke-dasharray="1.2 4" opacity=".5"/>
  <path d="${cavD}" fill="#f7e3da"/>
  <g clip-path="url(#${clip})">
    <path d="M-160 0H160V70C110 44 60 36 0 36S-110 44 -160 70Z" fill="#eab8ab" opacity=".7"/>
    <g fill="#ebdfc8" stroke="#b9a07e" stroke-width="1.4" opacity=".75"><path d="${spline(pelvisL, true)}"/><path d="${spline(pelvisR, true)}"/></g>
    <rect data-fill="abdomen" data-top="${FT}" data-h="${FH}" x="-160" y="${FT}" width="320" height="${FH}" fill="#93cfc7" opacity=".82"/>
    <rect data-fill-surface="abdomen" data-top="${FT}" data-h="${FH}" x="-160" y="${FT}" width="320" height="2.4" fill="#f0fcfa"/>
    <path d="M0 206C-20 176 -30 140 -32 110M0 206C4 176 12 140 22 112M0 206C-26 214 -44 226 -52 240M0 206C24 216 42 228 48 246" fill="none" stroke="#d7998b" stroke-width="2" opacity=".55"/>
    ${tubeD(colon, 24, COLON)}
    <path d="${haustra.join("")}" fill="none" stroke="#9c5a4b" stroke-width="1.3" opacity=".6"/>
    <ellipse cx="-86" cy="268" rx="15" ry="12" fill="#c0806a" stroke="#9c5a4b" stroke-width="1.6"/>
    ${tubeD(small, 17, SMALL)}
    <g fill="#fff" opacity=".55"><circle cx="-112" cy="180" r="2.2"/><circle cx="110" cy="196" r="1.8"/><circle cx="-60" cy="292" r="1.6"/><circle cx="70" cy="288" r="2"/></g>
  </g>
  <path d="${cavD}" fill="none" stroke="#5fb0a8" stroke-width="2.4" stroke-dasharray="4 4"/>
  <path d="${spline(cat)}" fill="none" stroke="#7f9696" stroke-width="6.4" stroke-linecap="round"/>
  <path d="${spline(cat)}" fill="none" stroke="#eef4f3" stroke-width="3.2" stroke-linecap="round"/>
  <path d="${coil}" fill="none" stroke="#7f9696" stroke-width="6.4" stroke-linecap="round"/>
  <path d="${coil}" fill="none" stroke="#eef4f3" stroke-width="3.2" stroke-linecap="round"/>
  <g fill="#6f8585"><circle cx="-24" cy="252" r="1.2"/><circle cx="-31" cy="262" r="1.2"/><circle cx="-27" cy="276" r="1.2"/><circle cx="-15" cy="282" r="1.2"/><circle cx="-4" cy="262" r="1.2"/></g>
  <g transform="translate(120 202) rotate(-42)"><rect x="-8" y="-6.5" width="16" height="13" rx="3" fill="#e7d8c1" stroke="#a58e70" stroke-width="1.2"/><path d="M-4-6.5v13M0-6.5v13M4-6.5v13" stroke="#c2ab8b" stroke-width="1"/></g>
  <path d="${pathOf(skin)}" fill="none" stroke="#9c6447" stroke-width="2"/>`;
}

/* ------------------------------------------------------------ membrane */

export const MEMBRANE_VIEW = { w: 420, h: 390 };
// block face in mm: 400 wide, 300 tall; layers from the top
export const LAYERS = { wall: [0, 18], tissue: [18, 120], lining: [120, 146], dialysate: [146, 300] };

export function membraneSpecimen({ prefix = "pd", particle = "mem-particle" } = {}) {
  const W = 40, D = 16, Hh = 30, Z = 4;
  const base = { x: -24, y: -D - 4, w: 48, d: D + 10, r: 2 };
  const capR = 3.2;
  const pts = [...k.boxCorners(base, -6, 0), [-W / 2 - 2, 0, Z + Hh + capR * 2], [W / 2 + 2, -D, Z + Hh + capR * 2], [-W / 2 - 2, -D, Z + Hh + capR * 2]];
  const P = k.fitProjection(pts, MEMBRANE_VIEW.w, MEMBRANE_VIEW.h, { pad: 14, azimuth: 60, elevation: 24 });
  const b = builder(P, "mem");
  standFor(b, base);
  // tray holding the dialysate layer, then the tissue block above it
  b.box("block", { x: -W / 2, y: -D, w: W, d: D, r: 0.4 }, Z, Hh, { mat: "tissue", steps: 2, bevel: 0.3 });
  // capillary lying across the top, cut open at the front so its blood shows
  const capF = G.frameAlong([-W / 2 - 2, -D / 2, Z + Hh + capR], [1, 0, 0]);
  b.turned("capillary", capF, [[0, capR], [W + 4, capR]], { mat: "capillary" });
  const art = membraneFace().replaceAll('class="mem-particle', `class="${particle}`);
  const m = b.planeMatrix([-W / 2, 0.02, Z + Hh], [0.1, 0, 0], [0, 0, -0.1]);
  const side = b.planeMatrix([W / 2 + 0.02, 0, Z + Hh], [0, -0.1, 0], [0, 0, -0.1]);
  // red cells seen through the vessel's open far end, drawn as a ring on its +x cap
  const capEnd = G.add3(capF.o, G.mul3(capF.a, W + 4));
  const ring = G.circleOf(G.frameAlong(capEnd, [1, 0, 0]), 0, capR * 0.72, P, 40);
  const cells = [[0.3, 0.2], [-0.35, -0.1], [0.05, -0.45], [-0.1, 0.42]].map(([u, v]) => b.at(G.add3(capEnd, [0.05, u * capR, v * capR])));
  const lumen = `<path d="${ring}" fill="#c9545a" stroke="#7e2b31" stroke-width=".6"/>` + cells.map(([x, y]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="1.9" fill="#e9898b" stroke="#a43f45" stroke-width=".5"/>`).join("");
  const body = b.render();
  return `<svg class="${prefix}-svg ${prefix}-membrane-svg iso-svg" viewBox="0 0 ${MEMBRANE_VIEW.w} ${MEMBRANE_VIEW.h}" role="img" aria-label="" data-label="labelMembrane">${body}<g transform="${side}" class="mem-side">${membraneSide(D * 10)}</g><g transform="${m}" class="mem-face">${art}</g>${lumen}</svg>`;
}

// Same layer bands on the block's right-hand face, without the moving particles.
function membraneSide(width) {
  const [w0, w1] = LAYERS.wall, [t0, t1] = LAYERS.tissue, [l0, l1] = LAYERS.lining, [d0, d1] = LAYERS.dialysate;
  return `<rect x="0" y="${w0}" width="${width}" height="${w1 - w0}" fill="#d49088"/>
  <rect x="0" y="${t0}" width="${width}" height="${t1 - t0}" fill="#e3c6bd"/>
  <rect x="0" y="${l0}" width="${width}" height="${l1 - l0}" fill="#c78f84"/>
  <rect x="0" y="${d0}" width="${width}" height="${d1 - d0}" fill="#e3cb9f"/>
  <path d="M0 ${w1}H${width}M0 ${t1}H${width}M0 ${l1}H${width}" stroke="#a87c70" stroke-width="1.2" opacity=".8"/>
  <rect x="0" y="0" width="${width}" height="300" fill="none" stroke="#9c7468" stroke-width="2"/>`;
}

function membraneFace() {
  const [w0, w1] = LAYERS.wall, [t0, t1] = LAYERS.tissue, [l0, l1] = LAYERS.lining, [d0, d1] = LAYERS.dialysate;
  const waste = Array.from({ length: 8 }, (_, i) => {
    const x = 26 + ((i * 47) % 350);
    return `<circle class="mem-particle" data-kind="waste" data-x="${x}" data-y0="6" data-y1="${d1 - 18}" data-phase="${((i * 0.137) % 1).toFixed(3)}" cx="${x}" cy="6" r="${i % 2 ? 4.4 : 5.4}" fill="#475b53"/>`;
  });
  const water = Array.from({ length: 10 }, (_, i) => {
    const x = 20 + ((i * 39) % 360);
    return `<path class="mem-particle mem-water" data-kind="water" data-x="${x}" data-y0="4" data-y1="${d1 - 14}" data-phase="${((i * 0.113 + 0.05) % 1).toFixed(3)}" d="M${x} 0c6 10 8 16 0 22-8-6-6-12 0-22z" fill="#4f94d0"/>`;
  });
  const glucose = Array.from({ length: 7 }, (_, i) => {
    const x = 34 + ((i * 53) % 345);
    return `<g class="mem-particle" data-kind="glucose" data-x="${x}" data-y0="${d1 - 20}" data-y1="8" data-phase="${((i * 0.147 + 0.3) % 1).toFixed(3)}"><rect x="${x - 5.5}" y="${d1 - 25.5}" width="11" height="11" rx="2.5" transform="rotate(45 ${x} ${d1 - 20})" fill="#d69a42"/></g>`;
  });
  const cells = Array.from({ length: 13 }, (_, i) => `<ellipse cx="${16 + i * 30}" cy="${l0 + 9 + (i % 2) * 7}" rx="11" ry="4.4" fill="#e9a89a" opacity=".75"/>`).join("");
  const wallCells = Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 32} ${w0 + 2}c4 5 4 10 0 14"/>`).join("");
  const fibres = [40, 70, 98].map((y) => `<path d="M0 ${y}c30 10 60 10 90 0s60-10 90 0 60 10 90 0 60-10 90 0 30 6 40 4"/>`).join("");
  const slits = Array.from({ length: 10 }, (_, i) => `<path d="M${36 + i * 37} ${l0 + 4}v${l1 - l0 - 8}"/>`).join("");
  return `
  <rect x="0" y="${w0}" width="400" height="${w1 - w0}" fill="#e8a9a0"/>
  <rect x="0" y="${t0}" width="400" height="${t1 - t0}" fill="#f4dfd8"/>
  <rect x="0" y="${l0}" width="400" height="${l1 - l0}" fill="#dca69b"/>
  <rect x="0" y="${d0}" width="400" height="${d1 - d0}" fill="#f2deb8"/>
  <g fill="none" stroke="#c2877d" stroke-width="1.4" opacity=".8">${wallCells}</g>
  <g fill="none" stroke="#dbaea4" stroke-width="1.6" opacity=".7">${fibres}</g>
  ${cells}
  <g fill="#d9a24d" opacity=".32">${Array.from({ length: 14 }, (_, i) => `<circle cx="${24 + i * 27}" cy="${d0 + 40 + (i % 3) * 30}" r="3.2"/>`).join("")}</g>
  ${waste.join("")}${water.join("")}${glucose.join("")}
  <g stroke="#a9776c" stroke-width="2" opacity=".6">${slits}</g>
  <path d="M0 ${w1}H400M0 ${t1}H400M0 ${l1}H400" stroke="#b78f84" stroke-width="1.2" opacity=".8"/>
  <rect x="0" y="0" width="400" height="300" fill="none" stroke="#9c7468" stroke-width="2"/>`;
}
