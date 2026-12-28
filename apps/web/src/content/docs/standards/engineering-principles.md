---
title: "civitas.engineering-principles"
description: "The engineering principles code is written and judged against, such as simple design and the SOLID principles, each as a rule an agent can apply to a change."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.engineering-principles.md"
---

<!-- Generated from packages/civitas/references/civitas.engineering-principles.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

The engineering principles code is written and judged against, such as simple design and the SOLID principles, each as a rule an agent can apply to a change.

**Loaded by:** [Code reviewer](/civitas/personas/code-reviewer/), [Software architect](/civitas/personas/software-architect/), [Software process architect](/civitas/personas/software-process-architect/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Priorities

When principles conflict: (1) the change does what it set out to do and tests pass, (2) intent is clear to a new reader, (3) each piece of knowledge has one home, (4) fewest parts that satisfy those.

## Rules

- Build what the current requirement needs. Prefer the boring, well-known solution. Remove unused code in the same change.
- One reason to change per module, class, or function. Keep what changes together together.
- Depend on policy through interfaces owned by the policy side; never create dependency cycles. Add a third-party dependency only when writing it yourself would cost more.
- Remove duplicated knowledge; leave lookalike code alone until a third copy shows what varies.
- Name for domain meaning; make side effects visible; prefer explicit arguments over hidden globals.
- Fail fast at boundaries; never swallow errors; make invalid states unrepresentable where the language allows.
- Keep each change small enough to review and revert; separate refactorings from behavior changes.
