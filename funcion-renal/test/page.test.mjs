import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");
const scene = readFileSync(new URL("src/scene.js", dir), "utf8");
const markup = html.slice(0, html.indexOf('<script type="module">'));
const all = (s, re) => [...s.matchAll(re)].map((m) => m[1]);

test("page is offline, with a flat fallback and a pause button", () => {
  assert.doesNotMatch(markup, /\b(?:src|href)="https?:|@import|url\(http/);
  assert.match(markup, /<template data-fallback>[\s\S]*v3-fallback-svg/);
  assert.match(markup, /data-pause\b/);
  for (const s of markup.match(/<svg\b[^>]*kd-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
});

test("every language carries every key", () => {
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of Object.keys(TEXT)) {
    assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
    for (const [k, v] of Object.entries(TEXT[lang])) assert.ok(v, `${lang}.${k}`);
  }
  for (const k of all(markup, /data-t="(\w+)"/g)) assert.ok(TEXT.en[k], k);
});

test("every step has copy and a flow, every view exists, every part has a name and a why", () => {
  const steps = all(markup, /data-step-btn="(\w+)"/g);
  assert.deepEqual(steps, ["blood", "filter", "back", "urine"]);
  for (const s of steps) {
    assert.ok(TEXT.en["copy_" + s]);
    assert.match(scene, new RegExp(`\\n    ${s}: \\[`), `flow ${s}`);
  }
  const views = scene.slice(scene.indexOf("  views: {"), scene.indexOf("  colors: {"));
  for (const name of [...all(markup, /data-view="(\w+)"/g), ...all(scene.match(/const STEPS = \{.*/)[0], /: "(\w+)"/g)]) assert.match(views, new RegExp(`\\b${name}: \\{`));
  const parts = ["cutKidney", "artery", "vein", "ureter", "bladder", "capsule", "filterVessels", "smallVessel", "tubule", "stand"];
  for (const p of parts) assert.ok(scene.includes(`"${p}"`) && TEXT.en[p] && TEXT.en[p + "Why"], p);
});
