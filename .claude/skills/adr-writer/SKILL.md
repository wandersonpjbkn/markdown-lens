---
name: adr-writer
description: Write or supersede an architecture decision record for markdown-lens. Use when a change picks a library, defines a boundary, sets a pattern others will copy, alters build or distribution, or trades off performance, security, or accessibility.
---

# Writing an ADR

An ADR records a decision that binds future work. **The reasoning is the valuable part** — the decision itself is one sentence, and without the reasoning nobody can tell whether it still holds.

## When an ADR is required

- A runtime dependency is added, removed, or replaced.
- A port is defined or altered.
- A pattern is introduced that other code will copy.
- The build, packaging, or distribution model changes.
- Performance, security, or accessibility is traded off in a way a future reader would question.

Not required for formatting fixes, copy edits, or additive tests.

## Process

### 1. Check for an existing decision

Read [`docs/architecture/decisions/README.md`](../../../docs/architecture/decisions/README.md). If an ADR already covers this, you are **superseding**, not writing fresh — say so, and update the old record's status line.

### 2. Take the next number

Sequential, never reused, even for an abandoned draft. Filename: `ADR-XXXX-kebab-title.md`.

### 3. Gather facts before writing

This is where an ADR is won or lost. **Every factual claim needs a source.**

- Verify version numbers, browser support, and API behaviour against primary sources. Do not quote from memory.
- If a number matters to the decision and cannot be verified, **do not quote it** — say it must be measured and define how. ADR-0001 is the worked example: it deliberately refuses to quote bundle sizes and specifies a spike instead.
- Prefer official documentation and caniuse over blog posts.

### 4. Write it

Copy [`TEMPLATE.md`](../../../docs/architecture/decisions/TEMPLATE.md). Notes on the sections that go wrong most often:

**Context** — the forces, not the answer. A reader should feel the tension before reaching the decision. Include what is _not_ known.

**Decision** — one or two sentences, active voice. "We will…" If it needs a paragraph, it is more than one decision.

**Alternatives considered** — **mandatory, minimum two.** Each with pros, cons, and _why rejected_. An ADR with no rejected alternatives records a preference. Steelman each one: if the rejected option has no real pros, you have not understood it, and your reader will notice.

**Consequences** — including the negative ones. An ADR listing only benefits is marketing. The negative section is what a future reader trusts you for.

**Compliance** — how a reviewer mechanically checks this is respected. A lint rule beats a review checklist item; a test beats both.

**Unverified claims** — every estimate, with how to resolve it. `None` if fully grounded.

**Revisit when** — a concrete trigger, not "periodically".

### 5. Update the index

Add the row to `README.md`, and set the superseded ADR's status if applicable.

## Quality bar

- Could someone who disagrees read this and understand why they lost?
- Could someone in two years tell whether the reasoning still applies?
- Is every factual claim sourced or explicitly marked unverified?
- Are the alternatives argued honestly, or knocked down?

## Never

- Never edit the reasoning of an accepted ADR. Supersede it.
- Never write an ADR after the fact to justify a decision already merged — write it first, or say plainly in the record that it is retrospective.
- Never state a version number, benchmark, or support figure you have not checked.
