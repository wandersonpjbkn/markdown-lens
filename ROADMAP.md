# Roadmap

Six phases. Each one ends in something demonstrable, and each has exit criteria that are checked before the next begins. A phase is not "mostly done" — it is done or it is current.

Phases are deliberately not dated. They are sequenced, and each has a size estimate in relative terms. Dates on a side project are fiction with a deadline attached.

```
Phase 1  Core preview            web build, read a file, render it
Phase 2  Editing and split view  edit source, side by side, scroll sync
Phase 3  Native shell            ADR-0001 spike, then the desktop app
Phase 4  Default handler         OS file association, .md opens here
Phase 5  Reading features        search, outline, themes, export, math, diagrams
Phase 6  Distribution            signed installers, auto-update, release process
```

---

## Phase 1 — Core preview

**Goal:** a deployed web page that renders a Markdown file, correctly and safely.

**Size:** M · **Detail:** [`docs/phases/phase-1-core-preview.md`](docs/phases/phase-1-core-preview.md)

Scope: project scaffolding with the layer structure and lint rules from [ADR-0004](docs/architecture/decisions/ADR-0004-ports-and-adapters.md); the Markdown pipeline of [ADR-0003](docs/architecture/decisions/ADR-0003-markdown-pipeline.md) including sanitisation; `FileSystemPort` with in-memory and web adapters; open by picker, drag-and-drop, and paste; light and dark themes following the system preference; CI with lint, type check, tests, and deployment.

**Exit criteria**

- [ ] A `.md` file opened in the deployed web build renders with GFM support.
- [ ] The hostile-input fixture corpus produces no executable content.
- [ ] `FileSystemPort` contract suite passes against both adapters.
- [ ] Dependency-rule lint passes; `domain/` imports nothing platform-shaped.
- [ ] The uncertainty-marker CI check ([CLAUDE.md §7](CLAUDE.md#7-the-uncertainty-protocol)) is wired and failing correctly on a test branch.
- [ ] Deployed and reachable at a public URL.

**Explicitly not in Phase 1:** editing, split view, search, outline, export, native anything.

---

## Phase 2 — Editing and split view

**Goal:** edit the source and watch the preview keep up.

**Size:** M · **Detail:** [`docs/phases/phase-2-editing-split-view.md`](docs/phases/phase-2-editing-split-view.md)

Scope: CodeMirror 6 editor with Markdown syntax support; three view modes (preview, source, split) with a keyboard shortcut between them; bidirectional scroll synchronisation; dirty-state tracking and an unsaved-changes guard; save at whichever capability level [ADR-0006](docs/architecture/decisions/ADR-0006-web-file-access-degradation.md) reports; a performance budget enforced in CI.

**Exit criteria**

- [ ] Editing updates the preview without a visible stall on a 200 KB document.
- [ ] Scroll sync holds within one viewport across variable-height content, including images and code blocks.
- [ ] Switching modes preserves reading position and cursor.
- [ ] Save behaves correctly and is labelled honestly at all three capability levels.
- [ ] Closing with unsaved changes prompts, and the prompt states what will actually happen.
- [ ] The performance budget is enforced in CI, not measured by hand.

---

## Phase 3 — Native shell

**Goal:** a desktop application, on a shell chosen by measurement.

**Size:** L · **Detail:** [`docs/phases/phase-3-native-shell.md`](docs/phases/phase-3-native-shell.md)

**This phase begins with the [ADR-0001](docs/architecture/decisions/ADR-0001-runtime-shell.md) spike. Implementation does not start until the spike concludes and its ADR is written.**

Scope: the five-day comparative spike; native adapters for every port; native window chrome and application menu; recent-documents list; the build matrix for Linux, Windows, and macOS.

**Exit criteria**

- [ ] The spike is complete, measured on all three operating systems, and written up in `docs/spikes/`.
- [ ] A new ADR records the choice and supersedes ADR-0001.
- [ ] The application builds and runs on Ubuntu, Windows, and macOS.
- [ ] Every port has a native adapter passing the contract suite.
- [ ] `domain/`, `application/`, and `ui/` are unchanged by this phase, save for new injection wiring. **This is the phase that proves the architecture; if these layers had to change, that is a finding worth recording.**
- [ ] Cold-start measurements recorded against the budget on all three platforms.

---

## Phase 4 — Default handler

**Goal:** double-click a `.md` file, and it opens here, rendered.

**Size:** M · **Detail:** [`docs/phases/phase-4-default-handler.md`](docs/phases/phase-4-default-handler.md)

Scope: file-association registration per platform; launch-argument handling for a cold start; single-instance behaviour and routing a second file to a running instance; a first-run flow offering to become the default handler; clean deregistration on uninstall.

**Exit criteria**

- [ ] After install, `.md` files show the application's icon and open in preview on all three operating systems.
- [ ] Opening a second file while running does not spawn a second process.
- [ ] Uninstall removes the association and does not leave `.md` files orphaned.
- [ ] The matrix — fresh install, upgrade, uninstall, second instance — passes on all three operating systems.

---

## Phase 5 — Reading features

**Goal:** the features that make it pleasant rather than merely functional.

**Size:** L · **Detail:** [`docs/phases/phase-5-reading-features.md`](docs/phases/phase-5-reading-features.md)

Scope, each item independently shippable: in-document search with highlight; a navigable outline from the heading structure; reading themes and typography controls; export to HTML and PDF; math via KaTeX; diagrams via Mermaid; front matter display; a print stylesheet; keyboard-first navigation; accessibility pass to WCAG 2.1 AA.

**Exit criteria**

- [ ] Every extension enters through a pipeline plugin slot; the renderer is unmodified. _(This is the Open/Closed Principle being tested rather than asserted.)_
- [ ] Themes are token bindings only; no component required a style change.
- [ ] Keyboard navigation reaches every feature.
- [ ] Accessibility audit passes at WCAG 2.1 AA.

---

## Phase 6 — Distribution

**Goal:** other people can install it, and keep it current, without trusting a stranger's binary.

**Size:** M · **Detail:** [`docs/phases/phase-6-distribution.md`](docs/phases/phase-6-distribution.md)

Scope: code signing and notarisation per platform; `.deb`, `.AppImage`, `.msi`/`.exe`, `.dmg`; a signed auto-update channel; release automation from a tag; changelog generation; a project website built with the tool itself.

**Exit criteria**

- [ ] Installers are signed and install without security warnings on all three platforms.
- [ ] Auto-update verifies signatures and rolls back cleanly on failure.
- [ ] Tagging a release produces every artefact with no manual step.
- [ ] The documentation site is rendered by markdown-lens itself.

---

## Cross-cutting budgets

Tracked from the phase in which they become measurable, and enforced in CI thereafter.

| Budget                                             | Target                    | Enforced from                   |
| -------------------------------------------------- | ------------------------- | ------------------------------- |
| Cold start to first rendered paint, 50 KB document | < 500 ms                  | Phase 2 (web), Phase 3 (native) |
| Keystroke to preview update, 200 KB document       | < 100 ms                  | Phase 2                         |
| Web bundle, gzipped, initial route                 | < 300 KB                  | Phase 1                         |
| Installed size, desktop                            | Set by the ADR-0001 spike | Phase 3                         |
| Accessibility                                      | WCAG 2.1 AA               | Phase 5                         |

The cold-start and keystroke targets are _goals set now_, before anything is measured. If Phase 2 shows a target is unreachable for a defensible reason, the target is revised in an ADR — not quietly abandoned.

## How a phase opens and closes

**Opens** when the previous phase's exit criteria are all checked, the phase document is reviewed, and its work is broken into issues.

**Closes** when every exit criterion is checked, no unresolved marker from [CLAUDE.md §7](CLAUDE.md#7-the-uncertainty-protocol) remains, the risk register is updated, and a short retrospective is appended to the phase document.

The [`phase-planner`](.claude/skills/phase-planner/SKILL.md) skill drives both.
