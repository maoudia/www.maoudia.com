// Mutation tests: Stryker breaks the rules of the site one by one, and a test has to notice each time.
export default {
  testRunner: 'vitest',
  vitest: { related: false },
  // Not here: scripts/stars-sort.mjs, whose weights are a tuning, judged on the list it gives.
  mutate: [
    'shared/domain/{match,method,mind,review,stars}.ts',
    'shared/application/{method,stars}-markdown.ts',
    'worker/{index,markdown,mcp}.ts',
    'app/brand/{app-icons,ico,layers,zip}.ts',
    'app/assistant/{keep-session,local-model,own-model}.ts',
    'app/utils/{file-tree,home-language,paint}.ts',
    'app/simulations/mini.ts',
  ],
  // The texts are content: a changed word is for a reader to judge.
  mutator: { excludedMutations: ['StringLiteral'] },
  // Tables read once at the start: every test would run again for each word of them.
  ignoreStatic: true,
  ignorePatterns: [
    '.nuxt',
    '.data',
    '.wrangler',
    '.output/server',
    'dist',
    'test-results',
    'playwright-report',
    'public/videos',
    '/reports',
    '.claude/worktrees',
  ],
  reporters: ['clear-text', 'html', 'json'],
  clearTextReporter: { logTests: false, reportTests: false, allowColor: false },
  htmlReporter: { fileName: 'reports/mutation/index.html' },
  jsonReporter: { fileName: 'reports/mutation/mutation.json' },
  tempDirName: '.stryker-tmp',
  // The floor only goes up. What is left changes nothing a person can see (an extra space, a tie, a first letter).
  thresholds: { high: 95, low: 90, break: 95 },
}
