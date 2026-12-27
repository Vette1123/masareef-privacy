# A policy paragraph in one language

## What
- The 1.178.0 push added "Automatic spreadsheet" to the English privacy policy and moved the English date. The
  Arabic half kept the old date and had no such paragraph, and the JSON-LD date stayed on 26 Dec.
- The Arabic paragraph is in, the three dates are 27 Dec, and `scripts/policy-dates.test.mjs` now also counts the
  paragraphs, list items, table cells and bold labels of both halves.

## Mistakes
- The prepared text in the app repo's `docs/NEXT-RELEASE.md` was English only, so the release step had nothing to
  paste for Arabic.
- The date test stopped the publish job here, but mohamedgado.com is rebuilt by its own workflow, which does not wait
  for the tests. The half-done policy was live for over an hour behind a red X.
- The date test alone could be made green by moving two dates. It said nothing about the missing paragraph.

## What worked
- Reading why the run was red, not only that it was: the date was the small half of the fault.

## Rules
- Prepared policy text is written in both languages before release day.
- After a push here, read the Publish run. A page being live does not mean the checks passed.
