# ADR-0007: Parse raw HTML rather than discard it

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.
- **Amends:** [ADR-0003](ADR-0003-markdown-pipeline.md) (adds one stage; does not supersede it)

## Context

The pipeline of [ADR-0003](ADR-0003-markdown-pipeline.md) was implemented and smoke-tested on the first day of Phase 1. The test surfaced something the ADR had not anticipated:

**`remark-rehype` does not parse raw HTML into tree nodes.** With `allowDangerousHtml: true` it passes HTML through as opaque `raw` nodes, and `rehype-stringify` — correctly, with its default settings — drops them. The result is that _all_ inline and block HTML disappears from the rendered document.

Measured on the smoke corpus:

| Input                                              | Rendered before this decision                    |
| -------------------------------------------------- | ------------------------------------------------ |
| `<details><summary>More</summary>Hidden</details>` | `<p>Hidden</p>` — the disclosure widget vanished |
| `Press <kbd>Ctrl</kbd>`                            | `<p>Press Ctrl</p>`                              |
| `H<sub>2</sub>O`                                   | `<p>H2O</p>`                                     |
| `line one<br>line two`                             | `<p>line oneline two</p>` — words joined         |
| `<div align="center">`                             | content unwrapped                                |

This is `RISK-005` (_sanitisation breaks legitimate content_) arriving earlier and by a different route than expected: not the sanitiser being too strict, but raw HTML never reaching the sanitiser at all.

It matters because collapsible `<details>` sections, `<kbd>`, `<sub>`/`<sup>`, and `<br>` are ordinary in the README and specification files this product exists to display. A viewer that silently joins two lines into one is not rendering the document; it is rendering a different document.

## Decision

**We will add `rehype-raw` between `remark-rehype` and `rehype-sanitize`, so that raw HTML is parsed into real tree nodes and then sanitised like any other content.**

The stage order becomes:

```
remark-parse -> remark-gfm -> remark-frontmatter
  -> remark-rehype (allowDangerousHtml)
  -> rehype-raw            <- NEW: raw HTML becomes tree nodes
  -> rehype-sanitize       <- unchanged, and now actually sees that HTML
  -> rehype-highlight
  -> placeholder + external-link plugins
  -> rehype-stringify
```

## Rationale

- **The sanitiser can only protect what it can see.** Dropping raw HTML at stringify time is safe by accident, not by design: safety comes from content never being parsed, which also means legitimate content is never rendered. Parsing then sanitising makes the safety property explicit and the schema the single control.
- **The schema was already written for this.** [ADR-0003](ADR-0003-markdown-pipeline.md) mandates sanitisation as a tree stage precisely so that malformed HTML cannot be re-parsed differently by the browser. That guarantee only pays off if the HTML is in the tree.
- **Verified, not assumed.** After the change, the hostile corpus was re-run. Every entry is still neutralised:

| Hostile input                                | Result                     |
| -------------------------------------------- | -------------------------- |
| `<script>alert(1)</script>`                  | removed                    |
| `<img src=x onerror="alert(1)">`             | event handler removed      |
| `<svg><script>…</script></svg>`              | removed                    |
| `<iframe src="https://evil.test">`           | removed                    |
| `<div onclick="alert(1)">`                   | handler removed, text kept |
| `<div style="background:url(javascript:…)">` | style removed              |
| `<form action="…"><button>`                  | form and button removed    |
| `<a href="data:text/html,…">`                | `href` removed             |
| `<object data="…">`                          | removed                    |
| `<meta http-equiv="refresh">`                | removed                    |

And every entry in the `preserve` corpus now survives: `details`, `summary`, `kbd`, `sub`, `sup`, `br`, `align`, inline `code`.

## Alternatives considered

### Leave raw HTML dropped

- **Pros:** maximum safety margin; the sanitiser becomes pure defence in depth; no new dependency.
- **Cons:** breaks common, legitimate documents. `<br>` joining two lines is a silent corruption of the author's text — the worst class of rendering bug, because the reader cannot tell it happened.
- **Why rejected:** the product's job is to render the document the author wrote. Safety achieved by not rendering is not safety, it is absence.

### Allow-list a few tags by pre-processing the source with a regular expression

- **Pros:** no new dependency.
- **Cons:** parsing HTML with regular expressions is the canonical way to build a security hole. It also duplicates, badly, what a real parser already does.
- **Why rejected:** strictly worse than the dependency it avoids.

### Render raw HTML unsanitised for "trusted" documents

- **Pros:** perfect fidelity.
- **Cons:** requires a trust flag, and [`security.md`](../../standards/security.md) already states why that flag would eventually be set by someone who did not read the file.
- **Why rejected:** contradicts an accepted standard.

## Consequences

### Positive

- Documents with common inline HTML render as their authors intended.
- The sanitisation schema becomes the single, testable control over what HTML is permitted, which is what ADR-0003 intended all along.
- The `preserve` corpus now has real content to protect, giving `RISK-005` a working counterweight.

### Negative

- **The attack surface genuinely grows.** Before, no author-supplied HTML reached the tree; now it does, and only the schema stands between it and the reader. This is a real trade, not a free win.
- One more runtime dependency (`rehype-raw`), and one more stage on the render path.
- A known cosmetic artefact: a hostile `<input>` outside a form is rewritten into a disabled checkbox by the schema's task-list constraint. It is inert — no form, no submit, no handler — but it is visible. Recorded rather than hidden.

### Neutral

- No change to the public API of `renderMarkdown`.

## Compliance

- The `hostile` fixture corpus runs on every pull request and must produce no executable content.
- The `preserve` fixture corpus runs alongside it and must keep every listed element. **Both are required**: a change that makes one pass by breaking the other is not a fix.
- A unit test asserts the sanitisation stage is present in the composed pipeline.
- Any widening of the schema requires a new ADR and a security review.

## Unverified claims

None. Every claim above was produced by running the pipeline on the corpus described, on 2026-08-18.

## Revisit when

A hostile input is found that this schema admits, or the `preserve` corpus needs widening beyond what a security review will accept.

## Note on numbering

[ADR-0001](ADR-0001-runtime-shell.md) originally reserved the number 0007 for the Phase 3 shell spike result. That forward reference has been updated to name the spike's ADR by role rather than by number, since numbers are assigned when a record is written and never reused.
