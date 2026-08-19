---
name: phase-planner
description: Open or close a roadmap phase for markdown-lens. Use when the previous phase's exit criteria are met, when breaking a phase into issues, or when running a phase retrospective.
---

# Phase planning

A phase is open or closed. There is no "mostly done" — that state is how projects end up with six things at 80%.

---

## Opening a phase

### 1. Verify the previous phase actually closed

Read its document. **Every** exit criterion checked. Not most.

If one is unchecked, the previous phase is not finished, and this is the moment that matters: the discipline is worth nothing if it bends the first time it is inconvenient. Either finish it, or move the item to a later phase **with a written reason in the phase document**. Moving it is allowed; moving it silently is not.

### 2. Re-read the phase document

Scope was written before the previous phase taught you anything. Ask:

- Is the scope still right, given what was learned?
- Did anything land early, or become unnecessary?
- Are the open questions resolved? **Open questions block implementation.**
- Do the risks still apply, and are there new ones for [`risks.md`](../../../docs/governance/risks.md)?

Update the phase document before writing a single issue.

### 3. Resolve the open questions

Every one gets an answer, and answers that set precedent become ADRs. A phase started with unresolved questions produces work that is thrown away when they resolve.

### 4. Write specs

Every user-facing item needs one before implementation ([`spec-writer`](../spec-writer/SKILL.md)).

### 5. Break into issues

- One issue per coherent unit of work — reviewable in one sitting.
- Each references its phase and its spec.
- Dependencies noted explicitly.
- **If an issue cannot be described in a sentence, it is more than one issue.**

### 6. Confirm the budgets

Which of the budgets in [`ROADMAP.md`](../../../ROADMAP.md) become measurable this phase? Set up their CI enforcement **at the start**, not when the phase is nearly over. A budget measured at the end is a budget you discover you missed.

---

## Closing a phase

### 1. Check every exit criterion

Each one, verified. Not assumed from "we did that".

For anything unmet: is it genuinely done, deferred with a reason, or is the phase simply not finished? Write the answer down.

### 2. Check for unresolved markers

```
grep -rn "ASSUMPTION:\|UNVERIFIED:\|IMPROVISED:" src/
```

Every hit is triaged: resolve it, convert it to an issue, or record it in the risk register. **A phase does not close with unresolved markers left silent.**

### 3. Update the risk register

- Close risks that no longer apply, with a note on how they resolved.
- Add risks the phase revealed.
- Re-score anything whose likelihood changed. Phase 3 will change RISK-001's score decisively, one way or the other.

### 4. Write the retrospective

Appended to the phase document. Short and honest:

- What took longer than expected, and why.
- What was easier than expected, and why.
- What we got wrong — a wrong estimate, a wrong ADR, a wrong scope boundary.
- What the next phase should do differently.

**The value of a retrospective is proportional to its honesty.** A retrospective that says everything went well is a phase nobody learned from.

### 5. Update the roadmap

Mark the phase complete. Revise later phases with what was learned — including budgets, if a target proved unreachable for a defensible reason. Revising a budget in an ADR is legitimate; quietly ignoring it is not.

---

## Anti-patterns

| Anti-pattern                                             | Why it hurts                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Starting the next phase while this one has open criteria | Two half-phases, no shipped increment, and no clean point to stop                |
| Silently deferring an exit criterion                     | The criterion existed for a reason; deleting the reason with it loses the lesson |
| Skipping the retrospective because the phase went fine   | The phases that went fine are where the transferable lessons are                 |
| Adding scope mid-phase                                   | That is what the next phase is for; write it down and move on                    |
| A retrospective with no negatives                        | Not honest, and therefore not useful                                             |
