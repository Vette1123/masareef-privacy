import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// The portfolio's check:legal reads both dates off the live page. This fails before publishing.
for (const page of ['index.html', 'delete-account.html', 'terms.html']) {
  test(`${page}: the JSON-LD date matches the "Last updated" date in both languages`, () => {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    const modified = html.match(/"dateModified": "([\d-]+)"/)?.[1]
    const shown = [...html.matchAll(/(?:Last updated|آخر تحديث): <b><time datetime="([\d-]+)"/g)].map((m) => m[1])
    assert.equal(shown.length, 2, 'one date per language')
    assert.deepEqual(shown, [modified, modified], `dateModified ${modified}, page shows ${shown.join(', ')}`)
  })
}
