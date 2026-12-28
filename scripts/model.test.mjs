// The model of the visitor and the guide: what is sent, what is read back, and what happens when a server fails.
import { afterEach, expect, test, vi } from 'vitest'
import {
  answerOf,
  askModel,
  factsFor,
  modelState,
  openModel,
  passages,
  promptFor,
  questionOf,
  smallTalk,
  systemFor,
  talkFor,
} from '../app/assistant/local-model.ts'
import { cleanBase, isLocal, modelsOf, ownSession, servers, wordsOf } from '../app/assistant/own-model.ts'
import { core } from '../shared/content/knowledge.ts'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
const piece = (content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n`
const stream = (...parts) =>
  new Response(
    new ReadableStream({
      start(out) {
        for (const part of parts) out.enqueue(new TextEncoder().encode(part))
        out.close()
      },
    }),
  )
const serve = (answer) => {
  const fetch = vi.fn(async () => (typeof answer === 'function' ? answer() : answer))
  vi.stubGlobal('fetch', fetch)
  return fetch
}
const read = async (session, text, options) => {
  const said = []
  for await (const words of session.promptStreaming(text, options)) said.push(words)
  return said
}
const reading = (...parts) => ({
  promptStreaming: () =>
    new ReadableStream({
      start(out) {
        for (const part of parts) out.enqueue(part)
        out.close()
      },
    }),
  destroy() {},
})

test('an address keeps its path, loses its last slashes, and is plain only on this machine', () => {
  expect(cleanBase('https://a.example/v1///')).toBe('https://a.example/v1')
  expect(cleanBase('https://a.example')).toBe('https://a.example')
  for (const here of ['http://127.0.0.1:8000/v1', 'http://[::1]:8000/v1', 'http://localhost:8000/v1']) {
    expect(cleanBase(here)).toBe(here)
    expect(isLocal(here)).toBe(true)
  }
  for (const bad of [
    'http://localhost.example/v1',
    'http://my-localhost/v1',
    'http://127.0.0.1.example/v1',
    'http://127x0.0.1/v1',
    'ftp://localhost/v1',
    'ws://localhost/',
  ])
    expect(() => cleanBase(bad)).toThrow()
  for (const far of ['https://localhost/v1', 'https://a.example/http://localhost', 'http://a.example'])
    expect(isLocal(far)).toBe(false)
  for (const { base } of servers) expect(cleanBase(base)).toBe(base)
})

test('the list of models keeps those that chat, and sends the key only when there is one', async () => {
  const fetch = serve(() =>
    Response.json({
      data: ['qwen', 'nomic-embed', 'whisper-1', 'bge-rerank', 'x-asr', 'kokoro tts', 'asrock'].map((id) => ({ id })),
    }),
  )
  expect(await modelsOf('http://localhost:1/v1')).toEqual(['qwen', 'asrock'])
  expect(fetch.mock.calls[0][0]).toBe('http://localhost:1/v1/models')
  expect(fetch.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' })
  await modelsOf('http://localhost:1/v1', 'k')
  expect(fetch.mock.calls[1][1].headers.Authorization).toBe('Bearer k')
  serve(() => Response.json({}))
  expect(await modelsOf('x')).toEqual([])
  serve(new Response('', { status: 401 }))
  await expect(modelsOf('x')).rejects.toThrow('Status 401')
})

test('the lines of a stream: words, silence and noise', () => {
  expect(wordsOf(piece('a') + piece('b'), '')).toEqual(['ab', ''])
  expect(wordsOf('data:{"choices":[{"delta":{"content":"x"}}]}  \r\n', '')).toEqual(['x', ''])
  for (const none of [
    'data: {}\n',
    'data: {"choices":[]}\n',
    'data: {"choices":[{}]}\n',
    'data: {"choices":[{"delta":{}}]}\n',
    'data: {broken}\n',
    ': ping\n',
    `x${piece('no')}`,
    'data: {} more\n',
  ])
    expect(wordsOf(none, ''), none).toEqual(['', ''])
  expect(wordsOf('cut', 'was ')).toEqual(['', 'was cut'])
})

test('a talk with a server: what it receives, what it says, and what is remembered', async () => {
  const fetch = serve(() => stream(piece('Hel').slice(0, 12), piece('Hel').slice(12), piece('lo.'), 'data: [DONE]\n'))
  const past = Array.from({ length: 8 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `${i}` }))
  const session = ownSession({ base: 'http://localhost:1/v1', model: 'm' }, 'k', 'Rules', past)
  expect(await read(session, 'Facts:\nJava\n\nQuestion: Java?')).toEqual(['Hel', 'lo.'])
  const [url, sent] = fetch.mock.calls[0]
  const body = JSON.parse(sent.body)
  expect(url).toBe('http://localhost:1/v1/chat/completions')
  expect(sent.method).toBe('POST')
  expect(sent.headers.Authorization).toBe('Bearer k')
  expect(body).toMatchObject({
    model: 'm',
    stream: true,
    temperature: 0.2,
    chat_template_kwargs: { enable_thinking: false },
  })
  expect(body.messages.map((one) => one.content)).toEqual([
    'Rules',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    'Facts:\nJava\n\nQuestion: Java?',
  ])
  expect(past.slice(-2)).toEqual([
    { role: 'user', content: 'Java?' },
    { role: 'assistant', content: 'Hello.' },
  ])
  session.destroy()
})

test('a provider gets no word it may not know, and the last line counts without its end', async () => {
  const fetch = serve(() => stream(piece('Yes.').trimEnd()))
  expect(await read(ownSession({ base: 'https://a.example/v1', model: 'm' }, '', 'Rules'), 'Hi')).toEqual(['Yes.'])
  expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty('chat_template_kwargs')
  expect(JSON.parse(fetch.mock.calls[0][1].body).messages).toHaveLength(2)
})

test('a server that refuses says why, in one sentence', async () => {
  const session = ownSession({ base: 'http://localhost:1/v1', model: 'm' }, '', 'Rules')
  const why = async (answer) => {
    serve(answer)
    return read(session, 'Hi').catch((error) => error.message)
  }
  expect(await why(Response.json({ error: { message: 'No such model. Load one first.' } }, { status: 404 }))).toBe(
    'No such model.',
  )
  expect(await why(Response.json({ error: 'Busy' }, { status: 503 }))).toBe('Busy')
  expect(await why(Response.json({ error: 'x'.repeat(300) }, { status: 500 }))).toHaveLength(160)
  expect(await why(new Response('<html>', { status: 502 }))).toBe('Status 502')
  expect(await why(Response.json({ error: {} }, { status: 500 }))).toBe('Status 500')
  expect(await why(new Response(null, { status: 200 }))).toBe('Status 200')
})

test('a minute without a word is a failure, a slow answer is not, and a person can stop', async () => {
  vi.useFakeTimers()
  let signal
  let out
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_, options) => {
      signal = options.signal
      return new Response(
        new ReadableStream({
          start(control) {
            out = control
            signal.addEventListener('abort', () => {
              try {
                control.error(signal.reason)
              } catch {
                /* Already closed. */
              }
            })
          },
        }),
      )
    }),
  )
  const session = ownSession({ base: 'http://localhost:1/v1', model: 'm' }, '', 'Rules')
  const silent = read(session, 'Hi').catch((error) => error)
  await vi.advanceTimersByTimeAsync(59_999)
  expect(signal.aborted).toBe(false)
  await vi.advanceTimersByTimeAsync(1)
  expect(signal.aborted).toBe(true)
  expect((await silent).name).toBe('TimeoutError')
  const slow = read(session, 'Hi')
  await vi.advanceTimersByTimeAsync(10)
  out.enqueue(new TextEncoder().encode(piece('Yes.')))
  await vi.advanceTimersByTimeAsync(120_000)
  expect(signal.aborted).toBe(false)
  out.close()
  expect(await slow).toEqual(['Yes.'])
  const stop = new AbortController()
  const stopped = read(session, 'Hi', { signal: stop.signal }).catch((error) => error.message)
  await vi.advanceTimersByTimeAsync(10)
  stop.abort(new Error('Stopped'))
  expect(await stopped).toBe('Stopped')
  expect(vi.getTimerCount()).toBe(0)
})

test('the model of the browser: absent, broken, ready', async () => {
  expect(await modelState('en')).toBe('unavailable')
  vi.stubGlobal('LanguageModel', {
    availability: async () => {
      throw new Error('no')
    },
  })
  expect(await modelState('en')).toBe('unavailable')
  const availability = vi.fn(async () => 'available')
  const create = vi.fn(async () => 'session')
  vi.stubGlobal('LanguageModel', { availability, create })
  expect(await modelState('fr')).toBe('available')
  expect(availability).toHaveBeenCalledWith({
    expectedInputs: [{ type: 'text', languages: ['en', 'fr'] }],
    expectedOutputs: [{ type: 'text', languages: ['fr'] }],
  })
  await modelState('en')
  expect(availability.mock.lastCall[0].expectedInputs[0].languages).toEqual(['en'])
  const shares = []
  expect(await openModel('en', (share) => shares.push(share))).toBe('session')
  const asked = create.mock.calls[0][0]
  const target = new EventTarget()
  asked.monitor(target)
  target.dispatchEvent(Object.assign(new Event('downloadprogress'), { loaded: 0.4 }))
  expect(shares).toEqual([0.4])
  expect(asked.initialPrompts).toEqual([{ role: 'system', content: systemFor('en') }])
  expect(asked.expectedOutputs[0].languages).toEqual(['en'])
  openModel('fr')
  create.mock.lastCall[0].monitor(target)
  target.dispatchEvent(new Event('downloadprogress'))
  for (const lang of ['en', 'fr'])
    for (const words of [systemFor(lang), talkFor(lang)]) {
      expect(words).toContain(core[lang])
      expect(words).toMatch(/^(You are|Vous êtes|Tu es) Symbiose/)
    }
})

test('an answer is written while it comes, and silence is an error', async () => {
  const said = []
  expect(
    await askModel(reading('<think>Hm', '</think>', 'Yes', ', Java.'), 'q', undefined, (text) => said.push(text)),
  ).toBe('Yes, Java.')
  expect(said).toEqual(['Yes', 'Yes, Java.'])
  await expect(
    askModel(reading('<think>Hm'), 'q', undefined, () => {
      throw new Error('nothing to write')
    }),
  ).rejects.toThrow('The model said nothing')
})

test('two sentences are enough', () => {
  for (const [text, answer] of [
    ['One. Two. Three.', 'One. Two.'],
    ['One! Two? Three.', 'One! Two?'],
    ['One.\n\nTwo.', 'One.'],
    ['One.\n  \nTwo.', 'One.'],
    ['One. (Two) three. Four.', 'One. (Two) three.'],
    ['`a` #b_c', 'a bc'],
    ['Since 2024. since then', 'Since 2024. since then'],
    ['Java (17).It works.', 'Java (17).'],
    ['See a.B', 'See a.B'],
    ['<think>a</think>b<think>c', 'b'],
    ['  ', ''],
  ])
    expect(answerOf(text), text).toBe(answer)
})

test('small talk, with its limits', () => {
  for (const [text, kind] of [
    ['good morning', 'hello'],
    ['Hey there', 'hello'],
    ['Bonjour ça va', 'hello'],
    ['well hello', undefined],
    ['hello world', undefined],
    ['Thanks a lot!', 'thanks'],
    ['ok cool', undefined],
    ['no thanks', undefined],
    ['who are you?', 'self'],
    ['Vous êtes qui', 'self'],
    ['who are you working with', undefined],
    ['say who are you', undefined],
    ['Which model is best?', undefined],
    ['your team', undefined],
    ['your   model: which   model?', 'self'],
  ])
    expect(smallTalk(text), text).toBe(kind)
})

test('the facts: a name alone gives the first one, and a count is a limit', () => {
  for (const who of ['Who is Bob?', "who's there", '  qui est Bob ?', 'Who are they'])
    expect(factsFor(who).length, who).toBeGreaterThan(0)
  expect(factsFor('dis-moi qui est Bob')).toEqual([])
  expect(factsFor('java kafka kubernetes agents mcp').length).toBe(4)
  expect(factsFor('java kafka kubernetes agents mcp', 2)).toEqual(
    factsFor('java kafka kubernetes agents mcp').slice(0, 2),
  )
  // Accents, plurals and the ends of French questions do not change the answer.
  expect(factsFor('Diplôme ?')).toEqual(factsFor('diplomes'))
  expect(factsFor('Connaît-il Kafka ?')).toEqual(factsFor('connait kafka'))
})

test('the notes for a question, in both sizes and both languages', () => {
  const facts = ['1', '2', '3', '4'].map((n) => ({ ask: '', to: '', en: `en${n}`, fr: `fr${n}` }))
  const found = [
    { title: 'T', path: '/', notes: 'n' },
    { title: 'U', path: '/u/', notes: 'm' },
  ]
  expect(promptFor('Q', facts, found, 'en')).toBe('Text:\nen1\nen2\n\nQuestion: Q')
  expect(promptFor('Q', facts, found, 'fr')).toBe('Texte :\nfr1\nfr2\n\nQuestion : Q')
  expect(promptFor('Q', facts, found, 'en', true)).toBe('Facts:\nen1\nen2\nen3\n\nQuestion: Q')
  expect(promptFor('Q', facts, found, 'fr', true)).toBe('Faits :\nfr1\nfr2\nfr3\n\nQuestion : Q')
  expect(promptFor('Q', [], found, 'en')).toBe('Text:\nT\nn\n\nU\nm\n\nQuestion: Q')
  expect(promptFor('Q', [], [], 'en')).toContain('Nothing on this subject.')
  expect(promptFor('Q', [], [], 'fr')).toContain('Rien sur ce sujet.')
  expect(promptFor('Q', [], found, 'en', true)).toContain('does not say it.\n\nQuestion: Q')
  expect(promptFor('Q', [], found, 'fr', true)).toContain('ne le dit pas.\n\nQuestion : Q')
  for (const lang of ['en', 'fr'])
    for (const large of [true, false])
      expect(questionOf(promptFor('x'.repeat(600), [], [], lang, large))).toBe('x'.repeat(500))
  expect(questionOf('alone')).toBe('alone')
})

test('the passages: the best page first, its best lines in their order, and never too long', () => {
  const page = (path, title, text, description = '') => ({
    title,
    url: `https://www.maoudia.com${path}`,
    lang: path.startsWith('/fr/') ? 'fr' : 'en',
    description,
    text,
  })
  const filler = Array.from({ length: 6 }, (_, i) =>
    page(`/f${i}/`, `Other ${i}`, 'Something else entirely, about gardens.'),
  )
  const pages = [
    page('/text/', 'Page', 'A long line that speaks about kafka here.'),
    page('/title/', 'Kafka', 'A long line that speaks about kafka here.'),
    page('/desc/', 'Page', 'A long line that speaks about kafka here.', 'With kafka'),
    page('/fr/k/', 'Kafka', 'Kafka kafka'),
    ...filler,
  ]
  expect(passages('kafka', pages, 'en', '/').map((one) => one.path)).toEqual(['/title/', '/desc/'])
  // The page that is open comes before its equals.
  const same = [
    page('/one/', 'A', 'A long line that speaks about kafka here.'),
    page('/two/', 'B', 'A long line that speaks about kafka here.'),
  ]
  expect(passages('kafka', same, 'en', '/two/')[0].path).toBe('/two/')
  expect(passages('kafka', same, 'en', '/')[0].path).toBe('/one/')
  // A page with only the most common of two words does not answer.
  const mixed = [page('/both/', 'A', 'A long line about kafka and quarkus together.'), ...same]
  expect(passages('kafka quarkus', mixed, 'en', '/').map((one) => one.path)).toEqual(['/both/'])
  expect(passages('go', [page('/go/', 'Go', 'go go go')], 'en', '/')).toEqual([])
  const lines = [
    ...Array.from({ length: 7 }, (_, i) => `Line number ${i} without the word at all.`),
    'short kafka',
    '   The kafka line, the only one that counts.   ',
    `kafka ${'y'.repeat(400)}`,
  ]
  const [{ notes, title }] = passages('kafka', [page('/l/', 'L', lines.join('\n'), 'About')], 'en', '/')
  expect(title).toBe('L')
  expect(notes.split('\n')).toEqual([
    'About',
    lines[0],
    lines[1],
    lines[2],
    'The kafka line, the only one that counts.',
    lines[9].slice(0, 320),
  ])
  expect(
    passages(
      'kafka',
      [page('/l/', 'L', Array.from({ length: 5 }, () => `kafka ${'y'.repeat(400)}`).join('\n'), 'About')],
      'en',
      '/',
    )[0].notes,
  ).toHaveLength(1300)
  // An ending of three letters is the same word, a longer one is not.
  expect(passages('plat', [page('/p/', 'P', 'Un plateau pour tous, vraiment tous.')], 'en', '/')).toHaveLength(1)
  expect(passages('plat', [page('/p/', 'P', 'Des plateformes partout, vraiment.')], 'en', '/')).toHaveLength(0)
  expect(passages('c++ .net', [page('/c/', 'C', 'Some c++ code that is long enough.')], 'en', '/')).toHaveLength(1)
})

// The edges that the mutation tests (npm run mutation) found without a test.
test('words with marks around them, repeated or joined', () => {
  const kafka = factsFor('kafka')
  for (const same of [
    '...kafka...',
    '--kafka--',
    'kafka , , kafka',
    'x kafka',
    'Kafka-t-il ?',
    'Kafka-il ?',
    'KAFKA!!!',
  ])
    expect(factsFor(same), same).toEqual(kafka)
  const page = (path, title, text, description = '') => ({
    title,
    url: `https://www.maoudia.com${path}`,
    lang: 'en',
    description,
    text,
  })
  const about = (question, text) => passages(question, [page('/p/', 'P', text)], 'en', '/').length
  expect(about('post-ils-quantum', 'About post-ils-quantum, which is long enough.')).toBe(1)
  expect(about('node.js', 'About node.js, which is long enough here.')).toBe(1)
  // Only a word of more than five letters loses its plural.
  expect(about('glass', 'A glas and nothing more, long enough.')).toBe(0)
  expect(about('texts', 'A text and nothing more, long enough.')).toBe(0)
  expect(about('tokens', 'A token and nothing more, long enough.')).toBe(1)
  expect(about('session', 'A session and nothing more, long.')).toBe(1)
})
test('the text of a page counts, and twenty letters are not yet a line', () => {
  const page = (path, title, text, description = '') => ({
    title,
    url: `https://www.maoudia.com${path}`,
    lang: 'en',
    description,
    text,
  })
  const rest = Array.from({ length: 4 }, (_, i) => page(`/${i}/`, `Garden ${i}`, 'Nothing about it.'))
  expect(
    passages(
      'kafka',
      [
        page('/title/', 'Kafka', 'Only the title of this page.'),
        page('/both/', 'Kafka', 'A line that speaks about kafka.'),
        ...rest,
      ],
      'en',
      '/',
    ).map((one) => one.path),
  ).toEqual(['/both/', '/title/'])
  expect(
    passages('kafka', [page('/a/', 'A', `kafka ${'z'.repeat(14)}\nkafka ${'z'.repeat(15)}`)], 'en', '/')[0].notes,
  ).toBe(`\nkafka ${'z'.repeat(15)}`)
})
test('small talk with spaces, marks and repeated thanks', () => {
  for (const [text, kind] of [
    ['hello  ,  there', 'hello'],
    ['thank', 'thanks'],
    ['merci', 'thanks'],
    ['merci beaucoup merci', 'thanks'],
    ['which is your best model', 'self'],
  ])
    expect(smallTalk(text), text).toBe(kind)
})
test('a person who stops also stops the model of the browser', async () => {
  const promptStreaming = vi.fn(reading('Yes.').promptStreaming)
  const { signal } = new AbortController()
  await askModel({ promptStreaming }, 'q', signal, () => {})
  expect(promptStreaming).toHaveBeenCalledWith('q', { signal })
})
test('a stream with the wrong shape is silence, not the word "undefined"', () => {
  for (const line of [
    'data: {"choices":[null]}',
    'data: {"choices":[{"delta":null}]}',
    'data: {oops}',
    'data: {"a":1} {"b":2}',
    'data: {"choices":[{"delta":{"content":"no"}}]} x',
  ])
    expect(wordsOf(`${line}\n`, ''), line).toEqual(['', ''])
  expect(cleanBase('\u00a0https://a.example ')).toBe('https://a.example')
})
