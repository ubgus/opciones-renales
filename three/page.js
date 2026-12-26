// Page side shared by the 3D explainers: copy in the chosen language, the part
// name under the canvas, and the flat drawing when WebGL is missing or lost.
// Uses T (copy) and the theme's LANG_JS helpers from the page's inline script.
// Markup: [data-t] text, [data-aria] aria-labels, [data-readout], [data-fallback].

const $ = (s) => document.querySelector(s);

// label: copy key describing the figure; oldKey: the flat page's old storage key;
// paint(lang): the page's own text (stage copy, pause label).
export function pageUi({ canvas, label, fallbackSvg, oldKey, paint = () => {} }) {
  const readout = $("[data-readout]");
  const ui = { lang: readLang([oldKey]), selected: null };

  ui.paint = () => {
    // the part's name, then why it matters where the page has a `<part>Why` line
    const name = ui.selected ? T[ui.lang][ui.selected] : T[ui.lang].partPrompt;
    const why = ui.selected && T[ui.lang][ui.selected + "Why"];
    const text = why ? `${name}. ${why}` : name;
    if (readout.textContent !== text) {
      readout.textContent = why ? `${name}. ` : name;
      if (why) {
        const span = document.createElement("span");
        span.className = "v3-why";
        span.textContent = why;
        readout.append(span);
      }
    }
    readout.classList.toggle("is-on", !!ui.selected);
    paint(ui.lang);
  };

  ui.update = () => {
    const t = T[ui.lang];
    document.documentElement.lang = htmlLang(ui.lang);
    document.title = t.pageTitle;
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = t[el.dataset.t];
    for (const el of document.querySelectorAll("[data-aria]")) el.setAttribute("aria-label", t[el.dataset.aria]);
    paintSite(ui.lang, t.lang);
    canvas.setAttribute("aria-label", t[label] + " " + t.help);
    ui.paint();
  };

  // the flat isometric figure waits in a <template> and replaces the canvas
  ui.showFallback = () => {
    const tpl = $("[data-fallback]");
    if (!tpl) return;
    document.body.classList.add("no-webgl");
    canvas.replaceWith(tpl.content.cloneNode(true));
    tpl.remove();
    const svg = $(fallbackSvg);
    if (svg) svg.setAttribute("aria-label", T[ui.lang][label]);
    ui.update();
  };

  document.querySelectorAll(".or-lang button").forEach((b) => b.addEventListener("click", () => {
    ui.lang = b.dataset.lang;
    saveLang(ui.lang);
    ui.update();
  }));
  return ui;
}
