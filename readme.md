# civitas

A guild of detailed personas for agent-driven software development, shipped as an agent plugin
for Claude Code, Cursor, Codex, and GitHub Copilot CLI.

Browse the Guild with the `guild` skill, pick a persona such as a software process architect or
a code reviewer, and commission it into your repository as a skill (an automaton). Each persona
loads the standards it follows, such as principles, design patterns, and process, as
[cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit) references that you can customize.

**Documentation:** [cyber-uni.github.io/civitas](https://cyber-uni.github.io/civitas/): install,
the `guild` skill, customizing standards, and every persona. The plugin's design is in
[docs/design.md](docs/design.md).

## Install

In Claude Code:

```text
/plugin marketplace add cyber-uni/marketplace
/plugin install civitas@cyber-uni
```

This also installs the [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit) plugin: an
automaton loads its standards with cyber-agentkit's `reference` skill, and falls back to the copies
in its own folder when that skill is not installed.

For other harnesses, see
[Install](https://cyber-uni.github.io/civitas/guild/install/).

## Use

Ask for the `guild` skill: "which persona should review my pull requests?", "commission the code
reviewer", "show the automatons here", "refit my code reviewer". It runs the bundled generator,
`skills/guild/scripts/civitas.mjs`, which you can also run yourself with Node.js 22 or newer:

```sh
node <plugin>/skills/guild/scripts/civitas.mjs persona list [query]
node <plugin>/skills/guild/scripts/civitas.mjs persona show <id>
node <plugin>/skills/guild/scripts/civitas.mjs commission <id> [--as <name>] [--scope repo|user] [--auto] [--for <interface> [--sections <file>]] [--dry-run]
node <plugin>/skills/guild/scripts/civitas.mjs roster
node <plugin>/skills/guild/scripts/civitas.mjs refit <name> [--dry-run]
node <plugin>/skills/guild/scripts/civitas.mjs decommission <name> [--dry-run]
```

`commission` writes a skill into the folder the running harness reads skills from (such as
`.claude/skills/` in Claude Code), or `.agents/skills/` when it cannot tell the harness. The
subagent form (`--form agent`) is not supported yet. `--for <interface>` also writes a binding, so a skill
of another plugin can use the automaton; see
[Let another skill use it](https://cyber-uni.github.io/civitas/guild/modes/commission/#let-another-skill-use-it).

## Development

The plugin is in `packages/civitas`. Edit its `plugin.json`, `skills/`, and `src/`, then derive the
vendor manifests and the bundled generator:

```bash
pnpm install
pnpm plugin:build
pnpm verify
```

The documentation site is in `apps/web`. `pnpm build` builds it and fails on a broken internal
link. Its persona and standards pages are generated: run `pnpm site:generate` after changing
`guild/` or `references/`, and commit the result.

civitas is also the name of the [design](https://cyber-uni.github.io/civitas/design/) behind the
cyber-uni packages.
