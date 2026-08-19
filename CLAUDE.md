# CLAUDE.md — Working agreement for markdown-lens

This file is the constitution of the repository. It binds every contributor, human or AI. When guidance in this file conflicts with a habit, a tutorial, or a plausible-looking pattern found elsewhere, **this file wins**.

If you are an AI assistant, read this file completely before proposing any change.

---

## 1. Prime directives

### 1.1 Never invent

Do not state, generate, or rely on anything you have not verified.

- If an API, option, or library behaviour is uncertain, **check it** (source, official docs, a runnable experiment). If you cannot check it, do not use it.
- If you must proceed without certainty, you **must** leave a marker in the code and repeat it in your summary. See §7.
- "This is probably how it works" is not a basis for a commit. An honest `I could not verify X` is always preferable to a confident wrong answer.

### 1.2 Stay inside the phase

Every change belongs to a phase in [`ROADMAP.md`](ROADMAP.md). Work that belongs to a later phase does not get "snuck in because it was easy". Phases exist so that each one can be finished, verified, and shipped.

If you notice a good idea that belongs to a later phase, write it in the phase document and move on.

### 1.3 The documents are the source of truth

`docs/architecture/decisions/` records binding technical choices. `docs/standards/` records binding conventions. Code that contradicts them is a defect, regardless of whether it works.

Changing a binding decision requires a new ADR that supersedes the old one — in the same pull request as the code that depends on it.

### 1.4 Ask before assuming scope

If a request is ambiguous about scope, behaviour, or which phase it belongs to, ask. Do not resolve ambiguity by picking the interpretation that is easiest to implement.

---

## 2. Reading order

Before your first change:

1. This file.
2. [`docs/vision.md`](docs/vision.md) — what the product is and, crucially, is not.
3. [`ROADMAP.md`](ROADMAP.md) — where we are.
4. [`docs/architecture/overview.md`](docs/architecture/overview.md) — how the pieces fit.
5. [`docs/standards/code-standards.md`](docs/standards/code-standards.md) — how code is written here.
6. [`docs/standards/glossary.md`](docs/standards/glossary.md) — the words the code is allowed to use.

---

## 3. Architecture rules

The full design lives in [`docs/architecture/overview.md`](docs/architecture/overview.md). These four rules are the ones violated most often, so they are repeated here.

### 3.1 The dependency rule

Dependencies point **inward only**:

```
adapters  ->  application  ->  domain
   UI     ->  application  ->  domain
```

- `domain/` imports nothing from the project except other `domain/` code. No Vue, no DOM, no file system, no `tauri`, no `window`.
- `application/` may import `domain/` and port _interfaces_. It must never import a concrete adapter.
- `adapters/` and `ui/` are the only layers allowed to know a platform exists.

A single `import` that points the wrong way is a blocking review comment.

### 3.2 Talk to platforms only through ports

The application never calls a platform API directly. It depends on an interface in `domain/ports/`:

```ts
// domain/ports/file-system.port.ts
export interface FileSystemPort {
  readTextFile(reference: FileReference): Promise<string>;
  writeTextFile(reference: FileReference, content: string): Promise<void>;
  watch(reference: FileReference, onChange: () => void): Unsubscribe;
}
```

Concrete implementations live in `adapters/` (`TauriFileSystemAdapter`, `WebFileSystemAdapter`, `InMemoryFileSystemAdapter`). This is the Dependency Inversion Principle, and in this project it is also the escape hatch: the desktop shell is an open decision (see [ADR-0001](docs/architecture/decisions/ADR-0001-runtime-shell.md)), and ports are what keep that decision cheap to reverse.

### 3.3 No platform detection in business logic

Never write `if (isTauri)` or `if (isElectron)` outside of the composition root. Platform differences are resolved once, at startup, by choosing which adapter to inject. Everywhere else, the difference does not exist.

### 3.4 Composition happens in one place

`src/composition-root.ts` is the only file that constructs adapters and wires them into the application. It is the only file allowed to import concrete adapters.

---

## 4. SOLID, applied here

Not abstract theory — the concrete form each principle takes in this codebase.

| Principle                     | What it means in markdown-lens                                                                                                                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S** — Single responsibility | A component either renders or orchestrates, never both. `MarkdownPreview.vue` renders; the composable that loads the document, tracks dirty state, and handles errors is a separate unit. A file that needs "and" to describe it gets split.                               |
| **O** — Open/closed           | The Markdown pipeline is extended by registering remark/rehype plugins, never by adding branches to the renderer. Adding Mermaid support must not require editing the renderer's code.                                                                                     |
| **L** — Liskov substitution   | Every `FileSystemPort` implementation honours the same contract, including error behaviour: a missing file rejects with `FileNotFoundError` in _every_ adapter, not `null` in one and a throw in another. The port's contract test suite runs against all implementations. |
| **I** — Interface segregation | Small, purpose-specific ports. `FileSystemPort`, `DialogPort`, `WindowPort`, `ClipboardPort` are separate. There is no `PlatformPort` that forces the web adapter to stub out eight methods it cannot implement.                                                           |
| **D** — Dependency inversion  | High-level modules depend on `domain/ports/` interfaces. Adapters depend on those same interfaces. Nothing in `application/` imports a concrete class. Injection happens through Vue's `provide`/`inject` with typed injection keys, wired at the composition root.        |

---

## 5. Naming and language

**All identifiers, comments, commit messages, and documentation are in English. Without exception.**

The failure mode this rule prevents is language mixing inside a single name. These are rejected:

```ts
// WRONG — mixed languages, invented words
const midiaBadgeClass = ...;
const isLongPorque = ...;
const claimado = ...;
function verificarFile() {}
```

```ts
// RIGHT
const mediaBadgeClass = ...;
const isReasonLong = ...;
const isClaimed = ...;
function verifyFile() {}
```

Conventions:

| Kind                                   | Convention                             | Example                            |
| -------------------------------------- | -------------------------------------- | ---------------------------------- |
| Variables, functions                   | `camelCase`                            | `parseFrontMatter`                 |
| Types, interfaces, classes, components | `PascalCase`                           | `FileReference`, `MarkdownPreview` |
| Constants (module-level, immutable)    | `SCREAMING_SNAKE_CASE`                 | `DEFAULT_THEME_ID`                 |
| Files: components                      | `PascalCase.vue`                       | `DocumentToolbar.vue`              |
| Files: everything else                 | `kebab-case.ts`                        | `file-system.port.ts`              |
| Booleans                               | `is` / `has` / `can` / `should` prefix | `isDirty`, `hasFrontMatter`        |
| Ports                                  | `<Domain>Port`                         | `FileSystemPort`                   |
| Adapters                               | `<Platform><Domain>Adapter`            | `WebFileSystemAdapter`             |
| Composables                            | `use<Thing>`                           | `useDocumentSession`               |
| Events emitted                         | past tense, kebab                      | `@content-changed`                 |

Use the terms in [`docs/standards/glossary.md`](docs/standards/glossary.md). If two names could describe the same thing, the glossary decides. If the concept is missing, add it to the glossary in the same PR.

---

## 6. Comments

Comments are written **in English**, are **short**, and explain **why** — never what.

Write a comment when, and only when:

- the reason for the code is non-obvious (a workaround, a spec quirk, a performance constraint);
- an ordering or timing dependency exists that the code cannot express;
- an intentional deviation from an obvious approach needs defending.

```ts
// WRONG — restates the code
// Increment the index
index += 1;

// RIGHT — explains a constraint the reader cannot infer
// WebKitGTK reports scrollHeight before layout settles; defer one frame. See RISK-001.
requestAnimationFrame(syncScrollPosition);
```

Public exported functions, ports, and composables carry a TSDoc block stating purpose, parameters, and thrown errors. Ports additionally document their **contract** — including error behaviour — because every adapter must honour it.

---

## 7. The uncertainty protocol

This is the mechanism that enforces §1.1. Three markers, all greppable:

```ts
// ASSUMPTION: <what was assumed> — <why it could not be verified> — <how to verify it>
// UNVERIFIED: <the claim> — <what would confirm or refute it>
// IMPROVISED: <what was built ad hoc> — <what a proper solution looks like>
```

Rules:

1. Every marker states **how to resolve it**, not just that a doubt exists.
2. Every marker in a diff is **repeated in the pull request description**, under a heading `## Assumptions and unverified claims`. A reviewer must never discover one by reading the diff.
3. `IMPROVISED` markers are copied into [`docs/governance/risks.md`](docs/governance/risks.md) if they can affect users.
4. CI fails if a marker exists without a matching entry in the PR body. (Wired in Phase 1 — see [`docs/phases/phase-1-core-preview.md`](docs/phases/phase-1-core-preview.md).)

The same applies to prose: if an AI assistant writes a document containing a claim it could not verify, that claim is marked inline and repeated in the summary it returns.

---

## 8. Components and styles

Full rules: [`docs/standards/scss-and-components.md`](docs/standards/scss-and-components.md). The essentials:

- **Never duplicate a structure.** The second time a markup or style pattern appears, it becomes a component or a mixin — in that same PR, not "later".
- **Mobile-first.** Base styles target the smallest viewport; every media query is `min-width`. There are no `max-width` breakpoints in this codebase.
- **No hardcoded design values.** Colours, spacing, radii, type scale, and z-index come from design tokens. A literal `#2b2b2b` or `14px` in a component is a blocking review comment.
- **Presentational components take props and emit events.** They do not fetch, do not inject ports, and do not know what a file is.
- **One component, one file, one responsibility.** If a component's template has more than one clear region and those regions change for different reasons, split it.

---

## 9. Testing

- Domain and application logic: unit tests, no DOM, no mocks of things you own.
- Every port has a **contract test suite** that runs against every adapter, including the in-memory one. This is how the Liskov guarantee in §4 is enforced rather than merely stated.
- Components: behaviour tests through the rendered output. Do not assert on internal state or CSS class names that carry no meaning to a user.
- Rendering correctness: snapshot the HTML produced by the Markdown pipeline against a fixture corpus, so pipeline changes surface as explicit diffs.

Details in [`docs/standards/testing.md`](docs/standards/testing.md).

---

## 10. What requires an ADR

Write an ADR before merging when the change:

- adds, removes, or replaces a runtime dependency;
- defines or alters a port;
- introduces a pattern other code will copy;
- changes the build, packaging, or distribution model;
- trades off performance, security, or accessibility in a way a future reader would question.

Formatting fixes, copy edits, and additive tests do not need one.

---

## 11. Never

- Never disable a lint rule, a type check, or a test to make CI pass. Fix the cause or open an issue and mark it.
- Never use `any` or a non-null assertion (`!`) to move past a type error. `unknown` plus narrowing is the answer.
- Never render untrusted Markdown to HTML without the sanitisation step defined in [ADR-0003](docs/architecture/decisions/ADR-0003-markdown-pipeline.md). Markdown files are untrusted input; treat every one as hostile.
- Never add a dependency to solve a problem that thirty lines of local code solve, and never write three hundred lines to avoid a well-maintained dependency. Justify the call in the ADR.
- Never leave commented-out code in a merged branch. Git remembers.
- Never mark a task complete while a test fails, a type errors, or a marker from §7 is unresolved and unreported.

---

## 12. Definition of done

A change is done when every item in [`docs/standards/definition-of-done.md`](docs/standards/definition-of-done.md) is satisfied. Not before.
