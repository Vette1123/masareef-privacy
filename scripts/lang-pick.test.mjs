// node --test scripts/lang-pick.test.mjs
// partials/lang-pick.js decides the language before paint. Run the real file against a fake
// browser: the language a reader is SHOWN must carry to the next page, whatever their phone's
// locale; only the toggle (stored key) or a section anchor changes it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const SRC = fs.readFileSync(new URL('../partials/lang-pick.js', import.meta.url), 'utf8');

// One tab: `session` survives page loads, `local` survives the browser. Returns what the page ended up as.
function load({ lang = 'en', alt = null, hash = '', locale = 'en-US', ua = 'Mozilla/5.0 Mobile', local = {}, session = {} }) {
  const attrs = { 'data-alt': alt };
  const classes = new Set();
  const store = (o) => ({ getItem: (k) => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); }, removeItem: (k) => { delete o[k]; } });
  const root = { lang, dir: '', style: {}, classList: { add: (c) => classes.add(c) }, getAttribute: (k) => attrs[k] ?? null };
  let redirect = null;
  const ctx = {
    document: { documentElement: root },
    localStorage: store(local),
    sessionStorage: store(session),
    navigator: { language: locale, userAgent: ua },
    location: { hash, search: '', replace: (u) => { redirect = u; } },
  };
  vm.runInNewContext(SRC, ctx);
  return { lang: root.lang, redirect, session, local };
}
const ALT_EN_GO = 'go-ar';

test('English shown on an Arabic phone: the next two-language page stays English', () => {
  const session = {};
  // English shown on one origin (stored choice), then the privacy page (both languages in the DOM) on another with no choice stored.
  const first = load({ lang: 'en', alt: ALT_EN_GO, locale: 'ar-EG', local: { 'masareef-privacy-lang': 'en' }, session });
  assert.equal(first.lang, 'en');
  const next = load({ lang: 'en', locale: 'ar-EG', session }); // no stored key on this origin
  assert.equal(next.lang, 'en');
});

test('a language shown carries across a hop to a one-URL-per-language page', () => {
  const session = { 'masareef-privacy-shown': 'ar' };
  assert.equal(load({ lang: 'en', alt: 'https://x/banks', locale: 'en-US', session }).redirect, 'https://x/banks');
});

test('the toggle beats what was last shown', () => {
  const r = load({ lang: 'en', locale: 'en-US', local: { 'masareef-privacy-lang': 'ar' }, session: { 'masareef-privacy-shown': 'en' } });
  assert.equal(r.lang, 'ar');
});

test('a section anchor beats the toggle and what was shown', () => {
  const r = load({ lang: 'en', hash: '#ar-privacy', local: { 'masareef-privacy-lang': 'en' }, session: { 'masareef-privacy-shown': 'en' } });
  assert.equal(r.lang, 'ar');
});

test('the Arabic install URL stays Arabic on an English phone, shown or not', () => {
  assert.equal(load({ lang: 'ar', alt: 'go', locale: 'en-US' }).lang, 'ar');
  assert.equal(load({ lang: 'ar', alt: 'go', locale: 'en-US', session: { 'masareef-privacy-shown': 'en' } }).redirect, null);
});

test('a first visit with nothing shown still follows the phone language', () => {
  assert.equal(load({ lang: 'en', locale: 'ar-SA' }).lang, 'ar');
  assert.equal(load({ lang: 'en', locale: 'en-GB' }).lang, 'en');
});

test('a crawler gets the served language and never a remembered one', () => {
  const r = load({ lang: 'ar', ua: 'Googlebot/2.1', locale: 'en-US', session: { 'masareef-privacy-shown': 'en' } });
  assert.equal(r.lang, 'ar');
});

test('the language a page resolves is remembered for the next page', () => {
  assert.equal(load({ lang: 'en', locale: 'ar-EG' }).session['masareef-privacy-shown'], 'ar');
});

// 29 Dec 2026: the Arabic menu and footer began to link privacy#ar, and nothing on the page had that id.
test('the policy has the #ar anchor the Arabic links point at', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<[a-z]+[^>]*\sid="ar"/);
});
