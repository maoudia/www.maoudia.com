import assert from 'node:assert/strict'
import { test } from 'vitest'
import { paintText } from '../app/utils/paint.ts'

const kinds = (text, language) =>
  paintText(text, language)
    .filter((piece) => piece.paint)
    .map((piece) => [piece.paint, piece.text])

test('painting keeps every character', () => {
  for (const [text, language] of [
    ['{"a": [1, "b\\"c", true]}'],
    ['claude mcp add --transport http x https://a.b/mcp'],
    ['---\ntitle: A\n---\n# Hi `x`\n- **b** 3 `c`\n', 'markdown'],
    ['', 'markdown'],
  ])
    assert.equal(
      paintText(text, language)
        .map((piece) => piece.text)
        .join(''),
      text,
    )
})
test('each format has its colours', () => {
  assert.deepEqual(
    kinds('{"a": "b", "c": 1}').filter(([kind]) => kind !== 'soft'),
    [
      ['name', '"a"'],
      ['string', '"b"'],
      ['name', '"c"'],
      ['number', '1'],
    ],
  )
  assert.deepEqual(kinds('claude add --http https://a.b'), [
    ['key', 'claude'],
    ['name', '--http'],
    ['string', 'https://a.b'],
  ])
  assert.deepEqual(kinds('## Title\n- a **b**', 'markdown'), [
    ['key', '## Title'],
    ['soft', '- '],
    ['name', '**b**'],
  ])
})
