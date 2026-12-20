# Usable repositories after Phase 2

What each candidate really contains, from the files read today or from
the Phase 1 record where stated. "Usable" means inside this project's
rules: zero-build static page, no framework, no vendored unlicensed
assets, no emulator, no console firmware.

## Usable as the PS2 reference of record — yes

**`t1mdurden/ps2ui`** — https://github.com/t1mdurden/ps2ui (S01)

- Licence: **MIT**, resolved (`phase2/ps2ui-licence.md`). Its clean-room
  note claims it ships no Sony assets; no mark or capture was seen in
  the file list read.
- What is there: React + TypeScript UI kit (not droppable into a
  zero-build page), iOS-style framing at 4:3, five screen components,
  tokens and design briefs; behaviour, keys, timings and layout rules
  read in Phase 2.
- Use: **structure, behaviour and tokens as documented reference.**
  If any code is copied later, keep the MIT notice and attribution.
- Reuse verdict: reference now; MIT makes later code reuse legal but
  pointless for this page's build model.

## Usable as an Xbox 360 chrome block — optional, not taken

**`tarmo1/360css`** — MIT stylesheet, control chrome only (Phase 1
record, not re-read). It adds a Google Fonts `@import`; it has no
dashboard. Usable as a building block; not adopted here.

## Usable as colour and wave reference only — no code

**`iMoDzF4N4T1K/PlayStation-3-XMB-Web`** (S15)

- Licence: MIT for code; `NOTICE.md` puts all `img/` assets under
  "All rights reserved". It derives from `linkev/PlayStation-3-XMB` (MIT)
  and an Alphardex CodePen.
- What it is: a WebGL waves background + two-tab settings panel, **not
  an XMB interface**. No category bar, item columns or navigation.
- Use: its README's colour table and its reference to
  `psdevwiki.com/ps3/Template:XMB_colors` and `Lines.qrc` help a PS3
  wave study; no code, and **no `img/` asset** may be taken.

## Not usable (no licence, copyleft, assets excluded, or not an interface)

| Repository | Why not |
|---|---|
| `d4v1-sudo/Ps4-UI` | MIT **code**, but its `sst.ttf` font, ~15 MB of game artwork and four mp3 recordings are not covered. Read for navigation structure only; nothing copied |
| `zuvv/WiiMenu` | no licence; ships `public/sounds/*.wav` and `public/music/*.mp3` (possibly real recordings) — may not be copied |
| `Tomoeko/Wii_Menu_HTML` | CC0 code, but cannot run without a user-supplied System Menu WAD; Nintendo artwork excluded |
| `andrewplus/Wii.JS` | GPL-3.0, desktop-only per its README |
| `MauroProto/wii-tv` | licence "Other"; optional pack's original faces/icons/sounds excluded |
| `mfrafael/xenia-dashboard` | MIT code only; NXE artwork/sounds explicitly excluded; no demo |
| `ZivvoZ/dashx360` | no licence, Windows C# — nothing may be reused |
| `TheGammaSqueeze/xmb-web`, `mustafaHTP/ps3-xmb-menu`, `menonparik/xmb-on-web`, `gilbert-p/xbox_dashboard`, `billyx86/wii-home-menu` | no licence |
| `noxelisdev/PS1_Startup_Remake` | no licence; startup only |
| `forzayt/PS5_Web_UI` | demo 404; not in scope |
| PS1/PS2/PS3/PS4/Wii emulator projects | emulators, out of scope (this product ships no emulator, BIOS loader or ROM runner) |

## What this means

For the six consoles in scope, the only repos with a usable licence and
a real interface source are ps2ui (PS2, MIT, React) and, in a smaller
way, 360css (Xbox 360 chrome, MIT, CSS). Everything else is either
unlicensed, excludes its assets, or is not an interface.
