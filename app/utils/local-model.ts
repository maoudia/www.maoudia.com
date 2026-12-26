// Answers from the language model inside the browser: https://developer.chrome.com/docs/ai/prompt-api
// The model only gets passages of this site, and everything stays on the device.
interface Session { promptStreaming: (text: string, options?: { signal?: AbortSignal }) => ReadableStream<string>, destroy: () => void }
interface Options { expectedInputs: { type: 'text', languages: string[] }[], expectedOutputs: { type: 'text', languages: string[] }[] }
interface Model {
  availability: (options: Options) => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create: (options: Options & { initialPrompts: { role: 'system', content: string }[], monitor?: (target: EventTarget) => void }) => Promise<Session>
}
const model = () => (globalThis as { LanguageModel?: Model }).LanguageModel
const options = (lang: Lang): Options => ({ expectedInputs: [{ type: 'text', languages: lang === 'fr' ? ['en', 'fr'] : ['en'] }], expectedOutputs: [{ type: 'text', languages: [lang] }] })
export const modelState = async (lang: Lang) => { try { return await model()?.availability(options(lang)) ?? 'unavailable' } catch { return 'unavailable' } }

/** Asks for the model. Chrome may have to download it, so this starts from a click. */
export const openModel = (lang: Lang, progress: (share: number) => void) => model()!.create({
  ...options(lang),
  initialPrompts: [{ role: 'system', content: `You are the guide of www.maoudia.com, the website of Moncef AOUDIA, an AI-boosted tech lead based in Lille, France. You are not Moncef: say "Moncef" when you speak about them.
Each question comes with NOTES taken from the website. Answer only from the NOTES. If the NOTES do not answer, say so in one sentence and suggest writing to Moncef from the contact page. Never invent a fact, a figure, a price, a date, an opinion or an availability.
Write in ${lang === 'fr' ? 'French, and address the visitor with "vous"' : 'English'}. Use three short sentences at most, in simple words, without Markdown, lists or emojis.` }],
  monitor: (target) => target.addEventListener('downloadprogress', (event) => progress((event as ProgressEvent).loaded)),
})

export interface Passage { title: string, path: string, notes: string }
const EMPTY = new Set('avec pour dans quel quelle quels quelles est sont une des les que qui quoi comment pourquoi fait faire peut plus moncef aoudia vous votre nous notre ses son sur and the what which how why does did are can with for from about his her their have has you your'.split(' '))
const plain = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
/** The passages of the site that speak about the question, best first. */
export function passages(question: string, pages: { title: string, url: string, lang: string, description: string, text: string }[], lang: Lang, here: string): Passage[] {
  const words = [...new Set(plain(question).split(/[^\p{L}\p{N}+#.-]+/u).map((word) => word.replace(/[.-]+$/, '')))].filter((word) => word.length > 2 && !EMPTY.has(word)).map((word) => word.length > 5 ? word.replace(/(?:es|s|e|x)$/, '') : word)
  const mine = pages.filter((page) => page.lang === lang)
  // A word found everywhere says little about the question: a rare one weighs more.
  const weights = words.map((word) => { const seen = mine.filter((page) => plain(page.title + page.text).includes(word)).length; return [word, Math.log(1 + mine.length / Math.max(1, seen)) ** 2] as const })
  const hits = (value: string) => { const text = plain(value); return weights.reduce((sum, [word, weight]) => sum + (text.includes(word) ? weight : 0), 0) }
  return mine.map((page) => {
    const path = new URL(page.url).pathname, current = path === here
    return { page, path, current, score: 3 * hits(page.title) + 2 * hits(page.description) + 2 * hits(page.text) + (current ? 1.5 : 0) }
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map(({ page, path }) => {
    const lines = page.text.split('\n').map((line) => line.trim()).filter((line) => line.length > 20).map((line, i) => ({ line, i, score: hits(line) }))
    const best = lines.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 9).sort((a, b) => a.i - b.i)
    return { title: page.title, path, notes: `${page.description}\n${best.map(({ line }) => line.slice(0, 420)).join('\n')}`.slice(0, 2400) }
  })
}

export async function askModel(session: Session, question: string, found: Passage[], signal: AbortSignal, write: (text: string) => void) {
  const reader = session.promptStreaming(`NOTES\n${found.map(({ title, notes }) => `# ${title}\n${notes}`).join('\n\n') || 'Nothing on the website speaks about this.'}\n\nQUESTION\n${question.slice(0, 500)}`, { signal }).getReader()
  let text = ''
  for (;;) { const { done, value } = await reader.read(); if (done) return text.trim(); text += value; write(text.replace(/[*_#`]/g, '')) }
}
export type LocalSession = Session
