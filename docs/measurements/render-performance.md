# Render performance

Measurements that back the budgets in [`ROADMAP.md`](../../ROADMAP.md) and the threshold in [SPEC-001 D-3](../specs/SPEC-001-open-and-render-document.md).

Reproduce with `npm run measure:render`. Record the machine every time — a number without a machine is not a measurement.

---

## 2026-08-18 — Phase 1 baseline

**Machine.** Linux container, Node v22.22.2, pipeline loaded through Vite's SSR transform (unbundled). **Budget: 500 ms. Median of 5 runs.**

> `UNVERIFIED:` these are Node numbers, not browser numbers. The pipeline is pure JavaScript, so the shape of the results should carry across, but absolute values in a bundled browser build are unmeasured. Resolve by re-running the equivalent measurement in a headless browser against the production bundle, before Phase 2 sets its own budget.

### Real documents — this repository's own prose

| Document                             |   KB | Median ms | Within budget |
| ------------------------------------ | ---: | --------: | :-----------: |
| `CLAUDE.md`                          | 12.1 |      60.0 |      yes      |
| `ROADMAP.md`                         |  8.0 |      29.0 |      yes      |
| `README.md`                          |  3.6 |      13.5 |      yes      |
| `docs/standards/code-standards.md`   |  7.0 |      32.4 |      yes      |
| all of `docs/standards` concatenated | 30.7 |     148.3 |      yes      |

Documents of the kind this product exists to read sit comfortably inside the budget, with roughly a 3× margin.

### Prose-dominant documents

|  KB | Median ms | Within budget |
| --: | --------: | :-----------: |
|  10 |      41.8 |      yes      |
|  25 |     112.6 |      yes      |
|  50 |     240.4 |      yes      |
| 100 |     492.0 | yes (barely)  |
| 200 |    1106.4 |    **no**     |

Scaling is close to linear: roughly **4.9 ms per KB**. The budget is exhausted at about **100 KB**.

### Table rows — the pathological shape

| Rows |   KB | Median ms | Growth                |
| ---: | ---: | --------: | --------------------- |
|  200 |  5.1 |      48.7 | —                     |
|  400 | 10.2 |      86.6 | 1.8× for 2× input     |
|  800 | 20.3 |     221.7 | 2.6× for 2× input     |
| 1600 | 40.7 |    1064.5 | **4.8× for 2× input** |

**This is superlinear, and it is the most important finding of the phase.** A 40 KB document made of table rows costs more than twice what a 100 KB prose document costs. Growth approaching 4.8× for a doubling of input is quadratic behaviour.

Isolated by stage, the cost is in `remark-parse` with `remark-gfm` — the parse stage alone reproduces it. `rehype-raw` (added by [ADR-0007](../architecture/decisions/ADR-0007-raw-html-in-markdown.md) on the same day) is **not** the cause; the pipeline shows the same curve with that stage removed.

> `UNVERIFIED:` whether this is a known upstream defect. A search found related performance reports against `remark-gfm`, but none that confirms this specific quadratic in table parsing, and the closest issue was closed as a duplicate without analysis. Resolve by building a minimal reproduction against `micromark-extension-gfm-table` and searching or filing upstream. Until then, treat the behaviour as measured fact and the cause as unconfirmed.

## Consequences for the product

A single byte-size threshold is not sufficient, because the two curves cross: 40 KB of tables is slower than 100 KB of prose. The guard is therefore two-part, and both numbers come from the tables above:

| Signal        | Threshold  | Derived from                                                                             |
| ------------- | ---------- | ---------------------------------------------------------------------------------------- |
| Document size | **100 KB** | The prose row where 492 ms nearly exhausts the 500 ms budget                             |
| Table rows    | **800**    | The row where growth turns clearly superlinear (221.7 ms, and 4.8× at the next doubling) |

Implemented in `src/domain/document/render-cost.ts`. Above either threshold the reader is warned before rendering, rather than the tab being frozen without explanation.

This also closes the denial-of-service row in [`security.md`](../standards/security.md) for Phase 1: a document engineered to be slow now produces a warning instead of a hang.

## What to measure next

- The same corpus in a headless browser against the production bundle (resolves the first marker above).
- Whether pinning a newer `micromark-extension-gfm-table` changes the table curve (resolves the second).
- Phase 2: keystroke-to-preview latency, which is a different measurement with a different budget.
