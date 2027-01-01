// Answers from the language model inside the browser: https://developer.chrome.com/docs/ai/prompt-api
// The model only gets public facts and passages of this site, and everything stays on the device.
import { core, knowledge, type Fact } from '../../shared/content/knowledge.ts'

interface Session {
  promptStreaming: (text: string, options?: { signal?: AbortSignal }) => ReadableStream<string>
  destroy: () => void
}
interface Options {
  expectedInputs: { type: 'text'; languages: string[] }[]
  expectedOutputs: { type: 'text'; languages: string[] }[]
}
interface Model {
  availability: (options: Options) => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create: (
    options: Options & {
      initialPrompts: { role: 'system'; content: string }[]
      monitor?: (target: EventTarget) => void
    },
  ) => Promise<Session>
}
const model = () => (globalThis as { LanguageModel?: Model }).LanguageModel
const options = (lang: Lang): Options => ({
  expectedInputs: [{ type: 'text', languages: lang === 'fr' ? ['en', 'fr'] : ['en'] }],
  expectedOutputs: [{ type: 'text', languages: [lang] }],
})
export const modelState = async (lang: Lang) => {
  try {
    return (await model()?.availability(options(lang))) ?? 'unavailable'
  } catch {
    return 'unavailable'
  }
}

// In the language of the visitor: a small model mixes up labels in another one.
const RULES: Record<Lang, string> = {
  en: 'You are Symbiose, the assistant of the website of Moncef AOUDIA. Answer the question of a visitor in one or two short sentences, in English, only with the text given with the question. Repeat its names exactly. Add nothing: no other name, no source, no date, no guess. If the text does not answer, say only "The website does not say it." Write "Moncef", never "he" or "she". Plain text.',
  fr: "Vous êtes Symbiose, l'assistant du site de Moncef AOUDIA. Répondez à la question d'un visiteur en une ou deux phrases courtes, en français, seulement avec le texte donné avec la question. Reprenez ses noms exactement. N'ajoutez rien : pas d'autre nom, pas de source, pas de date, pas de supposition. Si le texte ne répond pas, dites seulement « Le site ne le dit pas. » Écrivez « Moncef », jamais « il » ni « elle ». Texte simple.",
}
export const systemFor = (lang: Lang) => `${RULES[lang]}\n\n${core[lang]}`
// A model on a server is larger and follows a talk: it gets fewer orders, and the notes come with each question.
const TALK: Record<Lang, string> = {
  en: 'You are Symbiose, the friendly assistant of the website of Moncef AOUDIA. A visitor asks questions about Moncef. Answer in one or two short sentences, in plain text, in English. You know Moncef well: give the facts below directly, with the same names and dates, then stop.',
  fr: "Tu es Symbiose, l'assistant sympathique du site de Moncef AOUDIA. Un visiteur pose des questions sur Moncef. Réponds en une ou deux phrases courtes, en texte simple, en français. Tu connais bien Moncef : donne directement les faits fournis, avec les mêmes noms et les mêmes dates, puis arrête-toi.",
}
export const talkFor = (lang: Lang) => `${TALK[lang]}\n\n${core[lang]}`
/** « Build me a page about… »: an order to compose, not a question. */
const asksForPage = (text: string) =>
  /^\W*(please |can you |peux[- ]tu |pouvez[- ]vous )?(compose|build|generate|create|make|design|construi|genere|cree|fabrique|fai[st]|dessine)\w*\b.*\b(page|interface|ui|demo|ecran|screen)\b/.test(
    plain(text),
  )

/** A greeting, a thank you, a page to compose, or a question about the assistant itself: no page answers it, and a small model gets it wrong. */
export function smallTalk(question: string): 'hello' | 'thanks' | 'self' | 'composing' | undefined {
  if (asksForPage(question)) return 'composing'
  const text = plain(question)
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (
    /^(hello|hi|hey|yo|bonjour|bonsoir|salut|coucou|good (morning|evening|afternoon))( (symbiose|there|toi|vous|ca va|how are you))*$/.test(
      text,
    )
  )
    return 'hello'
  if (
    /^(thanks?|thank you|thx|merci|super|parfait|great|perfect|ok|cool)( (beaucoup|bien|a lot|so much|very much|merci|symbiose|you))*$/.test(
      text,
    )
  )
    return 'thanks'
  if (
    (/\b(tu|toi|vous|you|your)\b/.test(text) &&
      /\b(quel|which|what)\b.*\b(model|modele|llm|ia|ai|cerveau|brain)\b/.test(text)) ||
    /^(tu es qui|qui es tu|qui etes vous|vous etes qui|who are you|what are you)$/.test(text)
  )
    return 'self'
}
/** Asks for the model. Chrome may have to download it, so this starts from a click. */
export const openModel = (lang: Lang, progress: (share: number) => void = () => {}, system = systemFor(lang)) =>
  model()!.create({
    ...options(lang),
    initialPrompts: [{ role: 'system', content: system }],
    monitor: (target) =>
      target.addEventListener('downloadprogress', (event) => progress((event as ProgressEvent).loaded)),
  })

export interface Passage {
  title: string
  path: string
  notes: string
}
const EMPTY = new Set(
  'avec pour dans quel quelle quels quelles est sont une des les que qui quoi comment pourquoi fait faire peut plus moncef aoudia vous votre nous notre ses son sur and the what which how why does did are can with for from about his her their have has you your'.split(
    ' ',
  ),
)
const plain = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
/** The words of a question that carry a meaning, without accents nor plural. */
const termsOf = (question: string) =>
  [
    ...new Set(
      plain(question)
        .split(/[^\p{L}\p{N}+#./-]+/u)
        .map((word) => word.replace(/(-t)?-(il|elle|ils|elles|vous|tu|je|on)$/, '').replace(/^[.-]+|[.-]+$/g, '')),
    ),
  ]
    .filter((word) => word.length > 1 && !EMPTY.has(word))
    .map(stem)
const stem = (word: string) => (word.length > 5 ? word.replace(/(?:es|s|e|x)$/, '') : word)
/** The public facts that answer a question, best first. A word that few facts use weighs more. */
export function factsFor(question: string, count = 4): Fact[] {
  const known = knowledge.map((fact) => ({
    fact,
    ask: new Set(fact.ask.split(' ').map(stem)),
    said: plain(`${fact.en} ${fact.fr}`)
      .split(/[^\p{L}\p{N}+#.-]+/u)
      .map((word) => stem(word.replace(/[.]+$/, ''))),
  }))
  const words = termsOf(question).map(
    (word) => [word, 1 / Math.max(1, known.filter((one) => one.ask.has(word)).length)] as const,
  )
  const found = known
    .map(({ fact, ask, said }) => ({
      fact,
      score: words.reduce(
        (sum, [word, rare]) => sum + (ask.has(word) ? 2 + 2 * rare : Number(said.includes(word)) * 0.8),
        0,
      ),
    }))
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ fact }) => fact)
  return !found.length && /^(qui est|qui es|who is|who's|who are)\b/i.test(question.trim()) ? [knowledge[0]!] : found
}
/** The passages of the site that speak about the question, best first. */
export function passages(
  question: string,
  pages: { title: string; url: string; lang: string; description: string; text: string }[],
  lang: Lang,
  here: string,
): Passage[] {
  const words = termsOf(question).filter((word) => word.length > 2)
  const mine = pages.filter((page) => page.lang === lang)
  // A word found everywhere says little about the question: a rare one weighs more.
  // The whole word with its ending, so that a dish (« plat ») is not a platform.
  const has = new Map(
    words.map((word) => [
      word,
      new RegExp(
        `(?<![\\p{L}\\p{N}])${word.replace(/[\\^$.*+?()[\]{}|/-]/g, (one) => `\\u{${one.charCodeAt(0).toString(16)}}`)}\\p{L}{0,3}(?!\\p{L})`,
        'u',
      ),
    ]),
  )
  const weights = words.map((word) => {
    const seen = mine.filter((page) => has.get(word)!.test(plain(`${page.title} ${page.text}`))).length
    return [word, Math.log(1 + mine.length / Math.max(1, seen)) ** 2] as const
  })
  const hits = (value: string) => {
    const text = plain(value)
    return weights.reduce((sum, [word, weight]) => sum + (has.get(word)!.test(text) ? weight : 0), 0)
  }
  // A page that only has the least of the words does not speak about the question.
  const enough = weights.reduce((sum, [, weight]) => sum + weight, 0) * 0.5
  return mine
    .map((page) => {
      const path = new URL(page.url).pathname
      const current = path === here
      return {
        page,
        path,
        current,
        about: hits(`${page.title} ${page.description} ${page.text}`),
        score: 3 * hits(page.title) + 2 * hits(page.description) + 2 * hits(page.text) + (current ? 1.5 : 0),
      }
    })
    .filter(({ about }) => about > 0 && about >= enough)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ page, path }) => {
      const lines = page.text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 20)
        .map((line, i) => ({ line, i, score: hits(line) }))
      const best = lines
        .sort((a, b) => b.score - a.score || a.i - b.i)
        .slice(0, 5)
        .sort((a, b) => a.i - b.i)
      return {
        title: page.title,
        path,
        notes: `${page.description}\n${best.map(({ line }) => line.slice(0, 320)).join('\n')}`.slice(0, 1300),
      }
    })
}

/** The question alone, as it stays in the memory of the talk: the notes would fill it. */
export const questionOf = (prompt: string) => prompt.split(/\n\nQuestion ?: /).at(-1)!
/** What the model reads for one question: short, because a small model gets lost in a long text. The facts are enough when there are some. */
// eslint-disable-next-line max-params -- the tests in plain Node pin this signature.
export function promptFor(question: string, facts: Fact[], found: Passage[], lang: Lang, large = false) {
  const text = facts.length
    ? facts
        .slice(0, large ? 3 : 2)
        .map((fact) => fact[lang])
        .join('\n')
    : found.map(({ title, notes }) => `${title}\n${notes}`).join('\n\n')
  // The way out is only offered when no fact answers: a small model takes it each time it can.
  if (large)
    return lang === 'fr'
      ? `Faits :\n${text}${facts.length ? '' : '\n\nSi ces lignes ne répondent pas, dis seulement que le site ne le dit pas.'}\n\nQuestion : ${question.slice(0, 500)}`
      : `Facts:\n${text}${facts.length ? '' : '\n\nIf these lines do not answer, only say that the website does not say it.'}\n\nQuestion: ${question.slice(0, 500)}`
  return lang === 'fr'
    ? `Texte :\n${text || 'Rien sur ce sujet.'}\n\nQuestion : ${question.slice(0, 500)}`
    : `Text:\n${text || 'Nothing on this subject.'}\n\nQuestion: ${question.slice(0, 500)}`
}
/** The answer alone: without what the model thinks first, without marks, and once. Some small models write a draft, then the answer, with no space between them, or comment on their own words: two sentences are enough. */
export const answerOf = (text: string) =>
  text
    .replace(/<think>[\s\S]*?(<\/think>|$)/g, '')
    .replace(/[*_#`]/g, '')
    .trim()
    .split(/\n\s*\n/)[0]!
    .replace(/([\p{Ll}\d)][.!?])\p{Lu}[\p{Ll}'’ ][\s\S]*$/u, '$1')
    .split(/(?<=[.!?]) (?=\p{Lu}|\()/u)
    .slice(0, 2)
    .join(' ')
export async function askModel(session: Session, prompt: string, signal: AbortSignal, write: (text: string) => void) {
  const reader = session.promptStreaming(prompt, { signal }).getReader()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += value
    const said = answerOf(text)
    if (said) write(said)
  }
  text = answerOf(text)
  // Some versions of the browser end without a word and without an error.
  if (!text) throw new Error('The model said nothing')
  return text
}
export type LocalSession = Session
