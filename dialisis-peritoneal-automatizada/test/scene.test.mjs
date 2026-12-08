import test from "node:test";
import assert from "node:assert/strict";
import * as G from "../kit/lathe.mjs";
import { mainScenes, PORTS, HUB, FRESH, DRAIN, TABLE, CYCLER } from "../src/scene.mjs";
import { LYING } from "../src/person.mjs";

const [night, morning] = mainScenes();
const routes = (s) => Object.fromEntries(s.R.routes.map((r) => [r.name, r.points]));
const near = (a, b, tol = 1.4) => G.len3(G.sub3(a, b)) <= tol;

test("night lines run between their fittings, in flow order", () => {
  const r = routes(night);
  assert.ok(near(r["line.patient"][0], G.add3(HUB, [5.2, 0, 0])), "patient line leaves the hub");
  assert.ok(near(r["line.patient"].at(-1), PORTS.patient), "patient line reaches the cycler");
  assert.ok(near(r["line.fresh"][0], PORTS.freshBag), "fresh line leaves the bag");
  assert.ok(near(r["line.fresh"].at(-1), PORTS.fresh), "fresh line reaches the cycler top");
  assert.ok(near(r["line.drain"][0], PORTS.drain), "drain line leaves the cycler");
  assert.ok(near(r["line.drain"].at(-1), PORTS.drainBag), "drain line reaches the drain bag");
  assert.ok(near(r["line.transfer"][0], G.add3(LYING.exit, [0, 0, 2.2])));
});

test("morning is disconnected: capped set only", () => {
  const r = routes(morning);
  assert.deepEqual(Object.keys(r).filter((n) => n.startsWith("line.")), ["line.transfer"]);
  const names = morning.R.items.map((i) => i.name);
  assert.ok(names.some((n) => n.startsWith("cap")));
  assert.ok(!names.some((n) => n.startsWith("bag.")));
});

test("things rest on things", () => {
  assert.ok(Math.abs(CYCLER.z - TABLE.top) < 1.5, "cycler feet on the table");
  assert.ok(DRAIN.z > 0 && DRAIN.z < 6, "drain bag on its floor tray");
  assert.ok(FRESH.z >= 110 + 3.4 - 0.01, "fresh bag on the shelf board");
});
