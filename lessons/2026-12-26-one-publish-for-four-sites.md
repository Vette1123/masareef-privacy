# One publish workflow for the four app sites

**What.** `publish-site.yml` (date the pages, publish Pages once) and `portfolio-hook.yml` (rebuild
mohamedgado.com) are reusable workflows here; rafiq-, nafis- and hadeed-privacy call them. The
`site-checks` push trigger is gone, and a push that changes nothing the portfolio copies no
longer rebuilds it (27 of 166 commits in 30 days).

**Mistakes.**
- `site-checks.yml` ran on `push` and `publish.yml` also called it, so every push ran every audit
  twice for weeks. Nobody noticed: both runs were green.
- The one-build fix for Pages landed only here. The three sister sites kept the branch build, and
  18 of 44, 17 of 45 and 10 of 29 of their Pages builds were cancelled by the dates commit.

**What worked.** Comparing every tracked file with what Pages served before the switch: only dot
entries and `_config.yml` were missing, so the archive excludes exactly those.

**Rules.**
- A workflow with `workflow_call` that something on `push` calls has no `push` trigger of its own
  (`scripts/workflows.test.mjs`).
- A CI fix for one app site goes in the shared workflow, where all four get it.
