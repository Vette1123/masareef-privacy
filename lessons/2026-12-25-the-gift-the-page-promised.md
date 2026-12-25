# The gift the page promised

## What
- The install page told every invited friend they get "a month of Pro free", in both languages. The server has given
  3 days (and 15 extra auto-captures) since 19 Nov 2026. The page now says that, and says to sign in with Apple or
  Google first, because the days of Pro need one of the two when the phone cannot prove itself.
- `scripts/go-copy.test.mjs` fails when the card promises a month, or leaves out the days, the captures or the sign-in.

## Mistakes
- The gift changed twice in the app and the server and nobody searched this repo. The promise stayed wrong for five weeks.
- The edit first landed in the main checkout: a failed `git fetch` broke the `&&` chain before `git worktree add`, and
  the commands after a `;` ran anyway in the wrong folder. It was moved to a worktree before the commit.

## What worked
- Asking both live addresses for the old words, not only the file: GitHub Pages and mohamedgado.com each serve a copy.

## Rules
- A gift or price change greps this repo too: `go.copy.json` holds the words, `scripts/build-go.mjs` writes the pages.
- A script that changes folder starts with `set -e`, so a failed step stops the edits that follow it.
