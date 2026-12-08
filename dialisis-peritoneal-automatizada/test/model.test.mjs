import test from "node:test";
import assert from "node:assert/strict";
import {
  PHASES,
  MANUAL_PHASES,
  MODES,
  MORNING_CHOICES,
  DURATION,
  CYCLES,
  LEVEL_PARTS,
  createState,
  startLevels,
  nextNightPhase,
  advance,
  progressOf,
  levelAt,
  levelsAt,
  morningLevels,
  stateLevels,
  flowAt,
  flowFor,
  patientDirection,
  machinePhase,
  setPhase,
  stepNight,
  setMode,
  setMorningFluid,
  toggleAuto,
  togglePause,
  replay,
  settle,
  setCloseup,
  visibleForCloseup,
  stageView,
} from "../src/model.mjs";

const finish = (state) => advance(state, DURATION[state.phase] + 0.001);
const endLevels = (state) => stateLevels({ ...state, phaseTime: DURATION[state.phase] });

test("default night state starts with a conditional initial drain and auto on", () => {
  const state = createState();
  assert.equal(state.mode, "night");
  assert.equal(state.phase, "initialDrain");
  assert.equal(state.auto, true);
  assert.equal(state.playing, true);
  assert.equal(state.initialDrainDone, false);
  assert.deepEqual(state.levels, startLevels(true));
  assert.equal(state.cycles, 0);
  const empty = createState({ initialFluid: false });
  assert.equal(empty.phase, "fill");
  assert.equal(empty.initialDrainDone, true);
  assert.deepEqual(empty.levels, startLevels(false));
});

test("automatic sequence keeps two fill/dwell/drain cycles, then resets explicitly", () => {
  let state = createState();
  const seen = [state.phase];
  for (let i = 0; i < 8; i++) {
    state = finish(state);
    seen.push(state.phase);
  }
  assert.deepEqual(seen, [
    "initialDrain", "fill", "dwell", "drain",
    "fill", "dwell", "drain",
    "reset", "initialDrain",
  ]);
  assert.equal(state.initialDrainDone, false, "the reset is a full illustration replay");
  assert.equal(state.cycles, 0);
  assert.equal(seen.filter((phase) => phase === "initialDrain").length, 2, "only at start and after the reset");
});

test("without starting fluid the sequence begins at fill and never drains first", () => {
  let state = createState({ initialFluid: false });
  const seen = [state.phase];
  for (let i = 0; i < 7; i++) {
    state = finish(state);
    seen.push(state.phase);
  }
  assert.deepEqual(seen, ["fill", "dwell", "drain", "fill", "dwell", "drain", "reset", "fill"]);
  assert.ok(!seen.slice(0, 7).includes("initialDrain"));
});

test("pause freezes the phase and elapsed clocks; replay restarts the whole night", () => {
  let state = advance(createState(), 1.2);
  state = togglePause(state);
  const frozen = advance(state, 20);
  assert.equal(frozen, state);
  state = replay(advance(state, 0));
  assert.equal(state.phase, "initialDrain");
  assert.equal(state.phaseTime, 0);
  assert.equal(state.elapsed, 0);
  assert.equal(state.auto, true);
  assert.equal(state.playing, true);
  assert.deepEqual(state.levels, startLevels(true));
  assert.equal(state.cycles, 0);
});

test("manual phase demos start from their baseline, reset cycles, and do not advance automatically", () => {
  for (const phase of MANUAL_PHASES) {
    const selected = setPhase(createState(), phase);
    assert.equal(selected.auto, false);
    assert.equal(selected.phase, phase);
    assert.equal(selected.phaseTime, 0);
    assert.equal(selected.cycles, 0);
    assert.deepEqual(selected.levels, levelsAt(phase, 0));
  }

  let state = advance(setPhase(createState(), "fill"), 99);
  assert.equal(state.phase, "fill");
  assert.equal(progressOf(state), 1);
  assert.equal(state.initialDrainDone, true);

  const cycled = { ...createState(), cycles: CYCLES };
  assert.equal(setPhase(cycled, "drain").cycles, 0);

  const drained = createState();
  const afterInitialDrain = finish(drained);
  assert.equal(afterInitialDrain.phase, "fill");
  assert.ok(Math.abs(afterInitialDrain.levels.abdomen - 0.1) < 1e-12);
  const manualDrain = setPhase(afterInitialDrain, "drain");
  assert.deepEqual(manualDrain.levels, levelsAt("drain", 0));
  assert.ok(Math.abs(stateLevels(advance(manualDrain, DURATION.drain)).abdomen - 0.1) < 1e-12);
  assert.ok(stateLevels(advance(manualDrain, DURATION.drain)).drain > manualDrain.levels.drain);

  const manualDwell = setPhase(afterInitialDrain, "dwell");
  assert.deepEqual(manualDwell.levels, levelsAt("dwell", 0));
  assert.deepEqual(stateLevels(advance(manualDwell, DURATION.dwell)), manualDwell.levels);
});

test("repeated manual fill starts from its baseline each time", () => {
  const first = setPhase(createState(), "fill");
  const filled = stateLevels(advance(first, DURATION.fill));
  assert.equal(filled.abdomen, 0.78);
  assert.ok(filled.fresh < first.levels.fresh);

  const repeated = setPhase({ ...first, levels: filled, cycles: 1 }, "fill");
  assert.deepEqual(repeated.levels, levelsAt("fill", 0));
  const refilled = stateLevels(advance(repeated, DURATION.fill));
  assert.equal(refilled.abdomen, 0.78);
  assert.ok(refilled.fresh < repeated.levels.fresh);
});

test("step moves one phase at a time and stays manual; the reset is reachable", () => {
  let state = createState();
  state = stepNight(state);
  assert.equal(state.phase, "fill");
  assert.equal(state.auto, false);
  assert.equal(state.initialDrainDone, true);
  state = stepNight(state);
  assert.equal(state.phase, "dwell");
  state = stepNight(state);
  assert.equal(state.phase, "drain");
  state = stepNight(state);
  assert.equal(state.phase, "fill");
  state = stepNight(state);
  assert.equal(state.phase, "dwell");
  state = stepNight(state);
  assert.equal(state.phase, "drain");
  state = stepNight(state);
  assert.equal(state.phase, "reset");
  state = stepNight(state);
  assert.equal(state.phase, "initialDrain");
});

test("fill moves fluid fresh -> chamber -> abdomen, drain reverses it", () => {
  const fillStart = levelsAt("fill", 0);
  const fillEnd = levelsAt("fill", 1);
  assert.ok(fillEnd.fresh < fillStart.fresh);
  assert.ok(fillEnd.chamber > fillStart.chamber);
  assert.ok(fillEnd.abdomen > fillStart.abdomen);
  assert.equal(fillStart.drain, fillEnd.drain);

  const drainStart = levelsAt("drain", 0);
  const drainEnd = levelsAt("drain", 1);
  assert.ok(drainEnd.abdomen < drainStart.abdomen);
  assert.ok(drainEnd.chamber < drainStart.chamber);
  assert.ok(drainEnd.drain > drainStart.drain);
  assert.equal(drainStart.fresh, drainEnd.fresh);
});

test("initial drain removes existing fluid; dwell holds every level still", () => {
  const start = levelsAt("initialDrain", 0);
  const end = levelsAt("initialDrain", 1);
  assert.ok(end.abdomen < start.abdomen);
  assert.ok(end.drain > start.drain);
  assert.equal(start.fresh, end.fresh);
  assert.deepEqual(levelsAt("dwell", 0), levelsAt("dwell", 1));
  assert.deepEqual(levelsAt("reset", 0), levelsAt("reset", 1), "the reset holds the frame while it is labelled");
});

test("every ordinary transition is continuous for both initial-fluid cases and repeats", () => {
  for (const initialFluid of [true, false]) {
    let state = createState({ initialFluid });
    const transitions = [];
    for (let i = 0; i < 9; i++) {
      const phase = state.phase;
      const expected = endLevels(state);
      assert.deepEqual(levelsAt(phase, 1, state.levels), expected, `${phase} end levels are stable`);
      const next = finish(state);
      transitions.push([phase, next.phase]);
      if (phase === "reset") {
        assert.deepEqual(next.levels, startLevels(initialFluid), "a reset restarts the supplies");
      } else {
        assert.deepEqual(next.levels, expected, `${phase} -> ${next.phase} carries bags and chamber`);
        assert.deepEqual(stateLevels(next), expected, `${next.phase} starts exactly where ${phase} ended`);
      }
      state = next;
    }
    const names = transitions.map(([from, to]) => `${from}->${to}`);
    assert.ok(names.includes("reset->" + (initialFluid ? "initialDrain" : "fill")));
    const ordinary = transitions.map(([from]) => from).filter((phase) => phase !== "reset" && phase !== "initialDrain");
    assert.ok(ordinary.slice(0, 6).join(",") === "fill,dwell,drain,fill,dwell,drain", `${initialFluid}: ${ordinary}`);
  }
});

test("fresh is consumed and the drain bag accumulates across the illustrated cycles", () => {
  for (const initialFluid of [true, false]) {
    let state = createState({ initialFluid });
    const freshAtFill = [];
    const drainAtEnd = [];
    while (state.phase !== "reset") {
      if (state.phase === "fill") freshAtFill.push(state.levels.fresh);
      const next = finish(state);
      if (state.phase === "drain") drainAtEnd.push(next.levels.drain);
      state = next;
    }
    assert.equal(freshAtFill.length, CYCLES);
    assert.equal(drainAtEnd.length, CYCLES);
    for (let i = 1; i < freshAtFill.length; i++) assert.ok(freshAtFill[i] < freshAtFill[i - 1], "fresh bag only falls between fills");
    for (let i = 1; i < drainAtEnd.length; i++) assert.ok(drainAtEnd[i] > drainAtEnd[i - 1], "drain bag only rises between drains");
    assert.ok(state.levels.drain > startLevels(initialFluid).drain);
    assert.ok(state.levels.fresh < startLevels(initialFluid).fresh);
  }
});

test("the explicit reset empties and refills before the illustration restarts", () => {
  let state = createState();
  while (state.phase !== "reset") state = finish(state);
  assert.equal(state.cycles, CYCLES);
  assert.deepEqual(flowFor(state), { kind: null, lines: [] }, "no route is active during the reset");
  assert.equal(machinePhase(state), "standby");
  const used = state.levels;
  const restarted = finish(state);
  assert.equal(restarted.phase, "initialDrain");
  assert.equal(restarted.cycles, 0);
  assert.deepEqual(restarted.levels, startLevels(true));
  assert.ok(restarted.levels.fresh > used.fresh);
  assert.ok(restarted.levels.drain < used.drain);
  assert.deepEqual(levelAt("reset", "abdomen", 0.5, used), used.abdomen);

  let empty = createState({ initialFluid: false });
  while (empty.phase !== "reset") empty = finish(empty);
  const restartEmpty = finish(empty);
  assert.equal(restartEmpty.phase, "fill");
  assert.deepEqual(restartEmpty.levels, startLevels(false));
});

test("the same patient line reverses for fill and drain; dwell and reset have no active line", () => {
  assert.deepEqual(patientDirection("fill"), "toPatient");
  assert.deepEqual(patientDirection("drain"), "toMachine");
  assert.deepEqual(patientDirection("initialDrain"), "toMachine");
  assert.equal(patientDirection("dwell"), null);
  assert.equal(patientDirection("reset"), null);

  const fill = flowAt("fill");
  const drain = flowAt("drain");
  assert.equal(fill.kind, "fill");
  assert.equal(drain.kind, "drain");
  assert.deepEqual(fill.lines, [["fresh", false], ["patient", true]]);
  assert.deepEqual(drain.lines, [["patient", false], ["drain", false]]);
  assert.ok(fill.lines.some(([name]) => name === "patient"));
  assert.ok(drain.lines.some(([name]) => name === "patient"));
  assert.deepEqual(flowAt("dwell"), { kind: null, lines: [] });
  assert.deepEqual(flowAt("reset"), { kind: null, lines: [] });
  assert.deepEqual(flowFor(createState({ mode: "morning" })), { kind: null, lines: [] });
});

test("machine phase maps initial drain and reset to drain and standby", () => {
  assert.equal(machinePhase(createState()), "drain");
  assert.equal(machinePhase(createState({ initialFluid: false })), "fill");
  assert.equal(machinePhase({ ...createState(), phase: "reset" }), "standby");
  assert.equal(machinePhase(createState({ mode: "morning" })), "standby");
});

test("morning is separate and the daytime-fluid choice only changes the abdomen", () => {
  let state = createState();
  state = setMode(state, "morning");
  assert.equal(state.mode, "morning");
  assert.equal(progressOf(state), 1);
  assert.deepEqual(stateLevels(state), morningLevels("withFluid"));
  const withFluid = stageView(state).levels;
  state = setMorningFluid(state, "withoutFluid");
  const withoutFluid = stageView(state).levels;
  assert.ok(withoutFluid.abdomen < withFluid.abdomen);
  for (const part of ["fresh", "chamber", "drain"]) assert.equal(withoutFluid[part], withFluid[part]);
  assert.deepEqual(stateLevels(setMode(createState(), "night")), startLevels(true));
  for (const choice of MORNING_CHOICES) assert.ok(morningLevels(choice).abdomen >= 0);
  assert.deepEqual(MODES, ["night", "morning"]);
});

test("levels are monotone and clamped, and unknown parts are rejected", () => {
  for (const phase of PHASES) {
    for (const part of LEVEL_PARTS) {
      let previous = levelAt(phase, part, 0);
      for (let i = 1; i <= 20; i++) {
        const value = levelAt(phase, part, i / 20);
        const rising = levelAt(phase, part, 1) >= levelAt(phase, part, 0);
        assert.ok(rising ? value >= previous - 1e-12 : value <= previous + 1e-12);
        assert.ok(value >= 0 && value <= 1);
        previous = value;
      }
    }
  }
  assert.equal(levelAt("fill", "abdomen", 8), 0.78);
  assert.equal(levelAt("initialDrain", "abdomen", -4), 0.68);
  assert.equal(levelAt("fill", "fresh", 1, { fresh: 0.1, chamber: 0, drain: 0, abdomen: 0 }), 0, "clamped");
  assert.throws(() => levelAt("drain", "bowel", 0.5));
  assert.throws(() => levelsAt("drain", 0.5, { fresh: 1 }));
  assert.throws(() => levelsAt("wash", 0.5));
});

test("settle gives a stable still frame and turns auto off", () => {
  const state = settle(createState());
  assert.equal(state.auto, false);
  assert.equal(progressOf(state), 1);
  assert.equal(advance(state, 10).phase, "initialDrain");
});

test("auto toggle and close-up filter validate", () => {
  assert.equal(toggleAuto(createState()).auto, false);
  for (const kind of ["waste", "water", "glucose"]) {
    assert.equal(visibleForCloseup(kind, "all"), true);
    assert.equal(visibleForCloseup(kind, kind), true);
    for (const other of ["waste", "water", "glucose"]) if (other !== kind) assert.equal(visibleForCloseup(kind, other), false);
  }
  assert.equal(setCloseup(createState(), "water").closeup, "water");
  assert.throws(() => setCloseup(createState(), "salt"));
  assert.throws(() => createState({ mode: "dusk" }));
  assert.throws(() => createState({ morningFluid: "maybe" }));
  assert.throws(() => setPhase(createState(), "initialDrain"));
  assert.throws(() => setPhase(createState(), "reset"));
  assert.throws(() => advance(createState(), Number.NaN));
  assert.throws(() => advance(createState(), -1));
  assert.throws(() => flowAt("wash"));
  assert.throws(() => nextNightPhase({ ...createState(), phase: "wash" }));
});
