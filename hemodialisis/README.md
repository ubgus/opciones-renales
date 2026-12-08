# Hemodialysis machine — patient education page

Offline single page (`index.html`, light theme, EN/ES switch, no network).

- **Fig 1** — isometric monitor (anatomy kit): arterial patient connector (red cap) →
  peristaltic blood pump (rotor turns) → dialyzer (top in, bottom out, fibres seen
  through the clear shell) → venous chamber → air detector → venous connector (blue cap).
  Dialysate hoses: fresh in at the bottom, used out at the top (counter-current).
  The **HDF switch** fades in the post-dilution substitution line (port block →
  venous chamber, i.e. after the dialyzer), lights the screen mode tile, and shows the HDF card.
- **Fig 2** — flat cut of one fibre: blood right in the middle, dialysate left above
  and below, porous membrane walls. Buttons: Diffusion / Convection / Both.
  Small solutes cross by diffusion (more on the dirty, left side); water dashes and
  large molecules cross by convection; cells and proteins stay. HDF on ⇒ ~3× convection.
- Text cards under each figure; no words or numbers in the drawings.

## Build / check

```sh
node build.mjs                                   # writes index.html
tools/sandbox.sh /box/scripts/capture.mjs index.html --out shots/x.png --height 1400
tools/sandbox.sh /box/scripts/drive.mjs index.html --actions shots/a.json --height 1400
```

`tools/sandbox.sh` runs the anatomy skill's Chrome helpers inside bubblewrap
(no network, fake HOME, tmpfs /tmp, only this folder writable), because they
launch Chromium with `--no-sandbox`.

## Files

- `src/machine.mjs` — Fig 1 geometry, routes for the flow dots, paint order.
- `src/fibre.mjs` — Fig 2 static SVG.
- `src/text.mjs` — all copy, EN + ES (Spain).
- `build.mjs` — CSS, live script (dots, rotor, particles, language, HDF, modes), page.
- `vendor/` — anatomy kit modules (MIT).

## Handoff — state and what is left

Done and verified by screenshots in the sandbox: page builds, console clean,
EN/ES switch, HDF toggle, Fig 2 modes, desktop render.

Deliberately skipped for budget (do these next, in order):

1. **Geometry audit not wired.** Paint order is hand-keyed (`put(point, svg, bias)`;
   tubes get +30 so they sit over the panel, port couplings +40 so hoses plug in).
   Wire `vendor/audit.mjs` (`A.recorder`, `A.settle`, `A.auditOrExit`) like
   `../../older-versions/hemodialysis-explainer/src/scene.mjs` if you want `--audit`.
2. **Line-end check** (`/box/scripts/lines.mjs index.html`) not run yet.
3. **Phone (390 px)** and reduced-motion captures not reviewed yet.
4. **Detail pass at 4×**: panel is a bit plain below the chamber; the faint grey
   ring behind the used-fluid coupling should be checked; add pressure-free
   minor details only (screws, label plate) — no extra clinical parts (user asked
   for venous chamber + air detector only, no heparin pump, no pressure gauges,
   no concentrate jugs).
5. Reduced motion: Fig 2 pre-runs 8 s of simulation for one still frame; Fig 1
   dots stay at their start positions — consider static chevrons instead.
6. `designer-reviewer` review has not been run (required by AGENTS.md at the end).
7. Clinical wording should be reviewed by the user (nephrology context).

User decisions (do not change without asking): new folder, old
`../hemodialysis-explainer` kept; no patient arm (separate fistula/catheter
drawings later, which should plug into the two patient connectors); generic
no-brand monitor; HDF post-dilution only; no numbers anywhere; light theme only;
no printable handout; Spain Spanish.
