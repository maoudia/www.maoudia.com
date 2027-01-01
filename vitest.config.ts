import { defineConfig } from 'vitest/config'

// The rules of the site: what it answers, sorts, reads and writes. Scenes and pages belong to the browser tests.
const logic = [
  'shared/domain/{mark,match,method,mind,review,stars}.ts',
  'shared/application/{method,mind,stars}-markdown.ts',
  'worker/{index,markdown,mcp}.ts',
  'app/brand/{app-icons,dress,ground,ico,layers,zip}.ts',
  'app/assistant/{keep-session,local-model,own-model}.ts',
  'app/utils/{file-tree,home-language,paint}.ts',
  'app/simulations/*.ts',
]
const results = process.env.ALLURE_RESULTS_DIR
export default defineConfig({
  test: {
    ...(results && {
      setupFiles: ['allure-vitest/setup'],
      reporters: ['default', ['allure-vitest/reporter', { resultsDir: results }]],
    }),
    include: ['scripts/**/*.test.mjs'],
    coverage: {
      include: logic,
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: 'reports/coverage',
      thresholds: { lines: 100, functions: 100, statements: 99, branches: 98 },
    },
  },
})
