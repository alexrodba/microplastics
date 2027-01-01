import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  // In the main checkout, .claude/ holds other worktrees with their own copy of the source.
  globalIgnores(['.claude/', '_site/', 'playwright-report/', 'test-results/']),
  eslint.configs.recommended,
  stylistic.configs.customize({
    indent: 2,
    quotes: 'single',
    semi: true,
    arrowParens: true,
    braceStyle: '1tbs',
    commaDangle: 'always-multiline',
    quoteProps: 'as-needed',
  }),
  {
    rules: {
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
      'no-warning-comments': 'error',
    },
  },
  {
    files: ['.eleventy.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/assets/js/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    // Browser tests run callbacks inside the page, so they use both sets.
    files: ['tests/**/*.mjs'],
    languageOptions: { globals: globals.browser },
  },
]);
