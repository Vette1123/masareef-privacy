# 2026-12-01: the policy read against the code

## What
A public question about encryption, one sentence and PDPL led to a line-by-line audit of
`index.html` (EN and AR) and `delete-account.html` against the app and server code.

## Mistakes
- The policy drifted: "starting with the next release" stayed after 1.151.0 shipped, an
  exception named tables that no longer exist, and AhaSend, kitties and invites were missing.
- "Leaked a non-bank message" read as a breach. It was a parsing rule on the phone.
- "Only the error type, never its message" was false: the message was always sent.
- The first reply draft repeated the stale old-table exception because it came from the
  policy instead of the code.
- The Arabic table rows were shorter than the English ones, so Arabic readers were told less.

## What worked
Exact-match edits that fail unless each passage is found once, both languages in one script.

## Rules
- A feature that stores, sends or keeps something changes this page in the same unit of work.
- "Next release" lines are removed on the day that release is live.
- Both languages carry the same rows.
