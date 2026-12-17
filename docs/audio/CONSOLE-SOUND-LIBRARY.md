# Universal Console Sound Library

Every console on the AIGAMERIA Console TV (53 consoles, 9 manufacturers) has its
own small family of sounds: hover, select, confirm, back, menu_open, menu_close,
navigation, startup, shutdown and error. All of them are **original synthesis**,
written for this project. No sound is a recording from a real console, and no
third-party sound is copied in.

## Where things live

| Path | What it is |
| --- | --- |
| `apps/web/console-boot/sound.js` | The existing startup chime and mute preference. Its per-console note sets (`NOTE_SETS`) are the notes the generated library plays, so a console's sounds and its chime are in the same key. |
| `scripts/generate-console-sounds.mjs` | Synthesises every sound from the console's own notes and its style, encodes OGG (`libvorbis`, quality 4) and MP3 (`libmp3lame`, quality 5) with ffmpeg, and writes the manifest. Deterministic: the same console and event always write the same bytes. |
| `.github/workflows/console-sounds.yml` | Runs the generator and the tests on `feature/universal-console-sound-library`, then commits the generated files to that branch only. |
| `apps/web/assets/sounds/consoles/<brand>/<console>/<console>-<event>.ogg\|.mp3` | The console's own sounds. `<brand>` is the catalog family's brand (`sony`, `nintendo`, `xbox`, `sega`, `atari`, `steam`, `pc`, `other`). |
| `apps/web/assets/sounds/consoles/common/brands/<brand>/<brand>-<event>.ogg\|.mp3` | Brand fallbacks for `menu_open`, `menu_close`, `confirm`, `error`, `shutdown`. |
| `apps/web/assets/sounds/consoles/common/common-<event>.ogg\|.mp3` | The common fallback set, one per event. |
| `apps/web/assets/sounds/console-sound-manifest.json` | The manifest: events, volumes, licence, synthesis profile per console, every sound with OGG and MP3 `src`, `size`, `sha256`, `duration`, `mime`, `codec`, `license`, `authenticity`, `verification_status`, and what is not present (`missing_authentic_audio`). |
| `apps/web/console-boot/console-audio.js` | The runtime manager: manifest load, first-gesture unlock, no autoplay, OGG with MP3 fallback, preload of short cues, lazy startup/shutdown, no overlap per cue, console → brand → common fallback, shared mute, volumes. |
| `apps/web/sound-lab.html` | Sound Test Lab: browse and filter consoles and events, play one, compare two consoles on the same event, see source, licence, authenticity, hashes and missing items, adjust volumes and mute. |
| `tests/console-sound-library.test.mjs` | Checks manifest schema, counts, catalog match, files, sizes, sha256, no shared sources, fallback order and licence claims. |

The repository has no `public/` folder; the static root is `apps/web`, so the
manifest is at `apps/web/assets/sounds/console-sound-manifest.json` and is read
from pages at `./assets/sounds/console-sound-manifest.json`.

## Permission and play rules

- Nothing plays on page load. The manager waits for the first tap, click or key,
  then plays one queued cue at most. The existing startup chime in `sound.js`
  keeps working as before.
- A browser that can decode OGG Vorbis gets OGG. If `canPlayType` says no (Safari
  on iOS) the manifest's MP3 of the same cue is used. If a browser accepts OGG
  and then fails to decode it, the MP3 is tried once.
- A cue never overlaps itself: playing `ps5/startup` again stops the previous one.
- Short UI cues (`hover`, `select`, `back`, `navigation`) may be preloaded once
  the manifest is read; `startup` and `shutdown` are loaded only when played.
- Mute is the same preference the chime uses (`aigameria.console.mute`): muting
  stops every cue and silences the chime too.
- Volumes: master 0.65, UI 0.6, startup 0.85, kept in
  `aigameria.console.sound.volumes`. UI events use the UI level; `startup` and
  `shutdown` use the startup level.
- A console missing a sound falls back to its own brand's sound, then the common
  sound, then silence. It never borrows another console's sound.
- The Sound button in Console TV doubles as the console-sound mute when no film is
  playing. `window.__consoleSounds` exposes `ready`, `events`, `consoles`,
  `volumes`, `muted`, `playing`, `recent`, `resolve`, `play`, `preload`,
  `stopAll`, `unlock`, `setVolume`, `toggleMuted`.

## Where it sounds in Console TV

- Manufacturer and console cards: `hover` on pointer over or keyboard focus,
  `select` on click, arrow keys play `navigation`.
- Powering a console on: `confirm`, then `startup` with the CRT power switch.
  Film failures play `error`. Opening the console's own interface plays
  `menu_open`; leaving the TV plays `menu_close` and `shutdown`.
- Search: focus opens the search (`menu_open`), closing it plays `menu_close`,
  arrow keys play `navigation`, choosing a result plays `select`.
- Back (Escape, Backspace, the Back button) plays `back` for each step.
- The console wall (`console.html`) has a **Sound** button in its top bar
  beside Search, History and Settings that opens the Sound Test Lab
  (`sound-lab.html`).
- The console wall (`console.html`, `console-themes/wall.js`) keeps its own
  startup chime through `sound.js`; it does not play the new library yet.

## Generate it

The audio is built by the `console sounds` GitHub Actions workflow on the branch
`feature/universal-console-sound-library`. The workflow runs:

```
node scripts/generate-console-sounds.mjs
node --test tests/console-sound-library.test.mjs
```

Locally, with Node 22 and ffmpeg (libvorbis and libmp3lame) installed, the same
two commands work. `--only ps5,ps4` and `--events hover,startup` generate a
subset for a quick listen; the manifest then lists only what was generated, so
commit only a full run.

## Status

- Generator, manager, Sound Test Lab, tests, workflow and docs are written.
- The audio files and manifest are produced by the workflow (nothing could be
  generated on the phone). Until that run commits them, `loadConsoleSounds()`
  throws, the manager resolves no sound and the TV stays silent: no placeholder
  or another console's sound is played.
- Authentic recordings from real hardware do not exist here. See
  `docs/audio/SOUND-LICENSE-REPORT.md`.
