# Console authenticity — phase 2

Branch `feature/console-authenticity`. Target consoles: PS1, PS2, PS3,
PS4, Xbox 360, Wii. **Nothing merged, nothing deployed.**

## Research first

- `research.md` — the search round and licence audit for all six, including
  the new candidates found (PS1 startup remake: no licence; Xbox 360 Blades:
  `ZivvoZ/dashx360` no licence; Wii: `MauroProto/wii-tv` "Other", assets
  not covered). No repository was cloned or built: this device has no shell.
- Six reference specifications: `ps1.md`, `ps2.md`, `ps3.md`, `ps4.md`,
  `xbox360.md`, `wii.md` — 14 areas each, with verified vs inferred marked.

## Implementation order

PS2 and PS3 were the first pair, as asked. The other four wait until PS2
and PS3 pass their tests (below) — not started.

### PS2 (`apps/web/console-os/playstation/ps2/`)

| Screen | Behaviour | Evidence |
|---|---|---|
| System Configuration | opens a real screen from the icon (was a toast): Clock (device time), Screen, Version — labelled **simulated, not Sony firmware** | CI test |
| Memory Card (PS2) | entry in the browser opens a screen listing the **real local save slots** the player writes (`aigameria.console.save.ps2.*`) with bytes, or an honest "No save data on Memory Card (PS2) in this browser." | CI test, writes and removes a slot |
| Input | arrows move the config row, Esc/Back/B closes, click selects a row, touch and pad work | CI test |

### PS3 (`apps/web/console-os/playstation/ps3/`)

| Screen | Behaviour | Evidence |
|---|---|---|
| XMB submenu | a non-game item (Settings, Network, …) opens a panel titled with the item, labelled "Simulated XMB screen — this web rebuild shows the structure; it cannot change the console's own settings." (was a toast) | CI test |
| Profile | Users → the name is editable, saved in localStorage (`aigameria.console.user`), shown in the top bar; typing in the field does not fire the XMB shortcuts (a real bug: "s" opened search) | CI test |
| Transition | submenu branch-in animation, stops under reduced motion; phone layout checked | CI test |

## Grades after phase 2

| Console | Phase 1 | Now | Why it did not rise |
|---|---|---|---|
| PS1 | C | **C** | no licensed reference; no change in phase 2 |
| PS2 | C | **C** | new screens are honest simulations and real local saves, but no capture comparison exists |
| PS3 | C | **C** | submenu and profile are built, but the wave and hierarchy are still unverified against a reference |
| PS4 | C | **C** | not started in phase 2 |
| Xbox 360 | C | **C** | not started in phase 2 |
| Wii | C | **C** | not started in phase 2 |

## Limitations, stated plainly

1. No physical gamepad on a CI runner; synthetic pad tests are labelled as such.
2. No listening test: audio checks only prove calls and oscillators.
3. No firmware capture in the repository; visual checks measure structure.
4. No repository cloned or run locally (no shell on this device).
5. PS2 Version Information and PS3 submenus are simulations, labelled so.
7. PS4 Home panels (What's New, Library, Notifications, Settings,
   Profile) and Wii channels (Mii, Photo, Shop, Message Board, Settings)
   are not built.
8. **No before/after screenshots of the new screens this turn:** the
   repository is a monorepo with its web app at `apps/web`, so it cannot be
   published to a preview from its top level, and there is no shell here to
   run the static server. The CI run's report (traces and screenshots of any
   failure) and the phase 1 screenshots are the visual evidence.

## Acceptance

Commit `d759ae4` on `feature/console-authenticity` (branched from
`c3358ce`; the previous console-audit phase is **not merged into main** —
`main` stays `1b4c0bb` and no merge SHA exists). Backup branch
`backup/console-audit-c3358ce` pushed to origin.

- Desktop job `153561058588` (run 49837291314): **102 passed, 0 failed,
  0 flaky, 2 skipped of 104** in 9.9 m, report artifact uploaded
  (2 files, 292,921 bytes, ID 17019942264).
- Phone job `153561100038` passed (1 m 16 s); coach's tests passed.
- The 2 skipped are the recorded NOT TESTED items (physical gamepad and
  human listening).

