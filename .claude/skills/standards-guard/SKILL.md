---
name: standards-guard
description: Review a change against the markdown-lens standards before merge. Use when reviewing a pull request or diff, or before opening one, to check architecture, naming, styling, testing, security, and honesty requirements.
---

# Standards review

Review in this order. **Architecture violations come first** — they are the expensive ones to fix later, and a naming nit on code that is in the wrong layer is wasted effort.

Report findings as: `file:line — what is wrong — which rule — how to fix`.

---

## 1. Architecture — blocking

- [ ] No import in `domain/` from `vue`, `@tauri-apps/*`, `electron`, `adapters/**`, or `ui/**`.
- [ ] No import in `application/` from `adapters/**`.
- [ ] No platform check (`if (isTauri)`, `if ('showOpenFilePicker' in window)`) outside `composition-root.ts` or the adapter that owns it.
- [ ] Platform access goes through a port, not directly.
- [ ] New ports have a documented contract **and** a contract suite.
- [ ] The change matches accepted ADRs, or supersedes one in the same pull request.

Reference: [`CLAUDE.md §3`](../../../CLAUDE.md#3-architecture-rules), [ADR-0004](../../../docs/architecture/decisions/ADR-0004-ports-and-adapters.md).

## 2. Naming and language — blocking

- [ ] Every identifier and comment is in English.
- [ ] **No language mixing inside a name.** `midiaBadgeClass`, `isLongPorque`, `claimado` — reject on sight.
- [ ] Conventions from [`code-standards.md`](../../../docs/standards/code-standards.md) followed.
- [ ] Vocabulary matches [`glossary.md`](../../../docs/standards/glossary.md); new concepts added to it.
- [ ] No forbidden words: `Manager`, `Helper`, `Util`, `Service`, `data`, `info`.

## 3. TypeScript

- [ ] No `any`. No `!` outside tests and the documented `inject` case.
- [ ] No type assertion used to silence an error.
- [ ] Explicit return types on exported functions.
- [ ] Discriminated unions rather than optional-field combinations that allow impossible states.
- [ ] No disabled lint rule or `@ts-expect-error` without a comment justifying it.

## 4. Duplication — blocking

- [ ] No markup structure repeated. The second occurrence becomes a component.
- [ ] No style structure repeated. The second occurrence becomes a mixin or token.
- [ ] No logic repeated. The second occurrence becomes a function or composable.

**In this same pull request, not later.** "Later" does not arrive.

## 5. Styling

- [ ] No literal colour, spacing, radius, or font-size in a component.
- [ ] Tier 2 semantic tokens only; no tier 1 reference in a component.
- [ ] No `max-width` media query; breakpoints used through the mixin.
- [ ] No `!important`, no `:deep()`.
- [ ] Only `.markdown-body` is unscoped.
- [ ] Works at 320 px; correct in light and dark themes.

## 6. Components

- [ ] One responsibility. If the description needs "and", it should be split.
- [ ] Presentational components inject nothing and know nothing about files.
- [ ] Props typed; emits declared and typed.
- [ ] Non-trivial logic lives in a composable, not the script block.
- [ ] `v-for` keys are stable, never the index for reorderable lists.

## 7. Tests

- [ ] New behaviour has tests.
- [ ] A bug fix includes the test that would have caught it.
- [ ] Contract suites pass against every adapter.
- [ ] Tests assert observable behaviour, not internal calls or ordering.
- [ ] No test disabled or weakened to make the build pass.

## 8. Security

- [ ] Untrusted input passes through sanitisation; the stage was not bypassed.
- [ ] Sanitisation schema changes have an ADR and a security review.
- [ ] External links carry `rel="noopener noreferrer"`.
- [ ] New dependency has an ADR.
- [ ] Hostile-input corpus extended if a new vector became reachable.

## 9. Honesty — blocking

- [ ] Every `ASSUMPTION`, `UNVERIFIED`, `IMPROVISED` marker in the diff is listed in the pull request description.
- [ ] Each marker states how to resolve it, not merely that a doubt exists.
- [ ] Nothing is claimed to work that has not been observed working.
- [ ] Anything improvised says what a proper solution looks like.

**This section is why the others can be trusted.** A change that hides an assumption invalidates every other box, because it proves the boxes were checked by someone willing to check boxes they had not verified.

## 10. Scope

- [ ] Everything in the diff belongs to the stated issue or spec.
- [ ] Nothing belongs to a later phase.
- [ ] Nothing arrived as "while I was in there".

---

## How to report

Severity, not a flat list:

- **Blocking** — architecture, naming, duplication, honesty, security. Must be fixed before merge.
- **Should fix** — standards deviations with a real cost.
- **Consider** — genuine preference. Say so, and do not press it.

Be specific and be kind. Cite the rule so the author can read it themselves; a review that teaches is worth more than a review that catches.
