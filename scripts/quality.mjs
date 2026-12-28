// The numbers of the last coverage and mutation runs, in Markdown, for the summary of the CI run.
import { existsSync, readFileSync } from 'node:fs'

const read = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null)
const { total } = read('reports/coverage/coverage-summary.json') ?? {}
if (total)
  console.log(
    `## Coverage of the rules\n\n| Lines | Branches | Functions |\n|---|---|---|\n| ${total.lines.pct} % | ${total.branches.pct} % | ${total.functions.pct} % |\n`,
  )
const report = read('reports/mutation/mutation.json')
if (report) {
  const rows = Object.entries(report.files).map(([file, { mutants }]) => {
    const missed = mutants.filter((one) => ['Survived', 'NoCoverage'].includes(one.status))
    const seen = mutants.filter((one) => ['Killed', 'Timeout'].includes(one.status)).length
    return { file, seen, missed, all: seen + missed.length }
  })
  const sum = (key) => rows.reduce((total, one) => total + key(one), 0)
  const pct = (seen, all) => (all ? `${((seen / all) * 100).toFixed(1)} %` : '-')
  console.log(
    `## Mutations: ${pct(
      sum((one) => one.seen),
      sum((one) => one.all),
    )} noticed\n\n| File | Noticed | Missed, by line |\n|---|---|---|`,
  )
  for (const { file, seen, missed, all } of rows)
    console.log(`| ${file} | ${pct(seen, all)} | ${missed.map((one) => one.location.start.line).join(', ')} |`)
}
