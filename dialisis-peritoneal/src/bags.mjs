// Draws a bag's contents at a level (0..1): a fluid prism under a film prism.
// Runs in Node for the first paint and in the page (kit inlined) each frame.
export function bagSvg(kit, P, plan, z, h, level, fluid) {
  const l = Math.max(0, Math.min(1, level));
  const inner = { x: plan.x + 0.7, y: plan.y + 0.7, w: plan.w - 1.4, d: plan.d - 1.4, r: Math.max(0.5, plan.r - 0.7) };
  const fh = Math.max(0.01, h * l);
  let out = "";
  if (l > 0.005) out += `<g class="m-${fluid}">${kit.solidSvg(kit.slabOf(inner, z, fh, P, 4, 0), { tone: "mid", crease: "faint" })}</g>`;
  if (l < 0.995) out += `<g class="m-film">${kit.solidSvg(kit.slabOf(plan, z + fh, h - fh, P, 4, 0.3), { tone: "mid" })}</g>`;
  else out += `<g class="m-film" opacity=".0"></g>`;
  // label window and gradation ticks on the face towards the viewer
  return out;
}
