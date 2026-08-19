# Phase 6 — Distribution

- **Status:** Not started · **Blocked by:** Phase 5 (partially — signing work may start during Phase 4)
- **Goal:** other people can install it, and keep it current, without trusting a stranger's binary.
- **Size:** M

## Why this phase exists

An unsigned installer that trips an operating system security warning will not be installed by anyone sensible, and should not be. Distribution is where a working application becomes software other people can actually use.

## In scope

### Code signing and notarisation

- **macOS:** Developer ID signing and notarisation. Requires a paid Apple Developer account — **a hard external dependency; start the account process before the phase, not during it.**
- **Windows:** Authenticode signing. Requires a certificate; evaluate the options and cost, and record the choice in an ADR.
- **Linux:** GPG-signed repository metadata for `.deb`; checksums and signatures published alongside every artefact.

### Packaging

- Linux: `.deb` and `.AppImage`.
- Windows: `.msi` or `.exe`, per the chosen shell's tooling.
- macOS: `.dmg`.
- File associations from Phase 4 registered correctly by every installer.

### Auto-update

- Signature verification before applying any update. **Non-negotiable** — an update channel without verification is a remote code execution feature with a friendly name.
- Rollback on failed update.
- User control: check automatically, prompt, or never.

### Release automation

- Tag triggers the full build matrix, signing, and artefact publication.
- Changelog generated from Conventional Commit messages.
- No manual step between tag and published release. A release process with a manual step is a release process that is skipped when it matters.

### Project website

Built with markdown-lens rendering the repository's own documentation. Dogfooding, and the most honest demonstration available.

## Out of scope

App-store distribution (Microsoft Store, Mac App Store, Snap, Flathub) — each is a separate submission process with its own ADR. Telemetry: a non-goal for now; if ever added, it requires an ADR and is opt-in.

## Exit criteria

- [ ] Signed installers install with no security warning on all three platforms.
- [ ] Auto-update verifies signatures and rolls back cleanly on failure.
- [ ] Tagging a release produces every artefact with no manual step.
- [ ] Checksums and signatures are published for every artefact.
- [ ] The documentation site is rendered by markdown-lens itself.
- [ ] A verified install-from-scratch walkthrough exists for each platform.

## Risks

| Risk                                                    | Mitigation                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Signing certificates cost money and take time to obtain | Start the process early; the phase cannot compress this                                    |
| Notarisation rejects the bundle for opaque reasons      | Test notarisation on a throwaway build well before the release                             |
| Auto-update bricks an installation                      | Rollback tested deliberately, including the interrupted-download case                      |
| Secrets leak through CI                                 | Signing secrets in the CI secret store only; never in the repository, never echoed in logs |

## Open questions

- Which Windows certificate type? EV certificates avoid SmartScreen warnings but cost more and need hardware. Needs an ADR with real prices.
- Is a self-hosted update server needed, or does the release hosting suffice?

## Retrospective

_Written when the phase closes._
