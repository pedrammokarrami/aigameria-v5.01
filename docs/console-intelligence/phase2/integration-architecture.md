# Integration architecture proposal (documentation only)

No code is written here. This is how the Phase 2 data can be wired into
`apps/web` later, without a framework, without a build step, and without
changing `ps2.js` in this mission.

## Shape

```
apps/web/console-os/<family>/<console>/
  <console>.js            the screen (unchanged in this mission)
  <console>-data.json     the machine-readable data from this folder
                          (copied in a later, separate mission)
apps/web/console-themes/
  nav-kit.js              a shared navigation/state helper:
                          reads <console>-data.json, owns states,
                          transitions, keys, pending timers
```

## The contract the data gives a future runtime

Each console's prototype JSON carries:

- `states[]` — screen ids.
- `transitions[]` — `{from, event, to, duration_ms?, kind?}`.
- `keys[]` — `{key, event}` mapped to transition events (a bind table).
- `focus` — per state: list length source, columns, wrap flag.
- `timers[]` — self-running transitions (e.g. busy 1300 → done).

A small runtime can then:

1. Hold `{state, cursor, editing, menuIndex}`.
2. On a key, translate it to an `event` with the bind table.
3. Find the first matching transition for `{state, event}`.
4. If it has `duration_ms`, start a timer and ignore input until it
   ends (the PS2 rule read from ps2ui: `if (leaving) return`).
5. Hand focus to the target state.

## What stays a screen's own business

- Layout, colours, typography, grounds — those belong to each console's
  module and its research file.
- Sounds — the project's synthesised cues remain in
  `console-boot/sound.js`; the prototype's audio entries are UNKNOWN
  and must not be filled from unlicensed WAV/mp3 files in the repos read.

## What this architecture must not do

- It must not load a remote URL, a console asset or a ROM.
- It must not put console captures in the repo.
- It must not treat the recreation's source as original evidence: its
  data carries `evidence: "VERIFIED (kit)"` with a scope field, and the
  runtime's comments must say so.

## Where the PS2 data would land

`phase2/ps2-prototype/ps2-prototype.json` follows the
`architecture/universal-data-schema.json` shape (Phase 1): `console`,
`updated`, `evidence_legend`, `screens`, `navigation` and `controller`.
A future mission that copies it into `apps/web` should put it under
`apps/web/console-os/playstation/ps2/` and change nothing else.

## Order of work (only as a proposal)

1. PS2 (data exists, licence resolved).
2. PS4 (keys/gamepad read; original layout still INFERRED).
3. Wii (pointer/cursor read; d-pad and screens still UNKNOWN).
4. PS3 (category set only).
5. Xbox 360 (weakest).
6. PS1 (UNKNOWN).
