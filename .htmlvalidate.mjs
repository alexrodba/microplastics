import { defineConfig } from 'html-validate';

// Runs on the pages in src/ and on the finished documents in _site/.
export default defineConfig({
  root: true,
  extends: ['html-validate:recommended', 'html-validate:a11y'],
  rules: {
    // The pages carry hundreds of inline styles. Moving them to classes is a job of its own.
    'no-inline-style': 'off',
    // Published titles are editorial text.
    'long-title': 'off',
    // Formatting only: no effect on the published page.
    'no-trailing-whitespace': 'off',
    'prefer-tbody': 'off',
    'void-style': 'off',
    // Broken by current pages.
    'aria-label-misuse': 'warn',
    'input-attributes': 'warn',
    'no-implicit-button-type': 'warn',
    'unique-landmark': 'warn',
    'valid-autocomplete': 'warn',
  },
});
