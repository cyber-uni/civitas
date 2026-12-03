# guild

Finds the persona a user's work needs in the civitas Guild and commissions it into their repository or user folder as
a skill, an automaton, then keeps it: customizes the standards it follows, refits it when its persona changes, lists
it, and decommissions it. A user asks for it to choose or install a persona such as a code reviewer; the result is a
skill folder the harness loads by name. It does not write or tune the persona text itself: every write goes through
the bundled generator.

## Research

Skipped: the job, the persona format, and the generator were settled in the
[civitas design](https://github.com/cyber-uni/civitas/blob/main/docs/design.md) before this skill was built. That
design chose to ship personas as data with one gateway skill, rather than as one skill or subagent each as persona
collections usually do, so a catalog of any size costs no context until a persona is commissioned.

## Modes

| Mode | Does |
| --- | --- |
| browse | Lists or searches the Guild. |
| recommend | Asks what the work needs, and proposes one to three personas, each with what it is good for and what it is not. |
| commission | Generates a chosen persona as an automaton, under a name the user picks, at the repo or user scope. |
| customize | Shows the standards the automaton loads, and sends each change through the `reference` skill of `cyber-agentkit`. |
| refit | Regenerates an automaton after its persona changed, and shows the diff before writing. |
| roster | Lists the automatons commissioned here, with their persona and persona version. |
| decommission | Removes an automaton after the user confirms. |

## Generator

`scripts/civitas.mjs` is built from the package's `src/` by `pnpm plugin:build`. Edit the source, not the bundle.

`--form agent` is refused for now: cyber-agentkit detects the running harness but does not record where each harness
reads subagent definitions, so the generator writes the skill form only.
