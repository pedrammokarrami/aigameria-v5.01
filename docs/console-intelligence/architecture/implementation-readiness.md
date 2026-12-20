# Implementation readiness

What the evidence in this folder can and cannot support, console by console.
No readiness percentage is given; the statements are qualitative and bounded
by the sources in `source-registry.json`.

## The one rule for an implementer

- A **VERIFIED** line may be built as recorded.
- An **INFERRED** line may be built, and the code must say it is inferred
  (in a comment or in the honest UI notes the project already uses).
- An **APPROXIMATION** line is a design choice for this project: it is built
  as "our approximation", never labelled as the console's own behaviour.
- An **UNKNOWN** line must not be built as fact; it is either left out, or
  built as an APPROXIMATION and labelled.

## PlayStation 1

- **Can be built from this record:** the screen list (startup, MAIN MENU,
  CD player, memory card) as an inferred reconstruction, marked as inferred.
- **Blockers:** no licensed PS1 interface source; no original reference was
  read. Every controller, animation and audio line is inferred at best.
- **What would raise it:** an opened demo or an official manual page read
  directly (a licence-compatible reference) — not a screenshot of firmware.

## PlayStation 2

- **Strongest evidence of the six:** the ps2ui screen list (boot, Browser,
  System Configuration, Version Information, memory-card browser) and its
  token table were read in phase 1. The GitHub API licence field on
  2026-12-16 reports "other"/NOASSERTION against the phase 1 MIT reading:
  the licence must be re-read before any code or token is reused.
- **Can be built from this record:** the screen names and their order as
  VERIFIED; the Browser's two icons and a disc list as VERIFIED screens
  with INFERRED arrangement.
- **Blockers:** transitions, focus motion, timings, memory-card behaviour
  and controller mapping are all UNKNOWN/INFERRED.
- **Do not touch** `apps/web/console-os/playstation/ps2/ps2.js` from this
  mission: it is out of scope here.

## PlayStation 3

- **Can be built from this record:** the category set (Users, Settings,
  Photo, Music, Video, TV/Video services, Game, Network, PlayStation
  Network, Friends) as VERIFIED from the official manual's page listing in
  a search result; the "horizontal category row + vertical item column"
  structure as INFERRED.
- **Blockers:** the manual page itself was not opened; the button roles and
  the top-right info area come from an AI-written search summary (LOW).
  Item order inside each category, submenu contents, transitions and
  animation timings are UNKNOWN.
- **Best next step:** open `iMoDzF4N4T1K/PlayStation-3-XMB-Web` (MIT) or a
  directly-read manual page. Neither was done here.

## PlayStation 4

- **Can be built from this record:** the boot gate ("Press PS button or
  space"), header composition (clock, user, trophies), horizontal tile row
  and gamepad-to-`navigator.getGamepads()` wiring as VERIFIED rendered
  behaviour of a recreation (S03/S04) — VERIFIED as *what the recreation
  does*, INFERRED for the original console.
- **Blockers:** the recreation's assets (font, artwork, mp3s) are not
  covered by MIT and may not ship; What's New, Library, Notifications,
  Settings, Store, Profile, Quick Menu and Storage are UNKNOWN here.
- **Do not copy** the recreation's sounds or font.

## Xbox 360

- **Can be built from this record:** 360css (MIT) as an optional chrome
  block — not vendored here; the chrome proportions and the green focus
  gradient as VERIFIED from its demo rendering.
- **Blockers:** the Blades dashboard has no licensed implementation
  (`ZivvoZ/dashx360` is unlicensed, Windows C#, and its source was **not**
  inspected for this mission). NXE structure comes from a MIT-code repo
  whose artwork and sounds its own licence excludes. Guide button, memory
  units, animations and transition timings are UNKNOWN.
- **Blades is the target**, per the project's own earlier decision; the
  Metro and NXE dashboards are separate screens and must not borrow
  Blades chrome.

## Nintendo Wii

- **Can be built from this record:** the channel grid shape, the top bar
  (Wii left, clock/date, Mii right) and the channel names Photo,
  Forecast, News, Wii Shop as seen in an unlicensed recreation demo
  (rendered in a browser, so VERIFIED for what rendered only). The
  documented channel vocabulary (Disc, Mii, Photo, Wii Shop, Message
  Board, Wii Options) from the project's earlier record.
- **Blockers:** no licensed Wii menu code; no WAD may be required (the
  CC0 canvas project cannot render without one); Wii.JS is GPL-3.0;
  `wii-tv`'s optional pack's faces, icons and sounds are not covered.
  Mii Channel, Photo Channel, Message Board, Wii Settings and data
  management screens: UNKNOWN here. Pointer behaviour and transitions:
  INFERRED.
- **Closed services:** the Wii Shop closed in 2019; a representation must
  carry its closed status and never imply an online service still works.
