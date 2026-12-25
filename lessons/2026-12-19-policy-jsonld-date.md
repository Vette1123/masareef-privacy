# Policy JSON-LD date left behind

## What
- `index.html` was updated on 19 Dec in both languages, but the JSON-LD `dateModified` stayed on 17 Dec. The
  portfolio's `check:legal` caught it on the live page.
- `scripts/policy-dates.test.mjs` now fails when the three dates differ. It runs in Site checks, before publishing.

## Mistakes
- The date is typed in three places, and only a check in another repo compared them, after the page was live.
- The test read `index.html` only. On 25 Dec `delete-account.html` was updated and its JSON-LD stayed on 17 Dec, the
  same fault on the next page. The test now reads the policy, deletion and terms pages.

## What worked
- Seeing the test fail on the live file before correcting the date.

## Rules
- A legal page edit moves three dates on that page: English, Arabic and JSON-LD `dateModified`.
- A guard written for one page covers every page of its kind.
