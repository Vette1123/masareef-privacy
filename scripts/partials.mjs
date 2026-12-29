// One look for every page: the shared pieces in partials/ are inlined between markers,
//
//   <!--partial:theme.css--> ... <!--/partial:theme.css-->
//
// so a page stays one request (no stylesheet to fetch, which also keeps the pages working
// under every path mohamedgado.com proxies them at). `.css` lands in <style>, `.js` in
// <script>, anything else as is. Idempotent: running it twice changes nothing.
//
// Used by scripts/build-go.mjs, scripts/build-pages.mjs and masareef-app's `pnpm site:banks`.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oneLanguage } from './one-language.mjs';

export const PARTIALS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'partials');
// What every page carries, install page and bank pages included: the look, the one header
// (both languages) and both switches, which share one stored language and one stored theme, so
// the site reads as one place. Pass it in `require` so a page that dropped a piece fails to build.
export const SITE = ['head.html', 'theme.css', 'header.html', 'header.js', 'lang-pick.js', 'lang.js', 'switch.js'];
const MARK = /<!--partial:([\w.-]+)-->[\s\S]*?<!--\/partial:\1-->/g;

// The look of every generated page (banks/, features/) ships as ONE cached stylesheet instead of
// ~19 KB of inline CSS per page (2,800 pages). theme.css + lang.css, minified, named by content hash
// so a change is a new URL and no page ever pairs with a stale sheet. It lives in go-img/, the one
// folder the portfolio already copies to www, so it needs no portfolio change.
const LINKED = /^(banks|features)\//;
const WWW_ASSETS = 'https://www.mohamedgado.com/projects/masareef/go-img/';
export function siteSheet(dir = PARTIALS) {
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8').replace(/\r\n/g, '\n');
  const body = css(read('theme.css')) + css(read('lang.css'));
  return { name: `site.${crypto.createHash('sha1').update(body).digest('hex').slice(0, 10)}.css`, css: body };
}
// A sheet's name for a page's <link>. banks/index.html is served at /banks (no slash), where a
// relative path resolves one level too high, so it takes the absolute www URL (as localImages).
export const sheetHref = (name, file) => (file.endsWith('/index.html') ? WWW_ASSETS : `${'../'.repeat(file.split('/').length - 1)}go-img/`) + name;

// The page colour before the linked sheet lands. Without it a bank or feature page's first frame
// is white until site.css arrives (the portfolio's check:prod flagged 34 pages, 14 Dec). Both
// colours come from theme.css's --bg, so the two never disagree. The id keeps masareef-app's writer,
// which turns every bare <style> into a bank.<hash>.css link, from moving it out of the head.
export function firstPaintStyle(dir = PARTIALS) {
  const bgs = [...fs.readFileSync(path.join(dir, 'theme.css'), 'utf8').matchAll(/--bg:\s*(#[0-9a-f]{3,8})/gi)].map((m) => m[1]);
  if (bgs.length < 2) throw new Error(`theme.css: expected a light and a dark --bg, found ${bgs.length}`);
  const [light, dark] = bgs;
  return `<style id="first-paint">html{background:${light}}@media (prefers-color-scheme:dark){html:not([data-theme="light"]){background:${dark}}}html[data-theme="dark"]{background:${dark}}</style>`;
}

export function partial(name, dir = PARTIALS, file = '') {
  if (LINKED.test(file) && name === 'theme.css') return firstPaintStyle(dir) + `<link rel="stylesheet" href="${sheetHref(siteSheet(dir).name, file)}" />`;
  if (LINKED.test(file) && name === 'lang.css') return '';
  const body = fs.readFileSync(path.join(dir, name), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  if (name.endsWith('.css')) return `<style>\n${body}\n</style>`;
  if (name.endsWith('.js')) return `<script>\n${body}\n</script>`;
  return body;
}

// Fills every marker in `html`. Throws on a marker naming a missing partial, and when a
// page asked to carry the theme has none (a page that silently lost its look is the bug).
export function applyPartials(html, { dir = PARTIALS, require = [], file = '' } = {}) {
  const seen = new Set();
  const out = html.replace(MARK, (_, name) => {
    seen.add(name);
    return `<!--partial:${name}-->${partial(name, dir, file)}<!--/partial:${name}-->`;
  });
  const missing = require.filter((n) => !seen.has(n));
  if (missing.length) throw new Error(`page has no <!--partial:${missing[0]}--> marker (needs: ${missing.join(', ')})`);
  return markCurrent(oneLanguage(out));
}

// The shared nav and footer mark the page they sit on, read from its canonical: "page" on
// the exact link, "true" on the top-nav section a page lives under (Banks, for a bank page).
// A plain noindex page (the 404) has a borrowed canonical and marks nothing. A "noindex, follow"
// page (a long-tail bank page, 17 Nov) is a real page with its own canonical and marks as usual.
export function markCurrent(html) {
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canon || /name="robots" content="noindex(, nofollow)?"/.test(html)) return html;
  const mark = (a, href, section) => {
    if (href === canon || href === `${canon}#ar`) return `${a} aria-current="page"`;
    if (section && canon.startsWith(href + '/')) return `${a} aria-current="true"`;
    return a;
  };
  return html
    .replace(/<nav class="topnav"[\s\S]*?<\/nav>/g, (nav) => nav.replace(/<a href="([^"]+)"/g, (a, h) => mark(a, h, true)))
    .replace(/<footer class="sitefoot[\s\S]*?<\/footer>/g, (foot) => foot.replace(/<a href="([^"]+)"/g, (a, h) => mark(a, h, false)));
}

// Inline CSS ships minified: comments out, whitespace collapsed. Lighthouse flags it otherwise.
export const css = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').trim();

// The markers a page carries, ready to paste into a template.
export const slot = (name) => `<!--partial:${name}--><!--/partial:${name}-->`;

// A phone shows a table as one card per row, each cell under its column's name. The name is the
// <th> above it, copied onto the cells at build time so a new table needs no extra markup.
export function labelCells(html) {
  return html.replace(/<table[\s\S]*?<\/table>/g, (table) => {
    const heads = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    if (!heads.length) return table;
    return table.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => {
      let i = 0;
      return row.replace(/<t([dh])((?:\s[^>]*)?)>/g, (cell, kind, attrs) => {
        const label = heads[i++];
        return kind === 'h' || /data-label/.test(attrs) || !label ? cell : `<td${attrs} data-label="${label.replaceAll('"', '&quot;')}">`;
      });
    });
  });
}

// An English page (banks/en, features/en) links English bank and feature pages from its <body>,
// partials included: the same rewrite as masareef-app's enBody, so re-stamping a partial here
// leaves those pages exactly as `pnpm site:banks` wrote them. The <head> keeps its hreflang to
// the Arabic URL. `(?!/en[/"])` leaves an English link alone, so a second pass is a no-op.
const EN_LINK = /href="(https:\/\/www\.mohamedgado\.com\/projects\/masareef\/(?:banks|features))(?!\/en[/"])((?:\/[a-z0-9-]+)?)"(?: hreflang="ar")?/g;
export function enLinks(html) {
  const at = html.indexOf('<body');
  if (at < 0) throw new Error('enLinks: no <body>');
  return html.slice(0, at) + html.slice(at).replace(EN_LINK, 'href="$1/en$2"');
}

// Bank and feature pages are served twice: on www (proxied, canonical) and on github.io (old
// links, crawlers). With absolute www image URLs every crawl of a github.io copy was a billed
// Vercel CDN request: 47K of portfolio-v1's 75K in 12 hours on 17 Nov, against 749 page views on
// www, and the Hobby plan pauses at 1M a month. A relative URL loads from whichever host served
// the page. `file` is the page's path in this repo (banks/x.html, features/en/x.html). index.html
// keeps www: www serves it without the trailing slash (/projects/masareef/banks), so a relative
// path would resolve one level too high. Only src/srcset change; meta and JSON-LD stay absolute.
const WWW_IMG = 'https://www.mohamedgado.com/projects/masareef/go-img/';
export function localImages(html, file) {
  if (!/^(banks|features)\//.test(file) || file.endsWith('/index.html')) return html;
  const local = `${'../'.repeat(file.split('/').length - 1)}go-img/`;
  return html.replace(/\b(src|srcset)="([^"]*)"/g, (_, attr, v) => `${attr}="${v.replaceAll(WWW_IMG, local)}"`);
}

// A French page (banks/fr) wears the same partials as the English ones, put into French the way the
// page generator (masareef-app's frBody/frChrome) does it, so re-stamping a partial leaves those
// pages exactly as `pnpm site:banks` wrote them. Links go to the French twin when the page exists
// in banks/fr and to the English page otherwise, never to Arabic. The footer is footer.fr.html.
// Idempotent, like enLinks.
const FR_HEADER = [
  ['<a class="skip" lang="en" href="#main">Skip to content</a>', '<a class="skip" lang="fr" href="#main">Aller au contenu</a>'],
  ['/masareef/go">Download</a>', '/masareef/go">Télécharger</a>'],
  ['>Banks</a>', '>Banques</a>'],
  ['>Privacy</a>', '>Confidentialité</a>'],
  ['data-dark-en="Switch to dark theme" data-light-en="Switch to light theme"', 'data-dark-en="Passer au thème sombre" data-light-en="Passer au thème clair"'],
  ['aria-label="Switch to dark theme">', 'aria-label="Passer au thème sombre">'],
];
export function frPage(html, frSlugs = new Set()) {
  const at = html.indexOf('<body');
  if (at < 0) throw new Error('frPage: no <body>');
  const link = (_, base, rest) => (base.endsWith('/banks') && rest && frSlugs.has(rest.slice(1)) ? `href="${base}/fr${rest}"` : `href="${base}/en${rest}"`);
  let out = html.slice(0, at) + html.slice(at).replace(EN_LINK, link);
  const go = (lang) => out.match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="([^"]+)"`))?.[1];
  const [ar, en, fr] = ['ar', 'en', 'fr'].map(go);
  if (!ar || !en || !fr) throw new Error('frPage: the page has no ar, en and fr hreflang');
  const pill = `<div class="switch" role="group" aria-label="Langue">
      <button type="button" id="btn-en" lang="en" aria-pressed="false" data-go="${en}">English</button>
      <button type="button" id="btn-ar" lang="ar" aria-pressed="false" data-go="${ar}">العربية</button>
      <button type="button" id="btn-fr" lang="fr" aria-pressed="true">Français</button>
    </div>`;
  out = out.replace(/<div class="switch" role="group"[\s\S]*?<\/div>/, pill);
  for (const [from, to] of FR_HEADER) out = out.replace(from, to);
  return out;
}
