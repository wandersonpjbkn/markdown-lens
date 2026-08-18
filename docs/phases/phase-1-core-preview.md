# Phase 1 — Core preview

- **Status:** Not started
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

## Exit criteria

- [ ] A `.md` file opened in the deployed web build renders with full GFM support.
- [ ] The hostile-input corpus produces no executable content, verified by test.
- [ ] The `FileSystemPort` contract suite passes against both adapters.
- [ ] The dependency-rule lint passes and has been verified to fail on a deliberate violation.
- [ ] The uncertainty-marker CI check is wired and demonstrated to fail correctly.
- [ ] Light and dark themes work; no component contains a hardcoded design value.
- [ ] Usable at 320 px width.
- [ ] The gzipped bundle is under 300 KB.
- [ ] Deployed and publicly reachable.

## Risks

| Risk | Mitigation |
|---|---|
| The sanitisation schema strips legitimate formatting | The fixture corpus includes documents that *must* survive intact, not only ones that must be neutralised |
| The layer structure is set up but not enforced | Lint rules land with the scaffolding, before there is any code to violate them |
| Bundle budget blown by syntax highlighting | Curate the language set from the start; measure in CI from the first merge |

## Open questions

- Which syntax-highlighting language set ships by default? Resolve with a spec before the pipeline work begins.
- Does the fixture corpus live in the repository, or is a public conformance suite used? Decide before writing snapshot tests, since it affects their shape.

## Retrospective

*Written when the phase closes.*
