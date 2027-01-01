// The small rules, to the letter: files that other tools open, lists that people read, limits that must not move.
import * as fc from 'fast-check'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, vi } from 'vitest'
import { fileIcon, readTree } from '../app/utils/file-tree.ts'
import { ico } from '../app/brand/ico.ts'
import { drawName, shareBill } from '../app/simulations/mini.ts'
import { wantsFrench } from '../app/utils/home-language.ts'
import { paintText } from '../app/utils/paint.ts'
import { zip } from '../app/brand/zip.ts'
import { markPlan, markSoft, markSvg, markWidth, tilePlan } from '../shared/domain/mark.ts'
import { matchRole, monthsOf, sinceOf } from '../shared/domain/match.ts'
import { assessNeed, whoDoes } from '../shared/domain/method.ts'
import { method } from '../shared/content/method-text.ts'
import { cycleMarkdown, methodMarkdown, specMarkdown, teamsMarkdown } from '../shared/application/method-markdown.ts'
import { BRAIN, buildMind, recall } from '../shared/domain/mind.ts'
import { mindMarkdown } from '../shared/application/mind-markdown.ts'
import { reviewTools } from '../shared/domain/review.ts'
import { filterFromQuery, filterToQuery, findStars } from '../shared/domain/stars.ts'
import { starsMarkdown } from '../shared/application/stars-markdown.ts'
import { starsText } from '../shared/content/stars-text.ts'
import { text } from '../shared/content/text.ts'
import worker from '../worker/index.ts'
import { wantsMarkdown } from '../worker/markdown.ts'

const role = (title, [start, end], stack, { brings = [], summary = '' } = {}) => ({
  title,
  company: 'A',
  start,
  end,
  stack,
  brings,
  summary,
  url: `/${title}`,
  lang: 'en',
})

test('a bill: for any amount, any number of people, nothing is lost', () => {
  fc.assert(
    fc.property(fc.nat(1e7), fc.integer({ min: 1, max: 50 }), fc.constantFrom(0, 1), (total, people, option) => {
      const { each, first, tip } = shareBill(total, people, option)
      expect(first + each * (people - 1)).toBe(total + tip)
      if (option) {
        expect(each % 100).toBe(0)
        expect(each).toBe(first)
        expect(tip).toBeLessThan(people * 100)
      } else {
        expect(tip).toBe(0)
        expect(first - each).toBeLessThan(people)
      }
    }),
  )
  expect(shareBill(5000, 3, 0)).toEqual({ each: 1666, first: 1668, tip: 0 })
  expect(shareBill(5000, 3, 1)).toEqual({ each: 1700, first: 1700, tip: 100 })
})

test('a draw: everybody can be picked, and the last one only with the first rule', () => {
  expect([0, 0.34, 0.67].map((dice) => drawName(['a', 'b', 'c'], 'b', 0, dice))).toEqual(['a', 'b', 'c'])
  expect([0, 0.34, 0.67].map((dice) => drawName(['a', 'b', 'c'], 'b', 1, dice))).toEqual(['a', 'a', 'c'])
  expect(drawName(['a', 'b'], 'a', 1, 0)).toBe('b')
})

test('a tree: folders, notes, and what is not a tree', () => {
  const file = (name) => ({ name, folder: false, children: [] })
  expect(readTree('app/\n├── a.ts\n└── lib/\n    ├── b.ts\n    └── empty/')).toEqual([
    {
      name: 'app',
      folder: true,
      children: [
        file('a.ts'),
        { name: 'lib', folder: true, children: [file('b.ts'), { name: 'empty', folder: true, children: [] }] },
      ],
    },
  ])
  expect(readTree('.\n\n├── a\n└── b')).toEqual([file('a'), file('b')])
  expect(readTree('one/\n├── a\ntwo/\n└── b').map((one) => one.name)).toEqual(['one', 'two'])
  // A folder that holds only a folder is read with it, a folder that holds only a file is not.
  expect(readTree('x/\n└── y/\n    └── z/\n        └── f')).toEqual([
    { name: 'x/y/z', folder: true, children: [file('f')] },
  ])
  expect(readTree('a\n├── b')).toBeUndefined()
  expect(readTree('a\n\n\n├── b')).toBeUndefined()
  expect(readTree('a\nb\nc')).toBeUndefined()
  // `tree /f` writes the files of a folder without a branch.
  expect(readTree('C:.\n├───src\n│       a.txt\n│       b.txt\n└───out\n        c.txt')).toEqual([
    {
      name: 'C:.',
      folder: true,
      children: [
        { name: 'src', folder: true, children: [file('a.txt'), file('b.txt')] },
        { name: 'out', folder: true, children: [file('c.txt')] },
      ],
    },
  ])
  // A line of the drawing without a name is only a space.
  expect(readTree('a/\n│\n├── b\n│   \n└── c')).toEqual([{ name: 'a', folder: true, children: [file('b'), file('c')] }])
})

test('a file has its logo, or a plain drawing', () => {
  const logos = {
    'A.java': 'java',
    'b.kts': 'kotlin',
    'b.kt': 'kotlin',
    'c.rs': 'rust',
    'Cargo.toml': 'rust',
    'd.tsx': 'typescript',
    'd.ts': 'typescript',
    'e.py': 'python',
    'f.vue': 'vue',
    'g.tf': 'terraform',
    'h.proto': 'protobuf',
    'i.adoc': 'asciidoctor',
    'pom.xml': 'maven',
    'docker-compose.yml': 'docker',
    'compose.yaml': 'docker',
    Dockerfile: 'docker',
    '.gitignore': 'git',
  }
  for (const [name, logo] of Object.entries(logos))
    expect(fileIcon(name), name).toEqual({ logo: `/images/logos/${logo}.svg` })
  for (const name of ['a.json', 'a.ndjson']) expect(fileIcon(name)).toEqual({ icon: 'i-lucide-file-braces' })
  for (const name of ['a.yml', 'a.yaml', 'a.toml', 'a.properties', 'a.conf'])
    expect(fileIcon(name)).toEqual({ icon: 'i-lucide-file-cog' })
  for (const name of [
    'a.txt',
    'my-pom.xml',
    'pom.xml.bak',
    'a.java.bak',
    'a.json.bak',
    'a.yml.bak',
    'ajson',
    'x.git',
    'my-cargo.x',
    'a.adoc2',
    'a.tfx',
  ])
    expect(fileIcon(name), name).toEqual({ icon: 'i-lucide-file-text' })
})

test('colours: any text comes back whole, and marks stay in their place', () => {
  fc.assert(
    fc.property(
      fc.string({ unit: fc.constantFrom('"', '`', '*', '#', ' ', '\n', '-', ':', '{', 'a', '1', '.', '\\', 'é') }),
      fc.constantFrom('json', 'shell', 'markdown', undefined),
      (text, language) => {
        const pieces = paintText(text, language)
        expect(pieces.map((one) => one.text).join('')).toBe(text)
        expect(pieces.every((one) => one.text)).toBe(true)
      },
    ),
  )
  const marks = (text, language) =>
    paintText(text, language)
      .filter((one) => one.paint)
      .map(({ text, paint }) => `${paint}:${text}`)
  expect(marks('{"a\\"b" : "c\\"d", "n": -1.5, "t": true, "z": null1}')).toEqual([
    'soft:{',
    'name:"a\\"b"',
    'soft::',
    'string:"c\\"d"',
    'soft:,',
    'name:"n"',
    'soft::',
    'number:-1.5',
    'soft:,',
    'name:"t"',
    'soft::',
    'key:true',
    'soft:,',
    'name:"z"',
    'soft::',
    'soft:}',
  ])
  expect(marks('  [1]')).toEqual(['soft:[', 'number:1', 'soft:]'])
  expect(marks('code -v --add-mcp \'{}\' "x" https://a.b/c d')).toEqual([
    'key:code',
    'name:-v',
    'name:--add-mcp',
    "string:'{}'",
    'string:"x"',
    'string:https://a.b/c',
  ])
  expect(marks('a-b --c\nd', 'shell')).toEqual(['key:a-b', 'name:--c', 'key:d'])
  expect(
    marks(
      '###### T [x]\n####### no\nurl: 1\nkey:x\n---\n---x\n```ts\n> q\n * a\n12. b\na - b\n**bold** *no*\n`c`',
      'markdown',
    ),
  ).toEqual([
    'key:###### T ',
    'name:url:',
    'soft:---',
    'soft:```ts',
    'soft:> ',
    'soft: * ',
    'soft:12. ',
    'name:**bold**',
    'string:`c`',
  ])
})

test('a ZIP that a real tool opens, with names in any language', async () => {
  const files = [
    { name: 'dossier/été.txt', bytes: new TextEncoder().encode('bonjour') },
    { name: 'b.bin', bytes: new Uint8Array(70_000).fill(7) },
    { name: 'empty', bytes: new Uint8Array() },
  ]
  const blob = zip(files)
  const at = join(mkdtempSync(join(tmpdir(), 'zip-')), 'a.zip')
  expect(blob.type).toBe('application/zip')
  writeFileSync(at, new Uint8Array(await blob.arrayBuffer()))
  const seen = JSON.parse(
    execFileSync(
      'python3',
      [
        '-I',
        '-c',
        'import json,sys,zipfile\nz=zipfile.ZipFile(sys.argv[1])\nassert z.testzip() is None\nprint(json.dumps([[i.filename,i.file_size,i.compress_size,i.CRC,list(i.date_time),i.flag_bits,i.create_version,i.extract_version] for i in z.infolist()]))',
        at,
      ],
      { encoding: 'utf8' },
    ),
  )
  expect(seen.map((one) => one.slice(0, 3))).toEqual(files.map(({ name, bytes }) => [name, bytes.length, bytes.length]))
  for (const one of seen) expect(one.slice(4)).toEqual([[1980, 1, 1, 0, 0, 0], 0x800, 20, 20])
  // The end of the file tells where the list is, and how long.
  const bytes = new DataView(await blob.arrayBuffer())
  const end = bytes.byteLength - 22
  const [size, start] = [bytes.getUint32(end + 12, true), bytes.getUint32(end + 16, true)]
  expect([
    bytes.getUint32(end, true),
    bytes.getUint16(end + 8, true),
    bytes.getUint16(end + 10, true),
    start + size,
  ]).toEqual([0x06054b50, 3, 3, end])
  expect(bytes.getUint32(start, true)).toBe(0x02014b50)
})

test('a favicon, byte by byte', () => {
  expect([
    ...ico([
      { size: 16, bytes: new Uint8Array([9, 8]) },
      { size: 256, bytes: new Uint8Array([7]) },
    ]),
  ]).toEqual([
    0, 0, 1, 0, 2, 0, 16, 16, 0, 0, 1, 0, 32, 0, 2, 0, 0, 0, 38, 0, 0, 0, 0, 0, 0, 0, 1, 0, 32, 0, 1, 0, 0, 0, 40, 0, 0,
    0, 9, 8, 7,
  ])
})

test('the matcher: years, months, order and other ways to write a name', () => {
  const roles = [
    role('Dev', ['2019-11', '2020-02'], ['Java', 'Kafka']),
    role('Lead', ['2021-01'], ['Java', 'Vue.js', 'NestJS', 'Micro-frontends', 'ADR', 'C4 model']),
  ]
  expect(monthsOf(roles, '2021-03')).toBe(7)
  expect(monthsOf([], '2021-03')).toBe(0)
  const { found } = matchRole('Kafka, Java, Vue', roles, '2021-03')
  expect(found).toEqual([
    { skill: 'Java', months: 7, since: 2019, roles: ['Dev, A', 'Lead, A'], url: '/Lead' },
    { skill: 'Kafka', months: 4, since: 2019, roles: ['Dev, A'], url: '/Dev' },
    { skill: 'Vue.js', months: 3, since: 2021, roles: ['Lead, A'], url: '/Lead' },
  ])
  expect(sinceOf('Kafka', [{ start: '2025-01' }])).toBe(2023)
  expect(sinceOf('Java', [{ start: '2025-01' }, { start: '2020-01' }])).toBe(2020)
  const names = (job) => matchRole(job, roles).found.map((one) => one.skill)
  for (const [job, name] of [
    ['microfrontend', 'Micro-frontends'],
    ['micro front-ends', 'Micro-frontends'],
    ['Nest.js', 'NestJS'],
    ['C4', 'C4 model'],
    ['architecture decision records', 'ADR'],
    ['VUEJS', 'Vue.js'],
  ])
    expect(names(job), job).toEqual([name])
  for (const job of ['nest', 'the best nest of all', 'adrift', 'xjava', 'java+', 'a.java'])
    expect(names(job), job).toEqual([])
  expect(matchRole('SCRUM, k8s, clean architecture', roles).listed).toEqual([
    { skill: 'Hexagonal architecture', url: '/experience/' },
    { skill: 'Agile and Scrum', url: '/software-factory/' },
  ])
  expect(matchRole('react, reactive, reactor, Next.js', roles).missing).toEqual(['Next.js', 'React'])
})

test('sixteen needs, one way of working each, and a reason', () => {
  const both = [true, false]
  const needs = both.flatMap((clear) =>
    both.flatMap((checkable) => both.flatMap((often) => both.map((costly) => ({ clear, checkable, often, costly })))),
  )
  const answers = needs.map(assessNeed).map(({ level, reason }) => `${level} ${reason}`)
  expect(answers).toEqual([
    'boosted costly',
    'fusion ready',
    'boosted costly',
    'boosted once',
    ...Array(4).fill('hand noCheck'),
    'hand risky',
    'boosted unclear',
    'hand risky',
    'boosted unclear',
    ...Array(4).fill('hand noCheck'),
  ])
  for (const lang of ['en', 'fr']) {
    const said = methodMarkdown(lang).split('\n\n')
    expect(said).toHaveLength(6)
    expect(said[1].split('\n')).toHaveLength(method[lang].steps.length)
    expect(said[1].split('\n')[0]).toBe(`- ${method[lang].steps[0]}: ${method[lang].who.person}`)
  }
  expect(new Set(whoDoes('hand'))).toEqual(new Set(['person']))
  expect(whoDoes('fusion')).toContain('agent')
})

test('the drawings of the articles are written out for agents, in both languages', () => {
  for (const lang of ['en', 'fr']) {
    const { strengths, spec } = text[lang]
    const steps = cycleMarkdown(lang).split(/\n\n(?=\*\*)/)
    expect(steps).toHaveLength(7)
    strengths.list.forEach((one, i) =>
      expect(steps[i]).toBe(
        `**${one.step} (${one.name})**\n\n- ${strengths.person}: ${one.text}\n- ${strengths.agent}: ${one.agent}\n- ${strengths.gain}: ${one.gain}`,
      ),
    )
    const teams = teamsMarkdown(lang).split('\n\n')
    expect(teams).toHaveLength(10)
    strengths.shapes.list.forEach((team, i) => {
      expect(teams[2 * i]).toBe(`**${team.name}**`)
      expect(teams[2 * i + 1].split('\n')).toEqual(
        ['hand', 'boosted', 'fusion'].map((level) => `- ${method[lang].levels[level].name}: ${team[level]}`),
      )
    })
    expect(teams[8]).toBe(`${strengths.shapes.dependsTitle}:`)
    expect(teams[9].split('\n')).toEqual(strengths.shapes.depends.map((one) => `- ${one.name}: ${one.text}`))
    const [title, rule, line] = specMarkdown(lang).split('\n\n')
    expect(title).toBe(`**${spec.title}**`)
    for (const words of spec.rule) expect(rule).toContain(words)
    expect(line.split('\n')).toEqual(spec.steps.map((step, i) => `${i + 1}. ${step.name} (${step.time}): ${step.text}`))
  }
})

const mindRoles = [
  role('Dev', ['2020-01', '2020-12'], ['Java', 'Kafka', 'Docker'], {
    brings: [{ name: 'Payments', lobe: 'value', proof: 'Seen in production.' }],
    summary: 'Payments for shops',
  }),
  role('Lead', ['2021-01', '2021-12'], ['Kafka', 'MCP'], {
    brings: [{ name: 'Mentoring', lobe: 'people', proof: 'Reviews every week.' }],
    summary: 'Guides a crew',
  }),
]
test('the mind: who is linked to whom, and always the same drawing', () => {
  const { neurons, synapses } = buildMind(mindRoles)
  expect(neurons.map(({ name, kind, lobe, roles }) => [name, kind, lobe, roles.join()])).toEqual([
    ['Dev', 'role', 'people', '0'],
    ['Lead', 'role', 'people', '1'],
    ['Java', 'skill', 'code', '0'],
    ['Kafka', 'skill', 'data', '0,1'],
    ['Docker', 'skill', 'platform', '0'],
    ['Payments', 'strength', 'value', '0'],
    ['MCP', 'skill', 'agents', '1'],
    ['Mentoring', 'strength', 'people', '1'],
  ])
  expect(synapses).toEqual([
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [1, 3],
    [1, 6],
    [1, 7],
  ])
  expect(neurons.map(({ at }) => at.map((value) => value.toFixed(8)).join(' '))).toMatchInlineSnapshot(`
    [
      "-0.85000000 0.08000000 0.25000000",
      "0.85000000 0.21509264 -0.12621153",
      "-0.71359969 -0.19272814 -0.15914438",
      "0.47742663 0.34309896 -0.17601598",
      "0.63286034 -0.14576640 0.15056120",
      "-1.12477960 0.30787390 0.07664341",
      "0.14478053 -0.20793972 0.27294055",
      "-0.19838797 0.54162302 -0.02443094",
    ]
  `)
  expect(buildMind(mindRoles)).toEqual({ neurons, synapses })
  expect(buildMind([mindRoles[0]]).neurons[0].at[0]).toBe(-0.85)
})
test('the mind of a long career stays in its brain, and its neurons apart', () => {
  const { neurons } = buildMind([
    role(
      'Dev',
      ['2020-01', '2020-12'],
      Array.from({ length: 40 }, (_, i) => `Tool ${i}`),
    ),
    role('Lead', ['2021-01', '2021-12'], []),
  ])
  const small = neurons.slice(2)
  for (const { at } of small) expect(Math.hypot(...at.map((value, axis) => value / BRAIN[axis]))).toBeLessThan(0.8601)
  expect(small.slice(0, 6).map(({ at }) => at.map((value) => value.toFixed(8)).join(' '))).toMatchInlineSnapshot(`
    [
      "0.76143927 0.51516725 0.17963121",
      "0.42255258 0.45008135 0.35888931",
      "0.53356495 0.47785407 -0.14941235",
      "0.94047938 0.28410163 0.39842202",
      "0.18442973 0.38144371 0.04258203",
      "1.14972616 0.29384553 0.02891991",
    ]
  `)
})
test('the mind recalls by the meaning words, and writes itself for agents', () => {
  expect(recall('payment', mindRoles)).toEqual({ found: [], missing: [], strengths: ['Payments'], roles: ['Dev, A'] })
  expect(recall('REVIEWS', mindRoles).strengths).toEqual(['Mentoring'])
  expect(recall('your team with this for all, pay', mindRoles)).toMatchObject({ strengths: [], roles: [] })
  expect(recall('withdraw seen', mindRoles).strengths).toEqual(['Payments'])
  const said = mindMarkdown(mindRoles, 'en')
  expect(said).toMatch(/- \*\*Kafka\*\* \(.*2020.*\): Dev, A; Lead, A\n/)
  expect(said).toContain('- **Payments**: Dev, A. Seen in production.\n')
  expect(said.match(/^## /gm)).toHaveLength(7)
  expect(said).not.toContain('**Dev**')
})

test('the checker of tools: each limit, and the order of what it says', () => {
  const good = {
    name: 'find_order',
    description: 'Find an order by its number, with its delivery and payment.',
    annotations: { readOnlyHint: true },
  }
  const review = (...tools) => reviewTools(JSON.stringify(tools)).findings
  for (const bad of ['[]', '[null]', '[{"name": 1}]', '[{"name":"a"}, {}]', 'null', '{"tools": []}', '3'])
    expect(reviewTools(bad), bad).toBeUndefined()
  expect(reviewTools(JSON.stringify({ result: { tools: [good] } }))).toEqual(
    reviewTools(JSON.stringify({ tools: [good] })),
  )
  expect(reviewTools(JSON.stringify([good]))).toEqual({
    count: 1,
    tokens: Math.round(JSON.stringify([good]).length / 4),
    findings: [],
  })
  const many = (count) => Array.from({ length: count }, (_, i) => ({ ...good, name: `a${i}_b${i}x` }))
  expect(review(...many(20))).toEqual([])
  expect(review(...many(21))).toEqual([{ rule: 'many', fix: false, detail: '21' }])
  expect(review({ ...good, description: 'x'.repeat(39) })).toEqual([
    { rule: 'shortDescription', fix: false, tool: 'find_order' },
  ])
  expect(review({ ...good, description: 'x'.repeat(40) })).toEqual([])
  expect(review({ name: 'a_b' })).toEqual([
    { rule: 'noDescription', fix: true, tool: 'a_b' },
    { rule: 'noHint', fix: false, tool: 'a_b' },
  ])
  expect(review({ ...good, description: '   ' })[0].rule).toBe('noDescription')
  expect(review(good, good)).toEqual([{ rule: 'twice', fix: true, tool: 'find_order' }])
  const inputs = {
    properties: {
      a: {},
      b: null,
      c: { type: 'object', description: 'x' },
      d: { type: 'object', description: 'x', properties: {} },
      e: { type: 'object', description: 'x' },
    },
  }
  expect(review({ ...good, inputSchema: inputs })).toEqual([
    { rule: 'openInput', fix: true, tool: 'find_order', detail: 'c, e' },
    { rule: 'inputs', fix: false, tool: 'find_order', detail: 'a, b' },
  ])
  for (const name of ['delete_order', 'orderDelete', 'user.create', 'send-mail', 'my pay', 'set', 'v2Update'])
    expect(
      review({ ...good, name }).map((one) => one.rule),
      name,
    ).toEqual(['wrongHint'])
  for (const name of ['settings', 'address', 'get_updates', 'reset'])
    expect(review({ ...good, name }), name).toEqual([])
  expect(review({ ...good, name: 'delete_order', annotations: { readOnlyHint: false } })).toEqual([])
  expect(review(good, { ...good, name: 'list_orders' })).toEqual([])
  expect(review(good, { ...good, name: 'listOrders' }, { ...good, name: 'readOrder' })).toEqual([
    { rule: 'mirror', fix: false, detail: 'find_order, listOrders, readOrder' },
  ])
})

const small = {
  date: '2026-01-01',
  from: 'https://github.com/x',
  subjects: ['data-messaging', 'agent-mcp', 'data-sql'],
  languages: ['Java', 'Rust'],
  list: [
    ['a/last-kafka', 'A broker', 0, 5000, 202601, 0, 0, 'stream'],
    ['b/kafka', 'Élan', 1, 999, 202512, 0, 0, ''],
    ['c/mcp', 'Server', 1, 1000, 202501, 1, 0, ''],
    ['d/old-kafka', '', 0, 10, 202001, 0, 1, ''],
    ['e/e', '', 0, 7, 202002, 0, 0, ''],
    ['f/f', '', 0, 8, 202002, 0, 0, ''],
  ],
}
test('the stars: each filter alone, then together, and the order', () => {
  const find = (filter) => findStars(small, filter)
  expect(find({})).toEqual([0, 1, 2, 3, 4, 5])
  expect(find({ theme: 'data' })).toEqual([0, 1, 3, 4, 5])
  expect(find({ subject: 'agent-mcp' })).toEqual([2])
  expect(find({ language: 0 })).toEqual([0, 3, 4, 5])
  expect(find({ year: 2020 })).toEqual([3, 4, 5])
  expect(find({ year: 2025, language: 1, theme: 'agents', words: 'mcp' })).toEqual(find({ words: 'mcp' }))
  expect(find({ least: 1000 })).toEqual([0, 2])
  expect(find({ least: 1001 })).toEqual([0])
  expect(find({ alive: true })).toEqual([0, 1, 2, 4, 5])
  expect(find({ least: 1000, order: 'gems' })).toEqual([])
  expect([starsText.en.atLeast('5'), starsText.fr.atLeast('5')]).toEqual(['5+ stars', '5+ étoiles'])
  expect(find({ order: 'gems' })).toEqual([1, 4, 5])
  expect(find({ order: 'top' })).toEqual([0, 2, 1, 3, 5, 4])
  expect(find({ order: 'top', words: 'kafka', theme: 'data', language: 0 })).toEqual([0, 3, 5, 4])
  expect(find({ words: ' KAFKA ' })[0]).toBe(1)
  expect(find({ words: 'elan' })).toEqual([1])
  expect(find({ words: 'stream broker java' })).toEqual([0])
  expect(find({ words: 'broker rust' })).toEqual([])
})
test('the stars, written for agents', () => {
  const said = starsMarkdown(small, 'en')
  expect(said).toContain(
    '(5): [a/last-kafka](https://github.com/a/last-kafka), [b/kafka](https://github.com/b/kafka), [d/old-kafka](https://github.com/d/old-kafka), [f/f](https://github.com/f/f)\n'.trimEnd(),
  )
  expect(said).not.toContain('e/e')
  expect(said).not.toContain('(0)')
  expect(
    said.startsWith('Full list: https://www.maoudia.com/stars.json (2026-01-01), from https://github.com/x.'),
  ).toBe(true)
  expect(starsMarkdown(small, 'fr')).toMatch(/^Liste complète/)
  expect([0, 1, 2, 1200].map(starsText.en.found)).toEqual(['0 projects', '1 project', '2 projects', '1,200 projects'])
  expect([0, 1, 2].map(starsText.fr.found)).toEqual(['0 projet', '1 projet', '2 projets'])
  expect(starsText.en.stars('5')).toBe('5 stars on GitHub')
  expect(starsText.fr.stars('5')).toBe('5 étoiles sur GitHub')
})

test('the stars: a filter goes into an address and comes back', () => {
  const languages = ['', 'Rust', 'C++']
  const filter = {
    words: 'mcp server',
    theme: 'agents',
    subject: 'agent-mcp',
    language: 2,
    year: 2025,
    least: 50_000,
    alive: true,
    order: 'gems',
  }
  expect(filterFromQuery(filterToQuery(filter, languages), languages)).toEqual(filter)
  expect(filterToQuery({ words: ' ', order: 'top', least: 0 }, languages)).toBe('')
  const nothing = filterFromQuery('?theme=toString&subject=agent-mcp&language=Cobol&year=x&stars=5&order=no', languages)
  expect(filterToQuery(nothing, languages)).toBe('')
  expect(filterFromQuery('?theme=agents', languages).language).toBeUndefined()
})

test('the Worker: which answer for which request', async () => {
  const seen = []
  const ASSETS = {
    fetch: async (input) => {
      const url = String(input.url ?? input)
      seen.push(url)
      return new Response(url.endsWith('.md') ? '# Page' : 'page', { headers: { vary: 'Origin' } })
    },
  }
  const ask = (path, { host = 'www.maoudia.com', ...options } = {}) =>
    worker.fetch(new Request(`https://${host}${path}`, options), { ASSETS })
  const accept = 'text/markdown'
  const text = await ask('/blog/', { headers: { accept } })
  expect(await text.text()).toBe('# Page')
  expect(Object.fromEntries(text.headers)).toEqual({
    'content-type': 'text/markdown; charset=utf-8',
    vary: 'Accept',
    'cache-control': 'public, max-age=0, must-revalidate',
    'x-content-type-options': 'nosniff',
  })
  const head = await ask('/blog/', { method: 'HEAD', headers: { accept } })
  expect(head.headers.get('content-type')).toMatch(/markdown/)
  expect(head.body).toBeNull()
  // A file, or a request that writes, is never turned into Markdown.
  for (const [path, options] of [
    ['/a.png', { headers: { accept } }],
    ['/blog/', { method: 'POST', headers: { accept } }],
    ['/blog/', { headers: { accept: 'text/html' } }],
  ])
    expect(await (await ask(path, options)).text(), path).toBe('page')
  expect((await ask('/blog/')).headers.get('vary')).toBe('Origin, Accept')
  expect((await ask('/a.png')).headers.get('vary')).toBe('Origin')
  // Only a preview hides from search engines.
  expect((await ask('/blog/')).headers.get('x-robots-tag')).toBeNull()
  expect((await ask('/blog/', { host: 'pr-8.x.workers.dev' })).headers.get('x-robots-tag')).toBe('noindex')
  expect((await ask('/', { host: 'workers.dev.example' })).headers.get('x-robots-tag')).toBeNull()
  expect((await ask('/mcp/server-card')).headers.get('content-type')).toMatch(/server-card/)
})
test('the home page: French for a French browser, until the visitor says otherwise', () => {
  expect(wantsFrench(null, ['fr-FR', 'en'], false)).toBe(true)
  expect(wantsFrench(null, ['de', 'FR'], false)).toBe(true)
  expect(wantsFrench(null, ['en-US', 'fr'], false)).toBe(false)
  expect(wantsFrench(null, ['frr', 'de'], false)).toBe(false)
  expect(wantsFrench(null, [], false)).toBe(false)
  expect(wantsFrench('en', ['fr'], false)).toBe(false)
  expect(wantsFrench('fr', ['en'], false)).toBe(true)
  expect(wantsFrench('fr', ['fr'], true)).toBe(false)
})

test('what a browser and an agent accept', () => {
  for (const yes of [
    'text/markdown, text/html',
    'TEXT/MARKDOWN',
    'text/html;q=0.8,text/markdown; q=0.8',
    'text/html; charset=utf-8; q=0.1, text/markdown;q=0.2',
  ])
    expect(wantsMarkdown(yes), yes).toBe(true)
  for (const no of [
    '',
    '*/*',
    'text/markdownx',
    'x-text/markdown',
    'text/markdown;q=0.0',
    'text/markdown;q=0.4, text/html;q=0.5',
  ])
    expect(wantsMarkdown(no), no).toBe(false)
})
test('the MCP server: what it refuses, and how', async () => {
  const VERSION = 'io.modelcontextprotocol/protocolVersion'
  const failing = {
    ASSETS: {
      fetch: async () => {
        throw new Error('down')
      },
    },
  }
  const send = (options, env = failing) => worker.fetch(new Request('https://www.maoudia.com/mcp', options), env)
  const post = (body, headers = {}, env) => send({ method: 'POST', headers, body: JSON.stringify(body) }, env)
  const hello = await send({ method: 'OPTIONS' })
  expect(hello.status).toBe(204)
  expect(hello.headers.get('access-control-allow-origin')).toBe('*')
  expect(hello.headers.get('access-control-allow-methods')).toBe('POST, OPTIONS')
  const get = await send({})
  expect(get.headers.get('allow')).toBe('POST, OPTIONS')
  expect(get.headers.get('access-control-allow-origin')).toBe('*')
  const error = async (response) => {
    const {
      jsonrpc,
      id,
      error: { code, message },
    } = await response.json()
    expect(jsonrpc).toBe('2.0')
    return [response.status, id, code, message]
  }
  const list = { jsonrpc: '2.0', id: 1, method: 'tools/list' }
  const meta = { _meta: { [VERSION]: '2026-07-28' } }
  const headers = { 'MCP-Protocol-Version': '2026-07-28', 'Mcp-Method': 'tools/list' }
  // Exactly the limit is still read.
  expect((await send({ method: 'POST', body: JSON.stringify(list).padEnd(100_000) })).status).toBe(200)
  expect(await error(await post({ ...list, params: meta }))).toEqual([
    400,
    1,
    -32020,
    "Header mismatch: MCP-Protocol-Version is 'null' and the body says '2026-07-28'",
  ])
  // The header alone is not enough either.
  expect((await error(await post(list, headers)))[2]).toBe(-32020)
  expect((await post(list, { 'MCP-Protocol-Version': '2025-06-18' })).status).toBe(200)
  expect((await post({ ...list, params: meta }, headers)).status).toBe(200)
  // An older client gets its errors with a status of 200, a newer one with 404 for an unknown method.
  expect((await post({ ...list, method: 'nothing' })).status).toBe(200)
  expect(
    (await post({ ...list, method: 'nothing', params: meta }, { ...headers, 'Mcp-Method': 'nothing' })).status,
  ).toBe(404)
  expect(
    (
      await post(
        { ...list, method: 'prompts/get', params: { name: 'no', ...meta } },
        { ...headers, 'Mcp-Method': 'prompts/get', 'Mcp-Name': 'no' },
      )
    ).status,
  ).toBe(200)
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(
    await error(
      await post({ ...list, method: 'tools/call', params: { name: 'search_site', arguments: { query: 'java' } } }),
    ),
  ).toEqual([500, 1, -32603, 'The server failed. Try again.'])
  expect(log).toHaveBeenCalledOnce()
  log.mockRestore()
})

// The edges that the mutation tests (npm run mutation) found without a test.
test('a tree with spaces at the end of its lines, and a drawn root', () => {
  const file = (name) => ({ name, folder: false, children: [] })
  expect(readTree('a/  \n  \n├── b/c.txt  \n└── d/  ')).toEqual([
    { name: 'a', folder: true, children: [file('b/c.txt'), { name: 'd', folder: true, children: [] }] },
  ])
  expect(readTree('├── a\n├── .\n└── b')).toEqual([file('a'), { name: '.', folder: true, children: [] }, file('b')])
  expect(readTree('.\n├── a\nb')).toHaveLength(2)
  expect(readTree('r\n├── a\n│     x\n│     y\n    z')).toEqual([
    { name: 'r', folder: true, children: [{ name: 'a', folder: true, children: [file('x'), file('y')] }, file('z')] },
  ])
})
test('the matcher sorts by the first year, then by the time spent', () => {
  const roles = [
    role('Now', ['2024-01', '2024-02'], ['MCP', 'Python']),
    role('Then', ['2020-01', '2020-06'], ['Rust', 'Java']),
    role('More', ['2020-01', '2021-06'], ['Java', 'Angular']),
  ]
  expect(
    matchRole('MCP, Python, Rust, Java, Angular', roles, '2025-01').found.map((one) => [
      one.skill,
      one.since,
      one.months,
    ]),
  ).toEqual([
    ['Java', 2020, 18],
    ['Angular', 2020, 18],
    ['Rust', 2020, 6],
    ['MCP', 2024, 2],
    ['Python', 2024, 2],
  ])
  vi.useFakeTimers({ now: new Date('2024-05-31T10:00:00Z') })
  expect(monthsOf([{ start: '2024-01' }])).toBe(5)
  vi.useRealTimers()
})
test('a strength and a technology of the same name are two neurons', () => {
  const roles = [
    role('Dev', ['2020-01', '2020-12'], ['Security'], { brings: [{ name: 'Security', lobe: 'value', proof: 'x' }] }),
    role('Mid', ['2021-01', '2021-12'], []),
    role('Lead', ['2022-01', '2022-12'], ['Security']),
  ]
  const { neurons } = buildMind(roles)
  expect(neurons.slice(3).map(({ kind, roles }) => [kind, roles])).toEqual([
    ['skill', [0, 2]],
    ['strength', [0]],
  ])
  expect(neurons.slice(0, 3).map(({ at }) => at[0])).toEqual([-0.85, 0, 0.85])
  expect(neurons.every(({ at }) => at.length === 3)).toBe(true)
  // Six letters are the root of a word: "deployments" recalls "deploys". A plural is the same word.
  const recalled = (need) =>
    recall(need, [
      role('Dev', ['2020-01', '2020-12'], [], {
        brings: [{ name: 'Deploy often', lobe: 'agile', proof: 'Crisis calls.' }],
      }),
    ]).strengths
  for (const need of ['deployments', 'DEPLOY', 'crisi', 'call']) expect(recalled(need), need).toEqual(['Deploy often'])
  for (const need of ['', 'a b', 'with this need']) expect(recalled(need), need).toEqual([])
  expect(recall('team', [role('Team lead', ['2020-01', '2020-12'], [])]).roles).toEqual([])
})
test('the checker: names with one word, an s in the middle, and the serious ones first', () => {
  const good = {
    description: 'Find an order by its number, with its delivery and payment.',
    annotations: { readOnlyHint: true },
  }
  const review = (...tools) => reviewTools(JSON.stringify(tools)).findings
  expect(review(...['get_user_list', 'find_order_list', 'read_x_list'].map((name) => ({ ...good, name })))).toEqual([])
  // A name that starts with a mark has no verb to remove.
  expect(review(...['_get_order', '_find_order', '_read_order'].map((name) => ({ ...good, name })))).toEqual([])
  expect(review(...['get_sale', 'find_ale', 'read_sales'].map((name) => ({ ...good, name })))).toEqual([])
  expect(
    review({ name: 'a_b', annotations: good.annotations, description: 'short' }, { ...good, name: 'pay' }).map(
      (one) => [one.rule, one.fix],
    ),
  ).toEqual([
    ['wrongHint', true],
    ['shortDescription', false],
  ])
})
test('the stars: spaces around the words, the place of a name, and each theme alone', () => {
  expect(findStars(small, { words: '  mcp   server ' })).toEqual([2])
  expect(
    findStars(
      {
        ...small,
        list: [
          ['a/x-kafka', '', 0, 1, 202601, 0, 0, ''],
          ['b/kafka-x', '', 0, 1, 202601, 0, 0, ''],
          ['c/y', 'kafka', 0, 1, 202601, 0, 0, ''],
          ['d/kafka-y', '', 0, 1, 202601, 0, 0, ''],
        ],
      },
      { words: 'kafka' },
    ),
  ).toEqual([1, 3, 0, 2])
  const said = starsMarkdown(small, 'en')
  const parts = said.split('\n\n**')
  expect(said.match(/^- /gm)).toHaveLength(2)
  expect(parts.find((one) => one.includes('c/mcp'))).toMatch(/\(1\): \[c\/mcp\]\(https:\/\/github\.com\/c\/mcp\)$/)
  expect(parts.find((one) => one.includes('kafka'))).not.toContain('c/mcp')
})
test('a call without parameters is refused, not a failure', async () => {
  const answer = await worker.fetch(
    new Request('https://www.maoudia.com/mcp', {
      method: 'POST',
      headers: { 'MCP-Protocol-Version': '2026-07-28' },
      body: '{"jsonrpc":"2.0","id":1,"method":"tools/call"}',
    }),
    {},
  )
  expect(answer.status).toBe(400)
  expect(wantsMarkdown('text/html;q=0.1 , text/markdown ;q=0.5')).toBe(true)
  expect(wantsMarkdown('text/html ;q=0.9, text/markdown;q=0.5')).toBe(false)
})
test('a sign of the brand: its place, its limits, and an SVG that stands alone', () => {
  const rings = { w: 44, h: 28, type: 'SVG' }
  const photo = { w: 986, h: 1120, type: 'WebP', sits: true }
  expect(markPlan(rings, 440, false)).toEqual({ w: 440, h: 280, x: 0, y: 0, dw: 440, dh: 280 })
  const plan = markPlan(rings, 1000, true)
  expect(plan.x).toBeCloseTo(plan.y)
  expect(plan.x * 2 + plan.dw).toBeCloseTo(1000)
  expect(Math.abs(plan.y * 2 + plan.dh - plan.h)).toBeLessThanOrEqual(0.5)
  const stands = markPlan(photo, 800, true)
  expect(stands.y).toBeCloseTo(96.97, 2)
  expect(Math.abs(stands.y + stands.dh - stands.h)).toBeLessThanOrEqual(0.5)
  expect(markPlan({ w: 4000, h: 1 }, 16, false).h).toBe(1)
  expect([5000, 3, '', 99.6].map(markWidth)).toEqual([4096, 16, 16, 100])
  // The limit is the one of the photo in the file, not of the file.
  expect(
    [
      [photo, 986, false],
      [photo, 987, false],
      [photo, 1200, true],
      [{ ...photo, real: 2048 }, 2048, false],
      [rings, 4096, false],
    ].map((one) => markSoft(...one)),
  ).toEqual([false, true, false, false, false])
  const source = '<?xml version="1.0"?>\n<svg viewBox="0 0 44 28"><g/></svg>'
  const inside = (ground) => markSvg(source, markPlan(rings, 440, ground !== 'none'), ground)
  expect(inside('none')).toBe(
    '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" viewBox="0 0 440 280"><svg x="0" y="0" width="440" height="280" viewBox="0 0 44 28"><g/></svg></svg>',
  )
  expect(inside('#020618')).toMatch(
    /^<svg [^>]+><rect width="100%" height="100%" fill="#020618"\/><svg x="37.22" y="37.22" width="365.56" /,
  )
  expect(inside('<rect fill="#fff"/>')).toContain('><rect fill="#fff"/><svg x="37.22"')
  // The background fills an icon: the sign keeps its place, and the corners are cut.
  const plan64 = tilePlan({ file: 'a.svg', at: [0.1, 0.2, 0.5, 0.25], round: 0.25 }, 400)
  expect(plan64).toEqual({ w: 400, h: 400, x: 40, y: 80, dw: 200, dh: 100, round: 100 })
  const tile = markSvg(source, plan64, '#020618')
  expect(tile).toContain('<rect width="400" height="400" rx="100"/></clipPath><g clip-path="url(#tile)"><rect ')
  expect(tile).toContain('<svg x="40" y="80" width="200" height="100" viewBox="0 0 44 28"><g/></svg></g></svg>')
})
