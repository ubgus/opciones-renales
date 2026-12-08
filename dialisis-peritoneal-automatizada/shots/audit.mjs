import { mainScenes, P } from "../src/scene.mjs";
import * as A from "../kit/audit.mjs";
for (const [i, { R }] of mainScenes().entries()) {
  const res = A.audit(R, P, {});
  const n = (v) => [].concat(v?.problems ?? v ?? []);
  console.log(["night", "morning"][i], JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v]))));
  for (const key of ["clearance", "terminals"]) for (const p of n(res[key])) console.log("  ", key, JSON.stringify(p).slice(0, 170));
  for (const p of n(res.depth).filter((p) => !p.cycle)) console.log("   depth", JSON.stringify(p).slice(0, 170));
}
