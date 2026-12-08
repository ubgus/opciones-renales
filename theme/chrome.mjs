// Shared page frame and language handling for every page of the site.
// Spanish and Valencian come first, then English. The choice is stored under one
// key, so it follows the reader from page to page.

export const LANGS = [
  { code: "es", html: "es", label: "Castellano" },
  { code: "va", html: "ca-valencia", label: "Valencià" },
  { code: "en", html: "en", label: "English" },
];
export const DEFAULT_LANG = "es";
export const LANG_KEY = "or-lang";

export const SITE_NAME = { es: "Opciones renales", va: "Opcions renals", en: "Kidney treatment options" };

const CHEVRON = `<svg viewBox="0 0 20 20" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>`;

// home: href of the hub, or null on the hub itself.
export function siteHeader({ home = "../index.html", lang = DEFAULT_LANG } = {}) {
  const homeAttrs = home ? `href="${home}"` : `href="#top" aria-current="page"`;
  return `<div class="or-band"></div>
<header class="or-site">
  <div class="or-site-in">
    <a class="or-home" ${homeAttrs}>${CHEVRON}<span data-site-name>${SITE_NAME[lang]}</span></a>
    <div class="or-lang" role="group" aria-label="Idioma">
      ${LANGS.map((l) => `<button type="button" data-lang="${l.code}" lang="${l.html}" aria-pressed="${l.code === lang}">${l.label}</button>`).join("\n      ")}
    </div>
  </div>
</header>`;
}

// Client code: defines LANGS, SITE_NAME, readLang(), saveLang(code), htmlLang(code)
// and paints the site name. Inline it before the page script.
export const LANG_JS = `
const LANGS = ${JSON.stringify(LANGS)};
const SITE_NAME = ${JSON.stringify(SITE_NAME)};
function readLang(fallbackKeys) {
  let v = null;
  try { v = localStorage.getItem(${JSON.stringify(LANG_KEY)}); for (const k of fallbackKeys || []) v = v || localStorage.getItem(k); } catch {}
  return LANGS.some((l) => l.code === v) ? v : ${JSON.stringify(DEFAULT_LANG)};
}
function saveLang(code) { try { localStorage.setItem(${JSON.stringify(LANG_KEY)}, code); } catch {} }
function htmlLang(code) { return (LANGS.find((l) => l.code === code) || LANGS[0]).html; }
function paintSite(code, groupLabel) {
  for (const el of document.querySelectorAll("[data-site-name]")) el.textContent = SITE_NAME[code];
  for (const b of document.querySelectorAll(".or-lang button")) b.setAttribute("aria-pressed", String(b.dataset.lang === code));
  const g = document.querySelector(".or-lang"); if (g && groupLabel) g.setAttribute("aria-label", groupLabel);
}
`;
