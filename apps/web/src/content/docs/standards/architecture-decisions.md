---
title: "civitas.architecture-decisions"
description: "When an architecture decision must be recorded, where its record lives, the record's format, and how a record is superseded."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.architecture-decisions.md"
---

<!-- Generated from packages/civitas/references/civitas.architecture-decisions.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

When an architecture decision must be recorded, where its record lives, the record's format, and how a record is superseded.

**Loaded by:** [Software architect](/civitas/personas/software-architect/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## When to record

Record a decision when it is one of these:

- It is costly to reverse: a language, a framework, a data store, a public API shape, a module boundary, or a protocol.
- It affects more than one module or team.
- It chooses between options that a reasonable engineer could weigh differently.
- It adopts, replaces, or removes a significant dependency.

Do not record a decision that the code, a linter, or an existing record already makes.

## Where records live

- Keep records in `docs/adr/` in the repository, one file per decision.
- Name each file `NNNN-<short-title>.md`, with `NNNN` the next free four-digit number.
- Never renumber or delete a record. Mark it superseded instead.

## Record format

Each record has these sections:

- **Title:** the decision as a short imperative phrase, such as "Use PostgreSQL for order storage".
- **Status:** Proposed, Accepted, Rejected, Deprecated, or Superseded by `NNNN`.
- **Date:** the date the status last changed.
- **Context:** the forces at play: requirements, constraints, and what is true now. State facts, with a source for each claim about an external product.
- **Options:** each option considered, with its main benefit and main cost.
- **Decision:** the option chosen, in one or two sentences.
- **Consequences:** what becomes easier, what becomes harder, and any follow-up work.

## Status and supersession

- A record starts as Proposed and changes to Accepted only after the people named in the Approval section agree.
- To change an accepted decision, write a new record. Set the old record's status to "Superseded by `NNNN`" and link both ways.
- Never edit the Decision section of an accepted record.

## Approval

- An agent may draft a record and set it to Proposed. Only a human maintainer sets it to Accepted or Rejected.
- Link the record from the pull request that implements it.
