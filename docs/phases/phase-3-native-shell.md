# Phase 3 — Native shell

- **Status:** Not started · **Blocked by:** Phase 2
- **Goal:** a desktop application, on a shell chosen by measurement.
- **Size:** L

## Why this phase exists

The web build cannot be a system default handler, and on Firefox and Safari it cannot write back to the file it opened. A native shell removes both limits. It also, finally, forces [ADR-0001](../architecture/decisions/ADR-0001-runtime-shell.md) to resolve.

## Stage 1 — The spike (mandatory, 5 days, time-boxed)

**No implementation work begins until this concludes.** The criteria, weights, and measurement method are specified in [ADR-0001](../architecture/decisions/ADR-0001-runtime-shell.md); they are fixed before the spike starts so the result cannot be rationalised afterwards.

Deliverables:

1. A minimal shell in **each** framework that opens a `.md` passed as a launch argument and renders it with the Phase 1 core.
2. Measurements on Ubuntu, Windows 11, and macOS: rendering fidelity against a Chromium reference, cold start, installed size, resident memory.
3. A written comparison in `docs/spikes/2026-XX-shell-comparison.md`, including the numbers that contradicted expectations. **Especially those.**
4. **A new ADR**, recording the choice and superseding ADR-0001.

If the result is within 5%, the tie-break in ADR-0001 applies. It is written down precisely so the decision is not made by whoever is more tired.

## Stage 2 — Implementation

- Native adapters for `FileSystemPort`, `DialogPort`, `WindowPort`, `ClipboardPort`, `PreferencesPort`.
- Every adapter passes the existing contract suites — unchanged. If a suite needs changing to accommodate a native adapter, the contract was wrong, and fixing it is a finding worth writing down.
- Native application menu and window chrome.
- Recent documents, backed by `PreferencesPort`.
- File watching for external changes.
- A build matrix producing unsigned artefacts for all three platforms. Signing is Phase 6.

## Out of scope

File association (Phase 4), signing and auto-update (Phase 6), and any new user-facing feature. **This phase adds a shell, not features.**

## Exit criteria

- [ ] The spike is complete and written up.
- [ ] A new ADR supersedes ADR-0001.
- [ ] The application builds and runs on Ubuntu, Windows, and macOS.
- [ ] All native adapters pass the contract suites.
- [ ] `domain/`, `application/`, and `ui/` are unchanged except for injection wiring. **Any change to these layers is recorded as an architecture finding, not silently absorbed** — this criterion is the architecture's own test.
- [ ] Cold start measured against the budget on all three platforms.
- [ ] CI produces artefacts for all three platforms.

## Risks

| Risk                                               | Mitigation                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `RISK-001` — rendering diverges on Linux           | The entire spike exists to measure this before committing                                               |
| The chosen shell needs a capability no port models | Add the port, write the ADR; do not reach around the boundary                                           |
| Platform-specific bugs consume the phase           | Time-box per platform; ship for two and record the third as a known gap rather than blocking everything |

## Open questions

_Most Phase 3 detail cannot be written until the spike concludes. That is expected, and is the cost of the deferral, accepted knowingly in ADR-0001._

## Retrospective

_Written when the phase closes._
