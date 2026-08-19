# Architecture overview

## The constraint that shapes everything

Two facts drive the entire design:

1. The same rendering core must run **in a browser** and **inside a native shell**.
2. The choice of native shell is **not yet made** — it is deferred to Phase 3 and decided by measurement ([ADR-0001](decisions/ADR-0001-runtime-shell.md)).

An architecture that hardcodes a platform cannot satisfy either. So the platform is pushed to the edge, behind interfaces, and the core is written as if platforms do not exist.

That is hexagonal architecture (ports and adapters), and here it is not a stylistic preference — it is what makes a deferred decision affordable.

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│  ui/                    Vue components, composables, styles  │
│                         Knows: application, domain types     │
├──────────────────────────────────────────────────────────────┤
│  application/           Use cases, orchestration, state      │
│                         Knows: domain + port interfaces      │
├──────────────────────────────────────────────────────────────┤
│  domain/                Entities, value objects, ports,      │
│                         pure rendering pipeline              │
│                         Knows: nothing outside itself        │
├──────────────────────────────────────────────────────────────┤
│  adapters/              Port implementations per platform    │
│                         Knows: domain ports + a real platform│
└──────────────────────────────────────────────────────────────┘

         composition-root.ts  — the only place adapters are constructed
```

**The dependency rule:** arrows point inward. `domain/` imports nothing from the project but `domain/`. `application/` imports `domain/` and port interfaces, never a concrete adapter. Only `adapters/`, `ui/`, and the composition root know that a platform exists.

## Directory layout

```
src/
├── domain/
│   ├── document/               MarkdownDocument, FileReference, DocumentMetadata
│   ├── rendering/              The unified/remark/rehype pipeline. Pure: string in, HTML out.
│   ├── ports/                  file-system.port.ts, dialog.port.ts, window.port.ts,
│   │                           clipboard.port.ts, preferences.port.ts
│   └── errors/                 FileNotFoundError, PermissionDeniedError, ...
│
├── application/
│   ├── use-cases/              open-document, save-document, export-document,
│   │                           toggle-view-mode, reload-on-external-change
│   └── state/                  Pinia stores: document session, preferences, view mode
│
├── adapters/
│   ├── web/                    File System Access API, with degradation path
│   ├── native/                 Added in Phase 3, once ADR-0001 is resolved
│   └── in-memory/              Test double; also drives the port contract suite
│
├── ui/
│   ├── components/             Presentational. Props in, events out. No ports.
│   ├── composables/            useDocumentSession, useScrollSync, useKeyboardShortcuts
│   ├── layouts/                Preview, Edit, SplitView
│   └── styles/                 Tokens, mixins, themes — see ADR-0005
│
└── composition-root.ts         Selects adapters, provides them. The only platform check.
```

## The rendering pipeline

Markdown to HTML is a pure function living in `domain/rendering/`. It has no access to the DOM, the file system, or the network, which is what makes it testable against a fixture corpus and identical on every platform.

```
raw markdown
   -> remark-parse            (Markdown -> mdast)
   -> remark-gfm              (tables, task lists, strikethrough, autolinks)
   -> remark-frontmatter      (YAML block extracted, not rendered)
   -> [extension slot]        (Phase 5: math, diagrams, footnotes)
   -> remark-rehype           (mdast -> hast)
   -> rehype-sanitize         (NON-NEGOTIABLE — see ADR-0003 and security.md)
   -> rehype-highlight        (syntax highlighting for fenced code)
   -> [extension slot]        (heading anchors, external link handling)
   -> rehype-stringify        (hast -> HTML)
```

Extension happens by registering plugins into the slots, never by adding conditionals to the pipeline. That is the Open/Closed Principle made concrete: Phase 5 adds Mermaid and KaTeX without editing a single existing line of the pipeline.

**The sanitisation step is not optional and not configurable away.** A `.md` file is untrusted input.

## Ports

| Port                  | Responsibility                           | Web adapter                                                                       | Native adapter (Phase 3)                              |
| --------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `FileSystemPort`      | Read, write, watch a document            | File System Access API, with a download/upload degradation path where unsupported | Native file APIs from the chosen shell                |
| `DialogPort`          | Open/save pickers, confirmations         | Browser pickers plus in-app dialogs                                               | Native OS dialogs                                     |
| `WindowPort`          | Title, theme signal, close-intent guard  | `document.title`, `prefers-color-scheme`                                          | Native window and menu integration                    |
| `ClipboardPort`       | Copy rendered or source content          | Async Clipboard API                                                               | Native clipboard                                      |
| `PreferencesPort`     | Persist user settings                    | `localStorage`                                                                    | Config file on disk                                   |
| `FileAssociationPort` | Receive the path the OS opened (Phase 4) | Not applicable — resolves to a no-op                                              | Shell-specific launch argument and deep-link handling |

Ports are kept small and separate on purpose (Interface Segregation): the web adapter must never be forced to stub methods it cannot honestly implement.

### Contracts are tested, not assumed

Each port ships a contract test suite that every implementation must pass, including the in-memory one. Reading a missing file rejects with `FileNotFoundError` in _every_ adapter — no `null` in one and a throw in another. This is how the Liskov guarantee becomes enforceable rather than aspirational.

## Deployment targets

| Target                         | Status   | Notes                                                                                                                                                            |
| ------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web (static hosting)           | Phase 1  | Same core, `WebFileSystemAdapter`. Degrades where the File System Access API is unavailable — see [ADR-0006](decisions/ADR-0006-web-file-access-degradation.md). |
| Desktop: Linux, Windows, macOS | Phase 3+ | Shell chosen by spike; ports mean the core does not change.                                                                                                      |

## Why the shell decision is cheap to make late

If the core depended on a shell, deferring the choice would be reckless. It does not:

- `domain/` and `application/` contain **zero** platform imports.
- `ui/` speaks to ports through injected dependencies.
- The native adapters are the only new code Phase 3 requires — roughly one file per port.

The cost of choosing wrongly in Phase 3 is rewriting `adapters/native/`. The cost of choosing wrongly _without_ this boundary would be rewriting the application. That difference is the entire justification for the indirection, and it is why the indirection is not premature abstraction here.

## Related documents

- [Ports and adapters, in detail](ports-and-adapters.md)
- [ADR index](decisions/README.md)
- [Risk register](../governance/risks.md)
