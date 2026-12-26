import test from "node:test";
import assert from "node:assert/strict";
import { BLADDER, BASIN, FLOOR, FLUID_MAX, RINGS, DWELL_S, liningZ, fluidPositions, exchangeOf, amberOf } from "../src/shape.mjs";
import { createState, advance, levelAt } from "../../dialisis-peritoneal/src/model.mjs";

test("the lining, and so the fluid, stays above the bladder", () => {
  const [cx, cy, cz] = BLADDER.c, [rx, ry, rz] = BLADDER.r;
  for (let r = 0; r <= 1; r += 0.05) for (let a = 0; a < 6.3; a += 0.1) {
    const top = cz + rz * Math.sqrt(1 - Math.min(1, r * r));
    assert.ok(liningZ(cx + rx * r * Math.cos(a), cy + ry * r * Math.sin(a)) > top, `r ${r} a ${a}`);
  }
});

test("the fluid surface rises with the level and never dips under the lining", () => {
  for (const level of [0.24, 0.5, 0.82]) {
    const p = fluidPositions(level);
    assert.equal(p.length, RINGS * BASIN.length * 3);
    let max = 0;
    for (let i = 0; i < p.length; i += 3) {
      assert.ok(p[i + 2] >= liningZ(p[i], p[i + 1]) - 1e-4);
      max = Math.max(max, p[i + 2]);
    }
    assert.ok(Math.abs(max - (FLOOR + level * FLUID_MAX)) < 0.5);
  }
});

test("the exchange runs only in Dwell and then rests", () => {
  let s = createState("dwell");
  assert.equal(exchangeOf(s), 0);
  s = advance(s, DWELL_S / 2);
  assert.equal(exchangeOf(s), 0.5);
  assert.equal(exchangeOf(advance(s, DWELL_S)), 1);
  assert.equal(exchangeOf(createState("fill")), 0);
});

test("the fluid's colour carries on from stage to stage", () => {
  const full = levelAt("fill", "abdomen", 1), low = levelAt("fill", "abdomen", 0);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  near(amberOf("drain", low, 0), amberOf("fill", low, 0));
  near(amberOf("fill", full, 0), amberOf("dwell", full, 0));
  near(amberOf("dwell", full, 1), 1);
});
