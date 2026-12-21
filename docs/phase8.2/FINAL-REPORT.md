# Phase 8.2 final report (pre-run)

This draft is replaced by `scripts/phase8.2-report.mjs` from the measured Phase 8.2 browser run. It makes no measured claim yet.

## What Phase 8.2 measures

- Third runtime family: **melonJS** with the existing hosted game **Clumsy Bird** (`https://ellisonleao.github.io/clumsy-bird/`, GPL-3.0, engine melonJS MIT).
- Profiles: Desktop Chromium 1440x900 (no touch), iPhone 15 Pro Max 430x932 (DPR 3, touch), iPhone SE 375x667 (DPR 2, touch).
- Regression: A Dark Room (`html5-native`) and Blockly Games: Maze (`blockly-games`) with the Phase 8.2 probe; Phase 7 regression (10 consoles) and its real runtime audit re-run in the same workflow.
- Evidence: `docs/phase8.2/real-game-validation/audit.json`, per-game/profile JSON, screenshots and console logs, `docs/phase8.2/test-results/` per-test results, `docs/phase8.2/traces/` Playwright traces, and the generated registry, playability, licensing, limitations and this final report.

The Phase 8.1 findings that Phase 8.2 fixes in the probe are described in `docs/phase8.2/architecture.md`: the launcher's Play button keeping the focus and re-launching the frame on Space, Chromium's constructed KeyboardEvent carrying `keyCode` 0, and Clumsy Bird's own title-screen animation being mistaken for an input effect.
