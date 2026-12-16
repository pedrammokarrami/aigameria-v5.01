# Licence audit

The rule this repository works under: **a code licence is not an asset
licence.** MIT on a repository grants the source code and nothing that
repository happens to bundle — no console font, no publisher artwork, no
console recording, no firmware. Three of the audited projects say this about
themselves in writing, and they are right.

## Kept apart, per candidate

| Repository | Code licence | Covers the code | Covers its assets | Decision |
|---|---|---|---|---|
| `tarmo1/360css` | MIT | yes | yes — the CSS is the whole artefact; it bundles no images or audio | **usable**, with its Google Fonts `@import` removed |
| `t1mdurden/ps2ui` | MIT | yes | yes — its licence states it ships no Sony assets | **reference** (React, not vendorable here) |
| `d4v1-sudo/Ps4-UI` | MIT | yes | **no** — `sst.ttf` is Sony's font, the ~1 MB images are publisher key art, the mp3s are console recordings, and `script.js` credits three CodePens of unstated terms | code not vendored; assets never shipped |
| `mfrafael/xenia-dashboard` | MIT (source only) | yes | **no** — its own licence excludes `assets/nxe/`, the music, the Xbox logo and game artwork | never ship its assets |
| `Tomoeko/Wii_Menu_HTML` | CC0-1.0 | yes | **no** — README: Nintendo software, artwork, fonts, WADs, NAND stay under their own rights | needed a user-supplied WAD; not adopted |
| `TheGammaSqueeze/xmb-web` | **none** | — | — | rejected |
| `menonparik/xmb-on-web` | **none** | — | — | rejected |
| `mustafaHTP/ps3-xmb-menu` | **none** | — | — | rejected |
| `zuvv/WiiMenu` | **none** | — | — | rejected |
| `billyx86/wii-home-menu` | **none** | — | — | rejected |
| `gilbert-p/xbox_dashboard` | **none** | — | — | rejected |
| `joecons97/Nostalgic-Xenia-Dashboard` | **none** | — | — | rejected |
| `lrusso/PlayStation` | **none** | — | — | rejected (also an emulator) |
| `andrewplus/Wii.JS` | **GPL-3.0** | copyleft | — | rejected: would bind this repository |
| `vivusk/nostyra` | **GPL-3.0** | copyleft | — | rejected: wrong platform too |
| `sergiosaint/SWIRL`, `mrneo240/openmenu` | "Other" | unclear | unclear | rejected: unreadable terms, native Dreamcast target |

## What this means for a commercial deployment

1. **No console firmware, BIOS, encryption key or NAND dump is shipped, and
   none will be.** Nothing in this project boots a real system image.
2. **No proprietary console font is shipped.** Every environment uses the
   typefaces already available on the visitor's machine, chosen per console
   in CSS, or an original style drawn in CSS. `sst.ttf` and the Wii outline
   fonts found in the audit are not redistributed.
3. **No console recording is shipped.** Every startup and menu sound in this
   project is synthesised at runtime with the Web Audio API. No mp3 or wav
   from any audited repository is included, and no sound is described as the
   original one.
4. **No publisher key art is shipped.** Cover art is generated as SVG data
   URIs at runtime from palette and motif data (`game-library/cover-art.js`);
   it is original artwork, not a reproduction of a retail cover. Games shown
   come from this project's own server.
5. **No third-party code is vendored today.** The audit's conclusion is that
   only `360css` fits, and it is recorded here as an available building block
   rather than pasted in, because its Google Fonts import and its scope
   (control chrome) would add a network dependency and a second visual
   language without replacing anything.
6. **No endorsement is implied.** Console and company names are trademarks of
   their owners and appear only to label catalogue entries. Aigameria is not
   affiliated with Sony, Microsoft, Nintendo, SEGA, Atari, Valve, NEC, SNK or
   Commodore, and nothing in the interface claims otherwise.

## If a candidate is adopted later

Then, in the same change: add its row to `asset-sources.md` with the exact
files taken, the commit SHA, the licence text file kept beside the code, and
any attribution the licence requires. A vendored file without that row does
not go in.
