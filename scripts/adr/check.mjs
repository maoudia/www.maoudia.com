// Checks docs/adr: the form of each decision, the numbers, the successors and the index. npm run adr:check
import { checkSet, renderIndex } from './lib.mjs'
import { loadAdrs, readDoc } from './load.mjs'

const adrs = loadAdrs()
const problems = [
  ...adrs.flatMap(({ file, errors }) => errors.map((message) => ({ file: `docs/adr/${file}`, message }))),
  ...checkSet(adrs).map((message) => ({ file: 'docs/adr/README.md', message })),
]
if (readDoc('README.md') !== renderIndex(adrs))
  problems.push({ file: 'docs/adr/README.md', message: 'the index is out of date: npm run adr:index' })

for (const { file, message } of problems)
  console.log(process.env.GITHUB_ACTIONS ? `::error file=${file}::${message}` : `${file}: ${message}`)
console.log(`${adrs.length} decisions checked, ${problems.length} problem(s)`)
process.exit(problems.length ? 1 : 0)
