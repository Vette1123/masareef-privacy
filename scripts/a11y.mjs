// Accessibility audit over every built page, node only (no axe, no install: this repo has no
// package.json, and CI runs it bare). It covers the WCAG rules that are decidable from markup:
// page language, names for links, buttons, images, inputs and iframes, unique and resolvable ids,
// heading order, one <main>, no positive tabindex, zoom not blocked. It does not judge colour
// contrast or focus order: those need a browser (the design detector pass in lessons/ does).
// Exported so a11y.test.mjs can assert it; run `node scripts/a11y.mjs` to list every finding
// with counts. Exit 1 on any finding.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { repo } from './seo.mjs';

const SKIP = /^(google[0-9a-f]+\.html|go\.template\.html)$/;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  if (['.git', 'node_modules', 'go-img', 'partials', '.claude'].includes(e.name)) return [];
  return e.isDirectory() ? walk(p) : e.name.endsWith('.html') && !SKIP.test(e.name) ? [p] : [];
});
const attr = (tag, n) => new RegExp(`\\s${n}(?:="([^"]*)"|(?=[\\s>/]))`).exec(tag)?.[1];
const has = (tag, n) => new RegExp(`\\s${n}(?:=|(?=[\\s>/]))`).test(tag);
const strip = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();

// Findings for one page's html: [[rule, detail], ...].
export function a11y(source) {
  const html = strip(source);
  const out = [];
  const bad = (rule, detail = '') => out.push([rule, detail]);
  const ids = [...html.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/g)].map((m) => m[1]);
  const idSet = new Set(ids);
  const root = /<html\b[^>]*>/.exec(html)?.[0] ?? '';
  if (!attr(root, 'lang')) bad('html has no lang');
  if (!/<title>[^<]+<\/title>/.test(html)) bad('page has no title');
  const mains = html.match(/<main\b/g)?.length ?? 0;
  if (mains !== 1) bad('page needs exactly one <main>', `${mains}`);
  for (const [id, n] of Object.entries(ids.reduce((a, i) => ({ ...a, [i]: (a[i] ?? 0) + 1 }), {}))) if (n > 1) bad('duplicate id', id);
  const vp = /<meta[^>]+name="viewport"[^>]*>/.exec(html)?.[0] ?? '';
  if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*(0?\.\d|1(\.0+)?)\b/.test(vp)) bad('viewport blocks zoom', vp);
  for (const m of html.matchAll(/<[a-z][^>]*?\stabindex="([1-9][0-9]*)"[^>]*>/g)) bad('positive tabindex', m[0].slice(0, 70));
  for (const im of html.match(/<img\b[^>]*>/g) ?? []) if (attr(im, 'alt') === undefined) bad('img without alt', im.slice(0, 70));
  for (const f of html.match(/<iframe\b[^>]*>/g) ?? []) if (!attr(f, 'title')) bad('iframe without title', f.slice(0, 70));
  const named = (open, inner) => {
    if (attr(open, 'aria-label')?.trim() || attr(open, 'title')?.trim()) return true;
    const by = attr(open, 'aria-labelledby');
    if (by && by.split(/\s+/).every((i) => idSet.has(i))) return true;
    if (/<img\b[^>]*\salt="[^"]+"/.test(inner)) return true;
    return text(inner).length > 0;
  };
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    if (has(m[0].slice(0, m[0].indexOf('>')), 'href') && !named(`<a${m[1]}>`, m[2])) bad('link without a name', m[0].slice(0, 90));
  }
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    if (!named(`<button${m[1]}>`, m[2])) bad('button without a name', m[0].slice(0, 90));
  }
  // A field inside a <label> that has words of its own is named by it, no for= needed.
  const wrapped = [...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)].map((m) => ({
    from: m.index, to: m.index + m[0].length, words: text(m[1].replace(/<(select|textarea)\b[\s\S]*?<\/\1>/g, ' ')),
  }));
  for (const m of html.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
    const i = m[0];
    if (/\stype="(hidden|submit|button|reset)"/.test(i)) continue;
    const id = attr(i, 'id');
    const labelled = attr(i, 'aria-label')?.trim() || attr(i, 'aria-labelledby') || (id && new RegExp(`<label[^>]*\\sfor="${id}"`).test(html))
      || wrapped.some((l) => l.words && m.index > l.from && m.index < l.to);
    if (!labelled) bad('form field without a label', i.slice(0, 90));
  }
  for (const m of html.matchAll(/<[a-z][^>]*?\saria-(?:labelledby|describedby|controls)="([^"]+)"/g)) {
    for (const ref of m[1].split(/\s+/)) if (!idSet.has(ref)) bad('aria reference to a missing id', ref);
  }
  for (const m of html.matchAll(/<a\b[^>]*?\shref="#([^"]+)"/g)) if (!idSet.has(m[1])) bad('in-page link to a missing id', `#${m[1]}`);
  // Heading order: a level may fall to any lower one but never jump down by two (h2 -> h4).
  let prev = 0;
  for (const m of html.matchAll(/<h([1-6])\b/g)) {
    const level = Number(m[1]);
    if (prev && level > prev + 1) bad('heading level skipped', `h${prev} -> h${level}`);
    prev = level;
  }
  for (const m of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)) if (!text(m[2]) && !/<img\b[^>]*\salt="[^"]+"/.test(m[2])) bad('empty heading', m[0].slice(0, 60));
  return out;
}

export function auditA11y() {
  const out = {};
  const files = walk(repo);
  for (const p of files) {
    const f = path.relative(repo, p).split(path.sep).join('/');
    for (const [rule, detail] of a11y(fs.readFileSync(p, 'utf8'))) (out[rule] ??= []).push(detail ? `${f}: ${detail}` : f);
  }
  return { out, count: files.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { out, count } = auditA11y();
  console.log(`${count} pages`);
  for (const [k, v] of Object.entries(out)) console.log(`\n${k}: ${v.length}\n  ` + v.slice(0, 4).join('\n  '));
  process.exit(Object.keys(out).length ? 1 : 0);
}
