# Refit

1. When the user named no automaton, run `roster --outdated`, and ask which to refit when it lists more than one.
   When it prints `no automaton needs a refit`, say so and stop.
2. Run `refit <name> --dry-run`, adding `--scope` when the roster lists the name in both scopes. When it prints that
   the automaton is current, say so and stop.
3. Show the diff it printed, and say from which persona version to which. Say that a refit overwrites any hand edit to
   the automaton's files, while customizations in the references folders are kept.
4. Ask the user to confirm. On no, write nothing.
5. On yes, run `refit <name>` with the same flags, and report the files it changed. A refit writes back to the
   folder the automaton lives in. When a warning says the write was blocked and it wrote to `.agents/skills/`
   instead, tell the user in substance what it said: which folder it wrote to, why (the error and the blocked path),
   that the harness may not load skills from `.agents/skills/` unless it reads that folder or the user moves or links
   it, and what became of the earlier copy: removed, or left in place because removing it was blocked too. A copy
   left in place is what the harness loads from its own folder until the user removes it; later `refit` and
   `decommission` runs act on the new copy and warn about the old one.
