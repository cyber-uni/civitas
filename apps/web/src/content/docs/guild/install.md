---
title: Install
description: Load the civitas plugin into Claude Code, or run its generator from npm for any harness.
---

The plugin is published to npm as [`civitas`](https://www.npmjs.com/package/civitas), but the
`cyber-uni` marketplace does not list it yet, so `/plugin install civitas@cyber-uni` does not work.
Use one of the two ways below.

Both need Node.js 22 or newer.

## Claude Code

1. Install [cyber-agentkit](https://github.com/cyber-uni/cyber-agentkit), which civitas depends on:

   ```text
   /plugin marketplace add cyber-uni/marketplace
   /plugin install cyber-agentkit@cyber-uni
   ```

2. Clone civitas, and start Claude Code with the plugin, from your own repository:

   ```sh
   git clone https://github.com/cyber-uni/civitas.git ~/civitas
   claude --plugin-dir ~/civitas/packages/civitas
   ```

`--plugin-dir` loads the plugin for that session only. The automatons you commission are files in your
repository or user folder, so they stay after the session ends.

Then ask for the [`guild` skill](/civitas/guild/modes/): "which persona should review my pull requests?"

## Any harness: run the generator

The `guild` skill does its reading and writing with a generator that needs no installed packages. You
can run it yourself. Install the package outside your repository:

```sh
npm install --prefix ~/.civitas civitas
```

Then, from your repository:

```sh
node ~/.civitas/node_modules/civitas/skills/guild/scripts/civitas.mjs persona list
node ~/.civitas/node_modules/civitas/skills/guild/scripts/civitas.mjs commission code-reviewer
```

The generator writes the automaton into the skills folder of the harness that is running it, or into
`.agents/skills/` when it cannot tell, as from a plain terminal.

## What an automaton needs

An automaton loads its standards with the `reference` skill of cyber-agentkit. Without that skill it
reads the copies in its own `references/` folder, so it still works, but your
[customizations](/civitas/guild/customize/) do not apply.
