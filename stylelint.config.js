/**
 * Enforces ADR-0005 and docs/standards/scss-and-components.md.
 *
 * Written as JS rather than JSON so each exception can carry its reason. An
 * exception without a written reason is indistinguishable from a rule someone
 * silenced to get a green build.
 */
export default {
  extends: ['stylelint-config-standard-scss', 'stylelint-config-recommended-vue/scss'],

  rules: {
    // No colour literals in components. Themes are token bindings (ADR-0005).
    'color-no-hex': [
      true,
      { message: 'Use a semantic design token, not a colour literal (ADR-0005).' },
    ],

    // No absolute design values. `em` and `%` are relational rather than
    // absolute, so they are not matched here — `font-size: 0.9em` inside a code
    // block scales with its context and is not a token candidate.
    'declaration-property-value-disallowed-list': {
      '/^(margin|padding|gap|top|right|bottom|left|border-radius|font-size)/': [
        '/^[0-9.]+(px|rem)$/',
      ],
    },

    // Mobile-first only. A max-width query is a design error, not a preference.
    'media-feature-name-disallowed-list': ['max-width', 'max-height'],

    'declaration-no-important': true,
    'scss/at-rule-no-unknown': true,
    'selector-class-pattern':
      '^(ml-|markdown-body|hljs)?[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
    'custom-property-pattern': '^ml-[a-z0-9]+(-[a-z0-9]+)*$',

    // Prettier owns whitespace; these only produce disagreements in review.
    'custom-property-empty-line-before': null,
    'no-descending-specificity': null,
    'value-keyword-case': [
      'lower',
      // Font family names are proper nouns. Lowercasing them is wrong.
      { ignoreKeywords: ['Roboto', 'Menlo', 'Consolas', 'Segoe UI', 'SF Mono', 'Cascadia Code'] },
    ],
  },

  overrides: [
    {
      // Tier 1 tokens are where raw values are supposed to live. That is the
      // whole point of the tier (ADR-0005).
      files: ['src/ui/styles/tokens/*.scss', 'src/ui/styles/_breakpoints.scss'],
      rules: {
        'color-no-hex': null,
        'declaration-property-value-disallowed-list': null,
      },
    },
    {
      // `visually-hidden` uses the standard 1px clip idiom. Those pixels are
      // not a design value — they are the technique, and changing them to a
      // token would break screen-reader behaviour.
      files: ['src/ui/styles/_mixins.scss'],
      rules: { 'declaration-property-value-disallowed-list': null },
    },
    {
      // The document body styles elements the pipeline emits, which carry no
      // classes to match against.
      files: ['src/ui/styles/markdown-body.scss'],
      rules: { 'selector-class-pattern': null },
    },
  ],
};
