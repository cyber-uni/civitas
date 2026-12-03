---
'civitas': patch
---

`roster`, `refit`, `customize`, and `decommission` no longer crash with `ENOTDIR` when a skills path is not a folder, as when Claude Code's sandbox masks an absent `~/.claude/skills` with `/dev/null`. The generator skips such a path.
