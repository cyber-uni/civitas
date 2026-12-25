---
title: Decommission
description: Remove an automaton.
---

Decommission removes an automaton.

```text
remove the code reviewer
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs decommission code-reviewer --dry-run
node <plugin>/skills/guild/scripts/civitas.mjs decommission code-reviewer
```

The skill lists the folder and files it would remove and asks before it removes them. Your
customizations of the standards are kept, since other automatons may load them. To delete one you no
longer want, use the `reference` skill of cyber-agentkit.
