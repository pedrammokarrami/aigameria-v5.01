# Phase 8.2 known limitations

These are measured facts of this run, not hedges.

## Real-device limits

- No physical phone was used. The mobile profiles are Chromium device emulations (iPhone 15 Pro Max 430x932 DPR 3 with touch, iPhone SE 375x667 DPR 2 with touch); the desktop profile is Chromium 1440x900 without touch.
- Audible speaker output cannot be observed in headless Chromium: audio is measured by AudioContext/HTMLMediaElement instrumentation inside the game frame.
- This run used a synthetic Gamepad API device only; no physical controller was verified.

## What the probe can and cannot see

- The game frame is cross-origin: the bridge cannot pause it, read its save slot directly or inject trusted input into it. Pause is reported as not supported, never faked.
- A canvas game's visible state is measured from screenshots inside the frame plus the game's own exposed state where the game exposes one (Clumsy Bird: melonJS screen state, game.data.start/score/steps and the bird sprite position sampled every animation frame).
- Idle motion of a game is sampled before any input, so an animation that runs on its own is not counted as an input effect; the second input is measured against the game's own frame-rate samples with a pre-input control.
- Failed requests record their phase and time: a net::ERR_ABORTED of the game's own document request or of its own Cloudflare analytics beacon (the document loaded and kept its frame instance) is recorded on its own, not counted as a failed asset request.
- The overflow test judges the launcher's own page, the exit button, the frame box fitting the viewport and the game surface; the game's own page inside the cross-origin frame may scroll (recorded as frameContent).
- Failed requests, HTTP 4xx/5xx responses, broken images and uncaught JS errors are recorded from the browser and from the frame instrumentation; nothing is filtered except `/favicon.ico`.

## Runtime and game limits

- html5-native: The game is hosted on its own origin inside a cross-origin frame; the bridge cannot pause it, read its save slot directly, or inject trusted keys into it. Real keyboard, pointer and touch input are delivered by the browser to the focused frame.
- html5-native: Chrome Dino art and the Google name remain Google's; only the extracted source repository records BSD-3-Clause; the bridge bundles no game file.
- html5-native: A Dark Room is the fully open-licensed representative of this family (MPL-2.0); Chrome Dino is kept as a second verified game with its partial-open licence disclosed.
- melonjs: The Clumsy Bird repository is archived (GitHub API on 2026-12-21 reported archived=true) although its GitHub Pages build was still reachable for the probe; this is an external availability risk.
- melonjs: The hosted page is cross-origin: pause/resume is not exposed to the bridge.
- melonjs: Clumsy Bird is a Flappy Bird-style clone, not the original Flappy Bird; the bridge bundles no original assets.
- blockly-games: The hosted page is cross-origin: pause/resume is not exposed to the bridge.
- blockly-games: Only the Maze level is validated in this run; the other Blockly Games levels remain untested and not labelled playable here.
- blockly-games: The runtime version is not declared by the hosted page; the engine repository is blockly-games/blockly-games (Apache-2.0).
- Clumsy Bird's repository is archived and hosted only on GitHub Pages; if that page stops being served the game cannot be played through the bridge (no game file is bundled).
- Clumsy Bird is a Flappy Bird-style clone; its own GPL-3.0 licence covers its code and its art is credited by the game itself.

## CI limits

- Browser rows measured in this run: PASS 9, PARTIAL 0, NOT_PLAYABLE 0, BLOCKED 0.
- Third runtime (melonJS) verified: yes.
- Phase 7 regression (10 consoles + runtime audit): passed.
- CI job list available: yes (CI job ids and conclusions were read from this run's jobs API.).
- The workflow runs on a GitHub-hosted ubuntu-latest runner with Chromium installed by Playwright (headless); timings and FPS-like numbers are those of that runner, not of a phone or a desktop GPU.

