# Console visual audit

What this document is: an honest comparison of each console home against what
the hardware it names actually looked like, plus a list of the defects a real
browser pass found. It does **not** claim pixel accuracy anywhere, because no
pixel comparison was performed.

**Commit audited:** `e146a8c` on `feature/console-audit` (the deployed page is
`1b4c0bb` on `main`; the console code is identical).

## Method, and its limits

- **Done:** each home was opened in a real browser at 1280×800, screenshotted,
  and described structure by structure through an independent inspection pass
  that clicked the manufacturer marks, booted the consoles and read the
  rendered result. The screenshots are in the chat's scratchpad from the turn
  that took them.
- **Not done:** no reference photograph or capture of real console firmware
  was opened side by side with our render. So every "matches / does not match"
  below is a judgement from documented knowledge of the hardware, not from a
  measured overlay. That distinction is the whole point of this file.
- **Not done:** no animation comparison. The browser ran in the background
  (static paint), so no mid-boot frame or transition was observed.

## The reference problem, stated plainly

The brief asks for "trustworthy visual references" and a comparison "using
matching viewport dimensions". That cannot be done honestly here:

1. Screenshots of console firmware are copyrighted by Sony, Microsoft and
   Nintendo. Storing them in this repository as comparison baselines would be
   redistributing protected material, which `docs/console-research/license-audit.md`
   rules out.
2. The licensed open-source projects that do document these interfaces
   (`t1mdurden/ps2ui` for PS2) cover PS2 only. Nothing equivalent was found
   for the Xbox dashboards.

So the comparison below is against **written, documented characteristics** of
each dashboard — layout idiom, information architecture, palette, type
behaviour — and the reference images are not stored. Where a claim would need
a photograph to settle, it is marked **unverified**.

## Xbox (2001) — Original Xbox dashboard

**What it claims:** a 2001 Original Xbox home, labelled "XBOX · 2002" in the
hero card.

**What it renders:** a black screen with a deep-green radial glow rising from
the bottom centre; a top bar with the green orb mark, "XBOX", a green-outlined
SEARCH, a grey Store pill and a clock; a left column headed "MEMORY" with four
titles; a 280×392 hero card with a green gradient and faint grid lines; below
it the genre, title, developer/year/size and an "Ⓐ Select · Ⓑ Back" hint.

**Against the real 2001 dashboard:**

| Characteristic | Real 2001 dashboard | This render | Verdict |
|---|---|---|---|
| Layout idiom | a sparse, beveled, embossed "blade"-era menu with a large left menu and a memory/audio area | a flat modern launcher: header + list + one hero card | **does not match** |
| Palette | black with the signature green glow | black with a green glow | matches |
| Menu vocabulary | Memory, Music, Settings, Xbox Live as large icon rows | a text list headed MEMORY | partial |
| Bottom strip | a persistent status strip along the bottom | absent | **missing** |
| Logo treatment | the orb with its glow, large | small orb, correct colour | partial |

**Defects found:**

1. **Text overlap.** The card's own footer line "XBOX · 2002" sits on top of
   the second line of the two-line title "Crimson Sector". Visible in the
   screenshot.
2. **The right half of the screen is empty.** Everything right of x≈700 is
   bare glow; nothing occupies y 560–745. On a 1280×800 canvas this reads as
   an unfinished page, not a sparse dashboard.
3. **Two different button treatments** in one bar: SEARCH is a green outline,
   Store is a grey pill.

**Classification: C — partial reconstruction.** The palette and the memory
menu are recognisably of the era; the layout idiom is a modern launcher, and
the empty half plus the overlap keep it from being high-fidelity.

## Xbox One (2013)

**What it claims:** a 2013 Xbox One home.

**What it renders:** near-black with a faint green vignette; a top bar as
above; one oversized hero tile (775×578) with a green gradient and two
translucent triangles, its genre/title/meta inset bottom-left; a row of four
small 45×74 tiles beneath it; a right-hand column of three recent items with
thumbnail, title and genre.

**Against the real 2013 dashboard:**

| Characteristic | Real 2013 dashboard | This render | Verdict |
|---|---|---|---|
| Information architecture | a dense Pins grid: a large Home tile, a top icon row, a multi-tile featured block, a right activity column | one hero + four small tiles + a three-item column | **partly matches** — the right column and the pin strip are the right idea |
| Density | high; the screen is full | the bottom third and the right edge are empty | **does not match** |
| Palette | dark with green accents | dark with green accents | matches |
| Tile proportions | mixed large and small, aligned to a grid | one huge tile, one small row, no shared grid | partial |

**Defects found:**

1. **Ghost duplicate text.** A very dark, large "Titan Rise" renders behind
   "Northwind Games · 2014", so the title and the metadata collide.
2. **No heading on the right column**, and it starts under the Store pill
   without aligning to anything on the left.
3. **The bottom and right of the screen are empty.**

**Classification: C — partial reconstruction.** The right-hand recent column
and the small pin tiles are the correct 2013 idiom; the density and the grid
are not.

## Xbox Series X|S (2020)

**What it claims:** the current Series X|S dashboard.

**What it renders:** near-black teal with a faint diagonal streak; a top bar
whose SEARCH is grey-outlined (inconsistent with the other two consoles); a
large headline block (genre, a ~52px title, metadata); a row of four cards
(~226×306) along the lower left with art, title and a "SERIES X|S · year" line;
and the title and genre repeated again under each card.

**Against the real current dashboard:**

| Characteristic | Real current dashboard | This render | Verdict |
|---|---|---|---|
| Structure | a multi-row scrolling tile grid under a rounded glass top area, with a guide row | a headline block plus one card row | **partly matches** |
| Typography | very large, light-weight titles | a ~52px title | matches |
| Density | the screen is filled by rows | the upper band and the right column are empty | **does not match** |
| Card treatment | rounded, art-forward | square-ish, art-forward | partial |

**Defects found:**

1. **Every card repeats its title and year twice** — once inside the art, once
   in the caption beneath. Confirmed in the screenshot: "Vesper Hollow" appears
   inside the card and again under it, on all four cards.
2. **Placeholder dashes.** Each card shows a small white "—" at its top-left,
   which reads as an unfinished glyph rather than an icon.
3. **The headline repeats the first card's title** with no label marking it as
   a featured echo, so it reads as duplication.
4. **The upper-right band and the right column are empty** — roughly the top
   half of a 1280×800 screen holds one title block and nothing else.
5. **SEARCH is grey here and green on the other two consoles** — the same
   control, two treatments, across one family.
6. **A long title breaks the card grid.** "Kingdom of Glass" wraps to two lines
   while the other three stay on one, so its genre line sits lower than its
   neighbours' and the row reads as misaligned.

**Classification: C — partial reconstruction.** It is the closest of the three
to its era's typography, but the grid density and the duplication keep it out
of B.

## Defects that cross all three

1. **The generation/model chooser is unreachable.** The product row boots on a
   single click; the chooser is wired to the stage's Power on button, and the
   stage only shows on a `'consoles'` screen that `wall.js` never assigns. A
   visitor is therefore never offered a generation or model choice, which is
   what the product line was built to provide.
2. **The manufacturer tile label is truncated**: the Series tile reads
   "XB… SERIES X|S".
3. **The manufacturer panel leaves a large empty area**: four tiles in a 3+1
   arrangement, with the rest of the panel bare.
4. **All three homes are top-heavy and left-heavy**, leaving 30–50% of a
   1280×800 screen empty.
5. **Search and Store use two different visual treatments** in every top bar.

## What would raise a console from C to B

Concretely, and in this order:

1. Fill the empty region. A dashboard that leaves half the screen bare is the
   single biggest authenticity failure, and it is a layout problem, not a
   palette problem.
2. Remove the text collisions (the 2001 card footer, the One's ghost title,
   the Series' duplicated captions).
3. Give each generation its own density: 2001 sparse with a bottom status
   strip, 2013 dense with a real pin grid, 2020 multi-row.
4. Make the chooser reachable so the generation/model step actually happens.
5. Then, and only then, is a reference comparison worth doing — and it needs
   licensed or self-captured baselines, which this repository does not have.

## Evidence

Screenshots taken from the deployed page during this audit, in the chat's
scratchpad:

| File | Shows |
|---|---|
| `boot-9s-in.jpg` | the Original Xbox home, with the card-footer overlap and the empty right half |
| `xbox-one-home-after-boot.jpg` | the Xbox One home, with the ghost title over the metadata |
| `xbox-series-x-s-home-as-deployed-for-the-visual-audit.jpg` | the Series home, with duplicated captions, the placeholder dashes, the empty upper band and the wrapped "Kingdom of Glass" title |
| `after-clicking-microsoft-xbox-manufacturer.jpg` | the manufacturer panel with the truncated Series label and the 3+1 tile arrangement |

## Honest summary

No console in this project is **A** (authentic source reused and verified) or
**B** (high-fidelity reference-based reconstruction). Every console is **C**
at best: an original implementation that takes the palette, the vocabulary and
some of the structure of its hardware, with documented layout gaps. The three
Xbox generations audited here are C, and the specific reasons are listed
above. Claiming otherwise would be exactly the false success this audit exists
to prevent.
