import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");
const markup = html.slice(0, html.indexOf('<script type="module">'));
const script = readFileSync(new URL("src/scene.js", dir), "utf8");
const count = (re) => (markup.match(re) || []).length;

test("page is offline and self-contained", () => {
  assert.equal(count(/\b(?:src|href)="https?:/g), 0);
  assert.equal(count(/<script\b/g), 0);
  assert.doesNotMatch(html, /@import|url\(http|import\s*\(\s*["']http/);
  assert.equal((html.match(/<script\b/g) || []).length, 1, "one inline script");
});

test("canvas, stage and view buttons, and the flat fallback are present", () => {
  assert.equal(count(/<canvas\b[^>]*data-canvas/g), 1);
  assert.equal(count(/data-stage-btn="/g), 3);
  assert.equal(count(/data-view="/g), 4);
  assert.equal(count(/data-replay\b/g), 1);
  assert.equal(count(/<details>/g), 4);
  assert.equal(count(/<template data-fallback>/g), 1);
  assert.equal(count(/<svg\b[^>]*v3-fallback-svg/g), 1);
});

test("no words in the fallback drawing", () => {
  for (const s of markup.match(/<svg\b[^>]*pd-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
});

test("every view a button or tour step asks for exists", () => {
  const views = script.slice(script.indexOf("  views: {"), script.indexOf("  colors: {"));
  const asked = [...markup.matchAll(/data-view="(\w+)"/g), ...script.matchAll(/view: "(\w+)"/g)].map((m) => m[1]);
  for (const name of asked) assert.match(views, new RegExp(`\\b${name}: \\{`));
});

test("every language carries every key, and every part has a name", () => {
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
  for (const lang of Object.keys(TEXT)) for (const [k, v] of Object.entries(TEXT[lang])) assert.ok(v, `${lang}.${k}`);
  const parts = new Set([...script.matchAll(/(?:add\([^;]*?|tube\([^;]*?), "(\w+)"\)/g)].map((m) => m[1]));
  parts.delete("base");
  for (const p of [...script.matchAll(/part: "(\w+)"/g)].map((m) => m[1])) parts.add(p);
  assert.ok(parts.size >= 10, [...parts].join());
  for (const p of ["vessels", "freshBag", "drainBag", "bagLine", "waste", "water", "fluid"]) parts.add(p);
  for (const p of parts) for (const lang of Object.keys(TEXT)) assert.ok(TEXT[lang][p] && TEXT[lang][p + "Why"], `${lang}.${p}`);
});
