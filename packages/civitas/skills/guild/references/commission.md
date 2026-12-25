# Commission

1. Settle the persona. When the user named one, run `persona show <id>`; when the id is not in the Guild, say so and
   run browse with the name as the query. When the user named none, run recommend first.
2. Settle the name and the scope, asking only what the request left open:
   - **Name**: the persona's id unless the user picks another, passed as `--as <name>`. A name is lowercase letters,
     digits, and single hyphens.
   - **Scope**: `repo` (the default) commissions it for everyone working in this repository; `user` (`--scope user`)
     commissions it for this user in every repository.
   - **Invocation**: an automaton runs only when invoked by name. Pass `--auto` only when the user asks for it to
     start on its own, when the work calls for it.
3. When the user wants another plugin's skill or workflow to use the automaton, bind it with `--for <interface>`:
   - The interface is the one that skill or its documentation names. When the user does not know it, ask; never guess.
   - Run `commission <id> --for <interface> --dry-run` with the other flags. When a section is required, it exits 1 and
     lists each section and what it holds.
   - Draft those sections with the user from what each one holds, and from `persona show <id>` for what the persona needs
     to be sent. Show the draft and get a yes, unless the user gave the text. Write it to a Markdown file outside the
     repository, such as in the system's temporary folder: `##` headings in the order listed, with any front matter the
     dry run named.
   - Add `--sections <file>` to the flags for the next step.
   - Tell the user that a bound automaton can also start on its own: `--for` implies `--auto`, since an agent cannot
     invoke a name-only skill.
4. Run `commission <id>` with those flags. It writes the skill into the folder the running harness reads skills from,
   or `.agents/skills/` when it cannot tell the harness. When that folder is write-blocked, as by a sandbox, it
   writes to `.agents/skills/` instead and prints a `warning:` saying so.
5. When it refuses because the folder exists, offer another name, or refit for an automaton of the same persona.
   When it refuses because a binding exists, say which skill that binding names, and ask whether to keep it.
   When it refuses `--form agent`, say why, and offer the skill form.
6. Report the folder it printed. When a warning says it fell back to `.agents/skills/`, tell the user in substance
   what it said: which folder it wrote to, why (the error and the blocked path), and that the harness may not load
   skills from `.agents/skills/` unless it reads that folder or the user moves or links the folder into the
   harness's skills folder.
   Then report how to invoke the automaton (its name, such as `/code-reviewer` in Claude Code), and
   the standards it loads. Say that the automaton loads them with the `reference` skill of `cyber-agentkit`, falling
   back to the copies in its `references/` folder, and that customize changes them. Remind the user to commit the
   folder when it is in the repository. For a bound automaton, report the binding's file and the interface too, and
   that the file is theirs to edit; it is committed with the folder.
