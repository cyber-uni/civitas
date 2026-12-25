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
| Use by another skill | none | `--for <interface>`, described [below](#let-another-skill-use-it) |

## What it writes

- `SKILL.md`: the persona text, its version, and the standards to load.
- `references/<name>.default.md`: a copy of each default standard.
- With `--for`, a binding in `.agents/references/`, outside the automaton's folder.

It goes into the skills folder of the running harness, such as `.claude/skills/` in Claude Code, or
`.agents/skills/` when the harness is unknown. When a sandbox blocks the harness's folder, it writes to
`.agents/skills/` and warns you; the harness may not read that folder.

Commit the folder when it is in your repository. Do not edit its files: [customize](/civitas/guild/customize/)
its standards instead, and [refit](/civitas/guild/modes/refit/) it to update the persona.

## Let another skill use it

A skill of another plugin can hand part of its work to your automaton without knowing its name. That plugin
declares a cyber-agentkit [interface](https://cyber-uni.github.io/cyber-agentkit/reference-system/interfaces/),
and a **binding** in your references folder names the skill that does the work. `--for` writes the binding with
the automaton.

Say a plugin declares `acme.reviews`, with the sections When and Send:

```text
commission the usability reviewer for acme.reviews
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs commission usability-reviewer --for acme.reviews --dry-run
node <plugin>/skills/guild/scripts/civitas.mjs commission usability-reviewer --for acme.reviews --sections sections.md
```

The first command lists the sections the interface requires and what each one holds. The `guild` skill drafts
them with you. The second writes the automaton and `.agents/references/acme.reviews.usability-reviewer.md`:

```md
---
description: Has fresh reviewers meet a product as first-time users, and reports what they understood, ...
implements: acme.reviews@1
skill: usability-reviewer
---

## When

A command, an option, or a public name changed.

## Send

What the product is and is not for, and how to install it.
```

- The binding is yours to edit. Point `skill` at another skill to hand the work to that one.
- `--for` implies `--auto`, because an agent cannot invoke a skill that runs by name only. The automaton can
  then also start on its own.
- The interface must list a string `skill` under `frontmatter`; the generator refuses one that does not.
- When the binding would not be valid, nothing is written.
