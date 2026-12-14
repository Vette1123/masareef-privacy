# First paint after the shared stylesheet

## What
- 13 Dec's shared sheet (`3a591928`) moved the page background into `go-img/site.<hash>.css`. Until
  that request lands, every bank, hub and feature page paints the browser's white canvas. The
  portfolio's `check:prod` (`lib/first-paint.ts`) flagged 34 live pages on 14 Dec.
- `partials.mjs` `firstPaintStyle()` emits a ~200-byte `<style id="first-paint">` before the
  `<link>`, with the light and dark `--bg` read from `partials/theme.css` (no second copy of the
  colours). `shared-css.test.mjs` now requires it ahead of the sheets and allows no other inline style.

## Mistakes
- Moving CSS out of the head dropped the guard that `dcb689e` (portfolio, 14 Nov) put on every proxied
  page. The fix landed a day later only because the portfolio sweep checks the live pages. Before
  moving a page's critical CSS, run the portfolio's `firstPaintProblems` on one rebuilt page.
- The first rebuild had a second `bank.<hash>.css` and no first-paint style. masareef-app's writer
  (`scripts/site/bank-pages.mjs`) turns every bare `<style>` into a linked sheet. The `id` attribute
  keeps it from matching.

## Rules
- Any page that links its CSS keeps an inline background ahead of the first `<link rel="stylesheet">`.
