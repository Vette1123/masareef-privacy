# Lessons

One file per unit of work: `YYYY-MM-DD-slug.md`, sections What / Mistakes / What worked / Rules.

| Date | Lesson | The one thing |
|---|---|---|
| 2026-12-28 | [Arabic in the wrong font](2026-12-28-arabic-in-the-wrong-font.md) | Above weight 700 Windows draws Arabic in Times New Roman: ask the browser which font it used, the CSS looks right. |
| 2026-12-27 | [Arabic bank names, and the download page](2026-12-27-arabic-bank-names-and-the-download-page.md) | After `pnpm site:banks`, run `node scripts/build-go.mjs`: `/go-ar` quotes the bank names from their pages. |
| 2026-12-27 | [A policy paragraph in one language](2026-12-27-policy-paragraph-in-one-language.md) | A policy edit goes in both halves; the test now counts the blocks of each. |
| 2026-12-27 | [Certificate and salary calculators](2026-12-27-certificate-and-salary-calculators.md) | Stage only the generated pages that are true for the released app. |
| 2026-12-26 | [The fees page names the pair](2026-12-26-fees-page-names-the-pair.md) | Between app releases, publish only pages whose facts are in the released app. |
| 2026-12-26 | [One publish workflow for the four app sites](2026-12-26-one-publish-for-four-sites.md) | A CI fix goes in the shared workflow; a called workflow has no push trigger of its own. |
| 2026-12-25 | [Phone tables are one card per row](2026-12-25-phone-tables-as-cards.md) | A stacked table needs its caption set to block, or it prints one word a line; look at the page, a passing overflow check does not show it. |
| 2026-12-24 | [The header's Download opened another page](2026-12-24-download-went-to-a-page.md) | 59 of 132 phone visits that tapped it never reached a store; it now takes the page's own badge link. Read the taps that are not conversions. |
| 2026-12-23 | [The audits read a git worktree as a second site](2026-12-23-audits-read-a-worktree.md) | Audits list pages through `walk.mjs`; a new feature page needs two links in the portfolio |
| 2026-12-22 | [Transfer fee calculator](2026-12-22-transfer-fee-calculator.md) | Run this repo's checks on generated pages before the app repo merges |
| 2026-12-22 | [Six searched-for banks linked](2026-12-22-demand-banks-named.md) | Fix links in the generator, never in a page. |
| 2026-12-20 | [The French footer test failed on Windows only](2026-12-20-footer-test-line-endings.md) | A test comparing two files from disk normalises line endings on both sides. |
| 2026-12-17 | [The nav keeps the language shown](2026-12-17-nav-keeps-language.md) | An English link must point at the English URL, and the language shown is remembered; only the toggle changes it. |
| 2026-12-14 | [Site CI gates](2026-12-14-site-ci-gates.md) | Every check runs in CI and publish waits for it; og.jpg is consumed by portfolio-v1. |
| 2026-12-13 | [One stylesheet, canonical og:image, a11y audit, bank samples](2026-12-13-shared-css-og-a11y-bank-samples.md) | A guard test must fail for the stated reason; 4.1 is capped by real wordings, not code. |
| 2026-12-01 | [One publish per push](2026-12-01-one-publish-per-push.md) | A workflow that pushes to main must own the deploy too, or the two builds cancel each other. |
| 2026-11-29 | [IndexNow ping removed](2026-11-29-indexnow-ping-removed.md) | Only the deploy that makes a page live announces it. |
| 2026-11-01 | [The install page becomes indexable, in two languages](2026-11-01-go-page-indexable.md) | Rules section |
| 2026-11-05 | [The install page tells the app's story](2026-11-05-go-page-story.md) | Rules section |
| 2026-11-06 | [Bank pages in English, and the policy's Contents marks where you are](2026-11-06-banks-bilingual-toc-spy.md) | Rules section |
| 2026-11-06 | [One header and one remembered language on every page](2026-11-06-one-header-one-language.md) | Rules section |
| 2026-11-06 | [A header that hides on scroll, and visits counted on mohamedgado.com](2026-11-06-sticky-header-and-visit-counts.md) | Rules section |
| 2026-11-07 | [Real social marks, same-origin images](2026-11-07-real-marks-same-origin.md) | Rules section |
| 2026-11-07 | [2026-11-07 · Social links in the footer, profiles in sameAs](2026-11-07-social-links-sameas.md) | Rules section |
| 2026-11-07 | [Subdomain pageviews under their canonical page](2026-11-07-subdomain-pageviews.md) | Rules section |
| 2026-11-11 | [The FAQ asks the how-to](2026-11-11-faq-asks-the-how-to.md) | Rules section |
| 2026-11-14 | [Contact email moved to Gmail](2026-11-14-contact-email-gmail.md) | Rules section |
| 2026-11-14 | [Every bank gets a page](2026-11-14-every-bank-page.md) | Rules section |
| 2026-11-14 | [SEO polish: one audit over every page, sibling-app links](2026-11-14-seo-polish.md) | A partial edit must reach every generated folder; sibling apps link to their own domain root with ?s= |
| 2026-11-16 | [/go lists the most-used banks only](2026-11-16-go-bank-chips.md) | Hubs and sitemap do discovery; a landing page links its top items plus "all" |
| 2026-11-16 | [Site audit: tap targets, forced reflow, link checker](2026-11-16-site-audit.md) | content-visibility on link sections fails target-size; no layout reads while a script loads |
| 2026-11-17 | [Pages load images from the host that served them](2026-11-17-relative-page-images.md) | Two hosts, one HTML: relative asset URLs, or every mirror crawl bills Vercel |
| 2026-11-17 | [build-go runs from any folder](2026-11-17-build-go-cwd.md) | Scripts resolve the repo from import.meta.url, never cwd; --check compares through CRLF normalisation. |
| 2026-11-17 | [IndexNow pinged nobody on full-site pushes](2026-11-17-indexnow-arg-too-long.md) | Bodies that grow with page count go to curl as a file (`--data-binary @f`); check the IndexNow run is green after every SEO push |
| 2026-11-19 | [Vercel analytics 404s after the Cloudflare move](2026-11-19-vercel-analytics-to-posthog-beacon.md) | Send analytics to an endpoint you own |
| 2026-11-19 | [Invite code above the fold](2026-11-19-invite-code-above-fold.md) | What a link exists to show goes first in the hero, revealed by an inline script right after it; check every needed element at 375x667 and 320x568 |
| 2026-12-01 | [The policy read against the code](2026-12-01-policy-against-code.md) | A line about what is stored or sent is proved in code before it is written, in both languages |
| 2026-12-01 | [Every indexed bank page has inbound links](2026-12-01-bank-pages-inbound-links.md) | Generated by masareef-app; its lesson of the same name has the why. |
| 2026-12-05 | [Design detector pass](2026-12-05-design-detector-pass.md) | Fix the shared partial and rebuild; measure an overflow in a real-width iframe before fixing it |
| 2026-12-14 | [First paint after the shared stylesheet](2026-12-14-first-paint-after-shared-css.md) | A page that links its CSS keeps an inline background before the first stylesheet |
| 2026-12-17 | [Policy refresh](2026-12-17-policy-refresh.md) | New synced entities and notification kinds edit sections 4 and 10 with the feature; grep "next release" each refresh |
| 2026-12-19 | [Policy JSON-LD date left behind](2026-12-19-policy-jsonld-date.md) | A policy edit moves three dates: English, Arabic and JSON-LD |
| 2026-12-25 | [The gift the page promised](2026-12-25-the-gift-the-page-promised.md) | A gift or price change greps this repo too; the install card is tested against the server's numbers |
| 2026-12-28 | [Links on the narrowest phones](2026-12-28-links-on-the-narrowest-phones.md) | A tap target gets its height from padding, not only `min-height`. Measure the menu in the longest language, not only in English and Arabic. |
| 2026-12-29 | [One page, one language](2026-12-29-one-page-one-language.md) | The way to the other language is the switch, never a link in a list; a check reads every page for text in the wrong language. |
