# Code standards

Binding. [`CLAUDE.md`](../../CLAUDE.md) is the summary; this is the detail.

---

## Naming

**Every identifier is in English. Every comment is in English. No exceptions, and above all no mixing inside a single name.**

```ts
// WRONG — mixed languages and invented words
const midiaBadgeClass = ...;
const isLongPorque = ...;
const claimado = ...;
function verificarFile() {}
const listaDeDocuments = [];

// RIGHT
const mediaBadgeClass = ...;
const isReasonLong = ...;
const isClaimed = ...;
function verifyFile() {}
const documents = [];
```

| Kind                              | Convention                      | Example                     |
| --------------------------------- | ------------------------------- | --------------------------- |
| Variable, function                | `camelCase`                     | `parseFrontMatter`          |
| Type, interface, class, component | `PascalCase`                    | `FileReference`             |
| Module constant                   | `SCREAMING_SNAKE_CASE`          | `DEFAULT_THEME_ID`          |
| Component file                    | `PascalCase.vue`                | `DocumentToolbar.vue`       |
| Other file                        | `kebab-case.ts`                 | `file-system.port.ts`       |
| Test file                         | `<subject>.test.ts`             | `render-markdown.test.ts`   |
| Boolean                           | `is` / `has` / `can` / `should` | `isDirty`, `hasFrontMatter` |
| Port                              | `<Domain>Port`                  | `FileSystemPort`            |
| Adapter                           | `<Platform><Domain>Adapter`     | `WebFileSystemAdapter`      |
| Composable                        | `use<Thing>`                    | `useDocumentSession`        |
| Event                             | past tense, kebab-case          | `content-changed`           |
| Error                             | `<Cause>Error`                  | `FileNotFoundError`         |

Further rules:

- **No abbreviations** except universally understood ones (`id`, `url`, `html`, `api`). `doc` is not `document`; `cfg` is not `configuration`.
- **No type suffixes on variables.** `documents`, not `documentsArray`.
- **Collections are plural**, and the singular is the element name: `for (const document of documents)`.
- **Names come from the [glossary](glossary.md).** If two words could describe the same concept, the glossary decides. Missing concepts get added in the same pull request.

## TypeScript

Strict mode, with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.

- **No `any`.** Use `unknown` and narrow. `any` disables the tool you are paying for.
- **No non-null assertion (`!`)** outside test files. If a value can be absent, handle the absence. The one permitted exception is `inject()` at a call site guaranteed by the composition root — and it carries a comment saying so.
- **No type assertions to silence an error.** An assertion is a claim you are making to the compiler; it must be true for a reason you can state.
- **Prefer `type` for unions and function shapes, `interface` for object contracts** that implementations declare.
- **Discriminated unions over optional-field soup:**

```ts
// WRONG — four impossible states are representable
type DocumentState = {
  isLoading: boolean;
  document?: MarkdownDocument;
  error?: Error;
};

// RIGHT — every representable value is a real state
type DocumentState =
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'ready'; document: MarkdownDocument }
  | { status: 'failed'; error: DocumentError };
```

- **Return types are explicit on exported functions.** Inference is fine internally; a public signature is a contract and should be written down.
- **Readonly by default** for parameters and returned collections.

## Functions

- **One responsibility.** If a name needs "and", split it.
- **Small.** A function longer than roughly 30 lines usually hides another function. This is a smell, not a hard rule — a flat switch may legitimately be longer.
- **At most three parameters.** Beyond that, take an options object with named fields.
- **No boolean parameters that select behaviour.** `render(document, true)` is unreadable at the call site; `render(document, { inline: true })` is not, and two functions are often better than either.
- **Guard clauses over nesting.** Return early; keep the happy path at the left margin.
- **Pure where possible.** Especially in `domain/` — purity is what makes the rendering pipeline testable and platform-identical.

## Errors

- **Domain errors extend a common base** and carry structured context, not a formatted sentence.
- **Adapters translate.** A `DOMException` or a platform error never escapes an adapter.
- **Never swallow.** No empty `catch`. If an error is genuinely ignorable, a comment says why.
- **Never expose raw errors to users.** The interface says what happened and what to do; the console gets the detail.
- **Errors are typed at the boundary.** A use case declares what it can throw, in its TSDoc.

## Comments

In English, short, explaining **why**.

```ts
// WRONG — restates the code
// Loop through the documents
for (const document of documents) {
}

// RIGHT — records a constraint that is not visible in the code
// The sanitiser must run before highlighting: rehype-highlight trusts
// its input and will happily annotate an injected element. See ADR-0003.
```

TSDoc on every exported function, port, and composable: purpose, parameters, return, and thrown errors. Ports additionally document their contract, because adapters must honour it.

## Imports

- Absolute imports from `src` via the `@/` alias. Relative imports only within the same directory.
- Ordered: external packages, then `@/domain`, `@/application`, `@/adapters`, `@/ui`, then relative. Enforced by lint.
- `import type` for type-only imports, always. It keeps the dependency-rule lint honest.
- The dependency rule is enforced by `no-restricted-imports`; see [ADR-0004](../architecture/decisions/ADR-0004-ports-and-adapters.md#compliance).

## Vue components

- `<script setup lang="ts">`, Composition API. No Options API.
- **Props are typed with an interface** and have explicit defaults where optional.
- **Emits are declared and typed.**
- **Presentational components inject nothing.** They receive props and emit events. A component that injects a port is a container, and it is named as one.
- **Logic beyond the trivial moves to a composable.** A component's script block is for wiring, not for algorithms.
- **`v-for` always has a stable `key`** — never the array index for a list that can reorder.
- **No business logic in templates.** A computed property is free and has a name.

## Formatting

Prettier decides; do not argue with it in review. Line length 100. Single quotes. Semicolons. Trailing commas.

## Dependencies

Every new runtime dependency needs an ADR stating: what it does, why local code is worse, its maintenance status, its bundle cost, and its licence.

- Prefer the standard library. Prefer a small focused package over a framework.
- Never add a dependency for something thirty lines solve. Never write three hundred lines to avoid a well-maintained one. Both extremes are failures; the ADR is where you show your work.

## Forbidden

- Disabling a lint rule, type check, or test to make CI pass.
- `any`, or `!` outside tests and the documented `inject` case.
- Commented-out code in a merged branch.
- `console.log` in committed code — use the logger.
- Magic numbers and strings. Name them.
- Duplicated markup or style structures. The second occurrence is extracted in the same pull request.
- Platform checks outside the composition root.
- An unresolved uncertainty marker that is not reported in the pull request body.
