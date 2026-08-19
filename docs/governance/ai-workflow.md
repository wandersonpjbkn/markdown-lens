# Working with AI assistants

[`CLAUDE.md`](../../CLAUDE.md) states the rules. This document explains the _process_ around them: how a task is handed to an assistant, what the assistant must return, and how the result is verified.

The premise: an AI assistant is a fast, capable contributor with no memory and no shame about being confident. The process compensates for exactly those two properties — the repository supplies the memory, and the review supplies the scepticism.

---

## 1. The loop

```
  Frame  ->  Ground  ->  Execute  ->  Report  ->  Verify
```

### Frame — the human writes the task

A task handed to an assistant states four things. A task missing any of them will produce work that has to be thrown away:

1. **The phase** it belongs to (`Phase 2`).
2. **The outcome**, in user-observable terms ("the preview scrolls in step with the editor"), not in implementation terms ("add a scroll listener").
3. **The boundaries** — what must not change.
4. **The acceptance criteria**, testable.

If any of the four is missing, the assistant asks rather than guesses. That is [CLAUDE.md §1.4](../../CLAUDE.md#14-ask-before-assuming-scope), and it is the cheapest step in this entire document.

### Ground — the assistant reads before writing

Mandatory reading, in order: `CLAUDE.md`, the phase document, the relevant ADRs, the relevant standards, the glossary, and the code the change touches.

An assistant that starts editing without reading the ADRs will reinvent a decision that was already made and argued. Reading is not overhead; it is the substitute for memory.

### Execute — smallest coherent change

One concern per branch. The assistant writes the test alongside the code, not after. If the change turns out to need a decision that no ADR covers, the assistant **stops and writes the ADR** — it does not decide silently in code.

### Report — the mandatory summary

Every assistant-produced change comes back with a summary containing these sections. Sections 4 and 5 are the point of the whole exercise:

```markdown
## What changed

## Why this approach

## Assumptions and unverified claims <- every ASSUMPTION / UNVERIFIED / IMPROVISED marker

## What I could not do <- and why

## How to verify <- exact commands, exact expected output
```

An empty "Assumptions" section is a valid answer when the work was fully grounded. An _absent_ section is not.

### Verify — the human checks the claims, not the confidence

The reviewer's job is not to read the diff for style — the linter does that. It is to test the claims:

- Run the verification commands. Do they actually produce the stated output?
- Does each cited API exist and behave as described? Spot-check one.
- Does the change respect the dependency rule ([CLAUDE.md §3.1](../../CLAUDE.md#31-the-dependency-rule))?
- Is every marker from §7 present in the PR body?
- Is anything in the diff outside the stated scope?

---

## 2. Repository skills

`.claude/skills/` contains task-specific instructions the assistant loads on demand. They exist so that recurring work follows the same shape every time, instead of depending on how the request happened to be phrased.

| Skill                                                              | Use it when                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------ |
| [`adr-writer`](../../.claude/skills/adr-writer/SKILL.md)           | A binding technical decision needs recording or superseding  |
| [`spec-writer`](../../.claude/skills/spec-writer/SKILL.md)         | A feature needs a specification before implementation        |
| [`standards-guard`](../../.claude/skills/standards-guard/SKILL.md) | Reviewing a change against `CLAUDE.md` and `docs/standards/` |
| [`phase-planner`](../../.claude/skills/phase-planner/SKILL.md)     | Opening or closing a roadmap phase                           |

---

## 3. Anti-patterns

Observed failure modes, and what to do instead.

| Anti-pattern                                                  | Why it hurts                                                           | Instead                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------ |
| "Build the whole editor"                                      | Produces a large plausible diff nobody can review, mixing three phases | One spec, one phase, one PR                                  |
| Accepting a confident answer about an API                     | Confidence and correctness are unrelated in generated text             | Ask for the source; verify one call                          |
| Letting the assistant fix failing tests by changing the tests | Destroys the only signal you had                                       | The test is right until an ADR says otherwise                |
| Re-explaining context every session                           | The context drifts a little each time, and the code drifts with it     | Put it in the repo; point the assistant at the file          |
| Merging a diff with unexplained additions                     | Scope creep enters as "while I was in there"                           | Anything outside the stated scope gets removed or split out  |
| Skipping the ADR because the choice seemed obvious            | The reasoning is lost; the next contributor re-litigates it            | If it sets precedent, it gets an ADR — even a three-line one |

---

## 4. When the assistant does not know

The correct behaviour, in order of preference:

1. **Find out** — read the source, the official documentation, or write a five-line experiment.
2. **Ask** — a question costs a minute; a wrong assumption costs a debugging session.
3. **Mark it** — proceed with the marker protocol of [CLAUDE.md §7](../../CLAUDE.md#7-the-uncertainty-protocol) and surface it in the report.

What is never acceptable: producing output that reads as certain when it is not. In this repository, "I don't know, here is how we could find out" is a complete and welcome answer.
