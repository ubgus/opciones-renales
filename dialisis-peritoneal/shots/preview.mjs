import { writeFileSync } from "node:fs";
import * as k from "../kit/iso-kit.mjs";
import { mainScenes, P, VIEW } from "../src/scene.mjs";
import { MATERIAL_CSS } from "../src/materials.mjs";
import { bagSvg } from "../src/bags.mjs";
const t0 = Date.now();
const scenes = mainScenes();
const lv = { drain: { fresh: 0.95, drain: 0.4 }, fill: { fresh: 0.6, drain: 0.9 } };
const out = scenes.map(({ svg }, i) => {
  const stage = ["drain", "fill", "dwell"][i];
  const filled = svg.replace(/<g data-bag="(\w+)" data-plan='([^']+)' data-z="([\d.]+)" data-h="([\d.]+)"><\/g>/g, (m, kind, plan, z, h) =>
    m.replace("></g>", ">" + bagSvg(k, P, JSON.parse(plan), +z, +h, lv[stage]?.[kind] ?? 0, kind === "fresh" ? "fresh" : "used") + "</g>"));
  return `<div class="iso" data-theme="light" style="background:#f6f0e6;margin:8px"><svg class="iso-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}">${filled}</svg></div>`;
});
writeFileSync(new URL("./preview.html", import.meta.url), `<!doctype html><meta charset=utf-8><style>${k.ISO_CSS}${MATERIAL_CSS} .pd-scene{display:inline} body{margin:0;width:1000px}</style>${out.join("")}`);
console.log("preview", ((Date.now() - t0) / 1000).toFixed(1) + "s", scenes.map((s) => s.R.items.length));
import { abdomenSpecimen, membraneSpecimen } from "../src/specimens.mjs";
const sp = `<div class="iso" data-theme="light" style="background:#fffaf2;display:flex;width:1000px">${[abdomenSpecimen(), membraneSpecimen()].map((s) => `<div style="width:500px">${s}</div>`).join("")}</div>`;
writeFileSync(new URL("./preview2.html", import.meta.url), `<!doctype html><meta charset=utf-8><style>${k.ISO_CSS}${MATERIAL_CSS} body{margin:0;width:1000px}</style>${sp}`);
