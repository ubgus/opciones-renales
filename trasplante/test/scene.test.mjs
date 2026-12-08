import test from "node:test";
import assert from "node:assert/strict";
import { GRAFT, BLADDER, OV, overviewSpecimen } from "../src/overview.mjs";
import { C, closeupSpecimen } from "../src/closeup.mjs";

test("new kidney sits low on the person's right, in front of the iliac vessels", () => {
  // x is the person's right; the own kidneys are centred near z = 40
  assert.ok(GRAFT.c[0] > 10, "right side");
  assert.ok(GRAFT.c[2] < 20, "low, in the iliac fossa");
  const eia = OV.R.eiaR;
  assert.ok(GRAFT.c[1] > eia[1][1], "in front of the external iliac artery");
  assert.ok(GRAFT.c[2] > BLADDER.c[2], "above the bladder");
});

test("artery lies in front of the vein in the close-up", () => {
  assert.ok(C.eia.y > C.eiv.y + C.eia.r + C.eiv.r);
});

test("overview carries flow paths for blood in, blood out and urine", () => {
  const { svg } = overviewSpecimen();
  for (const n of ["in", "out", "urine"]) assert.match(svg, new RegExp(`data-flow-path="${n}"`));
  assert.doesNotMatch(svg, /<text\b/);
});

test("close-up has one scene per step; stent and tunnel only once the ureter is joined", () => {
  const { scenes } = closeupSpecimen();
  assert.equal(scenes.length, 5);
  const stent = scenes.map((s) => /class="ur-drops"/.test(s.svg));
  assert.deepEqual(stent, [false, false, false, false, true]);
  const clamps = scenes.map((s) => s.R.items.filter((i) => /^clamp[AV]\d\.jaw/.test(i.name)).length);
  assert.deepEqual(clamps, [0, 2, 4, 0, 0]);
});
