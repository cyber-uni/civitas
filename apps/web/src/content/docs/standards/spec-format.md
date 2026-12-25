---
title: "civitas.spec-format"
description: "How a spec states a requirement: its sections, how requirements and acceptance criteria are written, and when a spec is ready to build from."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.spec-format.md"
---

<!-- Generated from packages/civitas/references/civitas.spec-format.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

How a spec states a requirement: its sections, how requirements and acceptance criteria are written, and when a spec is ready to build from.

**Loaded by:** [Product analyst](/civitas/personas/product-analyst/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Sections

A spec has these sections, in this order:

- **Problem:** who has the problem, and what it costs them now, in two to four sentences.
- **Outcome:** one sentence that says what is true when the work is done.
- **Users and use cases:** each kind of user, and each task they perform with the result.
- **Scope:** what the work includes.
- **Non-goals:** what a reader might assume is included but is not.
- **Requirements:** each requirement, with an ID.
- **Acceptance criteria:** each criterion, with an ID and the requirement it checks.
- **Open questions:** each undecided point, with its options and a recommendation.

## Requirements

- Give each requirement an ID, such as `R1`. Never reuse an ID.
- State one requirement per item, as what the system does, not how it is built.
- Use "must" for a requirement and "should" for a preference. Do not use "may", "might", or "etc.".
- Use this form where it fits: "When <trigger>, the <system> must <response>."
- Put numbers on every quality requirement: response time, limits, sizes, and rates.

## Acceptance criteria

- Give each criterion an ID, such as `AC1`, and name the requirement it checks.
- Write each criterion as a check a person or a test can pass or fail without asking the author.
- Use the Given / When / Then form: the starting state, the action, and the observable result.
- Cover the error and edge cases, not only the expected path.
- Every requirement has at least one criterion.

## Language

- Define each domain term on first use, or link to the glossary.
- Use the same term for the same concept throughout the spec.
- Replace vague words (fast, easy, user-friendly, robust) with a measurable statement.

## Readiness

A spec is ready to build from when:

- Every requirement has an acceptance criterion.
- No open question blocks a requirement in scope.
- The person who requested the work has agreed to the outcome, scope, and non-goals.
