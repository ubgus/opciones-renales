import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";
import { sceneData } from "../src/data.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");
const markup = html.slice(0, html.indexOf('<script type="module">'));
const D = sceneData();
const count = (re) => (markup.match(re) || []).length;

test("page is offline and self-contained", () => {
  assert.equal(count(/\b(?:src|href)="https?:/g), 0);
  assert.equal(count(/<script\b/g), 0);
  assert.doesNotMatch(html, /@import|url\(http|import\s*\(\s*["']http/);
  assert.equal((html.match(/<script\b/g) || []).length, 1, "one inline script");
});

test("canvas, view buttons and the flat fallback are present", () => {
  assert.equal(count(/<canvas\b[^>]*data-canvas/g), 1);
  assert.equal(count(/data-view="/g), 4);
  assert.equal(count(/<template data-fallback>/g), 1);
  assert.equal(count(/<svg\b[^>]*v3-fallback-svg/g), 1);
});

test("no words in the drawings", () => {
  for (const s of markup.match(/<svg\b[^>]*kt-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
  assert.doesNotMatch(D.wall.svg, /<text\b/);
});

test("every language carries every key, and every part has a name", () => {
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
  for (const lang of Object.keys(TEXT)) for (const [k, v] of Object.entries(TEXT[lang])) assert.ok(v, `${lang}.${k}`);
  const d = D;
  const parts = new Set([...d.tubes.map((t) => t.part), ...d.kidneys.map((k) => k.part), "wall", "spine", "bladder", "stand", "graftUreter", "ownUreter"]);
  for (const p of parts) assert.ok(TEXT.en[p] && TEXT.en[p + "Why"], `part ${p}`);
});

test("scene data matches Fig 1: graft on the right, joined to the right iliac vessels", () => {
  const d = D;
  const graft = d.kidneys.find((k) => k.part === "newKidney");
  assert.ok(graft.c[0] > 10, "new kidney on the person's right (x > 0)");
  assert.equal(d.kidneys.filter((k) => k.part === "ownKidney").length, 2);
  for (const t of d.tubes) for (const p of t.pts) assert.ok(p.every(Number.isFinite), t.name);
  for (const f of d.flows) for (const [name] of f.legs) assert.ok(d.tubes.some((t) => t.name === name), name);
});
