// Builds index.html: one offline page with three.js bundled in, the theme and
// fonts inlined, and the flat kidney from ../dano-renal as the no-WebGL fallback.
// The cut face is ../dano-renal's healthy kidney, used as a texture.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "../three/bundle.mjs";
import { PAGE_CSS } from "../three/page.mjs";
import { TEXT } from "./src/text.mjs";
import { sliceFace } from "../dano-renal/src/art.mjs";
import { damage } from "../dano-renal/src/model.mjs";
import { kidneySpecimen } from "../dano-renal/src/specimens.mjs";
import { MATERIAL_CSS } from "../dano-renal/src/materials.mjs";
import * as kit from "../dano-renal/kit/iso-kit.mjs";
import { themeCss } from "../theme/inline.mjs";
import { siteHeader, LANG_JS, DEFAULT_LANG, LANGS } from "../theme/chrome.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const L0 = DEFAULT_LANG;
const t = (key) => `<span data-t="${key}">${TEXT[L0][key]}</span>`;
const SCENE_JS = await bundle(join(HERE, "src/scene.js"));
const face = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 132" width="1380" height="792">${sliceFace(damage(0), { cysts: false, id: "fr" })}</svg>`;

const fig = `<figure class="v3-figure">
  <div class="v3-plate">
    <div class="v3-corners">
      <span class="v3-corner" data-corner="title">${t("figTitle")}</span>
      <span class="v3-corner" data-corner="hint" aria-hidden="true">${t("hint")}</span>
    </div>
    <div class="v3-stage" data-stage>
      <canvas class="v3-canvas" data-canvas tabindex="0" role="img" aria-label="${TEXT[L0].labelModel}" aria-describedby="v3-help"></canvas>
      <template data-fallback>
        <p class="v3-fallback-note">${t("noWebgl")}</p>
        ${kidneySpecimen().svg.replace('class="kd-svg', 'class="kd-svg v3-fallback-svg')}
        <ol class="fr-flat">${["blood", "filter", "back", "urine"].map((s) => `<li>${t("copy_" + s)}</li>`).join("")}</ol>
      </template>
    </div>
    <p class="v3-readout" data-readout role="status" aria-live="polite">${TEXT[L0].partPrompt}</p>
  </div>
  <div class="v3-controls">
    <div class="v3-seg fr-steps" role="group" data-aria="stepsLabel" aria-label="${TEXT[L0].stepsLabel}">
      ${["blood", "filter", "back", "urine"].map((s, i) => `<button type="button" data-step-btn="${s}" aria-pressed="${i === 0}"><b>${i + 1}</b> ${t(s)}</button>`).join("")}
    </div>
    <button type="button" class="v3-action v3-quiet" data-pause aria-pressed="false"><span data-pause-label>${TEXT[L0].pause}</span></button>
  </div>
  <p class="v3-stage-copy" data-stage-copy aria-live="polite">${TEXT[L0].copy_blood}</p>
  <div class="v3-controls">
    <div class="v3-seg v3-views" role="group" data-aria="viewsLabel" aria-label="${TEXT[L0].viewsLabel}">
      ${["start", "kidney", "filter"].map((v, i) => `<button type="button" data-view="${v}" aria-pressed="${i === 0}">${t("view" + v[0].toUpperCase() + v.slice(1))}</button>`).join("")}
    </div>
  </div>
  <p class="v3-help" id="v3-help">${t("help")}</p>
  <figcaption class="v3-caption">${t("caption")}</figcaption>
  <div class="v3-legend">
    ${["Artery", "Vein", "Water", "Waste", "Urine"].map((k) => `<span class="v3-key"><i class="sw sw-${k.toLowerCase()}"></i>${t("key" + k)}</span>`).join("\n    ")}
  </div>
</figure>`;

const jobs = `<section class="fr-jobs">
  <h2 data-t="jobsTitle">${TEXT[L0].jobsTitle}</h2>
  <p class="or-lead" data-t="jobsLead">${TEXT[L0].jobsLead}</p>
  <div class="v3-cards">
    ${[1, 2, 3, 4, 5, 6].map((n) => `<article><h3>${t(`j${n}t`)}</h3><p>${t("j" + n)}</p><p class="fr-fails"><b>${t("ifFails")}</b> ${t(`j${n}f`)}</p></article>`).join("\n    ")}
  </div>
  <p class="fr-next"><a href="../dano-renal/index.html">${t("next")}</a></p>
</section>`;

const CSS = `
.v3-figure{--v3-aspect:1/.8}
.sw-artery{background:#c0453f}.sw-vein{background:#4a63a1}.sw-urine{background:#c99a22}
.sw-water,.sw-waste{width:9px;height:9px;border-radius:50%}.sw-water{background:#4f94d0}.sw-waste{background:#475b53}
.v3-seg button b{font-weight:800;color:var(--or-muted);margin-right:3px}
.v3-seg button[aria-pressed="true"] b{color:var(--or-teal-soft)}
.v3-readout{min-height:3.2em}.v3-stage-copy{min-height:4.8em}
.no-webgl .v3-legend,.no-webgl .v3-caption{display:none}
/* the flat fallback is the healthy kidney: hide the damage marks dano-renal animates */
.kd-scars,.kd-grans,.kd-cysts{display:none}
.fr-flat{margin:var(--or-s4) auto;max-width:640px;padding-left:1.4em;line-height:1.5}.fr-flat li{margin-bottom:var(--or-s2)}
.fr-jobs{margin:var(--or-s7) 0 0}
.fr-jobs h2{margin:0 0 var(--or-s2);font-size:var(--or-fs-xl);line-height:var(--or-lh-tight);color:var(--or-ink)}
.fr-jobs .v3-cards{grid-template-columns:repeat(3,1fr);margin-top:var(--or-s5)}
.fr-jobs .fr-fails{margin-top:var(--or-s3);padding-top:var(--or-s3);border-top:1px solid var(--or-line)}
.fr-fails b{color:var(--or-ink)}
.fr-next a{display:inline-flex;align-items:center;min-height:44px;color:var(--or-red);font-weight:700}
@media (max-width:960px){.fr-jobs .v3-cards{grid-template-columns:repeat(2,1fr)}}
@media (max-width:720px){
  .fr-jobs .v3-cards{grid-template-columns:1fr}
  .fr-steps{display:grid;grid-template-columns:1fr 1fr;width:100%}
  .fr-steps button:nth-child(-n+2){border-bottom:1px solid var(--or-line)}
}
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
  ${jobs}
  <p class="v3-note or-note" data-t="note">${TEXT[L0].note}</p>
</main>
<script type="module">${LANG_JS}
const T = ${JSON.stringify(TEXT)};
const DATA = ${JSON.stringify({ face })};
${SCENE_JS}</script>
</body>
</html>`;

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " kB");
