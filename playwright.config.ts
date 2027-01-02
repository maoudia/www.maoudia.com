import { defineConfig, devices } from '@playwright/test'

// No graphics card on the CI machines: the 3D scenes are drawn in software there.
const gl = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
// Two copies of the site can be tested side by side, each on its port.
const port = process.env.PORT ?? '8788'
const results = process.env.ALLURE_RESULTS_DIR
const url = `http://localhost:${port}`

export default defineConfig({
  testDir: 'tests',
  timeout: process.env.CI ? 120_000 : 60_000,
  retries: process.env.CI ? 1 : 0,
  // The machines of the CI have two processors, and draw the 3D with them: a wait is long there, and costs nothing when the page is ready.
  expect: { timeout: process.env.CI ? 45_000 : 5_000 },
  workers: 2,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A test that only passes the second time is a defect: it stops a pull request. On main the report shows it, and a slow machine does not hold back the site.
  failOnFlakyTests: process.env.GITHUB_EVENT_NAME === 'pull_request',
  reporter: [
    ...(process.env.CI ? ([['github'], ['html', { open: 'never' }]] as const) : ([['list']] as const)),
    ...(results ? ([['allure-playwright', { resultsDir: results, detail: false }]] as const) : []),
  ],
  use: { baseURL: url, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: `npx wrangler dev --port ${port}`,
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: gl } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions: gl } },
    // Firefox refuses WebGL on a machine without a graphics card, unless it is told to draw it in software.
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
