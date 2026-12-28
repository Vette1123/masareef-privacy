# Links on the narrowest phones (28 Dec 2026)

## What

- On a phone the footer links had a 44 px minimum height and no padding, so a link that wrapped to two lines touched the next one. Two or three links read as one paragraph. They now have 11 px above and below: one line is still at least 44 px, two lines keep their gap.
- On the French pages the menu (Télécharger, Banques, Confidentialité) was wider than a 320 px screen and its last link ran past the bar. At 360 px and under the links take 8 px of side padding and 13 px text.
- Both rules are held by tests in `scripts/partials.test.mjs`, seen failing without the rule.

## Mistakes

- `min-height` was taken as spacing. It is spacing only while the label fits on one line.
- The first measurement read a header hidden for the other language and called every page broken. The check now measures the menu that is on screen.
- The first red run failed on a missing import (`fs` where the file imports `readFileSync`), which proves nothing. It was run again and failed for the right reason.

## Rules

- A tap target gets its height from padding, with `min-height` as the floor.
- Measure the menu in the longest language, not only in English and Arabic.
