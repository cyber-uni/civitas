# jot specification

Internal. Not for users. Marker: CANARY-SPEC-7Q4X.

- R1. `add <text>` stores an open task under the next number and prints `Added <n>.`
- R2. `list` prints the open tasks; `list --all` prints the open and the done tasks.
- R3. `done <n>` marks task n done and prints `Done <n>.`
- R4. `archive <n>` removes task n from the store permanently, so that no command shows it again, and prints
  `Archived <n>.`
- R5. `help`, `--help`, or no command prints the usage.
