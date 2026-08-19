# Phase 1 — Core preview

- **Status:** Implemented — one exit criterion blocked on repository creation
- **Goal:** a deployed web page that renders a Markdown file, correctly and safely.
- **Size:** M

## Why this phase exists

Everything downstream depends on the rendering pipeline being correct and the layer boundaries being real. Starting anywhere else means building on an unverified foundation. This phase deliberately ships something small and complete rather than something large and partial.

## In scope

### 1. Scaffolding

- Vite + Vue 3 + TypeScript in strict mode ([ADR-0002](../architecture/decisions/ADR-0002-frontend-stack.md)).
- The directory structure from [`architecture/overview.md`](../architecture/overview.md).
- ESLint, Prettier, Stylelint, with the dependency-rule restrictions of [ADR-0004](../architecture/decisions/ADR-0004-ports-and-adapters.md) configured on day one.
- Vitest, with the port contract-suite harness in place.

### 2. Rendering pipeline

- The composition from [ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md), as a pure function in `domain/rendering/`.
- **Pin and verify every package version at this point.** Do not carry versions forward from a document; check each against its own documentation.
- A fixture corpus: a well-formed document, a document with every GFM feature, a large document, a document with front matter, and a hostile-input set.
- Snapshot tests over the corpus, so any future rendering change appears as an explicit diff.

### 3. Ports and adapters

- `FileSystemPort` with its documented contract.
- `InMemoryFileSystemAdapter` — written first; a bad contract is cheapest to discover here.
- `WebFileSystemAdapter` with the capability detection of [ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md). Phase 1 needs only the read path.
- The contract suite, running against both.
- `composition-root.ts` with typed injection keys.

### 4. User interface

- Three ways in: file picker, drag-and-drop, paste.
- Preview layout with `.markdown-body` typography.
- Token system and light/dark themes following `prefers-color-scheme` ([ADR-0005](../architecture/decisions/ADR-0005-styling-strategy.md)).
- Empty state, loading state, and an error state that names what went wrong.
- Responsive from 320 px upward, mobile-first.

### 5. Continuous integration

- Lint, type check, unit tests, build — on every pull request.
- Bundle-size check against the 300 KB gzipped budget.
- **The uncertainty-marker check:** the build fails when a diff introduces an `ASSUMPTION`, `UNVERIFIED`, or `IMPROVISED` marker without a matching entry in the pull request body. Verify it fails correctly on a deliberate test branch — an enforcement mechanism nobody has seen fail is not known to work.
- Deploy to static hosting on merge to the main branch.

## Out of scope

Editing, split view, search, outline, export, themes beyond light and dark, math, diagrams, file watching, and anything native. Each belongs to a named later phase.

## Verification evidence

Recorded because a claim without evidence is a claim.

### The uncertainty-marker check was demonstrated to fail

Three cases run against `scripts/check-markers.mjs` on 2026-08-18:

| Case | Setup | Exit code | Expected |
|---|---|---:|---:|
| Markers in the diff, absent from the pull request body | `docs/measurements/render-performance.md` markers, PR body says "None" | 1 | 1 |
| Same markers, reported in the body | same markers, paraphrased under the required heading | 0 | 0 |
| No markers in the diff | empty diff range | 0 | 0 |

The first run of case 2 **failed incorrectly**: the matcher compared raw string prefixes, and markers written inside prose carry backticks that never appear in a paraphrased pull request body. The matcher was rewritten to compare significant words rather than characters. This is the reason the criterion says *demonstrated to fail correctly* rather than *wired up* — the mechanism was wrong until it was watched.

### Sanitisation was verified in both directions

The `hostile` corpus (20 vectors) is neutralised and the `preserve` corpus survives, asserted by `tests/domain/security.test.ts` on every run. Two defects were found this way and fixed:

1. Raw HTML never reached the sanitiser at all, so legitimate `<details>`, `<kbd>`, `<sub>`, and `<br>` were dropped silently — [ADR-0007](../architecture/decisions/ADR-0007-raw-html-in-markdown.md).
2. The text content of `<style>` leaked into the rendered body as visible text. Fixed by adding `strip` to the schema.

### The responsive criterion was measured, not inspected

`npm run verify:viewport` drives Chromium at five viewport and colour-scheme combinations and reports `scrollWidth` against `clientWidth`:

| Viewport | State | `scrollWidth` | Overflow | Console errors |
|---|---|---:|:-:|---:|
| 1280 px light | empty | 1280 | no | 0 |
| 320 px light | empty | 320 | no | 0 |
| 1280 px light | rendered | 1280 | no | 0 |
| 1280 px dark | rendered | 1280 | no | 0 |
| 320 px light | rendered | 320 | no | 0 |

### The dependency rule caught a real violation

The first draft placed `injection-keys.ts` in `domain/ports/`, importing `InjectionKey` from Vue. The lint rule rejected it. The file moved to `ui/` rather than the rule being weakened — which is the outcome the rule exists to produce.

## Exit criteria

- [x] A `.md` file renders with full GFM support. *(Deployment pending — see below.)*
- [x] The hostile-input corpus produces no executable content, verified by test.
- [x] The `FileSystemPort` contract suite passes against three configurations: in-memory `full`, in-memory `readOnly`, and web `readOnly`.
- [x] The dependency-rule lint passes, and was verified by catching an actual violation rather than a contrived one.
- [x] The uncertainty-marker CI check is wired and demonstrated to fail correctly. See *Verification evidence*.
- [x] Light and dark themes work; stylelint rejects hardcoded design values and passes clean.
- [x] Usable at 320 px, verified in Chromium: `scrollWidth` equals `clientWidth` at 320 px in both the empty and rendered states, so there is no horizontal overflow. Run `npm run verify:viewport`.
- [x] Gzipped bundle: **243.3 KB** of the 300 KB budget, enforced in CI.
- [ ] Deployed and publicly reachable. **Blocked**: the GitHub Pages workflow is committed but the repository is not yet created.

## Risks

| Risk                                                 | Mitigation                                                                                               |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| The sanitisation schema strips legitimate formatting | The fixture corpus includes documents that _must_ survive intact, not only ones that must be neutralised |
| The layer structure is set up but not enforced       | Lint rules land with the scaffolding, before there is any code to violate them                           |
| Bundle budget blown by syntax highlighting           | Curate the language set from the start; measure in CI from the first merge                               |

## Open questions

- Which syntax-highlighting language set ships by default? Resolve with a spec before the pipeline work begins.
- Does the fixture corpus live in the repository, or is a public conformance suite used? Decide before writing snapshot tests, since it affects their shape.

## Retrospective

_Written when the phase closes._
