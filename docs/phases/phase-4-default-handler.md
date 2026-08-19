# Phase 4 — Default handler

- **Status:** Not started · **Blocked by:** Phase 3
- **Goal:** double-click a `.md` file, and it opens here, rendered.
- **Size:** M

## Why this phase exists

This is the requirement that justified building a native application at all. Everything before it was necessary groundwork; this is the payoff.

## In scope

### Registration, per platform

- **Linux:** a `.desktop` entry with the correct MIME type (`text/markdown`), registered through the desktop database.
- **Windows:** file-type registration under the installer, with `.md` and `.markdown` extensions.
- **macOS:** `CFBundleDocumentTypes` in the application bundle, declaring the handled UTI.

The chosen shell provides tooling for all three; the exact mechanism is filled in once the shell ADR lands.

### Launch handling

- **Cold start:** the file path arrives as a launch argument; open it directly in preview with no intermediate window.
- **Warm start:** a second file opened while running is routed to the existing instance, not a new process. This is the case most often broken, and it is where the manual matrix earns its keep.
- **Multiple files:** defined behaviour — new window or new tab — decided by spec before implementation.

### First-run experience

- Offer to become the default handler. Ask once, remember the answer, and make it reversible in preferences.
- Never claim the association silently. Taking over a file type without asking is hostile, however convenient.

### Uninstall

- Deregister cleanly. Leaving `.md` files pointing at a removed application is the kind of mess that makes people distrust a tool permanently.

## Out of scope

Additional file extensions beyond `.md` and `.markdown`, protocol handlers, and shell-context-menu integration.

## Exit criteria

- [ ] After install, `.md` files show the application icon and open in preview on all three operating systems.
- [ ] Opening a second file while running routes to the existing instance.
- [ ] Uninstall removes the association cleanly.
- [ ] The full matrix passes on all three operating systems: fresh install, upgrade over a previous version, uninstall, second instance, and the case where another application already holds the association.
- [ ] First run asks before claiming the association, and the choice is reversible.

## Risks

| Risk                                                       | Mitigation                                                                                                 |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Linux desktop environments differ in association behaviour | Test on at least GNOME and KDE; record what was and was not verified                                       |
| Upgrades lose or duplicate the association                 | The upgrade path is an explicit matrix row, not an assumption                                              |
| macOS requires signing before association behaves normally | Verify early in the phase; if true, some verification moves to Phase 6 and that dependency is recorded now |

## Open questions

- Multiple files at once: new window, or tabs? Needs a spec. Tabs may imply a multi-document session model that Phase 2 deliberately excluded.
- Is `.markdown` worth registering, or does it invite conflict with other tools for negligible benefit?

## Retrospective

_Written when the phase closes._
