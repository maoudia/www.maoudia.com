// The specifications and the tests say the same thing: each scenario names a test that exists, each browser test is named by a scenario.
import { globSync, readFileSync } from 'node:fs'

const LINK = /^Test: (\S+) > (.+)$/

/** The scenarios of a specification, each with the tests it names. */
export function scenariosOf(text) {
  return text
    .split(/^#### Scenario: /m)
    .slice(1)
    .map((block) => {
      const [title, ...lines] = block.split(/\n#{1,3} /)[0].split('\n')
      const links = lines.map((line) => line.match(LINK)).filter(Boolean)
      return { title, tests: links.map(([, file, name]) => ({ file, name })) }
    })
}

/** The titles of the tests of a file, as they are written. A test that is skipped by its name (`test.skip`) does not count. */
export const titlesOf = (code) =>
  [...code.matchAll(/^\s*test\(\s*(?:(['"`])(.*?)\1|([\w.]+))/gm)].map(([, , title, variable]) => title ?? variable)

/** What does not hold between them. Both arguments give the text of a file by its path. */
export function problemsOf(specs, tests) {
  const titles = Object.fromEntries(Object.entries(tests).map(([file, code]) => [file, titlesOf(code)]))
  const scenarios = Object.entries(specs).flatMap(([spec, text]) =>
    scenariosOf(text).map((scenario) => ({ spec, ...scenario })),
  )
  const named = new Set(scenarios.flatMap((scenario) => scenario.tests.map(({ file, name }) => `${file} > ${name}`)))
  const untested = scenarios
    .filter((scenario) => !scenario.tests.length)
    .map(({ spec, title }) => `${spec}: the scenario "${title}" has no test`)
  const broken = scenarios.flatMap(({ spec, tests: links }) =>
    links
      .filter(({ file, name }) => !titles[file]?.includes(name))
      .map(({ file, name }) => `${spec}: no test "${name}" in ${file}`),
  )
  // A rule tested in plain Node may be too small for a scenario. What a visitor sees is not.
  const unnamed = Object.entries(titles)
    .filter(([file]) => file.endsWith('.spec.ts'))
    .flatMap(([file, names]) => names.map((name) => `${file} > ${name}`))
    .filter((test) => !named.has(test))
    .map((test) => `${test}: no scenario names this test`)
  return [...untested, ...broken, ...unnamed]
}

const textsOf = (...patterns) =>
  Object.fromEntries(globSync(patterns).map((file) => [file, readFileSync(file, 'utf8')]))

if (import.meta.main) {
  const specs = textsOf('openspec/specs/*/spec.md')
  const problems = problemsOf(specs, textsOf('tests/**/*.spec.ts', 'scripts/**/*.test.mjs'))
  if (!Object.keys(specs).length) problems.push('no specification found: run this from the root of the repository')
  const count = Object.values(specs).flatMap(scenariosOf).length
  console.log(problems.join('\n') || `OK: ${count} scenarios, each with its test`)
  process.exit(problems.length ? 1 : 0)
}
