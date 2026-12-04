---
"civitas": patch
---

After `refit` falls back to `.agents/skills/`, it removes the earlier copy in the blocked harness folder when it can. When it cannot, `refit` and `decommission` act on the `.agents/skills/` copy and warn that the old one shadows it, instead of failing with `automaton-ambiguous`.
