# Hour 1 — Baseline audit of Console TV

Branch: `feat/console-tv-authentic` (from `ae3ceac`, the commit live on `main`).
Backup: branch `backup/console-tv-before-8h` at `ae3ceac`.
Production files changed only under `apps/web/console-tv.html`, `apps/web/console-os/environments.js`, `apps/web/console-boot/videos/manifest.json`; `app.js`, `catalog-source.js`, `store-adapter.js` and the live hub are untouched.

## What worked before the mission

- The hub's Console button opens `/ai/console-tv.html` (verified live).
- 9 manufacturer marks; 7 PlayStation generations; CRT power switch; honest fallback; Back/Escape chain.
- PS5 collection on live read 191 games from `https://aigameria.com/api/v1/games`.

## Why the intro films did not play

1. There is no film asset in the repository: `console-boot/videos/` had no `.mp4` at all (`manifest` absent). `probeBoot()` sent `HEAD ./console-boot/videos/<id>.mp4`; nginx answered the SPA fallback (HTML, 200, `text/html`), so the content-type check always returned false.
2. After the 404/HTML answer the code showed the "no boot video" text for 1.6 s and the custom grid collection — never a real intro film.
3. The only reference film (Google Drive link in the earlier report) was not readable from this environment (Google sign-in page); no frame or duration could be extracted, so no clip was invented.
4. After the intro there was no console-specific environment: the TV showed one shared game grid for every console.

## Other defects recorded

- The TV's collection was a single shared layout for all consoles (no PS3 XMB, PS2 browser, Wii channels, etc. inside Console TV).
- The Back button overlapped the console environment's own header on a phone (left for a later pass).

## Baseline evidence

- Playwright/CI suite `tests/console` is not on `main`; the CI workflow on `main` is only `ci.yml` (syntax) and `publish.yml`.
- Browser baseline captured on the preview link of `ae3ceac` with PS5: 191 live games, CRT power switch, missing-film fallback.
