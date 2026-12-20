# PlayStation 2 — user journeys

Each step carries its evidence label. UNKNOWN steps are holes in the
record, not instructions.

## J1. Power on → browser

| # | Step | Evidence | Source |
|---|---|---|---|
| 1 | Power on: deep blue ground with drifting translucent cubes, then the PlayStation 2 wordmark | INFERRED | S01, S24 |
| 2 | The boot ends at the browser, whose icon row shows Browser and System Configuration above the disc list | VERIFIED (screens exist) / INFERRED (order and layout) | S01, S24 |
| 3 | Can the boot be skipped? | UNKNOWN | — |
| 4 | Boot duration | UNKNOWN | — |

## J2. Browser → disc → back

| # | Step | Evidence | Source |
|---|---|---|---|
| 1 | Left/right moves across the icon row and the disc list | INFERRED | S24 |
| 2 | The selected icon lifts / the selected disc row takes the bright border and glow | INFERRED | S24 |
| 3 | Cross on a disc opens its details | INFERRED | S24 |
| 4 | What the details show (fields, layout) | UNKNOWN | — |
| 5 | On the detail screen, which button starts the disc | UNKNOWN | — |
| 6 | Circle leaves the detail screen back to the browser | INFERRED | S24 |

## J3. Browser → System Configuration → Version Information → back

| # | Step | Evidence | Source |
|---|---|---|---|
| 1 | Move to the System Configuration icon, Cross opens it | INFERRED | S24 |
| 2 | The screen shows a clock and a version information entry | VERIFIED (screen names) / INFERRED (contents) | S01, S24 |
| 3 | Cross on Version Information opens the version screen | INFERRED | S24 |
| 4 | Circle leaves Version Information to System Configuration, then to the browser | INFERRED | S24 |
| 5 | Can the clock be changed from this screen? | UNKNOWN | — |

## J4. Browser → Memory Card → saves → back

| # | Step | Evidence | Source |
|---|---|---|---|
| 1 | A memory card entry exists in the browser | VERIFIED (entry exists, ps2ui screen list) | S01 |
| 2 | It is opened with Cross | INFERRED | S01 |
| 3 | Saves are listed and counted in blocks; a card is 8 MB | INFERRED | S24 |
| 4 | Whether saves can be deleted, copied or the card formatted | UNKNOWN | — |
| 5 | Which level Back returns to | UNKNOWN | — |

## J5. A disc in the drive at power-on

Whether the original boots a disc directly or shows the browser first
is not evidenced in the sources read: UNKNOWN. A future source must
answer this before an implementation claims it.

## What is deliberately not written

- A "settings change" journey beyond the clock/version: the original
  System Configuration exposes more is UNKNOWN, and not invented.
- A store or network journey: not recorded for the PS2 browser in the
  sources read.
- Transition timings and sound contents.
