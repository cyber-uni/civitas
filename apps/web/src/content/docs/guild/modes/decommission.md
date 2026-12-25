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

The skill lists the folder and files it would remove and asks before it removes them.

When the automaton was [commissioned for an interface](/civitas/guild/modes/commission/#let-another-skill-use-it),
its binding goes with it, including any edit you made, since it would name a skill that is gone. The skill shows
you its text first. A binding you pointed at another skill is kept.

Your
customizations of the standards are kept, since other automatons may load them. To delete one you no
longer want, use the `reference` skill of cyber-agentkit.
