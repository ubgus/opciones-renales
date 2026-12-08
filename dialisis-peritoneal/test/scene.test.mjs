import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../kit/lathe.mjs";
import { mainScenes, FRESH, DRAIN, BASE } from "../src/scene.mjs";
import { SEATED, WALKING } from "../src/person.mjs";

const scenes = mainScenes();
const byStage = Object.fromEntries(["drain", "fill", "dwell"].map((s, i) => [s, scenes[i]]));
const routes = (stage) => Object.fromEntries(byStage[stage].R.routes.map((r) => [r.name, r.points]));
const near = (a, b, tol = 0.6) => G.len3(G.sub3(a, b)) <= tol;

for (const stage of ["drain", "fill"]) {
  test(`${stage}: lines end on their fittings`, () => {
    const r = routes(stage);
    const fx = FRESH.plan.x + FRESH.plan.w / 2, fy = FRESH.plan.y + FRESH.plan.d / 2;
    const dx = DRAIN.plan.x + DRAIN.plan.w / 2, dy = DRAIN.plan.y + DRAIN.plan.d / 2;
    assert.ok(near(r["line.fresh"].at(-1), [fx, fy, 130]), "fresh line ends on the outlet port");
    assert.ok(near(r["line.drain"].at(-1), [dx, dy, 56]), "drain line ends on the inlet port");
    assert.ok(near(r["line.patient"][0], [56.5, 2, 63]), "patient line starts on the connector");
    assert.ok(near(r["line.transfer"][0], G.add3(SEATED.exit, [1.5, 0, 0])), "transfer set leaves the dressing");
  });

  test(`${stage}: the inactive branch carries the clamp`, () => {
    const names = byStage[stage].R.items.map((i) => i.name);
    assert.equal(names.filter((n) => n.startsWith("clamp")).length, 1);
    const tube = byStage[stage].R.tubes.filter((t) => t.name === (stage === "drain" ? "line.fresh" : "line.drain"));
    assert.equal(tube.length, 2, "clamped branch is gapped under the clamp");
  });
}

test("bags hang and rest on something", () => {
  // drain bag sits on the stool top (18.6 + 3.8)
  assert.ok(Math.abs(DRAIN.z - 22.4) < 0.01);
  // fresh bag hangs below the pole arm hook
  const hook = routes("drain")["pole.hook"];
  assert.ok(Math.abs(hook.at(-1)[0] - (FRESH.plan.x + FRESH.plan.w / 2)) < 0.01);
  assert.ok(hook.at(-1)[2] > FRESH.z + FRESH.h && hook.at(-1)[2] < FRESH.z + FRESH.h + 8.1);
});

test("dwell has no bags or exchange lines", () => {
  const names = byStage.dwell.R.items.map((i) => i.name);
  assert.ok(!names.some((n) => n.startsWith("bag.") || n.startsWith("line.") || n.startsWith("clamp")));
  assert.ok(names.some((n) => n.startsWith("pouch")));
});

test("people stand on the floor inside the base", () => {
  for (const J of [SEATED, WALKING]) {
    for (const key of ["toe_l", "toe_r", "heel_l", "heel_r"]) assert.ok(J[key][2] >= 0, key);
  }
  assert.ok(SEATED.toe_l[0] < BASE.x + BASE.w);
});
