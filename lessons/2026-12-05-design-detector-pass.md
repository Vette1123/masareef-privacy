# Design detector pass on every public page

## What

The impeccable detector, run on the rendered pages at 1280x800 and 390x844, flagged real issues in
the shared partials. Fixed at the source, so every generated page (2,837 of them) picked the
fix up through `build-pages.mjs` and `build-go.mjs`:

- `.note` lost its 3px teal side stripe; the hue moved into a full 1px border.
- The TOC pill lost its glowing side bar (`.toc-pill::before`).
- Light `--faint` `#5f727b` → `#52646c`: 5.3:1 on `--bg-2` (was 4.33, under AA on the hero tint).
- The go page `.kicker` is teal mixed 80% with ink, readable on the tint.
- `.prose` measure 72ch → 66ch; the home page lead tile paragraph capped at 64ch.
- `text-wrap: pretty` on `li, dd, summary, figcaption` as well as `p`.
- An open FAQ row on the go page overflowed by 20px at 390px (see Mistakes).

`scripts/design.test.mjs` pins all of it: red 0/5 on the old partials, green 5/5.
The suppressions in `.impeccable/config.json` are each file-scoped, with the reason written next
to them: the deliberate hero grid, plus two static-only misreads that the rendered scan does
not repeat.

## Mistakes

- **Guessed the overflow fix before measuring it.** `overflow: clip` on `summary` was the first
  fix; `scrollWidth` doesn't care, so the detector still fired. The cause was flex stretch: the
  `+` pseudo-element stretched to the row's full height (54px on a two-line question), and
  turning that tall box 45° pushed its bounds sideways. The fix: an 18px square, centred, with
  `overflow: hidden` and a 4px end inset. Measure in an iframe at the real width first.
- **A replace script with `\n` missed in CRLF files** and inserted bare LF elsewhere. These files
  are CRLF in the working copy; match without line ends, or normalise after.
- **The Chrome tab's resize didn't take**: `innerWidth` read 2560. A same-origin iframe at
  390px is the reliable narrow viewport (cross-origin iframes can't be read).

## What worked

- Rendered scans over static ones for triage: cramped-padding and flat-type-hierarchy fire
  only on the static read.
- Fixing the partial once, then rebuilding, instead of touching generated pages.

## Rules

- Run the detector rendered at both viewports before triaging; suppress only what the rendered
  scan does not confirm, scoped to files, with the reason.
- A rotating icon in a flex row gets a fixed square box and `align-self: center`, never stretch.
