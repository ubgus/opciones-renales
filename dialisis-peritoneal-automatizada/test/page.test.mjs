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

test("figures, fittings and controls are present", () => {
  assert.equal(count(/<svg\b[^>]*class="[^"]*apd-svg/g), 3, "main, abdomen, membrane");
  assert.equal(count(/data-scene="(night|morning)"/g), 2);
  assert.equal(count(/data-bag="/g), 2, "fresh and drain bags at night only");
  assert.equal(count(/data-fill="chamber"/g), 2);
  assert.equal(count(/data-fill="abdomen"/g), 1);
  for (const line of ["patient", "fresh", "drain"]) {
    assert.equal(count(new RegExp(`data-line="${line}"`, "g")), 1);
    assert.equal(count(new RegExp(`data-flow="${line}"`, "g")), 1);
  }
  assert.equal(count(/class="apd-mem-particle/g), 25);
  const svgs = markup.slice(markup.indexOf("<svg"));
  for (const icon of ["fill", "dwell", "drain"]) assert.equal((svgs.match(new RegExp(`data-machine-icon="${icon}"`, "g")) || []).length, 1);
  for (const b of ["night", "morning"]) assert.match(markup, new RegExp(`data-mode-btn="${b}"`));
  for (const b of ["withFluid", "withoutFluid"]) assert.match(markup, new RegExp(`data-morning-btn="${b}"`));
});

test("no words in the drawings, every language shipped with every key", () => {
  for (const s of markup.match(/<svg\b[^>]*apd-svg[\s\S]*?<\/svg>/g)) assert.doesNotMatch(s, /<text\b/);
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of ["es", "va"]) assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
});

test("page script keeps the kit's closing script tag escaped", () => {
  const body = html.slice(html.indexOf('<script type="module">') + 22, html.lastIndexOf("</script>"));
  assert.doesNotMatch(body, /<\/script/i);
});
