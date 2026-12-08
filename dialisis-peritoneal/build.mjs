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
// first paint of the bags at each stage's starting levels
const START = { drain: { fresh: 0.92, drain: 0.04 }, fill: { fresh: 0.92, drain: 0.86 } };
const paintBags = (svg, stage) => svg.replace(/<g data-bag="(\w+)" data-plan='([^']+)' data-z="([\d.]+)" data-h="([\d.]+)"><\/g>/g, (m, kind, plan, z, h) =>
  m.replace("></g>", ">" + bagSvg(kit, P, JSON.parse(plan), +z, +h, START[stage]?.[kind] ?? 0, kind === "fresh" ? "fresh" : "used") + "</g>"));
const sceneSvg = () => `<svg class="pd-svg pd-main iso-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" role="img" aria-label="${TEXT[L0].labelMain}" data-label="labelMain">
    ${SCENES.map(({ svg }, i) => paintBags(svg, ["drain", "fill", "dwell"][i])).join("")}
  </svg>`;

const figure = `<figure class="pd-figure">
  <div class="pd-plate">
    <div class="pd-corners">
      <span class="pd-corner" data-corner="fig" aria-hidden="true">${t("fig1")}</span>
      <span class="pd-corner" data-corner="title" aria-hidden="true">${t("fig1Title")}</span>
      <span class="pd-corner" data-corner="hint" aria-hidden="true">${t("fig1Hint")}</span>
      <span class="pd-corner pd-live" data-corner="readout" data-readout role="status" aria-live="polite"></span>
    </div>
    <div class="pd-stage" tabindex="0" role="group" data-stage-focus aria-describedby="pd-help" aria-keyshortcuts="ArrowLeft ArrowRight 1 2 3 P R">
      ${sceneSvg()}
    </div>
  </div>
  <div class="pd-controls">
    <div class="pd-seg" role="group" aria-label="${TEXT[L0].stagesLabel}">
      ${["drain", "fill", "dwell"].map((s) => `<button type="button" data-stage-btn="${s}" aria-pressed="${s === "drain"}">${t(s)}</button>`).join("")}
    </div>
    <button type="button" class="pd-action" data-pause><span data-pause-label>${TEXT[L0].pause}</span></button>
    <button type="button" class="pd-action pd-quiet" data-replay>${t("replay")}</button>
  </div>
  <p class="pd-stage-copy" data-stage-copy>${TEXT[L0].copyDrain}</p>
  <p class="pd-help" id="pd-help"><kbd>←</kbd><kbd>→</kbd> ${t("stagesLabel")} · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> · <kbd>P</kbd> · <kbd>R</kbd></p>
  <figcaption class="pd-legend">
    <span class="pd-key"><i class="sw sw-fresh"></i>${t("keyFresh")}</span>
    <span class="pd-key"><i class="sw sw-used"></i>${t("keyUsed")}</span>
    <span class="pd-key"><i class="sw sw-abdomen"></i>${t("keyAbdomen")}</span>
    <span class="pd-key"><i class="sw sw-clamp"></i>${t("keyClamp")}</span>
  </figcaption>
</figure>`;

const anatomy = `<section class="pd-anatomy" aria-labelledby="pd-anatomy-title">
  <h2 class="pd-sr" id="pd-anatomy-title">${t("abdomenTitle")} · ${t("membraneTitle")}</h2>
  <figure class="pd-inset">
    <div class="pd-inset-head"><span>${t("fig2")}</span><h3>${t("abdomenTitle")}</h3></div>
    ${abdomenSpecimen()}
    <figcaption>${t("capAbdomen")}</figcaption>
  </figure>
  <figure class="pd-inset">
    <div class="pd-inset-head"><span>${t("fig2")}</span><h3>${t("membraneTitle")}</h3></div>
    ${membraneSpecimen()}
    <div class="pd-closeup-controls" role="group" aria-label="${TEXT[L0].membraneHint}">
      ${["all", "waste", "water", "glucose"].map((k) => `<button type="button" data-closeup-btn="${k}" aria-pressed="${k === "all"}">${t(k)}</button>`).join("")}
    </div>
    <figcaption>${t("capMembrane")}</figcaption>
    <div class="pd-legend pd-legend-closeup">
      <span class="pd-key"><i class="sw sw-waste"></i>${t("keyWaste")}</span>
      <span class="pd-key"><i class="sw sw-water"></i>${t("keyWater")}</span>
      <span class="pd-key"><i class="sw sw-glucose"></i>${t("keyGlucose")}</span>
    </div>
  </figure>
</section>`;

const cards = `<section class="pd-cards">
  <article><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="pd-warn"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

const CSS = `
:root{--page:var(--or-page);--card:var(--or-surface);--ink:var(--or-text);--muted:var(--or-muted);--faint:var(--or-line);--strong:var(--or-ink);--accent:var(--or-teal);--fresh:#4f8dbb;--used:#b98a44;--abdomen:#75bcb4;--clamp:#4d615b;--waste:#475b53;--water:#4f94d0;--glucose:#d69a42;--sweater:#6c9186;--mono:var(--or-font)}
*{box-sizing:border-box}
.pd-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.pd-top{margin-bottom:var(--or-s6)}
button{font:inherit}
button:focus-visible,.pd-stage:focus-visible{outline:3px solid var(--or-teal-deep);outline-offset:3px}
.pd-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.pd-figure{margin:0}
.pd-plate{max-width:860px}
.pd-plate{position:relative;background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px 14px 0;box-shadow:var(--or-shadow)}
.pd-corners{display:flex;gap:16px;align-items:baseline;padding:2px 7px 8px;font-size:12px;color:var(--or-muted)}
.pd-corner[data-corner="fig"]{font:700 11px/1 var(--mono);color:var(--or-muted)}
.pd-corner[data-corner="title"]{font-weight:650;color:var(--or-ink)}
.pd-corner[data-corner="hint"]{margin-left:auto;font-size:11.5px;color:var(--or-muted)}
.pd-corner[data-corner="readout"]{font:600 11px/1 var(--mono);color:var(--accent);background:var(--or-teal-soft);border:1px solid var(--or-teal-soft);border-radius:var(--or-radius-sm);padding:5px 8px}
.pd-stage{overflow:hidden;border-radius:14px;touch-action:pan-y pinch-zoom;background:var(--or-surface)}
.pd-svg{display:block;width:100%;height:auto}
.pd-main{display:block}
.pd-scene{display:none}
body[data-stage="drain"] .pd-scene[data-stage="drain"],body[data-stage="fill"] .pd-scene[data-stage="fill"],body[data-stage="dwell"] .pd-scene[data-stage="dwell"]{display:inline}
.pd-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 2px 0}
.pd-seg{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface)}
.pd-seg button{font:650 12.5px/1 var(--mono);padding:10px 15px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer}
.pd-seg button:last-child{border-right:0}
.pd-seg button[aria-pressed="true"]{background:var(--strong);color:var(--or-surface)}
.pd-action{border:1px solid var(--or-line);background:var(--or-surface);color:var(--or-ink);border-radius:var(--or-radius-sm);padding:9px 14px;font-size:12.5px;font-weight:650;cursor:pointer}
.pd-action:hover,.pd-seg button:hover{background:var(--or-page)}
.pd-quiet{color:var(--or-muted)}
.pd-stage-copy{margin:13px 2px 6px;max-width:730px;color:var(--or-ink);font-size:14.5px}
.pd-help{margin:0 2px 14px;color:var(--or-muted);font-size:12px}
kbd{font:600 10.5px/1 var(--mono);background:var(--or-page);border:1px solid var(--or-line);border-bottom-width:2px;border-radius:4px;padding:2px 5px;color:var(--or-text)}
.pd-legend{display:flex;flex-wrap:wrap;gap:8px 18px;padding:12px 2px 15px;border-top:1px solid var(--or-line);font-size:12.5px;color:var(--or-text)}
.pd-key{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sw{width:17px;height:7px;border-radius:4px;display:inline-block;flex:none}
.sw-fresh{background:var(--fresh)}.sw-used{background:var(--used)}.sw-abdomen{background:var(--abdomen)}.sw-clamp{background:var(--clamp)}.sw-waste{background:var(--waste);height:8px;width:8px;border-radius:50%}.sw-water{background:var(--water);height:8px;width:8px;border-radius:50%}.sw-glucose{background:var(--glucose);height:8px;width:8px;border-radius:2px;transform:rotate(45deg)}
.pd-anatomy{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:26px 0 0}
.pd-inset{margin:0;background:var(--card);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px;box-shadow:var(--or-shadow)}
.pd-inset-head{display:flex;align-items:baseline;gap:10px;padding:1px 4px 6px}
.pd-inset-head span{font:700 10.5px/1 var(--mono);color:var(--or-muted)}
.pd-inset-head h3{margin:0;font-size:15px;color:var(--or-ink)}
.pd-inset figcaption{margin:8px 5px 2px;font-size:12.5px;color:var(--or-text);line-height:1.55}
.pd-closeup-controls{display:flex;gap:0;flex-wrap:wrap;margin:8px 4px 0;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);width:max-content;max-width:100%;overflow:hidden;background:var(--or-surface)}
.pd-closeup-controls button{border:0;border-right:1px solid var(--or-line);background:transparent;padding:7px 10px;font:650 11px/1 var(--mono);color:var(--or-text);cursor:pointer}
.pd-closeup-controls button:last-child{border-right:0}
.pd-closeup-controls button[aria-pressed="true"]{background:var(--or-teal-soft);color:var(--or-teal-deep)}
.pd-legend-closeup{padding:10px 2px 2px;border-top:0;margin-top:4px;font-size:12px}
.pd-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:22px 0 0}
.pd-cards article{background:var(--card);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:15px 17px}
.pd-cards h3{margin:0 0 5px;font-size:14px;color:var(--or-ink)}
.pd-cards p{margin:0;font-size:13.5px;color:var(--or-text)}
.pd-cards .pd-warn{background:var(--or-page);border-color:var(--or-line)}
.pd-note{margin:24px 2px 0;padding-top:14px;border-top:1px solid var(--or-line);color:var(--or-muted);font-size:12px}
/* drawing */
.pd-line{fill:none;stroke-linecap:round;stroke-linejoin:round}
.pd-particle{pointer-events:none}
.pd-flow-dots{pointer-events:none}
.pd-tube.inactive{opacity:.72}
.pd-flow-static{display:none;pointer-events:none}
.reduced .pd-flow-dots{display:none}
.reduced .pd-flow-static{display:inline}
body[data-closeup="waste"] .mem-particle:not([data-kind="waste"]),body[data-closeup="water"] .mem-particle:not([data-kind="water"]),body[data-closeup="glucose"] .mem-particle:not([data-kind="glucose"]){opacity:.12}
.mem-particle{transition:opacity .4s ease}
@media (max-width:720px){
  .pd-page{width:min(100% - 22px,620px);margin:24px auto 52px}
  .pd-top{gap:14px;margin-bottom:18px}
  .pd-plate{padding:10px 10px 0;border-radius:var(--or-radius)}
  .pd-corners{gap:8px;padding:1px 3px 7px;flex-wrap:wrap}
  .pd-corner[data-corner="hint"]{display:none}
  .pd-corner[data-corner="readout"]{margin-left:auto;font-size:10px}
  .pd-stage{margin:0 -6px}
  .pd-main{width:114%;margin:-3% -7% -2%}
  .pd-controls{gap:8px;margin-top:11px}
  .pd-seg{width:100%;display:flex}
  .pd-seg button{flex:1;padding:10px 6px}
  .pd-action{flex:1;text-align:center}
  .pd-stage-copy{font-size:14px}
  .pd-anatomy{grid-template-columns:1fr;gap:14px;margin-top:18px}
  .pd-inset{padding:11px;border-radius:15px}
  .pd-cards{grid-template-columns:1fr;gap:10px}
  .pd-closeup-controls{width:100%}
  .pd-closeup-controls button{flex:1;padding:8px 5px}
  .pd-legend{gap:7px 14px;font-size:12px}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .pd-flow-dots{display:none}
  .pd-flow-static{display:inline}
  .mem-particle{transition:none}
}
`;

const MODEL_SRC = readFileSync(join(HERE, "src/model.mjs"), "utf8").replace(/^export /gm, "");
// the kit's own page builder contains a closing script tag in a string
const KIT_SRC = readFileSync(join(HERE, "kit/iso-kit.mjs"), "utf8").replace(/^export /gm, "").replace(/<\/(script)/gi, "<\\/$1");

const LIVE = KIT_SRC + LANG_JS + `
const P = ${JSON.stringify(P)};
const bagSvg = ${bagSvg.toString()};
const KIT = { slabOf, solidSvg };
const T = ${JSON.stringify(TEXT)};
const canAnimate = ${canAnimate.toString()};
const createVisibilityTracker = ${createVisibilityTracker.toString()};
const MODEL = (() => {
${MODEL_SRC}
return { STAGE, CLOSEUPS, STATIC_PROGRESS, createState, setStage, replay, togglePause, setCloseup, advance, stageView, visibleForCloseup };
})();
const NS = "http://www.w3.org/2000/svg";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const readout = document.querySelector("[data-readout]");
const stageCopy = document.querySelector("[data-stage-copy]");
const pauseLabel = document.querySelector("[data-pause-label]");
const pauseBtn = document.querySelector("[data-pause]");
const stageButtons = [...document.querySelectorAll("[data-stage-btn]")];
const closeupButtons = [...document.querySelectorAll("[data-closeup-btn]")];
const stageEl = document.querySelector("[data-stage-focus]");
let lang = readLang(["pd-lang"]);
let state = MODEL.createState("drain");
let raf = 0, last = 0;
let visible = !document.hidden, onScreen = !("IntersectionObserver" in window);
const visibleRegions = createVisibilityTracker();
const flows = [];
const canRun = () => canAnimate({ reduced: reduced.matches, playing: state.playing, visible, onScreen });

function setupFlows() {
  for (const scene of document.querySelectorAll("[data-scene]")) {
    const stage = scene.dataset.stage;
    const cfg = MODEL.STAGE[stage];
    if (!cfg.flow) continue;
    const path = scene.querySelector('[data-tube="' + stage + '"] path');
    if (!path) continue;
    const len = path.getTotalLength();
    if (!len) continue;
    const dots = document.createElementNS(NS, "g");
    dots.setAttribute("class", "pd-flow-dots");
    const still = document.createElementNS(NS, "g");
    still.setAttribute("class", "pd-flow-static");
    const color = stage === "drain" ? "#b98a44" : "#4f8dbb";
    const list = [];
    for (let i = 0; i < 8; i++) {
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("r", i % 3 === 0 ? "3.1" : "2.4");
      dot.setAttribute("fill", color);
      dot.setAttribute("stroke", "#fffaf0");
      dot.setAttribute("stroke-width", ".8");
      dot._phase = i / 8;
      dots.appendChild(dot);
      list.push(dot);
    }
    for (const f of [0.28, 0.56, 0.8]) {
      const p = path.getPointAtLength(len * f);
      const p2 = path.getPointAtLength(Math.min(len, len * f + 3));
      const angle = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
      const chev = document.createElementNS(NS, "path");
      chev.setAttribute("d", "M-5 -4L2 0L-5 4");
      chev.setAttribute("fill", "none");
      chev.setAttribute("stroke", color);
      chev.setAttribute("stroke-width", "2.2");
      chev.setAttribute("stroke-linecap", "round");
      chev.setAttribute("stroke-linejoin", "round");
      chev.setAttribute("opacity", ".75");
      chev.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + angle.toFixed(1) + ")");
      still.appendChild(chev);
    }
    scene.appendChild(dots);
    scene.appendChild(still);
    flows.push({ stage, path, len, dots: list });
  }
}

function renderLevels(view) {
  for (const el of document.querySelectorAll('.pd-scene[data-stage="' + state.stage + '"] [data-bag]')) {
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

function renderFlows() {
  for (const flow of flows) {
    const speed = flow.stage === "drain" ? 0.085 : 0.105;
    for (const dot of flow.dots) {
      const s = ((state.elapsed * speed + dot._phase) % 1 + 1) % 1;
      const p = flow.path.getPointAtLength(s * flow.len);
      dot.setAttribute("cx", p.x.toFixed(1));
      dot.setAttribute("cy", p.y.toFixed(1));
      dot.setAttribute("opacity", Math.min(1, s * 9, (1 - s) * 9).toFixed(2));
    }
  }
}

function renderMembrane() {
  for (const el of document.querySelectorAll(".mem-particle")) {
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

function updateText() {
  document.documentElement.lang = htmlLang(lang);
  document.title = T[lang].pageTitle;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = T[lang][el.dataset.t];
  paintSite(lang, T[lang].lang);
  document.querySelector(".pd-seg").setAttribute("aria-label", T[lang].stagesLabel);
  document.querySelector(".pd-closeup-controls").setAttribute("aria-label", T[lang].membraneHint);
  stageEl.setAttribute("aria-label", T[lang].fig1Title + ". " + T[lang]["labelMain" + cap(state.stage)] + ". " + T[lang].help);
  for (const el of document.querySelectorAll("[data-label]")) {
    const key = el.dataset.label === "labelMain" ? "labelMain" + cap(state.stage) : el.dataset.label;
    el.setAttribute("aria-label", T[lang][key]);
  }
}

function sync() {
  const view = MODEL.stageView(state);
  document.body.dataset.stage = state.stage;
  document.body.dataset.closeup = state.closeup;
  document.body.classList.toggle("reduced", reduced.matches);
  const name = T[lang][state.stage];
  const readoutText = (reduced.matches ? T[lang].readoutStill : state.playing ? T[lang].readoutPlaying : T[lang].readoutPaused).replace("{stage}", name);
  if (readout.textContent !== readoutText) readout.textContent = readoutText;
  const copy = T[lang]["copy" + cap(state.stage)];
  if (stageCopy.textContent !== copy) stageCopy.textContent = copy;
  pauseLabel.textContent = state.playing ? T[lang].pause : T[lang].resume;
  pauseBtn.setAttribute("aria-label", state.playing ? T[lang].pause : T[lang].resume);
  pauseBtn.setAttribute("aria-pressed", String(!state.playing));
  for (const b of stageButtons) b.setAttribute("aria-pressed", String(b.dataset.stageBtn === state.stage));
  for (const b of closeupButtons) b.setAttribute("aria-pressed", String(b.dataset.closeupBtn === state.closeup));
  renderLevels(view);
  renderFlows();
  renderMembrane();
}

function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  state = MODEL.advance(state, dt);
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

function setStage(stage) {
  state = MODEL.setStage(state, stage);
  if (reduced.matches) state = MODEL.advance(state, 99);
  updateText();
  sync();
  startLoop();
}

function togglePause() {
  state = MODEL.togglePause(state);
  last = 0;
  sync();
  startLoop();
}

function doReplay() {
  state = MODEL.replay(state);
  if (reduced.matches) state = MODEL.advance(state, 99);
  sync();
  startLoop();
}

function setCloseup(kind) {
  state = MODEL.setCloseup(state, kind);
  sync();
}

stageButtons.forEach((b) => b.addEventListener("click", () => setStage(b.dataset.stageBtn)));
pauseBtn.addEventListener("click", togglePause);
document.querySelector("[data-replay]").addEventListener("click", doReplay);
closeupButtons.forEach((b) => b.addEventListener("click", () => setCloseup(b.dataset.closeupBtn)));
document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); updateText(); sync(); }));

stageEl.addEventListener("keydown", (e) => {
  const direct = { "1": "drain", "2": "fill", "3": "dwell" };
  if (direct[e.key]) { setStage(direct[e.key]); e.preventDefault(); return; }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const i = ["drain", "fill", "dwell"].indexOf(state.stage);
    const d = e.key === "ArrowRight" ? 1 : -1;
    setStage(["drain", "fill", "dwell"][(i + d + 3) % 3]);
    e.preventDefault();
  } else if (e.key === "Home") { setStage("drain"); e.preventDefault(); }
  else if (e.key === "End") { setStage("dwell"); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P" || e.key === " ") { togglePause(); e.preventDefault(); }
  else if (e.key === "r" || e.key === "R") { doReplay(); e.preventDefault(); }
});

reduced.addEventListener("change", () => {
  if (reduced.matches) {
    stopLoop();
    state = MODEL.advance(state, 99);
  } else {
    state = MODEL.setStage(state, state.stage);
  }
  sync();
  startLoop();
});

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
  observer.observe(document.querySelector(".pd-figure"));
  observer.observe(document.querySelector(".pd-membrane-svg").closest(".pd-inset"));
}

setupFlows();
if (reduced.matches) state = MODEL.advance(state, 99);
updateText();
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
<body data-stage="drain" data-closeup="all" class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="pd-page">
  <header class="pd-top">
    <h1 class="or-title" data-t="pageTitle">${TEXT[L0].pageTitle}</h1>
    <p class="or-lead" data-t="lead">${TEXT[L0].lead}</p>
  </header>
  ${figure}
  ${anatomy}
  ${cards}
  <p class="pd-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " kB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
