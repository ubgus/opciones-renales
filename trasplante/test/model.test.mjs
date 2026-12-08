import test from "node:test";
import assert from "node:assert/strict";
import { STEPS, STEP, createState, setStep, stepBy, togglePause, advance, stepView, activeFlows } from "../src/model.mjs";

test("steps follow the operation: vein before artery, ureter last", () => {
  assert.deepEqual(STEPS, ["place", "vein", "artery", "flow", "ureter"]);
});

test("joins only ever accumulate", () => {
  let prev = { vein: false, artery: false, ureter: false };
  for (const id of STEPS) {
    for (const k of Object.keys(prev)) if (prev[k]) assert.ok(STEP[id].joined[k], `${k} stays joined at ${id}`);
    prev = STEP[id].joined;
  }
});

test("a vessel is clamped only while its join is being sewn", () => {
  assert.deepEqual(STEP.place.clamps, { vein: false, artery: false });
  assert.deepEqual(STEP.vein.clamps, { vein: true, artery: false });
  assert.deepEqual(STEP.artery.clamps, { vein: true, artery: true });
  assert.deepEqual(STEP.flow.clamps, { vein: false, artery: false });
});

test("blood runs through the kidney only when both vessels are joined and unclamped", () => {
  for (const id of STEPS) {
    const s = STEP[id];
    const expect = s.joined.vein && s.joined.artery && !s.clamps.vein && !s.clamps.artery;
    assert.equal(s.graftFlow, expect, id);
    assert.equal(s.perfused, expect, id);
  }
});

test("urine reaches the bladder only once the ureter is joined", () => {
  for (const id of STEPS) assert.equal(STEP[id].urine, STEP[id].joined.ureter && STEP[id].perfused, id);
});

test("flow paths match clamps", () => {
  assert.deepEqual(activeFlows("place"), ["eia", "eiv"]);
  assert.deepEqual(activeFlows("vein"), ["eia"]);
  assert.deepEqual(activeFlows("artery"), []);
  assert.deepEqual(activeFlows("ureter"), ["eia", "eiv", "graftIn", "graftOut", "urine"]);
});

test("stepping is clamped at both ends", () => {
  let s = createState();
  assert.equal(stepBy(s, -1), s);
  for (let i = 0; i < 9; i++) s = stepBy(s, 1);
  assert.equal(s.step, "ureter");
  assert.equal(stepView(s).last, true);
  assert.equal(stepView(setStep(s, "place")).index, 1);
  assert.equal(setStep(s, "nope"), s);
});

test("pause stops time", () => {
  let s = advance(createState(), 0.5);
  assert.equal(s.elapsed, 0.5);
  s = togglePause(s);
  assert.equal(advance(s, 1).elapsed, 0.5);
});
