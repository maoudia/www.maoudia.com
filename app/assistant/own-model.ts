// The model of the visitor: LM Studio, Ollama, oMLX or any provider with the same API as OpenAI. The browser talks to it directly, this site sees nothing.
import { answerOf, questionOf, type LocalSession } from './local-model.ts'

export interface Brain {
  base: string
  model: string
}
export const BRAIN_KEY = 'brain'
/** Each one with its official port. */
export const servers = [
  { name: 'LM Studio', base: 'http://localhost:1234/v1', help: 'lm' },
  { name: 'Ollama', base: 'http://localhost:11434/v1', help: 'ollama' },
  { name: 'oMLX', base: 'http://localhost:8000/v1', help: 'local' },
  { name: 'llama.cpp', base: 'http://localhost:8080/v1', help: 'local' },
  { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', help: 'other' },
] as const
/** An address without its last slash. Plain HTTP is only for this machine: elsewhere, a key would travel in clear. */
export function cleanBase(value: string) {
  const url = new URL(value.trim())
  const here = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && here)) throw new Error('Address')
  return url.origin + url.pathname.replace(/\/+$/, '')
}
/** Local servers can skip the long thinking of a model. A provider may refuse a word it does not know. */
export const isLocal = (base: string) => /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])/.test(base)
/** What the server says is wrong, in its own words. */
const reasonOf = async (answer: Response) => {
  const { error } = (await answer.json().catch(() => ({}))) as { error?: string | { message?: string } }
  return ((typeof error === 'string' ? error : error?.message) ?? `Status ${answer.status}`)
    .split(/(?<=\.) /)[0]!
    .slice(0, 160)
}
const headers = (key: string) => ({
  'Content-Type': 'application/json',
  ...(key && { Authorization: `Bearer ${key}` }),
})
/** The models that can chat, as the server lists them. */
export async function modelsOf(base: string, key = '') {
  const answer = await fetch(`${base}/models`, { headers: headers(key), signal: AbortSignal.timeout(8000) })
  if (!answer.ok) throw new Error(`Status ${answer.status}`)
  const { data } = (await answer.json()) as { data?: { id: string }[] }
  return (data ?? []).map((one) => one.id).filter((id) => !/embed|whisper|rerank|\basr\b|\btts\b/i.test(id))
}
/** The words inside the lines of a stream: `data: {json}`. A line can arrive in two pieces. */
export function wordsOf(chunk: string, rest: string): [string, string] {
  const lines = (rest + chunk).split('\n')
  const last = lines.pop()!
  return [
    lines
      .map((line) => {
        const data = line.match(/^data:\s*(\{.*\})\s*$/)?.[1]
        if (!data) return ''
        try {
          return (
            (JSON.parse(data) as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content ?? ''
          )
        } catch {
          return ''
        }
      })
      .join(''),
    last,
  ]
}
/** The same shape as the session of the browser's own model, which also remembers the talk. */
export const ownSession = (
  { base, model }: Brain,
  key: string,
  system: string,
  past: { role: 'user' | 'assistant'; content: string }[] = [],
): LocalSession => ({
  promptStreaming: (text, { signal } = {}) =>
    new ReadableStream<string>({
      async start(out) {
        // A small machine can be slow, but a minute without one word is a server that will not answer.
        const slow = new AbortController()
        const timer = setTimeout(() => slow.abort(new DOMException('No answer', 'TimeoutError')), 60000)
        try {
          const answer = await fetch(`${base}/chat/completions`, {
            method: 'POST',
            headers: headers(key),
            signal: AbortSignal.any([...(signal ? [signal] : []), slow.signal]),
            body: JSON.stringify({
              model,
              stream: true,
              temperature: 0.2,
              ...(isLocal(base) && { chat_template_kwargs: { enable_thinking: false } }),
              messages: [{ role: 'system', content: system }, ...past.slice(-6), { role: 'user', content: text }],
            }),
          })
          if (!answer.ok || !answer.body) throw new Error(await reasonOf(answer))
          const reader = answer.body.pipeThrough(new TextDecoderStream()).getReader()
          let said = ''
          for (let rest = ''; ;) {
            const { done, value } = await reader.read()
            const [words, left] = wordsOf(done ? '\n' : value, rest)
            rest = left
            if (words) {
              clearTimeout(timer)
              said += words
              out.enqueue(words)
            }
            if (done) break
          }
          past.push({ role: 'user', content: questionOf(text) }, { role: 'assistant', content: answerOf(said) })
          out.close()
        } catch (error) {
          out.error(error)
        } finally {
          clearTimeout(timer)
        }
      },
    }),
  destroy() {},
})
