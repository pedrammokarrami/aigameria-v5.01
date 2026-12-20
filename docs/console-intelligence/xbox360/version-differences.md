# Xbox 360 — version differences

The Xbox 360 had three dashboards; they are kept as separate screens and
never mixed (S24).

| Dashboard | Period | What is recorded | Evidence | Source |
|---|---|---|---|---|
| Blades | 2005 launch | Active blade wide in the centre, other blades narrow tabs either side, vertical list of large rows; four blades recorded (Xbox Live, Games, Media, System) plus a fifth Marketplace the project's note calls an inferred addition | INFERRED | S24 |
| NXE | 2008 | Described as the newer dashboard with avatar and tiles; `mfrafael/xenia-dashboard` models NXE with MIT code and excludes its artwork/sounds | INFERRED (existence) / UNKNOWN (layout) | S07, S08, S24 |
| Metro | 2011 | Later tile-grid dashboard; `ZivvoZ/dashx360` describes a Metro recreation (no licence, not inspected) | INFERRED (existence) / UNKNOWN (layout) | S08, S24 |

## Other differences

| Area | Difference | Evidence | Source |
|---|---|---|---|
| Model (Arcade, Pro, Elite, Slim, E) | Whether the dashboard differs by model is UNKNOWN | UNKNOWN | — |
| Storage (hard drive vs memory unit) | Memory units per profile recorded; the screen is UNKNOWN | UNKNOWN | S24 |
| Region | Whether wording differs by region is UNKNOWN | UNKNOWN | — |
| Project implementation | Three switchable dashboards inside one module (Blades default); the switch itself is an APPROXIMATION | APPROXIMATION | S25 |

**Rule:** NXE and Metro are separate screens and are never mixed into
Blades; a change to one must not borrow from the other (S24).
