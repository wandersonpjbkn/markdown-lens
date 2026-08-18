---
name: spec-writer
description: Write a feature specification for markdown-lens before implementation. Use when a user-facing feature is planned, when acceptance criteria need defining, or when an issue is too vague to implement.
---

# Writing a spec

A spec describes **what the user experiences**, not how it is built. If you cannot write the problem without naming a solution, you do not yet understand the problem.

## When to write one

Required for any user-facing feature. Not required for refactors, dependency updates, or bug fixes that restore already-specified behaviour.

## Process

### 1. Locate it

Which phase in [`ROADMAP.md`](../../../ROADMAP.md)? If it belongs to a later phase, **stop** — write it into that phase's document and move on. If it belongs to no phase, the roadmap needs updating first, and that is a separate conversation.

### 2. Take the next number

`SPEC-XXX-kebab-title.md` in `docs/specs/`. Sequential, never reused.

### 3. Write the problem first, and only the problem

From the user's side. What can they not do? Why does it matter? A problem statement containing a solution has skipped the only step that could have found a better one.

### 4. Enumerate states — all of them

The section people skip, and where the bugs live:

- Empty, loading, success, error.
- Partial and degraded — [ADR-0006](../../../docs/architecture/decisions/ADR-0006-web-file-access-degradation.md) means capability varies by platform, so "degraded" is a real state here, not a hypothetical.
- Every error variant, with what the user is told and what they can do next.

### 5. Enumerate edge cases

For a Markdown viewer, always consider: the empty document, the enormous document, the malformed document, the non-UTF-8 document, the file deleted while open, the file changed by another program, the file that is not really Markdown.

### 6. Write testable acceptance criteria

`Given <context>, when <action>, then <observable outcome>.`

**If a criterion cannot become a test, it is not a criterion.** "The interface feels responsive" is a hope. "Preview updates within 100 ms of a keystroke on a 200 KB document" is a criterion.

### 7. Declare what is out of scope

And name the phase or spec that covers it instead. This section is what keeps a spec from growing while it is being reviewed.

### 8. Record open questions and unverified claims

A spec **may be approved** with open questions. It **may not be implemented** with them. Every open question has an owner and a deadline.

Every number that is a target rather than a measurement says so — see SPEC-001's handling of the 500 ms budget.

## Quality bar

- Could someone implement this without asking you anything not listed as an open question?
- Could a tester write the test suite from the acceptance criteria alone?
- Does every state have defined behaviour, including the ugly ones?
- Is anything in scope that belongs to a later phase?

## Never

- Never specify implementation. "Use a debounce" belongs in the pull request; "the preview updates within 100 ms" belongs here.
- Never leave a state undefined and hope it does not occur.
- Never write a criterion that cannot fail.
