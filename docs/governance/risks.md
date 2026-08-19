# Risk register

Risks that could change the project's direction or invalidate a decision. Reviewed at every phase boundary; a phase does not close without a pass over this file.

**Severity** = impact if it occurs. **Likelihood** = current best judgement, and it is a judgement, not a measurement.

---

## RISK-001 — Rendering divergence on Linux (WebKitGTK)

- **Severity:** High · **Likelihood:** Medium · **Status:** Open · **Owner:** Wanderson · **Phase:** 3

**Description.** If Tauri is chosen, Linux renders through WebKitGTK while Windows and macOS use their own engines. Divergence in font rendering, recent CSS features, or print-to-PDF would break the product principle that a document looks the same everywhere.

**Impact.** Directly attacks vision principle 5. In the worst case it forces a shell change after the native adapters are written.

**Mitigation.** The entire [ADR-0001](../architecture/decisions/ADR-0001-runtime-shell.md) spike exists to measure this before committing. Rendering fidelity carries the highest weight (35%) in the decision criteria. The ports architecture keeps a reversal to the cost of `adapters/native/`.

**Trigger to escalate.** The spike shows a fidelity difference beyond the threshold agreed before the spike began.

---

## RISK-002 — Browser file-access support does not improve

- **Severity:** Medium · **Likelihood:** High · **Status:** Accepted · **Owner:** Wanderson · **Phase:** 1

**Description.** The File System Access API sits near 26.89% global usage, absent from Firefox and Safari, with Mozilla's stated position being that it is harmful. It is unlikely to improve soon.

**Impact.** Web users on Firefox and Safari cannot save back to the file they opened.

**Mitigation.** [ADR-0006](../architecture/decisions/ADR-0006-web-file-access-degradation.md) designs for this rather than around it. Reading — the primary use case — works everywhere.

**Status note.** Accepted, not open. This is a constraint of the platform, not a problem to solve. Recorded so nobody re-discovers it as a surprise.

---

## RISK-003 — Scope drift into an editor

- **Severity:** High · **Likelihood:** Medium · **Status:** Open · **Owner:** Wanderson · **Phase:** all

**Description.** Editing features are individually reasonable and collectively fatal. Each request ("just a formatting toolbar", "just tabs") is small; together they produce the tool this project exists to avoid.

**Impact.** The product loses its reason to exist, and the reading experience degrades to accommodate editing architecture.

**Mitigation.** The non-goals table in [`vision.md`](../vision.md); every feature tied to a phase; a spec required before implementation. The mechanism is that *no* is a written decision, not a mood.

**Trigger to escalate.** Two consecutive phases where editing features outnumber reading features.

---

## RISK-004 — Architectural indirection outweighs its benefit

- **Severity:** Medium · **Likelihood:** Low · **Status:** Open · **Owner:** Wanderson · **Phase:** 1–3

**Description.** Ports and adapters cost real ceremony for a small application. If the project ever drops either the web or the native target, the boundary loses its justification and becomes cargo cult.

**Impact.** Slower development, higher barrier for contributors, for a benefit no longer being collected.

**Mitigation.** The cost is acknowledged openly in [`ports-and-adapters.md` §8](../architecture/ports-and-adapters.md#8-known-tension-recorded-honestly), and [ADR-0004](../architecture/decisions/ADR-0004-ports-and-adapters.md) names the exact condition for revisiting it.

**Trigger to escalate.** Either target is abandoned, or Phase 3 shows the boundary did not actually contain the shell change.

---

## RISK-005 — Sanitisation breaks legitimate content

- **Severity:** Medium · **Likelihood:** High · **Status:** Open · **Owner:** Wanderson · **Phase:** 1

**Description.** A sanitiser strict enough to be safe may strip formatting users legitimately rely on — inline HTML for layout, `<details>` blocks, embedded SVG.

**Impact.** Documents render incorrectly, and the obvious fix — loosening the schema — trades correctness for safety without anyone noticing the trade.

**Mitigation.** The `preserve/` fixture corpus exists specifically as the counterweight: content that **must survive** sanitisation, tested on every pull request. Schema changes require an ADR and a security review.

**Trigger to escalate.** More than two schema-widening requests in a single phase.

**Update, 2026-08-18 (Phase 1).** This risk materialised on day one, by an unexpected route: raw HTML was not reaching the sanitiser at all, so `<details>`, `<kbd>`, `<sub>`, and `<br>` were silently dropped. Resolved by [ADR-0007](../architecture/decisions/ADR-0007-raw-html-in-markdown.md), which parses raw HTML into the tree so the schema can judge it. The `preserve` corpus now has real content to defend, and the trade is explicit: the attack surface grew, and the schema is now the only control. Likelihood re-scored from Medium to **High** — the schema is exercised by every document containing inline HTML, not only by unusual ones.

---

## RISK-006 — Signing costs and delays block distribution

- **Severity:** Medium · **Likelihood:** Medium · **Status:** Open · **Owner:** Wanderson · **Phase:** 6

**Description.** macOS notarisation requires a paid Apple Developer account; Windows Authenticode requires a certificate, and an EV certificate requires hardware. Both cost money and take time.

**Impact.** Phase 6 stalls, or installers ship unsigned and trip security warnings — which for most users is indistinguishable from malware.

**Mitigation.** Start the account and certificate processes before Phase 6 opens. Evaluate cost early; if it is prohibitive, an ADR records the decision to ship unsigned with a clear installation guide, rather than pretending the problem away.

---

## RISK-007 — Single-maintainer project stalls

- **Severity:** Medium · **Likelihood:** Medium · **Status:** Accepted · **Owner:** Wanderson · **Phase:** all

**Description.** A side project with one maintainer competes with everything else in that person's life.

**Impact.** Phases stretch indefinitely; the project ends unfinished at a random point.

**Mitigation.** Phases are sized so each ends in something usable. Phase 1 alone is a deployed, working Markdown viewer. If the project stops at any phase boundary, what exists still works and is still useful. **This is the main reason phases are small.**

**Status note.** Accepted. Documented so the phase sizing is understood as deliberate risk management rather than caution for its own sake.

---

## RISK-008 — Table parsing is superlinear

- **Severity:** Medium · **Likelihood:** Confirmed · **Status:** Mitigated · **Owner:** Wanderson · **Phase:** 1

**Description.** Measured on 2026-08-18: GFM table parsing costs grow roughly quadratically with row count. A 40 KB document made of table rows takes 1064 ms to render — more than twice a 100 KB prose document. Growth reaches 4.8× for a doubling of input. Isolated to `remark-parse` with `remark-gfm`; the parse stage alone reproduces it, so [ADR-0007](../architecture/decisions/ADR-0007-raw-html-in-markdown.md)'s `rehype-raw` stage is not the cause.

**Impact.** Two distinct problems. A legitimate document with a large data table renders slowly for no reason the reader can see. And a document engineered to be slow is a denial-of-service vector — the row already anticipated in [`security.md`](../standards/security.md).

**Mitigation.** `assessRenderCost` in `domain/document/render-cost.ts` warns before rendering above 100 KB or 800 table rows. Both numbers are derived from the measurements in [`render-performance.md`](../measurements/render-performance.md), not chosen. The reader gets a warning and a choice instead of a frozen tab.

**Unresolved.** Whether this is a known upstream defect is `UNVERIFIED` — a search found related reports against `remark-gfm` but nothing confirming this specific curve, and the nearest issue was closed as a duplicate without analysis. Resolve by building a minimal reproduction against `micromark-extension-gfm-table` and searching or filing upstream.

**Trigger to escalate.** A real document from a user hits the warning, or Phase 2's incremental rendering cannot work around the curve.

---

## Closed risks

*None yet.*

## How to add one

Sequential ID, never reused. Every risk gets severity, likelihood, owner, mitigation, and either a trigger to escalate or an explicit acceptance. A risk without a mitigation or an acceptance is not a risk entry — it is an anxiety.
