import { cleanBase, modelsOf, ownSession, servers } from '~/assistant/own-model'

const refused = (error: unknown) => /Status 40[13]/.test(String(error))

/** The server of the visitor: its address, its key, its models, and what is wrong with it. */
export function useOwnServer() {
  const { lang } = useSite()
  const words = computed(() => guideText[lang.value].brain)
  const base = ref<string>(servers[0].base)
  const model = ref('')
  const models = ref<string[]>([])
  /** Never written on the disk. */
  const key = useState('brain-key', () => '')
  const joining = ref(false)
  const failed = ref<'' | 'fail' | 'locked'>('')
  /** The server is off, or it no longer has this model: said in the panel, and the site answers with its facts. */
  const lost = ref('')
  const remote = computed(() => !/localhost|127\.0\.0\.1/.test(base.value))
  const help = computed(() => words.value.help[servers.find((one) => one.base === base.value)?.help ?? 'other'])
  /** What was said: a new session goes on with it. */
  const past: { role: 'user' | 'assistant'; content: string }[] = []

  const session = () => ownSession({ base: base.value, model: model.value }, key.value, talkFor(lang.value), past)

  async function check() {
    lost.value = ''
    try {
      models.value = await modelsOf(base.value, key.value)
      if (!models.value.includes(model.value)) lost.value = words.value.lost.gone(model.value)
    } catch (error) {
      lost.value = refused(error) ? words.value.locked : words.value.lost.off()
    }
  }
  /** After an answer that failed: the server is off, or it said why. */
  async function blame(why: string) {
    await check()
    lost.value ||= words.value.lost.said(model.value, why)
  }
  /** True when the server gave its models. */
  async function join() {
    joining.value = true
    failed.value = ''
    try {
      base.value = cleanBase(base.value)
      models.value = await modelsOf(base.value, key.value)
      if (!models.value.length) throw new Error('No model')
      if (!models.value.includes(model.value)) model.value = models.value[0]!
      return true
    } catch (error) {
      failed.value = refused(error) ? 'locked' : 'fail'
      models.value = []
      model.value = ''
      return false
    } finally {
      joining.value = false
    }
  }
  function leave() {
    models.value = []
    model.value = ''
    key.value = ''
  }
  function choose(address: string) {
    base.value = address
    failed.value = ''
  }
  return { base, model, models, key, joining, failed, lost, remote, help, session, check, blame, join, leave, choose }
}
