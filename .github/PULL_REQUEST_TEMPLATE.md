## What changed

<!-- One paragraph. What does this do from a user's perspective? -->

## Why

<!-- Link the issue and spec. Explain the approach if it is not obvious. -->

Closes #
Spec: `docs/specs/SPEC-XXX-...`
Phase:

## Assumptions and unverified claims

<!--
MANDATORY. List every ASSUMPTION, UNVERIFIED, and IMPROVISED marker in this diff.
Write "None" if the change is fully grounded — but only if you have checked.
Format: file:line — what was assumed — how to resolve it.
-->

None

## How to verify

<!-- Exact commands and exact expected output. A reviewer should be able to paste these. -->

```bash

```

---

## Definition of done

Full list: `docs/standards/definition-of-done.md`. **Do not check a box you have not verified.**

### Architecture

- [ ] Dependency rule holds; `domain/` and `application/` import no platform or adapter
- [ ] Platform access goes through a port
- [ ] No platform check outside `composition-root.ts`
- [ ] New ports have a documented contract and a contract suite
- [ ] Matches accepted ADRs, or supersedes one here

### Code

- [ ] Names follow the standards and the glossary; all English, no mixing
- [ ] No duplicated markup, styles, or logic — the second occurrence was extracted
- [ ] No `any`, no `!` outside tests, no disabled lint rules
- [ ] Comments explain why, not what
- [ ] No commented-out code, no `console.log`

### Styling

- [ ] No hardcoded design values; tier 2 tokens only
- [ ] Mobile-first; no `max-width` media query
- [ ] Works at 320 px; correct in light and dark themes

### Accessibility

- [ ] Semantic elements; keyboard reachable; visible focus
- [ ] Colour is not the only carrier of meaning
- [ ] Contrast meets WCAG 2.1 AA

### Tests

- [ ] New behaviour is tested
- [ ] A bug fix includes the test that would have caught it
- [ ] Contract suites pass against every adapter
- [ ] All tests pass in CI

### Security

- [ ] Untrusted input passes through sanitisation
- [ ] No new dependency without an ADR
- [ ] Hostile-input corpus extended if a new vector became reachable

### Documentation

- [ ] Affected docs updated in this pull request
- [ ] New decisions recorded as ADRs
- [ ] New concepts added to the glossary

### Scope

- [ ] Everything here belongs to the stated issue
- [ ] Nothing belongs to a later phase
