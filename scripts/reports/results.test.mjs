import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { mutationResults, resultOf } from './results.mjs'

const mutant = (status, line = 1) => ({ status, mutatorName: 'Block', location: { start: { line } } })
const report = (statuses) => ({
  thresholds: { break: 95 },
  files: { 'a.ts': { mutants: statuses.map((status, i) => mutant(status, i + 1)) }, 'b.ts': { mutants: [] } },
})

test('a check has one line in the history, and the end of what it said', () => {
  const red = `${String.fromCharCode(27)}[31m`
  const one = resultOf({ group: 'Checks', suite: 'S', name: 'N', passed: false, message: `${red}${'x'.repeat(9000)}end` })
  const again = resultOf({ group: 'Checks', suite: 'S', name: 'N', passed: true, message: '' })
  expect(one.historyId).toBe(again.historyId)
  expect(one.uuid).not.toBe(again.uuid)
  expect([one.status, again.status]).toEqual(['failed', 'passed'])
  expect(one.statusDetails.message).toHaveLength(4000)
  expect(one.statusDetails.message).toMatch(/end$/)
})

test('a mistake that no test noticed is named, and the floor is for all the files', () => {
  const [all, a, b] = mutationResults(report(['Killed', 'Timeout', 'Survived', 'NoCoverage', 'Ignored']))
  expect(all).toMatchObject({ status: 'failed', statusDetails: { message: '50.0 % noticed, at least 95 %' } })
  expect(a.statusDetails.message).toBe('50.0 % noticed\nline 3: Block, Survived\nline 4: Block, NoCoverage')
  expect(b.statusDetails.message).toBe('100.0 % noticed')
  expect(mutationResults(report(['Killed']))[0].status).toBe('passed')
})

test('a check that fails still fails, and is in the report', () => {
  const folder = mkdtempSync(join(tmpdir(), 'allure-'))
  try {
    const run = (...command) =>
      spawnSync(process.execPath, [new URL('step.mjs', import.meta.url).pathname, 'S', 'N', ...command], {
        env: { ...process.env, ALLURE_RESULTS_DIR: folder },
        encoding: 'utf8',
      })
    const bad = run(process.execPath, '-e', 'console.log("why"); process.exit(3)')
    expect([bad.status, bad.stdout]).toEqual([3, 'why\n'])
    expect(run('no-such-command').status).toBe(1)
    expect(run(process.execPath, '-e', '').status).toBe(0)
    const kept = readdirSync(folder).map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')))
    expect(kept.map((one) => one.status).sort()).toEqual(['failed', 'failed', 'passed'])
    expect(kept.some((one) => one.statusDetails.message === 'why')).toBe(true)
  } finally {
    rmSync(folder, { recursive: true })
  }
})
