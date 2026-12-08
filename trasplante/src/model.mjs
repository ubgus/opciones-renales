// Pure step model for the connection close-up. No DOM, no timers.
//
// The order follows the usual operation: the kidney is placed in the right
// iliac fossa; the external iliac vein is clamped and the kidney's vein joined
// to it; the external iliac artery is clamped and the kidney's artery joined to
// it; the clamps come off and blood runs through the kidney; last, the ureter is
// joined to the bladder over a double-J stent.

export const STEPS = ["place", "vein", "artery", "flow", "ureter"];

const step = (id, joined, clamps, perfused, urine) => ({
  id,
  joined,
  clamps,
  // blood keeps running in an iliac vessel unless it is clamped
  iliacFlow: { artery: !clamps.artery, vein: !clamps.vein },
  graftFlow: perfused,
  perfused,
  urine,
});

export const STEP = {
  place: step("place", { vein: false, artery: false, ureter: false }, { vein: false, artery: false }, false, false),
  vein: step("vein", { vein: true, artery: false, ureter: false }, { vein: true, artery: false }, false, false),
  artery: step("artery", { vein: true, artery: true, ureter: false }, { vein: true, artery: true }, false, false),
  flow: step("flow", { vein: true, artery: true, ureter: false }, { vein: false, artery: false }, true, false),
  ureter: step("ureter", { vein: true, artery: true, ureter: true }, { vein: false, artery: false }, true, true),
};

export function createState(id = "place") {
  return { step: STEPS.includes(id) ? id : "place", playing: true, elapsed: 0 };
}

export function setStep(state, id) {
  if (!STEPS.includes(id)) return state;
  return { ...state, step: id };
}

export function stepBy(state, delta) {
  const i = STEPS.indexOf(state.step);
  const j = Math.max(0, Math.min(STEPS.length - 1, i + delta));
  return j === i ? state : setStep(state, STEPS[j]);
}

export function togglePause(state) {
  return { ...state, playing: !state.playing };
}

export function advance(state, dt) {
  if (!state.playing || !(dt > 0)) return state;
  return { ...state, elapsed: state.elapsed + dt };
}

export function stepView(state) {
  const s = STEP[state.step];
  const index = STEPS.indexOf(state.step);
  return { ...s, index: index + 1, total: STEPS.length, first: index === 0, last: index === STEPS.length - 1 };
}

// Which flow paths carry moving dots in a step.
export function activeFlows(id) {
  const s = STEP[id];
  const out = [];
  if (s.iliacFlow.artery) out.push("eia");
  if (s.iliacFlow.vein) out.push("eiv");
  if (s.graftFlow) out.push("graftIn", "graftOut");
  if (s.urine) out.push("urine");
  return out;
}
