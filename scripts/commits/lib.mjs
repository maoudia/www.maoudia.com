// The title rule of a commit and of a pull request (https://www.conventionalcommits.org/en/v1.0.0/, CONTRIBUTING.adoc).
export const TYPES = ['feat', 'fix', 'perf', 'refactor', 'docs', 'test', 'build', 'ci', 'chore', 'revert', 'style']
export const MAX_TITLE = 100

const TITLE = /^(?<type>[a-z]+)(?:\([a-z0-9][a-z0-9._/-]*\))?(?<breaking>!)?: \S/

// Titles git writes itself. They never reach main as they are: CI reads the commits without merges, and refuses a fixup.
const GENERATED = /^(Merge |(fixup|squash|amend)! )/

const titleOf = (message) => String(message).split('\n', 1)[0].trim()

export const isGenerated = (message) => GENERATED.test(titleOf(message))

/** The type of a title and whether it breaks something, or null when it is not a Conventional Commit. */
export function readTitle(message) {
  const groups = TITLE.exec(titleOf(message))?.groups
  if (!groups || !TYPES.includes(groups.type)) return null
  return { type: groups.type, breaking: Boolean(groups.breaking) }
}

/** What is wrong with a title, in one sentence, or null. */
export function titleProblem(message) {
  const title = titleOf(message)
  if (!readTitle(title)) return `"${title}" is not "type(scope): subject" (types: ${TYPES.join(', ')})`
  if (title.length > MAX_TITLE) return `the title has ${title.length} characters, the limit is ${MAX_TITLE}`
  return null
}
