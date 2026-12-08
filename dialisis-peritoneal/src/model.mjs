// Pure stage and fluid model. No DOM, no timers: the page advances this state.
export const STAGES = ["drain", "fill", "dwell"];
export const CLOSEUPS = ["all", "waste", "water", "glucose"];
export const STATIC_PROGRESS = 0.66;

const DURATION = { drain: 5.2, fill: 5.6, dwell: 0 };

export const STAGE = {
  drain: {
    id: "drain",
    pose: "seated",
    showBags: true,
    showTubing: true,
    capped: false,
    flow: "patientToDrain",
    openBranch: "drain",
    closedBranch: "fresh",
    levels: {
      fresh: [0.86, 0.86],
      drain: [0.1, 0.62],
      abdomen: [0.72, 0.24],
    },
  },
  fill: {
    id: "fill",
    pose: "seated",
    showBags: true,
    showTubing: true,
    capped: false,
    flow: "freshToPatient",
    openBranch: "fresh",
    closedBranch: "drain",
    levels: {
      fresh: [0.86, 0.34],
      drain: [0.62, 0.62],
      abdomen: [0.24, 0.82],
    },
  },
  dwell: {
    id: "dwell",
    pose: "walking",
    showBags: false,
    showTubing: false,
    capped: true,
    flow: null,
    openBranch: null,
    closedBranch: null,
    levels: {
      fresh: [0, 0],
      drain: [0, 0],
      abdomen: [0.82, 0.82],
    },
  },
};

const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const ease = (p) => p * p * (3 - 2 * p);
const finite = (value) => Number.isFinite(value);

export function createState(stage = "drain", { playing = true, closeup = "all" } = {}) {
  if (!STAGE[stage]) throw new Error(`unknown stage: ${stage}`);
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  return { stage, elapsed: 0, time: 0, playing, closeup };
}

export function setStage(state, stage) {
  if (!STAGE[stage]) throw new Error(`unknown stage: ${stage}`);
  return { ...state, stage, elapsed: 0, time: 0 };
}

export function replay(state) {
  return { ...state, elapsed: 0, time: 0, playing: true };
}

export function togglePause(state) {
  return { ...state, playing: !state.playing };
}

export function setCloseup(state, closeup) {
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  return { ...state, closeup };
}

export function advance(state, dt) {
  if (!finite(dt) || dt < 0) throw new Error("dt must be a finite number >= 0");
  if (!state.playing) return state;
  const duration = DURATION[state.stage];
  return {
    ...state,
    elapsed: state.elapsed + dt,
    time: duration > 0 ? Math.min(duration, state.time + dt) : 0,
  };
}

export function progressOf(state) {
  const duration = DURATION[state.stage];
  return duration > 0 ? clamp(state.time / duration, 0, 1) : 1;
}

export function levelAt(stageId, part, progress) {
  const stage = STAGE[stageId];
  if (!stage) throw new Error(`unknown stage: ${stageId}`);
  const pair = stage.levels[part];
  if (!pair) throw new Error(`unknown level: ${part}`);
  const p = ease(clamp(Number.isFinite(progress) ? progress : 0, 0, 1));
  return pair[0] + (pair[1] - pair[0]) * p;
}

export function levelsAt(stageId, progress) {
  const stage = STAGE[stageId];
  if (!stage) throw new Error(`unknown stage: ${stageId}`);
  const showBags = stage.showBags;
  return {
    fresh: showBags ? levelAt(stageId, "fresh", progress) : 0,
    drain: showBags ? levelAt(stageId, "drain", progress) : 0,
    abdomen: levelAt(stageId, "abdomen", progress),
  };
}

export function stageView(state) {
  const stage = STAGE[state.stage];
  return {
    ...stage,
    progress: progressOf(state),
    levels: levelsAt(state.stage, progressOf(state)),
    playing: state.playing,
    closeup: state.closeup,
    duration: DURATION[state.stage],
  };
}

export function isClamped(stageId, branch) {
  const stage = STAGE[stageId];
  if (!stage) throw new Error(`unknown stage: ${stageId}`);
  return stage.closedBranch === branch;
}

export function visibleForCloseup(kind, closeup) {
  if (!CLOSEUPS.includes(closeup)) throw new Error(`unknown close-up: ${closeup}`);
  if (!["waste", "water", "glucose"].includes(kind)) throw new Error(`unknown particle: ${kind}`);
  return closeup === "all" || closeup === kind;
}
