import assert from 'node:assert/strict'
import test from 'node:test'

import { contentHash, contentText, datePages, historyDates } from '../.github/actions/lastmod/lastmod.mjs'

const page = (text, css = 'a{}', title = 'Bank') =>
  `<html><head><title>${title}</title><meta name="description" content="d"><!--partial:theme.css--><style>${css}</style><!--/partial:theme.css--></head>` +
  `<body><!--partial:header.html--><header>nav ${css}</header><!--/partial:header.html--><main><p>${text}</p></main><script>x=1</script></body></html>`

test('chrome, partials, scripts and styles are not content; title and text are', () => {
  assert.equal(contentHash(page('hello', 'a{}')), contentHash(page('hello', 'b{color:red}')))
  assert.notEqual(contentHash(page('hello')), contentHash(page('hello world')))
  assert.notEqual(contentHash(page('hello', 'a{}', 'Bank')), contentHash(page('hello', 'a{}', 'Bank app')))
  assert.equal(contentText(page('hello')), 'Bank d hello')
})

test('a CSS-only change keeps the date, a text change takes HEAD date, a new page asks history', () => {
  const prevDates = { 'a.html': '2026-11-10', 'b.html': '2026-11-10' }
  const prevHashes = { 'a.html': contentHash(page('A')), 'b.html': contentHash(page('B')) }
  const pages = { 'a.html': page('A', 'z{}'), 'b.html': page('B changed'), 'c.html': page('C') }
  const r = datePages({ pages, prevDates, prevHashes, today: '2026-12-08', dateFromHistory: (f) => Object.fromEntries(f.map((x) => [x, '2026-12-01'])) })
  assert.deepEqual(r.dates, { 'a.html': '2026-11-10', 'b.html': '2026-12-08', 'c.html': '2026-12-01' })
  assert.equal(r.undated, 1)
})

test('history walk: the date is the oldest version in the newest run with the same text', () => {
  const versions = {
    // newest first: CSS bump, CSS bump, real text change, older text
    'a.html': [page('v2', 'c3'), page('v2', 'c2'), page('v2', 'c1'), page('v1', 'c1')],
    'b.html': [page('only')],
    'c.html': [page('same', 'x'), page('same', 'y')],
  }
  const dates = { 'a.html': ['2026-12-05', '2026-12-04', '2026-11-12', '2026-11-01'], 'b.html': ['2026-11-03'], 'c.html': ['2026-12-05', '2026-11-02'] }
  const history = Object.fromEntries(Object.entries(versions).map(([f, v]) => [f, v.map((h, i) => ({ date: dates[f][i], text: i === 0 ? contentText(h) : undefined }))]))
  const reads = []
  const out = historyDates(history, (step, open) => {
    reads.push(open.length)
    return Object.fromEntries(open.map((f) => [f, versions[f][step]]))
  })
  assert.deepEqual(out, { 'a.html': '2026-11-12', 'b.html': '2026-11-03', 'c.html': '2026-11-02' })
  assert.deepEqual(reads, [2, 1, 1], 'one batched read per step, only for pages still open')
})
