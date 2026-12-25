---
title: Customize standards
description: Change the standards a persona follows, for a repository or for yourself.
---

Each persona loads its [standards](/civitas/standards/) by name. You never edit the file the plugin ships,
or the copy in an automaton's folder. You write a file of the same name that holds only what you change.

Customizations are loaded by the `reference` skill of
[cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit). Without it, an automaton reads its default
copies.

## Change one section

To make the [code reviewer](/civitas/personas/code-reviewer/) request changes on any finding, write
`.agents/references/civitas.review-criteria.md` with that section only:

```text
## Strictness

- Request changes when any finding remains.
```

The `Strictness` section replaces the default one. The other sections stay, and keep the updates civitas
ships. Use the headings of the [default](/civitas/standards/review-criteria/) to replace its sections.

## Where the file goes

| File | Who it reaches |
| --- | --- |
| `.agents/references/<name>.md` | everyone working in the repository |
| `~/.agents/references/<name>.md` | you, in every repository |

cyber-agentkit has more places, and more ways to merge, than these two. Its
[reference system](https://cyber-uni.github.io/cyber-agentkit/reference-system/customizing/) documents
them.

## Check the result

From your repository, after commissioning the code reviewer in Claude Code:

```sh
npx -y cyber-agentkit reference load civitas.review-criteria --default .claude/skills/code-reviewer
```

Add `--trace` to see which file each section came from.
