# Console TV — corrected final report (existing server intro film)

## A. Executive summary

- **Correction:** the previous report wrongly marked all 53 consoles BLOCKED. The intro film **exists on the server** and was inspected: 51 MB MP4, 10:06.76, 1280×720 60 fps h264 + AAC stereo.
- The film is a **generation-by-generation compilation of short authentic startup snippets** (Windows Expert, "Iconic Game Bootups Compilation 1975–2025"), not one film per console. It was segmented by verified time ranges in the same file (no re-encode, original preserved).
- **30 of 53** catalog consoles now have their own verified startup range in the manifest; they play that range through a valid HTTPS URL, transition on the media's real end, then open their own `console-os` environment.
- Browser playback verified: PS5 range 481.0–494.8 s (`currentTime` 481.13 → ended; `filmStatus: ended`; PS5 environment mounted) and PS1 range 214.5–223.5 s (ended; PS1 CD Player/Memory Card environment mounted). Native video element on `aigameria.com` played the full file (readyState 4, duration 606.71, unmuted).
- **23 consoles have no footage in this film** (PSP, Game Boy family, most Atari, Steam/PC, Commodore, SNK Pocket, etc.) → BLOCKED for intro film, honest no-film fallback kept.
- Production `main` was not changed or deployed from this branch, per the mission's rule that acceptance must pass first.

## B. Manufacturer results

- **Sony**: ps1, ps2, ps3, ps4, ps5, psvita verified segments; psp BLOCKED (not in film).
- **Xbox**: xbox, xbox360, xboxone, xboxseries verified segments.
- **Nintendo**: snes, n64, gamecube, wii, wiiu, switch, switch2, ds, 3ds verified; nes only via Famicom Disk System (PARTIAL); gameboy/gbc/gba BLOCKED.
- **SEGA**: mastersystem, genesis, megadrive, segacd, saturn, dreamcast verified; sg1000/sega32x/gamegear BLOCKED.
- **Atari**: atari2600 (medium confidence) only; 5200/7800/Lynx/Jaguar BLOCKED.
- **NEC**: turbografx16 (TurboGrafx CD) verified; pcengine separately BLOCKED.
- **SNK**: neogeo verified; neogeopocket BLOCKED.
- **Valve/Steam**: all 6 BLOCKED (film has Windows XP intro, not Steam).
- **Commodore/other**: 3do verified; c64/amiga/msx/wonderswan BLOCKED.

## C. Per-console results

For every mapped console: film source = `Consol-start.mp4` segment (manifest); playback = verified range by frame inspection, actual browser playback tested for PS5 and PS1; audio = AAC stereo in file (`audio: true`; unmuted plays, autoplay refusal falls back to muted + Sound button); UI = its own `console-os` module mounted inside the TV; UI fidelity = PARTIAL (no reference footage comparison); navigation = Back/Escape returns to console selection; game collection = server `/api/v1/games` via catalog-source; desktop/phone = PS5 preview desktop test + PS1 preview phone test, other consoles inherit the same engine but were not individually re-tested; classification = **PARTIAL** for the 30 mapped (mandatory reference comparison and per-console device pass outstanding), **BLOCKED** for the 23 unmapped.

## D. Visual comparison

Segments were checked against frame captures in `docs/console-tv/frames/` and timeline screenshots with burned timestamps. No original console reference screenshots exist in the repository, so a formal side-by-side fidelity score is still not claimed.

## E. Test evidence

- ffprobe output: `https://aigameria.com/ai/console-boot/source/probe.json`; inspection job 154174436303 (success) and job 154177218877 (success).
- Preview PS5: `currentTime=481.13, duration=606.71, readyState=4, paused=false, muted=false, 1280x720`; then `filmStatus=ended`, `environment=ps5`, `view=os`.
- Preview PS1: `currentTime=214.76, paused=false, muted=false, readyState=4`; then `filmStatus=ended`, `environment=ps1`, `.ps1` mounted.
- Native video on aigameria.com: `currentTime=27.56, duration=606.71, readyState=4, paused=false, muted=false, videoWidth=1280, videoHeight=720`.
- Not run: full Playwright matrix (suite not on main), per-console phone/desktop pass for all 53.

## F. Repository changes

- `apps/web/console-tv.html`: verified-film manifest loading, segment playback (`start`/`end`), real `ended`/`timeupdate` end, muted fallback + Sound button, console-os environment mount + mock player, Back moved to bottom corner inside environments.
- `apps/web/console-boot/videos/manifest.json`: source metadata (sha256, probe, duration) + 30 verified console ranges + unmapped list.
- `apps/web/console-os/environments.js`: one map of all 53 console environment modules.
- `.github/workflows/inspect-film.yml`: read-only inspection workflow.
- `.github/workflows/publish.yml`: copies the existing server file back to the web path after `/ai/` is rewritten.
- `docs/console-tv/frames/*`: extracted evidence frames/sheets; `docs/console-tv/*.md`: reports.
- Commit on `feat/console-tv-authentic` (pushed); backup branch `backup/console-tv-before-8h`.

## G. Honest limitations

- The film is a third-party compilation (Windows Expert), not per-console official footage; rights/licence document is not in the repository.
- Segments are frame-range playback in the same file (boundaries verified at 1–2 s sampling); no per-console re-encoded clips.
- PS4 home/PS5 home snippet at 448–511 is not mapped as startup (used PS4 welcome 403.5–427 and PS5 startup 481–494.8).
- Famicom Disk System is not an NES console boot (nes PARTIAL).
- GameCube/PS3/Wii/etc. environments are existing project modules; not reference-compared and not individually device-tested.
- code-studio's hub deploy workflow is not deployed from this branch; its copy of the film line remains uncommitted.

## H. Completion statistics

- Consoles identified: 53.
- With verified film segment: 30 (56.6%). Without: 23 (43.4%).
- Working verified intro playback demonstrated in browser: 2 consoles (PS5, PS1); film segments verified by frames: 30.
- UI environment modules available: 53; reference-compared authentic UI: 0 (not yet measured).
- COMPLETE: 0. PARTIAL: 30. BLOCKED: 23. FAILED: 0. NOT STARTED: 0. Fully completed: **0%**; verified intro film: **56.6%**; mapped interactive interface present: **100%** (authenticity measurement pending).
