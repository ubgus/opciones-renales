# Kidney transplant in 3D: where the new kidney sits

The transplant page the hub links to (since 26 December 2026; it began as a
three.js pilot). It links to `../trasplante`, the optional page with the
operation step by step.

## What it does

- The same anatomy as the isometric Fig 1. `src/data.mjs` imports the
  vessel routes, kidney placement and bladder from `../trasplante/src/overview.mjs`.
  The muscles, pelvis and ribs on the back wall are that figure's own SVG,
  used as a texture.
- Drag to turn (orbit), wheel or pinch to zoom, no panning. Four preset views:
  Start, Front, Right side, From above.
- Tap or click a part to see its name and one line on what it does. Both appear under the canvas, so there
  are still no words in the drawing.
- Flow dots for the artery, the vein and urine. They stop when the reader
  pauses them, when the page is hidden or off screen, and when the reader asks
  for reduced motion.
- Keyboard on the canvas: arrow keys turn, `+` and `−` zoom, `0` returns to
  the start view, `P` pauses.
- Toon shading with four tones, in the anatomy kit's colours.
- Fallback: without WebGL, or if the context is lost, the isometric Fig 1 is
  shown in place of the canvas with a one-line note.
- ES, VA and EN copy. The shared text comes from `../trasplante/src/text.mjs`.
  The new strings (views, part names) are a draft, and the Valencian needs
  native-speaker review.

## Orientation

three.js is right-handed. Seen from the front, the person's right side is on
the viewer's left, as when facing a real person. The new kidney and the vena
cava therefore show on the viewer's left from the front.

The isometric kit's projection is mirrored, so the page flips the flat fallback
with CSS (`scaleX(-1)`) to match. The wall texture is not flipped.

## Size

`index.html` is about 1 MB, or about 290 kB gzipped. Of that, about 600 kB is
the three.js bundle, minified (tree-shaking removes little), and about 285 kB
is the fallback SVG.

## Build and check

```sh
(cd ../three && npm install)   # three, esbuild: build time only
node build.mjs                 # writes index.html
node --test        # 5 tests
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/interact.json --width 1440 --height 1400 --reduced
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/fallback.json --width 1440 --height 1400 --no-webgl
```

Headless Chromium renders WebGL with SwiftShader (software), which is slow. Use
`--reduced` for drives with drags or clicks: with the flow animating, a drag
times out.

## Files

- `src/data.mjs`: scene data computed from `../trasplante` at build time.
- `src/scene.js`: the model's geometry, copy and fallback. Camera, controls,
  picking, flow dots and the render loop come from `../three/viewer.js`.
- `src/text.mjs`: copy.
- `build.mjs`: bundles `scene.js` (`../three/bundle.mjs`) and writes the page;
  shared page CSS is in `../three/page.mjs`.
- `test/page.test.mjs`: offline, structure, copy and data checks.

## Open

- Native-speaker review of the Valencian text, and clinical review.
- Not tested on real phones. Things to check: one-finger turning (a
  horizontal drag turns the model, a vertical drag scrolls the page), frame
  rate and memory on low-end devices.
- The why-lines are drafts for the care team to approve.
