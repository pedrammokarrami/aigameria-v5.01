# Console Authenticity & AAA Visual Quality Benchmark

The benchmark for all 53 console homes of Console TV. It captures every home at
desktop 1280x800 and mobile 390x844, measures DOM/CSS/pixel/source evidence,
scores authenticity against a dossier per console and AAA visual quality on nine
criteria, compares each desktop home with the stored reference of
`tests/console-home/references` (read only, never modified), compares mobile
homes with their own baseline, measures similarity between consoles, and writes
the report, scores, comparison images and the top 10 improvement plans under
`docs/console-benchmark/`.

## Files

- `authenticity/dossiers.js` — one authenticity dossier per console: maker and
  generation, palette, menu structure, typography, icons, background, behaviour,
  console-specific features, signature keywords and patterns to avoid. The
  dossiers document known interface conventions of each generation; they are
  benchmark targets, never copies of firmware or its assets.
- `capture.js` — Playwright capture of every console home at both viewports with
  frozen clock, UTC, en-US, reduced motion, fresh localStorage, skipped intro
  film and blocked external network; collects computed styles, CSS rules,
  geometry, icon/font counts, layout signals and mobile overflow/tap-target
  metrics.
- `rubric.js` — pure scoring: authenticity 0–10 (palette 2, typography 2, layout
  2, icons 2, signature 2, minus up to 1 for anti-patterns), nine AAA criteria
  0–10 each with fixed rubrics, palette hue statistics, screenshot similarity
  descriptors, and the priority plan builder.
- `run.js` — the runner (see below).
- `config.json` — viewports, pinned capture environment, thresholds
  (`layoutRatio` 0.002, `colorRatio` 0.01, `pixelDelta` 12, `edgeDelta` 32),
  similarity threshold 0.85 and priority count 10.
- `references-mobile/` — mobile baseline captures (separate from the untouched
  53 desktop references in `tests/console-home/references`).

## Commands

```bash
cd tests/console-benchmark && npm install && npx playwright install --with-deps chromium
node --test tests/console-home-compare.test.mjs tests/console-benchmark.test.mjs
node tests/console-benchmark/run.js
# existing regression benchmark (must stay PASS, references untouched)
cd tests/console-home && npm install && node run.js --check-references && node run.js --compare
```

The CI workflow `.github/workflows/console-benchmark.yml` runs the unit tests,
the existing regression benchmark, checks that
`tests/console-home/references` is untouched, runs this benchmark, commits the
generated evidence to the branch (`docs/console-benchmark` and
`tests/console-benchmark/references-mobile`) and keeps the reports and images
as artifacts. It never deploys and never merges.

## Output

- `docs/console-benchmark/REPORT.md` — technical report: methodology, rubric
  tables, regression status, all 53 scores, the 53 authenticity dossiers and
  findings, all 53 AAA findings, similarity and the top 10 improvement plans.
- `docs/console-benchmark/scores.json` — every console with all nine criteria
  scores, their measured evidence, authenticity criteria, regression, mobile
  metrics, problems and suggestions.
- `docs/console-benchmark/authenticity.json` — dossiers and authenticity
  evaluation evidence for 53 consoles.
- `docs/console-benchmark/similarity.json` — every pair score, flagged overly
  similar pairs (unrelated lineages separated from same hardware lineage).
- `docs/console-benchmark/priority.json` / `priority.md` — the ten consoles
  furthest from AAA and an independent improvement plan for each.
- `docs/console-benchmark/images/<id>-compare.png` — reference | current | diff
  (desktop; amber = colour-only, magenta = layout).
- `docs/console-benchmark/images/<id>-mobile.png` — mobile 390x844 thumbnail.

No quality score is issued without its measured evidence; a colour-only change
never counts as a layout fix or as AAA design.
