// Accessible labels that depend on the live state, kept pure so the built page
// and the tests share the same behaviour.
export function copyKeyFor(state) {
  if (state.mode === "morning") return state.morningFluid === "withFluid" ? "copyMorningWith" : "copyMorningWithout";
  return "copy" + state.phase.charAt(0).toUpperCase() + state.phase.slice(1);
}

export function labelsFor(text, lang, state) {
  const t = text[lang] || text.en;
  const copy = t[copyKeyFor(state)];
  const main = t[state.mode === "night" ? "labelMainNight" : "labelMainMorning"].replace(/\.$/, "");
  const description = main + ". " + copy;
  return { lang, main: description, copy, stage: description };
}

// Applies only when the label actually changes, so the frame loop does not
// rewrite the same attributes on every tick.
export function createLabelSync(apply) {
  let signature = "";
  return (labels) => {
    const next = [labels.lang, labels.main, labels.stage].join("\u0000");
    if (next === signature) return false;
    signature = next;
    apply(labels);
    return true;
  };
}
