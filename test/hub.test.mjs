// Landing page: every text exists in the three languages, every link, anchor
// and image resolves.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const I18N = new Function(html.match(/const I18N = \{[\s\S]*?\n\};/)[0] + "return I18N;")();
const all = (re) => [...html.matchAll(re)].map((m) => m[1]);

test("texts", () => {
  for (const k of all(/data-i18n="([^"]+)"/g)) for (const l of ["es", "va", "en"]) assert.ok(I18N[k]?.[l], `${k}.${l}`);
});

test("links and images", () => {
  for (const f of all(/(?:href|src)="([^"#:]+)"/g)) assert.ok(existsSync(new URL(f, root)), f);
  for (const id of all(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
});
