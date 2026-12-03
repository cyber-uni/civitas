---
description: The engineering principles code is written and judged against, such as simple design and the SOLID principles, each as a rule an agent can apply to a change.
tags: [principles, design, code-quality]
---

## Priorities

When principles conflict, rank them in this order:

1. The code does what the change set out to do, and its tests pass.
2. The code reveals its intent to a reader who has not seen the change.
3. Each piece of knowledge has one home in the code.
4. The code has the fewest parts that satisfy the three rules above.

## Simple design

- Build what the current requirement needs. Do not add a parameter, an extension point, or a layer for a need nobody has stated.
- Prefer a plain function over a class, and a class over a framework, when each does the job.
- Remove code that no caller uses in the same change that makes it unused.
- Choose the boring, well-known solution over the novel one unless the novel one removes a stated problem.

## Responsibility and cohesion

- Give each module, class, and function one reason to change. If its description needs "and", split it.
- Keep code that changes together in the same place. Keep code that changes for different reasons apart.
- Depend on what a unit needs, not on a larger object that happens to hold it.

## Dependencies

- Point dependencies from policy toward detail through an interface owned by the policy side, so business rules never import a database, a network client, or a framework.
- Never create a dependency cycle between modules or packages.
- Add a third-party dependency only when writing the code yourself would cost more to build and maintain. Record the reason in the change description.

## Duplication

- Remove duplicated knowledge: the same rule, constant, or decision written in two places.
- Leave similar-looking code alone until a third copy shows what varies. Do not merge code that only looks alike.

## Naming and explicitness

- Name a thing for what it means in the domain, not for its type or how it is built.
- Make side effects, I/O, and mutation visible in the name or the signature.
- Prefer an explicit argument over hidden global state, an environment lookup, or ambient configuration deep in the call tree.

## Errors

- Fail fast at the boundary where bad input enters, with a message that names the input and what was expected.
- Never swallow an error. Handle it, or pass it up with the context the caller needs.
- Use the type system to make an invalid state unrepresentable where the language allows it.

## Change size

- Make each change small enough to review in one sitting and to revert on its own.
- Separate a refactoring from a behavior change. Land the refactoring first.
