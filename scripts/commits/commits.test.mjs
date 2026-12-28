import { describe, expect, it } from 'vitest'
import { MAX_TITLE, isGenerated, readTitle, titleProblem } from './lib.mjs'

describe('the title of a commit', () => {
  it.each([
    'feat: add a room',
    'fix(worker): answer in Markdown',
    'feat!: rebuild the site',
    'chore(main): release 2.0.0',
    'build(deps-dev): bump the tools group with 3 updates',
    'feat: only the first line counts\n\nfree text\n\nCo-Authored-By: Claude <noreply@anthropic.com>',
  ])('accepts %s', (message) => expect(titleProblem(message)).toBeNull())

  it.each([
    '',
    'Update stuff',
    'feature: add a room',
    'Feat: add a room',
    'feat:no space',
    'feat(): empty scope',
    'feat: ',
    'fixup! feat: add a room',
  ])('refuses "%s"', (message) => expect(titleProblem(message)).toContain('type(scope): subject'))

  it('refuses a title that is too long', () => {
    expect(titleProblem(`feat: ${'x'.repeat(MAX_TITLE)}`)).toContain(`limit is ${MAX_TITLE}`)
    expect(titleProblem(`feat: ${'x'.repeat(MAX_TITLE - 6)}`)).toBeNull()
  })

  it('gives the type, and says when a change breaks something', () => {
    expect(readTitle('refactor(app)!: move a page')).toEqual({ type: 'refactor', breaking: true })
    expect(readTitle('docs: a word')).toEqual({ type: 'docs', breaking: false })
  })

  it('knows the titles git writes itself', () => {
    expect(isGenerated("Merge branch 'main' into feat/x")).toBe(true)
    expect(isGenerated('fixup! feat: x')).toBe(true)
    expect(isGenerated('feat: Merge two pages')).toBe(false)
  })
})
