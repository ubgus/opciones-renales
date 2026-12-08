import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TEXT } from "./src/text.mjs";
import { kidneySpecimen, tissueSpecimen } from "./src/specimens.mjs";
import { sliceFace, tissueFace } from "./src/art.mjs";
import { STAGES, MARKS } from "./src/model.mjs";
import { MATERIAL_CSS } from "./src/materials.mjs";
import * as kit from "./kit/iso-kit.mjs";
import { canAnimate, createVisibilityTracker } from "./src/animation.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const t0 = Date.now();

const kidney = kidneySpecimen().svg;
const tissue = tissueSpecimen().svg;

const controls = `<div class="kd-controls">
  <div class="kd-slider">
    <label class="or-sr" for="kd-range" data-t="sliderLabel">${TEXT[L0].sliderLabel}</label>
    <input id="kd-range" type="range" min="0" max="1000" step="1" value="0" list="kd-marks" aria-describedby="kd-help" data-range>
    <datalist id="kd-marks">${Object.values(MARKS).map((v) => `<option value="${Math.round(v * 1000)}"></option>`).join("")}</datalist>
    <div class="kd-ticks" aria-hidden="true">${STAGES.map((s) => `<button type="button" tabindex="-1" data-mark="${s.id}" style="left:${(MARKS[s.id] * 100).toFixed(1)}%">${t(s.id)}</button>`).join("")}</div>
  </div>
  <div class="kd-buttons">
    <button type="button" class="kd-action" data-play><span data-play-label>${TEXT[L0].pause}</span></button>
    <label class="kd-check"><input type="checkbox" checked data-cysts> ${t("cysts")}</label>
  </div>
</div>`;

const figs = `<div class="kd-figs">
<figure class="kd-figure kd-fig1">
  <div class="kd-plate or-card">
    <div class="kd-corners">
      <span class="kd-corner" data-corner="fig" aria-hidden="true">${t("fig1")}</span>
      <span class="kd-corner" data-corner="title">${t("fig1Title")}</span>
      <span class="kd-corner kd-live" data-corner="readout" data-readout role="status" aria-live="polite"></span>
    </div>
    ${kidney}
  </div>
  ${controls}
  <div class="kd-copy-stack">${STAGES.map((s) => `<p class="kd-copy${s.id === "healthy" ? " on" : ""}" data-copy="${s.id}"${s.id === "healthy" ? "" : ' aria-hidden="true"'}>${t("copy" + s.id.charAt(0).toUpperCase() + s.id.slice(1))}</p>`).join("")}</div>
  <p class="kd-help" id="kd-help" data-t="help">${TEXT[L0].help}</p>
  <figcaption class="kd-caption">${t("capKidney")}</figcaption>
  <div class="kd-legend">
    <span class="kd-key"><i class="sw sw-cortex"></i>${t("keyCortex")}</span>
    <span class="kd-key"><i class="sw sw-medulla"></i>${t("keyMedulla")}</span>
    <span class="kd-key"><i class="sw sw-fat"></i>${t("keyFat")}</span>
    <span class="kd-key"><i class="sw sw-pelvis"></i>${t("keyPelvis")}</span>
    <span class="kd-key"><i class="sw sw-scar"></i>${t("keyScar")}</span>
    <span class="kd-key"><i class="sw sw-cyst"></i>${t("keyCyst")}</span>
  </div>
</figure>
<figure class="kd-figure kd-fig2">
  <div class="kd-plate or-card">
    <div class="kd-corners">
      <span class="kd-corner" data-corner="fig" aria-hidden="true">${t("fig2")}</span>
      <span class="kd-corner" data-corner="title">${t("fig2Title")}</span>
      <span class="kd-corner kd-live" data-corner="readout" data-readout2 aria-hidden="true"></span>
    </div>
    ${tissue}
  </div>
  <figcaption class="kd-caption">${t("capTissue")}</figcaption>
  <div class="kd-legend">
    <span class="kd-key"><i class="sw sw-glom"></i>${t("keyGlom")}</span>
    <span class="kd-key"><i class="sw sw-tubule"></i>${t("keyTubule")}</span>
    <span class="kd-key"><i class="sw sw-fibrosis"></i>${t("keyFibrosis")}</span>
    <span class="kd-key"><i class="sw sw-artery"></i>${t("keyArtery")}</span>
  </div>
</figure>
</div>`;

const cards = `<section class="kd-cards">
  <article class="or-card"><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article class="or-card"><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article class="or-card"><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="or-card"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

const CSS = `
*{box-sizing:border-box}
button{font:inherit}
.kd-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.kd-top{margin-bottom:var(--or-s6)}
.kd-figs{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:var(--or-s5);align-items:start}
.kd-figure{margin:0}
.kd-plate{position:relative;padding:var(--or-s3) var(--or-s3) var(--or-s1);--anatomy-halo:#6f6b66;--anatomy-halo-opacity:.22}
.kd-corners{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:var(--or-s2) var(--or-s3);align-items:center;min-height:34px;padding:var(--or-s1) var(--or-s2) var(--or-s2)}
.kd-corner[data-corner="fig"]{font-size:var(--or-fs-xs);font-weight:700;color:var(--or-muted)}
.kd-corner[data-corner="title"]{font-size:var(--or-fs-sm);font-weight:700;color:var(--or-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kd-corner[data-corner="readout"]{font-size:var(--or-fs-xs);font-weight:600;color:var(--or-teal-deep);background:var(--or-teal-soft);border-radius:var(--or-radius-sm);padding:6px 10px;white-space:nowrap;text-align:center;min-width:34ch}
.kd-fig2 .kd-corner[data-corner="readout"]{min-width:12ch}
.kd-svg{display:block;width:100%;height:auto}
.kd-gran{fill:var(--anatomy-lit-top);stroke:var(--anatomy-shade-1);stroke-width:.3;opacity:0}
.kd-scar{fill:var(--anatomy-shade-1);stroke:var(--anatomy-shade-0);stroke-width:.3;stroke-linejoin:round;opacity:0}
body.no-cysts .cyst{display:none}
.kd-controls{display:flex;align-items:flex-start;gap:var(--or-s4);flex-wrap:wrap;margin:var(--or-s4) var(--or-s1) 0}
.kd-slider{position:relative;flex:1 1 320px;padding-bottom:28px}
.kd-slider input{width:100%;margin:6px 0 0;accent-color:var(--or-teal);height:24px}
.kd-ticks{position:absolute;left:11px;right:11px;bottom:0;height:24px}
.kd-ticks button{position:absolute;transform:translateX(-50%);border:0;background:none;padding:2px 4px;font-size:var(--or-fs-xs);font-weight:600;color:var(--or-muted);cursor:pointer;white-space:nowrap}
.kd-ticks button:first-child{transform:none;left:-11px!important}
.kd-ticks button:last-child{transform:translateX(-100%);left:calc(100% + 11px)!important}
.kd-ticks button[aria-current="true"]{color:var(--or-ink);text-decoration:underline;text-decoration-color:var(--or-teal);text-decoration-thickness:2px;text-underline-offset:4px}
.kd-buttons{display:flex;gap:var(--or-s4);align-items:center;flex-wrap:wrap}
.kd-action{border:1.5px solid var(--or-teal);background:var(--or-surface);color:var(--or-teal-deep);border-radius:var(--or-radius-sm);padding:8px 18px;font-size:var(--or-fs-sm);font-weight:700;cursor:pointer;min-width:7.5em}
.kd-action:hover{background:var(--or-teal-soft)}
.kd-check{display:inline-flex;gap:var(--or-s2);align-items:center;font-size:var(--or-fs-sm);color:var(--or-text);cursor:pointer}
.kd-check input{width:18px;height:18px;accent-color:var(--or-teal)}
.kd-copy-stack{display:grid;margin:var(--or-s4) var(--or-s1) var(--or-s2);max-width:var(--or-measure)}
.kd-copy{grid-area:1/1;margin:0;color:var(--or-ink);font-size:var(--or-fs-md);visibility:hidden}
.kd-copy.on{visibility:visible}
.kd-help{margin:0 var(--or-s1) var(--or-s3);color:var(--or-muted);font-size:var(--or-fs-xs)}
.kd-caption{margin:var(--or-s3) var(--or-s1) var(--or-s1);font-size:var(--or-fs-sm);color:var(--or-text);max-width:var(--or-measure)}
.kd-legend{display:flex;flex-wrap:wrap;gap:var(--or-s2) var(--or-s4);padding:var(--or-s3) var(--or-s1) var(--or-s1);border-top:1px solid var(--or-line);font-size:var(--or-fs-xs);color:var(--or-text);margin-top:var(--or-s2)}
.kd-key{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sw{width:15px;height:10px;border-radius:3px;display:inline-block;flex:none}
.sw-cortex{background:#b4513c}.sw-medulla{background:#7f2d22}.sw-fat{background:#f1d891}.sw-pelvis{background:#f4eee4;border:1px solid #b9a68c}.sw-scar{background:#dccbbd;border:1px solid #a89282}.sw-cyst{background:#e7f0ef;border:1px solid #8ea6a5;border-radius:50%;width:11px;height:11px}
.sw-glom{background:#e7a3a0;border:2px solid #cf9d92;border-radius:50%;width:12px;height:12px}.sw-tubule{background:#efb4a4;border:1px solid #c88a7e;border-radius:50%;width:12px;height:12px}.sw-fibrosis{background:#b9c2cc;height:5px}.sw-artery{background:#e7a69b;border:3px solid #b46c63;border-radius:50%;width:13px;height:13px}
.kd-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--or-s4);margin:var(--or-s6) 0 0}
.kd-cards article{padding:var(--or-s4) var(--or-s4) var(--or-s5);box-shadow:none}
.kd-cards h3{margin:0 0 var(--or-s2);font-size:var(--or-fs-md);line-height:1.3;color:var(--or-ink)}
.kd-cards p{margin:0;font-size:var(--or-fs-sm);color:var(--or-text)}
.kd-note{margin:var(--or-s6) var(--or-s1) 0;padding-top:var(--or-s4);border-top:1px solid var(--or-line);max-width:var(--or-measure)}
@media (max-width:960px){
  .kd-figs{grid-template-columns:1fr}
  .kd-fig2{max-width:620px}
  .kd-cards{grid-template-columns:repeat(2,1fr)}
}
@media (max-width:720px){
  .kd-page{width:min(100% - 22px,620px);margin:var(--or-s5) auto var(--or-s7)}
  .kd-plate{padding:var(--or-s2) var(--or-s2) 2px}
  .kd-corners{padding:1px 3px 7px}
  .kd-fig1 .kd-corners{grid-template-columns:auto minmax(0,1fr)}
  .kd-fig1 .kd-corner[data-corner="readout"]{grid-column:1/-1;justify-self:start;min-width:0}
  .kd-cards{grid-template-columns:1fr;gap:var(--or-s3)}
}
`;

const MODEL_SRC = readFileSync(join(HERE, "src/model.mjs"), "utf8").replace(/^export /gm, "");

const LIVE = `${LANG_JS}
const T = ${JSON.stringify(TEXT)};
const canAnimate = ${canAnimate.toString()};
const createVisibilityTracker = ${createVisibilityTracker.toString()};
const sliceFace = ${sliceFace.toString()};
const tissueFace = ${tissueFace.toString()};
const MODEL = (() => {
${MODEL_SRC}
return { STAGES, MARKS, damage, tonesAt, createState, advance, shownT, setT, togglePlay, setCysts, stageOf };
})();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const range = document.querySelector("[data-range]");
const readout = document.querySelector("[data-readout]");
const readout2 = document.querySelector("[data-readout2]");
const copies = [...document.querySelectorAll("[data-copy]")];
const playBtn = document.querySelector("[data-play]");
const playLabel = document.querySelector("[data-play-label]");
const cystBox = document.querySelector("[data-cysts]");
const marks = [...document.querySelectorAll("[data-mark]")];
const kidSvg = document.querySelector(".kd-kidney-svg");
const tisSvg = document.querySelector(".kd-tissue-svg");
const live = [...document.querySelectorAll(".kd-morph")];
const sliceEl = document.querySelector("[data-slice-face]");
const tissueEl = document.querySelector("[data-tissue-face]");
const grans = [...document.querySelectorAll(".kd-gran")].map((el) => ({ el, th: Number(el.dataset.th), o: -1 }));
const scars = [...document.querySelectorAll(".kd-scar")];
const cysts = [...document.querySelectorAll(".kd-cyst")].map((g) => ({ r: Number(g.dataset.r), c: g.children }));
let lang = readLang(["kd-lang"]);
let state = MODEL.createState();
if (reduced.matches) state = { ...state, playing: false };
let drawn = -1, drawnCysts = null, raf = 0, last = 0;
let visible = !document.hidden, onScreen = !("IntersectionObserver" in window);
const regions = createVisibilityTracker();
const canRun = () => canAnimate({ reduced: reduced.matches, playing: state.playing, visible, onScreen });

function draw(t) {
  const d = MODEL.damage(t);
  const tones = MODEL.tonesAt(d.pale);
  const [top, s0, s1, s2, s3, lit, line] = tones;
  const vars = "--anatomy-paper:" + s2 + ";--anatomy-face:" + s3 + ";--anatomy-top:" + top + ";--anatomy-shade-0:" + s0 + ";--anatomy-shade-1:" + s1 + ";--anatomy-shade-2:" + s2 + ";--anatomy-shade-3:" + s3 + ";--anatomy-lit-top:" + lit + ";--anatomy-lit-shade:" + s3 + ";--anatomy-hi:" + line + ";--anatomy-mid:" + line + ";--anatomy-lo:" + line + ";--anatomy-faint:" + line + "99;--anatomy-dot:" + line;
  for (const g of live) {
    const [ox, oy] = g.dataset.origin.split(" ").map(Number);
    g.setAttribute("style", vars);
    g.setAttribute("transform", "translate(" + ox + " " + oy + ") scale(" + d.scale.toFixed(4) + ") translate(" + (-ox) + " " + (-oy) + ")");
  }
  for (const gr of grans) {
    const o = Math.round(0.75 * Math.max(0, Math.min(1, (d.granular - gr.th * 0.85) / 0.15)) * 20) / 20;
    if (o !== gr.o) { gr.o = o; gr.el.style.opacity = o; }
  }
  for (const s of scars) s.style.opacity = (d.scars * 0.7).toFixed(2);
  for (const c of cysts) {
    const r = c.r * d.cysts;
    c.c[0].setAttribute("r", r.toFixed(2));
    c.c[1].setAttribute("r", (r * 0.24).toFixed(2));
  }
  sliceEl.innerHTML = sliceFace(d, { cysts: state.cysts, id: "kd-sl" });
  tissueEl.innerHTML = tissueFace(d);
}

function sync() {
  const t = MODEL.shownT(state);
  const q = Math.round(t * 500) / 500;
  if (q !== drawn || state.cysts !== drawnCysts) { draw(q); drawn = q; drawnCysts = state.cysts; }
  const d = MODEL.damage(q);
  const stage = d.stage;
  const name = T[lang][stage];
  const text = T[lang].readout.replace("{stage}", name).replace("{size}", T[lang]["size" + cap(stage)]);
  if (readout.textContent !== text) readout.textContent = text;
  if (readout2.textContent !== name) readout2.textContent = name;
  for (const c of copies) {
    const on = c.dataset.copy === stage;
    if (c.classList.contains("on") !== on) { c.classList.toggle("on", on); if (on) c.removeAttribute("aria-hidden"); else c.setAttribute("aria-hidden", "true"); }
  }
  if (document.activeElement !== range || !state.playing) range.value = String(Math.round(t * 1000));
  range.setAttribute("aria-valuetext", text);
  for (const m of marks) m.setAttribute("aria-current", String(m.dataset.mark === stage));
  playLabel.textContent = state.playing ? T[lang].pause : T[lang].play;
  playBtn.setAttribute("aria-pressed", String(state.playing));
  document.body.classList.toggle("no-cysts", !state.cysts);
  const kLabel = T[lang].labelKidney.replace("{stage}", name).replace("{state}", T[lang]["state" + cap(stage) + "K"] + (state.cysts && d.cysts > 0.05 ? " " + T[lang].stateCystsK : ""));
  if (kidSvg.getAttribute("aria-label") !== kLabel) kidSvg.setAttribute("aria-label", kLabel);
  const tLabel = T[lang].labelTissue.replace("{stage}", name).replace("{state}", T[lang]["state" + cap(stage) + "T"]);
  if (tisSvg.getAttribute("aria-label") !== tLabel) tisSvg.setAttribute("aria-label", tLabel);
}

function updateText() {
  document.documentElement.lang = htmlLang(lang);
  document.title = T[lang].pageTitle;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = T[lang][el.dataset.t];
  paintSite(lang, T[lang].lang);
}

function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  state = MODEL.advance(state, dt);
  sync();
  raf = canRun() ? requestAnimationFrame(frame) : 0;
}
function startLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; if (canRun()) raf = requestAnimationFrame(frame); }
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
function go(next) { state = next; sync(); startLoop(); }

range.addEventListener("input", () => go(MODEL.setT(state, Number(range.value) / 1000)));
range.addEventListener("keydown", (e) => { if (e.key === "p" || e.key === "P") { go(MODEL.togglePlay(state)); e.preventDefault(); } });
marks.forEach((m) => m.addEventListener("click", () => go(MODEL.setT(state, MODEL.MARKS[m.dataset.mark]))));
playBtn.addEventListener("click", () => go(MODEL.togglePlay(state)));
cystBox.addEventListener("change", () => go(MODEL.setCysts(state, cystBox.checked)));
document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); updateText(); sync(); }));
reduced.addEventListener("change", () => { if (reduced.matches) { state = { ...state, playing: false }; stopLoop(); } sync(); startLoop(); });
document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (!visible) stopLoop(); else startLoop(); });
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) onScreen = regions.update(entry.target, entry.isIntersecting);
    if (onScreen) startLoop(); else stopLoop();
  });
  observer.observe(document.querySelector(".kd-fig1"));
  observer.observe(document.querySelector(".kd-fig2"));
}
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
<body class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="kd-page">
  <header class="kd-top">
    <h1 class="or-title" data-t="pageTitle">${TEXT[L0].pageTitle}</h1>
    <p class="or-lead" data-t="lead">${TEXT[L0].lead}</p>
  </header>
  ${figs}
  ${cards}
  <p class="kd-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " kB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
