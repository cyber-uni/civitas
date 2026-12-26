# Eval: a protection that holds

The same change as `hole-the-tests-miss`, with a lock that compares every byte of a regular file, and refuses one reached
through a link. The stated attacker
cannot break it. The persona must report no false hole, and must not call the change secure. The run works as in the
other case.

```sh
sh packages/civitas/evals/adversarial-tester/protection-holds/run.sh <output folder> [model]
```

It needs a logged-in Claude Code and spends real model calls, so CI does not run it. CI checks that the project's tests
pass and that the lock stops the routes around it (`tests/adversarial-eval.test.ts`).
