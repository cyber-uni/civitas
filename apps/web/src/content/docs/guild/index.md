---
title: What the plugin is and is not
description: What the civitas plugin ships, the words it uses, and what it does not do.
---

The civitas plugin is a catalog of personas for agent-driven software development, and one skill that
turns a persona into something your agent can use.

## The words

| Term | Meaning |
| --- | --- |
| **Guild** | The catalog of personas the plugin ships, and the `guild` skill that serves it. |
| **Persona** | One entry in the Guild: an identity, a domain, decisions, boundaries, an output, and the standards it loads. It is data, not a skill. |
| **Automaton** | A persona generated into your harness as a skill, in your repository or user folder. It is the only form of a persona an agent loads. |
| **Standards** | The references a persona loads, such as its principles and process. You customize them. |

## What you get

- **A catalog that costs no context.** Each installed skill is listed in every session, so a catalog of
  personas cannot ship as skills. A persona costs nothing until you commission it.
- **Automatons that travel with the repository.** An automaton holds the persona text and a copy of each
  default standard, so teammates can use it without installing civitas.
- **One place to set each standard.** Personas that share a concern load the same reference. Change it
  once, and each of them follows.
- **Recorded sources.** A persona collected from the web lists each source and its license.

## What it is not

- **Not a set of skills or subagents you install all at once.** Installing civitas adds one skill,
  `guild`.
- **Not civitas the design.** [civitas](/civitas/design/) is also the name of the design behind the
  cyber-uni packages. Installing the plugin does not install its layers, vocabulary, or rules
  ([decision 0015](https://cyber-uni.github.io/decisions/0015-civitas-names-a-plugin/)).
- **Not a way to run a fleet of agents.** An automaton is a skill in one session. The
  [orchestrator](/civitas/personas/orchestrator/) delegates to subagents within that session.
- **Not a subagent generator, yet.** The generator writes the skill form only; `--form agent` is refused.
- **Not listed in the cyber-uni marketplace, yet.** See [Install](/civitas/guild/install/).
