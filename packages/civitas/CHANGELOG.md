# civitas

## 0.5.0

### Minor Changes

- aec6a2a: The `guild` skill reads version `0.1` of the agent instruction language and no longer reads `1.0`. If an interface or
  reference file of yours says `ail: "1.0"` or `<!-- ail 1.0 -->`, change it to `0.1`.

## 0.4.0

### Minor Changes

- a0509c8: Add the `adversarial-tester` persona. It takes what a change promises, runs throwaway attackers against the finished
  code in isolation, and reports which got through and how to reproduce each. The security reviewer, test engineer, and
  code reviewer now say when to hand work to it; run `refit` to update their automatons.

### Patch Changes

- ec3caf7: The `civitas.test-strategy` standard now has a Cleanup section: tests remove what they create, including when they fail, preferably in the shared test setup.

## 0.3.0

### Minor Changes

- 77943f5: Commission an automaton for another plugin's skill with `commission <id> --for <interface>`. It also writes a binding, a reference that implements the interface and names the automaton, so that skill can use it without knowing its name. `--sections <file>` gives the text of the sections the interface requires; without it, the command lists them. `decommission` shows the binding and removes it with the automaton, unless you pointed it at another skill.

### Patch Changes

- a2ad7d6: Give the marketplace install command in the readme, now that the `cyber-uni` marketplace lists civitas.

## 0.2.0

### Minor Changes

- c9f9f38: Add the `usability-reviewer` persona. It has fresh reviewers of three model tiers meet a product as first-time users,
  kept away from the project's code, specifications, and agent instructions, and reports whether they understood what the
  product is, where they guessed wrong, and what to rename, move, or add.

### Patch Changes

- 274f976: Correct the install steps in the readme: the `cyber-uni` marketplace does not list civitas yet, so load it from a clone, and link the new documentation site.

## 0.1.3

### Patch Changes

- af983aa: After `refit` falls back to `.agents/skills/`, it removes the earlier copy in the blocked harness folder when it can. When it cannot, `refit` and `decommission` act on the `.agents/skills/` copy and warn that the old one shadows it, instead of failing with `automaton-ambiguous`.

## 0.1.2

### Patch Changes

- 3432db1: `commission` and `refit` fall back to `.agents/skills/<name>/` at the same scope when writing to the harness's skills folder fails with EPERM, EACCES, or EROFS, as when Claude Code's sandbox blocks `.claude/skills`. They print a warning that names the folder written, the error, the blocked path, and that the harness may not load skills from `.agents/skills/`. `refit` and `decommission` find an automaton in the fallback folder. Any other error still fails.

## 0.1.1

### Patch Changes

- 62172e9: `roster`, `refit`, `customize`, and `decommission` no longer crash with `ENOTDIR` when a skills path is not a folder, as when Claude Code's sandbox masks an absent `~/.claude/skills` with `/dev/null`. The generator skips such a path.

## 0.1.0

### Minor Changes

- d652d42: Add the `guild` skill and the civitas generator: browse and search the Guild, recommend personas, and commission, list, refit, and decommission automatons as skills.
