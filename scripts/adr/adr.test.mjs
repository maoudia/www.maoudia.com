import { describe, expect, it } from 'vitest'
import { checkSet, fillTemplate, newFileName, nextNumber, parseAdr, parseFrontMatter, renderIndex } from './lib.mjs'
import { loadAdrs, readDoc } from './load.mjs'

const DAY = '2026-12-28'
const good = `---
status: accepted
date: ${DAY}
decision-makers: Moncef AOUDIA
---

# Use a thing

## Context and Problem Statement

Why.

## Considered Options

- Thing A, with details
- Thing B

## Decision Outcome

Chosen option: "Thing A", because it works.
`
const errorsOf = (text, file = '0003-use-a-thing.md') => parseAdr(file, text, DAY).errors
const adr = (number, status = 'accepted') =>
  parseAdr(`000${number}-a${number}.md`, good.replace('status: accepted', `status: ${status}`), DAY)

describe('one decision', () => {
  it('is read when it is well formed', () => {
    expect(parseAdr('0003-use-a-thing.md', good, DAY)).toEqual({
      file: '0003-use-a-thing.md',
      number: 3,
      title: 'Use a thing',
      status: 'accepted',
      date: DAY,
      superseded: null,
      errors: [],
    })
  })

  it('can have quotes and comments in its front matter', () => {
    expect(parseFrontMatter('---\n# note\nstatus: "accepted"\ndate: \'2026-01-02\'\n---\nbody')).toEqual({
      meta: { status: 'accepted', date: '2026-01-02' },
      body: 'body',
    })
    expect(parseFrontMatter('no front matter').meta).toBeNull()
  })

  it.each([
    ['status: accepted', 'status: done', /status "done" must be one of/],
    [`date: ${DAY}`, 'date: 28/12/2026', /must be YYYY-MM-DD/],
    [`date: ${DAY}`, 'date: 2026-02-30', /must be YYYY-MM-DD/],
    [`date: ${DAY}`, 'date: 2026-12-29', /is in the future/],
    ['decision-makers: Moncef AOUDIA\n', '', /decision-makers is required/],
    ['# Use a thing', '', /missing "# Title"/],
    ['## Considered Options', '## Options', /missing section "## Considered Options"/],
    ['- Thing B\n', '', /at least two considered options/],
    ['"Thing A"', '"Thing C"', /"Thing C" is not in Considered Options/],
    ['Chosen option: "Thing A"', 'We take A', /must start with: Chosen option/],
    ['Why.', '{two sentences}', /placeholder/],
  ])('says what is wrong when "%s" becomes "%s"', (before, after, message) => {
    expect(errorsOf(good.replace(before, after))).toEqual([expect.stringMatching(message)])
  })

  it('needs a front matter and a name with a number', () => {
    expect(errorsOf(good.replace(/^---[\s\S]*?---\n/, ''))).toEqual([expect.stringMatching(/missing front matter/)])
    for (const file of ['3-thing.md', '0003-Thing.md'])
      expect(errorsOf(good, file)).toEqual(['file name must be NNNN-kebab-case-title.md'])
  })

  it('may show braces in code', () => {
    expect(errorsOf(good.replace('Why.', '`{ ok: true }`'))).toEqual([])
  })
})

describe('the decisions together', () => {
  it('have numbers without a gap or a double', () => {
    expect(checkSet([adr(0), adr(1)])).toEqual([])
    expect(checkSet([adr(0), adr(2)])).toEqual(['ADR-0001 is missing (numbers must not have gaps)'])
    expect(checkSet([adr(0), { ...adr(0), file: '0000-b.md' }])).toEqual([
      '0000-b.md: number 0 already used by 0000-a0.md',
    ])
  })

  it('are replaced by one that exists and holds', () => {
    expect(checkSet([adr(0, 'superseded by ADR-0001'), adr(1)])).toEqual([])
    expect(checkSet([adr(0, 'superseded by ADR-0009')])).toEqual([expect.stringMatching(/does not exist/)])
    expect(checkSet([adr(0, 'superseded by ADR-0000')])).toEqual([expect.stringMatching(/cannot supersede itself/)])
    expect(checkSet([adr(0, 'superseded by ADR-0001'), adr(1, 'rejected')])).toEqual([
      expect.stringMatching(/which is rejected/),
    ])
  })

  it('are listed in order, with a link to the one that replaces', () => {
    const index = renderIndex([adr(1), adr(0, 'superseded by ADR-0001')])
    expect(index).toContain(`| [0000](0000-a0.md) | Use a thing | superseded by [ADR-0001](0001-a1.md) | ${DAY} |`)
    expect(index.indexOf('0000-a0')).toBeLessThan(index.indexOf('[0001](0001-a1.md) |'))
  })
})

describe('a new decision', () => {
  it('takes the next number and a name without accents', () => {
    expect(nextNumber([])).toBe(0)
    expect(nextNumber([adr(0), adr(4)])).toBe(5)
    expect(newFileName(21, 'Use Rolldown, not Webpack!')).toBe('0021-use-rolldown-not-webpack.md')
    expect(newFileName(3, 'Évite les accents')).toBe('0003-evite-les-accents.md')
    expect(newFileName(4, '!!!')).toBe('0004-decision.md')
    expect(newFileName(5, `${'a'.repeat(59)} b`)).toBe(`0005-${'a'.repeat(59)}.md`)
  })

  it('starts from the template, and is refused until it is filled in', () => {
    const text = fillTemplate(readDoc('template.md'), 'Costs $& more', DAY)
    expect(parseAdr('0001-costs-more.md', text, DAY)).toMatchObject({ title: 'Costs $& more', date: DAY })
    expect(errorsOf(text)).toContain('template placeholder "{...}" left in the text')
  })
})

it('the decisions of this repository are in order', () => {
  const adrs = loadAdrs()
  expect(adrs.flatMap(({ errors }) => errors)).toEqual([])
  expect(checkSet(adrs)).toEqual([])
  expect(readDoc('README.md')).toBe(renderIndex(adrs))
})
