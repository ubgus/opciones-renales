import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ISO_CSS } from "./vendor/iso-kit.mjs";
import { machine, WIDTH, HEIGHT } from "./src/machine.mjs";
import { fibreSvg, LANES } from "./src/fibre.mjs";
import { TEXT } from "./src/text.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const card = (title, body, extra = "") => `<article class="hd-card"${extra}><h3 data-t="${title}">${TEXT[L0][title]}</h3><p data-t="${body}">${TEXT[L0][body]}</p></article>`;
const key = (cls, k) => `<span class="hd-key"><i class="sw ${cls}"></i>${t(k)}</span>`;

const fig1 = `<div class="hd-col"><figure class="iso-figure"><div class="iso-plate">
  <div class="iso-plate-corners"><span class="iso-plate-corner" data-corner="fig" aria-hidden="true">${t("fig1")}</span><span class="iso-plate-corner" data-corner="title">${t("fig1Title")}</span><span class="iso-plate-corner" data-corner="hint" aria-hidden="true">${t("fig1Hint")}</span><span class="iso-plate-corner" data-corner="readout" data-readout aria-hidden="true">${t("modeHD")}</span></div>
  <div class="iso-stage hd-stage"><svg class="iso-svg hd-svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" data-label="label1" aria-label="${TEXT[L0].label1}">${machine.svg}<g class="hd-dots" aria-hidden="true"></g><g class="hd-static" aria-hidden="true"></g><rect class="hd-ring" data-ring rx="8" visibility="hidden"/></svg></div>
  <div class="hd-tour" data-tour role="group" aria-label="${TEXT[L0].tourLabel}" hidden>
    <p class="hd-tour-text" data-tour-text role="status" aria-live="polite"></p>
    <button type="button" class="hd-action" data-tour-back>${t("tourBack")}</button>
    <span class="hd-tour-count" data-tour-count></span>
    <button type="button" class="hd-action hd-primary" data-tour-next>${TEXT[L0].tourNext}</button>
    <button type="button" class="hd-action hd-tour-close" data-tour-close>${t("tourClose")}</button>
  </div>
  </div>
  <div class="hd-controls">
    <button type="button" class="hd-action hd-primary" data-tour-open>${t("tourStart")}</button>
    <button type="button" class="hd-action hd-pause" data-pause aria-pressed="false">${TEXT[L0].pause}</button>
  </div>
  <figcaption class="iso-legend"><span class="hd-keys">${key("blood", "keyBlood")}${key("fresh", "keyFresh")}${key("used", "keyUsed")}${key("sub", "keySub")}</span></figcaption>
</figure>
<label class="hd-switch"><input type="checkbox" id="hdf"><span class="track"></span>${t("hdfToggle")}</label>
<section class="hd-cards">${card("c1t", "c1")}${card("c2t", "c2")}${card("c3t", "c3")}${card("c4t", "c4")}${card("c7t", "c7", ' data-hdf-card')}</section></div>`;

const fig2 = `<div class="hd-col"><figure class="iso-figure"><div class="iso-plate hd-plate2">
  <div class="iso-plate-corners"><span class="iso-plate-corner" data-corner="fig" aria-hidden="true">${t("fig2")}</span><span class="iso-plate-corner" data-corner="title">${t("fig2Title")}</span><span class="iso-plate-corner" data-corner="hint" aria-hidden="true">${t("fig2Hint")}</span><span class="iso-plate-corner" data-corner="readout" data-readout2 aria-hidden="true">${t("both")}</span></div>
  <div class="hd-seg" role="group">${["diff", "conv", "both"].map((m) => `<button type="button" data-mode="${m}" aria-pressed="${m === "both"}">${t(m)}</button>`).join("")}</div>
  ${fibreSvg(TEXT[L0].label2).replace('<svg class="f-svg"', '<svg class="f-svg" data-label="label2"')}
  </div>
  <figcaption class="iso-legend"><span class="iso-caption" data-t="cap2">${TEXT[L0].cap2}</span></figcaption>
</figure>
<section class="hd-cards two">${card("c5t", "c5")}${card("c6t", "c6")}</section></div>`;

const CSS = `
:root{--blood:#c8323d;--blood-soft:#eeb5b9;--blood-deep:#a8222d;--fresh:#2f6fd0;--fresh-soft:#b9cff2;--used:#b5892c;--used-soft:#ead8ac;--sub:#14a0a0;--sub-soft:#b3e3e1;--glass:#e7f0f5}
*{box-sizing:border-box}
button{font:inherit}
[data-theme="light"]{--anatomy-page:var(--or-page);--anatomy-card:var(--or-surface);--anatomy-text:var(--or-text);--anatomy-strong:var(--or-ink);--anatomy-muted:var(--or-muted)}
.hd-page{width:min(1160px,100% - 36px);margin:var(--or-s7) auto var(--or-s8)}
.hd-top{margin-bottom:var(--or-s6)}
.hd-figs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--or-s5);align-items:start}
.hd-col{min-width:0}
.iso-figure{margin:0 0 var(--or-s4)}
.iso-plate,.iso-plate.hd-plate2{padding:var(--or-s3) var(--or-s3) var(--or-s4);background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);box-shadow:var(--or-shadow)}
.iso-plate-corners{position:static;display:flex;flex-wrap:wrap;align-items:center;gap:var(--or-s2) var(--or-s3);min-height:34px;padding:var(--or-s1) var(--or-s2) var(--or-s3);pointer-events:auto}
.iso-plate-corner,.iso-plate-corner[data-corner]{position:static;font-family:var(--or-font);text-transform:none;letter-spacing:0;line-height:1.3;white-space:nowrap}
.iso-plate-corner[data-corner="fig"]{font-size:var(--or-fs-xs);font-weight:700;color:var(--or-muted)}
.iso-plate-corner[data-corner="title"]{font-size:var(--or-fs-sm);font-weight:700;color:var(--or-ink)}
.iso-plate-corner[data-corner="hint"]{display:none}
.iso-plate-corner[data-corner="readout"]{margin-left:auto;font-size:var(--or-fs-xs);font-weight:600;color:var(--or-teal-deep);background:var(--or-teal-soft);border-radius:var(--or-radius-sm);padding:6px 10px}
.iso-legend{margin:var(--or-s3) var(--or-s1) 0;color:var(--or-text);font-size:var(--or-fs-xs)}
.iso-caption{font-size:var(--or-fs-sm);max-width:var(--or-measure)}
.hd-seg button{min-height:44px;font-size:var(--or-fs-xs);font-weight:600;padding:9px 14px;border:0;background:var(--or-surface);color:var(--or-text);cursor:pointer}
.hd-seg button+button{border-left:1px solid var(--or-line)}
.hd-seg button:hover{background:var(--or-page);color:var(--or-ink)}
.hd-seg button[aria-pressed="true"]{background:var(--or-ink);color:var(--or-surface)}
.hd-keys{display:flex;flex-wrap:wrap;gap:6px 18px}
.hd-key{display:inline-flex;align-items:center;gap:7px}
.sw{width:18px;height:6px;border-radius:3px;display:inline-block}
.sw.blood{background:var(--blood)}.sw.fresh{background:var(--fresh)}.sw.used{background:var(--used)}.sw.sub{background:var(--sub)}
body:not([data-hdf]) .hd-key:has(.sub){opacity:.35}
.hd-switch{display:flex;align-items:center;gap:12px;margin:0 var(--or-s1) var(--or-s5);font-weight:600;font-size:var(--or-fs-sm);color:var(--or-ink);cursor:pointer}
input:focus-visible+.track{outline:3px solid var(--or-teal-deep);outline-offset:3px}
.hd-switch input{position:absolute;opacity:0}
.track{width:40px;height:22px;border-radius:11px;background:var(--anatomy-lo);position:relative;transition:background .3s}
.track::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .3s var(--anatomy-ease)}
.hd-switch input:checked+.track{background:var(--or-teal)}.hd-switch input:checked+.track::after{transform:translateX(18px)}
.hd-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--or-s4);margin:0}
.hd-card{background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius);padding:var(--or-s4) var(--or-s4) var(--or-s5)}
.hd-card h3{margin:0 0 var(--or-s2);font-size:var(--or-fs-md);line-height:1.3;color:var(--or-ink)}
.hd-card p{margin:0;font-size:var(--or-fs-sm);color:var(--or-text)}
.hd-card[data-hdf-card]{border:1.5px solid var(--sub);display:none}
body[data-hdf] .hd-card[data-hdf-card]{display:block}
.note{margin:var(--or-s6) var(--or-s1) 0;padding-top:var(--or-s4);border-top:1px solid var(--or-line);max-width:var(--or-measure)}
.hd-svg{max-width:660px;overflow:hidden}
.hd-ring{fill:none;stroke:var(--or-teal);stroke-width:3;vector-effect:non-scaling-stroke}
.hd-static{display:none}.hd-static path{fill:none;stroke:#fff;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round}
.hd-static path+path{stroke-width:2}.hd-static .b{stroke:var(--blood-deep)}.hd-static .f{stroke:#2a5aa8}.hd-static .u{stroke:#8d6a1f}.hd-static .s{stroke:#0d7a7a}
@media (prefers-reduced-motion:reduce){.hd-static{display:inline}.hd-dots,.hd-pause{display:none}}
.hd-controls{display:flex;flex-wrap:wrap;gap:var(--or-s2);margin:var(--or-s4) var(--or-s1) 0}
.hd-action{min-height:44px;padding:8px 18px;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);background:var(--or-surface);color:var(--or-ink);font-size:var(--or-fs-sm);font-weight:600;cursor:pointer}
.hd-action:hover{filter:brightness(.96)}.hd-action:disabled{opacity:.45;cursor:default}
.hd-primary{background:var(--or-teal);border-color:var(--or-teal);color:#fff}
.hd-tour{display:flex;flex-wrap:wrap;align-items:center;gap:var(--or-s2) var(--or-s3);padding:0 var(--or-s2)}
.hd-tour[hidden],[data-tour-open][hidden]{display:none}
.hd-tour-text{flex:1 0 100%;margin:0;min-height:6.2em;color:var(--or-ink);font-size:var(--or-fs-md)}
.hd-tour-count{font-size:var(--or-fs-xs);color:var(--or-muted)}
.hd-tour-close{margin-left:auto}
/* tubes */
.ln-blood .tb-body{fill:var(--blood-soft)}.ln-blood .tb-shine{fill:#f8dcde}.ln-blood .tb-shade{fill:#df8f95}.ln-blood .tb-edge{stroke:var(--blood-deep)}
.ln-fresh .tb-body{fill:var(--fresh-soft)}.ln-fresh .tb-shine{fill:#e2ebf9}.ln-fresh .tb-shade{fill:#94b3e6}.ln-fresh .tb-edge{stroke:#2a5aa8}
.ln-used .tb-body{fill:var(--used-soft)}.ln-used .tb-shine{fill:#f5ecd6}.ln-used .tb-shade{fill:#d9bf83}.ln-used .tb-edge{stroke:#8d6a1f}
.ln-sub .tb-body{fill:var(--sub-soft)}.ln-sub .tb-shine{fill:#e3f5f4}.ln-sub .tb-shade{fill:#86cfcc}.ln-sub .tb-edge{stroke:#0d7a7a}
.hdf-only,.hdf-port{transition:opacity .6s var(--anatomy-ease)}
body:not([data-hdf]) .hdf-only{opacity:0}
body:not([data-hdf]) .hdf-port{opacity:.55}
.cap-art .iso-top,.cap-art .iso-shade{fill:var(--blood)}.cap-art .iso-edge{stroke:var(--blood-deep)}
.cap-ven .iso-top,.cap-ven .iso-shade{fill:var(--fresh)}.cap-ven .iso-edge{stroke:#2a5aa8}
.cpl-fresh .iso-top,.cpl-fresh .iso-shade{fill:var(--fresh-soft)}.cpl-used .iso-top,.cpl-used .iso-shade{fill:var(--used-soft)}.cpl-sub .iso-top,.cpl-sub .iso-shade{fill:var(--sub-soft)}
.hd-glass .iso-fill{fill:var(--glass);fill-opacity:.25}.hd-glass .iso-shade,.hd-glass .iso-top{fill-opacity:.18}
.hd-glass-back path{fill:var(--glass)}
.hd-fibre{fill:none;stroke:#e3a7ab;stroke-width:1.3;vector-effect:non-scaling-stroke}
.hd-header .iso-top,.hd-header .iso-shade{fill:#d8e3ea}
.hd-chamber-blood path{fill:var(--blood);opacity:.75}
.hd-led{fill:#30a46c}
.hd-status{fill:#30a46c;opacity:.55}
.hd-screen{fill:#1c2a33}
.hd-scr-wave{fill:none;stroke:#7fd1c7;stroke-width:1.1;vector-effect:non-scaling-stroke}
.hd-scr-bar{fill:#4f6b7a}.hd-scr-bar.dim{fill:#2e414c}.hd-scr-fill{fill:#7fd1c7}
.hd-scr-pump{fill:none;stroke:#e3727a;stroke-width:1.2;vector-effect:non-scaling-stroke}
.hd-scr-tick{stroke:#e3727a;stroke-width:1.2;stroke-linecap:round;vector-effect:non-scaling-stroke}
.hd-scr-mode{fill:#2e414c;transition:fill .6s}body[data-hdf] .hd-scr-mode{fill:var(--sub)}
.hd-arm{fill:#d9d9d6;stroke:var(--anatomy-mid);stroke-width:.6;vector-effect:non-scaling-stroke}
.hd-roller{fill:#f4f4f1;stroke:var(--anatomy-hi);stroke-width:.6;vector-effect:non-scaling-stroke}
.hd-roller-hub,.hd-hubdot{fill:var(--anatomy-mid)}
.hd-hub{fill:#e5e5e2;stroke:var(--anatomy-hi);stroke-width:.6;vector-effect:non-scaling-stroke}
.hd-dots circle{stroke:#fff;stroke-width:.5;vector-effect:non-scaling-stroke}
.hd-dots .b{fill:var(--blood)}.hd-dots .f{fill:var(--fresh)}.hd-dots .u{fill:var(--used)}.hd-dots .s{fill:var(--sub)}
.hd-dots .s{transition:opacity .6s}body:not([data-hdf]) .hd-dots .s{opacity:0}
/* fig 2 */
.hd-seg{display:flex;justify-content:center;gap:0;margin:0 auto var(--or-s3);width:max-content;max-width:100%;border:1px solid var(--or-line);border-radius:var(--or-radius-sm);overflow:hidden}
.f-svg{display:block;width:100%;height:auto}
.st-used{stop-color:#f1e4c4}.st-fresh{stop-color:#dbe7f8}.st-dirty{stop-color:#f2b8bd}.st-clean{stop-color:#f7d6d8}
.f-wall{fill:#eef0ee}.f-pore{fill:#ffffff;stroke:#c9cbc9;stroke-width:.6}
.f-wall-edge,.f-frame,.f-cut{fill:none;stroke:var(--anatomy-mid);stroke-width:1}
.f-chev{fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.55}.f-chev.dial{stroke:var(--fresh)}.f-chev.blood{stroke:var(--blood-deep)}
.p-small{fill:#3b2e33}.p-large{fill:#7a4bb5}.p-cell{fill:#d9434e;stroke:#a8222d;stroke-width:.8}.p-prot{fill:#e9a14a;stroke:#b5762a;stroke-width:.8}
.p-water{stroke:var(--fresh);stroke-width:2.2;stroke-linecap:round}
@media (max-width:960px){.hd-figs{grid-template-columns:1fr}}
@media (max-width:560px){.hd-seg button{padding:8px 9px}}
`;

const LIVE = `${LANG_JS}
const TEXT = ${JSON.stringify(TEXT)};
const M = ${JSON.stringify({ routes: machine.routes, flows: machine.flows, rotor: machine.rotor, stops: machine.stops, box: [0, 0, WIDTH, HEIGHT] })};
const LANES = ${JSON.stringify(LANES)};
const still = matchMedia("(prefers-reduced-motion: reduce)");
const body = document.body;
let lang = "es";
function setLang(l) {
  lang = TEXT[l] ? l : "es";
  document.documentElement.lang = htmlLang(lang);
  document.title = TEXT[lang].pageTitle;
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = TEXT[lang][el.dataset.t];
  for (const el of document.querySelectorAll("[data-label]")) el.setAttribute("aria-label", TEXT[lang][el.dataset.label]);
  paintSite(lang, TEXT[lang].lang);
  readout();
  paintTour();
}
let hdf = false, mode = "both";
const readout = () => {
  document.querySelector("[data-readout]").textContent = TEXT[lang][hdf ? "modeHDF" : "modeHD"];
  document.querySelector("[data-readout2]").textContent = TEXT[lang][mode];
  pauseBtn.textContent = TEXT[lang][playing ? "pause" : "resume"];
  pauseBtn.setAttribute("aria-pressed", String(!playing));
};
document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => { setLang(b.dataset.lang); saveLang(lang); }));
const box = document.getElementById("hdf");
box.addEventListener("change", () => { hdf = box.checked; body.toggleAttribute("data-hdf", hdf); readout(); kick(); });
document.querySelectorAll(".hd-seg button").forEach((b) => b.addEventListener("click", () => {
  mode = b.dataset.mode;
  document.querySelectorAll(".hd-seg button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
  readout(); kick();
}));

// --- fig 1: dots along the lines, rotor, fibres --------------------------------
const NS = "http://www.w3.org/2000/svg";
const layer = document.querySelector(".hd-dots");
const svg1 = document.querySelector(".hd-svg");
const rotor = svg1.querySelector('[data-part="rotor"]');
const tick = svg1.querySelector('[data-part="screen-tick"]');
const CLS = { arterial: "b", toChamber: "b", drip: "b", venous: "b", fresh: "f", used: "u", sub: "s" };
const SPEED = { arterial: 26, toChamber: 26, drip: 14, venous: 26, fresh: 34, used: 34, sub: 30 };
const lens = {};
const tracks = [];
for (const [name, r] of Object.entries(M.routes)) {
  const pts = r.pts; let len = 0; const cum = [0];
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(len); }
  lens[name] = len;
  const n = Math.max(2, Math.round(len / 16));
  for (let i = 0; i < n; i++) tracks.push({ name, pts, cum, len, hide: r.hide, s: (i / n) * len, el: null });
}
const pointAt = (t, s) => {
  let i = 1; while (i < t.cum.length - 1 && t.cum[i] < s) i++;
  const a = t.pts[i - 1], b = t.pts[i], f = (s - t.cum[i - 1]) / ((t.cum[i] - t.cum[i - 1]) || 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};
for (const f of M.flows.fibres) tracks.push({ lin: f, cls: "b", s: f.phase, speed: 0.22 });
for (const f of M.flows.shell) tracks.push({ lin: f, cls: "f", s: f.phase, speed: 0.3 });
for (const t of tracks) {
  t.el = document.createElementNS(NS, "circle");
  t.el.setAttribute("r", t.lin ? (t.cls === "b" ? "1.1" : "1.4") : "2.1");
  t.el.setAttribute("class", t.lin ? t.cls : CLS[t.name]);
  layer.appendChild(t.el);
}
// still arrows on the lines, shown instead of the dots with reduced motion
const chevs = document.querySelector(".hd-static");
for (const [name, r] of Object.entries(M.routes)) {
  if (name === "drip") continue;
  const t = tracks.find((o) => o.name === name);
  for (const f of name === "venous" ? [0.8] : t.len < 60 ? [0.5] : [0.12, 0.35, 0.62, 0.9]) {
    const [x, y] = pointAt(t, t.len * f), [x2, y2] = pointAt(t, t.len * f + 2);
    const g = document.createElementNS(NS, "g");
    if (name === "sub") g.setAttribute("class", "hdf-only");
    g.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (Math.atan2(y2 - y, x2 - x) * 180 / Math.PI).toFixed(1) + ")");
    for (const c of ["", CLS[name]]) {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", "M-2.5 -4L2 0L-2.5 4");
      p.setAttribute("class", c);
      g.appendChild(p);
    }
    chevs.appendChild(g);
  }
}

// --- guided tour: zoom to one part at a time, in the order the blood meets them
const STOPS = Object.keys(M.stops);
const $ = (s) => document.querySelector(s);
const ring = $("[data-ring]"), tourBox = $("[data-tour]"), tourOpen = $("[data-tour-open]");
const tourBack = $("[data-tour-back]"), tourNext = $("[data-tour-next]");
let stopAt = -1, box1 = M.box, zoomRaf = 0;
function zoomTo(to) {
  cancelAnimationFrame(zoomRaf);
  const from = box1, t0 = performance.now();
  const stepZoom = () => {
    const u = still.matches ? 1 : Math.min(1, (performance.now() - t0) / 400), e = 1 - (1 - u) ** 3;
    box1 = from.map((v, i) => v + (to[i] - v) * e);
    svg1.setAttribute("viewBox", box1.map((v) => v.toFixed(1)).join(" "));
    if (u < 1) zoomRaf = requestAnimationFrame(stepZoom);
  };
  stepZoom();
}
function paintTour() {
  const T1 = TEXT[lang], on = stopAt >= 0;
  tourBox.hidden = !on;
  tourOpen.hidden = on;
  tourBox.setAttribute("aria-label", T1.tourLabel);
  if (!on) return;
  $("[data-tour-text]").textContent = T1["tour_" + STOPS[stopAt]];
  $("[data-tour-count]").textContent = T1.tourCount.replace("{n}", stopAt + 1).replace("{total}", STOPS.length);
  tourBack.disabled = stopAt === 0;
  tourNext.textContent = stopAt === STOPS.length - 1 ? T1.tourEnd : T1.tourNext;
}
function tour(i) {
  stopAt = i < STOPS.length ? i : -1;
  paintTour();
  const s = M.stops[STOPS[stopAt]];
  ring.setAttribute("visibility", s ? "visible" : "hidden");
  if (!s) { zoomTo(M.box); tourOpen.focus(); return; }
  ["x", "y", "width", "height"].forEach((k, j) => ring.setAttribute(k, s[j]));
  // a square window round the part, kept inside the drawing
  const w = Math.max(240, s[2] + 80, s[3] + 80), clamp = (v) => Math.max(0, Math.min(M.box[2] - w, v));
  zoomTo([clamp(s[0] + s[2] / 2 - w / 2), clamp(s[1] + s[3] / 2 - w / 2), w, w]);
}
tourOpen.addEventListener("click", () => { tour(0); tourNext.focus(); });
tourBack.addEventListener("click", () => { tour(stopAt - 1); if (!stopAt) tourNext.focus(); });
tourNext.addEventListener("click", () => tour(stopAt + 1));
$("[data-tour-close]").addEventListener("click", () => tour(-1));

let angle = 0;
function step1(dt) {
  for (const t of tracks) {
    let x, y, op = 1;
    if (t.lin) {
      t.s = (t.s + dt * t.speed) % 1;
      const { a, b } = t.lin; x = a[0] + (b[0] - a[0]) * t.s; y = a[1] + (b[1] - a[1]) * t.s;
      op = Math.min(1, t.s * 8, (1 - t.s) * 8);
    } else {
      t.s = (t.s + dt * SPEED[t.name]) % t.len;
      [x, y] = pointAt(t, t.s);
      const f = t.s / t.len;
      op = Math.min(1, f * t.len / 6, (1 - f) * t.len / 6);
      for (const [h0, h1] of t.hide) if (f > h0 && f < h1) op = 0;
    }
    t.el.setAttribute("cx", x.toFixed(1)); t.el.setAttribute("cy", y.toFixed(1));
    t.el.setAttribute("opacity", op.toFixed(2));
  }
  angle = (angle + dt * 70) % 360;
  rotor.setAttribute("transform", "rotate(" + angle.toFixed(1) + " " + M.rotor.u + " " + M.rotor.v + ")");
}

// --- fig 2: particles through the membrane -------------------------------------
const pLayer = document.querySelector('[data-part="particles"]');
const L = LANES;
const PORES = []; for (let x = 44; x < 560; x += 14) PORES.push(x + 2.25);
const rnd = (a, b) => a + Math.random() * (b - a);
const parts = [];
const mk = (kind, attrs) => { const el = document.createElementNS(NS, kind === "water" ? "line" : "circle"); el.setAttribute("class", "p-" + kind); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); pLayer.appendChild(el); return el; };
function spawn(kind, x) {
  const lane = L.blood;
  const r = { small: 2.3, large: 4.2, cell: 8, prot: 5.2 }[kind] || 0;
  const p = { kind, x: x ?? rnd(L.x0 - 20, L.x0), y: rnd(lane[0] + 6 + r, lane[1] - 6 - r), zone: "blood", r, cross: null };
  p.el = mk(kind, kind === "water" ? {} : { r });
  parts.push(p);
  return p;
}
function seed() {
  for (let i = 0; i < 9; i++) spawn("cell", rnd(L.x0, L.x1));
  for (let i = 0; i < 5; i++) spawn("prot", rnd(L.x0, L.x1));
  for (let i = 0; i < 30; i++) spawn("small", rnd(L.x0, L.x1 * 0.7));
  for (let i = 0; i < 10; i++) spawn("large", rnd(L.x0, L.x1));
}
let clock2 = 0, accS = 0, accL = 0, accW = 0;
function startCross(p, viaWater) {
  const up = p.y < (L.blood[0] + L.blood[1]) / 2;
  const pore = PORES.reduce((best, x) => (Math.abs(x - p.x) < Math.abs(best - p.x) ? x : best), PORES[0]);
  const target = up ? rnd(L.top[0] + 10, L.top[1] - 12) : rnd(L.bottom[0] + 12, L.bottom[1] - 10);
  p.cross = { pore, target, speed: viaWater ? 55 : 28 };
}
function step2(dt) {
  clock2 += dt;
  const diff = mode !== "conv", conv = mode !== "diff";
  const convRate = conv ? (hdf ? 3.2 : 1) : 0;
  accS += dt * 3.2; accL += dt * 1.1;
  while (accS > 1) { accS--; spawn("small"); }
  while (accL > 1) { accL--; spawn("large"); }
  if (conv) { accW += dt * 5 * convRate; while (accW > 1) { accW--; const w = spawn("water", rnd(L.x0, L.x1)); startCross(w, true); } }
  if (parts.filter((p) => p.kind === "cell").length < 9) spawn("cell");
  if (parts.filter((p) => p.kind === "prot").length < 5) spawn("prot");
  for (const p of parts) {
    if (p.cross) {
      const { pore, target, speed } = p.cross;
      p.x += (pore - p.x) * Math.min(1, dt * 6);
      p.y += Math.sign(target - p.y) * speed * dt;
      if (Math.abs(target - p.y) < 2) { p.cross = null; p.zone = "dial"; }
    } else if (p.zone === "blood") {
      p.x += dt * 42;
      p.y += rnd(-1, 1) * dt * 20;
      p.y = Math.max(L.blood[0] + p.r + 3, Math.min(L.blood[1] - p.r - 3, p.y));
      const nearWall = p.y < L.blood[0] + 14 || p.y > L.blood[1] - 14;
      // diffusion: small solutes only, more where the blood is still dirty (left)
      if (p.kind === "small" && diff && Math.random() < dt * 0.55 * (1.3 - (p.x - L.x0) / (L.x1 - L.x0))) startCross(p, false);
      // convection: water drags solutes, the large ones need it
      if (conv && (p.kind === "large" || p.kind === "small") && nearWall && Math.random() < dt * 0.25 * convRate) startCross(p, true);
    } else {
      p.x -= dt * 60;
    }
    if (p.kind === "water") {
      const x = p.x, y = p.y;
      p.el.setAttribute("x1", x.toFixed(1)); p.el.setAttribute("x2", x.toFixed(1));
      p.el.setAttribute("y1", (y - 3).toFixed(1)); p.el.setAttribute("y2", (y + 3).toFixed(1));
      if (!p.cross) p.dead = true;
    } else {
      p.el.setAttribute("cx", p.x.toFixed(1)); p.el.setAttribute("cy", p.y.toFixed(1));
    }
    if (p.x > L.x1 + 20 || p.x < L.x0 - 20) p.dead = true;
  }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].dead) { parts[i].el.remove(); parts.splice(i, 1); }
}

// --- loop --------------------------------------------------------------------
let frame = 0, last = 0, playing = true;
const pauseBtn = $("[data-pause]");
pauseBtn.addEventListener("click", () => { playing = !playing; readout(); kick(); });
const seen = new Set(); // figures on screen
const moving = () => seen.size && playing && !still.matches;
function loop(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  step1(dt); step2(dt);
  frame = moving() ? requestAnimationFrame(loop) : 0;
}
let drawnFor = null;
function kick() {
  if (still.matches) { if (drawnFor === mode + hdf) return; drawnFor = mode + hdf; for (let i = 0; i < 240; i++) step2(1 / 30); step1(0); return; }
  if (!frame && moving()) { last = 0; frame = requestAnimationFrame(loop); }
}
const onScreen = new IntersectionObserver((es) => { for (const e of es) seen[e.isIntersecting ? "add" : "delete"](e.target); kick(); });
document.querySelectorAll(".iso-plate").forEach((el) => onScreen.observe(el));
still.addEventListener("change", kick);
seed();
setLang(readLang(["hd-lang"]));
step1(0); kick();
`;

const html = `<!doctype html><html lang="${LANGS.find((l) => l.code === L0).html}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${TEXT[L0].lead}"><title>${TEXT[L0].pageTitle}</title><style>${ISO_CSS}${themeCss()}${CSS}</style></head>
<body class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="hd-page">
<header class="hd-top"><h1 class="or-title">${t("pageTitle")}</h1><p class="or-lead">${t("lead")}</p></header>
<div class="hd-figs">
${fig1}
${fig2}
</div>
<p class="note or-note">${t("note")}</p>
</main><script type="module">${LIVE}</script></body></html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " KB");
