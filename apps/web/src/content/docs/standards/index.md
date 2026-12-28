---
title: "Standards"
description: "Every standard the personas load."
sidebar: {"order":0,"label":"All standards"}
---

<!-- Generated from packages/civitas/references/ by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

The references the personas load. Each name is shared: [customize](/civitas/guild/customize/) one once, and every
persona that loads it follows.

| Standard | Covers | Loaded by |
| --- | --- | --- |
| [`civitas.architecture-decisions`](/civitas/standards/architecture-decisions/) | When an architecture decision must be recorded, where its record lives, the record's format, and how a record is superseded. | [Software architect](/civitas/personas/software-architect/) |
| [`civitas.delivery-process`](/civitas/standards/delivery-process/) | How a change moves from a task to a release: branching, commits, pull requests, CI gates, review, merge, and release, including the rules for agents working in parallel. | [Orchestrator](/civitas/personas/orchestrator/), [Software process architect](/civitas/personas/software-process-architect/) |
| [`civitas.design-patterns`](/civitas/standards/design-patterns/) | The design patterns to prefer, the patterns to avoid, and how to choose one, for code written or reviewed in this repository. | [Code reviewer](/civitas/personas/code-reviewer/), [Software architect](/civitas/personas/software-architect/) |
| [`civitas.docs-standard`](/civitas/standards/docs-standard/) | Who documentation is written for, which kind of document goes where, and the writing standard every page follows. | [Technical writer](/civitas/personas/technical-writer/) |
| [`civitas.engineering-principles`](/civitas/standards/engineering-principles/) | The engineering principles code is written and judged against, such as simple design and the SOLID principles, each as a rule an agent can apply to a change. | [Code reviewer](/civitas/personas/code-reviewer/), [Software architect](/civitas/personas/software-architect/), [Software process architect](/civitas/personas/software-process-architect/) |
| [`civitas.project-vision`](/civitas/standards/project-vision/) | The project's goal and vision, and what counts as its public surface for users. | [Oracle](/civitas/personas/oracle/) |
| [`civitas.review-criteria`](/civitas/standards/review-criteria/) | What a code review checks, in what order, how findings are graded, and how strict the verdict is. | [Code reviewer](/civitas/personas/code-reviewer/) |
| [`civitas.security-baseline`](/civitas/standards/security-baseline/) | The threat model to assume and the security checks to apply to a change, including the risks specific to code that agents write and run, with severity levels and how to report a finding. | [Adversarial tester](/civitas/personas/adversarial-tester/), [Security reviewer](/civitas/personas/security-reviewer/) |
| [`civitas.spec-format`](/civitas/standards/spec-format/) | How a spec states a requirement: its sections, how requirements and acceptance criteria are written, and when a spec is ready to build from. | [Product analyst](/civitas/personas/product-analyst/) |
| [`civitas.test-strategy`](/civitas/standards/test-strategy/) | The test levels used, what each level covers, coverage expectations, test style, test doubles, cleanup, and how flaky tests are handled. | [Test engineer](/civitas/personas/test-engineer/) |
