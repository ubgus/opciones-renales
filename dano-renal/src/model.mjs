// Pure damage model: one value t from 0 (healthy) to 1 (end stage) drives every
// change in both figures. No DOM. The numbers are drawing proportions, not
// measurements; the page only ever shows the stage name and rough wording.
//
// The pattern is the common one from long-standing high blood pressure and
// diabetes: both kidneys shrink evenly, the cortex thins, the surface becomes
// finely granular with a few scars, the border between cortex and medulla
// fades, sinus fat fills the space, and small cysts often appear late.

export const STAGES = [
  { id: "healthy", from: 0 },
  { id: "early", from: 0.2 },
  { id: "advanced", from: 0.5 },
  { id: "end", from: 0.78 },
];

export const MARKS = { healthy: 0, early: 0.33, advanced: 0.64, end: 1 };

const clamp01 = (v) => Math.max(0, Math.min(1, v));
// smooth ramp from a to b
export const ramp = (t, a, b) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

export function stageOf(t) {
  let id = STAGES[0].id;
  for (const s of STAGES) if (t >= s.from - 1e-9) id = s.id;
  return id;
}

export function damage(t) {
  t = clamp01(t);
  return {
    t,
    stage: stageOf(t),
    // overall size, relative to healthy (even shrinkage)
    scale: 1 - 0.34 * ramp(t, 0.12, 1),
    // cortex thickness relative to healthy
    cortex: 1 - 0.68 * ramp(t, 0.05, 0.95),
    // pyramids: smaller and flatter
    pyramid: 1 - 0.38 * ramp(t, 0.2, 1),
    // how far cortex and medulla colours have run together (0 = distinct)
    blur: ramp(t, 0.3, 1),
    // tissue colour: 0 red-brown, 1 pale tan
    pale: ramp(t, 0.1, 1),
    // fine granular surface
    granular: ramp(t, 0.25, 0.85),
    // depth of the few scars
    scars: ramp(t, 0.4, 1),
    // sinus fat share of the middle of the kidney
    fat: 0.22 + 0.3 * ramp(t, 0.3, 1),
    // size of late cysts (0 = none)
    cysts: ramp(t, 0.6, 1),
    // small arteries: wall thickening, lumen narrowing
    arteries: ramp(t, 0.2, 1),
    // microscopic: share of glomeruli scarred, tubule atrophy, fibrosis, inflammation
    sclerosed: ramp(t, 0.12, 1),
    atrophy: ramp(t, 0.2, 1),
    fibrosis: ramp(t, 0.15, 1),
    inflammation: ramp(t, 0.25, 0.7) * (1 - 0.5 * ramp(t, 0.8, 1)),
  };
}

// Colour helpers shared with the page: mix two hex colours.
export function mix(a, b, f) {
  const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// Kidney tissue tones for the solid's material (top, shade0..3, lit, line).
export const TONE_HEALTHY = ["#c46a55", "#7a3226", "#8c3e30", "#9d4b3b", "#ad5947", "#de8f7a", "#5a2219"];
export const TONE_END = ["#dbbfa6", "#9c8068", "#ab8f77", "#b99d86", "#c6ab94", "#ead6c4", "#76604c"];

export function tonesAt(pale) {
  return TONE_HEALTHY.map((c, i) => mix(c, TONE_END[i], pale));
}

export function createState() {
  return { t: 0, playing: true, dir: 1, cysts: true, touched: false };
}

// Idle tour: ping-pong through the stages, holding briefly at both ends.
export function advance(state, dt, speed = 0.07) {
  if (!state.playing || !(dt > 0)) return state;
  let { t, dir } = state;
  t += dir * dt * speed;
  if (t >= 1.12) { t = 1.12; dir = -1; }
  if (t <= -0.12) { t = -0.12; dir = 1; }
  return { ...state, t, dir };
}

export const shownT = (state) => clamp01(state.t);

export function setT(state, t) {
  return { ...state, t: clamp01(t), playing: false, touched: true };
}

export function togglePlay(state) {
  return { ...state, playing: !state.playing, t: clamp01(state.t) };
}

export function setCysts(state, on) {
  return { ...state, cysts: Boolean(on) };
}
