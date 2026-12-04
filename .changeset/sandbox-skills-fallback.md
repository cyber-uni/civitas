---
'civitas': patch
---

`commission` and `refit` fall back to `.agents/skills/<name>/` at the same scope when writing to the harness's skills folder fails with EPERM, EACCES, or EROFS, as when Claude Code's sandbox blocks `.claude/skills`. They print a warning that names the folder written, the error, the blocked path, and that the harness may not load skills from `.agents/skills/`. `refit` and `decommission` find an automaton in the fallback folder. Any other error still fails.
