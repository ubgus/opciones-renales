// Builds index.html: one offline page with three.js bundled in (esbuild,
// tree-shaken, minified), the theme and fonts inlined, and the isometric Fig 1
// from ../trasplante kept in a <template> as the no-WebGL fallback.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "../three/bundle.mjs";
import { PAGE_CSS } from "../three/page.mjs";
import { TEXT } from "./src/text.mjs";
import { sceneData } from "./src/data.mjs";
import { overviewSpecimen } from "../trasplante/src/overview.mjs";
import { MATERIAL_CSS } from "../trasplante/src/materials.mjs";
import * as kit from "../trasplante/kit/iso-kit.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const t0 = Date.now();

const SCENE_JS = await bundle(join(HERE, "src/scene.js"));

const fig = `<figure class="v3-figure">
  <div class="v3-plate">
    <div class="v3-corners">
      <span class="v3-corner" data-corner="title">${t("fig1Title")}</span>
      <span class="v3-corner" data-corner="hint" aria-hidden="true">${t("hint")}</span>
    </div>
    <div class="v3-stage" data-stage>
      <canvas class="v3-canvas" data-canvas tabindex="0" role="img" aria-label="${TEXT[L0].labelOverview}" aria-describedby="v3-help"></canvas>
      <template data-fallback>
        <p class="v3-fallback-note">${t("noWebgl")}</p>
        ${overviewSpecimen().svg.replace('class="kt-svg', 'class="kt-svg v3-fallback-svg')}
      </template>
    </div>
    <p class="v3-readout" data-readout role="status" aria-live="polite">${TEXT[L0].partPrompt}</p>
  </div>
  <div class="v3-controls">
    <div class="v3-seg v3-views" role="group" data-aria="viewsLabel" aria-label="${TEXT[L0].viewsLabel}">
      ${["start", "front", "side", "top"].map((v, i) => `<button type="button" data-view="${v}" aria-pressed="${i === 0}">${t("view" + v[0].toUpperCase() + v.slice(1))}</button>`).join("")}
    </div>
    <button type="button" class="v3-action v3-quiet" data-pause aria-pressed="false"><span data-pause-label>${TEXT[L0].pause}</span></button>
  </div>
  <p class="v3-help" id="v3-help">${t("help")}</p>
  <figcaption class="v3-caption">${t("capOverview")}</figcaption>
  <div class="v3-legend">
    <span class="v3-key"><i class="sw sw-artery"></i>${t("keyArtery")}</span>
    <span class="v3-key"><i class="sw sw-vein"></i>${t("keyVein")}</span>
    <span class="v3-key"><i class="sw sw-urine"></i>${t("keyUrine")}</span>
    <span class="v3-key"><i class="sw sw-own"></i>${t("keyOwn")}</span>
    <span class="v3-key"><i class="sw sw-new"></i>${t("keyNew")}</span>
  </div>
</figure>`;

const cards = `<section class="v3-cards">
  <article><h3>${t("c1t")}</h3><p>${t("c1")}</p></article>
  <article><h3>${t("c2t")}</h3><p>${t("c2")}</p></article>
  <article><h3>${t("c3t")}</h3><p>${t("c3")}</p></article>
  <article class="v3-warn"><h3>${t("c4t")}</h3><p>${t("c4")}</p></article>
</section>`;

const CSS = `
/* the isometric kit projects mirrored: flip the fallback to match the 3D model */
.v3-fallback-svg{transform:scaleX(-1)}
.v3-readout{min-height:3.2em}
.kt3-more a{display:inline-flex;align-items:center;min-height:44px;margin-top:var(--or-s4);color:var(--or-red);font-weight:700}
:root{--artery:#c95a55;--vein:#5872ae;--urine:#d7b24a;--own:#b59b8d;--new:#a05349}
.sw-artery{background:var(--artery)}.sw-vein{background:var(--vein)}.sw-urine{background:var(--urine)}.sw-own{background:var(--own);height:10px;width:14px;border-radius:50%}.sw-new{background:var(--new);height:10px;width:14px;border-radius:50%}
`;

const LIVE = `${LANG_JS}
const T = ${JSON.stringify(TEXT)};
const DATA = ${JSON.stringify(sceneData())};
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
  <p class="kt3-more"><a href="../trasplante/index.html">${t("stepsLink")}</a></p>
  <p class="v3-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LIVE}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
const kb = (n) => (n / 1024).toFixed(0) + " kB";
console.log("wrote index.html", kb(html.length), "(three.js bundle " + kb(SCENE_JS.length) + ")", ((Date.now() - t0) / 1000).toFixed(1) + "s");
