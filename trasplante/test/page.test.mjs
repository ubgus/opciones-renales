import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";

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

test("figures and controls are present", () => {
  assert.equal(count(/<svg\b[^>]*class="[^"]*kt-svg/g), 1, "the close-up; the overview lives in ../trasplante-3d");
  assert.equal(count(/class="cu-scene" data-step=/g), 5);
  assert.equal(count(/data-step-btn="/g), 5);
  assert.equal(count(/data-back\b/g), 1);
  assert.equal(count(/data-next\b/g), 1);
});

test("ids are unique", () => {
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test("no words in the drawings; every language carries every key", () => {
  for (const s of markup.match(/<svg\b[^>]*kt-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
});

test("every step has copy and a drawing description in every language", () => {
  for (const lang of Object.keys(TEXT)) for (const s of ["Place", "Vein", "Artery", "Flow", "Ureter"]) {
    assert.ok(TEXT[lang]["copy" + s], `${lang} copy${s}`);
    assert.ok(TEXT[lang]["label" + s], `${lang} label${s}`);
  }
});
