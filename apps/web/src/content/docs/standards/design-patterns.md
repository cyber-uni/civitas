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

- Follow the pattern the surrounding code already uses for the same problem, unless this reference lists it under Patterns to avoid.
- Introduce a pattern only when it removes a problem the code has now. Name that problem in the change description.
- When two patterns fit, choose the one with fewer moving parts.
- A pattern that the language or framework provides natively wins over a hand-built one.

## Preferred patterns

- **Composition over inheritance.** Build behavior by combining small units. Use inheritance only for a true "is a" relation one level deep.
- **Dependency injection by parameter.** Pass collaborators in through a constructor or function argument. Do not use a service locator.
- **Ports and adapters.** Put I/O (storage, network, clock, file system) behind an interface the core defines, with one adapter per technology.
- **Pure core, imperative shell.** Keep decisions in pure functions. Keep side effects in a thin outer layer that calls them.
- **Value objects.** Wrap a domain value that has rules (an email, a money amount, an id) in a type that validates it once.
- **Result or error values** at a module boundary where the caller must handle failure, when the language supports them.

## Patterns to avoid

- **Singletons and mutable global state.** They hide dependencies and make tests depend on order.
- **God objects and manager classes** that own unrelated responsibilities.
- **Deep inheritance hierarchies** (more than one level of implementation inheritance).
- **Speculative abstraction:** an interface with one implementation and no test double, a factory for one type, or a plugin system with one plugin.
- **Anemic wrappers** that forward every call without adding a rule.
- **Boolean flag parameters** that switch a function between two behaviors. Write two functions.

## Language and framework idioms

- Follow the idioms of the language and framework the code is written in, and the conventions of the repository's existing code.
- Where an idiom here conflicts with the language's community convention, the community convention wins unless the repository states otherwise.
