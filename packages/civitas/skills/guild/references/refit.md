# Refit

1. When the user named no automaton, run `roster --outdated`, and ask which to refit when it lists more than one.
   When it prints `no automaton needs a refit`, say so and stop.
2. Run `refit <name> --dry-run`, adding `--scope` when the roster lists the name in both scopes. When it prints that
   the automaton is current, say so and stop.
3. Show the diff it printed, and say from which persona version to which. Say that a refit overwrites any hand edit to
   the automaton's files, while customizations in the references folders are kept.
4. Ask the user to confirm. On no, write nothing.
5. On yes, run `refit <name>` with the same flags, and report the files it changed.
