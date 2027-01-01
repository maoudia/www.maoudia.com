import { expect, test } from 'vitest'
import { between, componentOf, draw, place } from './c4.mjs'

const links = [
  { from: 'app/components/content/A.vue', to: 'app/scenes/a.ts', late: true },
  { from: 'app/components/B.vue', to: 'shared/domain/a.ts', late: false },
  { from: 'app/components/B.vue', to: 'app/components/C.vue', late: false },
  { from: 'app/components/B.vue', to: 'vue', late: false },
  { from: 'worker/index.ts', to: 'shared/application/a.ts', late: false },
]

test('a container is seen from close, the others from far', () => {
  expect(componentOf('app/scenes/a.ts', 'app')).toBe('app/scenes')
  expect(componentOf('app/scenes/a.ts', 'shared')).toBe('app')
  expect(componentOf('worker/mcp/a.ts', 'app')).toBe('worker')
  expect(componentOf('app/app.vue', 'app')).toBeUndefined()
  expect(componentOf('node_modules/vue/index.js', 'app')).toBeUndefined()
})

test('an arrow is dotted until one file needs the other at once', () => {
  const late = { one: 'app/components', other: 'app/scenes', late: true }
  const shared = { one: 'app/components', other: 'shared', late: false }
  expect(between(links, 'app')).toEqual([late, shared])
  const more = [...links, { from: 'app/components/D.vue', to: 'app/scenes/b.ts', late: false }]
  expect(between(more, 'app')[0]).toEqual({ ...late, late: false })
  expect(between(links, 'shared').map(({ one, other }) => `${one} ${other}`)).toEqual([
    'app shared/domain',
    'worker shared/application',
  ])
  expect(draw([late])).toContain('app_components -.-> app_scenes')
  expect(draw([shared])).toContain('app_components --> shared')
})

test('the drawing takes its place in the page, once', () => {
  const page = 'a\n<!-- c4: drawn by `npm run c4`, do not edit -->\nold\n<!-- /c4 -->\nb'
  const once = place(page, ['one', 'two'])
  expect(once).toContain('```mermaid\none\n```\n\n```mermaid\ntwo\n```\n\n<!-- /c4 -->\nb')
  expect(once).not.toContain('old')
  expect(place(once, ['one', 'two'])).toBe(once)
  expect(() => place('nothing', [])).toThrow('no place')
})
