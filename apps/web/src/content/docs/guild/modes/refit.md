---
title: Refit
description: Regenerate an automaton after its persona changed in a newer version of civitas.
---

A newer civitas can carry a newer version of a persona. Refit regenerates your automaton from it.

```text
refit my code reviewer
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs roster --outdated
node <plugin>/skills/guild/scripts/civitas.mjs refit code-reviewer --dry-run
node <plugin>/skills/guild/scripts/civitas.mjs refit code-reviewer
```

The skill shows the diff and asks before it writes. A refit overwrites any hand edit to the automaton's
files. Your customizations of its standards live elsewhere and are kept.
