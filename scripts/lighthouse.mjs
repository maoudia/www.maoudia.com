// Scores of the built site, with the budget each page has to keep.
import { execFileSync, spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const BUDGET = { 'performance': 0.8, 'accessibility': 1, 'best-practices': 0.95, 'seo': 1 }
const server = spawn('npx', ['wrangler', 'pages', 'dev', '--port', '8799'], { stdio: 'ignore', detached: true })
let failed = false
try {
  for (let i = 0; ; i++) { try { if ((await fetch('http://localhost:8799/')).ok) break } catch { /* not yet */ } if (i > 60) throw new Error('The server did not start'); await new Promise((resolve) => setTimeout(resolve, 1000)) }
  for (const path of ['/', '/experience/', '/blog/designing-mcp-tools/']) {
    const report = JSON.parse(execFileSync('npx', ['lighthouse', `http://localhost:8799${path}`, '--quiet', '--output=json', '--chrome-flags=--headless=new --no-sandbox', `--only-categories=${Object.keys(BUDGET).join(',')}`], { env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() }, maxBuffer: 1e8 }))
    for (const [name, least] of Object.entries(BUDGET)) {
      const { score } = report.categories[name]
      console.log(`${score < least ? 'FAIL' : 'ok  '} ${path} ${name} ${Math.round(score * 100)} (at least ${least * 100})`)
      if (score >= least) continue
      failed = true
      for (const { id } of report.categories[name].auditRefs) { const audit = report.audits[id]; if (audit.score !== null && audit.score < 0.9) console.log(`     ${id}: ${audit.title} ${JSON.stringify(audit.details?.items?.slice(0, 3)?.map((item) => item.node?.snippet ?? item.url ?? item.description))}`) }
    }
  }
} finally { process.kill(-server.pid) }
process.exit(failed ? 1 : 0)
