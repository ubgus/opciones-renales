import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { TEXT } from "../src/text.mjs";
import { machine, WIDTH, HEIGHT } from "../src/machine.mjs";

const dir = new URL("..", import.meta.url);
execFileSync(process.execPath, ["build.mjs"], { cwd: dir });
const html = readFileSync(new URL("index.html", dir), "utf8");

test("page is offline", () => {
  assert.doesNotMatch(html, /\b(?:src|href)="https?:|@import|url\(http/);
});

test("every language carries every key", () => {
  assert.deepEqual(Object.keys(TEXT).sort(), ["en", "es", "va"]);
  for (const lang of Object.keys(TEXT)) {
    assert.deepEqual(Object.keys(TEXT[lang]).sort(), Object.keys(TEXT.en).sort(), lang);
    for (const [k, v] of Object.entries(TEXT[lang])) assert.ok(v, `${lang}.${k}`);
  }
});

test("tour: every stop has copy and lies inside the drawing, in blood order", () => {
  assert.deepEqual(Object.keys(machine.stops), ["access", "pump", "filter", "air", "back"]);
  for (const [name, [x, y, w, h]] of Object.entries(machine.stops)) {
    assert.ok(TEXT.en["tour_" + name], name);
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= WIDTH && y + h <= HEIGHT, `${name} ${[x, y, w, h]}`);
  }
});

test("motion can be paused", () => assert.match(html, /<button[^>]*data-pause/));
