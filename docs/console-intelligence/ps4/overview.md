# PlayStation 4 — overview

- Console id: `ps4`. Current project module: `apps/web/console-os/playstation/ps4/`
  (head `18ad7ab`, not modified by this mission).
- Evidence status: **partial reference.** The strongest source is a
  recreation with a verified demo (`d4v1-sudo/Ps4-UI`, MIT code, S03/S04),
  whose rendered boot gate, header, tile row and gamepad wiring were
  recorded in phase 1 (S24). It is a recreation, not original material,
  and its font (SST), artwork and mp3s are **not** covered by its licence.

## What is VERIFIED (what was rendered / read)

- The recreation's demo (S04) opened on a boot/profile gate reading
  "Press PS button or space", with the game row and header behind that
  gate; gamepad navigation is wired to `navigator.getGamepads()` (S24).
- The recreation's header (clock, user, trophies), the horizontal tile
  row of same-size tiles and its keyboard/gamepad navigation (S24).
- The project's own PS4 module currently renders 3 tiles from the server
  data, keeps the store open/Escape (S24 tests) — this is the project's
  own APPROXIMATION, not PS4 evidence.

## What is INFERRED

- The home composition: profile avatar and name top-left, clock and power
  top-right; one horizontal row of same-size tiles with the selected tile
  centred; below it the selected game's title, meta and a Play/Details
  strip (S24).
- Navigation: left/right moves the row with the selected tile centred;
  down enters the detail/action area; Cross opens (S24).
- The selected tile is raised and ringed; the strip shows the selection's
  title (S24, reference motion described).
- The documented home also exposes What's New, Library, Notifications,
  Settings, Store and Profile as separate destinations (S24: "documented
  by the hardware; not in the reference demo").
- Settings and the Quick Menu open over the home; the PS button opens
  the Quick Menu; Settings → Storage holds save data per game (S24).
- The startup shows a PS profile gate before the home (S24, reference).

## What is UNKNOWN

- What's New, Library, Notifications, Settings, Profile, Quick Menu and
  Storage screens: their contents, layout and behaviour.
- The tile row's exact proportions, cover art treatment, and the details
  strip's wording.
- Whether the original has a boot logo/animation before the gate, and its
  timing.
- Every transition duration/easing; whether the row uses a carousel effect.
- Controller mapping beyond D-pad and Cross/Circle, and the share button.
- Sound contents (the recreation's mp3s are unlicensed recordings; they
  must not be copied nor used as evidence).

## Screens identified

`ps4.gate`, `ps4.home`, `ps4.details`, `ps4.whatsnew`, `ps4.library`,
`ps4.notifications`, `ps4.settings`, `ps4.store`, `ps4.profile`,
`ps4.quickmenu`, `ps4.storage` (11).
