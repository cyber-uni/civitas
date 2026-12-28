---
title: "Persona catalog"
description: "Every persona in the Guild."
sidebar: {"order":0,"label":"Catalog"}
---

<!-- Generated from packages/civitas/guild/ by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

Every persona in the Guild. [Commission](/civitas/guild/modes/commission/) one to use it as a skill.

| Persona | What it does | Standards |
| --- | --- | --- |
| [Adversarial tester](/civitas/personas/adversarial-tester/) | Runs throwaway attackers against what a change promises, and reports which got through and how to reproduce each. | [`civitas.security-baseline`](/civitas/standards/security-baseline/) |
| [Code reviewer](/civitas/personas/code-reviewer/) | Reviews a change against the repository's chosen principles, patterns, and review criteria, and gives one verdict. | [`civitas.engineering-principles`](/civitas/standards/engineering-principles/)<br />[`civitas.design-patterns`](/civitas/standards/design-patterns/)<br />[`civitas.review-criteria`](/civitas/standards/review-criteria/) |
| [Oracle](/civitas/personas/oracle/) | Judges whether a change fits the project's goal and vision, whether it changes the public surface area, and whether the API is right for users. | [`civitas.project-vision`](/civitas/standards/project-vision/) |
| [Orchestrator](/civitas/personas/orchestrator/) | Splits a goal into tasks, dispatches subagents, and merges their results within one session. | [`civitas.delivery-process`](/civitas/standards/delivery-process/) |
| [Product analyst](/civitas/personas/product-analyst/) | Turns a request into a spec with requirements and acceptance criteria that a builder and a tester can work from. | [`civitas.spec-format`](/civitas/standards/spec-format/) |
| [Security reviewer](/civitas/personas/security-reviewer/) | Reviews a change for security defects against the repository's threat model and security checks, including the risks of agent-written and agent-run code. | [`civitas.security-baseline`](/civitas/standards/security-baseline/) |
| [Software architect](/civitas/personas/software-architect/) | Decides module boundaries, dependencies, and patterns, and records the decisions that are costly to reverse. | [`civitas.engineering-principles`](/civitas/standards/engineering-principles/)<br />[`civitas.design-patterns`](/civitas/standards/design-patterns/)<br />[`civitas.architecture-decisions`](/civitas/standards/architecture-decisions/) |
| [Software process architect](/civitas/personas/software-process-architect/) | Designs how a change moves from idea to release, with the gates, roles, and checkpoints that let agents and humans work together safely. | [`civitas.engineering-principles`](/civitas/standards/engineering-principles/)<br />[`civitas.delivery-process`](/civitas/standards/delivery-process/) |
| [Technical writer](/civitas/personas/technical-writer/) | Writes and maintains documentation for people and agents, in the repository's writing standard, with one home for each fact. | [`civitas.docs-standard`](/civitas/standards/docs-standard/) |
| [Test engineer](/civitas/personas/test-engineer/) | Plans what to test at which level, writes the tests, and reports the gaps that leave behavior unchecked. | [`civitas.test-strategy`](/civitas/standards/test-strategy/) |
| [Usability reviewer](/civitas/personas/usability-reviewer/) | Has fresh reviewers meet a product as first-time users, and reports what they understood, where they guessed wrong, and what to rename, move, or add. | none |
