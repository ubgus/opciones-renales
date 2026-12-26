// Geometry audit of Fig 1: node shots/audit.mjs [-v]. `order` compares the hand-set
// paint order with the solved one, so run it before anything settles the keys.
import * as A from "../vendor/audit.mjs";
import { R, P } from "../src/machine.mjs";

const { items, overlaps } = A.settle(R, P);
const res = A.audit(R, P);
console.log(A.report(res));
console.log("---", JSON.stringify(Object.keys(overlaps)), JSON.stringify(overlaps.pairs[0]));
