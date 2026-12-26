---
title: The guild skill
description: The one skill the plugin ships, its modes, and the generator it runs.
sidebar:
  label: Overview
---

`guild` is the one skill the plugin ships. It speaks as the guildmaster: it knows every persona, and
recommends one for what it is good for and what it is not. Ask in your own words; in Claude Code you can
also invoke it as `/civitas:guild`, with a mode.

| Mode | Use it to | Ask |
| --- | --- | --- |
| [browse](/civitas/guild/modes/browse/) | list or search the Guild | "what personas review things?" |
| [recommend](/civitas/guild/modes/recommend/) | find the persona that fits your work | "which persona should review my pull requests?" |
| [commission](/civitas/guild/modes/commission/) | install a persona as an automaton | "commission the code reviewer" |
| [customize](/civitas/guild/modes/customize/) | change the standards an automaton follows | "make my code reviewer stricter" |
| [refit](/civitas/guild/modes/refit/) | update an automaton after its persona changed | "refit my code reviewer" |
| [roster](/civitas/guild/modes/roster/) | see the automatons commissioned here | "show the automatons here" |
| [decommission](/civitas/guild/modes/decommission/) | remove an automaton | "remove the code reviewer" |

## The generator

Every read and write goes through a script bundled with the skill. The skill never writes persona text
by hand.

```sh
node <plugin>/skills/guild/scripts/civitas.mjs <command> ...
```

| Command | Does |
| --- | --- |
| `persona list [query]` | Prints each persona's id, title, and summary. |
| `persona show <id>` | Prints one persona in full, with its standards and sources. |
| `commission <id> [--as <name>] [--scope repo\|user] [--auto] [--for <interface> [--sections <file>]] [--dry-run]` | Writes an automaton, and with `--for`, the binding that lets another skill use it. |
| `roster [--outdated]` | Lists the automatons, or only those whose persona has a newer version. |
| `refit <name> [--scope repo\|user] [--dry-run]` | Regenerates an automaton and shows the diff. |
| `decommission <name> [--scope repo\|user] [--dry-run]` | Removes an automaton, and the binding `--for` wrote with it. |

Add `--json` for JSON output. `--root <folder>` sets the repository root, which is otherwise the nearest
folder that holds `.git`. The script exits 0 on success, 1 when a command cannot complete, and 2 on bad
usage. It never prompts.
