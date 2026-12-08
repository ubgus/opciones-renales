import { mainScenes, P } from "../src/scene.mjs";
import * as A from "../kit/audit.mjs";
const [{ R }] = mainScenes();
const res = A.audit(R, P, {});
const show = (k, f) => console.log(k, "\n ", [].concat(res[k]?.problems ?? res[k] ?? []).slice(0, 40).map(f).join("\n  "));
show("depth", (p) => JSON.stringify(p).slice(0, 200));
show("clearance", (p) => JSON.stringify(p).slice(0, 200));
show("terminals", (p) => JSON.stringify(p).slice(0, 160));
show("crowding", (p) => JSON.stringify(p).slice(0, 160));
