# One publish per push, and no red X on a good commit

## What
11 of the last 60 runs were "pages build and deployment: cancelled". Pages now publishes from
`publish.yml` (build_type workflow): date the pages, commit the dates, deploy once. The
portfolio hook's burst runs end green instead of cancelled.

## Mistakes
The dates commit republished Pages by design, so the branch build of the real push was always
racing it. It was read as harmless because the site ended up right; the commit list showed red.

The first version uploaded and deployed in one job: the artifact list had not caught up and the
deploy found none. Upload and deploy are two jobs.

## What worked
Counting conclusions over the last 60 runs before reading any log: none had failed.

## Rules
A workflow that pushes to main must own the deploy too. Two builders on one branch cancel each other.
