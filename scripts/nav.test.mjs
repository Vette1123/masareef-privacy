// node --test scripts/nav.test.mjs
// The header nav must send each language to a page IN that language, on every page that wears it:
// English reads go, banks/en, privacy; Arabic reads go-ar, banks, privacy. (The English nav once
// linked the Arabic /banks, so a reader who never touched the toggle was handed Arabic: 17 Dec.)
import { pageLang } from './one-language.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = 'https://www.mohamedgado.com/projects/masareef';
const EN = [`${B}/go`, `${B}/banks/en`, `${B}/privacy`];
const hrefs = (nav) => [...nav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
const navs = (html) => Object.fromEntries([...html.matchAll(/<nav class="topnav" lang="(\w+)"[\s\S]*?<\/nav>/g)].map((m) => [m[1], m[0]]));
const brands = (html) => Object.fromEntries([...html.matchAll(/<a class="brand" lang="(\w+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
const read = (f) => fs.readFileSync(path.join(repo, f), 'utf8');

function pages() {
  const out = ['index.html', 'terms.html', 'delete-account.html', 'go.html', 'go-ar.html'];
  for (const d of ['banks', 'banks/en', 'features', 'features/en'])
    for (const f of fs.readdirSync(path.join(repo, d)).filter((f) => f.endsWith('.html'))) out.push(`${d}/${f}`);
  return out;
}

test('the header partial: English nav and brand go to English pages, Arabic nav and brand to Arabic ones', () => {
  const h = read('partials/header.html');
  assert.deepEqual(hrefs(navs(h).en), EN);
  assert.deepEqual(hrefs(navs(h).ar), [`${B}/go-ar`, `${B}/banks`, `${B}/privacy#ar`]);
  assert.deepEqual(brands(h), { en: `${B}/go`, ar: `${B}/go-ar` });
});

test('every built page carries the same nav targets', () => {
  const bad = [];
  for (const f of pages()) {
    const html = read(f);
    const n = navs(html);
    // An English-served page (banks/en, features/en) also points its hidden Arabic nav at banks/en: the toggle there swaps the page.
    const arBanks = /^(banks|features)\/en\//.test(f) ? `${B}/banks/en` : `${B}/banks`;
    const okEn = JSON.stringify(hrefs(n.en ?? '')) === JSON.stringify(EN);
    const okAr = JSON.stringify(hrefs(n.ar ?? '')) === JSON.stringify([`${B}/go-ar`, arBanks, `${B}/privacy#ar`]);
    const b = brands(html);
    // A page with a URL per language keeps only its own half (one-language.mjs).
    const own = pageLang(html);
    const [en, ar] = [own !== 'ar', own !== 'en'];
    if ((en && (!okEn || b.en !== `${B}/go`)) || (ar && (!okAr || b.ar !== `${B}/go-ar`))) bad.push(f);
  }
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} pages with a wrong nav`);
});

test('the active-page marker sits on the right link', () => {
  const cur = (f, lang) => [...navs(read(f))[lang].matchAll(/<a href="([^"]+)" aria-current="page"/g)].map((m) => m[1]);
  assert.deepEqual(cur('go.html', 'en'), [`${B}/go`]);
  assert.deepEqual(cur('go-ar.html', 'ar'), [`${B}/go-ar`]);
  assert.deepEqual(cur('index.html', 'en'), [`${B}/privacy`]);
  assert.deepEqual(cur('index.html', 'ar'), [`${B}/privacy#ar`]);
  assert.deepEqual(cur('banks/en/index.html', 'en'), [`${B}/banks/en`]);
  assert.deepEqual(cur('banks/index.html', 'ar'), [`${B}/banks`]);
});
