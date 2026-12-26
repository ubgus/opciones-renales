# How kidneys change in kidney failure: isometric version

Patient-education page. One slider takes both figures from a healthy kidney to
an end-stage kidney. It uses the anatomy skill's isometric kit (vendored in
`kit/`, MIT). The page is self-contained and offline, about 470 kB, with EN/ES
copy and screen-reader descriptions that follow the slider.

## Figures

**Fig 1: a whole kidney and a cut half on a display stand.**
- The whole kidney stands upright on a mounting rod as in the body: poles up and
  down, hilum turned towards the cut half. The artery and the vein (in front) leave
  the upper part of the hilum notch side by side, as short cut stubs heading
  inwards. The renal pelvis stays inside the kidney; only the slim ureter leaves
  the lower part of the notch and runs down. Nothing fans out from one point.
- Both kidneys are true bean shapes (`src/bean.mjs`): an ellipsoid with its poles
  bent towards a hilum notch. `meshSvg` paints the shape as small culled,
  depth-sorted quads. Each quad's fill is a `color-mix` of the material's lit and
  shade tokens, so live recolouring still works. The kit's turned bodies are round
  in section and read as an American football.
- The cut half is the back half of the same bean. It stands against an easel with
  its cut face to the reader; `sliceFace` uses the same bean outline. Its collecting
  system is drawn as one tree: the pelvis leaves the hilum and splits into an upper
  and a lower major calyx, with a funnel-shaped minor calyx cupping each papilla.
  The renal artery likewise splits into two branches before its interlobar
  arteries run up the columns. The face
  shows the cortex, pyramids, columns, arcuate and interlobar arteries, sinus fat,
  calyces and pelvis, with the hilum at the middle of the top edge.
- A steel ruler with centimetre ticks sits on the base, without numbers.
- Both kidneys shrink about the point where they rest. The 3D shapes are drawn
  once at healthy size and scaled on screen, which is exact for a uniform scale
  in this camera.
- As the slider moves, the page recolours the tissue and redraws the cut face.
  It also fades in the granular surface and the scars, and grows the cysts.

**Fig 2: a tissue block under the microscope.**
- Its cut face is redrawn live from the model.
- It shows glomeruli scarring into pale solid balls, tubules shrinking (a few
  dilated with casts), scar tissue spreading, fewer small vessels and some
  inflammatory cells.
- The small artery's wall thickens and its opening narrows.

**Controls**
- One slider (0–1) with the stage marks Healthy, Early, Advanced and End stage.
  It runs an idle back-and-forth tour until someone moves it.
- Play/Pause button. The page starts still, at the healthy kidney.
- "Show cysts" checkbox. Cysts only appear in the last stages.
- Reduced motion: no tour.
- The camera elevation is 20°.
- The layout never moves while the slider runs:
  - the readout has a fixed slot;
  - the four stage texts share one grid cell;
  - a check measured identical positions at every stage, in EN and ES, at 1440 px
    and 390 px.

## Decisions agreed with the user

- **Pattern:** the common one from high blood pressure and diabetes. Diabetic and
  polycystic exceptions are covered in a card, not drawn.
- **No numbers on screen:** no GFR numbers and no measured sizes. The readout
  gives the stage name and rough size wording only.

## Files

- `src/model.mjs`: the pure damage model, `damage(t)`, the stages and the tones.
- `src/art.mjs`: `sliceFace` and `tissueFace`. Both are self-contained so the
  page can inline them with `toString()`.
- `src/specimens.mjs`: the two figures.
- `src/text.mjs`: EN/ES copy.
- `src/iso.mjs`, `src/shared.mjs`, `src/materials.mjs`, `src/animation.mjs`:
  from `kidney-transplant-iso`. `kidney()` gained an `extra` option, and the
  `block` material was added.
- `build.mjs`: writes `index.html`. `node --test` runs 11 tests.

## Checks

```
node build.mjs && node --test
node shots/audit.mjs
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/page.json --width 1440 --height 1300
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/mobile.json --width 390 --height 1200
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/zoom.json --width 1440 --height 1300
```

Browser checks run only through `tools/sandbox.sh`, because Chromium runs with
`--no-sandbox`.

## Known residuals

- **Audit not at zero.** The cut vessel stubs are reported as loose ends, and
  the renal pelvis starts at the kidney surface. The thin ruler slab is reported
  as a "cover" item.
- **Line ends not checked.** The line-end checker was not run.
- **Ruler hard to see.** It reads faintly against the base.
- **Strokes scale too.** Kidney outlines get slightly thinner as the kidney shrinks.
- **No review yet** by a clinician or a designer.
