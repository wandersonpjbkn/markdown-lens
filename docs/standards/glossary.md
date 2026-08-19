# Glossary

The project's vocabulary. **Code uses these words and no synonyms.** When two words could describe the same concept, this file decides. If a concept you need is missing, add it in the same pull request that introduces it.

Consistent vocabulary is not pedantry: it is what lets someone search the codebase for a concept and find all of it.

---

## Domain

**Document** — a Markdown document loaded into the application. The domain entity. Not "file" (a storage concept) and not "note" (a different product).

**File reference** — an opaque handle identifying where a document lives. A path in a native shell, a `FileSystemFileHandle` in a capable browser, an identifier for an in-memory document. Deliberately opaque so that no platform type crosses a port boundary.

**Source** — the raw Markdown text.

**Rendered output** — the sanitised HTML produced from the source.

**Front matter** — the YAML metadata block at the start of a document. Parsed, not rendered as content.

**Outline** — the navigable structure derived from headings. Not "table of contents" (a rendered artefact) and not "tree".

**Session** — the state of one open document: its reference, source, dirty flag, and view mode.

**Dirty** — the session's source differs from what is stored. Not "modified", not "unsaved".

**View mode** — one of `preview`, `source`, `split`.

## Rendering

**Pipeline** — the composed remark/rehype transformation from source to rendered output. Not "renderer" (the component that displays the result), not "parser" (one stage of it).

**Stage** — one plugin in the pipeline.

**Slot** — a defined position where extension plugins are registered.

**Sanitisation** — the mandatory stage removing unsafe constructs. Never "cleaning", never "escaping".

**Fixture corpus** — the committed set of test documents.

## Architecture

**Port** — an interface in `domain/ports/` describing a platform capability. Always suffixed `Port`.

**Adapter** — a platform-specific implementation of one port. Always suffixed `Adapter`.

**Contract** — the documented behavioural guarantee of a port, including error behaviour, that every adapter must honour.

**Contract suite** — the shared test suite verifying a contract across all adapters.

**Composition root** — `composition-root.ts`, the single place adapters are constructed and provided.

**Capability level** — what the current file-system adapter can do: `full`, `readOnly`, or `unsupported` ([ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md)).

**Use case** — an application-layer operation, named as a verb phrase: `open-document`, `save-document`.

**Shell** — the native wrapper hosting the web core. Not "wrapper", not "container", not "desktop app" (which is the product, not the layer).

## Interface

**Chrome** — the application's own interface: toolbar, sidebar, dialogs. Distinct from document content.

**Document body** — the rendered output area, styled by `.markdown-body`.

**Token** — a design value exposed as a CSS custom property. Tier 1 is a _primitive_; tier 2 is _semantic_.

**Theme** — a set of tier 2 token bindings.

**Reading theme** — a user-selectable theme affecting the document body specifically (Phase 5).

## Process

**Phase** — a numbered roadmap stage with exit criteria.

**Exit criteria** — the checklist that must be complete before a phase closes.

**Spec** — a feature specification in `docs/specs/`.

**ADR** — an architecture decision record in `docs/architecture/decisions/`.

**Spike** — a time-boxed investigation producing a written finding, not shippable code.

**Budget** — a numeric performance limit enforced in CI.

**Marker** — an `ASSUMPTION`, `UNVERIFIED`, or `IMPROVISED` annotation ([CLAUDE.md §7](../../CLAUDE.md#7-the-uncertainty-protocol)).

---

## Words we do not use

| Avoid                              | Use instead                    | Why                                                                          |
| ---------------------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| File (as the domain entity)        | Document                       | "File" is storage; "document" is the thing the user reads                    |
| Note                               | Document                       | Implies a note-taking product, which is a non-goal                           |
| Renderer (for the pipeline)        | Pipeline                       | The renderer displays; the pipeline transforms                               |
| Parse (for the whole flow)         | Render                         | Parsing is one stage                                                         |
| Service                            | Use case, or port              | "Service" means everything and therefore nothing                             |
| Manager, Helper, Util              | A name describing what it does | If you cannot name it, it does too much                                      |
| Handler (except OS file handler)   | A specific verb                | Ambiguous                                                                    |
| Wrapper, container (for the shell) | Shell                          | "Container" collides with the presentational/container component distinction |
