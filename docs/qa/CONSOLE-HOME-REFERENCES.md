# Console Home Reference Comparison

Every console home of Console TV has a stored reference image at a fixed
viewport, and every change to the console pages is compared against it so drift
is reported as a score and a diff image instead of being argued about.

## What is stored

- `tests/console-home/references/<console-id>.png` — 53 references, one per
  console in `apps/web/console-catalog/catalog.json`, captured from this
  project's own Console TV page (`/console-tv.html`) in Chromium. They are
  original captures of this project, never screenshots of console firmware.
- `tests/console-home/references/manifest.json` — schema, fixed viewport
  (1280x800), device scale factor 1, fixed clock (2026-01-15T12:00:00Z),
  locale `en-US`, time zone `UTC`, the capture commit and each image's
  sha256, byte size and console view.

The capture pins everything that could make two runs differ: the clock and
`Date`, locale and time zone, fresh `localStorage` per console, reduced
motion, no hover, no scrollbars, no intro film and no external network (the
Google font falls back to the same system font). Every capture is the console's
own home screen inside Console TV (view `os`), including an honest empty home
for a console the Archive holds no games for.

## How the comparison works

`tests/console-home/compare.js` compares two RGBA images of the fixed viewport
and classifies every pixel into one of two groups:

- **layout difference** — the edge map changed: an element moved, appeared,
  disappeared or was resized. The edge map is computed on each image's own
  contrast-normalised luminance, so an overall brightness or palette shift keeps
  the same edges while a moved element changes them.
- **colour-only difference** — the edge map is the same and the pixel colour
  changed beyond `pixelDelta` (a palette, tint or contrast change).

Scores reported per console: `difference_score` (all changed pixels),
`layout_score` and `color_score`, each as a percent of the viewport. The diff
image marks unchanged pixels dim grey, colour-only pixels amber and layout
pixels magenta. Thresholds are in `tests/console-home/config.json`
(`layoutRatio` 0.002, `colorRatio` 0.01, `pixelDelta` 12, `edgeDelta` 32).

## Commands and CI

- `node tests/console-home/run.js --check-references` — every console has a
  reference whose sha256 matches the manifest.
- `node tests/console-home/run.js --compare` — captures every console home,
  writes `tests/console-home/report/report.json`, `report.md` and
  `report/diffs/<console-id>.diff.png` for every console that differs, and
  fails on layout drift, colour-only drift above its threshold, size mismatch,
  missing or altered reference, or a failed capture.
- `node tests/console-home/run.js --update` — recaptures every reference and
  writes the manifest.
- `node --test tests/console-home-compare.test.mjs` — the comparison logic on
  synthetic images (palette-only change is colour drift with zero layout
  difference; a moved element is layout drift; size mismatch is separate).

`.github/workflows/console-home-references.yml` runs on every change to
`apps/web`, the console home tests or `scripts/serve-web.mjs`. When the
references are missing (or `workflow_dispatch` asks for `update_references`),
it captures them, commits them to the branch and then compares the homes
against them in the same run. It never deploys and never merges.

## Verification evidence

- Branch `feat/console-home-references`, code commit `6d2e2c5`, references
  commit `5f02b34`, workflow run
  `https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50658010037`,
  job `156314256733` passed (2m 58s):
  - the comparison logic tests passed;
  - 53 of 53 console homes captured into references (all 53 in view `os`);
  - the references were committed back to the branch (`5f02b34`);
  - the comparison then captured all 53 homes again: **53 matched, 0
    colour-only drift, 0 layout drift, 0 size mismatch, 0 missing reference,
    0 capture failed**;
  - the report artifact `console-home-references` (id 17378908026) was kept.
- The branch was merged into `main` as `5f02b34` (fast-forward).
