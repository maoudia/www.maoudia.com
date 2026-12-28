import assert from 'node:assert/strict'
import { test } from 'vitest'
import { keepSession } from '../app/assistant/keep-session.ts'

const failure = (name, message) => Object.assign(new Error(message), { name })

/** A model whose sessions behave as the list says, one after the other: words to answer, or an error to throw. */
function model(...sessions) {
  const seen = { opened: 0, destroyed: 0, cleared: 0, written: '' }
  const kept = keepSession(async () => {
    const next = sessions[seen.opened++]
    return {
      promptStreaming: () =>
        new ReadableStream({
          start(stream) {
            if (next instanceof Error) return stream.error(next)
            stream.enqueue(next)
            stream.close()
          },
        }),
      destroy: () => seen.destroyed++,
    }
  })
  const stop = new AbortController()
  const ask = () =>
    kept.ask({
      prompt: 'Hello',
      signal: stop.signal,
      write: (text) => (seen.written = text),
      clear: () => seen.cleared++,
    })
  return { seen, kept, stop, ask }
}

test('one session answers every question', async () => {
  const { seen, kept, ask } = model('Yes')
  await kept.warm()
  assert.equal(await ask(), undefined)
  assert.equal(await ask(), undefined)
  assert.deepEqual(seen, { opened: 1, destroyed: 0, cleared: 0, written: 'Yes' })
  kept.close()
  kept.close()
  assert.equal(seen.destroyed, 1)
})

test('a broken session is replaced once, and what it wrote is taken back', async () => {
  const { seen, ask } = model(failure('Error', 'full'), 'Yes')
  assert.equal(await ask(), undefined)
  assert.deepEqual(seen, { opened: 2, destroyed: 1, cleared: 1, written: 'Yes' })
})

test('two failures say why', async () => {
  const { seen, ask } = model(failure('Error', 'full'), failure('Error', 'gone'), 'never')
  assert.equal(await ask(), 'gone')
  assert.equal(seen.opened, 2)
})

test('a model too slow is not asked again', async () => {
  const { seen, ask } = model(failure('TimeoutError', 'slow'), 'never')
  assert.equal(await ask(), 'slow')
  assert.equal(seen.opened, 1)
})

test('a visitor who stops gets no error, and no second try', async () => {
  const { seen, stop, ask } = model('never')
  stop.abort()
  assert.equal(await ask(), undefined)
  assert.equal(seen.opened, 0)
  const second = keepSession(async () => {
    late.abort()
    throw failure('AbortError', 'stopped')
  })
  const late = new AbortController()
  let cleared = false
  const answer = await second.ask({ prompt: '', signal: late.signal, write() {}, clear: () => (cleared = true) })
  assert.deepEqual([answer, cleared], [undefined, false])
})
