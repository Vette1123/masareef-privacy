import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { builtPages, walk } from './walk.mjs';

test('a git worktree inside .claude is not part of the site', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
  for (const f of ['index.html', 'banks/cib.html', 'go.template.html', 'go-img/a.jpg', 'partials/nav.html', '.claude/worktrees/x/index.html', '.git/x.html', 'node_modules/y/z.html']) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), '');
  }
  const rel = (list) => list.map((p) => path.relative(root, p).split(path.sep).join('/')).sort();
  assert.deepEqual(rel(builtPages(root)), ['banks/cib.html', 'index.html']);
  assert.deepEqual(rel(walk(root, ['partials'])), ['banks/cib.html', 'go-img/a.jpg', 'go.template.html', 'index.html']);
  fs.rmSync(root, { recursive: true });
});
