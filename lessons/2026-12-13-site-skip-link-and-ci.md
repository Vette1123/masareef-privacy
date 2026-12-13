# Skip link on every page, true README, audits in CI

## What
- The skip link moved from three hand-written pages into `partials/header.html` (EN and AR anchors,
  one hidden by `<html lang>` like the rest of the header), so all 2,849 pages carry it. `.skip`
  CSS already existed in theme.css; it now also hides the other language.
- Every `<main>` has `id="main"`: the app generator (`bank-pages.mjs`), `go.template.html`,
  `404.html`, `threads-callback`.
- README counts and build section corrected: 1,292 banks, 114 hubs, 1,407 HTML files per language,
  1,089 sitemap URLs on www; the build scripts are listed.
- `.github/workflows/site-checks.yml` runs `seo.mjs` and `links.mjs` on push and PR.

## Mistakes
- README said "no build step" for months after build-pages, build-go and the audits existed, and
  its counts (1,203 banks, ~950 URLs) were typed once and never regenerated.
- The two audits had unit tests but nothing ran them on a push: a bad generated page could ship.
- A skip link lived on 3 of 2,849 pages because it was pasted per page, not put in the partial.

## What worked
- Proving each gate red before trusting it: an empty `<title>` makes `seo.mjs` exit 1 ("no title:
  1"); a dead `/banks/does-not-exist` link makes `links.mjs` exit 1 ("broken link (1)"); both
  exit 0 once restored.
- `pnpm site:banks -- --out <dir>` regenerates into a worktree of this repo.

## Rules
- Anything every page needs goes in a partial or the generator, then rebuild.
- A count in a README comes from a command run that day, with the date beside it.
- A check that is not in CI does not exist.
