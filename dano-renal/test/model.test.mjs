import test from "node:test";
import assert from "node:assert/strict";
import { damage, stageOf, MARKS, STAGES, tonesAt, advance, createState, setT, togglePlay, setCysts } from "../src/model.mjs";

test("healthy at 0, end stage at 1, marks land in their own stage", () => {
  assert.equal(stageOf(0), "healthy");
  assert.equal(stageOf(1), "end");
  for (const s of STAGES) assert.equal(stageOf(MARKS[s.id]), s.id);
});

test("every change only gets worse as damage rises", () => {
  const keys = ["cortex", "scale", "pyramid"];
  const rising = ["blur", "pale", "granular", "scars", "fat", "cysts", "arteries", "sclerosed", "atrophy", "fibrosis"];
  let prev = damage(0);
  for (let i = 1; i <= 100; i++) {
    const d = damage(i / 100);
    for (const k of keys) assert.ok(d[k] <= prev[k] + 1e-12, k);
    for (const k of rising) assert.ok(d[k] >= prev[k] - 1e-12, k);
    prev = d;
  }
});

test("healthy kidney is unchanged; end stage is smaller with a much thinner cortex", () => {
  const h = damage(0), e = damage(1);
  assert.equal(h.scale, 1);
  assert.equal(h.cysts, 0);
  assert.equal(h.scars, 0);
  assert.ok(e.scale < 0.75 && e.scale > 0.55);
  assert.ok(e.cortex < 0.4);
});

test("cysts only appear late", () => {
  assert.equal(damage(0.5).cysts, 0);
  assert.ok(damage(1).cysts > 0.9);
});

test("tones fade from red-brown to pale", () => {
  assert.equal(tonesAt(0)[0], "#c46a55");
  assert.equal(tonesAt(1)[0], "#dbbfa6");
});

test("starts healthy and still; slider stops play; play resumes; cysts toggle", () => {
  assert.equal(advance(createState(), 1).t, 0);
  let s = advance(togglePlay(createState()), 1);
  assert.ok(s.t > 0);
  s = setT(s, 0.4);
  assert.equal(s.playing, false);
  assert.equal(advance(s, 1).t, 0.4);
  s = togglePlay(s);
  assert.ok(advance(s, 1).t > 0.4);
  assert.equal(setCysts(s, false).cysts, false);
});
