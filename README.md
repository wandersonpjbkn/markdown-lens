# markdown-lens

> A fast, focused Markdown viewer. Double-click a `.md` file and read it — no editor, no workspace, no 200 MB of tooling.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status: planning](https://img.shields.io/badge/status-planning-blue.svg)](ROADMAP.md)

---

## The problem

Markdown is how developers — and increasingly, anyone working with an AI assistant — exchange written artifacts: specs, notes, READMEs, generated reports. Yet the default way most of us _read_ a `.md` file is to open a full IDE, wait for a workspace to load, and press a preview shortcut.

That is a code editor doing a reader's job. `markdown-lens` does the reader's job.

## Goals

1. **Instant preview.** Open a `.md` file from the file manager and see rendered output. No intermediate step.
2. **Default handler.** Register as the system's default application for `.md` on Ubuntu, Windows, and macOS.
3. **One core, two targets.** The same rendering engine ships as a desktop app and as a deployed web application.
4. **Editing when you want it.** Read-only by default; edit and side-by-side modes are a keystroke away.

## Non-goals

These are stated up front so that scope creep has to argue against a written position — see [`docs/vision.md`](docs/vision.md) for the reasoning.

- Not an IDE. No project trees, no language servers, no integrated terminal.
- Not a note-taking system. No database, no backlinks graph, no vault.
- Not a WYSIWYG editor. The editing mode edits Markdown source, not a rich-text abstraction.
- Not a collaboration platform. No accounts, no real-time multi-user editing.

## Project status

**Planning.** No application code has been written yet. This repository currently contains the architecture, standards, and phase plan that the implementation must follow.

The runtime shell (Tauri vs. Electron) is a deliberately **open decision**, deferred to Phase 3 and resolved by a measured spike rather than a preference — see [`ADR-0001`](docs/architecture/decisions/ADR-0001-runtime-shell.md).

Start here:

| Document                                                         | What it answers                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------- |
| [`docs/vision.md`](docs/vision.md)                               | Why this exists and what "done" means                   |
| [`ROADMAP.md`](ROADMAP.md)                                       | The six phases and their exit criteria                  |
| [`docs/architecture/overview.md`](docs/architecture/overview.md) | How the system is put together                          |
| [`docs/architecture/decisions/`](docs/architecture/decisions/)   | Every binding technical decision, with its reasoning    |
| [`CLAUDE.md`](CLAUDE.md)                                         | The rules every contributor — human or AI — works under |
| [`docs/standards/`](docs/standards/)                             | Code, style, and testing conventions                    |

## Tech stack

| Layer             | Choice                        | Decision record                                                        |
| ----------------- | ----------------------------- | ---------------------------------------------------------------------- |
| UI framework      | Vue 3 + TypeScript            | [ADR-0002](docs/architecture/decisions/ADR-0002-frontend-stack.md)     |
| Build tool        | Vite                          | [ADR-0002](docs/architecture/decisions/ADR-0002-frontend-stack.md)     |
| Styling           | SCSS with design tokens       | [ADR-0005](docs/architecture/decisions/ADR-0005-styling-strategy.md)   |
| Markdown pipeline | unified / remark / rehype     | [ADR-0003](docs/architecture/decisions/ADR-0003-markdown-pipeline.md)  |
| Platform boundary | Hexagonal ports and adapters  | [ADR-0004](docs/architecture/decisions/ADR-0004-ports-and-adapters.md) |
| Desktop shell     | **Open — decided in Phase 3** | [ADR-0001](docs/architecture/decisions/ADR-0001-runtime-shell.md)      |

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CLAUDE.md`](CLAUDE.md) before opening a pull request. The short version: every change belongs to a phase, respects the standards, and either matches an existing decision record or introduces a new one.

## License

MIT — see [`LICENSE`](LICENSE).
