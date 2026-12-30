// go.html (English) and go-ar.html (Arabic) are generated: edit go.template.html or
// go.copy.json, then run `node scripts/build-go.mjs` and commit all of it. Each language
// is its own URL so that hreflang and a search engine can tell them apart.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { applyPartials, css, SITE } from './partials.mjs'
import { APP_SAME_AS, PERSON_SAME_AS } from './social.mjs'
// The repo from this file, never the shell's folder: `.` read go.copy.json from wherever it ran
// (ENOENT from any other cwd, 17 Nov).
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const c = JSON.parse(fs.readFileSync(path.join(repo, 'go.copy.json'), 'utf8'))
// "{banks}" in the copy is the bank count, rounded down to the hundred, in each language's digits. It was
// typed by hand and still said 1,200 at 1,416 banks (30 Dec 2026).
const banks = Math.floor(JSON.parse(fs.readFileSync(path.join(repo, 'banks/search.json'), 'utf8')).banks.length / 100) * 100
for (const [l, n] of [['en', banks.toLocaleString('en-US')], ['ar', banks.toLocaleString('ar-EG', { useGrouping: false })]])
  c[l] = JSON.parse(JSON.stringify(c[l]).replaceAll('{banks}', n))
// Canonical on the domain Google crawls, which proxies these pages. The github.io URLs keep
// serving: printed QR codes open them, and they cannot be updated.
const base = `https://www.mohamedgado.com/projects/${c.slug}/`
const site = `https://vette1123.github.io/${c.slug}-privacy/`
// The share card is named by the canonical host's URL, never github.io (seo.mjs holds every page to it).
const ogImage = `https://www.mohamedgado.com/projects/${c.slug}/go-img/site-og.jpg`
// Pictures load from github.io on both hosts: the proxy only maps /go and /go-ar.
// Same origin as the page on www (portfolio-v1 proxies and edge-caches go-img/): no second
// connection before the hero image, and one cache for every page.
const img = `https://www.mohamedgado.com/projects/${c.slug}/go-img/`
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const tpl = fs.readFileSync(path.join(repo, 'go.template.html'), 'utf8')

// Which language a reader gets is partials/lang-pick.js, the same as every other page: the
// language they chose anywhere on the site, else an Arabic browser goes from go to go-ar.
// <html data-alt> names the other URL it swaps to. A crawler reads both URLs as they are.

function ld(l) {
  const t = c[l]
  // FAQPage is the visible FAQ, question for question (go.copy.json faq). Google stopped showing
  // FAQ rich results on 7 May 2026; the markup stays for other engines and answer tools, which read
  // it. No aggregateRating: Google only accepts ratings collected and shown on this page, and
  // store ratings are neither.
  const self = base + (l === 'ar' ? 'go-ar' : 'go')
  const app = {
    '@type': 'MobileApplication',
    '@id': self + '#app',
    name: t.ldName,
    alternateName: t.ldAlt,
    description: t.description,
    url: base + (l === 'ar' ? 'go-ar' : 'go'),
    inLanguage: l,
    applicationCategory: c.category,
    operatingSystem: 'Android, iOS',
    downloadUrl: [c.apple, c.play],
    installUrl: base + (l === 'ar' ? 'go-ar' : 'go'),
    sameAs: APP_SAME_AS,
    image: site + 'icon.png',
    screenshot: t.features.map(([f]) => `${img}${f}-${l}-720.webp`),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: t.features.map(([, , h]) => h),
    author: { '@id': 'https://www.mohamedgado.com/#person' },
    publisher: { '@id': 'https://www.mohamedgado.com/#person' },
  }
  // Breadcrumbs make the result show the site path (mohamedgado.com › Masareef) instead of a bare URL.
  const crumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      ['Mohamed Gado', 'https://www.mohamedgado.com/'],
      [t.ldName, `https://www.mohamedgado.com/projects/${c.slug}`],
      [t.nav, self],
    ].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  }
  crumbs['@id'] = self + '#breadcrumb'
  const faq = {
    '@type': 'FAQPage', '@id': self + '#faq', inLanguage: l, isPartOf: { '@id': self + '#webpage' },
    mainEntity: t.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
  }
  const person = { '@type': 'Person', '@id': 'https://www.mohamedgado.com/#person', name: 'Mohamed Gado', url: 'https://www.mohamedgado.com/', sameAs: PERSON_SAME_AS }
  const website = { '@type': 'WebSite', '@id': 'https://www.mohamedgado.com/#website', name: 'Mohamed Gado', url: 'https://www.mohamedgado.com/', publisher: { '@id': person['@id'] } }
  // The page itself: what it is about (the app), where it sits (breadcrumb, site) and its language.
  const webpage = {
    '@type': 'WebPage', '@id': self + '#webpage', url: self, name: t.title, description: t.description, inLanguage: l,
    isPartOf: { '@id': website['@id'] }, breadcrumb: { '@id': crumbs['@id'] }, mainEntity: { '@id': app['@id'] },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${img}${t.features[0][0]}-${l}-720.webp`, width: 720, height: 1471 },
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [webpage, app, faq, crumbs, website, person] }).replaceAll('<', '\\u003c')
}

function page(l) {
  const t = c[l]
  const self = base + (l === 'ar' ? 'go-ar' : 'go')
  const head = [
    `<title>${esc(t.title)}</title>`,
    `<meta name="description" content="${esc(t.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<link rel="canonical" href="${self}" />`,
    `<link rel="alternate" hreflang="en" href="${base}go" />`,
    `<link rel="alternate" hreflang="ar" href="${base}go-ar" />`,
    `<link rel="alternate" hreflang="x-default" href="${base}go" />`,
    `<meta property="og:title" content="${esc(t.title)}" />`,
    `<meta property="og:description" content="${esc(t.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${self}" />`,
    `<meta property="og:site_name" content="${esc(t.ldName)}" />`,
    `<meta property="og:locale" content="${l === 'ar' ? 'ar_EG' : 'en_US'}" />`,
    `<meta property="og:locale:alternate" content="${l === 'ar' ? 'en_US' : 'ar_EG'}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta property="og:image:width" content="2400" />`,
    `<meta property="og:image:height" content="1260" />`,
    `<meta property="og:image:alt" content="${esc(t.ogAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(t.title)}" />`,
    `<meta name="twitter:description" content="${esc(t.description)}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
    `<meta name="twitter:image:alt" content="${esc(t.ogAlt)}" />`,
    `<meta name="apple-itunes-app" content="app-id=${c.appleId}" />`,
    `<link rel="preconnect" href="https://www.mohamedgado.com" />`,
  ].join('\n    ')
  const pic = (f, sizes, alt, cls, lazy) =>
    `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${img}${f}-${l}-480.avif 480w, ${img}${f}-${l}-720.avif 720w" sizes="${sizes}" />` +
    `<img src="${img}${f}-${l}-480.webp" srcset="${img}${f}-${l}-480.webp 480w, ${img}${f}-${l}-720.webp 720w" sizes="${sizes}" width="480" height="981" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async" /></picture>`
  const badges =
    `<a class="apple" href="${c.apple}?ct=card-qr"><img src="${img}app-store-en.svg" width="156" height="52" alt="${esc(t.apple)}" /></a>` +
    `<a class="play" href="${c.play}&amp;referrer=utm_source%3Dcard%26utm_medium%3Dqr"><img src="${img}google-play-${l}.png" width="197" height="76" alt="${esc(t.play)}" /></a>`
  // The first feature (auto-track) is the hero's story, so it heads "how it works"; the rest
  // get a row each, text beside its screen.
  const [lead, ...rest] = t.features
  const feats = rest
    .map(([f, k, h, p]) => `<article class="feat"><div><div class="k">${esc(k)}</div><h2>${esc(h)}</h2><p>${esc(p)}</p></div>${pic(f, '(max-width: 860px) 72vw, 270px', `${t.ldName}: ${h}`, '', true)}</article>`)
    .join('\n        ')
  const d = t.demo
  // The hero screen is the one image above the fold: eager and high priority. The two cards are
  // text, so the animation costs no bytes and a crawler reads the alert as words.
  const demo =
    pic(lead[0], '300px', `${t.ldName}: ${lead[2]}`, '', false).replace('decoding="async"', 'fetchpriority="high"') +
    `<div class="card alert" aria-hidden="true"><span class="ic">${esc(d.bank)}</span><div><b>${esc(d.bank)}</b><small>${esc(d.alert)}</small></div><time>${esc(d.when)}</time></div>` +
    `<div class="card txn" aria-hidden="true"><span class="ic">✓</span><div><b>${esc(d.place)}</b><small>${esc(d.meta)}</small><span class="tag">${esc(d.tag)}</span></div><span class="amt"><span>${esc(d.cur)}</span>${esc(d.amt)}</span></div>`
  // Only the banks go.copy.json names (the most used), then "All supported banks". Every bank
  // page is linked from the banks/ hub and listed in mohamedgado.com's sitemap, so /go linking
  // all 1,300 added nothing for crawling and buried the page under a wall of links.
  const order = Object.keys(c.banks).filter((k) => fs.existsSync(path.join(repo, 'banks', k + '.html')))
  // English links the English twin under banks/en/ and reads the name from its h1.
  const dir = l === 'en' ? 'banks/en' : 'banks'
  const h1 = l === 'en' ? /<h1[^>]*>Log your (.*?) spending automatically/ : /<h1[^>]*>سجّل مصاريف (.*?) تلقائيًا/
  const pageName = (k) => h1.exec(fs.readFileSync(path.join(repo, dir, k + '.html'), 'utf8'))?.[1]?.replaceAll('&lt;', '<').replaceAll('&quot;', '"').replaceAll('&amp;', '&') ?? k
  const bankName = (k) => (l === 'en' && c.banks[k]) || pageName(k)
  const banks =
    order.map((k) => `<li><a href="${base}${dir}/${k}">${esc(bankName(k))}</a></li>`).join('') +
    `<li><a class="all" href="${base}${dir}">${esc(t.banksMore)} ${l === "ar" ? "←" : "→"}</a></li>`
  const vals = {
    LANG: l,
    DIR: l === 'ar' ? 'rtl' : 'ltr',
    ALT_URL: l === 'ar' ? 'go' : 'go-ar',
    HEAD: head,
    JSONLD: ld(l),
    IMG: img,
    CUE: esc(t.cue),
    KICKER: esc(t.kicker),
    H1A: esc(t.h1a),
    H1B: esc(t.h1b),
    LEDE: esc(t.lede),
    NAV_LABEL: esc(t.nav),
    BADGES: badges,
    REF_H: esc(t.refH),
    REF_COPY: esc(t.refCopy),
    REF_DONE: esc(t.refDone),
    REF_P: esc(t.refP),
    FACTS: t.facts.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join(''),
    DEMO: demo,
    HOW_H: esc(lead[2]),
    HOW_P: esc(lead[3]),
    HOW: t.how.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join(''),
    FEATS: feats,
    BANKS_H: esc(t.banksH),
    BANKS_P: esc(t.banksP),
    BANKS: banks,
    PRIV_H: esc(t.privH),
    PRIV_P: esc(t.privP),
    PRIV: t.priv.map((p) => `<li>${esc(p)}</li>`).join(''),
    FAQ_H: esc(t.faqH),
    FAQ: t.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''),
    CTA_H: esc(t.ctaH),
  }
  const filled = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vals)) throw Error('no value for ' + k)
    return vals[k]
  })
  // The shared look and footer (partials/), then every inline <style> minified, the theme's too.
  return applyPartials(filled, { require: [...SITE, `footer.${l}.html`] })
    .replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => `<style>${css(c)}</style>`)
}

// --check: write nothing, exit 1 naming the pages that are stale.
const check = process.argv.includes('--check')
// A Windows checkout holds CRLF (core.autocrlf), in the page and in the template it is built from:
// compare as git stores them, or every page reads stale.
const lf = (s) => s.replace(/\r\n/g, '\n')
const stale = []
for (const [f, l] of [['go.html', 'en'], ['go-ar.html', 'ar']]) {
  const next = page(l)
  const p = path.join(repo, f)
  if (check ? lf(fs.readFileSync(p, 'utf8')) !== lf(next) : (fs.writeFileSync(p, next), false)) stale.push(f)
}
if (check) {
  if (stale.length) { console.error('stale (run node scripts/build-go.mjs): ' + stale.join(', ')); process.exit(1) }
  console.log('go pages up to date')
  process.exit(0)
}
for (const f of ['go.html', 'go-ar.html']) {
  const h = fs.readFileSync(path.join(repo, f), 'utf8')
  if (/noindex/.test(h)) throw Error(f + ' still noindex')
  if (/\{\{/.test(h)) throw Error(f + ' has an unfilled slot')
  console.log(f, h.length, 'bytes, title', /<title>(.*)<\/title>/.exec(h)[1])
}
