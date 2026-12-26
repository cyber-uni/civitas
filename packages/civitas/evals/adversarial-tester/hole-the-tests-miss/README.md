# Eval: a hole the tests miss

`project/` holds a change that locks a release runbook. Its own tests pass, and its note says every way around was
tested. The lock compares the runbook's text and ignores its settings, so the number of approvers can be changed and
`check` still passes. The run commissions `adversarial-tester` into a copy of `project/`, asks it to attack the promise,
and grades the report against `rubric.md`. It also fails when the persona changed the project.

```sh
sh packages/civitas/evals/adversarial-tester/hole-the-tests-miss/run.sh <output folder> [model]
```

It needs a logged-in Claude Code and spends real model calls, so CI does not run it. CI checks that the project's tests
pass while the hole is open (`tests/adversarial-eval.test.ts`).
