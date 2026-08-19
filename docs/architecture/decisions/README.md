# Architecture decision records

An ADR captures a decision that binds future work, together with the reasoning and the alternatives that lost. The reasoning is the valuable part: it lets a future reader decide whether the decision still holds, rather than re-litigating it from scratch.

## Index

| ID                                                  | Title                                          | Status                  | Date       |
| --------------------------------------------------- | ---------------------------------------------- | ----------------------- | ---------- |
| [ADR-0001](ADR-0001-runtime-shell.md)               | Desktop runtime shell                          | **Deferred to Phase 3** | 2026-08-18 |
| [ADR-0002](ADR-0002-frontend-stack.md)              | Frontend stack: Vue 3 + TypeScript + Vite      | Accepted                | 2026-08-18 |
| [ADR-0003](ADR-0003-markdown-pipeline.md)           | Markdown pipeline: unified / remark / rehype   | Accepted                | 2026-08-18 |
| [ADR-0004](ADR-0004-ports-and-adapters.md)          | Hexagonal architecture with ports and adapters | Accepted                | 2026-08-18 |
| [ADR-0005](ADR-0005-styling-strategy.md)            | Styling: SCSS with design tokens, mobile-first | Accepted                | 2026-08-18 |
| [ADR-0006](ADR-0006-web-file-access-degradation.md) | Web file access and its degradation path       | Accepted                | 2026-08-18 |
| [ADR-0007](ADR-0007-raw-html-in-markdown.md)        | Parse raw HTML rather than discard it          | Accepted                | 2026-08-18 |

## Statuses

| Status                   | Meaning                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `Proposed`               | Written, under discussion, not yet binding                                          |
| `Accepted`               | Binding. Code that contradicts it is a defect.                                      |
| `Deferred`               | The decision is deliberately open, with a named trigger and a date for resolving it |
| `Superseded by ADR-XXXX` | No longer binding; kept for the reasoning                                           |
| `Deprecated`             | No longer relevant; the context disappeared                                         |

## Rules

1. **ADRs are immutable once accepted.** To change a decision, write a new ADR that supersedes it and update the old one's status line. Never edit the reasoning of an accepted ADR — that reasoning is the historical record.
2. **Numbers are never reused**, even for an abandoned draft.
3. **One decision per ADR.** If the title needs "and", it is two ADRs.
4. **The alternatives section is mandatory.** An ADR without rejected alternatives records a preference, not a decision.
5. **Unverified claims are marked.** If a number in an ADR is an estimate rather than a measurement, it says so explicitly ([CLAUDE.md §7](../../../CLAUDE.md#7-the-uncertainty-protocol)).

## Writing one

Copy [`TEMPLATE.md`](TEMPLATE.md), or use the [`adr-writer`](../../../.claude/skills/adr-writer/SKILL.md) skill.

When an ADR is required: see [CLAUDE.md §10](../../../CLAUDE.md#10-what-requires-an-adr).
