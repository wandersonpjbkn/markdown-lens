# Security model

## The core premise

**A `.md` file is untrusted input.** Files arrive by chat, email, download, or AI generation. Markdown permits raw HTML by specification, so an unsanitised renderer is a script-injection vector — and inside a native shell, one running in a context with more privilege than a web page.

This is the project's primary security concern. Everything else follows from it.

## Threat model

### In scope

| Threat                         | Vector                                                                                  | Mitigation                                                                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Script injection               | Raw HTML, `<script>`, event-handler attributes, `javascript:` URLs, SVG-embedded script | `rehype-sanitize` as a mandatory pipeline stage ([ADR-0003](../architecture/decisions/ADR-0003-markdown-pipeline.md))                                                                                           |
| Data exfiltration              | Remote images or CSS used as beacons                                                    | Explicit policy on remote content — see below                                                                                                                                                                   |
| Privilege escalation           | Injected content reaching a native API                                                  | Ports expose only what the application needs; the shell's own security configuration is hardened in Phase 3                                                                                                     |
| Clickjacking of external links | `target="_blank"` without `rel`                                                         | `rel="noopener noreferrer"` on every external link                                                                                                                                                              |
| Path traversal                 | Crafted relative paths in links or images                                               | Path resolution confined to the file-system adapter, constrained to the opened document's directory                                                                                                             |
| Denial of service              | Pathological documents: deep nesting, enormous tables                                   | `assessRenderCost` warns before rendering above measured thresholds; never a silent freeze. See [RISK-008](../governance/risks.md) — this threat was measured and confirmed in Phase 1, not merely anticipated. |
| Supply chain                   | A compromised dependency                                                                | Every dependency requires an ADR; lockfile committed; automated advisory scanning                                                                                                                               |

### Out of scope

- Protecting a user from their own files. Opening a file you wrote is not a threat.
- Encryption at rest. The file on disk is the truth ([`vision.md`](../vision.md)); the operating system owns disk encryption.
- Authentication and authorisation. There are no accounts — a non-goal.
- Network security. There is no backend.

## Rules

### 1. Sanitisation is mandatory

`rehype-sanitize` runs in the pipeline, always, on every path. Its schema may be **extended** for specific reviewed cases — extending it requires an ADR and a security review. It may never be removed, bypassed, or made configurable by a user.

There is no "trusted document" mode. A flag that disables sanitisation will eventually be set by someone who did not read this file.

### 2. Remote content

Remote images and stylesheets can act as tracking beacons: opening a document silently reports that it was opened, and from where.

**Policy:** remote content is not loaded automatically. The user is told the document references remote resources and can load them for that document. The setting is per document, not global-and-forgotten.

> This policy is stated here as intent. It is implemented in Phase 1 for images and revisited in Phase 5 when export lands.

### 3. Links

- External links: `rel="noopener noreferrer"`, opened in a new context.
- `javascript:` URLs: removed by the sanitiser, and verified by the hostile corpus.
- Local file links: resolved through the file-system adapter only, never by handing a path to a platform API directly.

### 4. Native shell hardening (Phase 3)

Filled in once the shell ADR selects the shell. The principles are shell-independent:

- The web layer gets the minimum privilege that works.
- No general-purpose bridge that exposes arbitrary native calls to page context.
- Explicit allow-lists for whatever the shell's permission model provides.
- The content security policy is as strict as the application permits, and is not loosened without an ADR.

### 5. Dependencies

- Every runtime dependency requires an ADR, including its maintenance status and licence.
- The lockfile is committed. Builds are reproducible.
- Advisory scanning runs in CI; a high-severity advisory blocks a release.
- Prefer fewer, well-maintained packages over many small unmaintained ones.

### 6. Secrets

There are none in the application — no backend, no API keys. Signing secrets (Phase 6) live in the CI secret store, never in the repository, never echoed into logs.

## Verification

The `hostile/` fixture corpus is the primary control. Every entry must produce output containing no executable content. It grows whenever a new vector is identified — including vectors found in other Markdown renderers' advisories, which are free lessons.

The `preserve/` corpus is its counterweight: legitimate formatting that must survive sanitisation. Without it, every security failure has an easy "fix" that quietly breaks the product.

Both run on every pull request.

## Reporting a vulnerability

**Do not open a public issue.**

Report privately through the repository's security advisory feature. Expect an acknowledgement within a few days. Please include reproduction steps and, where possible, a minimal document that demonstrates the issue.

> This is a personal open-source project without a funded security team. The commitment is honest engagement and a fix, not an enterprise response time. Saying so plainly is better than publishing a promise that cannot be kept.
