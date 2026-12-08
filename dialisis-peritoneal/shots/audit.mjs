import { mainScenes, P } from "../src/scene.mjs";
import * as A from "../kit/audit.mjs";
for (const [i, { R }] of mainScenes().entries()) {
  const res = A.audit(R, P, {});
  const fails = A.failures ? A.failures(res) : null;
  console.log(["drain", "fill", "dwell"][i], JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, Array.isArray(v) ? v.length : (v && typeof v === "object" && Array.isArray(v.problems) ? v.problems.length : typeof v)]))));
}
