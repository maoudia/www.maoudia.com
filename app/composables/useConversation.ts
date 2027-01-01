import type { Mood } from '~/scenes/face'

/** A question and its answer. */
export interface Exchange {
  question: string
  text: string
  links: GuideLink[]
  /** Nothing on the site answers: the visitor can write to Moncef. */
  lost?: boolean
  /** The look of the site before a surprise. */
  before?: Look
}
/** What the face of the assistant does while it speaks. */
interface Stage {
  mood: (mood: Mood) => void
  say: (text: string) => void
  hush: () => void
}
const SURPRISE = /^\W*(surpri[sz]|surpren)/i

/** The conversation with the assistant. It always answers: with the model of the visitor, otherwise with the public facts and the pages. */
export function useConversation(brain: GuideBrainState, voice: Voice, stage: Stage) {
  const { lang, t } = useSite()
  const composePage = useComposePage()
  const { find, linksOf, sureOf } = useSiteAnswers()
  const { look, travel, surprise } = useLook()
  const guide = computed(() => guideText[lang.value])
  const words = ref('')
  const busy = ref(false)
  const talk = ref<Exchange[]>([])
  let stopper: AbortController | undefined

  /** An answer that needs no page and no model. */
  function reply(message: Exchange) {
    words.value = ''
    talk.value.push(message)
    stage.mood('wave')
    stage.say(message.text)
    voice.speak(message.text)
  }
  /** The big surprise, on demand only: another material and another light. One click takes it back. */
  function dressUp(question: string) {
    const before = { ...look.value }
    const others = materials.filter((one) => one !== before.material)
    const next = others[Math.floor(Math.random() * others.length)]!
    surprise(next)
    reply({ question, text: guide.value.dressed(t.value.look.materials[next]), links: [], before })
  }
  function undo(message: Exchange) {
    if (message.before) travel(message.before)
    message.before = undefined
  }
  /** Finds what the site knows, then writes the answer in the talk. */
  async function answer(question: string) {
    const found = await find(question, talk.value.at(-1)?.question)
    const known = found.facts.length > 0 || found.pages.length > 0
    talk.value.push({ question, text: '', links: [], lost: !known })
    const mine = talk.value.at(-1)!
    const write = (text: string) => {
      if (!mine.text) stage.mood('talk')
      stage.say(text.slice(mine.text.length))
      mine.text = text
    }
    const clear = () => {
      mine.text = ''
      stage.hush()
    }
    stopper = new AbortController()
    const prompt = promptFor(question, found.facts, found.pages, lang.value, brain.kind.value === 'own')
    // Nothing on this site: a model could only guess.
    const answered =
      known && brain.smart.value && (await brain.answer({ prompt, signal: stopper.signal, write, clear }))
    if (!answered) write(sureOf(found))
    mine.links = linksOf(found)
    return mine.text
  }
  async function send(text = words.value) {
    const question = text.trim()
    if (!question || busy.value) return
    if (SURPRISE.test(question)) return dressUp(question)
    const chat = smallTalk(question)
    if (chat === 'composing') composePage(question)
    stage.hush()
    if (chat)
      return reply({
        question,
        text: chat === 'self' ? guide.value.self(brain.writer.value) : guide.value[chat],
        links: [],
      })
    busy.value = true
    words.value = ''
    stage.mood('think')
    await brain.recheck()
    const said = await answer(question)
    busy.value = false
    stage.mood('idle')
    voice.speak(said)
  }
  const stop = () => stopper?.abort()

  onBeforeUnmount(() => {
    stop()
    stage.hush()
    stage.mood('idle')
  })
  return { words, busy, talk, send, stop, undo }
}
export type Conversation = ReturnType<typeof useConversation>
