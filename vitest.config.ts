import { defineConfig } from 'vitest/config'

// The rules of the site: what it answers, sorts, reads and writes. Scenes and pages belong to the browser tests.
const logic = [
  'shared/utils/{mark,match,method,mind,mind-markdown,review,stars}.ts',
  'worker/{index,markdown,mcp}.ts',
  'app/utils/{app-icons,file-tree,ico,local-model,mini,own-model,paint,zip}.ts',
]
export default defineConfig({
  test: {
    include: ['scripts/*.test.mjs'],
    coverage: {
      include: logic,
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: 'reports/coverage',
      thresholds: { lines: 100, functions: 100, statements: 99, branches: 98 },
    },
  },
})
