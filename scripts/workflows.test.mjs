import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const dir = new URL('../.github/workflows/', import.meta.url)
const workflows = readdirSync(dir).map((name) => ({ name, text: readFileSync(new URL(name, dir), 'utf8').replace(/\r\n/g, '\n') }))
const onPush = ({ text }) => /^ {2}push:/m.test(text)

test('a push audits the site once: a workflow another one calls has no push trigger of its own', () => {
  const pushed = workflows.filter(onPush)
  const called = pushed.flatMap(({ text }) => [...text.matchAll(/uses: \.\/\.github\/workflows\/(\S+)/g)].map((m) => m[1]))
  assert.ok(called.includes('site-checks.yml'), 'the publish no longer runs the audits')
  assert.deepEqual(pushed.map((w) => w.name).filter((name) => called.includes(name)), [])
})

test('the site has one publisher, and every job in it has a time limit', () => {
  const publishers = workflows.filter(({ text }) => text.includes('actions/deploy-pages@'))
  assert.deepEqual(publishers.map((w) => w.name), ['publish-site.yml'])
  const jobs = publishers[0].text.match(/runs-on:/g).length
  assert.equal(publishers[0].text.match(/^ {4}timeout-minutes:/gm).length, jobs)
})
