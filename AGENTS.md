# AGENTS.md

## What this repo is

`civitas` is an agent plugin that ships a catalog of personas (crews) as data, and one gateway
skill, `crimp`, that generates a chosen crew into a harness as a skill or subagent (an automaton).

[docs/design.md](docs/design.md) holds the settled design: vocabulary, the skill API, the
generator commands, the crew format, the shared customization references, and the first roster.
Change the design there first, then the code.

## Rules

- **Crews are data.** Never ship a crew as a skill. A crew lives at `tavern/<id>/crew.md`.
- **Record every source.** A crew collected from the web lists each source's URL and license.
- **Share references.** Before adding a reference, check whether one in the design's table
  already covers the concern.
- **Commits:** Conventional Commits.
