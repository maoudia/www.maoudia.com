import assert from 'node:assert/strict'
import { test } from 'vitest'
import { cleanBase, wordsOf } from '../app/utils/own-model.ts'
import { ico } from '../app/utils/ico.ts'
import { crc32, zip } from '../app/utils/zip.ts'

test('the ZIP has the checksum every tool expects, and one entry per file', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926)
  const bytes = new Uint8Array(await zip([{ name: 'a.png', bytes: new Uint8Array([1, 2]) }, { name: 'b.png', bytes: new Uint8Array([3]) }]).arrayBuffer()), view = new DataView(bytes.buffer)
  assert.equal(view.getUint32(0, true), 0x04034b50); assert.equal(view.getUint16(bytes.length - 12, true), 2)
})
test('a key never leaves in clear, except to this machine', () => {
  assert.equal(cleanBase(' http://localhost:1234/v1/ '), 'http://localhost:1234/v1'); assert.equal(cleanBase('https://a.example/v1'), 'https://a.example/v1')
  for (const bad of ['http://a.example/v1', 'javascript:alert(1)', 'nothing']) assert.throws(() => cleanBase(bad))
})
test('a word cut between two pieces of a stream is not lost', () => {
  const line = `data: ${JSON.stringify({ choices: [{ delta: { content: 'Hi' } }] })}\n`, [none, rest] = wordsOf(line.slice(0, 20), '')
  assert.equal(none, ''); assert.deepEqual(wordsOf(line.slice(20), rest), ['Hi', '']); assert.equal(wordsOf('data: [DONE]\n', '')[0], '')
})
test('the favicon holds each picture, and says where it starts', () => {
  const file = ico([{ size: 16, bytes: new Uint8Array([1, 2]) }, { size: 256, bytes: new Uint8Array([3]) }]), view = new DataView(file.buffer)
  assert.equal(view.getUint16(4, true), 2); assert.equal(file[6], 16); assert.equal(file[22], 0); assert.equal(view.getUint32(18, true), 38); assert.equal(view.getUint32(34, true), 40); assert.equal(file[40], 3)
})
