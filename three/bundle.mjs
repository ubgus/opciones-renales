// Bundles a page's browser script with three.js for an offline, single-file page.
// Lives here so esbuild and three resolve from this folder's node_modules.
import { build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

export async function bundle(entry) {
  const out = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    write: false,
    legalComments: "eof",
    nodePaths: [join(HERE, "node_modules")],
  });
  // safe to inline in a <script> element
  return out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
}
