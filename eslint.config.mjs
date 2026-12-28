import { createConfigForNuxt } from '@nuxt/eslint-config/flat'
import prettier from 'eslint-config-prettier'
import sonarjs from 'eslint-plugin-sonarjs'
import a11y from 'eslint-plugin-vuejs-accessibility'

export default createConfigForNuxt({ features: { tooling: false, stylistic: false } })
  .prepend({
    ignores: [
      '.nuxt/**',
      '.output/**',
      '.data/**',
      '.wrangler/**',
      'dist/**',
      'public/**',
      'reports/**',
      'test-results/**',
      'playwright-report/**',
    ],
  })
  .append(...a11y.configs['flat/recommended'], prettier, {
    plugins: { sonarjs },
    rules: {
      // Clean code: a function does one thing, a file has one subject.
      complexity: ['error', 12],
      'sonarjs/cognitive-complexity': ['error', 15],
      'max-depth': ['error', 3],
      'max-params': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
      'no-nested-ternary': 'error',
      'no-sequences': 'error',
      'one-var': ['error', 'never'],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-console': ['error', { allow: ['error'] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'off',
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'error',
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
    },
  })
  .append(
    // Words are data: a long file of texts is still one subject.
    { files: ['shared/content/**', 'app/assistant/hints.ts'], rules: { 'max-lines': 'off' } },
    // A script talks to the terminal. A test tells one story from start to end.
    { files: ['scripts/**'], rules: { 'no-console': 'off' } },
    { files: ['tests/**', 'scripts/**/*.test.mjs'], rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' } },
  )
