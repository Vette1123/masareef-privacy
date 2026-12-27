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

  // 27 Dec 2026: a new paragraph went into the English half only. The headings differ on purpose (the Arabic title is an h2).
  test(`${page}: the Arabic half has every block the English half has`, () => {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    const half = (lang) => {
      const at = html.indexOf(`<section id="doc-${lang}"`)
      assert.notEqual(at, -1, `no doc-${lang} section`)
      return html.slice(at, html.indexOf('</section>', at))
    }
    for (const tag of ['h3', 'p', 'li', 'td', 'strong']) {
      const [en, ar] = ['en', 'ar'].map((lang) => half(lang).match(new RegExp(`<${tag}[ >]`, 'g'))?.length ?? 0)
      assert.equal(ar, en, `<${tag}>: English ${en}, Arabic ${ar}`)
    }
  })
}
