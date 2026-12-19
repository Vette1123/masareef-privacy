# Policy JSON-LD date left behind

## What
- `index.html` was updated on 19 Dec in both languages, but the JSON-LD `dateModified` stayed on 17 Dec. The
  portfolio's `check:legal` caught it on the live page.
- `scripts/policy-dates.test.mjs` now fails when the three dates differ. It runs in Site checks, before publishing.

## Mistakes
- The date is typed in three places, and only a check in another repo compared them, after the page was live.

## What worked
- Seeing the test fail on the live file before correcting the date.

## Rules
- A policy edit moves three dates in `index.html`: English, Arabic and JSON-LD `dateModified`.
