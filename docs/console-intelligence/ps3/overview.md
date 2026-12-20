# PlayStation 3 — overview

- Console id: `ps3`. Current project module: `apps/web/console-os/playstation/ps3/`
  (head `18ad7ab`, not modified by this mission).
- Evidence status: **partial reference.** The category list comes from the
  official PS3 User's Guide (`manuals.playstation.net`, S22) as listed in a
  search result; the layout and button roles come from a recreation and from
  an AI-written search summary (S23, LOW). No original manual page was
  actually opened for this mission, and no demo was re-opened.

## What is VERIFIED

- The XMB menu's category set, from the official manual's listing (S22):
  Users, Settings, Photo, Music, Video, TV/Video services, Game, Network,
  PlayStation Network, Friends. The guide covers system software 4.80 or
  later.
- The manual also lists XMB pages on changing the content display, using
  the keyboard and parental control settings (S22 listing).
- A recreation's demo (S14, mustafaHTP/ps3-xmb-menu, **no licence**)
  rendered a warning screen and full XMB column/item text in the DOM in
  phase 1 (S24) — VERIFIED for what rendered, not for transitions.

## What is INFERRED

- The XMB is a horizontal category row across the frame with the active
  category's items in a vertical column beneath it; the row slides so the
  active column stays at the focus (S23, low-reliability summary, plus S24).
- Button roles per the summary (S23, **LOW**, to verify): direction keys
  select, Cross confirms, Circle cancels/stops, Triangle opens an options
  or control menu, the PS button shows the XMB.
- The info area at top right holds the avatar, online friends, text chat,
  messages, date/time, activity indicator and "What's New" when signed in
  to PSN (S23, LOW).
- The wave background belongs to the XMB (S12/S13 canvas recreation and S24).
- Users profile name, Settings showing display/sound/system subsections,
  Game column holding the console's own library (S24).
- Startup: a `PlayStation 3` wordmark, then the wave and the XMB (S24, INFERRED).

## What is UNKNOWN

- Item order inside each category, submenu contents, the XMB cursor
  animation, transitions, timings, sounds, and the PS button's behaviour
  in each screen.
- Whether a screenshot of the wave is animated (the wave "colour is set by
  month" is recorded only as inferred in S24).
- What the Triangle options menu contains in each screen.

## Screens identified

`ps3.boot`, `ps3.xmb.home`, `ps3.xmb.submenu`, `ps3.game.item`,
`ps3.game.search`, `ps3.settings`, `ps3.users`, `ps3.photo`, `ps3.music`,
`ps3.video`, `ps3.network` (11).

## Neutrality note

The recreation projects for PS3 are mostly unlicensed; one MIT repository
(`iMoDzF4N4T1K/PlayStation-3-XMB-Web`, S15) was recorded in phase 1 but
its demo was never opened. Nothing is copied.
