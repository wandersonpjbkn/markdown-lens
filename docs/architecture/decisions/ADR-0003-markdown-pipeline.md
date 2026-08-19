# ADR-0003: Markdown pipeline — unified / remark / rehype

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.

## Context

Converting Markdown to HTML is the product. Everything else is a window around it. The pipeline must:

1. Support CommonMark and GitHub Flavored Markdown — tables, task lists, strikethrough, autolinks — because that is what the files people actually exchange contain.
2. Be extensible without modification: Phase 5 adds math and diagrams, and doing so must not require editing the renderer (Open/Closed Principle).
3. **Sanitise output.** A `.md` file is untrusted input. Markdown permits raw HTML, so an unsanitised renderer is a script-injection vector — inside a native shell, one with access to a privileged context.
4. Be a pure function, so it can be unit-tested against a fixture corpus and produce identical output on every platform.
5. Expose the intermediate syntax tree, because features like heading anchors, a document outline, and scroll synchronisation need structure, not a finished HTML string.

## Decision

**We will use the unified ecosystem: `remark-parse` → `remark-gfm` → `remark-frontmatter` → `remark-rehype` → `rehype-sanitize` → `rehype-highlight` → `rehype-stringify`, composed as a pure function in `domain/rendering/`.**

**`rehype-sanitize` is mandatory and is not configurable away.** Its schema may be extended for specific, reviewed cases; it may never be removed or bypassed.

## Rationale

- **Plugin architecture is the Open/Closed Principle as a library feature.** New capability enters as a registered plugin at a defined slot. Adding KaTeX in Phase 5 touches zero existing pipeline lines.
- **The mdast/hast trees are addressable**, which is what makes the document outline, heading anchors, and source-position-based scroll sync possible. A renderer that only returns an HTML string forecloses those features.
- **Sanitisation is a pipeline stage, not a post-processing step** applied to a finished string. Operating on the tree means the sanitiser cannot be defeated by malformed HTML that a string-based sanitiser would re-parse differently from the browser.
- **The pipeline is pure** — string in, string out, no DOM — so it is fully testable in Node and produces byte-identical output regardless of platform. That directly serves the "same core everywhere" principle and reduces exposure to `RISK-001`.

## Alternatives considered

### markdown-it

- **Pros:** fast; mature; large plugin ecosystem; used by well-known projects.
- **Cons:** its plugin model works on the token stream, which is less convenient for the tree-shaped queries the outline and scroll-sync features need; sanitisation is a separate concern bolted on afterwards.
- **Why rejected:** the tree access and the integrated sanitisation stage are worth more here than the throughput difference, which is irrelevant at document sizes this application targets.

### marked

- **Pros:** minimal; very fast; tiny bundle.
- **Cons:** explicitly does not sanitise, and its own documentation directs users to an external sanitiser; extension model is limited to renderer overrides.
- **Why rejected:** requirements 2, 3, and 5 are all unmet.

### Write a parser

- **Pros:** total control; educational; in the spirit of the project.
- **Cons:** CommonMark's specification is large and full of edge cases that exist precisely because they were encountered in real documents. Correctness here is the product; a subtly wrong parser is worse than no product.
- **Why rejected:** the reinvention this project signed up for is the _viewer_, not the parser. Recorded explicitly so the boundary of "reinvent the wheel" is a decision rather than a drift.

### A native (Rust) parser such as pulldown-cmark

- **Pros:** fast; would live in the shell layer.
- **Cons:** unavailable in the web build, so it would produce two different renderers and two different outputs — violating the "same core everywhere" principle and, worse, coupling the pipeline to the shell that ADR-0001 has not chosen.
- **Why rejected:** directly contradicts the project's core architectural premise.

## Consequences

### Positive

- Extension is additive; the pipeline is closed for modification.
- Sanitisation is structural rather than advisory.
- The pipeline is unit-testable with no browser, and a fixture corpus makes any change to rendering visible as an explicit diff.

### Negative

- The unified ecosystem is many small packages; each addition is a supply-chain decision requiring its own justification.
- The tree-based approach is more indirect than "call `render(markdown)`" for a contributor meeting it for the first time.

### Neutral

- Syntax highlighting uses `rehype-highlight`. Language coverage is deliberately limited to a curated set; adding a language is a config change, not code.

## Compliance

- A unit test asserts that the composed pipeline includes the sanitisation stage. It fails if the stage is removed.
- A security test renders a fixture corpus of hostile inputs — `<script>`, `javascript:` URLs, event-handler attributes, `<iframe>`, SVG-embedded script — and asserts none survive. See [`security.md`](../../standards/security.md).
- Any change to the sanitisation schema requires an ADR and a security review.
- Snapshot tests over the fixture corpus make any rendering change explicit in the diff.

## Unverified claims

None. Each stage's role is documented behaviour of the respective package. **Note for implementation:** exact package versions are pinned when Phase 1 begins, and each is verified against its own documentation at that time rather than assumed from this record.

## Revisit when

A required feature cannot be expressed as a plugin, or the sanitisation schema must be widened enough that the security review cannot justify it.
