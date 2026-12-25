---
'civitas': minor
---

Commission an automaton for another plugin's skill with `commission <id> --for <interface>`. It also writes a binding, a reference that implements the interface and names the automaton, so that skill can use it without knowing its name. `--sections <file>` gives the text of the sections the interface requires; without it, the command lists them. `decommission` shows the binding and removes it with the automaton, unless you pointed it at another skill.
