import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';
import vueParser from 'vue-eslint-parser';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

/**
 * Platform packages. Only adapters/native and the composition root may name them.
 * ADR-0001 defers the shell choice; this rule is what keeps that deferral real.
 */
const PLATFORM_PACKAGES = ['@tauri-apps/*', 'electron', 'electron/*'];

const restricted = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'tests/fixtures/**'] },

  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  ...pluginVue.configs['flat/recommended'],

  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      'no-param-reassign': 'error',
      // A leading underscore marks a parameter the signature requires but the
      // implementation does not use — a no-op adapter method, for instance.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      'vue/multi-word-component-names': 'error',
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/require-explicit-emits': 'error',
      'vue/no-v-html': 'off', // The rendered document is sanitised in the pipeline; see ADR-0003.
    },
  },

  // ---------------------------------------------------------------------------
  // The dependency rule (CLAUDE.md 3.1, ADR-0004). Dependencies point inward.
  // ---------------------------------------------------------------------------
  {
    files: ['src/domain/**/*.ts'],
    ignores: ['src/domain/**/__contracts__/**'],
    rules: restricted([
      {
        group: ['vue', 'vue/*', 'pinia', ...PLATFORM_PACKAGES],
        message:
          'domain/ must not import a framework or a platform. It is pure by design (ADR-0004).',
      },
      {
        group: ['@/application/*', '@/adapters/*', '@/ui/*', '**/composition-root*'],
        message: 'Dependencies point inward. domain/ may not import an outer layer (ADR-0004).',
      },
    ]),
  },
  {
    files: ['src/application/**/*.ts'],
    rules: restricted([
      {
        group: ['@/adapters/*', '@/ui/*', ...PLATFORM_PACKAGES],
        message:
          'application/ depends on port interfaces, never on a concrete adapter or a platform (ADR-0004).',
      },
    ]),
  },
  {
    files: ['src/ui/**/*.{ts,vue}'],
    rules: restricted([
      {
        group: ['@/adapters/*', ...PLATFORM_PACKAGES],
        message: 'ui/ receives ports by injection. Constructing an adapter here breaks ADR-0004.',
      },
    ]),
  },

  // Tests may reach anywhere: contract suites exist precisely to wire adapters together.
  {
    files: ['tests/**/*.ts', 'src/**/*.test.ts', 'src/**/__contracts__/**/*.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      'no-restricted-imports': 'off',
    },
  },

  // Formatting is Prettier's job. Turning these off keeps the two tools from
  // disagreeing in review over things neither of them should be arguing about.
  prettier,

  {
    files: ['scripts/**/*.mjs', 'eslint.config.js', 'stylelint.config.js'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      globals: { ...globals.node },
      parserOptions: { project: false, projectService: false },
    },
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      'no-console': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
);
