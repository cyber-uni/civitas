---
title: Browse
description: List or search the personas in the Guild.
---

Browse lists the Guild, or searches it. A query matches when every word of it is in a persona's id,
title, summary, or tags.

```text
show me the personas that review things
```

```sh
node <plugin>/skills/guild/scripts/civitas.mjs persona list review
node <plugin>/skills/guild/scripts/civitas.mjs persona show code-reviewer
```

When nothing matches, the skill offers [recommend](/civitas/guild/modes/recommend/): describing the work
often finds a persona a search word missed. The same list is in the [catalog](/civitas/personas/).
