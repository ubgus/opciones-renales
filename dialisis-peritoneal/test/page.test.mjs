import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");
// markup only: the inlined kit's own source mentions <svg> and <script> in strings
const markup = html.slice(0, html.indexOf('<script type="module">'));
const count = (re) => (markup.match(re) || []).length;

test("page is offline and self-contained", () => {
  assert.equal(count(/\b(?:src|href)="https?:/g), 0);
  assert.equal(count(/<script\b/g), 0, "no scripts before the page module");
  assert.ok(html.includes('<script type="module">'));
  assert.doesNotMatch(html, /@import|url\(http/);
});

test("figures and controls are present", () => {
  assert.equal(count(/<svg\b[^>]*class="[^"]*pd-svg/g), 3, "main, abdomen, membrane");
  assert.equal(count(/data-scene data-stage=/g), 3);
  assert.equal(count(/data-bag="/g), 4, "two bags in drain and fill");
  assert.equal(count(/data-fill="abdomen"/g), 1);
  assert.equal(count(/data-tube="(drain|fill)"/g), 2);
  assert.equal(count(/class="mem-particle/g), 25);
  for (const s of ["drain", "fill", "dwell"]) assert.match(html, new RegExp(`data-stage-btn="${s}"`));
  for (const k of ["all", "waste", "water", "glucose"]) assert.match(html, new RegExp(`data-closeup-btn="${k}"`));
});

test("no words in the drawings, every language shipped with every key", () => {
  const svgs = markup.match(/<svg[\s\S]*?<\/svg>/g);
  for (const s of svgs) assert.doesNotMatch(s, /<text\b/);
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
  assert.match(html, /"es":\{/);
  assert.match(html, /"va":\{/);
});

test("page script keeps the kit's closing script tag escaped", () => {
  const body = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf("</script>"));
  assert.doesNotMatch(body, /<\/script/i);
});
