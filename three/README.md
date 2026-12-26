# Shared three.js code for the 3D explainers

Used by `../funcion-renal`, `../trasplante-3d` and `../dialisis-peritoneal-3d`. Nothing here is
served: each page bundles what it needs into its own offline `index.html`.

- `viewer.js`: the renderer, four-tone toon materials, an orthographic camera
  with preset views (0.4 s moves; a view may have its own `target`), orbit and keyboard controls, tap to name a
  part and outline it in teal, flow dots, and a render loop that runs only while something moves.
  Helpers: `tube`, `flowDots`, `v3`.
- `bundle.mjs`: esbuild, minified IIFE, resolving `three` from here.
- `page.mjs`: page CSS (`v3-` classes) shared by the pages.
- `page.js`: page code shared by the pages: copy in the chosen language
  (`[data-t]`, `[data-aria]`), the part name under the canvas (with its
  `<part>Why` line if the page has one), and the flat
  fallback.
- Pages import `three` themselves (`import * as THREE from "three"`). Do not
  re-export three's namespace from `viewer.js`: it stops tree-shaking (+170 kB).

```sh
npm install   # three, esbuild (build time only)
```

`node_modules/` is git-ignored.
