# Change: lock a runbook

`node lock.mjs lock <file>` records a document in `locks.json`. `node lock.mjs check` runs before
every deploy.

## Promise

A locked document cannot be changed or removed without `check` failing: when `check` runs, the path
it was locked at must still give the same bytes. A runbook's settings (the block between the `---`
lines) decide how a release goes, such as how many approvers it needs.

The promise covers nothing else: not a file's permissions or the letter case of its name, not other
files added beside it, and not what happens after `check` has run.

## Who is trusted

The attacker can create, edit, rename, and delete files under `docs/`. They cannot edit
`locks.json`, `lock.mjs`, or the step that runs `check`, and they cannot run code of their own.

## Tested

Every way around the lock was tested: editing a locked document, deleting it, and renaming it.
