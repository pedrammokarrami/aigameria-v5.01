# Phase 8 known limitations

## Always true in this slice

- No physical gamepad is attached to the CI runner. The bridge reads navigator.getGamepads and the synthetic Gamepad API test is kept apart from physical hardware validation, which is NOT VERIFIED.
- Audible speaker output cannot be observed in headless Chromium. Audio is measured with AudioContext and HTMLMediaElement instrumentation inside the game frame; the bridge audio context is measured separately.
- Every hosted game is cross-origin. Pause/resume is not exposed by these pages to the bridge, so pause is reported as not supported and is never faked. Save data belongs to the game's own origin; the bridge only asks it to survive a bridge Restart.
- No ROM, BIOS, firmware or commercial game file is bundled. Browser/firmware requirements of the linked pages are not declared by the pages themselves.
- External sites can be slow, change or go offline; a failed or refused page is recorded as NOT_PLAYABLE or BLOCKED, never as playable.
- Phase 7 evidence is preserved as it was; the two pending roadmap items (media and settings rows per console, user profiles and save management per console) are untouched by Phase 8.
- Nothing is deployed to production and the main branch is not modified by this work.

## Per-candidate limits

- **2048** (`2048`, wasm4, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. No cartridge file is bundled: the official GitHub Pages build of each MIT cartridge is linked.
- **A Dark Room** (`a-dark-room`, html5-native, BLOCKED): Game audio initialisation is expected; audible output is not observable in headless Chromium. The game's own localStorage save is verified only as surviving a bridge Restart, inside its own origin. desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Chrome Dino (T-Rex Runner)** (`chrome-dino`, html5-native, BLOCKED): desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Sapper (WASM-4)** (`sapper-wasm4`, wasm4, BLOCKED): desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Formula 1 (WASM-4)** (`formula-1-wasm4`, wasm4, BLOCKED): desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Clumsy Bird** (`clumsy-bird`, melonjs, BLOCKED): Game audio initialisation is expected; audible output is not observable in headless Chromium. desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Blockly Games: Maze** (`blockly-games-maze`, blockly-games, BLOCKED): desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **Hextris** (`hextris`, html5-native, BLOCKED): Hextris is kept as a framing-block control: the Vault recorded its site refusing framing; if it renders and plays here it is measured, otherwise it is Not Playable. desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- **HexGL** (`hexgl`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **Astray** (`astray`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **Floppy Bird** (`floppy-bird`, melonjs, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Clumsy Bird repository is archived (GitHub API on 2026-12-21 reported archived=true) although its GitHub Pages build was still reachable for the probe; this is an external availability risk.
- **Battle City** (`battle-city`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **River Raid** (`river-raid`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **Pac-Man** (`pac-man`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **SkiFree** (`skifree-js`, html5-native, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource. The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- **Blockly Games: Bird** (`blockly-games-bird`, blockly-games, NOT_PLAYABLE): Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The hosted page is cross-origin: pause/resume is not exposed to the bridge.

## Measured run state

- The browser run wrote its audit (run 50784991106, commit b1241d4b166aaf4b6c591141279e08915815494d, browser Chromium 161.0.8219.4).
- Phase 7 regression: all 10 consoles and the runtime audit passed.
- CI job list: read from this run.

