# civitas

## 0.1.1

### Patch Changes

- 62172e9: `roster`, `refit`, `customize`, and `decommission` no longer crash with `ENOTDIR` when a skills path is not a folder, as when Claude Code's sandbox masks an absent `~/.claude/skills` with `/dev/null`. The generator skips such a path.

## 0.1.0

### Minor Changes

- d652d42: Add the `guild` skill and the civitas generator: browse and search the Guild, recommend personas, and commission, list, refit, and decommission automatons as skills.
