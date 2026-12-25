---
title: Roster
description: List the automatons commissioned here and see which need a refit.
---

Roster lists the automatons in the repository and in your user folder.

```text
show the automatons here
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs roster
```

Each line holds the name, scope, persona and version, status, standards, and folder. The status is
`current`, `refit to <version>`, or `persona not in the Guild`. The last means this version of civitas no
longer ships the persona: the automaton cannot be refitted, and still works as it is.
