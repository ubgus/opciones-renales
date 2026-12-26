# Kidney transplant (recipient): the operation, step by step

Since 26 December 2026 this is the optional detail page, reached from
`../trasplante-3d`. It shows only Fig 2. Fig 1 (`src/overview.mjs`) is no longer on
the page, but its data and SVG still feed `../trasplante-3d`.

Patient-education page showing where a transplanted kidney sits and how it is
joined to the iliac artery, the iliac vein and the bladder. Built with the
anatomy skill's isometric kit (vendored in `kit/`, MIT). The page is
self-contained and offline. It has EN/ES copy and screen-reader descriptions
for every step.

## Figures

- **Fig 1, where the new kidney sits.** A teaching model of the back half of
  the trunk on a display stand, with the front of the body and the bowel
  removed. It shows:
  - the posterior wall's muscles, pelvis and ribs, drawn in the wall's own plane;
  - the lumbar spine, aorta and cava, and the common, external and internal
    iliac vessels;
  - the person's own kidneys, small and pale, high at the back, with their ureters;
  - the bladder;
  - the new kidney in the right iliac fossa, joined end-to-side to the external
    iliac artery and vein, with its ureter running to the bladder.

  Flow dots show blood in, blood out and urine.
- **Fig 2, three connections step by step.** A close-up model on a display
  stand. The external iliac artery lies in front of the vein, the kidney rests
  on a pedestal, and the bladder is cut open. There are five steps:
  1. kidney placed;
  2. vein joined (iliac vein clamped);
  3. artery joined (both vessels clamped);
  4. clamps off (the kidney turns from pale to pink, and blood flows through it);
  5. ureter joined through a tunnel in the bladder wall over a double-J stent,
     with urine dripping in.

  Each step is a separate settled render; the steps crossfade into each other.

Vein before artery follows the usual operation order. Decisions agreed with the
user: right side, own kidneys shown, stent shown, general (any donor) wording,
no third "after the operation" figure.

## Left and right

The kit's projection is mirrored, so `build.mjs` flips the figure with CSS
(`scaleX(-1)`): the person's right is on the viewer's left. Geometry in `src/` is
unflipped; "left" and "right" in the copy describe what the reader sees.

## Files

- `src/model.mjs`: the pure step model (joins, clamps, flows).
- `src/overview.mjs`: Fig 1.
- `src/closeup.mjs`: Fig 2.
- `src/shared.mjs`: the stand, the kidney with its renal pelvis, and the 2D helpers.
- `src/iso.mjs`, `src/materials.mjs`, `src/animation.mjs`: copied from
  `peritoneal-dialysis-iso`. `materials.mjs` adds the transplant materials.
- `src/text.mjs`: EN/ES copy.
- `build.mjs`: writes `index.html`.
- `test/`: model, scene and page tests (`node --test`, 17 pass).
- `shots/`: preview and audit scripts, and drive action files.

## Build and check

```
node build.mjs
node --test
node shots/audit.mjs            # geometry audit summary; -v for details
```

Browser captures only through the sandbox, because Chromium runs with `--no-sandbox`:

```
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/page.json --width 1440 --height 1300
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/mobile.json --width 390 --height 1200
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/zoom.json --width 1440 --height 1300
```

## Known residuals

- **Audit not at zero.** What remains:
  - branch points where one vessel ends on the side of another (iliac branches,
    renal vessels, the graft joins);
  - tubes and the renal pelvis starting at the kidney surface;
  - vessels resting tangent on their cradles;
  - clamp jaws hugging the gapped vessel;
  - the "loose" or "terminal" ends, which are vessels cut where the model ends
    (aorta, cava, iliac vessels at the groin) and the loose stubs before a join.

  No tube passes through a solid. The line-end checker was not run.
- **No drawn incision.** The front skin is removed in Fig 1, so the scar is not
  drawn. The caption says where the cut is made.
- **Page size** is about 1.1 MB, mostly the five close-up scenes.
- Not yet reviewed by a clinician or a designer.
