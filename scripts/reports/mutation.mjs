// The last run of Stryker, for the report.
import { existsSync, readFileSync } from 'node:fs'
import { mutationResults, write } from './results.mjs'

const file = 'reports/mutation/mutation.json'
if (existsSync(file)) write(mutationResults(JSON.parse(readFileSync(file, 'utf8'))))
else console.log('No mutation report: nothing to add')
