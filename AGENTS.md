# AGENTS.md

## What this repo is

`civitas` is an agent plugin that ships a catalog of personas (the Guild) as data, and one
gateway skill, `guild`, that commissions a chosen persona into a harness as a skill or subagent
(an automaton).

[docs/design.md](docs/design.md) holds the settled design: vocabulary, the skill API, the
generator commands, the persona format, the shared standards (references), and the first roster.
Change the design there first, then the code.

## Layout

| Path | Authored? |
| --- | --- |
| `packages/civitas/plugin.json` | yes, the canonical manifest ([Agent Plugins 1.0.0](https://github.com/agentplugins/agent-plugins-spec)) |
| `packages/civitas/guild/<id>/persona.md` | yes, the personas |
| `packages/civitas/references/<name>.md` | yes, the standards, named `civitas.<name>` |
| `packages/civitas/skills/guild/` | yes, except `scripts/civitas.mjs` |
| `packages/civitas/src/` | yes, the generator's TypeScript source; not shipped |
| `packages/civitas/skills/guild/scripts/civitas.mjs` | derived by `pnpm plugin:build` from `src/cli.ts` |
| `packages/civitas/.claude-plugin/`, `.cursor-plugin/`, `.codex-plugin/` | derived by `pnpm plugin:build`, never hand-edited |
| `apps/web/` | yes, the documentation site; private |
| `apps/web/src/content/docs/personas/`, `standards/` | derived by `pnpm site:generate`, never hand-edited |

After editing `plugin.json`, `skills/`, or `src/`, run `pnpm plugin:build` and commit the derived
files with the change. `pnpm plugin:check` (part of `pnpm verify`) fails when a derived file drifted.

After editing `guild/` or `references/`, run `pnpm site:generate` and commit the pages.
`pnpm site:check` (part of `pnpm verify`) fails when they drifted, or when a mode of the `guild`
skill has no page under `apps/web/src/content/docs/guild/modes/`.

## Commands

```bash
pnpm verify        # biome, plugin build check, manifest validation, site check and build, typecheck, tests, knip
pnpm build         # build the documentation site and check its internal links
pnpm plugin:build  # derive the vendor manifests and bundle the generator
pnpm civitas test  # the plugin package's tests
pnpm site:generate # write the persona and standards pages
```

## Rules

- **Personas are data.** Never ship a persona as a skill. A persona lives at
  `guild/<id>/persona.md`.
- **Record every source.** A persona collected from the web lists each source's URL and license.
- **Share standards.** Before adding a reference, check whether one in the design's table
  already covers the concern.
- **Commits:** Conventional Commits; `commitlint` checks them. A change users see gets a changeset
  (`pnpm changeset`). Never hand-edit a `version` field: `pnpm version` carries it into `plugin.json`.
