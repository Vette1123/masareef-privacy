# Phone tables are one card per row

## What

The stacked phone tables of 6 Nov left their caption as `display: table-caption`. Inside a
`display: block` table it shrinks to its narrowest, so the privacy page showed "Data / stored / in /
our / database" one word a line. The caption is now a block in the same media query.

## Mistakes

- The November change was checked for overflow and for its labels, never by looking at the page.
- Three sister sites kept the old sideways scroll for seven weeks after this one was fixed.

## What worked

- Rendering every table at 320, 390 and 700px in both languages, then opening the pictures.

## Rules

- A change to `partials/` or `labelCells` goes to all four privacy repos the same day.
- `display: block` on a table needs `display: block` on its caption.
