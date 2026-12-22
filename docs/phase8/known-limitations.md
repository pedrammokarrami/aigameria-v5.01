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

- **2048** (`2048`, wasm4, NOT_PLAYABLE): desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- **A Dark Room** (`a-dark-room`, html5-native, PASS): Game audio initialisation is expected; audible output is not observable in headless Chromium. The game's own localStorage save is verified only as surviving a bridge Restart, inside its own origin.
- **Chrome Dino (T-Rex Runner)** (`chrome-dino`, html5-native, PARTIAL): desktop: real input changed the game, but: a second input showed no continued progression | mobile: real input changed the game, but: a second input showed no continued progression
- **Sapper (WASM-4)** (`sapper-wasm4`, wasm4, NOT_PLAYABLE): desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input changed the game, but: a second input showed no continued progression
- **Formula 1 (WASM-4)** (`formula-1-wasm4`, wasm4, NOT_PLAYABLE): desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input changed the game, but: a second input showed no continued progression
- **Clumsy Bird** (`clumsy-bird`, melonjs, PARTIAL): Game audio initialisation is expected; audible output is not observable in headless Chromium. desktop: real input changed the game, but: audio initialisation was expected but not observed in the game frame | mobile: real input changed the game, but: audio initialisation was expected but not observed in the game frame
- **Blockly Games: Maze** (`blockly-games-maze`, blockly-games, PASS): No extra limitation beyond the shared ones above.
- **Hextris** (`hextris`, html5-native, NOT_PLAYABLE): Hextris is kept as a framing-block control: the Vault recorded its site refusing framing; if it renders and plays here it is measured, otherwise it is Not Playable. desktop: the hosted page refused to load in the frame (chrome-error://chromewebdata/) | mobile: the hosted page refused to load in the frame (chrome-error://chromewebdata/)
- **HexGL** (`hexgl`, html5-native, PARTIAL): desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit | mobile: real input changed the game, but: a second input showed no continued progression
- **Astray** (`astray`, html5-native, NOT_PLAYABLE): desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- **Catch The Cat** (`catch-the-cat`, html5-native, PASS): No extra limitation beyond the shared ones above.
- **Floppy Bird** (`floppy-bird`, html5-native, PASS): No extra limitation beyond the shared ones above.
- **Battle City** (`battle-city`, html5-native, PASS): No extra limitation beyond the shared ones above.
- **River Raid** (`river-raid`, html5-native, PASS): No extra limitation beyond the shared ones above.
- **Pac-Man** (`pac-man`, html5-native, PASS): No extra limitation beyond the shared ones above.
- **SkiFree** (`skifree-js`, html5-native, NOT_PLAYABLE): desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- **Blockly Games: Bird** (`blockly-games-bird`, blockly-games, PASS): No extra limitation beyond the shared ones above.

## Measured run state

- The browser run wrote its audit (run 51096032005, commit 8e5f933714b9a71507946fddf9f07bc74e8326eb, browser Chromium 161.0.8219.4).
- Phase 7 regression: not all passed; see docs/phase8/regression/regression-summary.json.
- CI job list: not provided; conclusions unknown.

