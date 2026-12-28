// The specification gate of a pull request: a change of what the site does names its specification.
// "Change: <name>" in the body, for a folder of openspec/changes, open or archived. A feature, a fix, a faster page or a
// breaking change cannot opt out. The others may carry the label no-spec. Reads TITLE, BODY and LABELS (comma separated).
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { readTitle } from '../commits/lib.mjs'

const BEHAVIOUR_TYPES = ['feat', 'fix', 'perf']
// Dependabot writes the last two: an update of a dependency changes no behaviour either.
const EXEMPT_LABELS = ['no-spec', 'dependencies', 'github_actions']
const CHANGES = 'openspec/changes'

const CHANGE_NEEDED =
  'This pull request changes what the site does. Write its specification first (openspec/changes/<name>), then add "Change: <name>" to the description. The label no-spec does not apply to feat, fix, perf or a breaking change.'
const CHANGE_OR_LABEL =
  'Add "Change: <name>" to the description, or the label no-spec if the pull request changes no behaviour (docs, test, build, ci, chore, style, refactor, revert).'

/** The change a pull request names, or what it lacks. Neither: it needs no specification. */
export function judge({ title, body = '', labels = '' }) {
  const change = /^Change: *([a-z0-9][a-z0-9-]*)\s*$/m.exec(body)?.[1]
  if (change) return { change }
  const { type, breaking } = readTitle(title) ?? {}
  if (breaking || BEHAVIOUR_TYPES.includes(type)) return { problem: CHANGE_NEEDED }
  const isExempt = labels.split(',').some((label) => EXEMPT_LABELS.includes(label.trim()))
  return isExempt ? {} : { problem: CHANGE_OR_LABEL }
}

/** Whether a change exists, open, or archived behind its date. */
export function changeExists(name, root = CHANGES) {
  if (name !== 'archive' && existsSync(join(root, name))) return true
  const archive = join(root, 'archive')
  return (
    existsSync(archive) && readdirSync(archive).some((folder) => folder.replace(/^\d{4}-\d{2}-\d{2}-/, '') === name)
  )
}

function problemOf({ change, problem }) {
  if (problem) return problem
  return change && !changeExists(change) ? `There is no change "${change}" in ${CHANGES}.` : null
}

if (import.meta.main) {
  const { TITLE = '', BODY, LABELS } = process.env
  const verdict = judge({ title: TITLE, body: BODY, labels: LABELS })
  const problem = problemOf(verdict)
  console.log(problem ? `::error::${problem}` : `OK: ${verdict.change ?? 'no specification needed'}`)
  process.exitCode = problem ? 1 : 0
}
