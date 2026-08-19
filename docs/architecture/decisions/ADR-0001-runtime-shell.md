# ADR-0001: Desktop runtime shell

- **Status:** **Deferred to Phase 3** — resolved by the spike defined below
- **Date:** 2026-08-18
- **Phase:** 3 (Native shell)
- **Deciders:** Wanderson P. J.
- **Supersedes:** none

## Context

markdown-lens must register as the operating system's default handler for `.md` on Ubuntu, Windows, and macOS, and must also deploy as a web application. That requires a native shell wrapping a web core.

Three candidates were considered. A browser-only approach was eliminated immediately: the File System Access API sits at roughly **26.89% global usage**, supported in Chrome and Edge 105+ on desktop only, with no support in Firefox, Safari, or any mobile browser ([caniuse](https://caniuse.com/native-filesystem-api)). Two of the three target platforms have a non-Chromium default browser, so a browser-only build cannot be the primary path. It remains a valid _secondary_ target — see [ADR-0006](ADR-0006-web-file-access-degradation.md).

That leaves **Tauri** and **Electron**. The trade-off between them is genuinely close, and it turns on a question that cannot be answered from documentation:

> Does WebKitGTK — the web engine Tauri uses on Linux — render this project's Markdown output acceptably close to Chromium, including code blocks, fonts, and print-to-PDF?

If yes, Tauri is clearly better: a fraction of the size and memory for an application whose entire value proposition is opening fast. If no, that divergence attacks the product's fifth principle (_the same core everywhere_) and Electron's embedded Chromium is worth its weight.

Deciding now would mean deciding on vibes. The architecture ([ADR-0004](ADR-0004-ports-and-adapters.md)) is specifically built so that this decision is cheap to make late: the shell is reached only through ports, so Phases 1 and 2 are entirely unaffected by the outcome.

### What is known

|                       | Tauri v2                                                                                                                            | Electron                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Current version       | 2.11.5 (2026-07-01) — [releases](https://v2.tauri.app/release/)                                                                     | see project releases                                                           |
| Web engine            | System WebView: WebView2 (Windows), WKWebView (macOS), WebKitGTK (Linux)                                                            | Embedded Chromium, identical on all platforms                                  |
| File association      | `bundle.fileAssociations` in config + [`deep-link` plugin](https://v2.tauri.app/plugin/deep-linking/) for already-running instances | `electron-builder` `fileAssociations` + `open-file` / `second-instance` events |
| Backend language      | Rust                                                                                                                                | Node.js                                                                        |
| Rendering consistency | Divergent by construction                                                                                                           | Identical by construction                                                      |
| Cross-compilation     | Requires a per-OS runner matrix                                                                                                     | Requires a per-OS runner matrix for signed artefacts                           |

### What is not known, and must be measured

Bundle size and memory figures circulate widely for both frameworks, but the numbers that matter are _this application's_, on _these_ target systems, not general claims. They are therefore treated as unknown until the spike measures them.

## Decision

**We will defer the choice of desktop shell to Phase 3, and resolve it with a time-boxed comparative spike rather than by preference.**

Until then:

1. No code in `domain/`, `application/`, or `ui/` may import from any shell SDK.
2. All platform access goes through ports ([ADR-0004](ADR-0004-ports-and-adapters.md)).
3. Phases 1 and 2 target the web build only.

### The spike, precisely

- **Time box:** 5 working days.
- **Deliverable:** a minimal shell in _each_ framework that opens a `.md` file passed as a launch argument and renders it with the Phase 1 core, plus a written comparison committed to `docs/spikes/`.
- **Measured on:** Ubuntu (current LTS), Windows 11, macOS (current release).

**Decision criteria, weighted:**

| Criterion                                 | Weight | How it is measured                                                                                                                |
| ----------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Rendering fidelity vs. Chromium reference | 35%    | Screenshot diff of a 12-document fixture corpus across all three OSes; visual regression threshold agreed before the spike starts |
| Cold start to first rendered paint        | 25%    | Median of 20 runs per OS on the same fixture; budget defined in [`ROADMAP.md`](../../../ROADMAP.md)                               |
| Installed size and resident memory        | 20%    | Installer size and RSS after opening a 500 KB document                                                                            |
| File association reliability              | 15%    | Manual matrix: fresh install, upgrade, uninstall, and second-instance behaviour on all three OSes                                 |
| Build and maintenance cost                | 5%     | CI wall-clock time; number of distinct toolchains a contributor must install                                                      |

**Tie-break:** if the weighted result is within 5%, choose Tauri, on the grounds that the smaller footprint is closer to the product's stated purpose.

The spike result becomes a new ADR, which supersedes this record. (The number is assigned when it is written; 0007 was taken by an unrelated Phase 1 decision.)

## Alternatives considered

### Choose Tauri now

- **Pros:** unblocks Phase 3 planning; matches the product's lightweight intent; smaller artefacts.
- **Cons:** commits to WebKitGTK on Linux without evidence, against the project's own no-guessing rule.
- **Why rejected:** the rendering-fidelity risk (`RISK-001`) is the single largest technical risk in the project and is exactly the kind of thing that must be measured rather than assumed.

### Choose Electron now

- **Pros:** eliminates `RISK-001` outright; simplest packaging story; no Rust toolchain.
- **Cons:** a 100 MB-class installer for a Markdown reader undercuts the product's premise; higher resident memory; ongoing Chromium security-patch cadence.
- **Why rejected:** premature in the opposite direction — it pays a permanent cost to avoid a risk that may not materialise.

### Browser-only, no native shell

- **Pros:** one build, instant deployment, no installers.
- **Cons:** cannot satisfy the core requirement of being an OS default handler; File System Access API unavailable in Firefox and Safari.
- **Why rejected:** fails the primary requirement. Retained as a secondary target ([ADR-0006](ADR-0006-web-file-access-degradation.md)).

### Progressive Web App with the File Handling API

- **Pros:** no installer, closest thing to a default handler without a native shell.
- **Cons:** Chromium-only, requires the PWA to be installed, and integration with Linux desktop environments is unreliable.
- **Why rejected:** does not cover Firefox on Ubuntu or Safari on macOS. May be added later as a convenience, not as the primary path.

## Consequences

### Positive

- The largest technical risk is decided with data instead of preference.
- Phases 1 and 2 ship real, useful software (the web build) before the question is even asked.
- The ports boundary is validated by two real adapters rather than one plus a hypothesis.

### Negative

- The architecture pays indirection cost from day one, before its benefit is realised. Acknowledged openly in [`ports-and-adapters.md` §8](../ports-and-adapters.md#8-known-tension-recorded-honestly).
- Five days of Phase 3 go to a spike rather than to features.
- Some Phase 3 planning cannot be detailed until the spike concludes.

### Neutral

- Contributors need no Rust toolchain during Phases 1 and 2.

## Compliance

- A lint rule (`no-restricted-imports`) blocks any import matching `@tauri-apps/*` or `electron` outside `src/adapters/native/` and `src/composition-root.ts`. Added in Phase 1.
- Code review rejects any `if (isTauri)`-style branch outside the composition root.

## Unverified claims

- Comparative bundle size, memory footprint, and cold-start figures for both frameworks. **Deliberately excluded from this ADR** rather than quoted from secondary sources; the spike measures them. This is the point of the deferral.
- Whether WebKitGTK's print-to-PDF output is acceptable for the Phase 5 export feature. Measured in the same spike.

## Revisit when

The Phase 3 spike concludes. If it is not run before Phase 3 implementation begins, Phase 3 does not begin.
