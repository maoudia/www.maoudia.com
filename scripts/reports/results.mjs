// What a check that is not a test framework writes for Allure: one file per result, in ALLURE_RESULTS_DIR.
import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DETECTED = ['Killed', 'Timeout']
const MISSED = ['Survived', 'NoCoverage']
const PLAIN = new RegExp(`${String.fromCharCode(27)}\\[[\\d;]*m`, 'g')

/** One result. The same group, suite and name are the same line of the history. */
export function resultOf({ group, suite, name, passed, message, start = Date.now(), stop = start }) {
  return {
    uuid: randomUUID(),
    historyId: createHash('md5').update(`${group}/${suite}/${name}`).digest('hex'),
    name,
    fullName: `${group}/${suite}/${name}`,
    status: passed ? 'passed' : 'failed',
    stage: 'finished',
    start,
    stop,
    labels: [
      { name: 'parentSuite', value: group },
      { name: 'suite', value: suite },
    ],
    // The end says what went wrong, and a report is no place for a whole log.
    statusDetails: { message: message.replace(PLAIN, '').trim().slice(-4000) },
  }
}

/** One line per file that Stryker broke on purpose, with the mistakes that no test noticed. Under the floor, it fails. */
export function mutationResults({ files, thresholds }) {
  const rows = Object.entries(files).map(([file, { mutants }]) => {
    const missed = mutants.filter((one) => MISSED.includes(one.status))
    return { file, missed, seen: mutants.filter((one) => DETECTED.includes(one.status)).length }
  })
  const score = (seen, missed) => (seen + missed ? (100 * seen) / (seen + missed) : 100)
  const sum = (of) => rows.reduce((total, row) => total + of(row), 0)
  const all = score(
    sum((row) => row.seen),
    sum((row) => row.missed.length),
  )
  const line = (name, passed, message) => resultOf({ group: 'Mutations', suite: 'Rules', name, passed, message })
  return [
    line('All the rules', all >= thresholds.break, `${all.toFixed(1)} % noticed, at least ${thresholds.break} %`),
    // One file under the floor is not a failure: the floor is for all of them.
    ...rows.map(({ file, seen, missed }) =>
      line(
        file,
        true,
        [
          `${score(seen, missed.length).toFixed(1)} % noticed`,
          ...missed.map((one) => `line ${one.location.start.line}: ${one.mutatorName}, ${one.status}`),
        ].join('\n'),
      ),
    ),
  ]
}

/** Nothing to do on a machine that makes no report. */
export function write(results, folder = process.env.ALLURE_RESULTS_DIR) {
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  for (const one of results) writeFileSync(join(folder, `${one.uuid}-result.json`), JSON.stringify(one))
}
