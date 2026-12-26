// Answers from the language model inside the browser: https://developer.chrome.com/docs/ai/prompt-api
// The model only gets public facts and passages of this site, and everything stays on the device.
import { core, knowledge, type Fact } from '../../shared/utils/knowledge.ts'

interface Session { promptStreaming: (text: string, options?: { signal?: AbortSignal }) => ReadableStream<string>, destroy: () => void }
interface Options { expectedInputs: { type: 'text', languages: string[] }[], expectedOutputs: { type: 'text', languages: string[] }[] }
interface Model {
  availability: (options: Options) => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create: (options: Options & { initialPrompts: { role: 'system', content: string }[], monitor?: (target: EventTarget) => void }) => Promise<Session>
}
const model = () => (globalThis as { LanguageModel?: Model }).LanguageModel
const options = (lang: Lang): Options => ({ expectedInputs: [{ type: 'text', languages: lang === 'fr' ? ['en', 'fr'] : ['en'] }], expectedOutputs: [{ type: 'text', languages: [lang] }] })
export const modelState = async (lang: Lang) => { try { return await model()?.availability(options(lang)) ?? 'unavailable' } catch { return 'unavailable' } }

// In the language of the visitor: a small model mixes up labels in another one.
const RULES: Record<Lang, string> = {
  en: 'You are Symbiose, the assistant of the website of Moncef AOUDIA. Answer the question of a visitor in one or two short sentences, in English, only with the text given with the question. Repeat its names exactly. Add nothing: no other name, no source, no date, no guess. If the text does not answer, say only "The website does not say it." Write "Moncef", never "he" or "she". Plain text.',
  fr: "Vous êtes Symbiose, l'assistant du site de Moncef AOUDIA. Répondez à la question d'un visiteur en une ou deux phrases courtes, en français, seulement avec le texte donné avec la question. Reprenez ses noms exactement. N'ajoutez rien : pas d'autre nom, pas de source, pas de date, pas de supposition. Si le texte ne répond pas, dites seulement « Le site ne le dit pas. » Écrivez « Moncef », jamais « il » ni « elle ». Texte simple.",
}
/** Asks for the model. Chrome may have to download it, so this starts from a click. */
export const openModel = (lang: Lang, progress: (share: number) => void = () => {}) => model()!.create({
  ...options(lang),
  initialPrompts: [{ role: 'system', content: `${RULES[lang]}\n\n${core[lang]}` }],
  monitor: (target) => target.addEventListener('downloadprogress', (event) => progress((event as ProgressEvent).loaded)),
})

export interface Passage { title: string, path: string, notes: string }
const EMPTY = new Set('avec pour dans quel quelle quels quelles est sont une des les que qui quoi comment pourquoi fait faire peut plus moncef aoudia vous votre nous notre ses son sur and the what which how why does did are can with for from about his her their have has you your'.split(' '))
const plain = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
/** The words of a question that carry a meaning, without accents nor plural. */
const termsOf = (question: string) => [...new Set(plain(question).split(/[^\p{L}\p{N}+#./-]+/u).map((word) => word.replace(/^[.-]+|[.-]+$/g, '')))].filter((word) => word.length > 1 && !EMPTY.has(word)).map(stem)
const stem = (word: string) => word.length > 5 ? word.replace(/(?:es|s|e|x)$/, '') : word
/** The public facts that answer a question, best first. A word that few facts use weighs more. */
export function factsFor(question: string, count = 4): Fact[] {
  const known = knowledge.map((fact) => ({ fact, ask: new Set(fact.ask.split(' ').map(stem)), said: plain(`${fact.en} ${fact.fr}`).split(/[^\p{L}\p{N}+#.-]+/u).map((word) => stem(word.replace(/[.]+$/, ''))) }))
  const words = termsOf(question).map((word) => [word, 1 / Math.max(1, known.filter((one) => one.ask.has(word)).length)] as const)
  const found = known.map(({ fact, ask, said }) => ({ fact, score: words.reduce((sum, [word, rare]) => sum + (ask.has(word) ? 2 + 2 * rare : said.includes(word) ? 0.8 : 0), 0) }))
    .filter(({ score }) => score >= 2).sort((a, b) => b.score - a.score).slice(0, count).map(({ fact }) => fact)
  return !found.length && /^(qui est|qui es|who is|who's|who are)\b/i.test(question.trim()) ? [knowledge[0]!] : found
}
/** The passages of the site that speak about the question, best first. */
export function passages(question: string, pages: { title: string, url: string, lang: string, description: string, text: string }[], lang: Lang, here: string): Passage[] {
  const words = termsOf(question).filter((word) => word.length > 2)
  const mine = pages.filter((page) => page.lang === lang)
  // A word found everywhere says little about the question: a rare one weighs more.
  const weights = words.map((word) => { const seen = mine.filter((page) => plain(page.title + page.text).includes(word)).length; return [word, Math.log(1 + mine.length / Math.max(1, seen)) ** 2] as const })
  const hits = (value: string) => { const text = plain(value); return weights.reduce((sum, [word, weight]) => sum + (text.includes(word) ? weight : 0), 0) }
  return mine.map((page) => {
    const path = new URL(page.url).pathname, current = path === here
    return { page, path, current, score: 3 * hits(page.title) + 2 * hits(page.description) + 2 * hits(page.text) + (current ? 1.5 : 0) }
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 2).map(({ page, path }) => {
    const lines = page.text.split('\n').map((line) => line.trim()).filter((line) => line.length > 20).map((line, i) => ({ line, i, score: hits(line) }))
    const best = lines.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 5).sort((a, b) => a.i - b.i)
    return { title: page.title, path, notes: `${page.description}\n${best.map(({ line }) => line.slice(0, 320)).join('\n')}`.slice(0, 1300) }
  })
}

/** What the model reads for one question: short, because a small model gets lost in a long text. */
export function promptFor(question: string, facts: Fact[], found: Passage[], lang: Lang) {
  const text = facts.length ? facts.slice(0, 2).map((fact) => fact[lang]).join('\n') : found.map(({ title, notes }) => `${title}\n${notes}`).join('\n\n')
  return lang === 'fr' ? `Texte :\n${text || 'Rien sur ce sujet.'}\n\nQuestion : ${question.slice(0, 500)}` : `Text:\n${text || 'Nothing on this subject.'}\n\nQuestion: ${question.slice(0, 500)}`
}
export async function askModel(session: Session, prompt: string, signal: AbortSignal, write: (text: string) => void) {
  const reader = session.promptStreaming(prompt, { signal }).getReader()
  let text = ''
  for (;;) { const { done, value } = await reader.read(); if (done) break; text += value; write(text.replace(/[*_#`]/g, '').trimStart()) }
  text = text.replace(/[*_#`]/g, '').trim()
  // Some versions of the browser end without a word and without an error.
  if (!text) throw new Error('The model said nothing')
  return text
}
export type LocalSession = Session
