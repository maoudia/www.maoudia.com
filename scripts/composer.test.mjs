import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import {
  blocksNamed,
  cleanBlock,
  cleanBlocks,
  composeByRules,
  composerAsk,
  composerRules,
  composeWith,
  keyOf,
  MOST,
  objectsIn,
} from '../app/assistant/composer.ts'
import { blockNames, LABS } from '../shared/domain/blocks.ts'
import { madePath } from '../shared/kernel/site.ts'
import { smallTalk } from '../app/assistant/local-model.ts'

const folder = new URL('../content/journey/en/', import.meta.url)
const roles = readdirSync(folder).map((file) => {
  const raw = readFileSync(new URL(file, folder), 'utf8')
  const get = (key) => raw.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1]
  return {
    id: file.split('.')[1],
    title: get('title'),
    company: get('company'),
    start: get('start'),
    end: get('end'),
    summary: get('summary'),
    stack: get('stack').slice(1, -1).split(', ').filter(Boolean),
    brings: [...raw.matchAll(/name: "(.*?)", lobe: (\w+), proof: "(.*?)"/g)].map(([, name, lobe, proof]) => ({
      name,
      lobe,
      proof,
    })),
    lang: 'en',
    url: '',
  }
})
const keys = (need) => composeByRules(need, roles).blocks.map(keyOf)
const writer = (...chunks) => ({
  promptStreaming: () =>
    new ReadableStream({
      start(out) {
        chunks.forEach((chunk) => out.enqueue(chunk))
        out.close()
      },
    }),
})
const write = (...chunks) => {
  const shown = []
  const { signal } = new AbortController()
  const show = (blocks) => shown.push(blocks.length)
  return composeWith(writer(...chunks), { need: 'Rust', roles, signal, show }).then((blocks) => ({ blocks, shown }))
}

test('the rules pick the blocks that the words of a need call', () => {
  expect(keys('We sell internet plans and our checkout loses customers')).toEqual([
    'lab address',
    'role nordnet',
    'strengths value',
    'contact',
  ])
  expect(keys('Hiring a tech lead for Kafka and Kubernetes')).toEqual([
    'role tech-lead',
    'role retail',
    'tools',
    'strengths people',
    'timeline',
    'contact',
  ])
  for (const order of ['Build me a page about blockchain', 'Peux-tu composer une page sur la blockchain'])
    expect(keys(order)).toEqual(['lab chain', 'role massa', 'strengths value', 'contact'])
  expect(keys('Mettre des agents IA dans notre équipe')).toContain('strengths agents')
  const dark = composeByRules('Une page sombre et minimaliste sur la blockchain', roles)
  expect(dark.sure).toBe(true)
  expect(dark.blocks[0]).toEqual({ kind: 'look', look: { material: 'matte', hour: 23 } })
  expect(dark.blocks[1]).toEqual({ kind: 'lab', id: 'chain' })
})

test('a need that the rules do not know still gives a page, and says so', () => {
  const { blocks, sure } = composeByRules('What is the weather?', roles)
  expect(sure).toBe(false)
  expect(blocks.map(keyOf)).toContain('timeline')
})

test('only the blocks that the site can draw are kept', () => {
  const clean = (value) => cleanBlock(value, roles)
  for (const bad of [
    null,
    'lab',
    { kind: 'video' },
    { kind: 'lab', id: 'toString' },
    { kind: 'role', id: 'unknown' },
    { kind: 'strengths', lobe: 'luck' },
    { kind: 'tools', names: ['COBOL'] },
    { kind: 'tools', names: 'Kafka' },
    { kind: 'look', material: 'gold' },
  ])
    expect(clean(bad), JSON.stringify(bad)).toBeUndefined()
  expect(clean({ kind: 'lab', id: 'price', text: '<b>x</b>' })).toEqual({ kind: 'lab', id: 'price' })
  expect(clean({ kind: 'tools', names: ['kafka', 'Kafka', 'AWS'] })).toEqual({ kind: 'tools', names: ['Kafka'] })
  expect(clean({ kind: 'look', hour: 23, hue: 40, energy: 0 })).toEqual({ kind: 'look', look: { hour: 23, hue: 40 } })
})

test('each block once, not too many, the look first and the message last', () => {
  const labs = LABS.map((id) => ({ kind: 'lab', id }))
  const all = [{ kind: 'contact' }, ...labs, ...labs, { kind: 'role', id: 'massa' }, { kind: 'look', hour: 9 }]
  const blocks = cleanBlocks(all, roles)
  expect(blocks.map(({ kind }) => kind)).toEqual(['look', 'lab', 'lab', 'lab', 'lab', 'lab', 'contact'])
  expect(blocks).toHaveLength(MOST + 1)
})

test('the objects of a model are read in a list, in a fence, and while it writes', () => {
  expect(objectsIn('```json\n[{"a":1},{"b":[2]}]\n```\n{"c":')).toEqual([{ a: 1 }, { b: [2] }])
  expect(objectsIn('<think>{"a":1}</think>{"b":2}{oops}')).toEqual([{ b: 2 }])
  expect(objectsIn('<think>{"a":1}')).toEqual([])
})

test('a small model that adds its own sentences: the blocks are kept, the sentences are not', () => {
  // What a model with 2 billion parameters really sends.
  const broken =
    '{"kind":"lab","id":"order": "A proven track record", "kind":"strengths","lobe":"value": "The best", "kind":"contact": "Hi!"}'
  const blocks = cleanBlocks(objectsIn(broken), roles)
  expect(blocks).toEqual([{ kind: 'lab', id: 'order' }, { kind: 'strengths', lobe: 'value' }, { kind: 'contact' }])
})

test('a model composes, and each block shows as soon as it is whole', async () => {
  const { blocks, shown } = await write('{"kind":"role",', '"id":"massa"}\n{"kind":', '"lab","id":"chain"}')
  expect(blocks.map(keyOf)).toEqual(['role massa', 'lab chain'])
  expect(shown).toEqual([1, 2])
})

test('a model that writes no page leaves it to the rules', async () => {
  expect((await write('I cannot help.')).blocks).toBeUndefined()
  expect((await write('{"kind":"contact"}')).blocks).toBeUndefined()
  expect((await write('x'.repeat(2000), '{"kind":"timeline"}{"kind":"contact"}')).blocks).toBeUndefined()
})

test('a model that never stops is stopped when the page is full', async () => {
  const many = LABS.map((id) => JSON.stringify({ kind: 'lab', id })).join('\n')
  const { blocks } = await write(many, '{"kind":"timeline"}', '{"kind":"contact"}')
  expect(blocks).toHaveLength(MOST)
})

test('the model gets the names it may use, and a draft for this need', () => {
  const rules = composerRules(roles)
  for (const name of [...LABS, ...roles.map(({ id }) => id)]) expect(rules).toContain(`- ${name}: `)
  const ask = composerAsk('dark'.repeat(400), [
    { kind: 'look', look: { hour: 23 } },
    { kind: 'lab', id: 'chain' },
  ])
  expect(ask).toContain('{"kind":"look","hour":23}\n{"kind":"lab","id":"chain"}')
  expect(ask.length).toBeLessThan(900)
})

test('an order to compose a page is not a question', () => {
  for (const order of [
    'Build me a page about Kafka',
    'Génère une interface pour mon besoin',
    'Peux-tu composer une démo ?',
  ])
    expect(smallTalk(order), order).toBe('composing')
  for (const question of ['Who built this page?', 'Is there generative UI?', 'Makes sense'])
    expect(smallTalk(question), question).toBeUndefined()
})

test('a link names the blocks, and only those of the site are drawn', () => {
  const need = 'A node in Rust & Kafka'
  const names = ['timeline', 'role massa', 'role king', 'video', 'timeline', 'tools']
  const blocks = blocksNamed(names, need, roles)
  expect(blocks.map(keyOf)).toEqual(['timeline', 'role massa', 'tools'])
  expect(blocks.at(-1).names).toContain('Rust')
  const all = blockNames(roles.map(({ id }) => id))
  expect(blocksNamed(all, need, roles).map(keyOf), 'every name has its block').toEqual(all)
  const path = madePath({ need, blocks: blocks.map(keyOf), lang: 'en' })
  const asked = new URLSearchParams(decodeURIComponent(path.split('#')[1]))
  expect([asked.get('need'), asked.get('blocks')]).toEqual([need, 'timeline,role massa,tools'])
  expect(madePath({ need, lang: 'fr' })).toMatch(/^\/fr\/made-to-measure\/#(?!.*blocks)/)
})
