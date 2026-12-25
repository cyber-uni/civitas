---
title: "civitas.review-criteria"
description: "What a code review checks, in what order, how findings are graded, and how strict the verdict is."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.review-criteria.md"
---

<!-- Generated from packages/civitas/references/civitas.review-criteria.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

What a code review checks, in what order, how findings are graded, and how strict the verdict is.

**Loaded by:** [Code reviewer](/civitas/personas/code-reviewer/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Scope

- Review the diff and the code it touches, calls, or is called by. Read enough of the surrounding code to judge the change in context.
- Judge the change against its stated purpose: the linked issue, spec, or pull request description.
- Do not review code the change did not touch, except to report a defect the change exposes.

## Order of checks

Check in this order, and stop to report when an early check fails badly:

1. **Purpose.** The change does what its description says, and nothing it does not say.
2. **Correctness.** Logic, edge cases (empty, null, zero, maximum, concurrent, repeated), error paths, and resource cleanup.
3. **Tests.** New behavior has tests, and each test would fail if its behavior broke.
4. **Design.** The change fits the module boundaries and follows the engineering principles and design patterns the repository chose.
5. **Readability.** Names, structure, and comments let a reader understand the change without its author.
6. **Operations.** Logging, configuration, migrations, performance on realistic data, and backward compatibility.

## Severity

Grade each finding with one level:

- **Blocking:** a defect, a security problem, data loss, a broken contract, or missing tests for new behavior. The change cannot merge until it is fixed.
- **Should fix:** a design or readability problem that will cost more later. Fix it in this change unless the author gives a reason.
- **Nit:** a preference. The author may ignore it.

Mark a finding you are not sure of as a question, not as a defect.

## Findings

Write each finding with:

- The file and line.
- What is wrong, in one sentence.
- Why it matters: the input, state, or reader it fails for.
- A suggested fix, or the question to answer.

Do not report a finding a linter or formatter in CI already catches.

## Strictness

- Request changes when any Blocking finding remains.
- Approve when only Nits remain.
- With Should fix findings only, approve and list them, unless they add up to a design problem; then request changes.
- Never approve a change you did not read in full.

## Verdict

End the review with one verdict: Approve, Request changes, or Comment only. Follow it with a count of findings by severity.
