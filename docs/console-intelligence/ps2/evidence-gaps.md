# PlayStation 2 — evidence gaps

| # | Gap | Current label | What would close it |
|---|---|---|---|
| 1 | ps2ui's licence: MIT in the phase 1 LICENSE read vs `other`/NOASSERTION in the GitHub API on 2026-12-16 | UNKNOWN (licence) | Re-read the LICENSE file directly (raw.githubusercontent.com) and record the result |
| 2 | Boot: timing, wording, skip behaviour, whether a disc in the drive skips the browser | UNKNOWN | A measured capture or a direct manual read |
| 3 | Disc list geometry: rows or grid, cover art, font, highlight box | UNKNOWN | A source showing the browser panel |
| 4 | Disc detail screen: existence as its own screen, its fields, its buttons | UNKNOWN | A source showing a disc opened |
| 5 | What starts a disc (Cross?) and what the screen shows while reading | UNKNOWN | A source showing a disc launched |
| 6 | System Configuration: what else it exposed besides clock and version, and whether the clock can be set | UNKNOWN | A source showing the screen's rows |
| 7 | Version Information: the fields shown | UNKNOWN | A source showing the screen |
| 8 | Memory card: which entry form, which operations (delete/copy/format), which Back level | UNKNOWN | A source showing the card screens |
| 9 | Card capacity handling (8 MB vs 16 MB) and block counting display | INFERRED / UNKNOWN | A source showing the card screen |
| 10 | D-pad up/down and left/right's exact roles; wrap behaviour | UNKNOWN | A source reading the pad in the browser |
| 11 | Triangle, Square, Start/Select roles | UNKNOWN | A source reading the pad in the browser |
| 12 | Animation durations, easings, cube drift speed, whether the browser keeps a moving background | UNKNOWN | Measurement from a capture with frame timing |
| 13 | Sound contents (notes, timbre, length) for startup and menu events | UNKNOWN (no recording held) | A licensed original recording, or a labelled synthesis |
| 14 | OSDSYS version differences (early browser vs the one adding the PS2 logo) | INFERRED only | A source naming the versions and showing both |
| 15 | Whether a PS1 disc appears in the browser list and how it is handled | UNKNOWN | A source showing a PS1 disc in the browser |
| 16 | Whether a controller or memory card is shown as absent in the browser | UNKNOWN | A source showing an empty slot/card state |

## Not checked here

- No shell: nothing could be cloned, built or run; no demo was re-opened.
- No original PS2 footage or manual was read for this mission.
- The project's own PS2 environment (head `18ad7ab`) is an
  APPROXIMATION and was **not modified** by this mission.
