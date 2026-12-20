# PlayStation 1 — version differences

Nothing here is treated as one universal PS1 interface.

## Hardware revisions (SCPH model numbers)

| Difference | Recorded behaviour | Evidence | Source |
|---|---|---|---|
| Browser text and music player differ slightly between SCPH-1001 and SCPH-9000 | A behaviour difference is recorded, but its content (which text, which player detail) is UNKNOWN | INFERRED | S24 |
| DualShock with analogue sticks is later hardware than the first controller | A pad difference exists; whether the browser uses the sticks at all is UNKNOWN | INFERRED | S24 |
| Region (NTSC/PAL) label differences | UNKNOWN | UNKNOWN | — |
| BIOS date/time screen (Set date/time from the shell, not the browser) | Recorded as a BIOS matter, not a browser screen; its UI is UNKNOWN | INFERRED | S24 |

## What this means for an implementation

- One PS1 module may not silently assume the last revision's wording.
- The `playstation` family convention (Cross confirms, Triangle/Back)
  is used here as an INFERRED family convention, not a measured PS1 fact.
- If a future source names a revision, split the screen record per
  revision in this file before changing the implementation.
