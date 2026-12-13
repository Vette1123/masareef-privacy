// The hand-written pages (policy, terms, deletion, 404) carry the shared look from
// partials/ between <!--partial:NAME--> markers. This fills them in place and minifies
// every inline <style>, as build-go.mjs does. Edit a partial, then run this and commit.
//
//   node scripts/build-pages.mjs           rewrite the pages
//   node scripts/build-pages.mjs --check   exit 1 naming pages that are stale, write nothing
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyPartials, css, enLinks, labelCells, localImages, siteSheet, SITE } from './partials.mjs';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// Every two-language page: the show-one-language rules and both footers.
const bilingual = [...SITE, 'lang.css', 'doc.css', 'footer.en.html', 'footer.ar.html'];
const PAGES = {
  'index.html': [...bilingual, 'toc.js'],
  'terms.html': bilingual,
  'delete-account.html': bilingual,
  '404.html': [...SITE, 'footer.en.html'],
};

const minify = (html) => html.replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => `<style>${css(c)}</style>`);
const build = (html, require) => minify(labelCells(applyPartials(html, { require })));
// The bank pages are masareef-app's (`pnpm site:banks`), but they carry these same partials, so a
// partial edit re-stamps them here too: partials and minify only, their content stays the app's.
// banks/en and features/ (+ features/en) are the same generator's output and carry the same footer.
for (const dir of ['banks', 'banks/en', 'features', 'features/en'])
  for (const f of fs.readdirSync(path.join(repo, dir)).filter((f) => f.endsWith('.html'))) PAGES[`${dir}/${f}`] = null;

// The shared sheet the generated pages link (partials.mjs): written here, older hashes dropped.
const sheet = siteSheet();
const sheetAt = path.join(repo, 'go-img', sheet.name);
const check = process.argv.includes('--check');
const stale = [];
if (!fs.existsSync(sheetAt) || fs.readFileSync(sheetAt, 'utf8') !== sheet.css) {
  stale.push(`go-img/${sheet.name}`);
  if (!check) fs.writeFileSync(sheetAt, sheet.css);
}
for (const f of fs.readdirSync(path.join(repo, 'go-img')).filter((f) => /^site\.[0-9a-f]+\.css$/.test(f) && f !== sheet.name)) {
  stale.push(`go-img/${f} (old sheet)`);
  if (!check) fs.unlinkSync(path.join(repo, 'go-img', f));
}
for (const [file, require] of Object.entries(PAGES)) {
  const p = path.join(repo, file);
  // A Windows checkout holds CRLF (core.autocrlf); compare as git stores it, or every page reads stale.
  const old = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const stamped = require ? build(old, require) : minify(applyPartials(old, { file }));
  // banks/en and features/en: the partials link Arabic pages, an English page links English ones.
  // localImages: their images load from whichever host served the page (partials.mjs says why).
  const next = localImages(/^(banks|features)\/en\//.test(file) ? enLinks(stamped) : stamped, file);
  if (next === old) continue;
  stale.push(file);
  if (!check) fs.writeFileSync(p, next);
}
if (check && stale.length) {
  console.error('stale (run node scripts/build-pages.mjs): ' + stale.join(', '));
  process.exit(1);
}
console.log(check ? 'pages up to date' : stale.length ? 'rebuilt: ' + stale.join(', ') : 'nothing to rebuild');
