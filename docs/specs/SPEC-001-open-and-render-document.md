# SPEC-001: Open and render a document

- **Status:** Draft
- **Phase:** 1
- **Issue:** TBD
- **Author:** Wanderson P. J.
- **Date:** 2026-08-18

> This is the first specification, and it doubles as the worked example of the template. Later specs should be this concrete.

## Problem

A user has a `.md` file and wants to read it as a formatted document. Today that means opening a code editor, waiting for a workspace, and toggling a preview pane — a sequence of steps disproportionate to "read this file".

## Users and scenarios

1. **The received file.** A developer is sent `architecture-notes.md` in a chat. They want to read it now, not set up an environment.
2. **The generated file.** Someone asks an AI assistant for a report, receives Markdown, and wants to read it as a document rather than as source.
3. **The quick check.** A maintainer wants to see how a README will render before pushing.

## Proposed behaviour

### Entry points

Three ways in, all leading to the same rendered result:

1. **File picker** — a clear control on the empty state.
2. **Drag and drop** — dropping a file anywhere on the window opens it; the drop target is indicated while dragging.
3. **Paste** — pasting Markdown text with no file open renders it as an untitled document.

### States

| State | What the user sees |
|---|---|
| Empty | The three entry points, described in one line each. No dead space, no marketing. |
| Loading | Only if loading exceeds 150 ms; below that a spinner flickers and reads as jank rather than feedback. |
| Rendered | The document, with the window title set to the file name. |
| Error — not readable | What failed and what to try. Never a raw exception string. |
| Error — not text | A clear statement that the file is not a text document; offer to pick another. |
| Degraded capability | Where the browser cannot retain a file handle, the interface says so plainly ([ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md)). |

### Rendering

- CommonMark plus GFM: tables, task lists, strikethrough, autolinks.
- Fenced code blocks are syntax-highlighted for the curated language set; unknown languages render as plain monospace, never as an error.
- YAML front matter is parsed and **not** rendered as document content. Display of front matter is Phase 5.
- Relative image paths: **see the open question below.**
- External links open in a new context and carry `rel="noopener noreferrer"`.
- All output passes sanitisation ([ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md)).

### Edge cases

| Case | Behaviour |
|---|---|
| Empty file | Renders as an empty document with a quiet note that the file is empty. Not an error. |
| Very large file (> 5 MB) | Renders. If it exceeds the performance budget, warn before rendering rather than freezing. |
| File is not UTF-8 | Attempt UTF-8; on failure, state that the encoding is unsupported. Do not render mojibake as though it were fine. |
| Content is not Markdown (e.g. JSON) | Renders as Markdown — plain text is valid Markdown. No format guessing. |
| Hostile content | Sanitised. Covered by the security corpus. |
| Byte-order mark | Stripped before parsing, per the `FileSystemPort` contract. |

## Acceptance criteria

- [ ] Given the empty state, when the user picks a valid `.md` file, then the rendered document appears and the window title is the file name.
- [ ] Given the empty state, when the user drops a `.md` file on the window, then the same result occurs as with the picker.
- [ ] Given the empty state, when the user pastes Markdown text, then it renders as an untitled document.
- [ ] Given a document using every GFM feature, when rendered, then the output matches the committed snapshot.
- [ ] Given any document in the hostile-input corpus, when rendered, then no executable content is present in the output.
- [ ] Given a file that cannot be read, when opening is attempted, then the error names the cause in plain language and offers a next step.
- [ ] Given a file with YAML front matter, when rendered, then the front matter does not appear in the document body.
- [ ] Given a fenced code block with an unrecognised language, when rendered, then it appears as unhighlighted monospace with no error.
- [ ] Given a 50 KB document, when opened in the deployed web build, then first rendered paint occurs within 500 ms on the reference hardware.
- [ ] Given a viewport 320 px wide, when a document is rendered, then no horizontal scrolling is required for prose content.

## Out of scope

Editing (Phase 2), saving (Phase 2), search and outline (Phase 5), front matter display (Phase 5), and opening from the operating system (Phase 4).

## Technical notes

- `FileSystemPort.readTextFile` is the only file access. No direct browser API use outside the adapter.
- The rendering pipeline is pure and lives in `domain/rendering/`. It must be callable from a Node test with no DOM.
- The 500 ms budget covers first rendered paint, not full syntax highlighting of every block.
- Reference hardware for budget measurement must be defined before the first measurement is recorded, and stated in the CI configuration.

## Open questions

| Question | Owner | Needed by |
|---|---|---|
| Relative image paths: in the web build there is no directory context, so `![](./diagram.png)` cannot resolve. Show a placeholder with the unresolved path, hide the image, or show a broken-image indicator? | Author | Before implementation |
| Which languages ship in the default highlighting set? Affects the bundle budget directly. | Author | Before implementation |
| Is 5 MB the right threshold for the large-file warning, or should it be derived from a measurement? | Author | Before implementation |

## Unverified claims

- The 500 ms first-paint budget is a target set before any measurement exists. It is a goal, not a prediction. If Phase 1 shows it unreachable for a defensible reason, it is revised in an ADR rather than quietly abandoned.
- The 150 ms threshold for showing a loading indicator is drawn from common interface guidance, not from testing with this application. Worth confirming once there is something to test.
