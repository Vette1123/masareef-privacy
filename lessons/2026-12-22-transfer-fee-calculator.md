# Transfer fee calculator

## What
- `features/egypt-transfer-fees` in Arabic and English, generated from masareef-app by `pnpm site:banks`,
  linked from the wallet pages and the other feature pages.
- `scripts/a11y.mjs` accepts a field wrapped in a `<label>` that has words of its own.

## Mistakes
- The app repo's change merged before this repo's checks had seen the generated page. `a11y.mjs` then
  failed on eight fields that were labelled correctly, because it only knew `for=`.
- The first version read a typed `12,5` as 125. Every test had typed clean digits.

## What worked
- Fixing the check, with tests for the wrappers that must still fail, instead of adding ids to please it.

## Rules
- A new kind of generated page runs this repo's five checks before its generator is merged.
