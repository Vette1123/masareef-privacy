# The nav keeps the language the reader is shown

## What happened
- Owner on a phone, reading English, tapped a header link (Download, then Privacy) and landed in Arabic. Rule from the owner: the language changes only when the English / العربية toggle is tapped.
- Two causes, both in the pick-a-language path:
  1. The English nav linked `/banks`, which is the ARABIC URL. `lang-pick.js` treats "served the Arabic URL of a one-URL-per-language page" as a request for Arabic, so an English reader who had not toggled was handed Arabic on Banks.
  2. With no stored toggle, every two-language page (privacy, terms, delete-account) fell back to `navigator.language`, so an English page on an Arabic-locale phone (or after a hop between origins, where localStorage is not shared) flipped on the next page.
- Fix: the English nav links `banks/en`; `lang-pick.js` remembers the language it resolved in `sessionStorage` (`masareef-privacy-shown`) and uses it before the phone language. Order now: `#ar-`/`#en-` anchor, toggle (localStorage), crawler, Arabic install/bank URL, last shown, phone language.
- Tests: `scripts/lang-pick.test.mjs` (runs the real file in a `vm` with a fake browser), `scripts/nav.test.mjs` (every built page's nav and brand targets, and the active-page marker).

## Mistakes
- The first diagnosis blamed only the phone-locale fallback. Reading the built pages showed the English nav pointing at an Arabic URL, which breaks even on an English phone. Read the links the page actually ships before theorising about the script.
- Wrote a test expecting the remembered language to beat the Arabic URL rule, then had to drop it: an explicit Arabic URL still means Arabic. The real fix for that case is not linking Arabic URLs from English pages.
- `build-pages.mjs` writes LF; on a CRLF Windows checkout the existing `banks/fr` footer test then fails for a line-ending reason. Convert the rewritten pages to CRLF before running tests locally (CI is LF and unaffected).
- `localStorage` is per origin. github.io and www do not share the toggle; a reader crossing between them still falls back to the session or phone language. Not solved here.

## What worked
- Loading `partials/lang-pick.js` in `vm` with fake `document`, `localStorage`, `sessionStorage`, `navigator` and `location` tests the real shipped code, no browser needed. Red before the fix (4 of 8 failed), green after.
- Fixing the shared header partial and re-running `build-pages.mjs` reached all ~2,890 pages; masareef-app's `pnpm site:banks` reads the same partials, so the generator needed no change.

## Rule
- A nav link in language X points at the page served in language X. Never an English link to an Arabic-only URL, or the other way round.
- A language the reader is shown is remembered and carried by every page; only the toggle (or a section anchor) changes it.
