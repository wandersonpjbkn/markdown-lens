# ADR-0006: Web file access and its degradation path

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.

## Context

The web build is a first-class target: it ships in Phase 1 and is the only target until Phase 3. It needs to open local `.md` files and, from Phase 2, save changes back.

The File System Access API (`showOpenFilePicker`, `showSaveFilePicker`, `FileSystemFileHandle`) is the only browser API that permits writing back to the file the user opened. Its support is narrow:

| Browser                                  | Support              |
| ---------------------------------------- | -------------------- |
| Chrome desktop                           | Yes, 105+            |
| Edge desktop                             | Yes, 105+            |
| Firefox                                  | **No**, all versions |
| Safari desktop                           | **No**, all versions |
| Safari iOS                               | **No**               |
| Chrome Android and other mobile browsers | **No**               |

Global usage is roughly **26.89%** ([caniuse](https://caniuse.com/native-filesystem-api)). MDN marks the API as experimental and not Baseline. Mozilla's stated position on the write-access portion is that it is harmful, so support is not merely absent but unlikely in the near term.

Two of the three target desktop platforms ship a non-supporting browser as default: Firefox on Ubuntu, Safari on macOS. Building the web target on the assumption that this API exists would leave those users with a broken application.

## Decision

**`WebFileSystemAdapter` will detect capability at construction and expose a declared capability level. The application adapts its affordances to that level rather than failing or silently degrading.**

Three levels:

| Level         | Condition                                    | Open                           | Save                                            |
| ------------- | -------------------------------------------- | ------------------------------ | ----------------------------------------------- |
| `full`        | File System Access API available             | Native picker; handle retained | Writes back to the original file                |
| `readOnly`    | `<input type="file">` and drag-and-drop only | File picker or drop            | Download a copy; the original is never modified |
| `unsupported` | Neither available                            | Paste or URL only              | Copy to clipboard                               |

Rules:

1. **Capability is detected once, at adapter construction**, and exposed as data. No feature detection scattered through use cases.
2. **The UI reflects the level honestly.** At `readOnly`, the control reads _Download a copy_ — never _Save_, greyed out with no explanation.
3. **The application never silently loses an edit.** At `readOnly`, leaving with unsaved changes prompts, and the prompt says what will actually happen.
4. **Read-only viewing works everywhere.** Rendering a dropped or pasted document has no API dependency and must work in every browser, including mobile.

## Rationale

- The reading experience — the product's primary purpose — has no dependency on this API. Only write-back does. Degrading write-back while preserving reading keeps the product whole for roughly three-quarters of browser usage.
- Declaring capability as data rather than branching at call sites keeps [ADR-0004](ADR-0004-ports-and-adapters.md)'s boundary intact: the use case asks the port what it can do; it does not ask the browser.
- Honest affordances are a correctness matter, not a courtesy. A user who believes a save succeeded and finds it did not has lost work, and lost trust.

## Alternatives considered

### Require the File System Access API; show an unsupported-browser notice otherwise

- **Pros:** one code path; simplest implementation.
- **Cons:** excludes Firefox and Safari users entirely, on platforms this project explicitly targets, for a document _viewer_ that does not need the API to view.
- **Why rejected:** disproportionate. The dependency is on the least essential feature.

### Always use download-on-save, even where the API exists

- **Pros:** one code path; identical behaviour everywhere.
- **Cons:** discards the genuinely better experience where it is available; makes the Phase 2 edit mode tedious on the most common browsers.
- **Why rejected:** trades real capability for uniformity that users do not benefit from.

### Origin Private File System with import/export

- **Pros:** works in every modern browser; persistent storage.
- **Cons:** files live in an opaque browser-managed store, not where the user put them. This violates the vision's third principle: _the file on disk is the truth_.
- **Why rejected:** contradicts a stated product principle.

### A server-side component holding files

- **Pros:** uniform behaviour; shareable URLs.
- **Cons:** introduces accounts, storage, privacy obligations, and hosting cost — all listed as non-goals.
- **Why rejected:** a different product.

## Consequences

### Positive

- The web build is usable in every browser for reading, which is the primary use case.
- Capability degradation is explicit, typed, and testable.
- Any future improvement in browser support raises the level with no application changes.

### Negative

- Three paths to design, implement, and test in the UI.
- Users on the same document in different browsers get different affordances, which needs clear in-product explanation.

### Neutral

- The native adapters added in Phase 3 always report `full`, so the levels collapse to a single case on desktop.

## Compliance

- `WebFileSystemAdapter` exposes `readonly capability: FileSystemCapability` and the value is set in the constructor.
- The contract suite runs the adapter at each simulated level.
- Review rejects any `if ('showOpenFilePicker' in window)` outside the adapter.
- An end-to-end test asserts that at `readOnly` no control is labelled _Save_.

## Unverified claims

The support table and usage figure are quoted from caniuse as of 2026-08-18 and will drift. **They must be re-checked before Phase 1 implementation begins**, not assumed from this record.

## Revisit when

Firefox or Safari ships the File System Access API, or the global usage figure passes roughly 80%.
