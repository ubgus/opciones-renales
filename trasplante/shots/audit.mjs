import * as A from "../kit/audit.mjs";
import { overviewSpecimen } from "../src/overview.mjs";
import { closeupSpecimen } from "../src/closeup.mjs";
const verbose = process.argv.includes("-v");
const show = (name, R, P) => {
  const res = A.audit(R, P, {});
  const sum = {};
  for (const [k, v] of Object.entries(res)) {
    const list = Array.isArray(v) ? v : v && Array.isArray(v.problems) ? v.problems : null;
    if (list && list.length) { sum[k] = list.length; if (verbose) for (const x of list.slice(0, 40)) console.log("  ", k, JSON.stringify(x).slice(0, 220)); }
  }
  console.log(name, JSON.stringify(sum));
};
const ov = overviewSpecimen();
show("overview", ov.R, ov.P);
const cu = closeupSpecimen();
cu.scenes.forEach((s, i) => show("closeup." + i, s.R, cu.P));
