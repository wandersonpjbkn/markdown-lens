# Phase 5 — Reading features

- **Status:** Not started · **Blocked by:** Phase 4
- **Goal:** the features that make it pleasant rather than merely functional.
- **Size:** L

## Why this phase exists

By the end of Phase 4 the product works. This phase is about whether someone chooses it over the tool they already have. Every item is independently shippable — the phase is a menu, not a monolith, and it can close early with items deferred if they stop earning their place.

## In scope

Each item is a separate spec and a separate pull request.

| Feature                   | Notes                                                                                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In-document search        | Highlight matches, jump between them, count results. Works in preview and source.                                                                                                              |
| Document outline          | Built from the heading tree the pipeline already produces. Navigable, tracks scroll position.                                                                                                  |
| Reading themes            | Light, dark, sepia, high contrast. **Token bindings only** — if a component needs changing, [ADR-0005](../architecture/decisions/ADR-0005-styling-strategy.md) failed and that is the finding. |
| Typography controls       | Font family, size, line height, measure. Persisted through `PreferencesPort`.                                                                                                                  |
| Export to HTML            | Self-contained single file, styles inlined.                                                                                                                                                    |
| Export to PDF             | Platform-dependent quality; **whether the chosen shell can do this acceptably is an open question inherited from the ADR-0001 spike.**                                                         |
| Math                      | KaTeX, entering through a pipeline plugin slot.                                                                                                                                                |
| Diagrams                  | Mermaid, same mechanism. Renders untrusted input — re-read [`security.md`](../standards/security.md) before starting.                                                                          |
| Front matter display      | Parsed in Phase 1, shown here as structured metadata.                                                                                                                                          |
| Print stylesheet          | Page breaks that respect headings and avoid splitting code blocks.                                                                                                                             |
| Keyboard-first navigation | Every feature reachable without a pointer; a discoverable shortcut reference.                                                                                                                  |
| Accessibility pass        | WCAG 2.1 AA across the whole application.                                                                                                                                                      |

## The architectural test

**Math, diagrams, and heading anchors must all enter through pipeline plugin slots, with zero modification to the renderer.** [ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md) claims the Open/Closed Principle holds here. This phase is where that claim is tested. If the renderer has to change, the ADR was wrong, and saying so is more valuable than the feature.

## Out of scope

Multi-document sessions, tabs, a file tree, plugins authored by users, and cloud sync.

## Exit criteria

- [ ] Every pipeline extension entered through a plugin slot; the renderer is unmodified.
- [ ] Themes required no component style changes.
- [ ] Keyboard navigation reaches every feature.
- [ ] WCAG 2.1 AA audit passes.
- [ ] Mermaid and KaTeX inputs are covered by the hostile-input corpus.
- [ ] Any deferred item is written into the roadmap rather than dropped.

## Risks

| Risk                                     | Mitigation                                                                                               |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Mermaid and KaTeX are large dependencies | Lazy-load both; a document without a diagram must not download the diagram renderer                      |
| Mermaid renders untrusted input to SVG   | Treat as hostile; extend the corpus before enabling the feature                                          |
| PDF export quality depends on the shell  | Inherited from the ADR-0001 spike; if unacceptable, evaluate a dedicated renderer as a separate ADR      |
| The phase never ends                     | Items are independently shippable; the phase closes when the remaining items stop being worth the effort |

## Retrospective

_Written when the phase closes._
