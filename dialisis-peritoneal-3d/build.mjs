// Builds index.html: one offline page with three.js bundled in, the theme and
// fonts inlined, and the isometric abdomen from ../dialisis-peritoneal kept in a
// <template> as the no-WebGL fallback.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "../three/bundle.mjs";
import { PAGE_CSS } from "../three/page.mjs";
import { TEXT } from "./src/text.mjs";
import { abdomenSpecimen } from "../dialisis-peritoneal/src/specimens.mjs";
import { MATERIAL_CSS } from "../dialisis-peritoneal/src/materials.mjs";
import * as kit from "../dialisis-peritoneal/kit/iso-kit.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const t0 = Date.now();
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const SCENE_JS = await bundle(join(HERE, "src/scene.js"));

const fig = `<figure class="v3-figure">
  <div class="v3-plate">
    <div class="v3-corners">
      <span class="v3-corner" data-corner="fig" aria-hidden="true">${t("fig2")}</span>
      <span class="v3-corner" data-corner="title">${t("abdomenTitle")}</span>
      <span class="v3-corner" data-corner="hint" aria-hidden="true">${t("hint")}</span>
    </div>
    <div class="v3-stage" data-stage>
      <canvas class="v3-canvas" data-canvas tabindex="0" role="img" aria-label="${TEXT[L0].labelAbdomen}" aria-describedby="v3-help"></canvas>
      <template data-fallback>
        <p class="v3-fallback-note">${t("noWebgl")}</p>
        ${abdomenSpecimen().replace('class="pd-svg', 'class="pd-svg v3-fallback-svg')}
      </template>
    </div>
    <div class="v3-controls pd-tour" data-tour role="group" data-aria="tourLabel" aria-label="${TEXT[L0].tourLabel}" hidden>
      <button type="button" class="v3-action" data-tour-back>${t("tourBack")}</button>
      <span class="pd-tour-count" data-tour-count></span>
      <button type="button" class="v3-action pd-tour-next" data-tour-next>${TEXT[L0].tourNext}</button>
      <button type="button" class="v3-action v3-quiet" data-tour-close>${t("tourClose")}</button>
    </div>
    <p class="v3-readout" data-readout role="status" aria-live="polite">${TEXT[L0].partPrompt}</p>
  </div>
  <div class="v3-controls">
    <div class="v3-seg pd-stages" role="group" data-aria="stagesLabel" aria-label="${TEXT[L0].stagesLabel}">
      ${["drain", "fill", "dwell"].map((s, i) => `<button type="button" data-stage-btn="${s}" aria-pressed="${i === 0}"><b>${i + 1}</b> ${t(s)}</button>`).join("")}
    </div>
    <button type="button" class="v3-action v3-quiet" data-pause aria-pressed="false"><span data-pause-label>${TEXT[L0].pause}</span></button>
    <button type="button" class="v3-action v3-quiet" data-replay>${t("replay")}</button>
    <button type="button" class="v3-action pd-tour-open" data-tour-open>${t("tourStart")}</button>
  </div>
  <p class="v3-stage-copy" data-stage-copy aria-live="polite">${TEXT[L0].copyDrain}</p>
  <div class="v3-controls">
    <div class="v3-seg v3-views" role="group" data-aria="viewsLabel" aria-label="${TEXT[L0].viewsLabel}">
      ${["start", "front", "tunnel", "top"].map((v, i) => `<button type="button" data-view="${v}" aria-pressed="${i === 0}">${t("view" + cap(v))}</button>`).join("")}
    </div>
  </div>
  <p class="v3-help" id="v3-help">${t("help")}</p>
  <figcaption class="v3-caption">${t("capAbdomen")}</figcaption>
  <div class="v3-legend">
    <span class="v3-key"><i class="sw sw-fresh"></i>${t("keyFresh")}</span>
    <span class="v3-key"><i class="sw sw-used"></i>${t("keyUsed")}</span>
    <span class="v3-key"><i class="sw sw-abdomen"></i>${t("keyAbdomen")}</span>
    <span class="v3-key"><i class="sw sw-waste"></i>${t("keyWaste")}</span>
    <span class="v3-key"><i class="sw sw-water"></i>${t("keyWater")}</span>
  </div>
</figure>`;

const cards = `<section class="v3-cards">
  <article><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="v3-warn"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

// native <details>, so the answers work without the 3D model too
const faq = `<section class="pd-faq">
  <h2 data-t="faqTitle">${TEXT[L0].faqTitle}</h2>
  ${[1, 2, 3, 4].map((n) => `<details><summary>${t("q" + n)}</summary><p>${t("a" + n)}</p></details>`).join("\n  ")}
</section>`;

const CSS = `
.v3-figure{--v3-aspect:1/.95}
.sw-fresh{background:#4f8dbb}.sw-used{background:#b98a44}.sw-abdomen{background:linear-gradient(90deg,#75bcb4,#dca94c)}.sw-waste,.sw-water{width:9px;height:9px;border-radius:50%}.sw-waste{background:#475b53}.sw-water{background:#4f94d0}
.v3-readout{min-height:3.2em}
.no-webgl .v3-key:nth-child(n+4){display:none}
.v3-stage-copy{min-height:4.8em}
.v3-controls[hidden],.pd-tour-open[hidden]{display:none}
.pd-tour{margin:10px 4px 0}
.pd-tour-count{font-size:var(--or-fs-xs);color:var(--or-muted)}
.pd-tour .v3-action{flex:none}
.pd-tour .v3-action:disabled{opacity:.45;cursor:default}
.pd-tour-open,.pd-tour-next{background:var(--or-teal);border-color:var(--or-teal);color:#fff}
.pd-tour [data-tour-close]{margin-left:auto}
.pd-faq{margin:26px 0 0}
.pd-faq h2{margin:0 0 10px;font-size:18px;color:var(--or-ink)}
.pd-faq details{background:var(--or-surface);border:1px solid var(--or-line);border-radius:var(--or-radius-sm);margin:0 0 8px}
.pd-faq summary{padding:12px 16px;font-size:var(--or-fs-sm);font-weight:650;color:var(--or-ink);cursor:pointer}
.pd-faq summary:focus-visible{outline:3px solid var(--or-teal-deep);outline-offset:2px}
.pd-faq p{margin:0;padding:0 16px 14px;max-width:720px;font-size:var(--or-fs-sm);color:var(--or-text)}
.v3-seg button b{font-weight:800;color:var(--or-muted);margin-right:3px}
.v3-seg button[aria-pressed="true"] b{color:var(--or-teal-soft)}
`;

const LIVE = `${LANG_JS}
const T = ${JSON.stringify(TEXT)};
${SCENE_JS}`;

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
${PAGE_CSS}
${CSS}</style>
</head>
<body class="iso" data-theme="light">
${siteHeader({ lang: L0 })}
<main class="v3-page">
  <header class="v3-top">
    <h1 class="or-title" data-t="pageTitle">${TEXT[L0].pageTitle}</h1>
    <p class="or-lead" data-t="lead">${TEXT[L0].lead}</p>
  </header>
  ${fig}
  ${cards}
  ${faq}
  <p class="v3-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
const kb = (n) => (n / 1024).toFixed(0) + " kB";
console.log("wrote index.html", kb(html.length), "(three.js bundle " + kb(SCENE_JS.length) + ")", ((Date.now() - t0) / 1000).toFixed(1) + "s");
