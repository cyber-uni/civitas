---
title: "civitas.test-strategy"
description: "The test levels used, what each level covers, coverage expectations, test style, test doubles, cleanup, and how flaky tests are handled."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.test-strategy.md"
---

<!-- Generated from packages/civitas/references/civitas.test-strategy.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

The test levels used, what each level covers, coverage expectations, test style, test doubles, cleanup, and how flaky tests are handled.

**Loaded by:** [Test engineer](/civitas/personas/test-engineer/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Test levels

- **Unit:** one module or function, in memory, with no network, file system, or clock. Runs in milliseconds.
- **Integration:** a module with its real collaborators at one boundary, such as a database, a file system, or another service run locally.
- **End-to-end:** the system through its public interface (CLI, API, or UI), as a user drives it.

Most tests are unit tests. Write an integration test for each boundary. Keep end-to-end tests to the critical user paths.

## What to test

- Test behavior through the public interface of the unit, not its private functions or internal state.
- Cover the expected path, each error path, and the edge cases: empty, single, many, boundary values, invalid input, and repeated calls.
- For a bug fix, first write a test that fails because of the bug, then fix it.
- Do not test the language, the framework, or a third-party library.

## Test-first

- Write the failing test before the code for new behavior when the expected outcome is known.
- Run the test and see it fail for the expected reason before writing the code.
- After the test passes, refactor with the test as the guard.

## Coverage

- Every new or changed behavior has at least one test that fails if the behavior breaks.
- Do not lower the line coverage of the files a change touches.
- Treat coverage as a check for untested code, not as a target. A test that executes code without asserting on its result does not count.

## Style

- Name a test for the behavior it checks, as a sentence: "rejects an expired token".
- Arrange, act, assert. Put one behavior in each test.
- Make each test independent: it sets up its own data and passes in any order and in parallel.
- Prefer literal expected values over values computed with the code under test.
- Keep test data minimal. Show only the fields the behavior depends on.

## Test doubles

- Use real collaborators when they are fast and deterministic.
- Fake a boundary you own (storage, clock, random source, network client) with an in-memory implementation of its interface.
- Mock only to check an interaction that is itself the behavior, such as "sends one email".
- Never mock the unit under test, or a type you do not own. Wrap it first.

## Cleanup

- A test leaves nothing behind: files, folders, processes, ports, or environment changes. This holds when the test fails too.
- Prefer cleanup in the shared test setup, such as one temp folder per run that the teardown deletes, over cleanup each test has to remember.
- Check it once: run the suite and confirm that the system temp folder has no new entries from it.

## Flaky tests

- A test that fails without a code change is a defect. Fix it or quarantine it in the same day, with an issue that tracks it.
- Never retry a test automatically to hide a failure.
- Remove the cause: shared state, real time, ordering, or an unawaited operation.
