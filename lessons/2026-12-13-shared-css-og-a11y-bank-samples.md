# One stylesheet, canonical og:image, an a11y audit, bank samples

## What
- 4.5: bank, hub and feature pages link `go-img/site.<hash>.css` (theme + lang + the generator's own
  rules) instead of ~30 KB of inline CSS each. Old hashes are pruned on every build.
- 4.4: every `og:image` / `twitter:image` is `https://www.mohamedgado.com/projects/masareef/go-img/site-og.jpg`.
  `seo.mjs` fails on any other host.
- 4.7: `scripts/a11y.mjs` (no dependency: this repo has no package.json and CI installs nothing) checks
  lang, title, one `<main>`, duplicate ids, alt, link/button/field/iframe names, heading skips, zoom lock,
  dead `#` targets and aria references. It runs in `site-checks.yml`. All 2,849 pages passed on first run.
- 4.1: the per-bank example alert already exists (`scripts/lib/bank-page-alerts.json`, 81 banks, each
  parsed by `bankPageAlerts.test.ts`). The only Arab-market bank with a fixture wording and no alert was
  `arab-bank-eg`; added. A guard test now fails when a new fixture leaves a bank without one.

## Mistakes
- First patch script failed silently on CRLF checkouts: normalise `\r\n` before string replace.
- The shared-tree stash command is guard-blocked; red/green is done by copying the one file to `$TEMP`.
- `rg -L` follows symlinks; it is not "files without match" (`--files-without-match`).
- The first "red" of the guard test was a jest error (dynamic import needs `--experimental-vm-modules`),
  not the real failure. A red counts only when it fails for the stated reason: the guard lives in the
  node test file.
- The app generator imports privacy's `scripts/partials.mjs` from the `--out` dir, so privacy lands
  first and its checkout is pulled before the generator runs.

## What worked
- Proving the audit with a real page: strip one `alt` in `terms.html`, exit 1, restore, exit 0.
- Checking inline CSS equals `site.css + bank.css` byte for byte before switching to the link.

## Rules
- 4.1 is capped by data, not code: 201 Arab-market banks have no public wording to quote, and a
  wording invented for them would be false copy. More samples need new real fixtures first.
- Axe, contrast and focus order need a browser; the markup audit does not replace one.
