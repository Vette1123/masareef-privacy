# The audits read a git worktree as a second site

**What.** With a worktree in `.claude/worktrees/`, `seo.mjs`, `links.mjs` and two tests failed on a site that
was right: every title was a duplicate of its own copy. `scripts/walk.mjs` now lists the files for all three
audits and the theme test, and never enters `.claude/`.

**Mistakes.**
- Three copies of the same file lister. `a11y.mjs` had been taught to skip `.claude/`; the other two had not.
- The worktree of the merged mail policy was left behind for a day, which is what set this off.

**What worked.** Running the audits before pushing, with a real worktree present once the fix was in.

**Rules.** A new audit takes its pages from `walk.mjs`. A merged worktree is removed the same day.
A new feature page also needs its two links in portfolio-v1 `content/projects/masareef.md`: its test fails without them.
