// node --test scripts/shared-css.test.mjs
// 13 Dec: 2,800 generated pages each carried ~28 KB of identical inline CSS. They link two cached,
// content-hashed sheets in go-img/ instead; this holds the pages to it and the sheets to the partials.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repo } from './seo.mjs';
import { firstPaintStyle, siteSheet } from './partials.mjs';

const pages = ['banks', 'banks/en', 'features', 'features/en'].flatMap((d) =>
  fs.readdirSync(path.join(repo, d)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`));

// 14 Dec: the one inline <style> left is the first-paint background, ahead of the sheets, or the
// first frame is white until site.css lands (portfolio check:prod flagged 34 live pages).
test('every bank and feature page links the shared sheets, with only the first-paint <style> before them', () => {
  const site = siteSheet().name;
  const early = firstPaintStyle();
  assert.ok(pages.length > 2000, `${pages.length} pages`);
  const bad = [];
  for (const f of pages) {
    // The one other rule allowed: the bank index hides its search box when JavaScript is off.
    const html = fs.readFileSync(path.join(repo, f), 'utf8').replace('<noscript><style>.find{display: none}</style></noscript>', '');
    const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    const styles = html.match(/<style[\s\S]*?<\/style>/g) ?? [];
    if (styles.length !== 1 || styles[0] !== early) bad.push(`${f}: an inline <style> other than the first-paint one`);
    const at = html.indexOf(early);
    if (at === -1 || at > html.indexOf('<link rel="stylesheet"')) bad.push(`${f}: no first-paint background before the sheets`);
    if (!links.some((l) => l.endsWith(`go-img/${site}`))) bad.push(`${f}: no ${site}`);
    for (const l of links) {
      const local = l.replace('https://www.mohamedgado.com/projects/masareef/', '');
      const at = l.startsWith('http') ? path.join(repo, local) : path.join(repo, path.dirname(f), l);
      if (!fs.existsSync(at)) bad.push(`${f}: ${l} does not exist`);
    }
  }
  assert.deepEqual(bad.slice(0, 5), [], `${bad.length} findings`);
});

test('the site sheet is the current theme + lang, and no old sheet is left behind', () => {
  const site = siteSheet();
  assert.equal(fs.readFileSync(path.join(repo, 'go-img', site.name), 'utf8'), site.css);
  const left = fs.readdirSync(path.join(repo, 'go-img')).filter((f) => /^site\.[0-9a-f]+\.css$/.test(f) && f !== site.name);
  assert.deepEqual(left, []);
});
