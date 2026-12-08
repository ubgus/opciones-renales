import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TEXT } from "./src/text.mjs";
import { mainScenes, P, VIEW } from "./src/scene.mjs";
import { abdomenSpecimen, membraneSpecimen } from "./src/specimens.mjs";
import { MATERIAL_CSS } from "./src/materials.mjs";
import { bagSvg } from "./src/bags.mjs";
import * as kit from "./kit/iso-kit.mjs";
import { canAnimate, createVisibilityTracker } from "./src/animation.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;

const t0 = Date.now();
const SCENES = mainScenes();
const paintBags = (svg) => svg.replace(/<g data-bag="(\w+)" data-plan='([^']+)' data-z="([\d.]+)" data-h="([\d.]+)"><\/g>/g, (m, kind, plan, z, h) =>
  m.replace("></g>", ">" + bagSvg(kit, P, JSON.parse(plan), +z, +h, kind === "fresh" ? 0.95 : 0.06, kind === "fresh" ? "fresh" : "used") + "</g>"));
const sceneSvg = () => `<svg class="apd-svg apd-main iso-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="${TEXT[L0].labelMainNight}" data-label="labelMain">
    ${SCENES.map(({ svg }) => paintBags(svg)).join("")}
  </svg>`;

const figure = `<figure class="apd-figure">
  <div class="apd-plate">
    <div class="apd-corners">
      <span class="apd-corner" data-corner="fig" aria-hidden="true">${t("fig1")}</span>
      <span class="apd-corner" data-corner="title" aria-hidden="true">${t("fig1Title")}</span>
      <span class="apd-corner" data-corner="hint" aria-hidden="true">${t("fig1Hint")}</span>
      <span class="apd-corner apd-live" data-corner="readout" data-readout role="status" aria-live="polite"></span>
    </div>
    <div class="apd-stage" tabindex="0" role="group" data-stage-focus aria-describedby="apd-help" aria-keyshortcuts="ArrowLeft ArrowRight 1 2 3 A P R">
      ${sceneSvg()}
      <span class="apd-reset-note" data-t="resetNote" aria-hidden="true">${TEXT[L0].resetNote}</span>
    </div>
  </div>
  <div class="apd-controls">
    <div class="apd-mode-tabs" role="group" aria-label="${TEXT[L0].modesLabel}">
      <button type="button" data-mode-btn="night" aria-pressed="true">${t("night")}</button>
      <button type="button" data-mode-btn="morning" aria-pressed="false">${t("morning")}</button>
    </div>
    <div class="apd-night-only" role="group" aria-label="${TEXT[L0].fig1Title}">
      <button type="button" class="apd-toggle" data-auto aria-pressed="true"><i class="apd-dot" aria-hidden="true"></i>${t("auto")}</button>
      <div class="apd-seg" role="group" aria-label="${TEXT[L0].fig1Title}">
        ${["fill", "dwell", "drain"].map((s) => `<button type="button" data-phase-btn="${s}" aria-pressed="false">${t(s)}</button>`).join("")}
      </div>
      <button type="button" class="apd-action" data-step>${t("step")}</button>
      <button type="button" class="apd-action" data-pause><span data-pause-label>${TEXT[L0].pause}</span></button>
      <button type="button" class="apd-action apd-quiet" data-replay>${t("replay")}</button>
    </div>
    <div class="apd-morning-only" role="group" aria-label="${TEXT[L0].morningChoice}">
      <div class="apd-choice" role="group" aria-label="${TEXT[L0].morningChoice}">
        <button type="button" data-morning-btn="withFluid" aria-pressed="true">${t("withFluid")}</button>
        <button type="button" data-morning-btn="withoutFluid" aria-pressed="false">${t("withoutFluid")}</button>
      </div>
      <span class="apd-prescription">${t("prescription")}</span>
    </div>
  </div>
  <p class="apd-stage-copy" data-stage-copy>${TEXT[L0].copyInitialDrain}</p>
  <p class="apd-help" id="apd-help">${t("help")}</p>
  <figcaption class="apd-legend">
    <span class="apd-key"><i class="sw sw-fresh"></i>${t("keyFresh")}</span>
    <span class="apd-key"><i class="sw sw-used"></i>${t("keyUsed")}</span>
    <span class="apd-key"><i class="sw sw-abdomen"></i>${t("keyAbdomen")}</span>
    <span class="apd-key"><i class="sw sw-machine"></i>${t("keyMachine")}</span>
  </figcaption>
</figure>`;

const anatomy = `<section class="apd-anatomy" aria-labelledby="apd-anatomy-title">
  <h2 class="apd-sr" id="apd-anatomy-title">${t("abdomenTitle")} · ${t("membraneTitle")}</h2>
  <figure class="apd-inset">
    <div class="apd-inset-head"><span>${t("fig2")}</span><h3>${t("abdomenTitle")}</h3></div>
    ${abdomenSpecimen({ prefix: "apd" })}
    <figcaption>${t("capAbdomen")}</figcaption>
  </figure>
  <figure class="apd-inset">
    <div class="apd-inset-head"><span>${t("fig3")}</span><h3>${t("membraneTitle")}</h3></div>
    ${membraneSpecimen({ prefix: "apd", particle: "apd-mem-particle" })}
    <div class="apd-closeup-controls" role="group" aria-label="${TEXT[L0].membraneHint}">
      ${["all", "waste", "water", "glucose"].map((k) => `<button type="button" data-closeup-btn="${k}" aria-pressed="${k === "all"}">${t(k)}</button>`).join("")}
    </div>
    <figcaption>${t("capMembrane")}</figcaption>
    <div class="apd-legend apd-legend-closeup">
      <span class="apd-key"><i class="sw sw-waste"></i>${t("keyWaste")}</span>
      <span class="apd-key"><i class="sw sw-water"></i>${t("keyWater")}</span>
      <span class="apd-key"><i class="sw sw-glucose"></i>${t("keyGlucose")}</span>
    </div>
  </figure>
</section>`;

const cards = `<section class="apd-cards">
  <article><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="apd-warn"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

const CSS = `
:root{--page:var(--or-page);--card:var(--or-surface);--ink:var(--or-text);--muted:var(--or-muted);--faint:var(--or-line);--strong:var(--or-ink);--accent:var(--or-teal);--fresh:#4f8dbb;--used:#b98a44;--abdomen:#75bcb4;--machine:#7fa39a;--waste:#475b53;--water:#4f94d0;--glucose:#d69a42;--mono:var(--or-font)}
*{box-sizing:border-box}
.apd-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.apd-top{margin-bottom:var(--or-s6)}
button{font:inherit}
button:focus-visible,.apd-stage:focus-visible{outline:3px solid var(--or-teal-deep);outline-offset:3px}
.apd-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.apd-figure{margin:0}
.apd-plate{position:relative;background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px 14px 0;box-shadow:var(--or-shadow)}
.apd-corners{display:flex;gap:16px;align-items:baseline;padding:2px 7px 8px;font-size:12px;color:var(--or-muted)}
.apd-corner[data-corner="fig"]{font:700 11px/1 var(--mono);color:var(--or-muted)}
.apd-corner[data-corner="title"]{font-weight:650;color:var(--or-ink)}
.apd-corner[data-corner="hint"]{margin-left:auto;font-size:11.5px;color:var(--or-muted)}
.apd-corner[data-corner="readout"]{font:600 11px/1 var(--mono);color:var(--accent);background:var(--or-teal-soft);border:1px solid var(--or-teal-soft);border-radius:var(--or-radius-sm);padding:5px 8px}
.apd-stage{position:relative;overflow:hidden;border-radius:14px;touch-action:pan-y pinch-zoom;background:var(--or-surface)}
.apd-reset-note{position:absolute;left:50%;bottom:16px;transform:translateX(-50%) translateY(4px);max-width:calc(100% - 28px);text-align:center;font:650 12px/1.35 var(--mono);color:var(--or-ink);background:rgba(255,255,255,.94);border:1px dashed var(--or-line);border-radius:var(--or-radius-sm);padding:7px 13px;opacity:0;transition:opacity .45s ease,transform .45s ease;pointer-events:none;z-index:2}
body[data-mode="night"][data-phase="reset"] .apd-reset-note{opacity:1;transform:translateX(-50%) translateY(0)}
.apd-scene{transition:opacity .45s ease}
body[data-mode="night"][data-phase="reset"] .apd-scene.apd-night{opacity:.55}
.apd-svg{display:block;width:100%;height:auto}
.apd-main{display:none}
body[data-mode] .apd-main{display:block}
@media (max-width:720px){.apd-main{width:112%;margin:-2% -6% -1%}}
.apd-scene{display:none}
body[data-mode="night"] .apd-scene.apd-night,body[data-mode="morning"] .apd-scene.apd-morning{display:inline}
.apd-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 2px 0}
.apd-mode-tabs{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface);flex:none}
.apd-mode-tabs button{font:650 12.5px/1 var(--mono);padding:10px 15px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer}
.apd-mode-tabs button:last-child{border-right:0}
.apd-mode-tabs button[aria-pressed="true"]{background:var(--strong);color:var(--or-surface)}
.apd-night-only{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
body[data-mode="morning"] .apd-night-only{display:none}
.apd-morning-only{display:none;align-items:center;gap:10px;flex-wrap:wrap}
body[data-mode="morning"] .apd-morning-only{display:flex}
.apd-seg{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface)}
.apd-seg button{font:650 12.5px/1 var(--mono);padding:10px 14px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer}
.apd-seg button:last-child{border-right:0}
.apd-seg button[aria-pressed="true"]{background:var(--strong);color:var(--or-surface)}
.apd-toggle{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--or-line);background:var(--or-surface);color:var(--or-ink);border-radius:var(--or-radius-sm);padding:9px 13px;font-size:12.5px;font-weight:650;cursor:pointer}
.apd-toggle .apd-dot{width:8px;height:8px;border-radius:50%;background:#a9a4a4;box-shadow:0 0 0 3px var(--or-page)}
.apd-toggle[aria-pressed="true"] .apd-dot{background:var(--accent);box-shadow:0 0 0 3px var(--or-teal-soft)}
.apd-action{border:1px solid var(--or-line);background:var(--or-surface);color:var(--or-ink);border-radius:var(--or-radius-sm);padding:9px 14px;font-size:12.5px;font-weight:650;cursor:pointer}
.apd-action:hover,.apd-seg button:hover,.apd-mode-tabs button:hover,.apd-toggle:hover{background:var(--or-page)}
.apd-quiet{color:var(--or-muted)}
.apd-choice{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface);flex-wrap:wrap}
.apd-choice button{font:650 12px/1.2 var(--mono);padding:10px 13px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer}
.apd-choice button:last-child{border-right:0}
.apd-choice button[aria-pressed="true"]{background:var(--or-teal-soft);color:var(--or-teal-deep)}
.apd-prescription{font-size:11.5px;color:var(--or-muted);background:var(--or-page);border:1px dashed var(--or-line);border-radius:var(--or-radius-sm);padding:5px 9px;white-space:nowrap}
.apd-stage-copy{margin:13px 2px 6px;max-width:760px;color:var(--or-ink);font-size:14.5px}
.apd-help{margin:0 2px 14px;color:var(--or-muted);font-size:12px}
kbd{font:600 10.5px/1 var(--mono);background:var(--or-page);border:1px solid var(--or-line);border-bottom-width:2px;border-radius:4px;padding:2px 5px;color:var(--or-text)}
.apd-legend{display:flex;flex-wrap:wrap;gap:8px 18px;padding:12px 2px 15px;border-top:1px solid var(--or-line);font-size:12.5px;color:var(--or-text)}
.apd-key{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sw{width:17px;height:7px;border-radius:4px;display:inline-block;flex:none}
.sw-fresh{background:var(--fresh)}.sw-used{background:var(--used)}.sw-abdomen{background:var(--abdomen)}.sw-machine{background:var(--machine)}.sw-waste{background:var(--waste);height:8px;width:8px;border-radius:50%}.sw-water{background:var(--water);height:8px;width:8px;border-radius:50%}.sw-glucose{background:var(--glucose);height:8px;width:8px;border-radius:2px;transform:rotate(45deg)}
.apd-anatomy{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:26px 0 0}
.apd-inset{margin:0;background:var(--card);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px;box-shadow:var(--or-shadow)}
.apd-inset-head{display:flex;align-items:baseline;gap:10px;padding:1px 4px 6px}
.apd-inset-head span{font:700 10.5px/1 var(--mono);color:var(--or-muted)}
.apd-inset-head h3{margin:0;font-size:15px;color:var(--or-ink)}
.apd-inset figcaption{margin:8px 5px 2px;font-size:12.5px;color:var(--or-text);line-height:1.55}
.apd-closeup-controls{display:flex;gap:0;flex-wrap:wrap;margin:8px 4px 0;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);width:max-content;max-width:100%;overflow:hidden;background:var(--or-surface)}
.apd-closeup-controls button{border:0;border-right:1px solid var(--or-line);background:transparent;padding:7px 10px;font:650 11px/1 var(--mono);color:var(--or-text);cursor:pointer}
.apd-closeup-controls button:last-child{border-right:0}
.apd-closeup-controls button[aria-pressed="true"]{background:var(--or-teal-soft);color:var(--or-teal-deep)}
.apd-legend-closeup{padding:10px 2px 2px;border-top:0;margin-top:4px;font-size:12px}
.apd-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:22px 0 0}
.apd-cards article{background:var(--card);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:15px 17px}
.apd-cards h3{margin:0 0 5px;font-size:14px;color:var(--or-ink)}
.apd-cards p{margin:0;font-size:13.5px;color:var(--or-text)}
.apd-cards .apd-warn{background:var(--or-page);border-color:var(--or-line)}
.apd-note{margin:24px 2px 0;padding-top:14px;border-top:1px solid var(--or-line);color:var(--or-muted);font-size:12px}
/* drawing */
.apd-line{fill:none;stroke-linecap:round;stroke-linejoin:round}
.apd-flow-dots{pointer-events:none}
.apd-machine-icons [data-machine-icon]{opacity:.24;transition:opacity .35s ease,filter .35s ease}
body[data-machine-phase="fill"] [data-machine-icon="fill"],body[data-machine-phase="dwell"] [data-machine-icon="dwell"],body[data-machine-phase="drain"] [data-machine-icon="drain"]{opacity:1;filter:drop-shadow(0 0 3px #7fc9c0)}
body[data-machine-phase="standby"] [data-machine-icon]{opacity:.12}
.apd-mem-particle{transition:opacity .4s ease}
body[data-closeup="waste"] .apd-mem-particle:not([data-kind="waste"]),body[data-closeup="water"] .apd-mem-particle:not([data-kind="water"]),body[data-closeup="glucose"] .apd-mem-particle:not([data-kind="glucose"]){opacity:.12}
.reduced .apd-flow-dots{display:none!important}
@media (max-width:720px){
  .apd-page{width:min(100% - 22px,620px);margin:24px auto 52px}
  .apd-top{gap:14px;margin-bottom:18px}
  .apd-plate{padding:10px 10px 0;border-radius:var(--or-radius)}
  .apd-corners{gap:8px;padding:1px 3px 7px;flex-wrap:wrap}
  .apd-corner[data-corner="hint"]{display:none}
  .apd-corner[data-corner="readout"]{margin-left:auto;font-size:10px}
  .apd-controls{gap:8px;margin-top:11px}
  .apd-mode-tabs{width:100%;display:flex}
  .apd-mode-tabs button{flex:1;padding:10px 6px}
  .apd-night-only{width:100%;gap:7px}
  .apd-seg{width:100%;display:flex}
  .apd-seg button{flex:1;padding:10px 6px}
  .apd-toggle{flex:1;justify-content:center}
  .apd-action{flex:1;text-align:center}
  .apd-morning-only{width:100%}
  .apd-choice{width:100%;display:flex}
  .apd-choice button{flex:1;padding:10px 6px}
  .apd-prescription{width:100%;text-align:center;white-space:normal}
  .apd-stage-copy{font-size:14px}
  .apd-anatomy{grid-template-columns:1fr;gap:14px;margin-top:18px}
  .apd-inset{padding:11px;border-radius:15px}
  .apd-cards{grid-template-columns:1fr;gap:10px}
  .apd-closeup-controls{width:100%}
  .apd-closeup-controls button{flex:1;padding:8px 5px}
  .apd-legend{gap:7px 14px;font-size:12px}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .apd-flow-dots{display:none!important}
  .apd-mem-particle{transition:none}
  .apd-reset-note,.apd-scene{transition:none}
}
`;

const MODEL_SRC = readFileSync(join(HERE, "src/model.mjs"), "utf8").replace(/^export /gm, "");
// the kit's own page builder contains a closing script tag in a string
const KIT_SRC = readFileSync(join(HERE, "kit/iso-kit.mjs"), "utf8").replace(/^export /gm, "").replace(/<\/(script)/gi, "<\\/$1");
const LABELS_SRC = readFileSync(join(HERE, "src/labels.mjs"), "utf8").replace(/^export /gm, "");

const LIVE = KIT_SRC + LANG_JS + `
const P = ${JSON.stringify(P)};
const bagSvg = ${bagSvg.toString()};
const KIT = { slabOf, solidSvg };
const T = ${JSON.stringify(TEXT)};
const canAnimate = ${canAnimate.toString()};
const createVisibilityTracker = ${createVisibilityTracker.toString()};
const M = (() => {
${MODEL_SRC}
return { PHASES, MANUAL_PHASES, MODES, MORNING_CHOICES, CLOSEUPS, STATIC_PROGRESS, DURATION, CYCLES, createState, nextNightPhase, advance, progressOf, levelAt, levelsAt, morningLevels, stateLevels, flowAt, flowFor, patientDirection, machinePhase, setPhase, stepNight, setMode, setMorningFluid, toggleAuto, togglePause, replay, settle, setCloseup, visibleForCloseup, stageView };
})();
const L = (() => {
${LABELS_SRC}
return { copyKeyFor, labelsFor, createLabelSync };
})();
const NS = "http://www.w3.org/2000/svg";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 720px)");
const readout = document.querySelector("[data-readout]");
const stageCopy = document.querySelector("[data-stage-copy]");
const pauseLabel = document.querySelector("[data-pause-label]");
const pauseBtn = document.querySelector("[data-pause]");
const autoBtn = document.querySelector("[data-auto]");
const modeButtons = [...document.querySelectorAll("[data-mode-btn]")];
const phaseButtons = [...document.querySelectorAll("[data-phase-btn]")];
const morningButtons = [...document.querySelectorAll("[data-morning-btn]")];
const closeupButtons = [...document.querySelectorAll("[data-closeup-btn]")];
const stageEl = document.querySelector("[data-stage-focus]");
const scenes = [...document.querySelectorAll("[data-scene]")];
const labelSync = L.createLabelSync((labels) => {
  stageEl.setAttribute("aria-label", labels.stage);
  for (const el of document.querySelectorAll('[data-label="labelMain"]')) el.setAttribute("aria-label", labels.main);
});
let lang = readLang(["apd-lang"]);
let state = M.createState();
let raf = 0, last = 0;
let visible = !document.hidden, onScreen = !("IntersectionObserver" in window);
const visibleRegions = createVisibilityTracker();
const flows = [];
const canRun = () => canAnimate({ reduced: reduced.matches, playing: state.playing, visible, onScreen });

function setupFlows() {
  flows.length = 0;
  for (const scene of scenes) {
    const svg = scene.closest("svg");
    if (!svg || getComputedStyle(svg).display === "none") continue;
    for (const group of scene.querySelectorAll("[data-flow]")) {
      const name = group.dataset.flow;
      const path = scene.querySelector('[data-line="' + name + '"] path');
      if (!path) continue;
      group.replaceChildren();
      const len = path.getTotalLength();
      if (!len) continue;
      const dots = [];
      for (let i = 0; i < 7; i++) {
        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("r", i % 3 === 0 ? "3.1" : "2.4");
        dot.setAttribute("stroke", "#fffaf0");
        dot.setAttribute("stroke-width", ".8");
        dot.dataset.phase = String(i / 7);
        group.appendChild(dot);
        dots.push(dot);
      }
      flows.push({ name, path, len, dots, group });
    }
  }
}

function renderLevels(view) {
  for (const el of document.querySelectorAll(".apd-scene.apd-" + state.mode + " [data-bag]")) {
    const kind = el.dataset.bag;
    const level = Math.round(Math.max(0, Math.min(1, view.levels[kind] || 0)) * 400) / 400;
    if (el._level === level) continue;
    el._level = level;
    el.innerHTML = bagSvg(KIT, P, JSON.parse(el.dataset.plan), Number(el.dataset.z), Number(el.dataset.h), level, kind === "fresh" ? "fresh" : "used");
  }
  for (const el of document.querySelectorAll("[data-fill]")) {
    const level = Math.max(0, Math.min(1, view.levels[el.dataset.fill] || 0));
    const top = Number(el.dataset.top), h = Number(el.dataset.h);
    el.setAttribute("y", (top + (1 - level) * h).toFixed(1));
    el.setAttribute("height", (level * h).toFixed(1));
  }
  for (const el of document.querySelectorAll("[data-fill-surface]")) {
    const level = Math.max(0, Math.min(1, view.levels[el.dataset.fillSurface] || 0));
    const top = Number(el.dataset.top), h = Number(el.dataset.h);
    el.setAttribute("y", (top + (1 - level) * h).toFixed(1));
  }
}

function renderFlows(view) {
  const active = new Map(view.flow.lines || []);
  for (const flow of flows) {
    const reverse = active.get(flow.name);
    if (!active.has(flow.name) || reduced.matches) {
      flow.group.style.display = "none";
      continue;
    }
    flow.group.style.display = "";
    const color = view.flow.kind === "drain" ? "#b98a44" : "#4f8dbb";
    const speed = view.flow.kind === "drain" ? 0.085 : 0.105;
    for (const dot of flow.dots) {
      const raw = ((state.elapsed * speed + Number(dot.dataset.phase)) % 1 + 1) % 1;
      const s = reverse ? 1 - raw : raw;
      const p = flow.path.getPointAtLength(s * flow.len);
      dot.setAttribute("cx", p.x.toFixed(1));
      dot.setAttribute("cy", p.y.toFixed(1));
      dot.setAttribute("fill", color);
      dot.setAttribute("opacity", Math.min(1, s * 9, (1 - s) * 9).toFixed(2));
    }
  }
}

function renderMembrane() {
  for (const el of document.querySelectorAll(".apd-mem-particle")) {
    const kind = el.dataset.kind;
    const phase = Number(el.dataset.phase) || 0;
    const x = Number(el.dataset.x), y0 = Number(el.dataset.y0), y1 = Number(el.dataset.y1);
    const still = reduced.matches;
    const speed = kind === "water" ? 0.16 : kind === "waste" ? 0.105 : 0.085;
    const t = still ? (phase + 0.45) % 1 : ((state.elapsed * speed + phase) % 1 + 1) % 1;
    const sway = Math.sin(t * Math.PI * 2 + phase * 7) * (kind === "water" ? 2 : kind === "glucose" ? 4 : 5);
    const y = y0 + (y1 - y0) * t;
    if (el.tagName === "circle") {
      el.setAttribute("cx", (x + sway).toFixed(1));
      el.setAttribute("cy", y.toFixed(1));
    } else {
      el.setAttribute("transform", "translate(" + sway.toFixed(1) + " " + (y - y0).toFixed(1) + ")");
    }
  }
}

function copyKey() {
  return L.copyKeyFor(state);
}

function readoutText() {
  if (state.mode === "morning") return T[lang][state.morningFluid === "withFluid" ? "readoutMorningWith" : "readoutMorningWithout"];
  if (state.phase === "reset") return T[lang].readoutReset;
  const phase = T[lang][state.phase];
  if (reduced.matches) return T[lang].readoutStill.replace("{phase}", phase);
  if (!state.playing) return T[lang].readoutPaused.replace("{phase}", phase);
  return (state.auto ? T[lang].readoutNight : T[lang].readoutManual).replace("{phase}", phase);
}

function updateText() {
  document.documentElement.lang = htmlLang(lang);
  document.title = T[lang].pageTitle;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = T[lang][el.dataset.t];
  paintSite(lang, T[lang].lang);
  document.querySelector(".apd-mode-tabs").setAttribute("aria-label", T[lang].modesLabel);
  document.querySelector(".apd-night-only").setAttribute("aria-label", T[lang].fig1Title);
  document.querySelector(".apd-seg").setAttribute("aria-label", T[lang].fig1Title);
  document.querySelector(".apd-closeup-controls").setAttribute("aria-label", T[lang].membraneHint);
  document.querySelector(".apd-morning-only").setAttribute("aria-label", T[lang].morningChoice);
  document.querySelector(".apd-choice").setAttribute("aria-label", T[lang].morningChoice);
  for (const el of document.querySelectorAll('[data-label]:not([data-label="labelMain"])')) {
    el.setAttribute("aria-label", T[lang][el.dataset.label]);
  }
}

function sync() {
  const view = M.stageView(state);
  document.body.dataset.mode = state.mode;
  document.body.dataset.phase = state.mode === "night" ? state.phase : "morning";
  document.body.dataset.closeup = state.closeup;
  document.body.dataset.machinePhase = view.machinePhase;
  document.body.classList.toggle("reduced", reduced.matches);
  labelSync(L.labelsFor(T, lang, state));
  const text = readoutText();
  if (readout.textContent !== text) readout.textContent = text;
  const copy = T[lang][copyKey()];
  if (stageCopy.textContent !== copy) stageCopy.textContent = copy;
  pauseLabel.textContent = state.playing ? T[lang].pause : T[lang].resume;
  pauseBtn.setAttribute("aria-label", state.playing ? T[lang].pause : T[lang].resume);
  pauseBtn.setAttribute("aria-pressed", String(!state.playing));
  autoBtn.setAttribute("aria-pressed", String(state.auto));
  for (const b of modeButtons) b.setAttribute("aria-pressed", String(b.dataset.modeBtn === state.mode));
  for (const b of phaseButtons) b.setAttribute("aria-pressed", String(b.dataset.phaseBtn === state.phase && state.mode === "night"));
  for (const b of morningButtons) b.setAttribute("aria-pressed", String(b.dataset.morningBtn === state.morningFluid));
  for (const b of closeupButtons) b.setAttribute("aria-pressed", String(b.dataset.closeupBtn === state.closeup));
  renderLevels(view);
  renderFlows(view);
  renderMembrane();
}

function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  state = M.advance(state, dt);
  sync();
  raf = canRun() ? requestAnimationFrame(frame) : 0;
}

function startLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
  if (!canRun()) return;
  raf = requestAnimationFrame(frame);
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
}

function settleIfReduced() {
  if (reduced.matches) state = M.settle(state);
}

function setMode(mode) {
  state = M.setMode(state, mode);
  settleIfReduced();
  sync();
  setupFlows();
  sync();
  startLoop();
}

function setPhase(phase) {
  state = M.setPhase(state, phase);
  settleIfReduced();
  sync();
  startLoop();
}

function step() {
  state = M.stepNight(state);
  settleIfReduced();
  sync();
  startLoop();
}

function toggleAuto() {
  state = M.toggleAuto(state);
  sync();
  startLoop();
}

function togglePause() {
  state = M.togglePause(state);
  last = 0;
  sync();
  startLoop();
}

function doReplay() {
  state = M.replay(state);
  settleIfReduced();
  sync();
  startLoop();
}

function setCloseup(kind) {
  state = M.setCloseup(state, kind);
  sync();
}

modeButtons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.modeBtn)));
phaseButtons.forEach((b) => b.addEventListener("click", () => setPhase(b.dataset.phaseBtn)));
morningButtons.forEach((b) => b.addEventListener("click", () => { state = M.setMorningFluid(state, b.dataset.morningBtn); sync(); }));
closeupButtons.forEach((b) => b.addEventListener("click", () => setCloseup(b.dataset.closeupBtn)));
autoBtn.addEventListener("click", toggleAuto);
pauseBtn.addEventListener("click", togglePause);
document.querySelector("[data-step]").addEventListener("click", step);
document.querySelector("[data-replay]").addEventListener("click", doReplay);
document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); updateText(); sync(); }));

stageEl.addEventListener("keydown", (e) => {
  const direct = { "1": "fill", "2": "dwell", "3": "drain" };
  if (direct[e.key]) { setPhase(direct[e.key]); e.preventDefault(); return; }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const modes = ["night", "morning"];
    const i = modes.indexOf(state.mode);
    setMode(modes[(i + (e.key === "ArrowRight" ? 1 : -1) + 2) % 2]);
    e.preventDefault();
  } else if (e.key === "a" || e.key === "A") { toggleAuto(); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P" || e.key === " ") { togglePause(); e.preventDefault(); }
  else if (e.key === "r" || e.key === "R") { doReplay(); e.preventDefault(); }
});

reduced.addEventListener("change", () => {
  if (reduced.matches) {
    stopLoop();
    state = M.settle(state);
  }
  sync();
  startLoop();
});

narrow.addEventListener("change", () => { setupFlows(); sync(); startLoop(); });

document.addEventListener("visibilitychange", () => {
  visible = !document.hidden;
  if (!visible) stopLoop();
  else startLoop();
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      onScreen = visibleRegions.update(entry.target, entry.isIntersecting);
    }
    if (onScreen) startLoop();
    else stopLoop();
  });
  observer.observe(document.querySelector(".apd-figure"));
  observer.observe(document.querySelector(".apd-membrane-svg").closest(".apd-inset"));
}

if (reduced.matches) state = M.settle(state);
updateText();
sync();
setupFlows();
sync();
startLoop();
`;

const html = `<!doctype html>
<html lang="${LANGS.find((l) => l.code === L0).html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${TEXT[L0].lead}">
<title>${TEXT[L0].pageTitle}</title>
<style>${kit.ISO_CSS}
${MATERIAL_CSS}
${themeCss()}
${CSS}</style>
</head>
<body data-mode="night" data-machine-phase="drain" data-closeup="all" class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="apd-page">
  <header class="apd-top">
    <h1 class="or-title" data-t="pageTitle">${TEXT[L0].pageTitle}</h1>
    <p class="or-lead" data-t="lead">${TEXT[L0].lead}</p>
  </header>
  ${figure}
  ${anatomy}
  ${cards}
  <p class="apd-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " kB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
