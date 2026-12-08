// Writes lastmod.json: each page's date is the last commit that changed what a reader sees,
// not the last commit that touched the file. mohamedgado.com's sitemap dates these pages
// from it.
//
// 5 Dec 2026: a CSS fix inlined into every page moved 760 of 1,065 sitemap dates to one day.
// Google ignores a lastmod that moves site-wide, and the bump sent its crawler back to
// ~1,000 indexed pages while 232 bank pages sat "discovered, not indexed".
//
// Content = <title>, meta description and the visible text, with every inlined partial
// (<!--partial:x--> ... <!--/partial:x-->), <script> and <style> removed. Its sha256 is kept
// in .github/lastmod-hash.json. Same hash: the old date stays. New hash: HEAD's date. No hash
// (a new page, or the first run): walk the file's history back to the last commit whose
// content differs, one `git cat-file --batch` per step for every page still undated.
//
//   node lastmod.mjs            run in the root of the site repo (the composite action does)
//
// ponytail: text only. A change to a link's href with the same link text, or to an image,
// keeps the old date. Upgrade path: hash the hrefs and srcs too.
import { execFileSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export const HASHES = '.github/lastmod-hash.json'

/** What a reader sees on the page: title, description, text. Chrome and code removed. */
export function contentText(html) {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? ''
  const desc = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ?? ''
  const body = html
    .replace(/<!--partial:([\w.-]+)-->[\s\S]*?<!--\/partial:\1-->/g, ' ')
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<head\b[\s\S]*?<\/head>/i, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
  return [title, desc, body].join('\n').replace(/\s+/g, ' ').trim()
}

export const contentHash = (html) => crypto.createHash('sha256').update(contentText(html)).digest('hex').slice(0, 16)

/**
 * The content date of each page in `history` (file -> [{ date, html() }] newest first, [0] is
 * the current version): the date of the oldest version in the newest run with the current
 * text. `read(step, files)` returns the html of version `step` for each file, batched.
 */
export function historyDates(history, read) {
  const out = {}
  const current = {}
  for (const [f, versions] of Object.entries(history)) current[f] = versions[0].text
  let open = Object.keys(history)
  for (let step = 1; open.length; step++) {
    const ended = open.filter((f) => history[f].length <= step)
    for (const f of ended) out[f] = history[f][step - 1].date
    open = open.filter((f) => history[f].length > step)
    if (!open.length) break
    const html = read(step, open)
    const next = []
    for (const f of open) {
      if (contentText(html[f]) !== current[f]) out[f] = history[f][step - 1].date
      else next.push(f)
    }
    open = next
  }
  return out
}

/** New dates and hashes from the current pages and the last run's state. */
export function datePages({ pages, prevDates, prevHashes, today, dateFromHistory }) {
  const dates = {}
  const hashes = {}
  const undated = []
  for (const [f, html] of Object.entries(pages)) {
    hashes[f] = contentHash(html)
    if (prevHashes[f] === undefined || !prevDates[f]) undated.push(f)
    else dates[f] = prevHashes[f] === hashes[f] ? prevDates[f] : today
  }
  Object.assign(dates, undated.length ? dateFromHistory(undated) : {})
  return { dates, hashes, undated: undated.length }
}

const git = (args, input) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { input, maxBuffer: 1 << 30 })

/** Blob contents for `shas`, in one `git cat-file --batch`. */
function blobs(shas) {
  const buf = git(['cat-file', '--batch'], shas.join('\n') + '\n')
  const out = {}
  let i = 0
  while (i < buf.length) {
    const nl = buf.indexOf(10, i)
    const [sha, type, size] = buf.subarray(i, nl).toString().split(' ')
    if (type !== 'blob') throw new Error(`lastmod: ${sha} is ${type}`)
    out[sha] = buf.subarray(nl + 1, nl + 1 + Number(size)).toString('utf8')
    i = nl + 1 + Number(size) + 1
  }
  return out
}

/** file -> [{ date, blob }] newest first, from one pass over the log. */
function fileVersions(files) {
  const want = new Set(files)
  const versions = {}
  let date = ''
  for (const l of git(['log', '--no-renames', '--format=@%cs', '--raw', '--no-abbrev', '--', '*.html']).toString().split('\n')) {
    if (l.startsWith('@')) date = l.slice(1)
    else if (l.startsWith(':')) {
      const [meta, file] = l.split('\t')
      const blob = meta.split(' ')[3]
      if (!want.has(file) || /^0+$/.test(blob)) continue
      ;(versions[file] ??= []).push({ date, blob })
    }
  }
  return versions
}

function main() {
  const files = git(['ls-files', '*.html']).toString().split('\n').filter(Boolean).sort()
  if (!files.length) throw new Error('lastmod: no pages')
  const pages = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]))
  const json = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {})
  const today = git(['log', '-1', '--format=%cs']).toString().trim()
  const { dates, hashes, undated } = datePages({
    pages,
    prevDates: json('lastmod.json'),
    prevHashes: json(HASHES),
    today,
    dateFromHistory(need) {
      const v = fileVersions(need)
      const history = {}
      for (const f of need) {
        if (!v[f]?.length) history[f] = [{ date: today, text: contentText(pages[f]) }]
        else history[f] = v[f].map((x, i) => ({ ...x, text: i === 0 ? contentText(pages[f]) : undefined }))
      }
      return historyDates(history, (step, open) => {
        const shas = open.map((f) => history[f][step].blob)
        const got = blobs([...new Set(shas)])
        return Object.fromEntries(open.map((f, i) => [f, got[shas[i]]]))
      })
    },
  })
  const bad = files.filter((f) => !/^\d{4}-\d{2}-\d{2}$/.test(dates[f] ?? ''))
  if (bad.length) throw new Error(`lastmod: ${bad.length} undated: ${bad.slice(0, 5).join(' ')}`)
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]))
  fs.writeFileSync('lastmod.json', JSON.stringify(sorted(dates), null, 1) + '\n')
  fs.mkdirSync('.github', { recursive: true })
  fs.writeFileSync(HASHES, JSON.stringify(sorted(hashes), null, 1) + '\n')
  const moved = files.filter((f) => dates[f] === today).length
  console.log(`lastmod: ${files.length} pages, ${undated} dated from history, ${moved} dated ${today}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
