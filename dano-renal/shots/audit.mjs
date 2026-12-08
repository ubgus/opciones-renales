import * as A from "../kit/audit.mjs";
import { kidneySpecimen, tissueSpecimen } from "../src/specimens.mjs";
const show = (name, R, P) => {
  const res = A.audit(R, P, {});
  const sum = {};
  for (const [k, v] of Object.entries(res)) { const l = Array.isArray(v) ? v : v?.problems; if (l?.length) sum[k] = l.length; }
  console.log(name, JSON.stringify(sum));
  if (process.argv.includes("-v")) for (const [k, v] of Object.entries(res)) for (const x of (Array.isArray(v) ? v : v?.problems || []).slice(0, 12)) console.log("  ", k, JSON.stringify(x).slice(0, 180));
};
const kd = kidneySpecimen();
["static", "whole", "slice"].forEach((n, i) => show(n, kd.R[i], kd.P));
const ts = tissueSpecimen();
show("tissue", ts.R, ts.P);
