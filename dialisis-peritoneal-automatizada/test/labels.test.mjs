import test from "node:test";
import assert from "node:assert/strict";
import { TEXT } from "../src/text.mjs";
import { createState, setMode, setMorningFluid, setPhase } from "../src/model.mjs";
import { copyKeyFor, labelsFor, createLabelSync } from "../src/labels.mjs";

const labelsEn = (state) => labelsFor(TEXT, "en", state);
const labelsEs = (state) => labelsFor(TEXT, "es", state);

test("copy key follows mode, phase and morning choice", () => {
  const night = createState();
  assert.equal(copyKeyFor(night), "copyInitialDrain");
  assert.equal(copyKeyFor(setPhase(night, "fill")), "copyFill");
  assert.equal(copyKeyFor(setPhase(night, "dwell")), "copyDwell");
  assert.equal(copyKeyFor(setPhase(night, "drain")), "copyDrain");
  assert.equal(copyKeyFor({ ...night, phase: "reset" }), "copyReset");
  assert.equal(copyKeyFor(setMode(night, "morning")), "copyMorningWith");
  assert.equal(copyKeyFor(setMorningFluid(setMode(night, "morning"), "withoutFluid")), "copyMorningWithout");
});

test("night labels track the phase and use the right main description", () => {
  const night = createState();
  const fill = labelsEn(setPhase(night, "fill"));
  assert.equal(fill.copy, TEXT.en.copyFill);
  assert.ok(fill.main.startsWith(TEXT.en.labelMainNight));
  assert.ok(fill.main.endsWith(TEXT.en.copyFill));
  assert.equal(fill.stage, TEXT.en.labelMainNight + " " + TEXT.en.copyFill);
  const drain = labelsEn(setPhase(night, "drain"));
  assert.equal(drain.copy, TEXT.en.copyDrain);
  assert.notEqual(drain.stage, fill.stage);
  assert.notEqual(drain.main, fill.main);
  assert.equal(labelsEn({ ...night, phase: "reset" }).copy, TEXT.en.copyReset);
});

test("morning labels localise both daytime-fluid descriptions", () => {
  const base = setMode(createState(), "morning");
  for (const [choice, key] of [["withFluid", "copyMorningWith"], ["withoutFluid", "copyMorningWithout"]]) {
    const state = setMorningFluid(base, choice);
    for (const [lang, text] of [["en", TEXT.en], ["es", TEXT.es]]) {
      const labels = labelsFor(TEXT, lang, state);
      assert.equal(labels.copy, text[key]);
      assert.ok(labels.main.startsWith(text.labelMainMorning));
      assert.ok(labels.main.includes(text[key]));
      assert.equal(labels.stage, text.labelMainMorning + " " + text[key]);
      assert.equal(labels.lang, lang);
    }
  }
  assert.notEqual(labelsEs(setMorningFluid(base, "withFluid")).stage, labelsEs(setMorningFluid(base, "withoutFluid")).stage);
});

test("label sync applies once per real change and ignores identical frames", () => {
  const applied = [];
  const sync = createLabelSync((labels) => applied.push(labels.stage));
  const fill = labelsEn(setPhase(createState(), "fill"));
  assert.equal(sync(fill), true);
  assert.equal(sync({ ...fill }), false, "unchanged frame does not rewrite attributes");
  assert.equal(sync(labelsEn(setPhase(createState(), "drain"))), true);
  assert.equal(sync(labelsFor(TEXT, "es", setPhase(createState(), "drain"))), true);
  assert.equal(applied.length, 3);
  assert.ok(applied[1].includes(TEXT.en.copyDrain));
  assert.ok(applied[2].includes(TEXT.es.copyDrain));
});
