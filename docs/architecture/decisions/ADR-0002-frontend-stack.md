# ADR-0002: Frontend stack — Vue 3 + TypeScript + Vite

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.

## Context

The rendering core must run unchanged in a browser and inside whichever native shell [ADR-0001](ADR-0001-runtime-shell.md) eventually selects. Both candidate shells load a web application, so the framework choice is independent of the shell choice — provided the framework produces a plain static bundle with no server runtime requirement.

Requirements bearing on this decision:

- Static output, no SSR, no Node runtime at execution time.
- Strong typing at the port boundaries, since those interfaces are the project's main structural guarantee.
- Style encapsulation, because the project bans duplicated markup and duplicated styles.
- A dependency-injection mechanism that supports the composition root pattern.
- Fast start-up: the framework's own bootstrap cost is charged against the cold-start budget.

## Decision

**We will build the core with Vue 3 (Composition API, `<script setup>`), TypeScript in strict mode, and Vite. Styling is SCSS, covered separately by [ADR-0005](ADR-0005-styling-strategy.md). State that outlives a component uses Pinia.**

## Rationale

- **Vue's `provide`/`inject` with typed `InjectionKey` symbols is a first-class dependency-injection mechanism.** This is not incidental: the composition root pattern that makes ADR-0001's deferral affordable maps directly onto it, with no third-party DI container.
- **Single-file components with `<style scoped>`** put a component's markup, behaviour, and styles in one file with encapsulation by default, which is the shape the componentisation standard asks for.
- **Vite is the reference build tool for Vue**, produces a plain static bundle, and both candidate shells load such a bundle without special handling.
- **TypeScript strict mode** makes the port contracts enforceable at compile time. The `strict` family plus `noUncheckedIndexedAccess` is enabled from the first commit — retrofitting strictness is far more expensive than starting with it.
- The Markdown pipeline is framework-agnostic by design ([ADR-0003](ADR-0003-markdown-pipeline.md)), so the framework choice affects only the shell around it.

## Alternatives considered

### React + TypeScript + Vite

- **Pros:** largest ecosystem; the widest selection of editor and virtualisation components.
- **Cons:** styling has no built-in encapsulation story, so an additional convention or library is required; context-based DI is more verbose than typed `provide`/`inject`.
- **Why rejected:** no decisive advantage for this project's shape, and the team preference is Vue. Recorded so the reason is not mistaken for a technical verdict against React.

### Svelte 5 + TypeScript + Vite

- **Pros:** smallest runtime overhead, which suits a cold-start-sensitive application.
- **Cons:** smaller ecosystem for editor components; less familiarity for the current contributor.
- **Why rejected:** the runtime saving is real but small relative to the Markdown pipeline and syntax highlighting, which dominate the bundle.

### Angular

- **Pros:** the most rigorous DI container of the candidates; strong architectural conventions.
- **Cons:** framework weight is disproportionate to a document viewer; heavier bootstrap works directly against the cold-start budget.
- **Why rejected:** the product's premise is being lighter than the tool it replaces.

### No framework — plain TypeScript and DOM

- **Pros:** minimum possible bundle; total control.
- **Cons:** split view, scroll synchronisation, and editor state are exactly the kind of reactive coordination a framework exists to manage; hand-rolling it is where the bugs would live.
- **Why rejected:** the complexity does not disappear, it just stops being someone else's tested code.

## Consequences

### Positive

- Typed DI available without an extra dependency.
- Scoped styles enforce component-level encapsulation by default.
- One toolchain (Vite) serves dev server, web build, and native-shell asset build.

### Negative

- Editor integration in Phase 2 (CodeMirror 6) needs a Vue wrapper — CodeMirror is framework-agnostic, so this is a thin adapter, but it is work that a React project would find pre-built.
- Vue-specific knowledge is required to contribute to `ui/`. `domain/` and `application/` stay framework-free and need none.

### Neutral

- Pinia is the state library. State that fits inside a single component stays in the component; a store is not the default answer.

## Compliance

- `tsconfig.json` enables `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`. CI fails on any type error.
- ESLint forbids `any` and non-null assertions outside `*.test.ts`.
- `domain/` and `application/` have a lint rule forbidding imports from `vue`, verified in CI.

## Unverified claims

None. All claims here concern documented framework capabilities in use at the time of writing.

## Revisit when

Vue's Composition API undergoes a breaking major change, or a measured framework bootstrap cost consumes more than 15% of the cold-start budget.
