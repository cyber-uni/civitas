# Decommission

1. Run `roster` and find the automaton. When the user named none, ask which.
2. Run `decommission <name> --dry-run`, adding `--scope` when the roster lists the name in both scopes.
3. Show the folder and the files it would remove, and ask the user to confirm. On no, write nothing.
   When a warning says another folder shadows it, say that the other folder is an older copy a blocked write left
   behind, and that it stays after this removal until the user deletes it.
4. On yes, run `decommission <name>` with the same flags.
5. Report the folder removed. Say that customizations of its standards stay in the references folders, since other
   automatons may load them, and that the `reference` skill of `cyber-agentkit` deletes one the user no longer wants.
