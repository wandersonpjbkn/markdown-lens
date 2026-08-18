# Contributing to markdown-lens

Thank you for considering a contribution. This project is deliberately over-documented: the rules below exist so that a change made six months from now, by a person or an AI agent with no memory of today's conversation, still lands in the right place.

## Before you write code

1. **Find the phase.** Every change belongs to a phase in [`ROADMAP.md`](ROADMAP.md). If your change belongs to a later phase, it waits. If it belongs to no phase, open a discussion first.
2. **Read the standards.** [`docs/standards/code-standards.md`](docs/standards/code-standards.md) and [`docs/standards/scss-and-components.md`](docs/standards/scss-and-components.md) are binding, not advisory.
3. **Check the decisions.** [`docs/architecture/decisions/`](docs/architecture/decisions/) records every binding technical choice. If your change contradicts one, you need a new ADR that supersedes it — not a quiet exception in the code.

## The change workflow

```
Issue  ->  Spec (if non-trivial)  ->  ADR (if it sets precedent)  ->  Branch  ->  PR  ->  Review  ->  Merge
```

- **Issue** — every change starts with one, using the templates in `.github/ISSUE_TEMPLATE/`.
- **Spec** — required for any user-facing feature. Use [`docs/specs/TEMPLATE.md`](docs/specs/TEMPLATE.md). A spec that cannot state its acceptance criteria as testable statements is not finished.
- **ADR** — required when the change picks a library, defines a boundary, or sets a pattern others will copy. Use [`docs/architecture/decisions/TEMPLATE.md`](docs/architecture/decisions/TEMPLATE.md).

## Branch naming

```
<type>/<issue-number>-<short-kebab-summary>
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `spike`.

Example: `feat/42-side-by-side-scroll-sync`

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/), with the scope naming the module or layer:

```
feat(renderer): support GFM task lists
fix(adapters/web): release object URL after image load
docs(adr): supersede ADR-0001 with the Phase 3 spike result
```

Body explains **why**, not what — the diff already says what.

## Pull requests

A PR is ready for review when every box in [`docs/standards/definition-of-done.md`](docs/standards/definition-of-done.md) is checked. The PR template mirrors that list; do not check a box you have not verified.

Keep PRs small. A PR that touches more than one phase, or more than one concern, will be asked to split.

## Language policy

- **All code, comments, identifiers, commit messages, documentation, and issues are written in English.**
- Never mix languages inside an identifier. Names like `midiaBadgeClass`, `isLongPorque`, or `claimado` are rejected on sight — see [`docs/standards/code-standards.md#naming`](docs/standards/code-standards.md#naming).
- The vocabulary used in code must match [`docs/standards/glossary.md`](docs/standards/glossary.md). If you need a concept the glossary does not have, add it in the same PR.

## Working with AI assistants

This repository is designed to be worked on with AI assistance, under explicit rules. Read [`CLAUDE.md`](CLAUDE.md) and [`docs/governance/ai-workflow.md`](docs/governance/ai-workflow.md). The rule that matters most: **anything the assistant could not verify must be marked in the code and surfaced in the PR description.** Silent guesses are the failure mode this repository is built to prevent.

## Reporting security issues

Do not open a public issue for a security vulnerability. See [`docs/standards/security.md`](docs/standards/security.md) for the reporting process and the project's threat model.
