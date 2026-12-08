# Peritoneal dialysis at home — isometric version

Second, isometric version of the manual (twin-bag) PD page, drawn from scratch
with the anatomy-skill kit. The flat version in `../../older-versions/peritoneal-dialysis/` is
untouched. Page behaviour, text (EN / Spain Spanish) and the stage model are
copied from it; every drawing is new.

## What the page shows

- **Fig 1 — room on a display base.** A wooden-mannequin adult on a chair, an
  IV pole with the fresh bag on its hook, a low stool with the drain bag, a Y
  connector and the three lines. Drain and Fill clamp the inactive branch;
  bag levels follow the model each frame. Dwell: the same adult walking, the
  capped transfer set in a small waist pouch, no bags or lines.
- **Fig 2a — abdomen specimen.** A trunk slice on a cradle stand. The cut face
  shows skin, fat, muscle, the peritoneum, colon and small-bowel loops,
  pelvic bones, the catheter with its cuff and pelvic coil; dialysate fills
  behind the bowel. A capped transfer set leaves the right flank.
- **Fig 2b — membrane specimen.** A tissue block with a capillary lying on top
  (red cells at its open end). The front face carries the moving waste, water
  and glucose particles; the side face repeats the layer bands.

## Build and check

```sh
node build.mjs              # writes index.html (~1.1 MB, ~14 s)
node --test test/*.test.mjs # model, scene geometry and page tests
node shots/audit.mjs        # kit geometry audit summary per stage
```

Browser captures only through the sandbox (Chromium runs `--no-sandbox`):

```sh
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/page.json --width 1440 --height 1300
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/mobile.json --width 390 --height 1200
```

## Files

- `kit/` — vendored anatomy kit (`iso-kit`, `lathe`, `tube`, `audit`, MIT licence).
- `src/iso.mjs` — builder: solids recorded for the audit, material classes,
  painter's keys settled from geometry (`A.settle`).
- `src/person.mjs` — mannequin: turned limbs with rims landing on joint balls;
  seated and walking poses in centimetres.
- `src/scene.mjs` — room, chair, pole, stool, bags, Y connector, clamps, lines.
- `src/specimens.mjs` — abdomen and membrane specimens; section art drawn in
  the cut face's plane so the page moves fluid and particles in face units.
- `src/materials.mjs` — colour token sets per material.
- `src/bags.mjs` — bag contents (fluid prism under film prism), used at build
  time and inlined into the page.
- `src/model.mjs`, `src/text.mjs`, `src/animation.mjs` — copied from the flat page.

## Known limits

- The kit audit is run but not at zero: the mannequin's joint balls are sunk
  into its limbs and pelvis by design, which the audit reports as interlocked
  depth pairs (about 20–28 per stage); the fresh-bag hook passes through its
  tab hole on purpose. Remaining clearances and terminals were fixed.
- The line-end checker (`scripts/lines.mjs`) has not been run.
- Page weight is about 1.1 MB because each stage carries its own sorted scene.
- Clinical review and designer review are still pending, as for the flat pages.
