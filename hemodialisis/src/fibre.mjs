// Fig 2: one fibre cut lengthwise, drawn flat. Blood runs right in the middle,
// dialysate runs left above and below; the two walls are the membrane.
export const W2 = 600;
export const H2 = 300;
export const LANES = {
  top: [40, 100], // dialysate
  blood: [118, 182],
  bottom: [200, 260], // dialysate
  wallTop: [100, 118],
  wallBot: [182, 200],
  x0: 30,
  x1: 570,
};

function wall(y0, y1) {
  const pores = [];
  for (let x = 44; x < 560; x += 14) pores.push(`<rect class="f-pore" x="${x}" y="${y0}" width="4.5" height="${y1 - y0}" rx="2"/>`);
  return `<rect class="f-wall" x="${LANES.x0}" y="${y0}" width="${LANES.x1 - LANES.x0}" height="${y1 - y0}"/>${pores.join("")}<path class="f-wall-edge" d="M${LANES.x0} ${y0}H${LANES.x1}M${LANES.x0} ${y1}H${LANES.x1}"/>`;
}

function chevrons(y, dir, cls) {
  const out = [];
  for (let x = 90; x < 560; x += 120) {
    const t = dir > 0 ? x : 600 - x;
    out.push(`<path class="f-chev ${cls}" d="M${t - 5 * dir} ${y - 5}L${t + 2 * dir} ${y}L${t - 5 * dir} ${y + 5}"/>`);
  }
  return out.join("");
}

export function fibreSvg(label) {
  const { top, blood, bottom, x0, x1 } = LANES;
  return `<svg class="f-svg" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="g-used" x1="0" x2="1"><stop offset="0" class="st-used"/><stop offset="1" class="st-fresh"/></linearGradient>
    <linearGradient id="g-blood" x1="0" x2="1"><stop offset="0" class="st-dirty"/><stop offset="1" class="st-clean"/></linearGradient>
    <clipPath id="clip-fibre"><rect x="${x0}" y="${top[0]}" width="${x1 - x0}" height="${bottom[1] - top[0]}"/></clipPath>
  </defs>
  <rect class="f-dial" x="${x0}" y="${top[0]}" width="${x1 - x0}" height="${top[1] - top[0]}" fill="url(#g-used)"/>
  <rect class="f-dial" x="${x0}" y="${bottom[0]}" width="${x1 - x0}" height="${bottom[1] - bottom[0]}" fill="url(#g-used)"/>
  <rect class="f-blood" x="${x0}" y="${blood[0]}" width="${x1 - x0}" height="${blood[1] - blood[0]}" fill="url(#g-blood)"/>
  ${wall(LANES.wallTop[0], LANES.wallTop[1])}
  ${wall(LANES.wallBot[0], LANES.wallBot[1])}
  ${chevrons((top[0] + top[1]) / 2, -1, "dial")}${chevrons((bottom[0] + bottom[1]) / 2, -1, "dial")}${chevrons((blood[0] + blood[1]) / 2, 1, "blood")}
  <g clip-path="url(#clip-fibre)" data-part="particles"></g>
  <rect class="f-frame" x="${x0}" y="${top[0]}" width="${x1 - x0}" height="${bottom[1] - top[0]}" rx="3"/>
  <path class="f-cut" d="M${x0} ${top[0]}v${bottom[1] - top[0]}M${x1} ${top[0]}v${bottom[1] - top[0]}"/>
</svg>`;
}
