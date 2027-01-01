import {
  blocksNamed,
  composeByRules,
  composerRules,
  composeWith,
  keyOf,
  type Block,
  type ComposerRole,
} from '~/assistant/composer'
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

/** The blocks changed by hand. */
function useHand(made: ReturnType<typeof useMade>) {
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
  return { move, remove, add }
}

/** The page in its address, and back. */
function useMadeLink(made: ReturnType<typeof useMade>, roles: ComposerRole[]) {
  const { lang } = useSite()
  const route = useRoute()
  /** The address always names the page on screen, so it can be shared and it survives a change of language. All of it stays behind the #: the server never sees it. */
  function write() {
    const { need, blocks } = made.value
    if (!need) return
    const path = madePath({ need, blocks: blocks.map(keyOf), lang: lang.value })
    history.replaceState(history.state, '', path)
  }
  /** What a link asks for. Its blocks are drawn when it names some, and the need comes back when it names none. */
  function read() {
    const asked = new URLSearchParams(route.hash.slice(1))
    const need = (asked.get('need') ?? '').slice(0, 600)
    const blocks = blocksNamed(asked.get('blocks')?.split(',') ?? [], need, roles)
    if (!need || !blocks.length) return need
    made.value = { need, blocks, by: 'link', model: '', failed: false, unsure: false }
  }
  return { read, write }
}

/** An interface for one need: composed, then changed by hand. Nothing leaves the browser, except to the model the visitor chose. */
export function useComposer(roles: ComposerRole[]) {
  const { lang } = useSite()
  const { look, travel } = useLook()
  const made = useMade()
  const { read, write } = useMadeLink(made, roles)
  const route = useRoute()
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

  /** What Symbiose, a link or an agent asked for: when the page opens, or while it is open. */
  onMounted(() => {
    watch(() => [made.value.need, ...made.value.blocks.map(keyOf)], write, { immediate: true })
    // The router may know what follows the # only after the page is there.
    watch(
      () => route.hash,
      () => {
        if (!made.value.blocks.length) compose(made.value.need || read() || '')
      },
      { immediate: true },
    )
  })
  watch(
    () => made.value.need,
    (need) => {
      if (!made.value.blocks.length) compose(need)
    },
  )
  onBeforeUnmount(stop)
  return { made, busy, before, compose, stop, undress, ...useHand(made) }
}
