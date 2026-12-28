// node --test scripts/design.test.mjs
// Pins the design-detector fixes of 2026-12-05 in the shared partials, so a later edit can't
// bring back a side stripe, a glow bar, a too-faint label or a 72ch line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const theme = readFileSync(new URL('../partials/theme.css', import.meta.url), 'utf8');
const doc = readFileSync(new URL('../partials/doc.css', import.meta.url), 'utf8');

const rule = (css, selector) => {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no ${selector} rule`);
  return css.slice(at, css.indexOf('}', at));
};
const lum = (hex) => {
  const c = hex.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const token = (name) => theme.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];

test('the light theme --faint keeps 5:1 on the hero tint (--bg-2), with room under AA', () => {
  const r = ratio(token('faint'), token('bg-2'));
  assert.ok(r >= 5, `--faint ${token('faint')} on --bg-2 ${token('bg-2')} is ${r.toFixed(2)}:1, want >= 5`);
});

test('a note is a tinted card with a full hairline, never a thick side stripe', () => {
  assert.doesNotMatch(rule(doc, '.note'), /border-(inline-start|left|right|inline-end)\s*:/);
});

test('the TOC pill carries no glowing bar', () => {
  assert.doesNotMatch(doc, /\.toc-pill::before/);
});

test('reading text stays within a 66ch measure', () => {
  const ch = Number(rule(theme, '.prose').match(/max-width:\s*(\d+)ch/)?.[1]);
  assert.ok(ch && ch <= 66, `.prose max-width is ${ch}ch, want <= 66`);
});

// A stretched ::after (the row's full height) turned 45deg poked 20px past a two-line row.
test('a FAQ row turns its + inside a small clipped square that never stretches', () => {
  const after = rule(theme, 'summary::after');
  assert.match(after, /align-self:\s*center/);
  assert.match(after, /overflow:\s*hidden/);
  const size = Number(after.match(/\bwidth:\s*(\d+)px/)?.[1]);
  const inset = Number(after.match(/margin-inline-end:\s*(\d+)px/)?.[1]);
  assert.ok(size && inset >= (size * Math.SQRT2 - size) / 2, `a ${size}px box turned 45deg needs ${((size * Math.SQRT2 - size) / 2).toFixed(1)}px inset, has ${inset}`);
});

// 28 Dec 2026: above 700 Windows picks Segoe UI Black, which has no Arabic, and every Arabic headline
// was drawn in Times New Roman.
test('no Arabic rule asks for a weight Windows has no Arabic font for', () => {
  const template = readFileSync(new URL('../go.template.html', import.meta.url), 'utf8');
  for (const css of [theme, doc, template]) {
    for (const [line, weight] of css.matchAll(/^.*lang="ar"[^{\n]*\{[^}\n]*font-weight: (\d+).*$/gm)) assert.ok(Number(weight) <= 700, line.trim());
  }
  assert.match(rule(theme, 'html[lang="ar"] .title, [lang="ar"] .title'), /font-weight: 700/);
  assert.match(rule(template, 'html[lang="ar"] .big'), /font-weight: 700/);
});

// Letter spacing pulls joined Arabic letters apart. It reached the footer headings, table headers
// and install facts through rules written for English.
test('letter spacing never reaches Arabic text', () => {
  assert.match(theme, /^\[lang="ar"\], \[lang="ar"\] \* \{ letter-spacing: 0 !important; \}$/m);
});
