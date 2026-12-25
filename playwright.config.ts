import { defineConfig, devices } from '@playwright/test'

// No graphics card on the CI machines: the 3D scenes are drawn in software there.
const gl = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }

export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:8788', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npx wrangler pages dev --port 8788', url: 'http://localhost:8788', reuseExistingServer: !process.env.CI, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: gl } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions: gl } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
