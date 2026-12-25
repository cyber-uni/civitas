---
title: Customize mode
description: Ask the guild skill to change the standards an automaton follows.
---

Customize changes how an automaton works by changing the standards it loads, never its own files.

```text
make my code reviewer request changes on any finding
```

The skill finds the automaton, shows the standards it loads, and sends each change through the
`reference` skill of cyber-agentkit. The change goes to the repository's references, or to your user
folder when you want it for yourself only.

A standard is shared, so a change to it reaches every automaton that loads it.

This mode needs cyber-agentkit. [Customize standards](/civitas/guild/customize/) explains the files it
writes and how to write one yourself.
