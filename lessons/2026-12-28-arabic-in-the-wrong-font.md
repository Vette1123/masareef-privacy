# Arabic in the wrong font

## What
Every Arabic headline on the site was drawn in Times New Roman on Windows, and the footer headings,
table headers and install facts had their letters pulled apart. Both are fixed in `partials/theme.css`
and `go.template.html`. The Egypt and Saudi net salary calculators went out in the same push.

## Mistakes
- The Arabic headline asked for weight 800. Windows answers that with Segoe UI Black, which has no
  Arabic, and falls back to Times New Roman. Nothing in the CSS looks wrong, so it stayed unseen.
- Letter spacing set for English headings had no Arabic exception.

## What worked
- `CSS.getPlatformFontsForNode` in Chrome names the font that drew each element.

## Rules
- Arabic stays at weight 700 or below and takes no letter spacing. `scripts/design.test.mjs` holds both.
