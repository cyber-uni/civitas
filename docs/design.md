# civitas plugin design

Status: settled for the first build. Decided on 2026-12-03.

## Purpose

civitas ships a large catalog of detailed personas for agent-driven software development, such
as a software process architect or a code reviewer. A user browses the catalog, picks a persona,
and commissions it into their repository or user folder. The user then customizes the standards
it follows, such as its principles, design patterns, and process, through
[cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit) references.

The catalog grows over time. Personas are collected from the web, improved, consolidated, and
given customization points.

## Vocabulary

| Term | Meaning |
| --- | --- |
| **Guild** | The catalog of personas shipped in the plugin, under `guild/`, and the gateway skill that serves it. |
| **Persona** | One entry in the Guild. It holds the persona's identity, domain, decisions, boundaries, voice, and the references it loads. It is data, not a skill. |
| **Automaton** | A persona generated into a harness: a skill (or a subagent) written to the repository or user scope. It is the only form of a persona that an agent loads. |
| **Standards** | The references a persona loads, such as its principles and process. A repository or user customizes them. |

The names follow the civitas theme of a city. A guild is how a city organized its trades, set
the standards its members worked to, and took commissions. The generated form is called an
automaton, so a catalog entry is never mistaken for an installed skill.

cyberfleet keeps its own nautical theme on top: the fleet's Crimp recruits crew by commissioning
automatons from the Guild.

## Why personas are data and not skills

Each installed skill costs context: its name and description are listed in every session, even
when it can only be invoked by name. A catalog of dozens or hundreds of personas cannot ship as
skills. A persona in the Guild costs nothing until it is commissioned. Only the automatons the
user chose are loaded.

## Skill API

The plugin ships one skill.

### `guild`

The gateway, voiced as the guildmaster: knows every trade in the Guild, and recommends a persona
like one they have trained, naming what it is good for and what it is not. It triggers on
requests to find, choose, commission, customize, refit, or decommission a persona. Its modes:

| Mode | Does |
| --- | --- |
| browse | Lists or searches the Guild. |
| recommend | Asks what the work needs, and proposes one to three personas, each with what it is good for and what it is not. |
| commission | Generates a chosen persona as an automaton, under a name the user picks, at the repo or user scope. |
| customize | Shows the standards the automaton loads, and sends each change through the `reference` skill of `cyber-agentkit` (Customize mode). |
| refit | Regenerates an automaton after its persona changed in a newer plugin version, and shows the diff before writing. |
| roster | Lists the automatons commissioned here, with their persona and persona version. |
| decommission | Removes an automaton after the user confirms. |

The skill never writes persona text by hand. Every write goes through the generator.

A second skill for tuning an automaton beyond its standards is deferred until customize and
refit prove too narrow.

### Maintainer skill (not shipped)

`.agents/skills/collect-persona` in this repository: collect persona sources from the web, record
each source's URL and license, consolidate overlapping personas into one, and add its
customization points. It writes under `guild/` only.

## Generator

The generator is a CLI built from `src/` and bundled into
`skills/guild/scripts/civitas.mjs`, which needs no `node_modules`. The layout follows
[project-tracker](https://github.com/cyber-uni/project-tracker).

| Command | Does |
| --- | --- |
| `persona list [query]` | Prints the personas in a compact form: id, title, and a one-line summary. |
| `persona show <id>` | Prints one persona in full, with the standards it loads. |
| `commission <id> [--as <name>] [--scope repo\|user] [--form skill\|agent] [--auto] [--for <interface> [--sections <file>]] [--dry-run]` | Generates an automaton, and with `--for`, the binding that lets another skill use it. |
| `roster` | Lists the commissioned automatons found in each scope. |
| `refit <name> [--dry-run]` | Regenerates an automaton from its persona's current version. |
| `decommission <name> [--dry-run]` | Removes an automaton, and the binding `--for` wrote with it. |

Rules:

- **Name-only by default.** A generated skill sets `disable-model-invocation: true`, so it runs
  only when invoked by name. `--auto` gives it a triggering description instead.
- **Self-contained persona.** The automaton embeds the persona text, so it works for teammates
  who have not installed civitas.
- **Standards through references.** The automaton loads its standards by name with the
  `reference` skill of `cyber-agentkit`. It declares them under `metadata.references`, and ships
  each default at `references/civitas.<name>.default.md` in its folder.
- **Provenance.** The automaton records `metadata.persona` and `metadata.persona-version`.
  `roster` and `refit` read them.
- **Harness placement.** `--form skill` writes an Agent Skills folder. `--form agent` writes a
  subagent definition where the running harness reads one, detected with cyber-agentkit. The
  generator refuses a form that the harness cannot load.
- **Sandbox fallback.** When writing to the harness's skills folder fails with EPERM, EACCES, or
  EROFS, as when Claude Code's sandbox blocks `.claude/skills`, `commission` and `refit` write to
  `.agents/skills/<name>/` at the same scope instead and print a warning naming the folder
  written, the error code and blocked path, and that the harness may not load skills from
  `.agents/skills/`. Other errors fail. `--dry-run` shows the primary path. `roster`, `refit`,
  and `decommission` find an automaton in either folder. After a `refit` falls back, it removes
  the earlier copy, moving it aside first so a blocked removal leaves it whole, and warns whether
  that worked. When several automatons share a name in one scope and exactly one is in that
  scope's `.agents/skills/`, `refit` and `decommission` act on that one and warn that each other
  copy shadows it; otherwise the name is ambiguous.

## Persona format

`guild/<id>/persona.md`: front matter, then the persona body.

```yaml
---
id: software-process-architect
title: Software process architect
summary: Designs how a change moves from idea to release.
version: 1.0.0
tags: [process, delivery]
references: civitas.engineering-principles civitas.delivery-process
sources:
  - url: <where it was collected from>
    license: <its license>
---
```

The body has the sections the generator places in the automaton: Identity, Domain, Decisions,
Boundaries, and Output.

`sources` lists where a collected persona came from. A persona written for civitas, with nothing
collected from the web, has `sources: []`.

## Standards (customization references)

Personas share reference names wherever their concerns overlap, so a single customization
reaches every persona that loads that reference. The plugin ships each one under `references/`.

Each name carries the plugin's prefix, as cyber-agentkit requires of a reference a plugin
ships. A repository customizes `civitas.engineering-principles` once, and every persona that
loads it follows.

| Reference | Concern |
| --- | --- |
| `civitas.engineering-principles` | The principles to follow, such as SOLID or simple design. |
| `civitas.design-patterns` | The preferred patterns and the patterns to avoid. |
| `civitas.architecture-decisions` | How decisions are recorded, such as ADRs. |
| `civitas.delivery-process` | Branching, review, CI gates, and release. |
| `civitas.review-criteria` | What a review checks and how strictly. |
| `civitas.test-strategy` | Test levels, coverage expectations, and test style. |
| `civitas.security-baseline` | The threat model and the checks to apply. |
| `civitas.docs-standard` | Audience, structure, and the writing standard. |
| `civitas.spec-format` | How requirements and acceptance criteria are written. |
| `civitas.project-vision` | The project's goal and vision, and what counts as its public surface. |

A concern used by only one persona stays in that persona until a second persona needs it.

## First roster

| Persona | Loads |
| --- | --- |
| `orchestrator`: splits a goal into tasks, dispatches subagents, and merges their results in one session | `civitas.delivery-process` |
| `product-analyst`: turns a request into a spec with acceptance criteria | `civitas.spec-format` |
| `software-architect`: module boundaries, dependencies, and patterns | `civitas.engineering-principles` `civitas.design-patterns` `civitas.architecture-decisions` |
| `software-process-architect`: how a change moves from idea to release | `civitas.engineering-principles` `civitas.delivery-process` |
| `test-engineer`: test strategy and the tests themselves | `civitas.test-strategy` |
| `code-reviewer`: reviews a change against the chosen standards | `civitas.engineering-principles` `civitas.design-patterns` `civitas.review-criteria` |
| `security-reviewer`: reviews a change for security defects | `civitas.security-baseline` |
| `technical-writer`: documentation | `civitas.docs-standard` |
| `usability-reviewer`: has fresh reviewers meet a product as first-time users, and reports what they understood, where they guessed wrong, and what to rename, move, or add | none |
| `adversarial-tester`: runs throwaway attackers against what a change promises, and reports which got through | `civitas.security-baseline` |
| `oracle`: judges goal and vision fit, public surface-area change, and whether the API is right for users | `civitas.project-vision` |

The `orchestrator` works within one session. Dispatching across sessions and projects is the
cyberfleet Operator's job, and the persona says so in its Boundaries.

## Oracle

The `oracle` persona judges whether a change fits the project's goal and vision, whether it
changes the public surface area, and whether the API is right from a user's point of view.
Decided on 2026-12-28:

- **It is its own persona.** `software-architect` covers overall design, public-API structure, and
  naming consistency. `code-reviewer` covers line-by-line correctness and the review criteria.
  The Oracle asks whether the change belongs and whether the surface is the right one to offer.
- **Its id is `oracle`.**
- **It loads `civitas.project-vision`** for the default goal, vision, and public-surface rules.
- **It must work on external contributor PRs.** It never demands that a contributor write a full
  spec; gaps can be backfilled in a follow-up issue.
- **Its persona text stays short.** The agent already knows how to review; the persona states the
  focus, the hand-offs, and the output shape.

## Usability review

The `usability-reviewer` persona runs the review of
[civitas#17](https://github.com/cyber-uni/civitas/issues/17). Tests, code reviews, and spec
judges all know what a name was meant to say, so none of them catches a misleading one. Decided on
2026-12-25:

- **It is a persona in the Guild.** civitas adds no `/oracle` command, router skill, or second
  shipped skill for it. The command is the commissioned skill itself, and a user who wants another
  name commissions it with `--as`.
- **Its id is `usability-reviewer`.** The persona runs the review; it is not itself the first-time
  user. The first-time users are fresh reviewers it dispatches.
- **Noticing that a review is due is out of scope.** The persona does not watch changes. It runs
  when a person or a workflow asks.

The reviewers' brief stays in the persona, since no other persona needs it.

## Adversarial testing

The `adversarial-tester` persona takes what a change promises, such as a lock, a permission, a
sandbox, or a warning that must always appear, and tries to break each promise by running it
([civitas#29](https://github.com/cyber-uni/civitas/issues/29)). Decided on 2026-12-26:

- **It is its own persona, not a wider security reviewer.** It can be asked for alone, its check
  stays independent of a review by reading, and a promise it attacks need not be about security.
- **Its id is `adversarial-tester`.**
- **Each persona has one way of working.** The security reviewer reads a change for security
  defects. The adversarial tester attacks stated promises by running them. The test engineer keeps
  the regression test, from a reproduction either one gives.
- **It loads `civitas.security-baseline`** for the default threat model, the severity levels, and
  private reporting. It needs no new standard.
- **Its limits are rules of the persona,** not of a standard, so that customizing a standard cannot
  loosen them: it attacks only code it was asked to attack, on the user's own machine; its attackers
  have harmless effects, use no real credentials and no network, and are deleted afterwards; a hole
  in released code goes to the private security channel; it fixes nothing, decides no merge, and
  never calls a change secure.

## Use by other skills

Decided on 2026-12-25.

A skill or workflow of another plugin, such as cyber-sdd, can have an automaton do part of its work
without knowing that it comes from civitas, or its name. The automaton's name cannot be the link:
the user picks it with `--as`, and another skill may do the same job.

The link is a cyber-agentkit
[interface](https://cyber-uni.github.io/cyber-agentkit/reference-system/interfaces/):

| Who | Holds | Knows |
| --- | --- | --- |
| The consumer, such as cyber-sdd | The interface, such as `sdd.reviews`: when the work is due, and what to send | Its own interface |
| The repository or user | The **binding**: a reference that implements the interface and names the skill that does the work | Both |
| The persona | The work itself | Neither |

- **The consumer owns the interface.** It knows when the work is due and what it needs back. Its
  interface lists a string `skill` under `frontmatter`, which names the skill to run. With no
  binding, the consumer goes on without that work and says so.
- **`commission <id> --for <interface>` writes the binding,** with the automaton's actual name, at
  the scope it commissions to, in `.agents/references/`. It is named `<interface>.<automaton>`, or
  `<interface>` when the interface takes one implementation. The generator reads any interface it is
  given and contains no consumer's name. It refuses one that does not list a string `skill`, and a
  binding that already exists.
- **The caller passes the binding's text.** The generator writes no prose of its own, and a persona
  that carried the text would name consumers. `--sections <file>` gives a Markdown file with the
  interface's sections, and any other front matter the interface lists. The `guild` skill drafts it
  with the user from what the interface says each section holds. The generator checks the binding
  against the interface before it writes anything; when it fails, it lists the sections and writes
  neither the binding nor the automaton. The description is the persona's summary unless the file
  gives one.
- **`decommission` removes the binding it wrote, edited or not, while the binding's `skill` still
  names the automaton,** since it would point at a skill that is gone. It keeps a binding the user
  pointed at another skill, and says so. The dry run prints the binding's text, so the user sees any
  edit before confirming. The automaton records its binding in `metadata.binding`, which `refit`
  keeps.
- **`--for` implies `--auto`.** An agent cannot invoke a name-only skill. The cost is that the
  automaton can also trigger on its own.
- **A binding is not tied to civitas.** A user can write one by hand for any skill.

## Documentation site

`apps/web` is the plugin's documentation site, served at
[cyber-uni.github.io/civitas](https://cyber-uni.github.io/civitas/). Decided on 2026-12-25:

- The persona catalog and the standards pages are generated from `guild/` and `references/` and
  committed, so adding a persona edits no page. CI fails when they drifted.
- The site also explains civitas the design, under `design/`, brought from cyber-uni.github.io.
  The two stay apart, as
  [decision 0015](https://cyber-uni.github.io/decisions/0015-civitas-names-a-plugin/) says.

## Related work outside this repository

- **cyber-uni.github.io:** a decision that civitas, the design, also names this plugin, and an
  update to each "nothing installs civitas" line.
- **cyberplace:** the Tavern storefront lists marketplace plugins tagged `crew`. It should also
  list the Guild's personas, read from `guild/`.
- **cyber-sdd:** an interface for the reviews its implement workflow asks for, so a repository can
  bind `usability-reviewer` or any other skill to it.
- **cyberfleet:** its Crimp and Mechanic pages describe skills that were never built. Crimp, if
  built, recruits crew by commissioning automatons from the Guild.
