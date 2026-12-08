# Automated peritoneal dialysis — isometric version

Isometric version of the overnight-cycler page, drawn from scratch with the
anatomy-skill kit. The flat version in `../../older-versions/automated-peritoneal-dialysis/` is
untouched. Page behaviour, text (EN / Spain Spanish), labels and the phase
model are copied from it.

## What the page shows

- **Fig 1 — bedroom on a display base.** The mannequin adult from the manual
  PD iso page, lying on their back on a pillow, legs under a draped blanket.
  A bed with headboard and footboard, a window (night sky or morning), a
  bedside table with a generic cycler (screen with fill / dwell / drain icons,
  a chamber window whose level follows the model), the fresh bag on a wall
  shelf and a large drain bag on a floor tray. One patient line runs from a
  hub on the mattress edge over the footboard to the cycler; separate fresh
  and drain lines. Flow dots follow the model's direction.
- **Morning view.** Lines and bags removed, cycler idle, the transfer set
  capped and lying on the belly.
- **Fig 2 / 3 — abdomen and membrane specimens.** The same isometric
  specimens as the manual PD iso page (`src/specimens.mjs`, shared copy); the
  abdomen level shows the morning with / without daytime fluid choice.

## Build and check

```sh
node build.mjs              # writes index.html (~660 kB, ~16 s)
node --test test/*.test.mjs # model, labels, scene and page tests
node shots/audit.mjs        # kit geometry audit summary per view
```

Browser captures only through `tools/sandbox.sh` (Chromium runs `--no-sandbox`).

## Shared with `../peritoneal-dialysis-iso/`

`kit/`, `src/iso.mjs`, `src/person.mjs`, `src/materials.mjs`, `src/bags.mjs`
and `src/specimens.mjs` are identical copies; keep them in sync.

## Known limits

- The main scene has no abdominal window any more; the abdomen specimen below
  it carries the fluid level. The accessible labels were updated to say so.
- Audit: mannequin joints are sunk by design (interlocked depth pairs); one
  residual 0.2-unit contact where the patient line meets the cycler port and
  one close pass at the dressing. Line-end checker not run.
- Clinical review and designer review still pending.
