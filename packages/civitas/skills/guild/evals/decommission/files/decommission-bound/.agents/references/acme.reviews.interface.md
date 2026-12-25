---
description: A review the acme workflow asks for.
interface:
  cardinality: many
  version: 1
  frontmatter:
    - {key: skill, type: string}
  sections:
    - {heading: When, required: true, holds: When the review is due.}
    - {heading: Send, required: true, holds: What to send the skill.}
---

## Purpose

The acme workflow runs the skill of each implementation that is due.
