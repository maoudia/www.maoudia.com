// A rule that never says no protects nothing: each one meets a small site that breaks it, and one that does not.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import rules from '../../.dependency-cruiser.cjs'
import { arrows, autoImports, FOLDERS, read, usedByName } from './graph.mjs'

let root
beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'layers-')))
})
afterAll(() => rmSync(root, { recursive: true }))

let count = 0
/** The rules that a site of these files breaks. Each file imports the ones of its list. */
async function broken(files) {
  const site = join(root, String(count++))
  const put = (file, text) => {
    mkdirSync(dirname(join(site, file)), { recursive: true })
    writeFileSync(join(site, file), text)
  }
  for (const folder of FOLDERS) mkdirSync(join(site, folder), { recursive: true })
  put('package.json', '{"dependencies":{"three":"1"}}')
  put('node_modules/three/package.json', '{"name":"three","main":"index.js"}')
  put('node_modules/three/index.js', '')
  for (const [file, imports] of Object.entries(files)) {
    put(file, imports.map((one) => `import '${one}'`).join('\n'))
    for (const one of imports.filter((path) => path.startsWith('.'))) {
      const target = join(dirname(file), one)
      if (!files[target]) put(target, '')
    }
  }
  const { summary } = await read(site)
  return summary.violations.map(({ rule }) => rule.name)
}

const BREAKS = {
  'no-cycles': { 'shared/domain/a.ts': ['./b.ts'], 'shared/domain/b.ts': ['./a.ts'] },
  'kernel-is-alone': { 'shared/kernel/a.ts': ['../domain/b.ts'] },
  'domain-is-pure': { 'shared/domain/a.ts': ['../content/b.ts'] },
  'content-is-data': { 'shared/content/a.ts': ['../application/b.ts'] },
  'application-is-portable': { 'shared/application/a.ts': ['../../app/utils/b.ts'] },
  'worker-is-thin': { 'worker/a.ts': ['../app/utils/b.ts'] },
  'server-is-thin': { 'server/a.ts': ['../app/utils/b.ts'] },
  'simulations-are-pure': { 'app/simulations/a.ts': ['../utils/b.ts'] },
  'engines-do-not-know-the-pages': { 'app/scenes/a.ts': ['../components/b.vue'] },
  'three-stays-in-the-scenes': { 'app/components/a.ts': ['three'] },
}

test('every rule of the layers has a site that breaks it', () => {
  expect(Object.keys(BREAKS).sort()).toEqual(rules.forbidden.map((rule) => rule.name).sort())
})

test.each(Object.entries(BREAKS))('%s says no', async (name, files) => {
  expect(await broken(files)).toContain(name)
})

test('a site that follows the layers breaks no rule', async () => {
  expect(
    await broken({
      'shared/domain/a.ts': ['../kernel/b.ts'],
      'shared/content/a.ts': ['../domain/a.ts'],
      'shared/application/a.ts': ['../content/a.ts', '../domain/a.ts'],
      'worker/a.ts': ['../shared/application/a.ts'],
      'server/a.ts': ['../shared/application/a.ts', 'node:fs'],
      'app/simulations/a.ts': ['../../shared/domain/a.ts'],
      'app/scenes/a.ts': ['three', '../simulations/a.ts'],
      'app/components/a.ts': ['../scenes/a.ts'],
    }),
  ).toEqual([])
})

test('the page of the architecture names every rule', () => {
  const page = readFileSync('docs/architecture.md', 'utf8')
  for (const { name } of rules.forbidden) expect(page).toContain(`\`${name}\``)
})

const names = autoImports(
  "export { useLook, mix as blend } from '../app/composables/useLook';\nexport { ref } from 'vue';",
  'export const AppIcon: typeof import("../app/components/AppIcon.vue")[\'default\']',
)
test('a name that Nuxt imports is a use, unless the file has its own', () => {
  const look = 'app/composables/useLook'
  expect(usedByName('const a = useLook()', names)).toEqual([look])
  expect(usedByName('const a = { useLook }', names)).toEqual([look])
  expect(usedByName('function useLook() {}\nuseLook()', names)).toEqual([])
  expect(usedByName("// useLook\nconst a = one.useLook + 'useLook' + { useLook: 1 }", names)).toEqual([])
  expect(
    usedByName('<script setup lang="ts">\nref(1)\n</script>\n<template><AppIcon :a="blend(1)" /></template>', names),
  ).toEqual(['app/components/AppIcon.vue', look])
})

/** What the imports cannot see, since Nuxt hides them: the same two rules, on the names. The copy of the site that Stryker breaks has no .nuxt. */
test.skipIf(!existsSync('.nuxt/imports.d.ts'))(
  'no engine reaches for a page by name, and the games know only the rules',
  async () => {
    const links = await arrows()
    const wrong = links.filter(
      ({ from, to }) =>
        (/^app\/(scenes|brand|assistant|simulations|utils)\//.test(from) &&
          /^app\/(components|pages|layouts)\//.test(to)) ||
        (from.startsWith('app/simulations/') && /^app\/(?!simulations)/.test(to)),
    )
    expect(wrong).toEqual([])
    expect(links.length).toBeGreaterThan(200)
  },
)
