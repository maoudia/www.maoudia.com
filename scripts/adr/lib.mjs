// Architecture Decision Records in the MADR 4.0 format, https://adr.github.io/madr/, without its optional parts.
// Only pure functions here: load.mjs reads and writes the files.

const FILE_NAME = /^(\d{4})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/
const STATUSES = ['proposed', 'accepted', 'rejected', 'deprecated']
const SUPERSEDED = /^superseded by ADR-(\d{4})$/
const SECTIONS = ['Context and Problem Statement', 'Considered Options', 'Decision Outcome']

const pad = (number) => String(number).padStart(4, '0')
const HOURS_AHEAD = 14
/** Today where the day starts first, UTC+14: a decision written after midnight must pass on a machine in UTC. */
const lastPossibleDay = () => new Date(Date.now() + HOURS_AHEAD * 3_600_000).toISOString().slice(0, 10)
/** Today for the person who writes, as YYYY-MM-DD. */
const today = () => new Date().toLocaleDateString('sv')

/** Splits the `key: value` lines between the two `---` from the text. */
export function parseFrontMatter(text) {
  const block = /^---\n([\s\S]*?)\n---\n?/.exec(text)
  if (!block) return { meta: null, body: text }
  const pairs = block[1]
    .split('\n')
    .map((line) => /^([a-z-]+):\s*(.*)$/.exec(line))
    .filter(Boolean)
    .map(([, key, value]) => [key, value.trim().replace(/^(["'])(.*)\1$/, '$2')])
  return { meta: Object.fromEntries(pairs), body: text.slice(block[0].length) }
}

function isDay(value) {
  const time = Date.parse(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(time) && new Date(time).toISOString().startsWith(value)
}

function metaErrors(meta, now) {
  if (!meta) return ['missing front matter (status, date, decision-makers)']
  const { status = '', date = '', 'decision-makers': makers } = meta
  const errors = []
  if (!STATUSES.includes(status) && !SUPERSEDED.test(status))
    errors.push(`status "${status}" must be one of ${STATUSES.join(', ')} or "superseded by ADR-NNNN"`)
  if (!isDay(date)) errors.push(`date "${date}" must be YYYY-MM-DD`)
  else if (date > now) errors.push(`date ${date} is in the future`)
  if (!makers) errors.push('decision-makers is required')
  return errors
}

/** The text under each `## Heading`. */
function sectionsOf(body) {
  const parts = body.split(/^## (.+)$/m).slice(1)
  return new Map(parts.flatMap((part, position) => (position % 2 ? [] : [[part.trim(), parts[position + 1]]])))
}

function choiceErrors(options, outcome) {
  const errors = options.length < 2 ? ['list at least two considered options'] : []
  const chosen = /Chosen option: "([^"]+)"/.exec(outcome)?.[1]
  if (!chosen) errors.push('Decision Outcome must start with: Chosen option: "<option>", because ...')
  else if (!options.some((option) => option.startsWith(chosen)))
    errors.push(`chosen option "${chosen}" is not in Considered Options`)
  return errors
}

function bodyErrors(title, body) {
  const sections = sectionsOf(body)
  const missing = SECTIONS.filter((name) => !sections.has(name)).map((name) => `missing section "## ${name}"`)
  const errors = title ? missing : ['missing "# Title"', ...missing]
  if (/\{[^}\n]{3,}\}/.test(body.replace(/`[^`]*`/g, ''))) errors.push('template placeholder "{...}" left in the text')
  if (missing.length) return errors
  const options = [...sections.get('Considered Options').matchAll(/^[*-] (.+)$/gm)].map((line) => line[1])
  return [...errors, ...choiceErrors(options, sections.get('Decision Outcome'))]
}

/** Reads one decision. `errors` lists everything that is wrong with it. */
export function parseAdr(file, text, now = lastPossibleDay()) {
  const name = FILE_NAME.exec(file)
  const { meta, body } = parseFrontMatter(text)
  const title = /^# (.+)$/m.exec(body)?.[1].trim() ?? ''
  const status = meta?.status ?? ''
  return {
    file,
    number: name ? Number(name[1]) : -1,
    title,
    status,
    date: meta?.date ?? '',
    superseded: SUPERSEDED.exec(status)?.[1] ?? null,
    errors: [
      ...(name ? [] : ['file name must be NNNN-kebab-case-title.md']),
      ...metaErrors(meta, now),
      ...bodyErrors(title, body),
    ],
  }
}

function supersessionError({ file, number, superseded }, byNumber) {
  const target = byNumber.get(Number(superseded))
  if (!target) return `${file}: superseded by ADR-${superseded}, which does not exist`
  if (target.number === number) return `${file}: cannot supersede itself`
  if (!['accepted', 'proposed'].includes(target.status))
    return `${file}: superseded by ADR-${superseded}, which is ${target.status}`
}

/** What is wrong between the decisions: a number used twice, a gap, a successor that is not there. */
export function checkSet(adrs) {
  const errors = []
  const byNumber = new Map()
  for (const adr of adrs.filter(({ number }) => number >= 0)) {
    const first = byNumber.get(adr.number)
    if (first) errors.push(`${adr.file}: number ${adr.number} already used by ${first.file}`)
    else byNumber.set(adr.number, adr)
  }
  for (let number = 0; number < Math.max(...byNumber.keys()); number++)
    if (!byNumber.has(number)) errors.push(`ADR-${pad(number)} is missing (numbers must not have gaps)`)
  const replaced = adrs.filter(({ superseded }) => superseded)
  return [...errors, ...replaced.map((adr) => supersessionError(adr, byNumber)).filter(Boolean)]
}

/** A Markdown table with the columns aligned, as Prettier writes it. */
function table([head, ...rows]) {
  const widths = head.map((_, column) => Math.max(3, ...[head, ...rows].map((row) => row[column].length)))
  const line = (cells) => `| ${cells.map((cell, column) => cell.padEnd(widths[column])).join(' | ')} |`
  return [line(head), line(widths.map((width) => '-'.repeat(width))), ...rows.map(line)]
}

/** The index of the decisions, docs/adr/README.md. */
export function renderIndex(adrs) {
  const sorted = adrs.toSorted((one, other) => one.number - other.number)
  const fileOf = (number) => sorted.find((adr) => adr.number === Number(number))?.file ?? ''
  const statusOf = ({ status, superseded }) =>
    superseded ? `superseded by [ADR-${superseded}](${fileOf(superseded)})` : status
  const rows = sorted.map((adr) => [
    `[${pad(adr.number)}](${adr.file})`,
    adr.title.replace(/[\\|]/g, '\\$&'),
    statusOf(adr),
    adr.date,
  ])
  return [
    '# Architecture Decision Records',
    '',
    'The decisions that shape www.maoudia.com, one file each, in the [MADR 4.0](https://adr.github.io/madr/) format.',
    'Start one with `npm run adr:new -- "Short title"`. `npm run adr:check` validates them and this index.',
    '',
    'An accepted decision is not rewritten. To change it, write a new one and mark the old one `superseded by ADR-NNNN`.',
    'A small clarification goes in its "More Information" section.',
    '',
    '<!-- Written by scripts/adr/index.mjs: npm run adr:index. Do not edit by hand. -->',
    '',
    ...table([['ADR', 'Title', 'Status', 'Date'], ...rows]),
    '',
  ].join('\n')
}

export const nextNumber = (adrs) => Math.max(-1, ...adrs.map(({ number }) => number)) + 1

export function newFileName(number, title) {
  const slug = title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '')
  return `${pad(number)}-${slug || 'decision'}.md`
}

/** The template with its title and its day. */
export const fillTemplate = (template, title, date = today()) =>
  template.replace('date: YYYY-MM-DD', `date: ${date}`).replace('# Title', () => `# ${title}`)
