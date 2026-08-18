# Definition of done

A change is done when **every** box below is checked. Not most. The pull request template mirrors this list; do not check a box you have not verified.

---

## Correctness

- [ ] It does what the issue or spec asked, and nothing more.
- [ ] Edge cases from the spec are handled.
- [ ] Error paths are handled, and error messages are useful to a user.
- [ ] No regression in existing behaviour.

## Architecture

- [ ] The dependency rule holds: nothing in `domain/` or `application/` imports a platform or a concrete adapter.
- [ ] Platform access goes through a port.
- [ ] No platform check outside `composition-root.ts`.
- [ ] New ports have a documented contract and a contract suite.
- [ ] The change matches the accepted ADRs, or supersedes one in the same pull request.

## Code quality

- [ ] Names follow [`code-standards.md`](code-standards.md) and use glossary vocabulary.
- [ ] Every identifier and comment is in English; no language mixing.
- [ ] No duplicated markup, styles, or logic — the second occurrence was extracted.
- [ ] No `any`, no `!` outside tests, no disabled lint rules.
- [ ] Comments explain why, not what, and exist only where the reason is non-obvious.
- [ ] Exported functions carry TSDoc.
- [ ] No commented-out code, no stray `console.log`.

## Styling and components

- [ ] No hardcoded design values; tier 2 tokens only.
- [ ] Mobile-first; no `max-width` media query.
- [ ] Works at 320 px width.
- [ ] Correct in both light and dark themes.
- [ ] Presentational components inject nothing.

## Accessibility

- [ ] Semantic elements; interactive elements are real controls.
- [ ] Keyboard reachable, sensible order, visible focus indicator.
- [ ] Colour is not the only carrier of meaning.
- [ ] Contrast meets WCAG 2.1 AA.

## Tests

- [ ] New behaviour has tests.
- [ ] A bug fix includes the test that would have caught it.
- [ ] Contract suites pass against every adapter.
- [ ] Tests assert observable behaviour, not implementation detail.
- [ ] All tests pass locally and in CI.

## Security

- [ ] Untrusted input passes through sanitisation.
- [ ] No new dependency without an ADR.
- [ ] No secret, token, or path assumption committed.
- [ ] Changes touching the pipeline or the sanitisation schema were reviewed against [`security.md`](security.md).

## Performance

- [ ] Applicable budgets from [`ROADMAP.md`](../../ROADMAP.md) are met.
- [ ] No new synchronous work on the render path.
- [ ] Large dependencies are lazy-loaded.

## Documentation

- [ ] Docs affected by the change are updated in the same pull request.
- [ ] New decisions are recorded as ADRs.
- [ ] New concepts are in the glossary.
- [ ] The phase document reflects the change, if it alters scope.

## Honesty

- [ ] Every `ASSUMPTION`, `UNVERIFIED`, and `IMPROVISED` marker in the diff is listed in the pull request description.
- [ ] Anything not verified is stated plainly, with how to verify it.
- [ ] Anything improvised is stated plainly, with what a proper solution looks like.
- [ ] Nothing is claimed to work that has not been observed working.

**The last section is the one that makes the rest trustworthy.** A change that quietly hides an assumption invalidates every other box on this list, because it means the boxes were checked by someone willing to check boxes they had not verified.
