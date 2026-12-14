# Site CI gates: every check runs, and publish waits for them

## What
- `site-checks.yml` now also runs `build-pages.mjs --check` and `node --test "scripts/*.test.mjs"` (the bare directory form fails on Node 22 in CI), and is a reusable workflow (`workflow_call`).
- `publish.yml` has a `checks` job that calls it; `build` needs it, so nothing publishes past a failing audit.
- `404.html`: the message is an `<h1>`, plus a meta description and `dir="ltr"` (the Arabic line already had `lang`/`dir="rtl"`).
- `delete-account.html` has two `<h1>`, one per language section; the other language is `display:none`, so it is out of the outline. Left as is.
- `og.jpg` kept: portfolio-v1 (`lib/app-pages.mjs`) copies it to `go-img/site-og.jpg`, and `go.copy.json` names it. Pages never link it directly, which made it look orphaned.

## Mistakes
- The handoff called `og.jpg` orphaned from a grep inside this repo only. The consumer is in another repo.
- Two checks existed for days that no push ran.

## What worked
- Running every gate locally first (all green) before wiring it into CI.

## Rules
- Before deleting a file in a repo that another repo mirrors, grep the mirror's copy script.
- A check that is not in CI does not exist; a deploy that does not wait for it does not either.
