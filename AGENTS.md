# AGENTS.md

## What this repo is

`civitas` is an agent plugin that ships a catalog of personas (the Guild) as data, and one
gateway skill, `guild`, that commissions a chosen persona into a harness as a skill or subagent
(an automaton).

[docs/design.md](docs/design.md) holds the settled design: vocabulary, the skill API, the
generator commands, the persona format, the shared standards (references), and the first roster.
Change the design there first, then the code.

## Rules

- **Personas are data.** Never ship a persona as a skill. A persona lives at
  `guild/<id>/persona.md`.
- **Record every source.** A persona collected from the web lists each source's URL and license.
- **Share standards.** Before adding a reference, check whether one in the design's table
  already covers the concern.
- **Commits:** Conventional Commits.
