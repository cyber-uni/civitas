# Customize

1. Run `roster` and find the automaton. When the user named none and there is more than one, ask which.
2. Show the standards it loads, from the roster line. Say that a standard is shared: a change to one reaches every
   automaton that loads it.
3. For each change the user asks for, load the `reference` skill of `cyber-agentkit` and follow its Customize mode,
   with the standard's name and the change. The change goes to the repository's references by default; to the user's
   when the user wants it for themselves only.
4. Never edit the automaton's own files: its `references/<name>.default.md` copies are defaults that a refit
   overwrites, and the customization lives in the references folder the `reference` skill writes.
5. Report each standard changed and the file that holds the change.
