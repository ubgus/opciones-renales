import test from "node:test";
import assert from "node:assert/strict";
import {
  STAGES,
  createState,
  setStage,
  replay,
  togglePause,
  setCloseup,
  advance,
  progressOf,
  levelsAt,
  levelAt,
  stageView,
  isClamped,
  visibleForCloseup,
} from "../src/model.mjs";

test("stages exist in teaching order", () => {
  assert.deepEqual(STAGES, ["drain", "fill", "dwell"]);
  for (const stage of STAGES) {
    const state = createState(stage);
    assert.equal(state.stage, stage);
    assert.equal(state.playing, true);
  }
});

test("stage change resets the clock", () => {
  let state = createState("drain");
  state = advance(state, 2);
  assert.ok(state.time > 0);
  const next = setStage(state, "fill");
  assert.equal(next.time, 0);
  assert.equal(next.elapsed, 0);
  assert.equal(next.stage, "fill");
});

test("advance clamps the level clock but keeps particle time", () => {
  let state = createState("drain");
  state = advance(state, 99);
  assert.equal(state.time, 5.2);
  assert.equal(progressOf(state), 1);
  assert.ok(state.elapsed > 5);
  assert.throws(() => advance(state, -1));
});

test("paused state does not advance, replay restarts and plays", () => {
  let state = createState("fill");
  state = advance(state, 1.4);
  state = togglePause(state);
  const frozen = advance(state, 3);
  assert.equal(frozen, state);
  state = replay(state);
  assert.equal(state.time, 0);
  assert.equal(state.elapsed, 0);
  assert.equal(state.playing, true);
});

test("drain topology: fresh branch clamped, fluid leaves the abdomen", () => {
  const start = levelsAt("drain", 0);
  const end = levelsAt("drain", 1);
  assert.ok(end.abdomen < start.abdomen);
  assert.ok(end.drain > start.drain);
  assert.equal(start.fresh, end.fresh);
  assert.equal(isClamped("drain", "fresh"), true);
  assert.equal(isClamped("drain", "drain"), false);
  assert.equal(stageView(createState("drain")).flow, "patientToDrain");
});

test("fill topology: drain branch clamped, fresh bag empties into the abdomen", () => {
  const start = levelsAt("fill", 0);
  const end = levelsAt("fill", 1);
  assert.ok(end.fresh < start.fresh);
  assert.ok(end.abdomen > start.abdomen);
  assert.equal(start.drain, end.drain);
  assert.equal(isClamped("fill", "drain"), true);
  assert.equal(isClamped("fill", "fresh"), false);
  assert.equal(stageView(createState("fill")).flow, "freshToPatient");
});

test("dwell topology: no bags, no flow, capped set, fluid stays outside", () => {
  const view = stageView(createState("dwell"));
  assert.equal(view.showBags, false);
  assert.equal(view.showTubing, false);
  assert.equal(view.capped, true);
  assert.equal(view.pose, "walking");
  assert.equal(view.flow, null);
  assert.deepEqual(view.levels, { fresh: 0, drain: 0, abdomen: 0.82 });
});

test("levels are monotone inside each stage and clamped outside 0..1", () => {
  for (const stage of ["drain", "fill"]) {
    for (const part of ["fresh", "drain", "abdomen"]) {
      let previous = levelAt(stage, part, 0);
      for (let i = 1; i <= 20; i++) {
        const value = levelAt(stage, part, i / 20);
        const low = Math.min(previous, value);
        const high = Math.max(previous, value);
        const rising = levelAt(stage, part, 1) >= levelAt(stage, part, 0);
        if (rising) assert.ok(value >= previous - 1e-12);
        else assert.ok(value <= previous + 1e-12);
        assert.ok(low >= 0 && high <= 1);
        previous = value;
      }
    }
  }
  assert.equal(levelAt("drain", "abdomen", -4), 0.72);
  assert.equal(levelAt("fill", "abdomen", 8), 0.82);
});

test("close-up filter is exhaustive and valid", () => {
  for (const kind of ["waste", "water", "glucose"]) {
    assert.equal(visibleForCloseup(kind, "all"), true);
    assert.equal(visibleForCloseup(kind, kind), true);
    for (const other of ["waste", "water", "glucose"]) {
      if (other !== kind) assert.equal(visibleForCloseup(kind, other), false);
    }
  }
  assert.throws(() => setCloseup(createState(), "salt"));
  assert.equal(setCloseup(createState(), "water").closeup, "water");
});

test("invalid input is rejected", () => {
  assert.throws(() => createState("wash"));
  assert.throws(() => setStage(createState(), "wash"));
  assert.throws(() => advance(createState(), Number.NaN));
  assert.throws(() => levelAt("drain", "bowel", 0.5));
});
