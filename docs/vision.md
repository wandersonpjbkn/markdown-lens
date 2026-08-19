# Vision

## The problem, precisely

Markdown has quietly become the exchange format of technical work. Specifications, meeting notes, architecture documents, generated reports, AI assistant output — all of it arrives as `.md`. The format won because it is plain text: portable, diffable, readable without tooling.

And yet the act of _reading_ one is disproportionately expensive. The common path on a developer machine is:

1. Double-click the file, or find no default handler at all.
2. A code editor launches and restores a workspace.
3. Open the preview pane.
4. Read three paragraphs.
5. Close the editor.

A general-purpose IDE is being used as a document reader. It works, in the sense that a truck can be used to deliver an envelope.

The gap is narrow but real: **there is no lightweight, cross-platform, default-handler-capable Markdown reader that treats reading as the primary use case and editing as secondary.**

## The wager

Yes, other Markdown viewers exist. This project is built anyway, for two reasons that are worth stating honestly rather than pretending the space is empty:

1. **Learning.** Reinventing a wheel is how you find out what wheels are made of. The interesting problems here are real: incremental rendering of large documents, OS-level file association across three platforms, scroll synchronisation that survives variable-height content, sanitising untrusted input without destroying legitimate formatting.
2. **A specific opinion.** Existing tools are either heavyweight editors with a preview mode bolted on, or web pages that cannot be a system default. The specific combination — instant, native default handler, _and_ the same core deployed on the web — is not well served.

## Who it is for

**Primary:** developers and technical writers who receive `.md` files and want to read them, now, without ceremony.

**Secondary:** anyone working with an AI assistant that produces Markdown, who wants to read the output as a document rather than as source.

**Explicitly not:** teams looking for a knowledge base, a wiki, or a collaborative editor.

## Product principles

1. **Reading is the default state.** The application opens in preview. Editing is a mode you enter deliberately.
2. **Speed is a feature, and it is measurable.** Cold start to rendered content is a tracked number with a budget, not a vibe. See [`ROADMAP.md`](../ROADMAP.md) for the per-phase target.
3. **The file on disk is the truth.** No proprietary format, no hidden index, no sync service. Files opened here remain plain `.md` that any other tool can read.
4. **Do less, better.** Every feature request is measured against the non-goals below. A no is a decision, and it gets recorded.
5. **The same core everywhere.** Desktop and web run the same rendering engine, so a document looks the same wherever you open it.

## Non-goals

Stated so that scope creep must argue against a written position.

| Not this                    | Why                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| An IDE                      | Project trees, language servers, and terminals are what we are escaping.                                                                  |
| A note-taking system        | No vault, no backlinks graph, no database. Files, in folders, as the user arranged them.                                                  |
| A WYSIWYG editor            | The edit mode edits Markdown source. Round-tripping rich text through Markdown loses information, and the loss is never where you expect. |
| A collaboration platform    | No accounts, no server-side documents, no real-time editing.                                                                              |
| A publishing pipeline       | Static-site generation is a different product with a different shape.                                                                     |
| A universal document viewer | Markdown, and the formats it embeds. Not DOCX, not PDF input, not AsciiDoc.                                                               |

## What success looks like

The project has succeeded when:

- Double-clicking a `.md` file on Ubuntu, Windows, or macOS opens it rendered, and the wait is not noticeable.
- The web build renders the same document identically, and can be shared by URL.
- A user can switch to editing and back without losing their reading position.
- The installed footprint is small enough that the choice is obvious — see the budget in [ADR-0001](architecture/decisions/ADR-0001-runtime-shell.md).

## What would make it fail

Named so they can be watched:

- **Scope drift into an editor.** The moment the edit experience drives architecture decisions, the reading experience degrades. Mitigation: the non-goals table, and every feature tied to a phase.
- **Rendering divergence across platforms.** A document that looks different on Linux than on Windows breaks principle 5. This is tracked as `RISK-001` in [`governance/risks.md`](governance/risks.md) and is the primary input to [ADR-0001](architecture/decisions/ADR-0001-runtime-shell.md).
- **Security through optimism.** Rendering arbitrary Markdown means executing decisions about arbitrary input. See [`standards/security.md`](standards/security.md).
- **Losing the speed budget one convenience at a time.** Mitigation: performance budgets are enforced in CI from Phase 2 onward, not measured manually.
