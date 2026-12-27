// Scores of the built site, with the budget each page has to keep.
import { execFileSync, spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const BUDGET = { performance: 0.8, accessibility: 1, 'best-practices': 0.95, seo: 1 }
const server = spawn('npx', ['wrangler', 'dev', '--port', '8799'], { stdio: 'ignore', detached: true })
let failed = false
try {
  for (let i = 0; ; i++) {
    try {
      if ((await fetch('http://localhost:8799/')).ok) break
    } catch {
      /* not yet */
    }
    if (i > 60) throw new Error('The server did not start')
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  for (const path of ['/', '/experience/', '/blog/designing-mcp-tools/']) {
    // One run on a shared machine says little: the median of three does.
    const reports = [1, 2, 3]
      .map(() =>
        JSON.parse(
          execFileSync(
            'npx',
            [
              'lighthouse',
              `http://localhost:8799${path}`,
              '--quiet',
              '--output=json',
              '--chrome-flags=--headless=new --no-sandbox',
              `--only-categories=${Object.keys(BUDGET).join(',')}`,
            ],
            {
              env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() },
              maxBuffer: 1e8,
            },
          ),
        ),
      )
      .sort((one, two) => one.categories.performance.score - two.categories.performance.score)
    for (const { categories, audits } of reports) {
      console.log(
        `     run: performance ${Math.round(categories.performance.score * 100)}, blocked ${Math.round(audits['total-blocking-time'].numericValue)} ms, largest paint ${Math.round(audits['largest-contentful-paint'].numericValue)} ms, long tasks: ${audits[
          'long-tasks'
        ].details.items
          .slice(0, 5)
          .map(
            (task) =>
              `${task.url.split('/').at(-1) || 'page'} ${Math.round(task.duration)} ms at ${Math.round(task.startTime)}`,
          )
          .join(', ')}`,
      )
    }
    const report = reports[1]
    for (const [name, least] of Object.entries(BUDGET)) {
      const { score } = report.categories[name]
      console.log(
        `${score < least ? 'FAIL' : 'ok  '} ${path} ${name} ${Math.round(score * 100)} (at least ${least * 100})`,
      )
      if (score >= least) continue
      failed = true
      for (const { id } of report.categories[name].auditRefs) {
        const audit = report.audits[id]
        if (audit.score !== null && audit.score < 0.9)
          console.log(
            `     ${id}: ${audit.title} ${JSON.stringify(audit.details?.items?.slice(0, 3)?.map((item) => item.node?.snippet ?? item.url ?? item.description))}`,
          )
      }
    }
  }
} finally {
  process.kill(-server.pid)
}
process.exit(failed ? 1 : 0)
