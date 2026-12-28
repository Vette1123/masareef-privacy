// node --test scripts/partials.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { enLinks, frPage, localImages, markCurrent } from './partials.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const B = 'https://www.mohamedgado.com/projects/masareef';
const page = (canon, extra = '') => `<link rel="canonical" href="${canon}" />${extra}<nav class="topnav"><a href="${B}/go">Download</a><a href="${B}/banks">Banks</a></nav><footer class="sitefoot"><a href="${B}/banks">All</a><a href="${B}">Built</a><a href="${B}/banks/nbe">NBE</a></footer>`;

test('the top nav marks the page and the section a bank page lives under', () => {
  assert.match(markCurrent(page(`${B}/go`)), /href="[^"]+\/go" aria-current="page">Download/);
  const nbe = markCurrent(page(`${B}/banks/nbe`));
  assert.match(nbe, /<nav[^]*\/banks" aria-current="true">Banks/);
  assert.match(nbe, /\/banks\/nbe" aria-current="page">NBE/);
  // The footer's project link would prefix-match every page: the footer marks exact links only.
  assert.doesNotMatch(nbe, /masareef" aria-current/);
  assert.doesNotMatch(nbe, /<footer[^]*\/banks" aria-current/);
});

test('a noindex, follow page keeps its own canonical and marks its section', () => {
  assert.match(markCurrent(page(`${B}/banks/dkb-de`, '<meta name="robots" content="noindex, follow" />')), /\/banks" aria-current="true">Banks/);
});

test('a noindex page with a borrowed canonical marks nothing', () => {
  assert.doesNotMatch(markCurrent(page(`${B}/banks`, '<meta name="robots" content="noindex" />')), /aria-current/);
});

// A section heading never touches the block under it (6 Nov: the bank facts panel sat on its
// heading at 0px, because each block brought its own margin and .panel brought none).
test('theme gives every block after a section heading its own air', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  assert.match(theme, /\.sec > h2 \+ :not\(p\)\s*\{[^}]*margin-top:\s*28px/);
});

// 6 Nov: a panel's first heading kept `.sec h3 { margin-top: 32px }` on top of the panel's
// own padding, so the bank "how it works" cards opened on a band of empty space. And a
// <button> shows the arrow by default: every clickable thing gets the pointer from one rule.
test('theme: a panel opens on its content, and every action shows the pointer', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  assert.match(theme, /\.panel > :first-child\s*\{[^}]*margin-top:\s*0/);
  const rule = theme.match(/([^{}]+)\{\s*cursor:\s*pointer;?\s*\}/)?.[1] ?? '';
  for (const sel of ['a[href]', 'button', 'summary', '[role="button"]', 'label[for]', 'select']) {
    assert.ok(rule.includes(sel), `pointer rule is missing ${sel}`);
  }
});

// 6 Nov: the current page's nav pill was a near-invisible shade of the bar. It now wears the
// brand colour, a ring and a dot, so "where am I" reads at a glance in both themes.
test('theme: the current nav item is clearly marked', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  const on = theme.match(/\.topnav a\[aria-current\]\s*\{([^}]*)\}/)?.[1] ?? '';
  // 17 Nov: plain --teal on its own 14% tint was 4.20:1 in light (PSI contrast failure); the
  // text mixes 75% teal with --ink, 5.4:1 light / 7.2:1 dark.
  assert.match(on, /color:\s*color-mix\(in srgb,\s*var\(--teal\)\s*75%,\s*var\(--ink\)\)/);
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));
  const lum = (c) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const [teal, panel, ink] of [['#0e7c70', '#ffffff', '#0f1d27'], ['#2dd4bf', '#0f2130', '#eaf4f2']]) {
    const bg = mix(hex(teal), hex(panel), 0.14);
    assert.ok(ratio(mix(hex(teal), hex(ink), 0.75), bg) >= 4.5);
  }
  assert.match(on, /inset 0 0 0 1px/);
  assert.match(theme, /\.topnav a\[aria-current\]::before\s*\{[^}]*border-radius:\s*50%/);
});

// 6 Nov: a data table was 560px wide inside a 348px phone frame, so its third column ("On
// deletion") sat off-screen behind a sideways scroll nobody sees. A phone gets each row as a
// labelled card; the labels come from the header cells at build time.
test('labelCells copies each header cell onto the cells under it', async () => {
  const { labelCells } = await import('./partials.mjs');
  const out = labelCells('<table><thead><tr><th scope="col">Data</th><th scope="col">Where</th></tr></thead><tbody><tr><td>A</td><td class="x">B</td></tr></tbody></table>');
  assert.match(out, /<td data-label="Data">A<\/td>/);
  assert.match(out, /<td class="x" data-label="Where">B<\/td>/);
  assert.equal(labelCells(out), out, 'idempotent');
  // A row heading fills the first column: skipped, every label after it named the column before.
  const headed = labelCells('<table><thead><tr><th scope="col">City</th><th scope="col">Fee</th></tr></thead><tbody><tr><th scope="row">Cairo</th><td>1</td></tr></tbody></table>');
  assert.match(headed, /<th scope="row">Cairo<\/th><td data-label="Fee">1<\/td>/);
});

test('doc: tables stack into labelled cards on a phone, and every built table carries its labels', async () => {
  const { readFileSync } = await import('node:fs');
  const doc = readFileSync(new URL('../partials/doc.css', import.meta.url), 'utf8');
  assert.match(doc, /@media \(max-width: 620px\)\s*\{[^@]*td::before\s*\{[^}]*attr\(data-label\)/);
  // A stacked table is display:block, so a caption left as table-caption shrinks to one word a line.
  assert.match(doc, /@media \(max-width: 620px\)\s*\{[^@]*\.table-scroll caption\s*\{[^}]*display:\s*block/);
  for (const f of ['index.html', 'delete-account.html']) {
    const html = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    const tds = [...html.matchAll(/<td(?![^>]*data-label)[^>]*>/g)];
    assert.equal(tds.length, 0, `${f}: ${tds.length} cells without data-label`);
  }
});

// 6 Nov: the Arabic bank names are read back out of the generated bank pages (already HTML
// escaped) and were escaped a second time, so the install page showed "e&amp; cash".
test('no built page shows a double-escaped entity', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url);
  const files = ['go.html', 'go-ar.html', 'index.html', 'terms.html', 'delete-account.html',
    ...readdirSync(new URL('banks/', root)).map((f) => 'banks/' + f)].filter((f) => f.endsWith('.html'));
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(f, root), 'utf8'), /&amp;amp;|&amp;quot;|&amp;lt;/, f);
});

// 28 Dec: "Télécharger, Banques, Confidentialité" is wider than a 320px phone; the last link ran off the screen.
test('theme: the header links get smaller on the narrowest phones, after the rule that sets their size', () => {
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  const narrow = theme.indexOf('@media (max-width: 360px) { .topnav a { padding-inline: 8px; font-size: 13px; } }');
  assert.ok(narrow > theme.indexOf('.topnav a { display: inline-flex'), 'no rule for 360px and under, or it comes too early to win');
});

// 6 Nov: footer links, the top nav and the brand were 36-40px tall: under the 44px a thumb needs.
test('theme: on a phone every nav, footer and brand link is a 44px target', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  const at = theme.indexOf('/* tap targets */');
  assert.ok(at > 0, 'tap-target block missing');
  const m = theme.slice(at, at + 700);
  for (const sel of [".sitefoot li a", ".topnav a", ".brand", ".switch button"]) assert.ok(m.includes(sel), `${sel} missing from the tap-target block`);
  assert.match(m, /min-height:\s*44px/);
  // 28 Dec: with no padding, links that wrap to two lines ran together: three legal links read as one paragraph.
  assert.match(m, /\.sitefoot li a \{[^}]*padding-block: 11px/);
});

// 6 Nov: at 390px the doc pages' brand ("Masareef مصاريف") pushed the language pills and theme
// button onto a second row. Under 420px the brand drops its second-script name to share one row.
test('lang: a 390px header keeps brand, language and theme on one row', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  assert.match(theme, /@media \(max-width: 420px\)\s*\{[^@]*\.brand small\s*\{\s*display:\s*none/);
});

// 6 Nov: every page drew its own header. The install page had a lone "العربية" link and its own
// stored language (go-lang), the bank pages put Arabic first and named the brand in Arabic on the
// English page, and a language picked on one page never reached the next. One header now, inlined
// from partials/header.html, with the same switches on every page.
test('site: every page carries the one shared header and nothing else', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url);
  const pages = ['go.html', 'go-ar.html', 'index.html', 'terms.html', 'delete-account.html', '404.html',
    ...readdirSync(new URL('banks/', root)).filter((f) => f.endsWith('.html')).map((f) => 'banks/' + f)];
  for (const f of pages) {
    const html = readFileSync(new URL(f, root), 'utf8');
    for (const p of ['header.html', 'header.js', 'lang-pick.js', 'lang.js', 'switch.js']) assert.ok(html.includes(`<!--partial:${p}-->`), `${f}: no ${p}`);
    assert.equal(html.split('<header').length, 2, `${f}: a header besides the shared one`);
    assert.ok(!/go-lang'\s*,/.test(html.replace(/<!--partial:lang(-pick)?\.js-->[\s\S]*?<!--\/partial:lang(-pick)?\.js-->/g, '')), `${f}: writes its own language key`);
  }
});

// The head script: one stored language for the whole site; the install page (one URL per
// language, <html data-alt>) is swapped for its other URL instead of flipped in place.
function runPick({ served, alt, stored = {}, nav = 'en-US', hash = '' }) {
  return import('node:fs').then(async ({ readFileSync }) => {
    const vm = await import('node:vm');
    const attrs = { 'data-alt': alt ?? null };
    const root = { lang: served, dir: '', style: {}, classList: { add() {} }, getAttribute: (k) => attrs[k] ?? null };
    let replaced = null;
    const ctx = {
      document: { documentElement: root },
      location: { hash, search: '?s=ig', replace: (u) => (replaced = u) },
      navigator: { language: nav, userAgent: 'Mozilla/5.0' },
      localStorage: { getItem: (k) => stored[k] ?? null },
    };
    vm.runInNewContext(readFileSync(new URL('../partials/lang-pick.js', import.meta.url), 'utf8'), ctx);
    return { lang: root.lang, replaced };
  });
}

test('lang-pick: a language chosen on any page carries to the install page and back', async () => {
  assert.deepEqual(await runPick({ served: 'en', alt: 'go-ar', stored: { 'masareef-privacy-lang': 'ar' } }), { lang: 'en', replaced: 'go-ar?s=ig' });
  assert.deepEqual(await runPick({ served: 'ar', alt: 'go', stored: { 'masareef-privacy-lang': 'en' } }), { lang: 'ar', replaced: 'go?s=ig' });
  assert.equal((await runPick({ served: 'en', alt: 'go-ar', stored: { 'go-lang': 'ar' } })).replaced, 'go-ar?s=ig', 'the old install-page key still counts');
  assert.equal((await runPick({ served: 'en', stored: { 'go-lang': 'ar' } })).lang, 'ar', 'and reaches the two-language pages');
  assert.equal((await runPick({ served: 'en', alt: 'go-ar', nav: 'ar-EG' })).replaced, 'go-ar?s=ig', 'an Arabic browser goes to go-ar');
  assert.deepEqual(await runPick({ served: 'ar', alt: 'go', nav: 'en-US' }), { lang: 'ar', replaced: null }, 'the Arabic link stays Arabic');
  assert.deepEqual(await runPick({ served: 'en', stored: { 'masareef-privacy-lang': 'ar' } }), { lang: 'ar', replaced: null }, 'a two-language page flips in place');
  assert.equal((await runPick({ served: 'en', stored: { 'masareef-privacy-lang': 'ar' }, hash: '#en-4' })).lang, 'en', 'a section link wins');
});

// 6 Nov: on a phone the header wraps to two rows, and the hero glow and grid (which start 120-140px
// above the hero) began inside it as a hard band; the tabs' backdrop blur sat on top of it.
test('theme: hero layers fade in from their top edge, and nothing in the header is frosted', async () => {
  const { readFileSync } = await import('node:fs');
  const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
  assert.doesNotMatch(theme, /backdrop-filter/);
  assert.match(theme, /--rise:\s*linear-gradient\(transparent,/);
  assert.match(theme, /\.head::after, \.hero::after\s*\{[^}]*mask-image:[^;]*var\(--rise\)/);
  assert.match(theme, /\.head::before\s*\{[^}]*mask-image:\s*linear-gradient\(transparent,/);
  const go = readFileSync(new URL('../go.template.html', import.meta.url), 'utf8');
  assert.match(go, /\.hero::before\s*\{[^}]*mask-image:\s*var\(--rise\)/);
});

// 6 Nov: the language switch lived as three copies inside the legal pages; the bank pages
// (Arabic only until then) take the same partials. Hide rules key on <html lang>, so a page
// served in Arabic shows Arabic even with scripts off.
test('lang: one copy of the switch, keyed on <html lang>, in every two-language page', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url);
  const lang = readFileSync(new URL('partials/lang.css', root), 'utf8');
  assert.match(lang, /html\[lang="ar"\] #doc-en/);
  assert.doesNotMatch(lang, /\.lang-ar/);
  const pages = ['index.html', 'terms.html', 'delete-account.html',
    ...readdirSync(new URL('banks/', root)).map((f) => 'banks/' + f),
    ...readdirSync(new URL('banks/en/', root)).map((f) => 'banks/en/' + f)].filter((f) => f.endsWith('.html'));
  for (const f of pages) {
    const html = readFileSync(new URL(f, root), 'utf8');
    for (const p of ['lang.css', 'lang-pick.js', 'lang.js']) assert.ok(html.includes(`<!--partial:${p}-->`), `${f}: no ${p}`);
    assert.equal(html.split('Resolve the language BEFORE first paint').length, 2, `${f}: picker inlined more than once`);
    // 13 Nov: a bank page is one language per URL; the switch goes to its twin via data-alt.
    if (!f.startsWith('banks/')) {
      assert.ok(html.includes('id="doc-en"') && html.includes('id="doc-ar"'), `${f}: not both languages`);
    } else if (f.startsWith('banks/en/')) {
      assert.ok(html.includes('id="doc-en"') && !html.includes('id="doc-ar"'), `${f}: not English only`);
      assert.match(html, /<html lang="en"[^>]*data-alt="[^"]*\/banks/, `${f}: no Arabic twin`);
    } else {
      assert.ok(html.includes('id="doc-ar"') && !html.includes('id="doc-en"'), `${f}: not Arabic only`);
      assert.match(html, /data-alt="[^"]*\/banks\/en/, `${f}: no English twin`);
    }
  }
});

// 6 Nov: the Contents sidebar never showed which section was being read.
test('toc: the marked row is the last heading past the reading line', async () => {
  const { readFileSync } = await import('node:fs');
  const vm = await import('node:vm');
  const ctx = { document: { querySelectorAll: () => [] }, matchMedia: () => ({ matches: true }) };
  vm.runInNewContext(readFileSync(new URL('../partials/toc.js', import.meta.url), 'utf8'), ctx);
  const pick = ctx.masareefTocPick;
  assert.equal(pick([], 200, false), -1);
  assert.equal(pick([400, 900], 200, false), -1, 'above the first section');
  assert.equal(pick([-500, 150, 900], 200, false), 1, 'the heading just past the line');
  assert.equal(pick([-900, -400, 50], 200, false), 2);
  assert.equal(pick([-900, 300, 500], 200, true), 2, 'the page bottom marks the last');
  const doc = readFileSync(new URL('../partials/doc.css', import.meta.url), 'utf8');
  assert.match(doc, /\.toc a\[aria-current\]\s*\{[^}]*color/);
  assert.match(doc, /\.toc-pill\s*\{[^}]*transition:\s*transform/, 'the pill glides between rows');
  const policy = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(policy.includes('<!--partial:toc.js-->'), 'the policy carries the scroll-spy');
});

// 6 Nov: on Windows (core.autocrlf) the checkout holds CRLF, so --check called every page
// stale while the rebuild changed nothing git could see. A gate that always fails gets skipped.
test('build-pages --check passes on a current checkout, whatever its line endings', async () => {
  const { spawnSync } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./build-pages.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

// 6 Nov: the header became sticky and smart: it scrolls away going down and slides back going up.
// position: sticky only holds inside a parent as tall as the page, so the header must sit directly
// in <body>; inside the legal pages' header-only .wrap it would have scrolled away like before.
test('header: every page puts it straight in <body>, sticky, with the Contents clear of it', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url);
  const pages = ['go.html', 'go-ar.html', 'index.html', 'terms.html', 'delete-account.html', '404.html',
    ...readdirSync(new URL('banks/', root)).filter((f) => f.endsWith('.html')).map((f) => 'banks/' + f)];
  for (const f of pages) {
    const html = readFileSync(new URL(f, root), 'utf8');
    assert.match(html, /<body[^>]*>\s*(<a class="skip"[^>]*>[^<]*<\/a>\s*)?<!--partial:header\.html-->/, `${f}: header is not a direct child of <body>`);
  }
  const theme = readFileSync(new URL('partials/theme.css', root), 'utf8');
  assert.match(theme, /\.top \{ position: sticky; top: 0;/);
  assert.match(theme, /\.top-hidden \.top \{ transform: translateY\(-100%\); \}/);
  assert.match(theme, /\.top::before \{[^}]*background: var\(--bg\);/, 'the bar is solid: see-through let text ghost under it');
  assert.match(readFileSync(new URL('partials/doc.css', root), 'utf8'), /\.toc \{ position: sticky; top: calc\(24px \+ var\(--top-on\)\)/);
});

// The scroll logic, run against a fake window: direction with an 8px dead zone, never hidden
// near the top or while it holds focus, and kept away for a moment after an in-page jump.
test('header.js: hides going down, returns going up, ignores jitter and keeps focus visible', async () => {
  const { readFileSync } = await import('node:fs');
  const vm = await import('node:vm');
  const classes = new Set();
  const handlers = {};
  let focusInside = false;
  let now = 0;
  const top = { offsetHeight: 80, contains: () => focusInside, addEventListener: (t, f) => (handlers['top:' + t] = f) };
  const ctx = {
    scrollY: 0,
    document: {
      documentElement: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)), contains: (c) => classes.has(c), remove: (c) => classes.delete(c) }, style: { setProperty() {} } },
      querySelector: () => top,
      addEventListener: (t, f) => (handlers['doc:' + t] = f),
      activeElement: null,
    },
    addEventListener: (t, f) => (handlers[t] = f),
    requestAnimationFrame: (f) => f(),
    performance: { now: () => now },
    navigator: { userAgent: '' },
    window: {},
  };
  vm.runInNewContext(readFileSync(new URL('../partials/header.js', import.meta.url), 'utf8'), ctx);
  const to = (y) => { ctx.scrollY = y; handlers.scroll(); return { stuck: classes.has('top-stuck'), hidden: classes.has('top-hidden') }; };
  assert.deepEqual(to(0), { stuck: false, hidden: false });
  assert.deepEqual(to(60), { stuck: true, hidden: false }, 'still within the header: never hidden');
  assert.deepEqual(to(600), { stuck: true, hidden: true }, 'going down');
  assert.deepEqual(to(596), { stuck: true, hidden: true }, '4px back is jitter');
  assert.deepEqual(to(560), { stuck: true, hidden: false }, 'going up');
  focusInside = true;
  assert.equal(to(900).hidden, false, 'focus inside keeps it shown');
  focusInside = false;
  handlers['doc:click']({ target: { closest: () => ({}) } });
  assert.equal(to(400).hidden, true, 'an in-page jump up keeps it away');
  now = 2000;
  assert.equal(to(300).hidden, false, 'then scrolling up brings it back');
  assert.deepEqual(to(0), { stuck: false, hidden: false });
});

// 16 Nov: Lighthouse flagged a forced reflow (about 125ms on a throttled phone) at the header's
// first line: `scrollY` and `offsetHeight` were read while the script ran. Nothing may read
// layout until the first frame.
test('header.js: reads no layout while it loads, only on the first frame', async () => {
  const { readFileSync } = await import('node:fs');
  const vm = await import('node:vm');
  let reads = 0;
  let frame;
  const top = { get offsetHeight() { reads++; return 80; }, contains: () => false, addEventListener() {} };
  const ctx = {
    document: { documentElement: { classList: { toggle() {} }, style: { setProperty() {} } }, querySelector: () => top, addEventListener() {}, activeElement: null },
    addEventListener() {},
    requestAnimationFrame: (f) => (frame = f),
    performance: { now: () => 0 },
    navigator: { userAgent: '' },
    window: { ResizeObserver: class { observe() {} } },
    ResizeObserver: class { observe() {} },
  };
  Object.defineProperty(ctx, 'scrollY', { get() { reads++; return 0; } });
  vm.runInNewContext(readFileSync(new URL('../partials/header.js', import.meta.url), 'utf8'), ctx);
  assert.equal(reads, 0, 'layout read while loading');
  frame();
  assert.ok(reads > 0, 'the first frame sets the state');
});

// 6 Nov: visits to these pages were invisible: mohamedgado.com proxies them from github.io, so they
// never got the portfolio's own analytics. 19 Nov: Vercel's script 404s since the move to Cloudflare, and
// every page now loads www's shared tracker (/t.js, the one the portfolio runs) on mohamedgado.com only.
function runHead(hostname) {
  return import('node:fs').then(async ({ readFileSync }) => {
    const vm = await import('node:vm');
    const head = readFileSync(new URL('../partials/head.html', import.meta.url), 'utf8');
    const js = head.match(/<script>([\s\S]*?)<\/script>/)[1];
    const added = [];
    const ctx = {
      location: { hostname },
      localStorage: { getItem: () => null },
      document: { documentElement: { setAttribute() {} }, querySelectorAll: () => [], createElement: () => ({}), head: { appendChild: (n) => added.push(n) } },
    };
    vm.runInNewContext(js, ctx);
    return { added, head };
  });
}

test('head: the shared tracker loads async on mohamedgado.com only', async () => {
  for (const host of ['vette1123.github.io', 'localhost', 'mohamedgado.com.evil.example']) {
    const { added } = await runHead(host);
    assert.equal(added.length, 0, `${host} appends nothing`);
  }
  for (const host of ['www.mohamedgado.com', 'mohamedgado.com', 'masareef.mohamedgado.com']) {
    const { added } = await runHead(host);
    assert.deepEqual(added.map((n) => [n.src, n.async]), [['https://www.mohamedgado.com/t.js', true]], `${host}: one async tracker script`);
  }
  const { head } = await runHead('localhost');
  assert.doesNotMatch(head, /ingest\/e|_vercel/, 'no inline beacon, no Vercel');
  // The policy says so, in both languages, and names no other analytics host.
  const { readFileSync } = await import('node:fs');
  for (const f of ['index.html', 'terms.html', 'delete-account.html']) {
    const html = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /runs no analytics|ولا تشغّل أي قياس/, `${f} still says no analytics`);
    assert.doesNotMatch(html, /vercel/i, `${f} still mentions Vercel`);
    assert.match(html, /counted, without cookies, by PostHog analytics on EU servers/);
    assert.match(html, /تُعدّ الزيارة بلا كوكيز عبر تحليلات PostHog على خوادم في الاتحاد الأوروبي/);
  }
  const policy = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(policy, /which links and buttons were clicked/);
  assert.match(policy, /والروابط والأزرار التي نُقر عليها/);
});

// 7 Nov: the site linked the stores and nothing else, while the app's Settings offered seven ways
// to follow or message us. Both footers carry every channel, each with a name a screen reader
// says, and every indexable page tells search engines which profiles are ours (sameAs).
test('both footers link every social channel, each named', async () => {
  const { readFileSync } = await import('node:fs');
  const { SOCIAL } = await import('./social.mjs');
  for (const l of ['en', 'ar']) {
    const foot = readFileSync(new URL(`../partials/footer.${l}.html`, import.meta.url), 'utf8');
    const row = foot.match(/<ul class="sf-social"[\s\S]*?<\/ul>/)?.[0] ?? '';
    const hrefs = [...row.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(hrefs, SOCIAL.map((s) => s.url), `footer.${l} social row`);
    for (const a of row.match(/<a [^>]*>/g)) assert.match(a, /aria-label="[^"]{3,}"/, `footer.${l}: ${a}`);
  }
});

test('every indexable page lists our profiles in sameAs', async () => {
  const { readFileSync } = await import('node:fs');
  const { APP_SAME_AS, PERSON_SAME_AS } = await import('./social.mjs');
  for (const f of ['index.html', 'terms.html', 'delete-account.html', 'go.html', 'go-ar.html']) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const nodes = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]))
      .flatMap((j) => j['@graph'] ?? [j])
      .flatMap((n) => [n, n.about, n.publisher, n.author].filter((x) => x && typeof x === 'object'));
    const app = nodes.find((n) => n['@type'] === 'MobileApplication' && n.sameAs);
    const person = nodes.find((n) => n['@type'] === 'Person' && n.name);
    for (const u of APP_SAME_AS) assert.ok(app?.sameAs.includes(u), `${f}: app sameAs is missing ${u}`);
    for (const u of PERSON_SAME_AS) assert.ok(person?.sameAs?.includes(u), `${f}: person sameAs is missing ${u}`);
  }
});

// Every footer icon is the network's real mark from scripts/icons.mjs, so no page can drift back
// to a hand-drawn outline: one source, inlined at build time into every page.
test('footer social icons are the marks in icons.mjs', async () => {
  const { readFileSync } = await import('node:fs');
  const { SOCIAL } = await import('./social.mjs');
  const { icon, ICONS } = await import('./icons.mjs');
  for (const l of ['en', 'ar']) {
    const foot = readFileSync(new URL(`../partials/footer.${l}.html`, import.meta.url), 'utf8');
    const links = [...foot.match(/<ul class="sf-social"[\s\S]*?<\/ul>/)[0].matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    for (const [, href, inner] of links) {
      const s = SOCIAL.find((x) => x.url === href);
      assert.equal(inner, icon(s.key), `footer.${l}: ${s.key} icon`);
      if (ICONS[s.key].brand) assert.ok(foot.includes(`<a href="${href}" rel="noopener" style="--b:${ICONS[s.key].brand}"`), `footer.${l}: ${s.key} brand colour`);
    }
  }
});

// A partial edit re-stamps banks/en through build-pages.mjs; the English nav must keep linking
// the English hub, as `pnpm site:banks` wrote it (3fd9838 sent 1,315 English pages to /banks).
test('English pages link English bank and feature pages, and a second pass changes nothing', () => {
  const html = `<head><link rel="alternate" hreflang="ar" href="${B}/banks/cib" /></head><body><a href="${B}/banks" aria-current="true">Banks</a><a href="${B}/banks/cib">CIB</a><a href="${B}/features/debt-tracker" hreflang="ar">D</a><a href="${B}/banks/en/nbe">NBE</a><a href="${B}/go">Go</a></body>`;
  const en = enLinks(html);
  assert.match(en, /hreflang="ar" href="[^"]+\/banks\/cib"/, 'head hreflang must stay Arabic');
  assert.match(en, /\/banks\/en" aria-current="true">Banks/);
  assert.match(en, /\/banks\/en\/cib">CIB/);
  assert.match(en, /\/features\/en\/debt-tracker">D/);
  assert.match(en, /\/banks\/en\/nbe">NBE/);
  assert.match(en, /\/go">Go/);
  assert.equal(enLinks(en), en);
  const cib = readFileSync(new URL('../banks/en/cib.html', import.meta.url), 'utf8');
  assert.match(cib, /<nav class="topnav" lang="en"[^>]*>.*?\/banks\/en" aria-current="true">Banks/, 'banks/en/cib.html nav links the Arabic hub');
});

// 17 Nov: df000e5e fixed the active nav contrast in theme.css and rebuilt 2,658 pages with
// build-pages.mjs, but go.html and go-ar.html come from build-go.mjs and kept the old rule,
// so PSI on /go still failed. Every built page must carry the theme as it is now.
test('every built page inlines the current theme.css', async () => {
  const { builtPages } = await import('./walk.mjs');
  const { css } = await import('./partials.mjs');
  const root = new URL('../', import.meta.url);
  const theme = css(readFileSync(new URL('partials/theme.css', root), 'utf8').replace(/\r\n/g, '\n'));
  const files = builtPages(fileURLToPath(root));
  let checked = 0;
  const stale = [];
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    if (!html.includes('<!--partial:theme.css--><style>')) continue;
    checked++;
    if (!html.includes(theme)) stale.push(f);
  }
  // The hand-written and install pages inline it; bank and feature pages link go-img/site.<hash>.css (shared-css.test.mjs).
  assert.ok(checked >= 6, `only ${checked} built pages carry the theme`);
  assert.deepEqual(stale.slice(0, 5), [], `${stale.length} of ${checked} pages have an old theme.css; run build-pages.mjs and build-go.mjs`);
});

test('a bank or feature page loads its images from the host that served it', () => {
  const IMG = `${B}/go-img/`;
  const html = `<meta property="og:image" content="${IMG}og.png" /><img src="${IMG}app-store-en.svg" /><source srcset="${IMG}2f-ar-480.avif 480w, ${IMG}2f-ar-720.avif 720w" />`;
  // banks/x is /projects/masareef/banks/x on www and /masareef-privacy/banks/x on github.io:
  // one level up is go-img/ on both, so a crawl of the github.io copy never bills Vercel.
  const ar = localImages(html, 'banks/aaib.html');
  assert.match(ar, /<img src="\.\.\/go-img\/app-store-en\.svg"/);
  assert.match(ar, /srcset="\.\.\/go-img\/2f-ar-480\.avif 480w, \.\.\/go-img\/2f-ar-720\.avif 720w"/);
  // Meta and JSON-LD images stay absolute: they are read off the page, not resolved against it.
  assert.ok(ar.includes(`content="${IMG}og.png"`));
  assert.match(localImages(html, 'features/en/budget.html'), /src="\.\.\/\.\.\/go-img\/app-store-en\.svg"/);
  // www serves an index without its trailing slash (/projects/masareef/banks): relative would miss.
  assert.equal(localImages(html, 'banks/index.html'), html);
  assert.equal(localImages(html, 'banks/en/index.html'), html);
  assert.equal(localImages(html, 'go.html'), html);
  assert.equal(localImages(ar, 'banks/aaib.html'), ar);
});

// A French bank page wears the French footer (partials/footer.fr.html), never the English or Arabic one,
// and links French or English pages, never Arabic ones. build-pages.mjs re-stamps banks/fr the same way.
test('banks/fr pages carry the French footer and link no Arabic page', () => {
  const dir = new URL('../banks/fr/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.html'));
  assert.ok(files.length > 0);
  // On Windows either side can be CRLF (git checkout) or LF (build output): compare LF to LF.
  const read = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
  const fr = read(new URL('../partials/footer.fr.html', import.meta.url)).trimEnd();
  assert.match(fr, /^<footer [^>]*lang="fr"/);
  for (const f of files) {
    const html = read(new URL(f, dir));
    // The page's images load relative to it (localImages), so compare with the partial stamped the same way.
    assert.ok(html.includes(`<!--partial:footer.fr.html-->${localImages(fr, 'banks/fr/' + f)}<!--/partial:footer.fr.html-->`), `${f}: not the French footer`);
    assert.ok(!html.includes('partial:footer.en.html') && !html.includes('partial:footer.ar.html'), `${f}: another footer`);
    assert.match(html, /Politique de confidentialité/, `${f}: footer not French`);
    const foot = html.match(/<footer class="sitefoot[\s\S]*?<\/footer>|<footer data-place="footer"[\s\S]*?<\/footer>/)[0];
    assert.doesNotMatch(foot, /\/(?:banks|features)\/(?!en[/"]|fr[/"])/, `${f}: footer links an Arabic page`);
  }
});

test('frPage links the French twin when it exists, the English page otherwise, and a second pass changes nothing', () => {
  const head = `<head><link rel="alternate" hreflang="ar" href="${B}/banks/cib" /><link rel="alternate" hreflang="en" href="${B}/banks/en/cib" /><link rel="alternate" hreflang="fr" href="${B}/banks/fr/cib" /></head>`;
  const html = `${head}<body><a href="${B}/banks">Banks</a><a href="${B}/banks/bcp-ma">BCP</a><a href="${B}/banks/nbe">NBE</a><a href="${B}/go">Go</a><div class="switch" role="group"><button id="btn-en"></button></div></body>`;
  const out = frPage(html, new Set(['bcp-ma']));
  assert.match(out, /hreflang="ar" href="[^"]+\/banks\/cib"/, 'head stays');
  assert.match(out, /\/banks\/en">Banques/);
  assert.match(out, /\/banks\/fr\/bcp-ma">BCP/);
  assert.match(out, /\/banks\/en\/nbe">NBE/);
  assert.match(out, /id="btn-fr" lang="fr" aria-pressed="true"/);
  assert.equal(frPage(out, new Set(['bcp-ma'])), out);
});
