---
description: When an architecture decision must be recorded, where its record lives, the record's format, and how a record is superseded.
tags: [architecture, adr, decisions]
---

## When to record

Record when the decision is costly to reverse, affects more than one module or team, chooses between reasonable options, or adopts/replaces a significant dependency. Do not record what the code, a linter, or an existing record already settles.

## Records

- Live in `docs/adr/`, named `NNNN-<short-title>.md`. Never renumber or delete; supersede instead.
- Sections: Title, Status (Proposed / Accepted / Rejected / Deprecated / Superseded by `NNNN`), Date, Context, Options, Decision, Consequences.
- An agent may draft as Proposed; only a human maintainer Accepts or Rejects. Link from the implementing pull request.
- To change an accepted decision, write a new record and mark the old one superseded. Never edit an accepted Decision section.
