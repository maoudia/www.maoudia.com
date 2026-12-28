import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { changeExists, judge } from './spec-gate.mjs'

describe('the specification gate', () => {
  it.each(['feat(app): a', 'fix: b', 'perf: c', 'chore!: d', 'refactor(app)!: e'])(
    'asks "%s" for a change, with or without the label',
    (title) => {
      expect(judge({ title }).problem).toContain('specification first')
      expect(judge({ title, labels: 'no-spec' }).problem).toContain('specification first')
    },
  )

  it('accepts the change a description names, on its own line', () => {
    expect(judge({ title: 'feat: a', body: 'Why\r\n\r\nChange: new-room\r\nCloses #1' })).toEqual({
      change: 'new-room',
    })
    expect(judge({ title: 'feat: a', body: 'Change: <name>' }).problem).toBeDefined()
    expect(judge({ title: 'feat: a', body: 'the line "Change: new-room" is missing' }).problem).toBeDefined()
  })

  it.each(['docs: a', 'test: b', 'build(deps): c', 'ci: d', 'chore: e', 'style: f', 'refactor: g', 'revert: h'])(
    'lets "%s" pass with a label only',
    (title) => {
      expect(judge({ title, labels: 'bug, no-spec' })).toEqual({})
      expect(judge({ title, labels: 'dependencies' })).toEqual({})
      expect(judge({ title }).problem).toContain('no-spec')
    },
  )
})

describe('the change a pull request names', () => {
  let root
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'changes-'))
    mkdirSync(join(root, 'open-one'))
    mkdirSync(join(root, 'archive', '2026-12-28-done-one'), { recursive: true })
  })
  afterEach(() => rmSync(root, { recursive: true }))

  it('exists when it is open or archived, by its whole name', () => {
    expect(changeExists('open-one', root)).toBe(true)
    expect(changeExists('done-one', root)).toBe(true)
    expect(changeExists('one', root)).toBe(false)
    expect(changeExists('archive', root)).toBe(false)
    expect(changeExists('any', join(root, 'nowhere'))).toBe(false)
  })
})
