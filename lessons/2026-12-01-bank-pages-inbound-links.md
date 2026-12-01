# Every indexed bank page has inbound links

## What
342 bank pages and the feature pages regenerated: each links the next 4 banks of its country, and banks alone in
their country link each other. No indexed bank page has fewer than 3 links in (110 had one or two).

## Mistakes
None here; see masareef-app's lesson of the same name.

## What worked
`pnpm site:banks -- --check` before the push.

## Rules
Fix links in the generator, never in a page.
