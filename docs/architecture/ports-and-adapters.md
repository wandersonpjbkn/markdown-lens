# Ports and adapters, in detail

This document specifies the boundary between the application and the platforms it runs on. [`overview.md`](overview.md) explains why the boundary exists; this one defines how to work with it.

---

## 1. Anatomy of a port

A port is a TypeScript interface in `domain/ports/`, plus a documented contract, plus a contract test suite. All three are required — an interface alone is a suggestion, not a boundary.

```ts
// domain/ports/file-system.port.ts

/**
 * Access to document storage.
 *
 * Contract, binding on every implementation:
 *  - readTextFile rejects with FileNotFoundError when the reference does not resolve.
 *  - readTextFile rejects with PermissionDeniedError when access is refused.
 *  - Content is always decoded as UTF-8; a BOM is stripped.
 *  - writeTextFile is atomic from the caller's perspective: it either fully
 *    succeeds or leaves the previous content intact.
 *  - watch returns an Unsubscribe that is safe to call more than once.
 *  - watch may coalesce rapid successive changes into a single notification.
 */
export interface FileSystemPort {
  readTextFile(reference: FileReference): Promise<string>;
  writeTextFile(reference: FileReference, content: string): Promise<void>;
  watch(reference: FileReference, onChange: () => void): Unsubscribe;
}
```

The contract is part of the port. An adapter that returns `null` for a missing file has not implemented this interface, even if TypeScript compiles.

## 2. Rules

1. **Ports live in `domain/ports/`.** They import only domain types. No Vue, no DOM, no platform SDK — not even as a type-only import.
2. **Ports are small.** If an adapter would have to stub a method with "not supported here", that method belongs in a different port (Interface Segregation).
3. **Ports use domain vocabulary.** `FileReference`, not `FileHandle` or `PathBuf`. A port that leaks a platform type into its signature has failed at its one job.
4. **Ports are asynchronous** where any implementation might be, so that a synchronous implementation never locks the contract into a shape a real platform cannot honour.
5. **Errors are domain errors.** Adapters translate platform exceptions into `domain/errors/`. A `DOMException` must never escape an adapter.

## 3. Anatomy of an adapter

```ts
// adapters/web/web-file-system.adapter.ts
import type { FileSystemPort } from '@/domain/ports/file-system.port';
import { FileNotFoundError, PermissionDeniedError } from '@/domain/errors';

export class WebFileSystemAdapter implements FileSystemPort {
  async readTextFile(reference: FileReference): Promise<string> {
    try {
      // ...platform-specific work...
    } catch (cause) {
      // Translate platform failures into domain errors; nothing platform-shaped escapes.
      throw toDomainError(cause);
    }
  }
  // ...
}
```

Rules:

1. An adapter implements **one** port. A class implementing two ports is a `PlatformAdapter` in disguise.
2. Adapters contain no business logic. Translate, delegate, translate back.
3. Adapters are constructed **only** in `composition-root.ts`.
4. Every adapter passes the port's contract suite before it is considered to exist.

## 4. The composition root

The single place where the abstract meets the concrete.

```ts
// composition-root.ts — the ONLY file permitted to branch on platform.
import type { App } from 'vue';
import { FILE_SYSTEM_PORT } from '@/domain/ports/injection-keys';

export function installPorts(app: App, runtime: RuntimeTarget): void {
  const fileSystem =
    runtime === 'native' ? createNativeFileSystemAdapter() : new WebFileSystemAdapter();

  app.provide(FILE_SYSTEM_PORT, fileSystem);
  // ...remaining ports...
}
```

Everywhere else, code injects the port and does not know or care which implementation arrived:

```ts
// ui/composables/use-document-session.ts
const fileSystem = inject(FILE_SYSTEM_PORT)!;
```

`if (isTauri)` outside this file is a blocking review comment. Not a style disagreement — a defect, because it re-couples the core to the decision that ADR-0001 deliberately deferred.

## 5. Injection keys are typed

```ts
// domain/ports/injection-keys.ts
import type { InjectionKey } from 'vue';

export const FILE_SYSTEM_PORT: InjectionKey<FileSystemPort> = Symbol('FileSystemPort');
export const DIALOG_PORT: InjectionKey<DialogPort> = Symbol('DialogPort');
```

Symbols, not strings: no accidental collision, and the type flows to every `inject` site.

## 6. Contract test suites

One suite per port, parameterised by a factory, executed against every implementation:

```ts
// domain/ports/__contracts__/file-system.contract.ts
export function describeFileSystemContract(
  name: string,
  createAdapter: () => Promise<FileSystemPort>,
): void {
  describe(`FileSystemPort contract: ${name}`, () => {
    it('rejects with FileNotFoundError for a missing reference', async () => {
      /* ... */
    });
    it('round-trips UTF-8 content including multi-byte characters', async () => {
      /* ... */
    });
    it('strips a leading BOM', async () => {
      /* ... */
    });
    it('leaves previous content intact when a write fails', async () => {
      /* ... */
    });
    it('returns an Unsubscribe that is safe to call twice', async () => {
      /* ... */
    });
  });
}
```

Each adapter's test file calls it:

```ts
describeFileSystemContract('in-memory', async () => new InMemoryFileSystemAdapter());
describeFileSystemContract('web', async () => new WebFileSystemAdapter());
```

This is the enforcement mechanism for Liskov substitutability. Without it, "all adapters behave the same" is a claim in a document; with it, a divergence fails the build.

## 7. Adding a new port

1. Can an existing port absorb it without gaining an unrelated responsibility? If yes, stop.
2. Write an ADR — new ports are binding decisions ([CLAUDE.md §10](../../CLAUDE.md#10-what-requires-an-adr)).
3. Define the interface **and** its contract prose in `domain/ports/`.
4. Add the typed injection key.
5. Write the contract suite.
6. Implement the in-memory adapter first — it is the fastest way to discover a bad contract.
7. Implement the real adapters.
8. Wire it in the composition root.
9. Update the port table in [`overview.md`](overview.md).

## 8. Known tension, recorded honestly

This structure costs indirection. For a Markdown viewer, three or four files stand where one direct call would do, and a reader new to the codebase pays that cost immediately.

It is justified by exactly one thing: [ADR-0001](decisions/ADR-0001-runtime-shell.md) is open, and the project intends to ship to both a browser and a native shell from one core. If the project were ever to abandon either target, this boundary should be revisited rather than preserved out of habit — and that revisit would itself be an ADR.

Stating the cost is not hedging. It is so that a future reader can tell whether the reason still holds.
