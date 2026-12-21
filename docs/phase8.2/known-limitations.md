# Phase 8.2 known limitations (pre-run)

This draft is replaced by `scripts/phase8.2-report.mjs` from the measured run.

- The mobile profiles are Chromium device emulations with touch (iPhone 15 Pro Max 430x932, iPhone SE 375x667); no physical phone is attached.
- Audible speaker output is not observable in headless Chromium; audio is measured by AudioContext/HTMLMediaElement instrumentation inside the game frame.
- The game frame is cross-origin: no pause contract, no direct save-slot read, no injected trusted input from the bridge.
- Clumsy Bird's repository is archived and hosted only on GitHub Pages; that page is an external availability risk.
- Only the synthetic Gamepad API is exercised; no physical controller is verified.
