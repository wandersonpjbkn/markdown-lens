# Phase 2 — Editing and split view

- **Status:** Not started · **Blocked by:** Phase 1
- **Goal:** edit the source and watch the preview keep up.
- **Size:** M

## Why this phase exists

Reading is the product, but a reader who spots a typo should not have to open another application. Editing is deliberately secondary — it must not reshape the reading experience to accommodate itself.

## In scope

### Editor

- CodeMirror 6, wrapped as a Vue component behind a narrow interface.
- Markdown syntax highlighting, line numbers off by default, soft wrap on.
- Undo/redo, find and replace within the source.

### View modes

- `preview` (default), `source`, `split`.
- One keyboard shortcut cycles them; each is also directly addressable.
- Split orientation follows the viewport: side-by-side on wide screens, stacked on narrow ones. Mobile-first, so stacked is the base case.

### Scroll synchronisation

The interesting problem of this phase. Line-count ratios fail as soon as content has variable height — an image, a code block, a table. The approach is source-position mapping: `remark` records positions in the syntax tree, so rendered elements carry their originating line, and sync anchors on the nearest mapped element rather than on a ratio.

- Bidirectional, with loop suppression while a programmatic scroll is in flight.
- Must hold within one viewport on a document mixing prose, images, tables, and long code blocks.

### Document session

- Dirty tracking, distinguishing "changed" from "changed back".
- Unsaved-changes guard on close and navigation.
- Save through `FileSystemPort` at whichever capability level is reported ([ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md)).
- External-change detection where the platform supports watching.

### Performance

- Render on a debounce, not per keystroke; tune against the 100 ms budget.
- Incremental rendering if the budget cannot otherwise be met on a 200 KB document. **This is a real possibility, not a formality — measure before choosing.**
- CI enforcement of the budget starts here.

## Out of scope

WYSIWYG editing, toolbar formatting buttons, autocomplete, spell checking, multiple open documents, and any native integration.

## Exit criteria

- [ ] Editing a 200 KB document updates the preview within the 100 ms budget.
- [ ] Scroll sync holds within one viewport across mixed variable-height content.
- [ ] Mode switching preserves reading position and cursor.
- [ ] Save is correct and honestly labelled at all three capability levels.
- [ ] The unsaved-changes prompt states what will actually happen at the current level.
- [ ] The performance budget is enforced in CI.

## Risks

| Risk                                                 | Mitigation                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Scroll sync is subtly wrong in ways tests miss       | A manual test document that deliberately mixes every content height; recorded as a checklist item, not a hope |
| CodeMirror pulls the bundle over budget              | Measure early; lazy-load the editor so preview-only users never download it                                   |
| The debounce feels laggy while satisfying the budget | Budget compliance is necessary, not sufficient — include a subjective check in the exit review                |

## Open questions

- Should split view be resizable in this phase, or is a fixed 50/50 split acceptable until Phase 5?
- Does external-change detection belong here or in Phase 3, where the native adapter makes watching reliable?

## Retrospective

_Written when the phase closes._
