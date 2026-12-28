// Checks the titles of commits:
//   node scripts/commits/check.mjs                          the commits that are not on origin/main yet
//   node scripts/commits/check.mjs --range <base>..<head>   the commits of a pull request
//   node scripts/commits/check.mjs --title "feat: a thing"  the title of a pull request
//   node scripts/commits/check.mjs --file <path>            the message git is about to record (hook commit-msg)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { isGenerated, titleProblem } from './lib.mjs'

const { values } = parseArgs({
  options: { file: { type: 'string' }, range: { type: 'string' }, title: { type: 'string' } },
})

function messageBeingWritten(path) {
  const lines = readFileSync(path, 'utf8').split('\n')
  const message = lines.filter((line) => !line.startsWith('#')).join('\n')
  return isGenerated(message) ? [] : [message.trimStart()]
}

function titlesOfRange(range) {
  const log = execFileSync('git', ['log', '--no-merges', '--format=%s', '--end-of-options', range], {
    encoding: 'utf8',
  })
  return log.split('\n').filter(Boolean)
}

function messagesToCheck() {
  if (values.file !== undefined) return messageBeingWritten(values.file)
  if (values.title !== undefined) return [values.title]
  return titlesOfRange(values.range ?? 'origin/main..HEAD')
}

const messages = messagesToCheck()
const problems = messages.map(titleProblem).filter(Boolean)
for (const problem of problems) console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : problem)
console.log(`${messages.length} title(s) checked, ${problems.length} problem(s)`)
process.exitCode = problems.length ? 1 : 0
