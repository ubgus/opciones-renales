# Peritoneal dialysis: inside the abdomen in 3D

A 3D version of Fig 2a in `../dialisis-peritoneal` ("inside the abdomen"),
built on `../three/viewer.js`, like `../trasplante-3d`.
`../dialisis-peritoneal` is not changed, and the hub does not link to this page.

## What it shows

- A slice of the trunk, from the pelvic floor to the lower ribs, on a display
  stand. The front of the belly wall is cut away.
- The wall has four layers: skin, fat, muscle and peritoneum. Its cut edge on
  the person's right runs through the catheter's tunnel, so the exit site, the
  two cuffs (one in the fat, one in the muscle) and the catheter entering the
  cavity all show.
- Inside: the colon frame (with haustra), small-bowel loops, the spine bulging
  forward, and the catheter running down to a coiled tip in the pelvis. The
  bladder sits under a fold of the lining, outside the fluid.
- Outside: the transfer set and its cap; in Fill, a line from a fresh bag hung
  above the abdomen's fluid level; in Drain, a line to a bag beside the stand.
- See-through dialysis fluid fills the space round the bowel, with a rounded
  front and an uneven top.
- Stages (Drain, Fill, Dwell) use `../dialisis-peritoneal/src/model.mjs`. The
  fluid level follows the model. Dots run inwards on Fill and outwards on
  Drain, in the flat page's fresh and used colours.
- Dwell shows the exchange: waste and water drops leave the vessels in the
  lining and stay in the fluid, which turns amber. It plays for 9 s
  (`DWELL_S`, a drawing time, not a clinical one) and then nothing is drawn.
  The bowel is see-through in Dwell so the lining behind it shows.
- Guided tour: exit site, cuffs, catheter tip, fluid, lining (`TOUR` in
  `src/scene.js`). Each step sets the stage and the view and outlines the part.
- Views: Start, Front, Catheter tunnel (a close-up), From above.
- With reduced motion, each stage is a still, part-way through
  (`STATIC_PROGRESS`), as on the flat page.
- Tap a part to see its name and one line on why it matters (`<part>Why` in
  `src/text.mjs`), in ES, VA and EN.
- Four common questions under the cards, as native `<details>`. They also work
  without WebGL.
- Without WebGL, the flat Fig 2a is shown instead.

## Copy

The shared copy (stage names, legend, caption, two cards, note) comes from
`../dialisis-peritoneal/src/text.mjs`. These are new: the stage copy (the
flat page's copy mentions a Y junction that this figure does not show), two
cards about the catheter and the cuffs, the part names and their why-lines, the
tour, and the four questions with their answers.

All of the new copy is a draft. **The care team should choose the questions and
approve the answers before patients see them**, above all the advice on when to
call (cloudy fluid, belly pain, fever, hard to breathe). The Valencian also
needs native-speaker review.

## Simplified on purpose

- The trunk is an upright extruded outline. There are no pelvic bones and no
  mesentery.
- The fluid still has a top level. Real dialysate spreads through the whole
  space and moves with posture.
- The drops cross only at the back wall. In reality the lining also covers the
  bowel, and exchange happens there too. Glucose passing into the blood is left
  to the flat page's close-up.
- One bag shows at a time and there is no Y junction or clamp.
- The exit site faces down and out, on the person's right. Its side and
  position vary from person to person.

## Build and check

```sh
(cd ../three && npm install)
node build.mjs     # writes index.html (~770 kB)
node --test        # 9 tests
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/tour.json --width 1200 --height 2400 --reduced
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/fallback.json --width 1440 --height 1500 --no-webgl
```

Use `--reduced` for drives: SwiftShader is too slow for drags while the dots move.
