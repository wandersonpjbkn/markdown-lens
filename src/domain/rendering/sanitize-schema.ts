import { defaultSchema } from 'rehype-sanitize';
import type { Options as SanitizeSchema } from 'rehype-sanitize';

/**
 * The sanitisation schema.
 *
 * A `.md` file is untrusted input (docs/standards/security.md). This schema is
 * the control that makes rendering one safe. It may be extended for specific
 * reviewed cases; it may never be removed or bypassed (ADR-0003).
 *
 * Every widening below is deliberate and justified. Anything not listed here is
 * removed, including `<script>`, event-handler attributes, `javascript:` URLs,
 * and inline styles.
 */
export const SANITIZE_SCHEMA: SanitizeSchema = {
  ...defaultSchema,

  attributes: {
    ...defaultSchema.attributes,

    // Fenced code carries its language so the highlighter (which runs after
    // sanitisation) can pick a grammar. Restricted to the `language-` prefix so
    // an author cannot inject arbitrary class names into the document.
    code: [['className', /^language-./]],

    // Relative image sources survive sanitisation so the placeholder plugin can
    // see them and explain why they did not resolve (SPEC-001 D-1). Without
    // this the reader would get a silent gap.
    img: [...(defaultSchema.attributes?.['img'] ?? []), 'alt', 'title'],

    a: [...(defaultSchema.attributes?.['a'] ?? []), 'title'],
  },

  // `input` is allowed only as the disabled checkbox GFM task lists produce.
  // Its `disabled` and `type` attributes are constrained below.
  tagNames: [...(defaultSchema.tagNames ?? [])],

  // Remove these elements WITH their content. The default schema strips only
  // `script`, which leaves the text inside `<style>` and `<textarea>` to be
  // rendered as visible body text — inert, but wrong, and it looks like a bug
  // in the viewer. Found by the hostile corpus on 2026-08-18.
  strip: ['script', 'style', 'textarea', 'title', 'noscript', 'template'],

  protocols: {
    ...defaultSchema.protocols,
    // Deliberately narrower than the default: no `irc`, no `xmpp`.
    href: ['http', 'https', 'mailto'],
    src: ['http', 'https'],
  },
};

// GFM task list checkboxes: allow the exact shape remark-gfm emits, nothing more.
SANITIZE_SCHEMA.attributes = {
  ...SANITIZE_SCHEMA.attributes,
  input: [
    ['type', 'checkbox'],
    ['disabled', true],
    ['checked', true, false],
  ],
};
