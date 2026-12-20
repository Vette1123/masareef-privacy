# The French footer test failed on Windows only

**What.** `banks/fr pages carry the French footer` failed in the main checkout: git had checked the partial out
with CRLF and the generated pages were LF. The pages were right. The test now compares LF to LF.

**Mistakes.**
- The first fix normalised only the partial. A fresh worktree has CRLF pages, so it turned a passing test red there.
- CI runs on Linux, where both sides are LF, so it could not show this.

**What worked.** Running the suite in the worktree before and after the edit, then with the pages as LF.

**Rules.** A test that compares two files from disk normalises line endings on BOTH sides.
