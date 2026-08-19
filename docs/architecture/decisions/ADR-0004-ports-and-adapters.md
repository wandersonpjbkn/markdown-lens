# ADR-0004: Hexagonal architecture with ports and adapters

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.

## Context

markdown-lens targets a browser and a native desktop shell, and the shell is deliberately unchosen until Phase 3 ([ADR-0001](ADR-0001-runtime-shell.md)). Both facts create the same requirement: the application must not know which platform it is running on.

Additionally, platform APIs are the hardest parts of a codebase to test. File pickers, file watchers, and native dialogs cannot be exercised in a unit test without a boundary to substitute at.

## Decision

**We will structure the application hexagonally. Platform capabilities are expressed as narrow interfaces (`ports`) in `domain/ports/`, implemented per platform in `adapters/`, and wired exactly once in `composition-root.ts`.**

Dependencies point inward: `adapters → application → domain`, and `ui → application → domain`. `domain/` imports nothing outside itself.

## Rationale

- **The shell decision must stay cheap to reverse.** Without this boundary, deferring ADR-0001 would be irresponsible; with it, choosing wrongly costs `adapters/native/` — roughly one file per port — rather than the application.
- **Two targets, one codebase.** Web and native differ in adapter selection and in nothing else. There is no second code path to keep in sync, and no `if (platform)` scattered through features.
- **Testability follows for free.** `InMemoryFileSystemAdapter` makes the entire application testable without a browser or a file system.
- **Liskov becomes enforceable.** Contract test suites run against every implementation, so "all adapters behave alike" is a build failure when false, not a hope.
- **Interface Segregation prevents dishonest adapters.** Narrow ports mean the web adapter never has to stub a method with "not supported" — if a capability does not exist on a platform, it is a separate port that resolves to a no-op, and callers can see that in the type.

## Alternatives considered

### Direct platform calls, abstracted later

- **Pros:** fastest start; no indirection to explain; nothing speculative.
- **Cons:** "later" arrives as a rewrite. With ADR-0001 explicitly open, this converts a deferred decision into an implicit one — whichever platform gets called first wins by accident.
- **Why rejected:** the boundary is not speculative here; it is load-bearing for a decision already on the roadmap.

### A single `PlatformService` facade

- **Pros:** one interface to inject; less ceremony.
- **Cons:** a fat interface every adapter must implement in full, forcing "not supported here" stubs — a textbook Interface Segregation violation. Every new capability changes an interface used everywhere.
- **Why rejected:** it is the shape this decision exists to avoid.

### Runtime feature detection at call sites

- **Pros:** no interfaces at all; direct.
- **Cons:** platform knowledge spreads through the whole codebase; every feature becomes untestable without mocking globals; removing a platform means auditing every file.
- **Why rejected:** it is the failure mode, described as an option.

## Consequences

### Positive

- Phase 3 adds native support without touching `domain/`, `application/`, or `ui/`.
- The application is testable end-to-end with no platform present.
- Platform differences are visible in one file instead of implicit everywhere.

### Negative

- Indirection cost is paid immediately: a port, an adapter, an injection key, and a contract suite where a direct call would do. For a small application this is a real burden on new contributors, acknowledged in [`ports-and-adapters.md` §8](../ports-and-adapters.md#8-known-tension-recorded-honestly).
- Every new platform capability is a multi-file change.

### Neutral

- Vue's `provide`/`inject` with typed `InjectionKey` symbols serves as the injection mechanism; no DI container is added.

## Compliance

- ESLint `no-restricted-imports` enforces the dependency rule: `domain/**` may not import `vue`, `@tauri-apps/*`, `electron`, or anything from `adapters/**` or `ui/**`; `application/**` may not import `adapters/**`.
- A test asserts that `composition-root.ts` is the only module importing a concrete adapter.
- Every port has a contract suite, and every adapter is registered against it. A port merged without one is an incomplete change.

## Unverified claims

None.

## Revisit when

The project abandons either the web target or the native target. If only one platform remains, this boundary should be re-argued rather than kept from habit — and that re-argument is itself an ADR.
