# Testing strategy

Tests exist to make change safe. A test that breaks when the implementation changes but the behaviour does not is a liability, not an asset.

---

## Shape

```
        /\        End-to-end — few
       /  \       Full application in a real browser. Critical paths only.
      /----\
     /      \     Component — some
    /        \    Rendered behaviour through the public interface.
   /----------\
  /            \  Unit and contract — many
 /              \ Domain logic, use cases, port contracts. Fast, no DOM.
/________________\
```

## Layers

### Domain — unit tests

- Pure functions. No mocks, because there is nothing to mock.
- The rendering pipeline is tested against the fixture corpus.
- Value objects and entities are tested for their invariants.

### Ports — contract tests

The mechanism described in [`ports-and-adapters.md` §6](../architecture/ports-and-adapters.md#6-contract-test-suites). One suite per port, executed against **every** implementation, including the in-memory one.

This is not optional and not a nicety: it is the only thing that makes the Liskov guarantee in [CLAUDE.md §4](../../CLAUDE.md#4-solid-applied-here) enforceable. Without it, "all adapters behave alike" is a sentence in a document.

A port merged without a contract suite is an incomplete change.

### Application — use case tests

- Wired against in-memory adapters. Real logic, fake platform.
- Test the observable outcome, not the sequence of internal calls. Asserting that a use case called a method in a particular order tests the implementation, and will break on every refactor.

### Components — behaviour tests

- Render, interact, assert on what a user could perceive.
- **Do not** assert on internal state, emitted-event counts, or CSS class names that carry no user-visible meaning.
- Every state gets a test: empty, loading, error, and the degraded-capability variants.

### End-to-end

Few, and only for paths where failure is unacceptable:

- Open a file and see it rendered.
- Edit, save, reopen, and see the change persisted.
- Open from the operating system and land in preview (Phase 4 onward).

## The fixture corpus

The most valuable test asset in the project. It lives in `tests/fixtures/` and grows whenever a rendering bug is found.

| Fixture set   | Purpose                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commonmark/` | Baseline conformance                                                                                                                                    |
| `gfm/`        | Tables, task lists, strikethrough, autolinks                                                                                                            |
| `hostile/`    | Injection attempts. **Every entry must be neutralised.**                                                                                                |
| `preserve/`   | Legitimate formatting that **must survive** sanitisation — the counterweight to `hostile/`, and the reason the sanitiser cannot simply be made stricter |
| `large/`      | Performance measurement                                                                                                                                 |
| `edge/`       | Empty file, BOM, no trailing newline, mixed line endings, deep nesting                                                                                  |

Snapshots over this corpus mean any pipeline change appears as an explicit diff in review, rather than as a surprise in production.

## What is not tested

Stated so the gaps are deliberate rather than accidental:

- Third-party library internals. Test your use of them, not them.
- Getters and setters with no logic.
- Type-level guarantees the compiler already provides.
- Exact visual appearance, except through the Phase 3 spike's screenshot diffing.

## Coverage

No target percentage. A number invites tests written to raise the number.

Instead, these are required:

- Every domain function has tests for its edge cases.
- Every port has a contract suite.
- Every use case has a happy path and its failure paths.
- Every component state, including the unglamorous ones.
- Every bug fix arrives with the test that would have caught it. **This one is non-negotiable** — it is what stops a codebase from re-breaking the same way.

## Practice

- **Test names read as sentences:** `rejects with FileNotFoundError when the reference does not resolve`.
- **Arrange, act, assert**, with blank lines between. One behaviour per test.
- **No logic in tests.** No loops, no conditionals. A test with a branch has two tests inside it.
- **Test builders over fixtures-by-hand** for entities, so a new required field does not break forty tests.
- **A failing test is never deleted or skipped to go green.** Fix the cause, or open an issue and mark it — see [CLAUDE.md §11](../../CLAUDE.md#11-never).

## Continuous integration

Every pull request runs: lint, type check, unit and contract tests, component tests, build, bundle-size check, and the uncertainty-marker check. End-to-end tests run on merge to the main branch.

A red build is not merged. There is no "it's just the flaky one" — a flaky test is a bug with a defined owner.
