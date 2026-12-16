# Implementation matrix

Console by console: the strongest candidate the audit found, what is actually
reusable in a zero-build page, what it does not give us, and the decision.

Legend for **Status** in the last column: `LIVE` means the console has a boot
and an environment in `apps/web/console-boot/` and `apps/web/console-os/` and
is reachable from the wall; `NONE` means it is selectable but has no startup
and no environment, so the wall refuses to power it on and says why.

## The decision that governs this table

This page is static: no framework, no build step, no dependency install, and
`fetch` is allowed only inside `apps/web/src/chat`. A candidate written in
React, or one that needs `npm install`, cannot be dropped in without breaking
that. Source that cannot be dropped in is used as **documented reference** —
its proportions, ordering and tokens inform an original implementation — and
that is recorded honestly rather than called a reuse.

## PlayStation

| Console | Candidate | Reusable parts | Missing | Decision | Status |
|---|---|---|---|---|---|
| PS1 | none verified | — | everything | original, from startup references | LIVE |
| PS2 | `t1mdurden/ps2ui` (MIT) | token table (`--ps2-ink-title: #e0e84a`, `--ps2-ink-focus: #4fc3f0`), screen inventory (Browser, System Configuration, Version, memory card), capture-sourced colour notes | React; cannot be vendored | **reference of record**; our PS2 environment is original and follows its screen structure | LIVE |
| PS3 | `mustafaHTP/ps3-xmb-menu` (readable structure), `xmb-web` (visual only) | column/item hierarchy and label set | neither is licensed (`license: null`) | original XMB implementation, structure verified against the live demo | LIVE |
| PS4 | `d4v1-sudo/Ps4-UI` (MIT code) | boot gate behaviour, header composition, horizontal tile row | its font, art and mp3s are not covered by MIT | original; MIT code **not** vendored because the assets cannot follow it | LIVE |
| PS5 | `forzayt/PS5_Web_UI` | — | demo is dead (404) | original | LIVE |
| PSP | `lrusso/PlayStation` (no licence, emulator) | — | not an interface | original, XMB-derived handheld layout | LIVE |
| PS Vita | — | — | everything | original, bubble home | LIVE |

## Microsoft Xbox

| Console | Candidate | Reusable parts | Missing | Decision | Status |
|---|---|---|---|---|---|
| Xbox (2001) | none found | — | everything | original: green band, text menu, single art panel | LIVE (this change) |
| Xbox 360 | `tarmo1/360css` (MIT, plain CSS); `mfrafael/xenia-dashboard` (MIT code, unlicensed assets) | 360css: control chrome proportions and the Xbox-green focus gradient. xenia-dashboard: dashboard-switching idea, **code only** | 360css has no dashboard, no boot, no navigation; xenia-dashboard's `assets/nxe/` may never ship | existing three-dashboard environment kept; 360css noted as an available building block, not pasted in (it would add a Google Fonts network call and a second visual language) | LIVE |
| Xbox One | `gilbert-p/xbox_dashboard` (no licence) | — | unusable | original: pinned hero, recent column, bottom pin strip | LIVE (this change) |
| Xbox Series X\|S | none licensed | — | everything | original: full-bleed backdrop, headline, single sliding shelf | LIVE (this change) |

## Nintendo

| Console | Candidate | Reusable parts | Missing | Decision | Status |
|---|---|---|---|---|---|
| NES, SNES, N64, GameCube | none verified | — | everything | original, cartridge-era layouts | LIVE |
| Wii | `zuvv/WiiMenu` (live, **no licence**); `Tomoeko/Wii_Menu_HTML` (CC0 code, needs a user WAD) | channel-grid proportions verified from the live demo | neither shippable: one unlicensed, one needs console firmware | original channel grid | LIVE |
| Wii U, Switch, Switch 2 | — | — | everything | original | LIVE |
| Game Boy, GBC, GBA, DS, 3DS | — | — | everything | original handheld screens | LIVE |

## SEGA

| Console | Candidate | Reusable parts | Missing | Decision | Status |
|---|---|---|---|---|---|
| SG-1000, Master System, Genesis/Mega Drive, Sega CD, 32X, Game Gear, Saturn | — | — | everything | original per hardware | LIVE |
| Dreamcast | `sergiosaint/SWIRL`, `mrneo240/openmenu` | — | both are C for GDEMU hardware, and SWIRL is explicitly an *alternative* menu | original; SWIRL is never presented as the console's own dashboard | LIVE |

## Atari, NEC, SNK, 3DO, Bandai, classic computers

No licensed web interface was found for any of these. Atari 2600/5200/7800,
Lynx, Jaguar, PC Engine, TurboGrafx-16, Neo Geo, Neo Geo Pocket, 3DO,
WonderSwan, Commodore 64, Amiga and MSX are all original implementations
matched to their hardware character. All **LIVE**.

## Steam, Steam Deck and PC

No candidate. Steam Big Picture, Steam desktop, Deck gaming mode, GOG and
Epic are original. All **LIVE**.

## What this matrix does not claim

- It does not claim any of these environments is pixel-accurate. No
  environment has been through a screenshot-diff against a reference capture.
- It does not claim any third-party code is integrated. Nothing is vendored.
- It does not claim the environments were verified by an automated suite. The
  ones marked `LIVE` have boot and environment modules wired into the
  registries and are reachable from the wall; the ones that could be opened in
  a browser were, and the rest are named as unverified in
  `CONSOLE_ACCEPTANCE_REPORT.md`.
