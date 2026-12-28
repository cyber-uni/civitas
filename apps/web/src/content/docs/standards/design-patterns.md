---
title: "civitas.design-patterns"
description: "The design patterns to prefer, the patterns to avoid, and how to choose one, for code written or reviewed in this repository."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.design-patterns.md"
---

<!-- Generated from packages/civitas/references/civitas.design-patterns.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

The design patterns to prefer, the patterns to avoid, and how to choose one, for code written or reviewed in this repository.

**Loaded by:** [Code reviewer](/civitas/personas/code-reviewer/), [Software architect](/civitas/personas/software-architect/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Choosing a pattern

Follow the surrounding code for the same problem unless listed under Patterns to avoid. Introduce a pattern only when it removes a problem the code has now. Prefer fewer moving parts; prefer native language or framework features over hand-built ones.

## Preferred

Composition over inheritance; dependency injection by parameter; ports and adapters for I/O; pure core with imperative shell; value objects for ruled domain values; result or error values at module boundaries when the language supports them.

## Avoid

Singletons and mutable globals; god objects; deep inheritance; speculative abstraction (one-implementation interfaces, one-type factories, one-plugin systems); anemic wrappers; boolean flag parameters that switch behavior.
