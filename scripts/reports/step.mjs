// Runs a check, shows what it says, and keeps it for the report:
//   node scripts/reports/step.mjs "Structure" "The layers hold" npm run arch
import { spawn } from 'node:child_process'
import { resultOf, write } from './results.mjs'

const [suite, name, command, ...args] = process.argv.slice(2)
if (!command) throw new Error('usage: step.mjs <suite> <name> <command> [arguments]')
const start = Date.now()
let message = ''
const child = spawn(command, args, { stdio: ['inherit', 'pipe', 'pipe'] })
for (const side of ['stdout', 'stderr'])
  child[side].on('data', (part) => {
    process[side].write(part)
    message = (message + part).slice(-20_000)
  })
child.on('error', (error) => {
  message += error.message
})
child.on('close', (code) => {
  write([resultOf({ group: 'Checks', suite, name, passed: code === 0, message, start, stop: Date.now() })])
  // A check stopped by a signal, or that never started, has no exit code. It did not pass.
  process.exitCode = code !== null && code >= 0 ? code : 1
})
