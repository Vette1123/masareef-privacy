// node --test scripts/shared-css.test.mjs
// 13 Dec: 2,800 generated pages each carried ~28 KB of identical inline CSS. They link two cached,
// content-hashed sheets in go-img/ instead; this holds the pages to it and the sheets to the partials.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repo } from './seo.mjs';
import { siteSheet } from './partials.mjs';

const pages = ['banks', 'banks/en', 'features', 'features/en'].flatMap((d) =>
  fs.readdirSync(path.join(repo, d)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`));

test('every bank and feature page links the shared sheets and carries no inline <style>', () => {
  const site = siteSheet().name;
  assert.ok(pages.length > 2000, `${pages.length} pages`);
  const bad = [];
  for (const f of pages) {
    const html = fs.readFileSync(path.join(repo, f), 'utf8');
    const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    if (/<style/.test(html)) bad.push(`${f}: inline <style>`);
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
