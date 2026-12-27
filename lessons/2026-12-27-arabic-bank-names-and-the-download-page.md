# Arabic bank names, and the download page that quotes them

## What
59 Arabic bank pages name their bank in Arabic, with the Latin name beside it, plus their share cards and the
pages that list them. Built by `pnpm site:banks` from masareef-app `main` (PR #991 there).

## Mistakes
- `pnpm site:banks` ends with "commit and push", and I would have: it left `go-ar.html` stale. That page reads each
  bank's name from the `<h1>` of its bank page, so a renamed bank changes it too. `build-go.test.mjs` caught it.
- I then blamed `main` for the stale page because git showed the file untouched. An untouched output with a changed
  input is exactly what stale means: the rebuild's diff was my own STC Pay name.

## What worked
Listing every added piece of the 430-file diff and checking that it holds a new name, before staging the lot.

## Rules
- After `pnpm site:banks`, run `node scripts/build-go.mjs`, then the five checks in `site-checks.yml`.
- To blame older work for a failing check, rebuild and read the diff first.
