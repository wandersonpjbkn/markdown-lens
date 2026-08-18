# SPEC-XXX: <feature name>

- **Status:** Draft | Approved | Implemented | Superseded
- **Phase:** <roadmap phase>
- **Issue:** #<number>
- **Author:** <name>
- **Date:** YYYY-MM-DD

## Problem

What the user cannot do today, and why that matters. Written from the user's side, not the implementation's. If you cannot describe the problem without naming a solution, you do not yet understand it.

## Users and scenarios

Who hits this, and in what situation. Concrete scenarios beat personas.

## Proposed behaviour

What the user sees and does. Interaction, states, transitions. Diagrams and mock-ups belong here.

### States

Every state, including the ones nobody demos: empty, loading, error, partial, offline, degraded capability.

### Edge cases

The document with 10,000 lines. The file deleted while open. The unreadable file. The one that is not really Markdown. Name them; do not discover them in production.

## Acceptance criteria

Testable statements. If a criterion cannot be turned into a test, it is not a criterion — it is a hope.

- [ ] Given <context>, when <action>, then <observable outcome>.
- [ ] ...

## Out of scope

What this spec deliberately does not cover, and which phase or spec covers it instead.

## Technical notes

Constraints the implementation must respect: ports touched, performance budget implications, accessibility requirements, security considerations. Not a design document — the design belongs in the pull request or an ADR.

## Open questions

Unresolved items, each with who decides and by when. **A spec may be approved with open questions; it may not be implemented with them.**

## Unverified claims

Anything assumed rather than confirmed, and how to confirm it. `None` if fully grounded.
