import { expect, test } from 'vitest'
import { problemsOf, scenariosOf, titlesOf } from './check.mjs'

const spec = `### Requirement: A door
The door SHALL open.

#### Scenario: Open
- **WHEN** a person pushes
- **THEN** it opens

Test: tests/door.spec.ts > the door opens
Test: scripts/door.test.mjs > \${side} opens

### Requirement: A window

Test: tests/door.spec.ts > not part of a scenario
`
const code = "test('the door opens', async () => {})\n  test(\n    `${side} opens`, async () => {})"

test('a scenario has its title and the tests it names', () => {
  expect(scenariosOf(spec)).toEqual([
    {
      title: 'Open',
      tests: [
        { file: 'tests/door.spec.ts', name: 'the door opens' },
        { file: 'scripts/door.test.mjs', name: '${side} opens' },
      ],
    },
  ])
  expect(scenariosOf('# Nothing')).toEqual([])
})

test('a test has a title in any quotes, or the name of a variable, and a skipped one does not count', () => {
  expect(titlesOf(code)).toEqual(['the door opens', '${side} opens'])
  expect(titlesOf("test(\"it's open\", run)\ntest(path, run)\ntest.skip('closed', run)\ntest.slow()")).toEqual([
    "it's open",
    'path',
  ])
})

test('nothing is wrong when each scenario and each browser test meet', () => {
  expect(
    problemsOf({ door: spec }, { 'tests/door.spec.ts': code.split('\n')[0], 'scripts/door.test.mjs': code }),
  ).toEqual([])
})

test('a scenario without a test, a test that is gone and a browser test without a scenario are told', () => {
  const alone = '#### Scenario: Close\n- **THEN** it closes\n'
  expect(problemsOf({ door: spec + alone }, { 'tests/door.spec.ts': code })).toEqual([
    'door: the scenario "Close" has no test',
    'door: no test "${side} opens" in scripts/door.test.mjs',
    'tests/door.spec.ts > ${side} opens: no scenario names this test',
  ])
})
