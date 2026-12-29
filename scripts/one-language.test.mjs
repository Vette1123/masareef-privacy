// node --test scripts/one-language.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { applyPartials, frPage, partial, slot } from './partials.mjs';
import { oneLanguage, strays } from './one-language.mjs';
import { builtPages } from './walk.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const pages = () => builtPages(repo);

const page = (lang, body, alt = ' data-alt="x"') => `<!doctype html><html lang="${lang}"${alt}><body>${body}</body></html>`;

test('an Arabic link in an English footer is caught, even marked lang="ar" (29 Dec 2026)', () => {
  const footer = '<footer class="sitefoot"><ul><li><a href="/go-ar" lang="ar" hreflang="ar">تحميل Masareef</a></li><li><a href="/go">Download Masareef</a></li></ul></footer>';
  assert.deepEqual(strays(page('en', footer)), ['a: تحميل Masareef']);
  assert.deepEqual(strays(page('ar', footer)), ['a: Download Masareef']);
});

test('labels a screen reader speaks count too; names and the language switch do not', () => {
  assert.deepEqual(strays(page('en', '<nav aria-label="القائمة"><img alt="صورة" /></nav>')), ['nav aria-label: القائمة', 'img alt: صورة']);
  assert.deepEqual(strays(page('ar', '<button id="btn-en" lang="en">English</button><b>Mohamed Gado</b><p>على App Store</p>')), []);
  assert.deepEqual(strays(page('en', '<button id="btn-ar" lang="ar">العربية</button>')), []);
});

test('a page that holds both languages is read by block', () => {
  assert.deepEqual(strays(page('ar', '<div lang="en">Privacy policy</div><div>سياسة الخصوصية</div>', '')), []);
  assert.deepEqual(strays(page('ar', '<div lang="en">سياسة الخصوصية</div>', '')), ['div: سياسة الخصوصية']);
});

test('the shared header and both footers, as a page of each language gets them, are clean', () => {
  for (const lang of ['ar', 'en']) {
    const html = applyPartials(page(lang, slot('header.html') + slot(`footer.${lang}.html`)));
    assert.deepEqual(strays(html), [], lang);
    assert.equal(html.match(/<nav class="topnav"/g).length, 1, `${lang}: one menu`);
    assert.match(html, new RegExp(`id="btn-${lang}"[^>]*aria-pressed="true"`));
    assert.equal(html.match(/aria-pressed="true"/g).length, 1);
    assert.match(html, lang === 'ar' ? /class="theme"[^>]* aria-label="التبديل/ : /class="theme"[^>]* aria-label="Switch to dark/);
  }
});

test('a French page carries no Arabic', () => {
  const html = frPage(applyPartials('<!doctype html><html lang="fr" data-alt="x"><head><link rel="alternate" hreflang="ar" href="a" /><link rel="alternate" hreflang="en" href="e" /><link rel="alternate" hreflang="fr" href="f" /></head><body>' + slot('header.html') + slot('footer.fr.html') + '</body></html>'));
  assert.deepEqual(strays(html), []);
});

test('a page with both languages keeps both menus', () => {
  assert.equal(oneLanguage(page('en', partial('header.html'), '')).match(/<nav class="topnav"/g).length, 2);
});

// The bank and feature pages' text is written by masareef-app (`pnpm site:banks`); what this repo
// puts on them, the header, skip link and footer, is checked here.
const chrome = (html) => (/<html[^>]*\sdata-alt="/.test(html) ? html.match(/<html[^>]*>/)[0] + [...html.matchAll(/<a class="skip"[\s\S]*?<\/a>|<header class="top"[\s\S]*?<\/header>|<footer [^>]*class="sitefoot[\s\S]*?<\/footer>/g)].join('') : html);

test('no built page shows the other language', () => {
  const found = pages().flatMap((p) => {
    const html = fs.readFileSync(p, 'utf8');
    const file = path.relative(repo, p).split(path.sep).join('/');
    return strays(/^(banks|features)\//.test(file) ? chrome(html) : html).map((s) => `${file}: ${s}`);
  });
  assert.ok(!found.length, `${found.length} stray strings:\n${found.slice(0, 20).join('\n')}`);
});
