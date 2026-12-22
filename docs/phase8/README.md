# AIGAMERIA Phase 8 — Universal Real Game Playability

This folder holds the measured evidence of Phase 8. The bridge page is `apps/web/universal-runtime.html`; its modules are in `apps/web/runtime-bridge/`. A game is marked PLAYABLE only when the Phase 8 browser run measured it on desktop 1280x800 and mobile 390x844 with a rendered picture, real input that changed the game, continued progression, audio/save as expected and a clean exit back to Console TV.

- overall: **BLOCKED**
- run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51099585628 (run id 51099585628)
- commit: 680bbe60ac938737c6649a34cba739af31bc50c5
- browser: Chromium 161.0.8219.4
- tested candidates: 17 of 17
- counts: PASS 10, PARTIAL 2, BLOCKED 0, NOT_PLAYABLE 5
- runtime families passing: html5-native, wasm4, blockly-games
- Phase 7 regression: not fully passed

## Files in this folder

- `README.md` — this file.
- `FINAL-REPORT.md` — the executive report with the measured results, blockers and evidence links.
- `runtime-registry.json` — every integrated runtime family with its machine-readable verification state.
- `game-playability.json` — all 17 candidates with the measured status of each tested one; untested candidates stay Not Playable.
- `licensing-audit.md` — licences and legal status from the pinned Vault record.
- `known-limitations.md` — the limits that apply to the measurements.
- `real-game-validation/audit.json` — the browser run's own audit.
- `real-game-validation/<game>/<viewport>.json` — one result per game and viewport, with its screenshots beside it.
- `regression/regression-summary.json` — the Phase 7 regression results of this run.

## Commands

- `node scripts/phase8-integrity.mjs --write` — pin the manifest digests served to the browser.
- `node --test tests/phase8/unit.test.mjs` — the registry, capability and input checks.
- `node tests/phase8/runtime-audit.cjs` — the real Chromium run (Playwright and Chromium installed in tests/phase8).
- `node scripts/phase8-report.mjs` — write these reports from the measured audit.

