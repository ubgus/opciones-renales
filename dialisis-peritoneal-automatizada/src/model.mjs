// Pure APD state and fluid model. No DOM, no timers: the page advances this.
export const PHASES = ["initialDrain", "fill", "dwell", "drain", "reset"];
export const MANUAL_PHASES = ["drain", "fill", "dwell"];
export const MODES = ["night", "morning"];
export const MORNING_CHOICES = ["withFluid", "withoutFluid"];
export const CLOSEUPS = ["all", "waste", "water", "glucose"];
export const STATIC_PROGRESS = 1;
export const LEVEL_PARTS = ["fresh", "chamber", "drain", "abdomen"];
// Two ordinary exchanges per run; the explicit reset then restarts the drawing.
export const CYCLES = 2;

// Timing is only an animation pace; the page never prints it as a prescription.
export const DURATION = {
  initialDrain: 4.6,
  fill: 5.4,
  dwell: 5.8,
  drain: 4.6,
  reset: 3.4,
};

// Each phase only moves the levels it needs. Bags and chamber carry from one
// phase to the next, so fresh is consumed and the drain bag accumulates across
// the illustrated exchanges instead of jumping back to a fixed picture.
const DELTAS = {
  initialDrain: { fresh: 0, chamber: -0.12, drain: 0.56, abdomen: -0.58 },
  fill: { fresh: -0.26, chamber: 0.28, drain: 0, abdomen: 0.68 },
  dwell: { fresh: 0, chamber: 0, drain: 0, abdomen: 0 },
  drain: { fresh: 0, chamber: -0.28, drain: 0.14, abdomen: -0.68 },
  reset: { fresh: 0, chamber: 0, drain: 0, abdomen: 0 },
};

const START_WITH_FLUID = { fresh: 0.82, chamber: 0.22, drain: 0.06, abdomen: 0.68 };
const START_WITHOUT_FLUID = { ...START_WITH_FLUID, abdomen: 0.1 };
const AFTER_INITIAL = { fresh: 0.82, chamber: 0.1, drain: 0.62, abdomen: 0.1 };
const AFTER_FILL = { fresh: 0.56, chamber: 0.38, drain: 0.62, abdomen: 0.78 };

// Baseline starts, used when a caller asks for a phase in isolation.
const PHASE_START = {
  initialDrain: START_WITH_FLUID,
  fill: AFTER_INITIAL,
  dwell: AFTER_FILL,
  drain: AFTER_FILL,
  reset: START_WITH_FLUID,
};

const NEXT = { initialDrain: "fill", fill: "dwell", dwell: "drain" };

const FLOW = {
  initialDrain: { kind: "drain", lines: [["patient", false], ["drain", false]] },
  fill: { kind: "fill", lines: [["fresh", false], ["patient", true]] },
  dwell: { kind: null, lines: [] },
  drain: { kind: "drain", lines: [["patient", false], ["drain", false]] },
  reset: { kind: null, lines: [] },
};

const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const ease = (p) => p * p * (3 - 2 * p);
const finite = (value) => Number.isFinite(value);

export function startLevels(initialFluid = true) {
  return { ...(initialFluid ? START_WITH_FLUID : START_WITHOUT_FLUID) };
}

export function createState(options = {}) {
  const {
    mode = "night",
    initialFluid = true,
    auto = true,
    playing = true,
    morningFluid = "withFluid",
    closeup = "all",
  } = options;
  if (!MODES.includes(mode)) throw new Error(`unknown mode: ${mode}`);
  if (!MORNING_CHOICES.includes(morningFluid)) throw new Error(`unknown morning choice: ${morningFluid}`);
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  return {
    mode,
    phase: initialFluid ? "initialDrain" : "fill",
    phaseTime: 0,
    elapsed: 0,
    auto,
    playing,
    initialFluid,
    initialDrainDone: !initialFluid,
    morningFluid,
    closeup,
    levels: startLevels(initialFluid),
    cycles: 0,
  };
}

export function nextNightPhase(state) {
  const phase = state.phase;
  const delta = DELTAS[phase];
  if (!delta) throw new Error(`unknown phase: ${phase}`);
  const levels = levelsAt(phase, 1, state.levels);
  if (phase === "reset") {
    return {
      ...state,
      phase: state.initialFluid ? "initialDrain" : "fill",
      phaseTime: 0,
      levels: startLevels(state.initialFluid),
      cycles: 0,
      initialDrainDone: !state.initialFluid,
    };
  }
  const initialDrainDone = state.initialDrainDone || phase === "initialDrain";
  if (phase === "drain") {
    const cycles = (state.cycles || 0) + 1;
    const next = cycles >= CYCLES ? "reset" : "fill";
    return { ...state, phase: next, phaseTime: 0, levels, cycles, initialDrainDone };
  }
  return { ...state, phase: NEXT[phase], phaseTime: 0, levels, initialDrainDone };
}

export function advance(state, dt) {
  if (!finite(dt) || dt < 0) throw new Error("dt must be a finite number >= 0");
  if (!state.playing) return state;
  if (state.mode === "morning") return { ...state, elapsed: state.elapsed + dt };
  const duration = DURATION[state.phase];
  if (!duration) throw new Error(`unknown phase: ${state.phase}`);
  const phaseTime = state.phaseTime + dt;
  const elapsed = state.elapsed + dt;
  if (phaseTime >= duration) {
    if (state.auto) return nextNightPhase({ ...state, phaseTime: duration, elapsed });
    return { ...state, phaseTime: duration, elapsed };
  }
  return { ...state, phaseTime, elapsed };
}

export function progressOf(state) {
  if (state.mode === "morning") return STATIC_PROGRESS;
  const duration = DURATION[state.phase];
  return duration > 0 ? clamp(state.phaseTime / duration, 0, 1) : 1;
}

export function levelsAt(phase, progress, from = PHASE_START[phase]) {
  const delta = DELTAS[phase];
  if (!delta) throw new Error(`unknown phase: ${phase}`);
  if (!from) throw new Error(`no starting levels for ${phase}`);
  const p = ease(clamp(finite(progress) ? progress : 0, 0, 1));
  const out = {};
  for (const part of LEVEL_PARTS) {
    const base = from[part];
    if (!finite(base)) throw new Error(`unknown level: ${phase}.${part}`);
    out[part] = clamp(base + delta[part] * p, 0, 1);
  }
  return out;
}

export function levelAt(phase, part, progress, from) {
  if (!LEVEL_PARTS.includes(part)) throw new Error(`unknown level: ${phase}.${part}`);
  return levelsAt(phase, progress, from)[part];
}

export function morningLevels(choice) {
  if (!MORNING_CHOICES.includes(choice)) throw new Error(`unknown morning choice: ${choice}`);
  const abdomen = choice === "withFluid" ? 0.7 : 0.1;
  return { fresh: 0, chamber: 0, drain: 0, abdomen };
}

export function stateLevels(state) {
  return state.mode === "morning"
    ? morningLevels(state.morningFluid)
    : levelsAt(state.phase, progressOf(state), state.levels);
}

export function flowAt(phase) {
  const flow = FLOW[phase];
  if (!flow) throw new Error(`unknown phase: ${phase}`);
  return flow;
}

export function flowFor(state) {
  return state.mode === "morning" ? { kind: null, lines: [] } : flowAt(state.phase);
}

export function patientDirection(phase) {
  if (phase === "fill") return "toPatient";
  if (phase === "drain" || phase === "initialDrain") return "toMachine";
  return null;
}

export function machinePhase(state) {
  if (state.mode === "morning") return "standby";
  if (state.phase === "initialDrain") return "drain";
  if (state.phase === "reset") return "standby";
  return state.phase;
}

export function setPhase(state, phase) {
  if (!MANUAL_PHASES.includes(phase)) throw new Error(`unknown manual phase: ${phase}`);
  return {
    ...state,
    mode: "night",
    phase,
    phaseTime: 0,
    levels: { ...PHASE_START[phase] },
    cycles: 0,
    auto: false,
    playing: true,
    initialDrainDone: true,
  };
}

export function stepNight(state) {
  return {
    ...nextNightPhase({ ...state, mode: "night", phaseTime: DURATION[state.phase] }),
    auto: false,
    playing: true,
  };
}

export function setMode(state, mode) {
  if (!MODES.includes(mode)) throw new Error(`unknown mode: ${mode}`);
  return { ...state, mode };
}

export function setMorningFluid(state, choice) {
  if (!MORNING_CHOICES.includes(choice)) throw new Error(`unknown morning choice: ${choice}`);
  return { ...state, morningFluid: choice };
}

export function toggleAuto(state) {
  return { ...state, auto: !state.auto };
}

export function togglePause(state) {
  return { ...state, playing: !state.playing };
}

export function replay(state) {
  return {
    ...state,
    mode: "night",
    phase: state.initialFluid ? "initialDrain" : "fill",
    phaseTime: 0,
    elapsed: 0,
    auto: true,
    playing: true,
    initialDrainDone: !state.initialFluid,
    levels: startLevels(state.initialFluid),
    cycles: 0,
  };
}

export function settle(state) {
  const duration = DURATION[state.phase] || 0;
  return { ...state, phaseTime: duration, auto: false, playing: true };
}

export function setCloseup(state, closeup) {
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  return { ...state, closeup };
}

export function visibleForCloseup(kind, closeup) {
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  if (!["waste", "water", "glucose"].includes(kind)) throw new Error(`unknown particle: ${kind}`);
  return closeup === "all" || closeup === kind;
}

export function stageView(state) {
  return {
    mode: state.mode,
    phase: state.phase,
    progress: progressOf(state),
    levels: stateLevels(state),
    auto: state.auto,
    playing: state.playing,
    initialFluid: state.initialFluid,
    initialDrainDone: state.initialDrainDone,
    morningFluid: state.morningFluid,
    closeup: state.closeup,
    flow: flowFor(state),
    machinePhase: machinePhase(state),
    cycles: state.cycles,
  };
}
