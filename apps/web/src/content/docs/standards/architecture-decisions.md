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

Record when the decision is costly to reverse, affects more than one module or team, chooses between reasonable options, or adopts/replaces a significant dependency. Do not record what the code, a linter, or an existing record already settles.

## Records

- Live in `docs/adr/`, named `NNNN-<short-title>.md`. Never renumber or delete; supersede instead.
- Sections: Title, Status (Proposed / Accepted / Rejected / Deprecated / Superseded by `NNNN`), Date, Context, Options, Decision, Consequences.
- An agent may draft as Proposed; only a human maintainer Accepts or Rejects. Link from the implementing pull request.
- To change an accepted decision, write a new record and mark the old one superseded. Never edit an accepted Decision section.
