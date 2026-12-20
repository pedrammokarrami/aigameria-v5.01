# Universal Console TV — integration report

Repo `Aigameria-v5.01`, branch `feature/ps2-structure`, HEAD `18ad7ab`
(unchanged). No commit, push or merge; `main` untouched; Phase 1/2/4/5/6
build (`ps2ui/`, `ps2.html`) untouched.

## Blocker (as the brief asked to report, not invent)

The reference boot video is **not accessible** from this environment:
`https://drive.google.com/file/d/1MAqeRAaK6Do5ZO1UHWKN19aZrAdHPlJR/view`
returns Google's sign-in page (`Consol start.MP4 - Google Drive` +
"Anmelden" / `accounts.google.com/ServiceLogin`). No frame, no time range
and no manufacturer/generation list could be read from it. Therefore:

- **no timestamp, console identity, segment mapping or boot clip was
  invented** from that video;
- the TV uses the **existing project catalog** (53 consoles, 9 makers,
  existing logos and game data) for makers and generations;
- there are **no boot video files** in the repo (`console-boot/videos/`
  has no `.mp4`), so after power-on the TV shows an explicit
  **missing-media state** naming the file it looked for, then the game
  collection.

## New / changed files

| File | Change |
|---|---|
| `apps/web/console-tv.html` | **new** — fullscreen 16:9 TV page (makers → consoles → CRT power-on → boot slot → game collection → game card) |
| `apps/web/console-themes/entry.css` | `.console-entry` (Console Wall button on the Aigameria page `apps/web/index.html`) moved from **top-right to bottom-right** |
| `apps/web/console-selector.html` | small **Console TV ↗** link added to the header (rest unchanged) |
| `docs/console-intelligence/phase-tv-console-report.md` | **new** — this report |

Note on the Console button: the live aigameria.com first page's dock had
`GAME SUB` (Console) in the **bottom dock** already; the repo's hub Console
node (`site/hub/index.html`) is also in the bottom dock, so neither was
moved. The top-right Console pill was the `.console-entry` link on the
Aigameria app page, and that is the one now at the bottom.

## What was reused

- `console-catalog/catalog.js` `loadCatalog()` (local `catalog.json`, no
  network request for the catalog) — 53 consoles joined with families.
- `console-catalog/makers.js` `makersFor(catalog)` with each maker's own
  `mark` SVG — 9 makers (Sony 7, Microsoft 4, SEGA 9, Nintendo 13, Atari 5,
  Valve 6, NEC 2, SNK 2, Commodore 5 consoles).
- `console-catalog/logos.js` `logoHtml(entry, { compact: true })` for the
  console marks on the tiles (PS1…PS Vita, NES, 2600, …).
- `game-library/catalog-source.js` `loadConsoleCatalog(entry)` for the real
  per-console games and the count badge (server API `/api/v1/games` when it
  answers, local fixtures otherwise) — badge shows `—` if the adapter
  returns an error, `0` when empty.
- `game-library/cover-art.js` `coverFor(game, entry)` for the square tiles.
- `game-library/catalog-source.js` game fields (title, genre/category,
  year/releaseDate, publisher, description) in the game card.

## Actual game counts measured in the browser

Sony (phone, after the adapter answered with the preview fixtures):
PS1 6, PS2 6, PS3 10, PS4 6, PS5 12, PSP 5, PS Vita 5.
Microsoft: Xbox 4, Xbox 360 8, Xbox One 4, Xbox Series X|S 4.
Xbox 360 collection showed exactly those 8 tiles (Gears of Steel, Orbital
Vanguard, Dust & Diesel, Kings of the Green, Shadow Protocol, Last Guild,
City of Lights, Arena Champions) — only that console's games.

## Browser tests (actually run in the preview browser)

| Test | Result |
|---|---|
| Open `console-tv.html` (phone) | 9 maker tiles, each with mark + console count |
| Select Sony PlayStation | 7 console tiles with PS logos and real counts |
| Select Xbox 360 from Microsoft (phone) | CRT power-on ran (stage class `tv-power`, vector visible), then collection "Xbox 360 · 8 games" with 8 tiles |
| Game tile click | Game card shown (Gears of Steel · Shooter · 2006 · Northwind Games · description) with an honest note that launching is not wired into this TV |
| Esc chain | card → collection → consoles → makers → `/apps/web/console-selector.html` (7 cards) |
| Desktop viewport | TV 1280×720 inside 1280×800, no page scroll; makers grid then Sony grid with real counts |
| Boot/missing state | `.tv-missing` did not appear at the 1.45 s check; the collection showed ~4 s after selection — the probe + missing hold ran between (screenshot of that window came back black from the static-mode paint, so no picture of it is claimed) |

Not run: rapid repeated selection, real gamepad input (not present),
autoplay-restriction simulation, failed-inventory state (the preview
adapter answered with fixtures), empty-collection state (no console with
0 games among those opened).

## Remaining gaps / notes

- **Boot videos:** none in the repo; authentic clips from the Drive video
  could not be extracted. The TV probes
  `console-boot/videos/<consoleId>.mp4` and plays it (muted, `playsInline`,
  `object-fit: contain`) when present.
- **Screeneryui CRT component:** not fetched/embedded from
  https://screeneryui.com/animations/crt-power/ (external network asset);
  the power-on animation was written locally as CSS (900 ms, beam → vertical
  open → scanlines, respects `prefers-reduced-motion`, runs once).
- **Game launch:** no launch from the TV; the game card says so and points
  to the console wall's own detail/player flow.
- The preview serves the fixtures for the adapter; in production the server
  `/api/v1/games` answers instead, and counts follow the inventory.
