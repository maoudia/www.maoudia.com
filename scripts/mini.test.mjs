import assert from 'node:assert/strict'
import { test } from 'vitest'
import { drawName, shareBill } from '../app/simulations/mini.ts'

test('a bill is always paid in full, whatever the rule', () => {
  for (const total of [0, 1, 1000, 5000, 9999])
    for (const people of [1, 3, 7])
      for (const option of [0, 1]) {
        const { each, first, tip } = shareBill(total, people, option)
        assert.equal(first + each * (people - 1), total + tip)
        assert.ok(tip >= 0 && first >= each)
      }
})
test('the draw never repeats a name when asked, and works with one person', () => {
  for (const dice of [0, 0.5, 0.99]) assert.notEqual(drawName(['Ana', 'Bob', 'Cleo'], 'Bob', 1, dice), 'Bob')
  assert.equal(drawName(['Ana'], 'Ana', 1), 'Ana')
})
