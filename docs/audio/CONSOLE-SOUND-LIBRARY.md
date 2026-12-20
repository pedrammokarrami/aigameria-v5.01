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
| `apps/web/console-boot/console-audio.js` | The runtime manager: manifest load, first-gesture unlock, no autoplay, OGG with MP3 fallback, preload of only the chosen console's clips, one cue at a time so no two overlap, console → brand → common fallback, shared mute, volumes. |
| `apps/web/sound-lab.html` | Sound Test Lab: browse and filter consoles and events, play one, compare two consoles on the same event, see source, licence, authenticity, hashes and missing items, adjust volumes and mute. |
| `tests/console-sound-library.test.mjs` | Checks manifest schema, counts, catalog match, files, sizes, sha256, no shared sources, fallback order and licence claims. |

The repository has no `public/` folder; the static root is `apps/web`, so the
manifest is at `apps/web/assets/sounds/console-sound-manifest.json` and is read
from pages at `./assets/sounds/console-sound-manifest.json`.

## Permission and play rules

- Nothing plays on page load. The manager arms its unlock on its first gesture
  (tap, click or key), so the gesture that presses a console button unlocks
  before that button's click asks for its cue. At most one cue waits for the
  first gesture, and only one cue plays at a time: a new cue stops the previous
  one, so two cues never overlap.
- A browser that can decode OGG Vorbis gets OGG. If `canPlayType` says no (Safari
  on iOS) the manifest's MP3 of the same cue is used. If a browser accepts OGG
  and then fails to decode it, the MP3 is tried once.
- Only the chosen console's clips are preloaded: selecting a console preloads its
  own resolved sounds (console → brand → common), and switching to another
  console drops the previous console's preloaded set. The wall, Console TV, the
  console environments and the store all ask for the chosen console only.
- Mute is the same preference the chime uses (`aigameria.console.mute`): muting
  stops every cue and silences the chime too. The settings sheet and the player
  both keep the mute switch and the master volume slider.
- Volumes: master 0.65, UI 0.6, startup 0.85, kept in
  `aigameria.console.sound.volumes`. UI events use the UI level; `startup` and
  `shutdown` use the startup level. A stored volume of 0 stays 0.
- A console missing a sound falls back to its own brand's sound, then the common
  sound, then silence. It never borrows another console's sound.
- When the sound library cannot be read or `Audio` cannot play, every surface
  catches the failure and the console keeps working silently.
- The Sound button in Console TV doubles as the console-sound mute when no film is
  playing. `window.__consoleSounds` exposes `ready`, `events`, `consoles`,
  `volumes`, `muted`, `playing`, `recent`, `resolve`, `play`, `preload`,
  `stopAll`, `unlock`, `setVolume`, `toggleMuted`.

## Where it sounds

- **Console TV** (`console-tv.html`): maker and console cards play `hover` on
  pointer over or keyboard focus, `navigation` on arrows, `select` on click,
  `confirm` on power, `startup` with the CRT power switch, and `back` on every
  step back; a film with its own sound stops the console cues first.
- **Console wall** (`console.html`, `console-themes/wall.js`): console chips and
  product marks play the chosen console's `hover`, choosing a console plays its
  `select`, arrows play its `navigation`, search opens with `menu_open` and
  leaving a maker plays `back`; the selected console's clips are preloaded.
- **Console environments** (`console-themes/console-kit.js`,
  `console-os/environments.js`): each console's own menus, search, details,
  gallery, stats and launch play that console's `hover`, `navigation`, `select`,
  `confirm` and `back`; its boot module plays the library's own `startup` sound
  and keeps the fallback chime quiet so two startup cues never overlap.
- **Console stores** (`console-store/console-store.js`): the chosen console's
  store menu opens and closes with `menu_open` / `menu_close`; store buttons,
  tiles and tabs play `hover`, `select`, `confirm` on Play, and `back` on a
  detail's Back button.
- **Player** (`game-player/player.js`): its settings panel keeps the mute switch
  and master volume slider; the player bar also has a Sound toggle.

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

- Generator, manager, Sound Test Lab, tests, workflow, docs and every console
  surface (wall, boot, environments, stores, settings sheet and player) are
  written and wired.
- Authentic recordings from real hardware do not exist here. Every sound is
  original synthesis per console, labelled `generated_original` and CC0-1.0; see
  `docs/audio/SOUND-LICENSE-REPORT.md`.
