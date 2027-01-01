import type { Mood } from '~/scenes/face'
import { keepSession, type PromptRequest } from '~/assistant/keep-session'
import { BRAIN_KEY, cleanBase } from '~/assistant/own-model'

const KINDS = ['facts', 'browser', 'own'] as const
type Kind = (typeof KINDS)[number]

/** What the visitor chose last time. Nothing when it can no longer be used. */
export function savedChoice() {
  const saved = savedJson(BRAIN_KEY) as { kind?: Kind; base?: string; model?: string } | null | undefined
  if (!saved?.kind || !KINDS.includes(saved.kind)) return
  try {
    return { kind: saved.kind, base: saved.base && cleanBase(saved.base), model: saved.model }
  } catch {
    return
  }
}

/** Which model speaks for the assistant: none, the one of the browser, or the one of the visitor. */
export function useBrain(feel: (mood: Mood) => void) {
  const { lang } = useSite()
  const words = computed(() => guideText[lang.value])
  const own = useOwnServer()
  const browser = useBrowserModel()
  const kind = ref<Kind>('browser')
  const kept = keepSession(async () => (kind.value === 'own' ? own.session() : browser.session()))

  /** True when a model can put the answer into words. */
  const smart = computed(() => {
    if (kind.value === 'own') return Boolean(own.model.value) && !own.lost.value
    return kind.value === 'browser' && browser.state.value === 'available'
  })
  const note = computed(() => {
    const mine = kind.value === 'own'
    if (mine && own.lost.value) return own.lost.value
    if (!smart.value) return words.value.note
    return mine ? words.value.noteAny(own.model.value) : words.value.noteOn
  })
  /** The name of the model that writes, empty when there is none. */
  const writer = computed(() => {
    if (!smart.value) return ''
    return kind.value === 'own' ? own.model.value : words.value.onDevice
  })

  const save = () =>
    saveText(BRAIN_KEY, JSON.stringify({ kind: kind.value, base: own.base.value, model: own.model.value }))
  function restore() {
    const saved = savedChoice()
    if (!saved) return
    kind.value = saved.kind
    if (saved.base) own.base.value = saved.base
    if (saved.kind !== 'own' || !saved.model) return
    own.model.value = saved.model
    own.models.value = [saved.model]
  }
  function pick(next: Kind) {
    kept.close()
    own.lost.value = ''
    kind.value = next
    if (next !== 'own') save()
  }
  function pickOwn() {
    pick('own')
    save()
  }
  async function join() {
    feel('think')
    const joined = await own.join()
    if (joined) pickOwn()
    feel(joined ? 'wave' : 'idle')
  }
  function part() {
    own.leave()
    pick(browser.state.value === 'available' ? 'browser' : 'facts')
  }
  async function turnOn() {
    feel('think')
    const session = await browser.download()
    if (session) {
      await kept.warm(async () => session)
      kind.value = 'browser'
      save()
    }
    feel(session ? 'wave' : 'idle')
  }
  /** A server that was off may be back. */
  async function recheck() {
    if (kind.value === 'own' && own.lost.value) await own.check()
  }
  /** False when the model could not answer. */
  async function answer(request: PromptRequest) {
    const why = await kept.ask(request)
    if (why === undefined) return true
    if (kind.value === 'own') await own.blame(why)
    return false
  }

  onMounted(async () => {
    restore()
    await browser.check()
    if (kind.value === 'own') await own.check()
    if (smart.value) await kept.warm().catch(() => undefined)
  })
  onBeforeUnmount(kept.close)
  return { own, browser, kind, smart, note, writer, pick, pickOwn, join, part, turnOn, recheck, answer }
}
export type GuideBrainState = ReturnType<typeof useBrain>
