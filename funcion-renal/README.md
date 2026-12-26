# What your kidneys do

The first page of the hub: what healthy kidneys do, and what people may notice
when each job fails. Offline single page, three.js, ES / VA / EN.

## What it shows

- **3D model** on one stand. Left: a kidney cut in half, with artery, vein, ureter
  and bladder. Right: one filter, hugely magnified, with its tubule and the small
  vessel beside it. Two thin lines show where in the kidney the filter comes from.
- **Four steps**, each with its own view, flow dots and text: blood in, filter,
  take back, urine out. Pause button; keys `1`-`4`, `P`, `0`, arrows, `+`/`-`.
- **Six jobs**, each with what may be noticed when it fails.
- With reduced motion the dots are still arrows. Without WebGL the page shows the
  flat healthy kidney from `../dano-renal` and the four steps as a list.

## Simplified on purpose

Not to scale; one filter stands for a huge number. The loop of Henle, the
collecting duct and secretion into the tubule are not shown. The vessel after the
filter is mauve: filtered blood that has not yet reached the vein.

## Files

- `src/scene.js`: geometry, steps and flows. Viewer: `../three/`.
- `src/text.mjs`: all copy.
- `build.mjs`: the page. The cut face is `sliceFace(damage(0))` from `../dano-renal`.
- `test/page.test.mjs`: 3 tests.

## Build and check

```sh
(cd ../three && npm install)   # build time only
node build.mjs && node --test
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/look.json --width 1200 --height 2400 --reduced
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/fallback.json --width 1200 --height 1200 --no-webgl
```

## Open

- All copy is a draft: the care team must approve it, above all the symptoms.
- Valencian needs native-speaker review.
- Not tested on real phones or with a real screen reader.
