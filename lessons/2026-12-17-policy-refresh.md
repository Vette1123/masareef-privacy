# 2026-12-17: policy refresh against HOW-IT-WORKS

## What happened
Read the policy, terms and deletion page against `docs/HOW-IT-WORKS.md` and the code shipped since the 9 Dec
update (1.159 to 1.172). Added Tags, People (Allowances) and Talk back; dropped a stale "next release"
on error-message masking (live in `lib/analytics/maskError.ts`); gave the deletion page an iPhone line.

## Mistakes
- Three features (Allowances 1.159, Talk back 1.163, Tags) shipped without a policy line, so the sync table
  was missing two record types and section 10 called every notification a known list.
- Files are CRLF: an exact-match script written with `\n` found nothing until it normalised line endings.
- "Next release" wording survived a release again (same as 2026-12-01).

- The first pass kept section 1's "until the next app release, the texts of up to 25 recent messages" outside encryption. The app had already sealed them (lib/nav/routeText.ts openSealed), so the line was stale; fd04e6c8c removed it in both languages. A dated "until the next release" in a policy is a promise to re-check: grep for it on every refresh.

## What worked
One script that asserts each passage appears once, both languages together, CRLF-aware.

## Rule
- A new synced entity or notification kind edits sections 4/10 in the same unit of work as the feature.
- Grep the pages for "next release" at every refresh and prove each in code.
