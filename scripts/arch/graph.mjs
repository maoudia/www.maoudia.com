// Who uses whom, read in the code: the imports that dependency-cruiser sees, and the names that Nuxt imports by itself.
import { existsSync, readFileSync } from 'node:fs'
import { join, normalize } from 'node:path'
import { cruise } from 'dependency-cruiser'
import extractTSConfig from 'dependency-cruiser/config-utl/extract-ts-config'
import ts from 'typescript'
import rules from '../../.dependency-cruiser.cjs'

export const FOLDERS = ['shared', 'app', 'worker', 'server']

/** The modules of a folder, with the rules they break. */
export async function read(baseDir = process.cwd(), folders = FOLDERS) {
  const { options, ...ruleSet } = rules
  const config = join(baseDir, options.tsConfig.fileName)
  const { output } = await cruise(
    folders,
    { ...options, baseDir, validate: true, ruleSet, tsConfig: undefined },
    { extensions: options.enhancedResolveOptions.extensions },
    existsSync(config) ? { tsConfig: extractTSConfig(config) } : undefined,
  )
  return output
}

/** The names that a file can use without an import, each with the file that has it. */
export function autoImports(...declarations) {
  const names = new Map()
  const add = (name, from) => names.set(name, normalize(from).replace(/^(\.\.\/)+/, ''))
  for (const text of declarations) {
    for (const [, list, from] of text.matchAll(/export \{ ([^}]+) \} from '((?:\.\.\/)+[^']+)'/g))
      for (const name of list.split(',')) add(name.trim().split(' as ').at(-1), from)
    for (const [, name, from] of text.matchAll(/const (\w+): .*?import\(['"]((?:\.\.\/)+[^'"]+)['"]\)/g))
      add(name, from)
  }
  return names
}

const isKey = ({ parent }, node) =>
  (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
  (ts.isPropertyAssignment(parent) && parent.name === node) ||
  ((ts.isPropertySignature(parent) || ts.isPropertyDeclaration(parent)) && parent.name === node)
const declares = ({ parent }, node) => parent.name === node && !ts.isShorthandPropertyAssignment(parent)

/** The names that a script uses, without the ones it declares itself. */
function free(script) {
  const used = new Set()
  const own = new Set()
  const visit = (node) => {
    if (ts.isIdentifier(node) && !isKey(node, node)) (declares(node, node) ? own : used).add(node.text)
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile('file.ts', script, ts.ScriptTarget.Latest, true))
  return { used, own }
}

/** The files that a file uses by name alone. A name declared in the file is its own: the list is a floor. */
export function usedByName(code, names) {
  const vue = code.includes('</template>')
  const scripts = [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script[^>]*>/gi)].map(([, script]) => script)
  const { used, own } = free(vue ? scripts.join('\n') : code)
  if (vue) {
    const template = code.slice(code.indexOf('<template>'), code.lastIndexOf('</template>'))
    for (const [, tag] of template.matchAll(/<(?:Lazy)?([A-Z]\w*)/g)) used.add(tag)
    for (const [, name] of template.matchAll(/(?<![\w$.'-])([a-z]\w*)\(/g)) used.add(name)
  }
  return [...used].filter((name) => names.has(name) && !own.has(name)).map((name) => names.get(name))
}

const nuxt = (file) => readFileSync(`.nuxt/${file}`, 'utf8')

/** Every arrow between two files of the site: `late` when it only loads later. */
export async function arrows() {
  const { modules } = await read()
  const page = autoImports(nuxt('imports.d.ts'), nuxt('components.d.ts'))
  const build = autoImports(nuxt('types/nitro-imports.d.ts'))
  const ours = modules.filter(({ source }) => FOLDERS.some((folder) => source.startsWith(`${folder}/`)))
  return ours.flatMap(({ source, dependencies }) => {
    const names = { app: page, server: build }[source.split('/')[0]]
    return [
      // A type is gone once the site is built.
      ...dependencies
        .filter((one) => !one.dependencyTypes.includes('type-only'))
        .map(({ resolved, dynamic }) => ({ from: source, to: resolved, late: dynamic })),
      ...(names && !/\.(css|json)$/.test(source) ? usedByName(readFileSync(source, 'utf8'), names) : []).map((to) => ({
        from: source,
        to,
        late: false,
      })),
    ]
  })
}
