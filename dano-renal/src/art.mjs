// Face art drawn in a cut plane, rebuilt live from the damage model.
//
// Each function is self-contained (no imports, no outside helpers) because the
// page inlines it with Function.prototype.toString. Both take the damage record
// from model.mjs and return SVG markup in the face's own units (tenths of a
// world unit), u to the right and v down.

// The cut face of the kidney slice: a lengthwise (coronal) section with the
// poles left and right and the hilum in the middle of the top edge.
// Box 230 x 128, centre (115, 64). Drawn at healthy size; the group's scale
// shrinks it with the rest of the kidney.
export function sliceFace(d, { cysts = true, id = "sl" } = {}) {
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const mix = (a, b, f) => {
    const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f).toString(16).padStart(2, "0")).join("");
  };
  const cx = 115, cy = 64, A = 113, B = 62;
  const TAU = Math.PI * 2, TOP = -Math.PI / 2;
  const wrap = (x) => ((x + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const scarsAt = [0.55, 2.15, -2.55];
  // outer surface: ellipse, finely granular, dented at the scars
  const radial = (th) => {
    let k = 1 - d.granular * 0.011 * (0.5 + 0.5 * Math.sin(th * 53 + 0.6) * Math.sin(th * 17));
    for (const s of scarsAt) k -= d.scars * 0.07 * Math.max(0, 1 - Math.abs(wrap(th - s)) / 0.15) ** 1.4;
    return k;
  };
  // bean outline, the same formula as bean.mjs (BEAN), hilum notch at the top
  const BE = { a: 11.3, b: 6.2, bend: 0.16, dent: 0.42, dentW: 0.36 };
  const base = (th) => {
    const sl = Math.cos(th), top = Math.sin(th) < 0;
    const r = Math.sqrt(Math.max(0, 1 - sl * sl)) ** 0.92;
    const Y = BE.b * r * (top ? 1 : -1) + BE.b * BE.bend * (sl * sl - 0.35) - (top ? BE.b * BE.dent * Math.exp(-((sl / BE.dentW) ** 2)) : 0);
    return [cx + 10 * BE.a * sl, cy - 10 * Y];
  };
  const at = (th, inset = 0) => {
    const p = base(th), e = 0.004;
    const p1 = base(th + e), p0 = base(th - e);
    const tx = p1[0] - p0[0], ty = p1[1] - p0[1], L = Math.hypot(tx, ty) || 1;
    const k = inset + (1 - radial(th)) * B;
    return [p[0] - (ty / L) * k, p[1] + (tx / L) * k];
  };
  const ring = (inset, n = 240) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i / n) * TAU, inset);
      s += (i ? "L" : "M") + f1(x) + " " + f1(y);
    }
    return s + "Z";
  };
  const outer = ring(0);
  const cortexW = 20 * d.cortex;
  const cm = cortexW + 1.5;
  // sinus: an elongated middle space open to the hilum, filling with fat
  const g = (d.fat - 0.22) / 0.3;
  const sRx = A * (0.5 + 0.12 * g), sRy = B * (0.3 + 0.16 * g);
  const sCx = cx, sCy = cy - B * 0.2;
  const inSinus = (x, y) => ((x - sCx) / sRx) ** 2 + ((y - sCy) / sRy) ** 2 < 1;
  const cortexCol = mix("#b4513c", "#cfa58c", d.pale);
  const medHealthy = "#7c2a20";
  const medCol = mix(mix(medHealthy, "#b78d77", d.pale), cortexCol, d.blur * 0.85);
  const lineCol = mix("#5a2219", "#76604c", d.pale);
  const hil = base(-Math.PI / 2);
  const pelvisC = [cx, sCy + sRy * 0.05];
  let pyr = "", striae = "", cups = "", calyces = "", arcs = "", vess = "", rays = "";
  const cupAt = [], colAt = [];
  const n = 8, span = TAU - 1.5;
  for (let i = 0; i < n; i++) {
    const th = TOP + 0.75 + (span * (i + 0.5)) / n;
    const half = (span / n) * 0.4;
    const b0 = at(th - half, cm), b1 = at(th + half, cm), mid = at(th, cm);
    // papilla: march from the base towards the sinus centre until inside it
    let ap = mid;
    for (let s = 0; s <= 1; s += 0.02) {
      ap = [mid[0] + (sCx - mid[0]) * s, mid[1] + (sCy - mid[1]) * s];
      if (inSinus(ap[0], ap[1])) break;
    }
    const h = 0.7 + 0.3 * d.pyramid;
    const tip = [mid[0] + (ap[0] - mid[0]) * h, mid[1] + (ap[1] - mid[1]) * h];
    const side = (p, f) => [p[0] + (tip[0] - p[0]) * 0.55 + (mid[0] - tip[0]) * f, p[1] + (tip[1] - p[1]) * 0.55 + (mid[1] - tip[1]) * f];
    const c0 = side(b0, 0.08), c1 = side(b1, 0.08);
    pyr += `M${f1(b0[0])} ${f1(b0[1])}Q${f1(mid[0])} ${f1(mid[1])} ${f1(b1[0])} ${f1(b1[1])}Q${f1(c1[0])} ${f1(c1[1])} ${f1(tip[0])} ${f1(tip[1])}Q${f1(c0[0])} ${f1(c0[1])} ${f1(b0[0])} ${f1(b0[1])}Z`;
    for (const f of [-0.55, -0.18, 0.18, 0.55]) {
      const b = [mid[0] + (b1[0] - b0[0]) * f * 0.8, mid[1] + (b1[1] - b0[1]) * f * 0.8];
      striae += `M${f1(b[0])} ${f1(b[1])}L${f1(b[0] + (tip[0] - b[0]) * 0.8)} ${f1(b[1] + (tip[1] - b[1]) * 0.8)}`;
    }
    const dx = tip[0] - mid[0], dy = tip[1] - mid[1], L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    // minor calyx: a filled funnel whose rim wraps the papilla tip
    const P2 = (a, b) => [tip[0] + ux * a - uy * b, tip[1] + uy * a + ux * b];
    const rimL = P2(-0.6, 5.8), rimR = P2(-0.6, -5.8), neckL = P2(6.5, 2.5), neckR = P2(6.5, -2.5), inner = P2(3.6, 0);
    const q = (p) => `${f1(p[0])} ${f1(p[1])}`;
    cups += `M${q(rimL)}Q${q(inner)} ${q(rimR)}Q${q(P2(2.5, -6.8))} ${q(neckR)}L${q(neckL)}Q${q(P2(2.5, 6.8))} ${q(rimL)}Z`;
    cupAt.push(P2(6, 0));
    arcs += `M${f1(b0[0])} ${f1(b0[1])}Q${f1(mid[0])} ${f1(mid[1])} ${f1(b1[0])} ${f1(b1[1])}`;
    // interlobar artery: from the hilum up the column beside the pyramid
    const col = at(th + half * 1.25, cm);
    colAt.push(col);
    for (const f of [-0.5, 0, 0.5]) {
      const r0 = at(th + f * half * 2, 3), r1 = at(th + f * half * 2, cortexW - 1);
      rays += `M${f1(r0[0])} ${f1(r0[1])}L${f1(r1[0])} ${f1(r1[1])}`;
    }
  }
  // collecting system as a tree: the pelvis leaves the hilum, splits into an
  // upper and a lower major calyx along the sinus, and a short minor calyx
  // runs from the nearer major calyx to each cup
  const majY = sCy + sRy * 0.15;
  const majL = [cx - sRx * 0.72, sCy - sRy * 0.15], majR = [cx + sRx * 0.72, sCy - sRy * 0.15];
  // a point on a major calyx (a gentle curve from the pelvis to its end) at x
  const onMajor = (p) => {
    const end = p[0] < cx ? majL : majR;
    const f = Math.max(0.25, Math.min(1, Math.abs(p[0] - cx) / Math.abs(end[0] - cx)));
    return [cx + (end[0] - cx) * f, majY + (end[1] - majY) * f * f];
  };
  calyces += `M${f1(majL[0])} ${f1(majL[1])}Q${f1(cx - sRx * 0.36)} ${f1(majY + 2)} ${f1(cx)} ${f1(majY)}Q${f1(cx + sRx * 0.36)} ${f1(majY + 2)} ${f1(majR[0])} ${f1(majR[1])}`;
  for (const c of cupAt) {
    const a = onMajor(c);
    calyces += `M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}`;
  }
  const pelvisD = `M${f1(hil[0] - 4)} ${f1(hil[1] - 6)}C${f1(hil[0] - 4)} ${f1(hil[1] + 6)} ${f1(cx - 16)} ${f1(majY - 9)} ${f1(cx - 22)} ${f1(majY - 2)}Q${f1(cx)} ${f1(majY + 12)} ${f1(cx + 22)} ${f1(majY - 2)}C${f1(cx + 16)} ${f1(majY - 9)} ${f1(hil[0] + 4)} ${f1(hil[1] + 6)} ${f1(hil[0] + 4)} ${f1(hil[1] - 6)}Z`;
  // renal artery: enters at the hilum, splits into two branches along the top
  // of the sinus, and an interlobar artery runs from them up each column
  const brY = sCy - sRy * 0.55;
  const brL = [cx - sRx * 0.8, brY], brR = [cx + sRx * 0.8, brY];
  let trunk = `M${f1(hil[0] - 9)} ${f1(hil[1] - 4)}Q${f1(hil[0] - 9)} ${f1(brY)} ${f1(cx - 18)} ${f1(brY)}L${f1(brL[0])} ${f1(brL[1])}`;
  trunk += `M${f1(hil[0] - 9)} ${f1(brY - 2)}Q${f1(hil[0] - 2)} ${f1(brY + 1)} ${f1(cx + 18)} ${f1(brY)}L${f1(brR[0])} ${f1(brR[1])}`;
  for (const c of colAt) {
    const x = Math.max(brL[0], Math.min(brR[0], c[0]));
    vess += `M${f1(x)} ${f1(brY)}Q${f1((x + c[0]) / 2)} ${f1(brY + (c[1] - brY) * 0.2)} ${f1(c[0])} ${f1(c[1])}`;
  }

  // scars: pale fibrous wedges through the thinned cortex
  let scarD = "";
  for (const s of scarsAt) {
    const p0 = at(s - 0.17), p1 = at(s + 0.17), pm = at(s), q0 = at(s - 0.07, cortexW * 0.9 + 2), q1 = at(s + 0.07, cortexW * 0.9 + 2);
    scarD += `M${f1(p0[0])} ${f1(p0[1])}Q${f1(pm[0])} ${f1(pm[1])} ${f1(p1[0])} ${f1(p1[1])}Q${f1(q1[0])} ${f1(q1[1])} ${f1(q1[0])} ${f1(q1[1])}Q${f1((q0[0] + q1[0]) / 2)} ${f1((q0[1] + q1[1]) / 2)} ${f1(q0[0])} ${f1(q0[1])}Z`;
  }
  // late cysts in the cortex, some bulging at the surface
  let cystD = "";
  if (cysts && d.cysts > 0.01) {
    for (const [th, inset, size] of [[3.0, 0.45, 1], [0.15, 0.4, 0.75], [1.35, 0.55, 0.9], [-2.2, 0.35, 0.6], [2.5, 0.2, 0.5]]) {
      const r = (2 + 7.5 * size) * d.cysts;
      const [x, y] = at(th, (cortexW + 2) * inset);
      cystD += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#e7f0ef" stroke="#8ea6a5" stroke-width="1.1"/><circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" r="${f1(r * 0.22)}" fill="#fff" opacity=".8"/>`;
    }
  }
  const art = 1 - d.arteries * 0.55;
  const fatBlobs = [[-0.55, 0.1], [0.55, 0.15], [-0.25, 0.45], [0.3, -0.35], [0.05, 0.5]];
  return `<clipPath id="${id}-clip"><path d="${outer}"/></clipPath>
  <path d="${outer}" fill="${cortexCol}"/>
  <g clip-path="url(#${id}-clip)">
    <path d="${rays}" stroke="${medHealthy}" stroke-width="1" opacity="${f1(0.4 * (1 - d.blur))}"/>
    <path d="${vess}" fill="none" stroke="#b33a36" stroke-width="${f1(2.4 * art)}" stroke-linecap="round"/>
    <path d="${pyr}" fill="${medCol}"/>
    <path d="${striae}" stroke="${mix("#5f1d15", medCol, d.blur * 0.9)}" stroke-width="1" opacity="${f1(0.5 * (1 - d.blur) + 0.12)}"/>
    <path d="${arcs}" fill="none" stroke="#a52c2c" stroke-width="${f1(2.2 * art)}" opacity="${f1(0.9 - 0.4 * d.blur)}"/>
    <ellipse cx="${f1(sCx)}" cy="${f1(sCy)}" rx="${f1(sRx)}" ry="${f1(sRy)}" fill="#f1d891"/>
    <path d="M${f1(cx - 22)} 0L${f1(cx + 22)} 0L${f1(cx + 26)} ${f1(sCy)}L${f1(cx - 26)} ${f1(sCy)}Z" fill="#f1d891"/>
    <g fill="#e9c86e" opacity=".55">${fatBlobs.map(([u, v]) => `<circle cx="${f1(sCx + u * sRx)}" cy="${f1(sCy + v * sRy)}" r="${f1(5 + 6 * g)}"/>`).join("")}</g>
    <clipPath id="${id}-sinus"><ellipse cx="${f1(sCx)}" cy="${f1(sCy)}" rx="${f1(sRx)}" ry="${f1(sRy)}"/></clipPath>
    <path d="${vess}" clip-path="url(#${id}-sinus)" fill="none" stroke="#b33a36" stroke-width="${f1(2.2 * art)}" stroke-linecap="round"/>
    <path d="${trunk}" fill="none" stroke="#b33a36" stroke-width="${f1(3.2 * art)}" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#b9a68c" stroke="#b9a68c" stroke-width="4.2" stroke-linejoin="round"><path d="${pelvisD}"/><path d="${cups}"/></g>
    <path d="${calyces}" fill="none" stroke="#b9a68c" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#f4eee4" stroke="#f4eee4" stroke-width="1.8" stroke-linejoin="round"><path d="${pelvisD}"/><path d="${cups}"/></g>
    <path d="${calyces}" fill="none" stroke="#f4eee4" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${scarD}" fill="${mix(cortexCol, "#e8dcd0", 0.6)}" opacity="${f1(d.scars * 0.9)}"/>
    <path d="${scarD}" fill="none" stroke="#b5a091" stroke-width=".6" opacity="${f1(d.scars * 0.6)}"/>
    <g class="cyst">${cystD}</g>
  </g>
  <path d="${outer}" fill="none" stroke="${lineCol}" stroke-width="1.6"/>
  <path d="${ring(cm)}" fill="none" stroke="${lineCol}" stroke-width=".6" opacity="${f1(0.3 * (1 - d.blur))}"/>`;
}

// The cut face of the tissue block: cortex under a microscope, as a drawing.
// Box 400 x 260. Glomeruli scar, tubules shrink, scar tissue spreads between
// them, the small artery's wall thickens and its opening narrows.
export function tissueFace(d) {
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const mix = (a, b, f) => {
    const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f).toString(16).padStart(2, "0")).join("");
  };
  const ramp = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const W = 400, H = 260;
  const glom = [[78, 78, 0.1], [228, 62, 0.55], [312, 182, 0.3], [128, 198, 0.8]];
  const artery = [352, 66];
  // tubule positions: jittered grid, kept clear of glomeruli and the artery
  const tub = [];
  for (let gy = 22; gy < H; gy += 44) {
    for (let gx = 20 + ((gy / 44) % 2) * 20; gx < W; gx += 42) {
      const x = gx + (rnd() - 0.5) * 12, y = gy + (rnd() - 0.5) * 12;
      if (glom.some(([a, b]) => Math.hypot(x - a, y - b) < 54)) continue;
      if (Math.hypot(x - artery[0], y - artery[1]) < 46) continue;
      tub.push([x, y, rnd()]);
    }
  }
  const bg = mix("#f6e1d9", "#eee2da", d.fibrosis * 0.6);
  let out = `<clipPath id="kd-tf-clip"><rect width="${W}" height="${H}"/></clipPath><rect width="${W}" height="${H}" fill="${bg}"/><g clip-path="url(#kd-tf-clip)">`;
  // scar tissue (fibrosis): wavy strands that thicken and multiply
  const strands = 22;
  let fib = "";
  seed = 31;
  for (let i = 0; i < strands; i++) {
    const on = ramp(d.fibrosis, i / strands * 0.85, i / strands * 0.85 + 0.15);
    const y = rnd() * H, x0 = rnd() * W * 0.4 - 40, len = 160 + rnd() * 200, amp = 6 + rnd() * 10;
    if (on <= 0) continue;
    let p = `M${f1(x0)} ${f1(y)}`;
    for (let s = 1; s <= 6; s++) p += `Q${f1(x0 + len * (s - 0.5) / 6)} ${f1(y + (s % 2 ? amp : -amp))} ${f1(x0 + len * s / 6)} ${f1(y + (rnd() - 0.5) * 8)}`;
    fib += `<path d="${p}" stroke-width="${f1(2 + 7 * on * d.fibrosis)}" opacity="${f1(0.25 + 0.5 * on)}"/>`;
  }
  out += `<g fill="none" stroke="#b9c2cc" stroke-linecap="round">${fib}</g>`;
  // small blood vessels between tubules, fewer as scar tissue spreads
  seed = 53;
  let caps = "";
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = rnd() * H, keep = rnd();
    if (keep < d.fibrosis * 0.7) continue;
    if (glom.some(([a, b]) => Math.hypot(x - a, y - b) < 40)) continue;
    caps += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.4" ry="2.4" fill="#d9605f" stroke="#a63f42" stroke-width=".8"/>`;
  }
  out += caps;
  // tubules: a ring of cells round an open middle; atrophy shrinks and flattens them
  let tubs = "";
  for (const [i, [x, y, r0]] of tub.entries()) {
    const hit = ramp(d.atrophy, r0 * 0.7, r0 * 0.7 + 0.3);
    const dilated = i % 9 === 4 && d.atrophy > 0.5;
    const R = dilated ? 17 + 3 * d.atrophy : 17 * (1 - 0.42 * hit);
    const lumen = dilated ? R - 4 : Math.max(1.2, 6 * (1 - 0.75 * hit));
    const wall = 1 + 2.4 * hit;
    const cell = mix("#efb4a4", "#e8c9bc", hit);
    tubs += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="${cell}" stroke="#c88a7e" stroke-width="${f1(wall)}"/>`;
    if (!dilated) {
      const n = 7;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + r0 * 3;
        const rr = (R + lumen) / 2;
        tubs += `<circle cx="${f1(x + Math.cos(a) * rr)}" cy="${f1(y + Math.sin(a) * rr)}" r="${f1(1.6 * (1 - 0.35 * hit))}" fill="#7d5a78"/>`;
      }
    }
    tubs += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(lumen)}" fill="${dilated ? "#ec9fa6" : "#fbf1ec"}"${dilated ? ' stroke="#c46e76" stroke-width="1"' : ""}/>`;
  }
  out += tubs;
  // glomeruli: a capsule round a tuft of capillary loops; scarring turns the
  // tuft into a pale solid ball and thickens the capsule
  let gl = "";
  for (const [x, y, th] of glom) {
    const s = ramp(d.sclerosed, th * 0.8, th * 0.8 + 0.32);
    const R = 34 * (1 - 0.22 * s);
    gl += `<circle cx="${x}" cy="${y}" r="${f1(R)}" fill="#fcefe9" stroke="#cf9d92" stroke-width="${f1(2 + 5 * s)}"/>`;
    const tuft = R - 6 - 2 * (1 - s);
    gl += `<circle cx="${x}" cy="${y}" r="${f1(tuft)}" fill="${mix("#e7a3a0", "#ead6cf", s)}"/>`;
    seed = Math.round(x * 13 + y);
    let loops = "";
    for (let k = 0; k < 15; k++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (tuft - 6);
      loops += `<circle cx="${f1(x + Math.cos(a) * rr)}" cy="${f1(y + Math.sin(a) * rr)}" r="${f1(4.6 + rnd() * 1.4)}"/>`;
    }
    gl += `<g fill="#fbe8e6" stroke="#b9464c" stroke-width="1.5" opacity="${f1(1 - s)}">${loops}</g>`;
    gl += `<circle cx="${x}" cy="${y}" r="${f1(tuft)}" fill="none" stroke="${mix("#b9464c", "#c9aaa2", s)}" stroke-width="1.2"/>`;
    // hyaline scar lines once scarred
    if (s > 0.05) gl += `<path d="M${x - tuft * 0.6} ${y - 4}q${f1(tuft * 0.6)} -8 ${f1(tuft * 1.2)} 0M${x - tuft * 0.5} ${y + 8}q${f1(tuft * 0.5)} 6 ${f1(tuft)} 0" fill="none" stroke="#d8bcb3" stroke-width="2" opacity="${f1(s)}"/>`;
  }
  out += gl;
  // small artery: muscle wall thickens, opening narrows
  const [ax, ay] = artery;
  const aR = 34, lumen = 15 - 9 * d.arteries;
  out += `<circle cx="${ax}" cy="${ay}" r="${aR}" fill="#e7a69b" stroke="#b46c63" stroke-width="1.6"/>`;
  out += `<circle cx="${ax}" cy="${ay}" r="${f1(lumen + 4 + 3 * d.arteries)}" fill="${mix("#f2c7bd", "#f0dcd3", d.arteries)}"/>`;
  out += `<circle cx="${ax}" cy="${ay}" r="${f1(lumen)}" fill="#c9454b" stroke="#8e2f34" stroke-width="1"/>`;
  out += `<g fill="#ee8c8e" stroke="#a43f45" stroke-width=".5">${[[-0.4, -0.2], [0.3, 0.25], [0.1, -0.45]].map(([u, v]) => `<ellipse cx="${f1(ax + u * lumen)}" cy="${f1(ay + v * lumen)}" rx="${f1(Math.min(5, lumen * 0.42))}" ry="${f1(Math.min(3.6, lumen * 0.3))}"/>`).join("")}</g>`;
  let rings = "";
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const r0 = lumen + 6 + 3 * d.arteries, r1 = aR - 3;
    rings += `M${f1(ax + Math.cos(a) * r0)} ${f1(ay + Math.sin(a) * r0)}L${f1(ax + Math.cos(a + 0.12) * r1)} ${f1(ay + Math.sin(a + 0.12) * r1)}`;
  }
  out += `<path d="${rings}" stroke="#c98078" stroke-width="1" opacity=".6"/>`;
  // inflammatory cells: small dark dots, most in the middle stages
  seed = 97;
  let inf = "";
  const n = Math.round(30 * d.inflammation);
  for (let i = 0; i < n; i++) {
    const cxs = [150, 260, 60][i % 3], cys = [130, 120, 160][i % 3];
    inf += `<circle cx="${f1(cxs + (rnd() - 0.5) * 70)}" cy="${f1(cys + (rnd() - 0.5) * 60)}" r="2.6" fill="#55456e"/>`;
  }
  out += inf;
  out += `</g><rect width="${W}" height="${H}" fill="none" stroke="#9c7468" stroke-width="2"/>`;
  return out;
}
