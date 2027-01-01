import { composeByRules, composerRules, composeWith, keyOf, type Block, type ComposerRole } from '~/assistant/composer'
import { openModel } from '~/assistant/local-model'
import { ownSession } from '~/assistant/own-model'

/** The model the visitor chose for Symbiose, with the rules of the composer. None when they chose the facts. */
async function writerFor(lang: Lang, key: string, roles: ComposerRole[]) {
  const saved = savedChoice()
  const rules = composerRules(roles)
  if (saved?.kind === 'facts') return
  if (saved?.kind === 'own') {
    if (!saved.base || !saved.model) return
    return { name: saved.model, session: ownSession({ base: saved.base, model: saved.model }, key, rules) }
  }
  if ((await modelState(lang)) !== 'available') return
  return { name: guideText[lang].onDevice, session: await openModel(lang, undefined, rules) }
}

/** An interface for one need: composed, then changed by hand. Nothing leaves the browser, except to the model the visitor chose. */
export function useComposer(roles: ComposerRole[]) {
  const { lang } = useSite()
  const { look, travel } = useLook()
  const made = useMade()
  const key = useState('brain-key', () => '')
  const busy = ref(false)
  /** The look of the site before this page changed it. */
  const before = ref<Look>()
  let stopper: AbortController | undefined

  const show = (blocks: Block[]) => {
    made.value.blocks = blocks.filter(({ kind }) => kind !== 'look')
  }
  function dress(blocks: Block[]) {
    const asked = blocks.find((block) => block.kind === 'look')
    if (!asked) return
    before.value ??= { ...look.value }
    travel(asked.look)
  }
  function undress() {
    if (before.value) travel(before.value)
    before.value = undefined
  }
  /** False when there is no model, or when it made no page. */
  async function byModel(need: string, signal: AbortSignal) {
    const writer = await writerFor(lang.value, key.value, roles).catch(() => undefined)
    if (!writer) return
    made.value.model = writer.name
    try {
      return await composeWith(writer.session, { need, roles, signal, show })
    } catch {
      return
    } finally {
      writer.session.destroy()
    }
  }
  async function compose(text: string) {
    const need = text.trim().slice(0, 600)
    if (!need || busy.value) return
    busy.value = true
    made.value = { need, blocks: [], by: 'rules', model: '', failed: false, unsure: false }
    // The need stays behind the #: a link can be shared, and the server never sees it.
    history.replaceState(history.state, '', `#${new URLSearchParams({ need })}`)
    stopper = new AbortController()
    const written = await byModel(need, stopper.signal)
    stopper.abort()
    const ruled = composeByRules(need, roles)
    const blocks = written ?? ruled.blocks
    show(blocks)
    Object.assign(made.value, {
      by: written ? 'model' : 'rules',
      failed: !written && Boolean(made.value.model),
      unsure: !written && !ruled.sure,
    })
    dress(blocks)
    busy.value = false
  }
  const stop = () => stopper?.abort()

  const places = (block: Block) => made.value.blocks.findIndex((one) => keyOf(one) === keyOf(block))
  function move(block: Block, by: number) {
    const from = places(block)
    const list = [...made.value.blocks]
    list.splice(from + by, 0, ...list.splice(from, 1))
    made.value.blocks = list
  }
  const remove = (block: Block) => {
    made.value.blocks = made.value.blocks.filter((_, i) => i !== places(block))
  }
  const add = (block: Block) => {
    made.value.blocks = [block, ...made.value.blocks]
  }
  /** What Symbiose, a link or an agent asked for: when the page opens, or while it is open. */
  onMounted(() => {
    if (!made.value.blocks.length)
      compose(made.value.need || new URLSearchParams(location.hash.slice(1)).get('need') || '')
  })
  watch(
    () => made.value.need,
    (need) => {
      if (!made.value.blocks.length) compose(need)
    },
  )
  onBeforeUnmount(stop)
  return { made, busy, before, compose, stop, move, remove, add, undress }
}
