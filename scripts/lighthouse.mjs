// Scores of the built site, with the budget each page has to keep.
import { execFileSync, spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const SITE = 'http://localhost:8799'
const BUDGET = { performance: 0.8, accessibility: 1, 'best-practices': 0.95, seo: 1 }
const percent = (score) => Math.round(score * 100)

async function isUp() {
  try {
    return (await fetch(`${SITE}/`)).ok
  } catch {
    return false
  }
}
async function untilUp() {
  for (let second = 0; !(await isUp()); second++) {
    if (second > 60) throw new Error('The server did not start')
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
}

function measure(path) {
  const flags = [
    '--quiet',
    '--output=json',
    '--chrome-flags=--headless=new --no-sandbox',
    `--only-categories=${Object.keys(BUDGET).join(',')}`,
  ]
  const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() }
  return JSON.parse(execFileSync('npx', ['lighthouse', `${SITE}${path}`, ...flags], { env, maxBuffer: 1e8 }))
}

function printRun({ categories, audits }) {
  const value = (id) => Math.round(audits[id].numericValue)
  const tasks = audits['long-tasks'].details.items
    .slice(0, 5)
    .map(
      (task) =>
        `${task.url.split('/').at(-1) || 'page'} ${Math.round(task.duration)} ms at ${Math.round(task.startTime)}`,
    )
  console.log(
    `     run: performance ${percent(categories.performance.score)}, blocked ${value('total-blocking-time')} ms, largest paint ${value('largest-contentful-paint')} ms, long tasks: ${tasks.join(', ')}`,
  )
}

/** What made a score low, with the first elements it is about. */
function printCauses({ categories, audits }, name) {
  const low = categories[name].auditRefs
    .map(({ id }) => ({ id, ...audits[id] }))
    .filter(({ score }) => score !== null && score < 0.9)
  for (const { id, title, details } of low) {
    const about = details?.items?.slice(0, 3)?.map((item) => item.node?.snippet ?? item.url ?? item.description)
    console.log(`     ${id}: ${title} ${JSON.stringify(about)}`)
  }
}

/** Prints the scores of a page. True when each one keeps its budget. */
function check(path) {
  // One run on a shared machine says little: the median of three does.
  const reports = [1, 2, 3]
    .map(() => measure(path))
    .sort((one, two) => one.categories.performance.score - two.categories.performance.score)
  reports.forEach(printRun)
  const report = reports[1]
  const low = Object.entries(BUDGET).filter(([name, least]) => {
    const { score } = report.categories[name]
    const passed = score >= least
    console.log(`${passed ? 'ok  ' : 'FAIL'} ${path} ${name} ${percent(score)} (at least ${least * 100})`)
    if (!passed) printCauses(report, name)
    return !passed
  })
  return !low.length
}

const server = spawn('npx', ['wrangler', 'dev', '--port', '8799'], { stdio: 'ignore', detached: true })
let passed
try {
  await untilUp()
  passed = ['/', '/experience/', '/blog/designing-mcp-tools/'].map(check).every(Boolean)
} finally {
  process.kill(-server.pid)
}
process.exit(passed ? 0 : 1)
