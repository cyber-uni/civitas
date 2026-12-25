# Decommission

1. Run `roster` and find the automaton. When the user named none, ask which.
2. Run `decommission <name> --dry-run`, adding `--scope` when the roster lists the name in both scopes.
3. Show the folder and the files it would remove, and ask the user to confirm. On no, write nothing.
   When it prints a `binding:`, show the binding's text too: say that it goes with the automaton, with any edit the user
   made to it, and that the skill that used the automaton through it goes on without it.
   When a warning says a binding is kept, say that it names another skill now, so it stays.
   When a warning says another folder shadows it, say that the other folder is an older copy a blocked write left
   behind, and that it stays after this removal until the user deletes it.
4. On yes, run `decommission <name>` with the same flags.
5. Report the folder removed, and the binding removed or kept. Say that customizations of its standards stay in the references folders, since other
   automatons may load them, and that the `reference` skill of `cyber-agentkit` deletes one the user no longer wants.
