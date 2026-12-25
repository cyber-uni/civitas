---
title: "civitas.delivery-process"
description: "How a change moves from a task to a release: branching, commits, pull requests, CI gates, review, merge, and release, including the rules for agents working in parallel."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.delivery-process.md"
---

<!-- Generated from packages/civitas/references/civitas.delivery-process.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

How a change moves from a task to a release: branching, commits, pull requests, CI gates, review, merge, and release, including the rules for agents working in parallel.

**Loaded by:** [Orchestrator](/civitas/personas/orchestrator/), [Software process architect](/civitas/personas/software-process-architect/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Branching

- Work on short-lived branches from `main`. Never commit to `main` directly.
- Name a branch `<type>/<short-topic>`, with `type` a Conventional Commits type, such as `feat/login-rate-limit`.
- Give each agent that works in parallel its own git worktree and branch. Two agents never share a working tree.
- Rebase or merge `main` into a branch before review when `main` has moved and the change touches the same files.

## Commits

- Write commit messages in the Conventional Commits format: `<type>(<optional scope>): <summary>`.
- Make each commit one logical change that builds and passes its tests.
- Never commit secrets, credentials, local settings, or generated build output.

## Pull requests

- Open one pull request per task. Keep it small enough to review in one sitting.
- State in the description what changed, why, how it was verified, and what is out of scope.
- Link the issue or spec the change implements.
- Mark a pull request as a draft until its author considers it ready for review.

## CI gates

A pull request merges only when all of these pass:

- The build.
- Lint and format checks.
- Type checks, where the language has them.
- The test suite.
- Any check the repository's branch protection marks as required.

Never skip, disable, or weaken a check to make a change pass. Fix the cause, or report it.

## Review

- Every pull request needs at least one approving review from someone other than its author.
- A change written by an agent needs a human's approval before it merges.
- Address each review comment with a change or a reply. Do not resolve a comment you did not address.

## Merge

- Squash-merge a pull request, using its title as the commit message.
- Only a human, or an automation the repository has set up for it, merges. An agent does not merge its own pull request.
- Delete the branch and its worktree after the merge.

## Release

- Version packages with semantic versioning.
- Record each user-visible change in the changelog through the repository's release tooling.
- Release from `main` through CI. Never publish from a local machine.
