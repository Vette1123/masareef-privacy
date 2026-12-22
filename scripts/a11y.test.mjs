import test from 'node:test';
import assert from 'node:assert/strict';
import { a11y, auditA11y } from './a11y.mjs';

const page = (body, head = '<title>t</title>') => `<html lang="en"><head>${head}</head><body><main id="main">${body}</main></body></html>`;
const rules = (h) => a11y(h).map((f) => f[0]);

test('a clean page has no findings', () => assert.deepEqual(a11y(page('<h1>a</h1><h2>b</h2><a href="/x">x</a><img src="i" alt="">')), []));
test('flags each decidable violation', () => {
  assert.ok(rules(page('<img src="i">')).includes('img without alt'));
  assert.ok(rules(page('<a href="/x"><img src="i" alt=""></a>')).includes('link without a name'));
  assert.ok(rules(page('<button></button>')).includes('button without a name'));
  assert.ok(rules(page('<input type="text">')).includes('form field without a label'));
  assert.ok(rules(page('<h1>a</h1><h3>b</h3>')).includes('heading level skipped'));
  assert.ok(rules(page('<p id="a"></p><p id="a"></p>')).includes('duplicate id'));
  assert.ok(rules(page('<iframe src="x"></iframe>')).includes('iframe without title'));
  assert.ok(rules(page('<a href="#nope">x</a>')).includes('in-page link to a missing id'));
  assert.ok(rules(page('x').replace(' lang="en"', '')).includes('html has no lang'));
  assert.ok(rules(page('x', '<title>t</title><meta name="viewport" content="width=device-width, user-scalable=no">')).includes('viewport blocks zoom'));
});
test('every page of the site passes', () => {
  const { out, count } = auditA11y();
  assert.ok(count > 100, `only ${count} pages walked`);
  assert.deepEqual(out, {});
});

test('a field inside a label with words is named; an empty label or only options does not count', () => {
  const rules = (body) => a11y(`<html lang="en"><title>t</title><main>${body}</main></html>`).map(([rule]) => rule);
  assert.deepEqual(rules('<label><input type="radio" />Same wallet</label>'), []);
  for (const bad of ['<label><input type="radio" /></label>', '<label><select><option>1</option></select></label>', '<label>Words</label><input type="text" />']) {
    assert.deepEqual(rules(bad), ['form field without a label'], bad);
  }
});
