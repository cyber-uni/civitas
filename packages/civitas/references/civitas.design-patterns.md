---
description: The design patterns to prefer, the patterns to avoid, and how to choose one, for code written or reviewed in this repository.
tags: [patterns, design, architecture]
---

## Choosing a pattern

Follow the surrounding code for the same problem unless listed under Patterns to avoid. Introduce a pattern only when it removes a problem the code has now. Prefer fewer moving parts; prefer native language or framework features over hand-built ones.

## Preferred

Composition over inheritance; dependency injection by parameter; ports and adapters for I/O; pure core with imperative shell; value objects for ruled domain values; result or error values at module boundaries when the language supports them.

## Avoid

Singletons and mutable globals; god objects; deep inheritance; speculative abstraction (one-implementation interfaces, one-type factories, one-plugin systems); anemic wrappers; boolean flag parameters that switch behavior.
