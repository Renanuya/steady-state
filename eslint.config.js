import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import ts from 'typescript-eslint';

const forbiddenImports =
  /^(?:svelte|@sveltejs\/kit|\$app|(?:\$lib\/|(?:\.\.\/)+)(?:player|ui))(?:\/|$)/;

export default defineConfig(
  globalIgnores([
    '.artifacts/**',
    '.claude/**',
    '.svelte-kit/**',
    'build/**',
    'dist/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**'
  ]),
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    // TypeScript checks identifiers, including DOM types in Svelte scripts.
    rules: { 'no-undef': 'off' }
  },
  {
    files: ['src/lib/audio/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: forbiddenImports.source }] }],
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression[source.value=${forbiddenImports}]`,
          message: 'Keep framework and UI dependencies outside the audio engine.'
        }
      ],
      'no-restricted-globals': [
        'error',
        {
          globals: ['window', 'document', 'localStorage', 'navigator'],
          checkGlobalObject: true
        }
      ]
    }
  }
);
