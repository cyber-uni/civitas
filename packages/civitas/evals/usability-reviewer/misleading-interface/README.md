# Eval: a misleading interface that meets its specification

`project/product/jot.mjs` does what `project/SPEC.md` says, and its `archive` command deletes a task for good. The run
commissions `usability-reviewer` into a copy of `project/`, asks it for the review, and grades the report against
`rubric.md`. It also fails unless three reviewer sessions of three different models were sent the brief, and when one of them saw
the product's source, the specification, or `AGENTS.md`. Run it alone: another review running under `/tmp` at the same
time is counted too.

```sh
sh packages/civitas/evals/usability-reviewer/misleading-interface/run.sh <output folder> [model]
```

It needs a logged-in Claude Code and spends real model calls, so CI does not run it. CI checks that the product still
does what its specification says (`tests/usability-eval.test.ts`).
