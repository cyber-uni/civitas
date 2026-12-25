---
title: Commission
description: Write a persona into your repository or user folder as a skill.
---

Commission writes a persona into your harness as a skill, the automaton.

```text
commission the code reviewer
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs commission code-reviewer --dry-run
node <plugin>/skills/guild/scripts/civitas.mjs commission code-reviewer
```

## Choices

| Choice | Default | Change it with |
| --- | --- | --- |
| Name | the persona's id | `--as <name>`: lowercase letters, digits, and single hyphens |
| Scope | `repo`, for everyone working in the repository | `--scope user`, for you in every repository |
| Invocation | by name only, such as `/code-reviewer` in Claude Code | `--auto`, so it also starts when the work calls for it |

## What it writes

- `SKILL.md`: the persona text, its version, and the standards to load.
- `references/<name>.default.md`: a copy of each default standard.

It goes into the skills folder of the running harness, such as `.claude/skills/` in Claude Code, or
`.agents/skills/` when the harness is unknown. When a sandbox blocks the harness's folder, it writes to
`.agents/skills/` and warns you; the harness may not read that folder.

Commit the folder when it is in your repository. Do not edit its files: [customize](/civitas/guild/customize/)
its standards instead, and [refit](/civitas/guild/modes/refit/) it to update the persona.
