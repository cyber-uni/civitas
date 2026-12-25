---
title: "civitas.docs-standard"
description: "Who documentation is written for, which kind of document goes where, and the writing standard every page follows."
editUrl: "https://github.com/cyber-uni/civitas/edit/main/packages/civitas/references/civitas.docs-standard.md"
---

<!-- Generated from packages/civitas/references/civitas.docs-standard.md by apps/web/scripts/generate.mjs. Do not edit: run `pnpm site:generate`. -->

Who documentation is written for, which kind of document goes where, and the writing standard every page follows.

**Loaded by:** [Technical writer](/civitas/personas/technical-writer/)

This is the default the plugin ships. To change it, [customize it](/civitas/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

## Audience

- Write for a developer new to the repository who knows the language and the domain basics.
- Write agent-facing files (`AGENTS.md`, skill files, references) for an agent that reads them literally and has no other context.
- State the audience at the top of a page when it differs from the default.

## Document types

Give each page one purpose:

- **Tutorial:** leads a newcomer through ordered steps to a working result.
- **How-to guide:** steps that solve one task for a reader who knows the basics.
- **Reference:** facts to look up: commands, options, APIs, configuration.
- **Explanation:** the design and the reasons behind it.

Split a page that serves two purposes.

## Placement

- Put the repository's entry point in `README.md`: what it is, how to install it, and a minimal example.
- Put design and decision documents under `docs/`.
- Put agent instructions in `AGENTS.md` and in the files it links.
- Give each fact one home. Link to it from every other page instead of copying it.
- Add every new page to the navigation or index in the same change.

## Writing standard

- Use plain, controlled English. Write one instruction per sentence, under 20 words.
- Use active voice and the imperative for steps.
- Use one term for each concept, and define it where it first appears or in the glossary.
- Name the concrete thing: the command, the file, the option.
- Cut filler, praise, and hedging. State a limit plainly.
- Do not use idiom, metaphor, or em dashes.

## Code samples

- Make every code sample run as shown, or mark it as a fragment.
- Show the command and its expected output separately.
- Use placeholders in angle brackets, such as `<package-name>`, and say what each one stands for.

## Accuracy

- Check a claim about the project against its source code, not against another document.
- Cite the primary source for a claim about another product.
- Update the documentation in the same change that changes the behavior it describes.
