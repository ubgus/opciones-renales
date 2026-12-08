import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TEXT } from "./src/text.mjs";
import { overviewSpecimen } from "./src/overview.mjs";
import { closeupSpecimen } from "./src/closeup.mjs";
import { STEPS } from "./src/model.mjs";
import { MATERIAL_CSS } from "./src/materials.mjs";
import * as kit from "./kit/iso-kit.mjs";
import { canAnimate, createVisibilityTracker } from "./src/animation.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const t0 = Date.now();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const overview = overviewSpecimen().svg;
const closeup = closeupSpecimen().svg;

const fig1 = `<figure class="kt-figure kt-fig1">
  <div class="kt-plate">
    <div class="kt-corners">
      <span class="kt-corner" data-corner="fig" aria-hidden="true">${t("fig1")}</span>
      <span class="kt-corner" data-corner="title">${t("fig1Title")}</span>
      <span class="kt-corner" data-corner="hint" aria-hidden="true">${t("fig1Hint")}</span>
    </div>
    <div class="kt-stage">${overview}</div>
  </div>
  <figcaption class="kt-caption">${t("capOverview")}</figcaption>
  <div class="kt-legend">
    <span class="kt-key"><i class="sw sw-artery"></i>${t("keyArtery")}</span>
    <span class="kt-key"><i class="sw sw-vein"></i>${t("keyVein")}</span>
    <span class="kt-key"><i class="sw sw-urine"></i>${t("keyUrine")}</span>
    <span class="kt-key"><i class="sw sw-own"></i>${t("keyOwn")}</span>
    <span class="kt-key"><i class="sw sw-new"></i>${t("keyNew")}</span>
  </div>
</figure>`;

const fig2 = `<figure class="kt-figure kt-fig2">
  <div class="kt-plate">
    <div class="kt-corners">
      <span class="kt-corner" data-corner="fig" aria-hidden="true">${t("fig2")}</span>
      <span class="kt-corner" data-corner="title">${t("fig2Title")}</span>
      <span class="kt-corner" data-corner="hint" aria-hidden="true">${t("fig2Hint")}</span>
      <span class="kt-corner kt-live" data-corner="readout" data-readout role="status" aria-live="polite"></span>
    </div>
    <div class="kt-stage" tabindex="0" role="group" data-stage-focus aria-describedby="kt-help" aria-keyshortcuts="ArrowLeft ArrowRight 1 2 3 4 5 P">
      ${closeup}
    </div>
  </div>
  <div class="kt-controls">
    <button type="button" class="kt-action" data-back>${t("back")}</button>
    <div class="kt-seg" role="group" aria-label="${TEXT[L0].stepsLabel}">
      ${STEPS.map((s, i) => `<button type="button" data-step-btn="${s}" aria-pressed="${i === 0}"><b>${i + 1}</b> ${t(s)}</button>`).join("")}
    </div>
    <button type="button" class="kt-action kt-primary" data-next>${t("next")}</button>
    <button type="button" class="kt-action kt-quiet" data-pause><span data-pause-label>${TEXT[L0].pause}</span></button>
  </div>
  <p class="kt-step-copy" data-step-copy>${TEXT[L0].copyPlace}</p>
  <p class="kt-help" id="kt-help"><kbd>←</kbd><kbd>→</kbd> ${t("stepsLabel")} · <kbd>1</kbd>–<kbd>5</kbd> · <kbd>P</kbd></p>
  <div class="kt-legend">
    <span class="kt-key"><i class="sw sw-artery"></i>${t("keyArtery")}</span>
    <span class="kt-key"><i class="sw sw-vein"></i>${t("keyVein")}</span>
    <span class="kt-key"><i class="sw sw-urine"></i>${t("keyUrine")}</span>
    <span class="kt-key"><i class="sw sw-stent"></i>${t("keyStent")}</span>
    <span class="kt-key"><i class="sw sw-clamp"></i>${t("keyClamp")}</span>
  </div>
</figure>`;

const cards = `<section class="kt-cards">
  <article><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="kt-warn"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

const sceneRules = STEPS.map((s) => `body[data-step="${s}"] .cu-scene[data-step="${s}"]`).join(",");

const CSS = `
:root{--page:var(--or-page);--card:var(--or-surface);--ink:var(--or-text);--muted:var(--or-muted);--strong:var(--or-ink);--accent:var(--or-teal);--artery:#c95a55;--vein:#5872ae;--urine:#d7b24a;--own:#b59b8d;--new:#a05349;--stent:#5e9ac4;--clamp:#9ea8ac;--mono:var(--or-font)}
*{box-sizing:border-box}
.kt-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.kt-top{margin-bottom:var(--or-s6)}
button{font:inherit}
button:focus-visible,.kt-stage:focus-visible{outline:3px solid var(--or-teal-deep);outline-offset:3px}
.kt-figs{display:grid;grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:20px;align-items:start}
.kt-figure{margin:0}
.kt-plate{position:relative;background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:14px 14px 4px;box-shadow:var(--or-shadow)}
.kt-corners{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;padding:2px 7px 8px;font-size:12px;color:var(--or-muted)}
.kt-corner[data-corner="fig"]{font:700 11px/1 var(--mono);color:var(--or-muted)}
.kt-corner[data-corner="title"]{font-weight:650;color:var(--or-ink)}
.kt-corner[data-corner="hint"]{margin-left:auto;font-size:11.5px;color:var(--or-muted)}
.kt-corner[data-corner="readout"]{font:600 11px/1 var(--mono);color:var(--accent);background:var(--or-teal-soft);border:1px solid var(--or-teal-soft);border-radius:var(--or-radius-sm);padding:5px 8px}
.kt-stage{border-radius:14px;touch-action:pan-y pinch-zoom}
.kt-svg{display:block;width:100%;height:auto}
.cu-scene{opacity:0;visibility:hidden;transition:opacity .5s ease,visibility 0s linear .5s}
${sceneRules}{opacity:1;visibility:visible;transition:opacity .5s ease,visibility 0s}
.kt-caption{margin:12px 4px 4px;font-size:13px;color:var(--or-text);line-height:1.55}
.kt-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 2px 0}
.kt-seg{display:inline-flex;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden;background:var(--or-surface)}
.kt-seg button{font:650 11.5px/1 var(--mono);letter-spacing:0;padding:10px 9px;border:0;border-right:1px solid var(--or-line);background:transparent;color:var(--or-text);cursor:pointer;white-space:nowrap}
.kt-seg button b{font-weight:800;color:var(--or-muted);margin-right:2px}
.kt-seg button:last-child{border-right:0}
.kt-seg button[aria-pressed="true"]{background:var(--strong);color:var(--or-surface)}
.kt-seg button[aria-pressed="true"] b{color:var(--or-teal-soft)}
.kt-action{border:1px solid var(--or-line);background:var(--or-surface);color:var(--or-ink);border-radius:var(--or-radius-sm);padding:9px 14px;font-size:12.5px;font-weight:650;cursor:pointer}
.kt-action:disabled{opacity:.45;cursor:default}
.kt-primary{background:var(--or-teal);border-color:var(--or-teal);color:#fff}
.kt-action:not(:disabled):hover,.kt-seg button:hover{filter:brightness(.96)}
.kt-quiet{color:var(--or-muted)}
.kt-step-copy{margin:13px 2px 6px;max-width:720px;color:var(--or-ink);font-size:14.5px;min-height:4.9em}
.kt-help{margin:0 2px 10px;color:var(--or-muted);font-size:12px}
kbd{font:600 10.5px/1 var(--mono);background:var(--or-page);border:1px solid var(--or-line);border-bottom-width:2px;border-radius:4px;padding:2px 5px;color:var(--or-text)}
.kt-legend{display:flex;flex-wrap:wrap;gap:7px 16px;padding:11px 2px 4px;border-top:1px solid var(--or-line);font-size:12.5px;color:var(--or-text)}
.kt-key{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sw{width:17px;height:7px;border-radius:4px;display:inline-block;flex:none}
.sw-artery{background:var(--artery)}.sw-vein{background:var(--vein)}.sw-urine{background:var(--urine)}.sw-own{background:var(--own);height:10px;width:14px;border-radius:50%}.sw-new{background:var(--new);height:10px;width:14px;border-radius:50%}.sw-stent{background:var(--stent);height:4px}.sw-clamp{background:var(--clamp);width:8px;height:11px;border-radius:2px}
.kt-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:26px 0 0}
.kt-cards article{background:var(--card);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:15px 17px}
.kt-cards h3{margin:0 0 5px;font-size:14px;color:var(--or-ink)}
.kt-cards p{margin:0;font-size:13.5px;color:var(--or-text)}
.kt-cards .kt-warn{background:var(--or-page);border-color:var(--or-line)}
.kt-note{margin:24px 2px 0;padding-top:14px;border-top:1px solid var(--or-line);color:var(--or-muted);font-size:12px}
.kt-flow-dots,.kt-flow-static{pointer-events:none}
.kt-flow-static{display:none}
.reduced .kt-flow-dots{display:none}
.reduced .kt-flow-static{display:inline}
@media (max-width:960px){
  .kt-figs{grid-template-columns:1fr}
  .kt-fig1{max-width:620px}
  .kt-cards{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:720px){
  .kt-page{width:min(100% - 22px,620px);margin:24px auto 52px}
  .kt-plate{padding:10px 8px 2px;border-radius:var(--or-radius)}
  .kt-corners{gap:8px;padding:1px 3px 7px}
  .kt-corner[data-corner="hint"]{display:none}
  .kt-corner[data-corner="readout"]{margin-left:auto;font-size:10px}
  .kt-controls{gap:7px}
  .kt-seg{order:-1;width:100%;display:flex}
  .kt-seg button{flex:1;padding:10px 2px;font-size:11px}
  .kt-seg button span{display:none}
  .kt-action{flex:1;text-align:center}
  .kt-quiet{margin-left:0}
  .kt-step-copy{font-size:14px;min-height:0}
  .kt-cards{grid-template-columns:1fr;gap:10px}
}
@media (prefers-reduced-motion:reduce){
  .cu-scene,${sceneRules}{transition:none}
}
`;

const MODEL_SRC = readFileSync(join(HERE, "src/model.mjs"), "utf8").replace(/^export /gm, "");

const LIVE = `${LANG_JS}
const T = ${JSON.stringify(TEXT)};
const canAnimate = ${canAnimate.toString()};
const createVisibilityTracker = ${createVisibilityTracker.toString()};
const MODEL = (() => {
${MODEL_SRC}
return { STEPS, STEP, createState, setStep, stepBy, togglePause, advance, stepView, activeFlows };
})();
const NS = "http://www.w3.org/2000/svg";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const COLORS = { eia: "#c0453f", eiv: "#4a63a1", graftIn: "#c0453f", graftOut: "#4a63a1", in: "#c0453f", out: "#4a63a1", urine: "#c99a22" };
const SPEED = { eia: 0.16, eiv: 0.12, graftIn: 0.2, graftOut: 0.16, in: 0.14, out: 0.12, urine: 0.12 };
const readout = document.querySelector("[data-readout]");
const stepCopy = document.querySelector("[data-step-copy]");
const pauseLabel = document.querySelector("[data-pause-label]");
const pauseBtn = document.querySelector("[data-pause]");
const backBtn = document.querySelector("[data-back]");
const nextBtn = document.querySelector("[data-next]");
const stepButtons = [...document.querySelectorAll("[data-step-btn]")];
const stageEl = document.querySelector("[data-stage-focus]");
let lang = readLang(["kt-lang"]);
let state = MODEL.createState("place");
let raf = 0, last = 0;
let visible = !document.hidden, onScreen = !("IntersectionObserver" in window);
const regions = createVisibilityTracker();
const flows = [];
const drops = [...document.querySelectorAll(".ur-drop")];
const canRun = () => canAnimate({ reduced: reduced.matches, playing: state.playing, visible, onScreen });

function setupFlows() {
  for (const holder of document.querySelectorAll("[data-flow-path]")) {
    const name = holder.dataset.flowPath;
    const path = holder.querySelector("path");
    const len = path.getTotalLength();
    if (!len) continue;
    const scene = holder.closest(".cu-scene");
    const parent = scene || holder.closest("svg");
    const color = COLORS[name];
    const dots = document.createElementNS(NS, "g");
    dots.setAttribute("class", "kt-flow-dots");
    const still = document.createElementNS(NS, "g");
    still.setAttribute("class", "kt-flow-static");
    const n = Math.max(3, Math.round(len / 58));
    const list = [];
    for (let i = 0; i < n; i++) {
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("r", name === "urine" ? "2.1" : "2.6");
      dot.setAttribute("fill", color);
      dot.setAttribute("stroke", "#fffaf0");
      dot.setAttribute("stroke-width", ".8");
      dot._phase = i / n;
      dots.appendChild(dot);
      list.push(dot);
    }
    for (const f of [0.3, 0.7]) {
      const p = path.getPointAtLength(len * f);
      const p2 = path.getPointAtLength(Math.min(len, len * f + 3));
      const angle = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
      const chev = document.createElementNS(NS, "path");
      chev.setAttribute("d", "M-4 -3.4L2 0L-4 3.4");
      chev.setAttribute("fill", "none");
      chev.setAttribute("stroke", "#fffaf0");
      chev.setAttribute("stroke-width", "2");
      chev.setAttribute("stroke-linecap", "round");
      chev.setAttribute("stroke-linejoin", "round");
      chev.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + angle.toFixed(1) + ")");
      still.appendChild(chev);
    }
    parent.appendChild(dots);
    parent.appendChild(still);
    flows.push({ name, step: scene ? scene.dataset.step : null, path, len, dots: list, group: dots, still });
  }
}

function renderFlows() {
  const active = MODEL.activeFlows(state.step);
  for (const f of flows) {
    const on = f.step === null || (f.step === state.step && active.includes(f.name));
    f.group.style.display = on ? "" : "none";
    f.still.style.visibility = on ? "" : "hidden";
    if (!on || reduced.matches) continue;
    const speed = SPEED[f.name] * 300 / f.len;
    for (const dot of f.dots) {
      const s = ((state.elapsed * speed + dot._phase) % 1 + 1) % 1;
      const p = f.path.getPointAtLength(s * f.len);
      dot.setAttribute("cx", p.x.toFixed(1));
      dot.setAttribute("cy", p.y.toFixed(1));
      dot.setAttribute("opacity", Math.min(1, s * 8, (1 - s) * 8).toFixed(2));
    }
  }
  for (const d of drops) {
    const ph = Number(d.dataset.phase) || 0;
    const t = reduced.matches ? (ph + 0.5) % 1 : ((state.elapsed * 0.45 + ph) % 1 + 1) % 1;
    const y0 = Number(d.dataset.y0), y1 = Number(d.dataset.y1);
    d.setAttribute("cx", d.dataset.x);
    d.setAttribute("cy", (y0 + (y1 - y0) * t * t).toFixed(1));
    d.setAttribute("opacity", Math.min(1, (1 - t) * 6).toFixed(2));
  }
}

function updateText() {
  document.documentElement.lang = htmlLang(lang);
  document.title = T[lang].pageTitle;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = T[lang][el.dataset.t];
  paintSite(lang, T[lang].lang);
  document.querySelector(".kt-seg").setAttribute("aria-label", T[lang].stepsLabel);
}

function sync() {
  const v = MODEL.stepView(state);
  document.body.dataset.step = state.step;
  document.body.classList.toggle("reduced", reduced.matches);
  const name = T[lang][state.step];
  const key = reduced.matches ? "readoutStill" : state.playing ? "readout" : "readoutPaused";
  const text = T[lang][key].replace("{n}", v.index).replace("{total}", v.total).replace("{name}", name);
  if (readout.textContent !== text) readout.textContent = text;
  const copy = T[lang]["copy" + cap(state.step)];
  if (stepCopy.textContent !== copy) stepCopy.textContent = copy;
  pauseLabel.textContent = state.playing ? T[lang].pause : T[lang].resume;
  pauseBtn.setAttribute("aria-pressed", String(!state.playing));
  backBtn.disabled = v.first;
  nextBtn.disabled = v.last;
  for (const b of stepButtons) {
    b.setAttribute("aria-pressed", String(b.dataset.stepBtn === state.step));
    b.setAttribute("aria-label", (MODEL.STEPS.indexOf(b.dataset.stepBtn) + 1) + ". " + T[lang][b.dataset.stepBtn]);
  }
  const label = T[lang]["label" + cap(state.step)];
  const svg = document.querySelector(".kt-closeup-svg");
  if (svg.getAttribute("aria-label") !== label) svg.setAttribute("aria-label", label);
  const ov = document.querySelector(".kt-overview-svg");
  if (ov.getAttribute("aria-label") !== T[lang].labelOverview) ov.setAttribute("aria-label", T[lang].labelOverview);
  stageEl.setAttribute("aria-label", T[lang].fig2Title + ". " + T[lang].help);
  renderFlows();
}

function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  state = MODEL.advance(state, dt);
  renderFlows();
  raf = canRun() ? requestAnimationFrame(frame) : 0;
}

function startLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
  if (canRun()) raf = requestAnimationFrame(frame);
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
}

function go(next) {
  state = next;
  sync();
  startLoop();
}

stepButtons.forEach((b) => b.addEventListener("click", () => go(MODEL.setStep(state, b.dataset.stepBtn))));
backBtn.addEventListener("click", () => go(MODEL.stepBy(state, -1)));
nextBtn.addEventListener("click", () => go(MODEL.stepBy(state, 1)));
pauseBtn.addEventListener("click", () => go(MODEL.togglePause(state)));
document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); updateText(); sync(); }));

stageEl.addEventListener("keydown", (e) => {
  const i = "12345".indexOf(e.key);
  if (i >= 0) { go(MODEL.setStep(state, MODEL.STEPS[i])); e.preventDefault(); return; }
  if (e.key === "ArrowRight") { go(MODEL.stepBy(state, 1)); e.preventDefault(); }
  else if (e.key === "ArrowLeft") { go(MODEL.stepBy(state, -1)); e.preventDefault(); }
  else if (e.key === "Home") { go(MODEL.setStep(state, MODEL.STEPS[0])); e.preventDefault(); }
  else if (e.key === "End") { go(MODEL.setStep(state, MODEL.STEPS[MODEL.STEPS.length - 1])); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P" || e.key === " ") { go(MODEL.togglePause(state)); e.preventDefault(); }
});

reduced.addEventListener("change", () => { if (reduced.matches) stopLoop(); sync(); startLoop(); });
document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (!visible) stopLoop(); else startLoop(); });

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) onScreen = regions.update(entry.target, entry.isIntersecting);
    if (onScreen) startLoop();
    else stopLoop();
  });
  observer.observe(document.querySelector(".kt-fig1"));
  observer.observe(document.querySelector(".kt-fig2"));
}

setupFlows();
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
<body data-step="place" class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="kt-page">
  <header class="kt-top">
    <h1 class="or-title" data-t="pageTitle">${TEXT[L0].pageTitle}</h1>
    <p class="or-lead" data-t="lead">${TEXT[L0].lead}</p>
  </header>
  <div class="kt-figs">
    ${fig1}
    ${fig2}
  </div>
  ${cards}
  <p class="kt-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " kB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
