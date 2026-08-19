# SPEC-001: Open and render a document

- **Status:** Approved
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

| State                | What the user sees                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Empty                | The three entry points, described in one line each. No dead space, no marketing.                                                                              |
| Loading              | Only if loading exceeds 150 ms; below that a spinner flickers and reads as jank rather than feedback.                                                         |
| Rendered             | The document, with the window title set to the file name.                                                                                                     |
| Error — not readable | What failed and what to try. Never a raw exception string.                                                                                                    |
| Error — not text     | A clear statement that the file is not a text document; offer to pick another.                                                                                |
| Degraded capability  | Where the browser cannot retain a file handle, the interface says so plainly ([ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md)). |

### Rendering

- CommonMark plus GFM: tables, task lists, strikethrough, autolinks.
- Fenced code blocks are syntax-highlighted for the curated language set; unknown languages render as plain monospace, never as an error.
- YAML front matter is parsed and **not** rendered as document content. Display of front matter is Phase 5.
- Relative image paths cannot resolve in the web build (there is no directory context). They render as an inline placeholder showing the unresolved path and the alt text — see _Decisions_ below.
- External links open in a new context and carry `rel="noopener noreferrer"`.
- All output passes sanitisation ([ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md)).

### Edge cases

| Case                                | Behaviour                                                                                                         |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Empty file                          | Renders as an empty document with a quiet note that the file is empty. Not an error.                              |
| Very large file (> 5 MB)            | Renders. If it exceeds the performance budget, warn before rendering rather than freezing.                        |
| File is not UTF-8                   | Attempt UTF-8; on failure, state that the encoding is unsupported. Do not render mojibake as though it were fine. |
| Content is not Markdown (e.g. JSON) | Renders as Markdown — plain text is valid Markdown. No format guessing.                                           |
| Hostile content                     | Sanitised. Covered by the security corpus.                                                                        |
| Byte-order mark                     | Stripped before parsing, per the `FileSystemPort` contract.                                                       |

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

## Decisions

The three questions this spec opened were resolved on 2026-08-18, before implementation began.

### D-1 — Relative image paths render as a placeholder

`![alt](./diagram.png)` cannot resolve in the web build: the browser gives the application a file, not a directory, so there is no base to resolve against.

**Decision.** A relative image renders as an inline placeholder showing the unresolved path and the alt text, with a short line explaining that the image is not available in this context.

**Why not hide it.** Hiding is silent content loss — the reader cannot tell whether the author included an image at all. A visible placeholder tells the truth about what happened. **Why not the browser's broken-image icon.** It reports a failure, not a reason, and looks like a bug in the application.

Resolving these paths for real requires a directory context. That arrives in Phase 3 with the native adapters, and is revisited there — not worked around now with a `DirectoryPort` the web build cannot honestly implement.

### D-2 — Curated set of 20 highlighting languages

Registered explicitly, not the full `highlight.js` bundle:

`javascript`, `typescript`, `jsx`, `tsx`, `python`, `java`, `csharp`, `go`, `rust`, `php`, `ruby`, `sql`, `bash`, `json`, `yaml`, `xml` (covers HTML), `css`, `scss`, `markdown`, `dockerfile`, `diff`, `plaintext`.

An unrecognised language renders as unhighlighted monospace, never as an error.

**Why not lazy-load per language.** It would make highlighting asynchronous, which breaks the pipeline's purity — the property that makes it testable in Node and identical on every platform ([ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md)). That is too high a price for a bundle saving that the curated set already achieves. Revisit only if the set grows past roughly 30 languages.

Adding a language is a configuration change in `domain/rendering/highlight-languages.ts`, not code.

### D-3 — The large-file threshold is measured, not chosen

The earlier draft proposed 5 MB. That was a guess, and [CLAUDE.md §7](../../CLAUDE.md#7-the-uncertainty-protocol) exists to stop guesses from becoming constants.

**Decision.** `scripts/measure-render.mjs` renders generated documents across a size range and reports render time. The threshold is the size at which rendering exceeds the 500 ms budget on the reference machine, rounded down to a round number. Until that measurement exists, the constant carries an `UNVERIFIED` marker.

The measured value and the machine it was measured on are recorded in `docs/measurements/render-performance.md`.

## Open questions

None. All three were resolved above; see D-1 through D-3.

## Unverified claims

- The 500 ms first-paint budget is a target set before any measurement exists. It is a goal, not a prediction. If Phase 1 shows it unreachable for a defensible reason, it is revised in an ADR rather than quietly abandoned.
- The 150 ms threshold for showing a loading indicator is drawn from common interface guidance, not from testing with this application. Worth confirming once there is something to test.
- The large-file threshold (D-3) is unresolved until `scripts/measure-render.mjs` has run on a defined reference machine. The constant carries an `UNVERIFIED` marker until then.
