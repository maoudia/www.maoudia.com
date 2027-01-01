// Draws the components of docs/architecture.md from the code: `npm run c4`. With --check, says if the drawing is late.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { arrows, FOLDERS } from './graph.mjs'

const PAGE = 'docs/architecture.md'
const START = '<!-- c4: drawn by `npm run c4`, do not edit -->'
const END = '<!-- /c4 -->'
/** The words of a component. A new folder without words is drawn with its name. */
const WORDS = {
  'app/pages': 'one file per kind of address',
  'app/layouts': 'the frame of every page',
  'app/components': 'what a person sees',
  'app/composables': 'state shared by components',
  'app/scenes': 'three.js',
  'app/brand': 'studio, icons, ZIP',
  'app/assistant': 'models and WebMCP tools',
  'app/simulations': 'rules of the games',
  'app/utils': 'look, search, drawings',
  'app/plugins': 'what starts with the page',
  'shared/kernel': 'address, languages, paths',
  'shared/domain': 'rules',
  'shared/content': 'texts and lists',
  'shared/application': 'use cases',
  app: 'the page',
  shared: 'rules, texts, use cases',
  server: 'files written by the build',
  worker: 'HTTP',
}

/** The component of a file, seen from close in one container and from far in the others. Nothing for a package. */
export function componentOf(file, near) {
  const [top, folder, rest] = file.split('/')
  if (!FOLDERS.includes(top)) return
  if (top !== near) return top
  return rest && folder !== 'assets' ? `${top}/${folder}` : undefined
}

/** One arrow between two components: full as soon as one file needs the other at once. */
export function between(list, near) {
  const found = new Map()
  for (const { from, to, late } of list) {
    const [one, other] = [componentOf(from, near), componentOf(to, near)]
    if (!one || !other || one === other || ![one, other].some((name) => name.startsWith(`${near}/`))) continue
    const key = `${one} ${other}`
    found.set(key, { one, other, late: late && (found.get(key)?.late ?? true) })
  }
  return [...found.values()].sort((a, b) => `${a.one} ${a.other}`.localeCompare(`${b.one} ${b.other}`, 'en'))
}

const id = (name) => name.replace(/\W/g, '_')

export function draw(links) {
  const all = [...new Set(links.flatMap(({ one, other }) => [one, other]))].sort((a, b) => a.localeCompare(b, 'en'))
  return [
    'flowchart TB',
    ...all.map((name) => `  ${id(name)}["${name}${WORDS[name] ? `<br/>${WORDS[name]}` : ''}"]`),
    ...links.map(({ one, other, late }) => `  ${id(one)} ${late ? '-.->' : '-->'} ${id(other)}`),
  ].join('\n')
}

/** The page with its new drawings. */
export function place(page, drawings) {
  const [start, end] = [page.indexOf(START), page.indexOf(END)]
  if (start < 0 || end < start) throw new Error(`${PAGE} has no place for the drawing: ${START} ... ${END}`)
  const blocks = drawings.map((one) => `\`\`\`mermaid\n${one}\n\`\`\`\n\n`).join('')
  return `${page.slice(0, start + START.length)}\n\n${blocks}${page.slice(end)}`
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const now = readFileSync(PAGE, 'utf8')
  const links = await arrows()
  const next = place(
    now,
    ['app', 'shared'].map((near) => draw(between(links, near))),
  )
  if (!process.argv.includes('--check')) writeFileSync(PAGE, next)
  else if (next !== now) {
    console.error(`The drawing of ${PAGE} is not the code any more. Run: npm run c4, and read what changed.`)
    process.exitCode = 1
  } else console.log('The drawing of the components is the code')
}
