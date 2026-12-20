# Console home reference comparison

Every console home of Console TV is captured in a real Chromium at a fixed
viewport (1280x800, device scale factor 1, UTC, `en-US`, a frozen clock at
2026-01-15T12:00:00Z, reduced motion, fresh localStorage, no intro film and no
external network) and compared pixel by pixel against its stored reference
image in `references/`.

- `references/<console-id>.png` — original captures of this project's own
  Console TV page (`/console-tv.html`), never screenshots of console firmware.
- `references/manifest.json` — schema, viewport, fixed clock, browser, commit
  and the sha256 of every reference image.
- `run.js --check-references` — checks that every console in
  `apps/web/console-catalog/catalog.json` has a stored reference image whose
  sha256 matches the manifest.
- `run.js --update` — captures every console home again and writes fresh
  references and manifest.
- `run.js --compare` — captures every console home, compares each capture with
  its reference, and writes `report/report.json`, `report/report.md` and
  `report/diffs/<console-id>.diff.png` for every console that differs.

Every difference is put in one of two groups so a palette change never reads
as a broken layout:

- **layout drift** — the edge map changed (a moved, resized, added or removed
  element). The edge map is built from each image's contrast-normalised
  luminance, so overall brightness changes do not move it.
- **colour-only drift** — the edge map is the same and the colours changed
  (a palette change, a tint or a contrast change).

The report gives the difference score (percent of changed pixels), the layout
score and the colour score separately, and the diff image marks unchanged
pixels dim grey, colour-only pixels amber and layout pixels magenta.

The check fails on layout drift, colour-only drift above its threshold, a size
mismatch, a missing or altered reference, or a failed capture. Updating the
reference images when a change is intended is `workflow_dispatch` on the
`console home reference comparison` workflow with `update_references=true`, or
`node tests/console-home/run.js --update` after `npm install` and
`npx playwright install chromium` in this folder.

Run `node --test tests/console-home-compare.test.mjs` for the comparison logic
(colour-only against layout drift on synthetic images; no browser needed).
