// Every file of the site under a folder, for the audits and tests. One copy: three audits each had
// their own skip list, and only one of them left out .claude/, so a git worktree in there was
// audited as a second site and failed the other two.
import fs from 'node:fs';
import path from 'node:path';

const NEVER = ['.git', '.claude', 'node_modules'];

/** Absolute paths of the files under `dir`. `skip` adds folder names to leave out. */
export const walk = (dir, skip = []) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (NEVER.includes(e.name) || skip.includes(e.name)) return [];
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p, skip) : [p];
});

/** The built pages only: no search-engine proof files, no template. */
const NOT_PAGES = /^(google[0-9a-f]+\.html|go\.template\.html)$/;
export const builtPages = (dir) => walk(dir, ['go-img', 'partials'])
  .filter((p) => p.endsWith('.html') && !NOT_PAGES.test(path.basename(p)));
