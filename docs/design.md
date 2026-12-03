# civitas plugin design

Status: settled for the first build. Decided on 2026-12-03.

## Purpose

civitas ships a large catalog of detailed personas for agent-driven software development, such
as a software process architect or a code reviewer. A user browses the catalog, picks a persona,
and generates it into their repository or user folder. The user then customizes what it follows,
such as its principles, design patterns, and process, through
[cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit) references.

The catalog grows over time. Personas are collected from the web, improved, consolidated, and
given customization points.

## Vocabulary

| Term | Meaning |
| --- | --- |
| **Tavern** | The catalog of crews shipped in the plugin, under `tavern/`. |
| **Crew** | One persona blueprint in the Tavern. It holds the persona's identity, domain, decisions, boundaries, voice, and the references it loads. It is data, not a skill. |
| **Automaton** | A crew generated into a harness: a skill (or a subagent) written to the repository or user scope. It is the only form of a crew that an agent loads. |
| **Crimp** | The plugin's gateway skill and persona. It recruits crews from the Tavern by generating them as automatons. |

The generated form is called an automaton, so a crew is never mistaken for an installed skill.

## Why crews are data and not skills

Each installed skill costs context: its name and description are listed in every session, even
when it can only be invoked by name. A catalog of dozens or hundreds of personas cannot ship as
skills. A crew costs nothing until it is recruited. Only the automatons the user chose are loaded.

## Skill API

The plugin ships one skill.

### `crimp`

The gateway and its persona: a tavern recruiter, as described on the
[cyberfleet Crimp page](https://cyberuni.github.io/cyberfleet/crimp/). It triggers on requests to
find, choose, recruit, customize, refit, or discharge a persona. Its modes:

| Mode | Does |
| --- | --- |
| browse | Lists or searches the Tavern. |
| recommend | Asks what the work needs, and proposes one to three crews, each with what it is good for and what it is not. |
| recruit | Generates a chosen crew as an automaton, under a name the user picks, at the repo or user scope. |
| customize | Shows the references the automaton loads, and sends each change through the `reference` skill of `cyber-agentkit` (Customize mode). |
| refit | Regenerates an automaton after its crew changed in a newer plugin version, and shows the diff before writing. |
| roster | Lists the automatons generated here, with their crew and crew version. |
| discharge | Removes an automaton after the user confirms. |

Crimp never writes persona text by hand. Every write goes through the generator.

A second skill, `mechanic`, for tuning an automaton beyond its references, is deferred until
customize and refit prove too narrow.

### Maintainer skill (not shipped)

`.agents/skills/collect-crew` in this repository: collect persona sources from the web, record
each source's URL and license, consolidate overlapping personas into one crew, and add its
customization points. It writes under `tavern/` only.

## Generator

The generator is a CLI built from `src/` and bundled into
`skills/crimp/scripts/civitas.mjs`, which needs no `node_modules`. The layout follows
[project-tracker](https://github.com/cyber-uni/project-tracker).

| Command | Does |
| --- | --- |
| `crew list [query]` | Prints the crews in a compact form: id, title, and a one-line summary. |
| `crew show <id>` | Prints one crew in full, with the references it loads. |
| `recruit <id> [--as <name>] [--scope repo\|user] [--form skill\|agent] [--auto] [--dry-run]` | Generates an automaton. |
| `roster` | Lists the generated automatons found in each scope. |
| `refit <name> [--dry-run]` | Regenerates an automaton from its crew's current version. |
| `discharge <name> [--dry-run]` | Removes an automaton. |

Rules:

- **Name-only by default.** A generated skill sets `disable-model-invocation: true`, so it runs
  only when invoked by name. `--auto` gives it a triggering description instead.
- **Self-contained persona.** The automaton embeds the crew's persona text, so it works for
  teammates who have not installed civitas.
- **Customization through references.** The automaton loads its concerns by name with the
  `reference` skill of `cyber-agentkit`. It declares them under `metadata.references`, and ships
  each default at `references/<name>.default.md` in its folder.
- **Provenance.** The automaton records `metadata.crew` and `metadata.crew-version`. `roster` and
  `refit` read them.
- **Harness placement.** `--form skill` writes an Agent Skills folder. `--form agent` writes a
  subagent definition where the running harness reads one, detected with cyber-agentkit. The
  generator refuses a form that the harness cannot load.

## Crew format

`tavern/<id>/crew.md`: front matter, then the persona body.

```yaml
---
id: software-process-architect
title: Software process architect
summary: Designs how a change moves from idea to release.
version: 1.0.0
tags: [process, delivery]
references: engineering-principles delivery-process
sources:
  - url: <where it was collected from>
    license: <its license>
---
```

The body has the sections the generator places in the automaton: Identity, Domain, Decisions,
Boundaries, and Output.

## Customization references

Crews share reference names wherever their concerns overlap, so a single customization reaches
every crew that loads that reference. The plugin ships each one under `references/`.

| Reference | Concern |
| --- | --- |
| `engineering-principles` | The principles to follow, such as SOLID or simple design. |
| `design-patterns` | The preferred patterns and the patterns to avoid. |
| `architecture-decisions` | How decisions are recorded, such as ADRs. |
| `delivery-process` | Branching, review, CI gates, and release. |
| `review-criteria` | What a review checks and how strictly. |
| `test-strategy` | Test levels, coverage expectations, and test style. |
| `security-baseline` | The threat model and the checks to apply. |
| `docs-standard` | Audience, structure, and the writing standard. |
| `spec-format` | How requirements and acceptance criteria are written. |

A concern used by only one crew stays in that crew until a second crew needs it.

## First roster

| Crew | Loads |
| --- | --- |
| `orchestrator`: splits a goal into tasks, dispatches subagents, and merges their results in one session | `delivery-process` |
| `product-analyst`: turns a request into a spec with acceptance criteria | `spec-format` |
| `software-architect`: module boundaries, dependencies, and patterns | `engineering-principles` `design-patterns` `architecture-decisions` |
| `software-process-architect`: how a change moves from idea to release | `engineering-principles` `delivery-process` |
| `test-engineer`: test strategy and the tests themselves | `test-strategy` |
| `code-reviewer`: reviews a change against the chosen standards | `engineering-principles` `design-patterns` `review-criteria` |
| `security-reviewer`: reviews a change for security defects | `security-baseline` |
| `technical-writer`: documentation | `docs-standard` |

The `orchestrator` works within one session. Dispatching across sessions and projects is the
cyberfleet Operator's job, and the crew says so in its Boundaries.

## Related work outside this repository

- **cyber-uni.github.io:** a decision that civitas, the design, also names this plugin, and an
  update to each "nothing installs civitas" line.
- **cyberplace:** the Tavern storefront lists marketplace plugins tagged `crew`. It should also
  list the civitas crews, read from `tavern/`.
- **cyberfleet:** its Crimp and Mechanic pages describe skills that were never built. Crimp now
  lives here, so those pages should point to civitas.
