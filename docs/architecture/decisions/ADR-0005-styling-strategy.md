# ADR-0005: Styling — SCSS with design tokens, mobile-first

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** 1
- **Deciders:** Wanderson P. J.

## Context

The application renders long-form documents and must support light and dark themes, user-selectable reading themes (Phase 5), and layouts from a phone-width browser window up to a wide desktop split view. The project's standards forbid duplicating markup and style structures.

Two forces pull in opposite directions: the _chrome_ (toolbar, sidebar, dialogs) is component-scoped, while the _rendered document_ is a stream of HTML the components never author and cannot attach scoped attributes to.

## Decision

**We will use SCSS with a two-tier design-token system exposed as CSS custom properties, mobile-first `min-width` media queries, `<style scoped>` for component chrome, and a single unscoped `.markdown-body` stylesheet for pipeline-generated content.**

### Token tiers

```scss
// Tier 1 — primitives. Raw values. Never referenced by a component.
--ml-color-slate-900: #0f172a;
--ml-space-4: 1rem;

// Tier 2 — semantic. What components actually use.
--ml-color-surface: var(--ml-color-slate-900);
--ml-color-text-primary: var(--ml-color-slate-50);
--ml-space-gutter: var(--ml-space-4);
```

Theming swaps tier 2. Components never touch tier 1, and never contain a literal value.

### Why CSS custom properties rather than SCSS variables

SCSS variables are resolved at build time and cannot be re-bound at runtime. Theme switching, `prefers-color-scheme`, and user-selected reading themes all require runtime re-binding. SCSS is retained for nesting, mixins, and build-time composition; the values themselves live in custom properties.

## Rationale

- **Mobile-first with only `min-width` queries** yields a single direction of override. Mixing `max-width` and `min-width` produces specificity conflicts that are tedious to debug and easy to reintroduce.
- **Scoped styles for chrome** enforce component encapsulation by default, matching the componentisation standard.
- **One unscoped `.markdown-body` sheet** is unavoidable: the pipeline emits plain HTML with no scoping attributes. Confining it to a single, clearly named file keeps the exception contained and reviewable.
- **Semantic tokens** mean a theme is a set of value bindings, not a parallel stylesheet.

## Alternatives considered

### Tailwind CSS

- **Pros:** fast iteration; no naming decisions; consistent spacing by construction.
- **Cons:** utility classes in templates fight the project's "extract the second occurrence" rule by making duplication invisible; typographic control over rendered Markdown still needs a plugin or hand-written CSS.
- **Why rejected:** the project's standards are explicitly about extracted, reusable structures.

### CSS Modules

- **Pros:** scoping without a framework feature; framework-agnostic.
- **Cons:** Vue SFCs already provide `<style scoped>`; adding modules is a second mechanism for the same job.
- **Why rejected:** redundant.

### CSS-in-JS

- **Pros:** dynamic styling in TypeScript; co-location.
- **Cons:** runtime cost against the cold-start budget; a styling approach that only works inside components, while `.markdown-body` is not inside one.
- **Why rejected:** cost without a matching benefit here.

### Plain CSS with custom properties, no preprocessor

- **Pros:** no build step for styles; native nesting now exists.
- **Cons:** mixins have no native equivalent, and the responsive and theming helpers this project needs are exactly what mixins express well.
- **Why rejected:** the preprocessor earns its place; native nesting alone does not cover the need.

## Consequences

### Positive

- Theming, including Phase 5 reading themes, is a token-binding change.
- Mobile-first is mechanically checkable: a `max-width` query is a lint failure.
- No hardcoded design values anywhere in components.

### Negative

- Two styling contexts (scoped chrome, unscoped document) must be understood by contributors. Documented in [`scss-and-components.md`](../../standards/scss-and-components.md).
- The token layer is indirection: changing a colour means editing a token, not a component. That is the point, and it still surprises people.

### Neutral

- Token names use the `--ml-` prefix to avoid collision with anything injected into the document.

## Compliance

- Stylelint rejects colour literals, `px` values outside the token definitions, and `max-width` media queries in component styles.
- Review rejects a second copy of any markup or style structure; the second occurrence becomes a component or a mixin in the same pull request.

## Unverified claims

None. The illustrative token block above is schematic; the authoritative token list lives in [`scss-and-components.md`](../../standards/scss-and-components.md).

## Revisit when

The token system exceeds roughly 150 semantic tokens, at which point a dedicated design-token tool is worth evaluating.
