import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";
import { sliceFace, tissueFace } from "../src/art.mjs";
import { damage } from "../src/model.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");
const markup = html.slice(0, html.indexOf('<script type="module">'));
const count = (re) => (markup.match(re) || []).length;

test("page is offline and self-contained", () => {
  assert.equal(count(/\b(?:src|href)="https?:/g), 0);
  assert.equal(count(/<script\b/g), 0);
  assert.doesNotMatch(html, /@import|url\(http/);
});

test("controls: one slider with four stage marks, play button, cyst checkbox", () => {
  assert.equal(count(/type="range"/g), 1);
  assert.equal(count(/<button[^>]*data-mark="/g), 4);
  assert.equal(count(/data-play[\s>]/g), 1);
  assert.equal(count(/type="checkbox"[^>]*data-cysts/g), 1);
  assert.equal(count(/<svg\b[^>]*class="[^"]*kd-svg/g), 2);
  assert.equal(count(/class="m-kid kd-morph"/g), 2);
});

test("no GFR numbers or measured sizes in the copy", () => {
  for (const lang of Object.keys(TEXT)) for (const [k, v] of Object.entries(TEXT[lang])) {
    assert.doesNotMatch(v, /GFR|FG|ml\/min/i, `${lang}.${k}`);
    assert.doesNotMatch(v, /\d\s?(cm|mm)\b/, `${lang}.${k}`);
  }
});

test("every language carries every key; no words in the drawings", () => {
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
  for (const s of markup.match(/<svg\b[^>]*kd-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
});

test("face art: cysts follow the checkbox and the stage", () => {
  const late = damage(1);
  assert.match(sliceFace(late, { cysts: true }), /#e7f0ef/);
  assert.doesNotMatch(sliceFace(late, { cysts: false }), /#e7f0ef/);
  assert.doesNotMatch(sliceFace(damage(0.3), { cysts: true }), /#e7f0ef/);
  assert.ok(tissueFace(late).length > 1000);
});
