# Components and styles

Implements [ADR-0005](../architecture/decisions/ADR-0005-styling-strategy.md).

---

## 1. The rule that matters most

**The second time a markup or style structure appears, it is extracted — in that same pull request.**

Not noted for later. Not "when we have three". The second occurrence. Duplication is cheapest to remove at the moment you create it, and it never gets cheaper.

- Markup repeated → a component.
- Styles repeated → a mixin or a token.
- Logic repeated → a composable or a domain function.

## 2. Two styling contexts

| Context                                        | Where            | Mechanism                                               |
| ---------------------------------------------- | ---------------- | ------------------------------------------------------- |
| **Chrome** — toolbar, sidebar, dialogs, panels | Vue components   | `<style scoped lang="scss">`                            |
| **Document** — pipeline output                 | `.markdown-body` | One unscoped stylesheet, `ui/styles/markdown-body.scss` |

The second is unavoidable: the pipeline emits plain HTML with no scoping attributes. Confining it to a single, clearly named file keeps the exception reviewable. **`.markdown-body` is the only unscoped stylesheet in the project.** A second one is a review rejection.

## 3. Design tokens

Two tiers, as CSS custom properties. Components use tier 2 only.

```scss
// ui/styles/tokens/_primitives.scss — tier 1. Never referenced by a component.
:root {
  --ml-color-neutral-0: #ffffff;
  --ml-color-neutral-200: #e4e7ec;
  --ml-color-neutral-600: #5b6472;
  --ml-color-neutral-900: #111318;
  --ml-color-accent-500: #4c6ef5;

  --ml-space-1: 0.25rem;
  --ml-space-2: 0.5rem;
  --ml-space-3: 0.75rem;
  --ml-space-4: 1rem;
  --ml-space-6: 1.5rem;
  --ml-space-8: 2rem;

  --ml-radius-sm: 4px;
  --ml-radius-md: 8px;

  --ml-font-sans: system-ui, sans-serif;
  --ml-font-mono: ui-monospace, monospace;

  --ml-size-text-sm: 0.875rem;
  --ml-size-text-md: 1rem;
  --ml-size-text-lg: 1.25rem;
}
```

```scss
// ui/styles/tokens/_semantic.scss — tier 2. What components use.
:root {
  --ml-color-surface: var(--ml-color-neutral-0);
  --ml-color-surface-raised: var(--ml-color-neutral-0);
  --ml-color-text-primary: var(--ml-color-neutral-900);
  --ml-color-text-muted: var(--ml-color-neutral-600);
  --ml-color-border: var(--ml-color-neutral-200);
  --ml-color-interactive: var(--ml-color-accent-500);

  --ml-space-gutter: var(--ml-space-4);
  --ml-space-stack: var(--ml-space-3);
  --ml-radius-control: var(--ml-radius-sm);
}

[data-theme='dark'] {
  --ml-color-surface: var(--ml-color-neutral-900);
  --ml-color-text-primary: var(--ml-color-neutral-0);
  // ...only tier 2 is rebound; tier 1 never changes
}
```

Rules:

- Components reference tier 2 only. A tier 1 reference in a component is a review rejection.
- **No literal design values in components.** No `#333`, no `12px`, no `border-radius: 4px`. Stylelint enforces this.
- A theme is a set of tier 2 bindings. If a theme requires editing a component, ADR-0005 has failed — report it as a finding rather than working around it.
- The `--ml-` prefix prevents collision with anything a rendered document might inject.

## 4. Mobile-first

**Base styles target the smallest viewport. Every media query is `min-width`. There are no `max-width` queries in this codebase.** Stylelint enforces it.

```scss
// WRONG — desktop-first, overrides flow downward, specificity fights follow
.editor-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

// RIGHT — mobile-first, overrides flow upward, one direction
.editor-layout {
  display: grid;
  grid-template-columns: 1fr; // stacked: the base case

  @include from('md') {
    grid-template-columns: 1fr 1fr; // side by side: the enhancement
  }
}
```

Breakpoints are named and used only through the mixin:

```scss
$breakpoints: (
  'sm': 480px,
  'md': 768px,
  'lg': 1024px,
  'xl': 1440px,
);

@mixin from($name) {
  @media (min-width: map.get($breakpoints, $name)) {
    @content;
  }
}
```

Raw pixel values in a media query are a review rejection.

## 5. Component design

### Presentational vs. container

|                        | Presentational        | Container                    |
| ---------------------- | --------------------- | ---------------------------- |
| Receives               | Props                 | Injected ports, route params |
| Sends                  | Emitted events        | Calls use cases              |
| Knows about files      | No                    | Yes                          |
| Testable without mocks | Yes                   | Needs adapters               |
| Naming                 | `DocumentToolbar.vue` | `DocumentView.vue`           |

Most components are presentational. Containers are few, thin, and near the top of the tree.

### Rules

- One component per file, one responsibility per component.
- If the template has more than one clear region and those regions change for different reasons, split it.
- Props are typed and documented; optional props have explicit defaults.
- Emits are declared and typed.
- A presentational component **never** injects a port, calls a use case, or touches a store.
- Slots for composition; a `variant` prop is not a substitute for a slot when the difference is structural.

### Class naming

BEM within a component's scoped block. Scoping already prevents collisions, so BEM is here for readability, not isolation:

```vue
<template>
  <div class="toolbar">
    <button class="toolbar__action toolbar__action--primary">…</button>
  </div>
</template>
```

- No styling by element selector inside a component (`div > span`), except inside `.markdown-body`, where there are no classes to hook.
- No `!important`. If you need it, the cascade is wrong; fix the cause.
- No deep selectors (`:deep()`) into a child component. That breaks encapsulation — expose a prop or a slot instead.

## 6. Accessibility

Not a Phase 5 afterthought — the audit is in Phase 5, but the practice is from the first component.

- Semantic elements first. A `<div>` with a click handler is a bug; `<button>` exists.
- Every interactive element is keyboard reachable, in a sensible order, with a visible focus indicator.
- Colour is never the only carrier of meaning.
- Contrast meets WCAG 2.1 AA. Token pairs are checked when defined, not at audit time.
- Images from documents carry their alt text through the pipeline unchanged.
- Respect `prefers-reduced-motion`.

## 7. Checklist before opening a pull request

- [ ] No literal colour, spacing, radius, or font-size value in any component.
- [ ] No `max-width` media query.
- [ ] No structure duplicated from elsewhere.
- [ ] No `!important`, no `:deep()`.
- [ ] Presentational components inject nothing.
- [ ] Works at 320 px width.
- [ ] Keyboard reachable with a visible focus indicator.
- [ ] Correct in both light and dark themes.
